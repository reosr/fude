import "server-only";

import { NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 500;
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;

type Direction = "ja-id" | "id-ja";
type CacheEntry = { translation: string; romaji?: string; source: string; savedAt: number };

const cache = new Map<string, CacheEntry>();

function normalize(text: string): string {
  return text.normalize("NFKC").trim().replace(/\s+/g, " ");
}

function cacheKey(text: string, direction: Direction): string {
  return direction + ":" + normalize(text);
}

function pruneCache(): void {
  if (cache.size <= CACHE_MAX_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (now - entry.savedAt > CACHE_TTL_MS) cache.delete(key);
  }
  if (cache.size <= CACHE_MAX_ENTRIES) return;
  const oldest = [...cache.entries()].sort((a, b) => a[1].savedAt - b[1].savedAt);
  for (let i = 0; i < oldest.length - CACHE_MAX_ENTRIES; i++) {
    cache.delete(oldest[i][0]);
  }
}

// In-memory per-IP rate limit (best-effort; resets on restart/deploy).
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  if (bucket.count >= 20) return true;
  bucket.count += 1;
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim();
  return ip && ip.length > 0 ? ip : "unknown";
}

function jsonError(status: number, error: string) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

async function callGroq(text: string, direction: Direction): Promise<{ translation: string; romaji?: string } | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const system =
    direction === "ja-id"
      ? 'You are a Japanese-Indonesian translator. Translate the given Japanese text to natural Indonesian. Return JSON only: {"translation": "..."}.'
      : 'You are an Indonesian-Japanese translator. Translate the given Indonesian text to natural Japanese. Return JSON only: {"translation": "...", "romaji": "..."}. The romaji must be the romanization of the Japanese translation.';

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 512,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") return null;
    const parsed = JSON.parse(content) as { translation?: unknown; romaji?: unknown };
    const translation = typeof parsed.translation === "string" ? parsed.translation.trim() : "";
    if (!translation) return null;
    const romaji = typeof parsed.romaji === "string" ? parsed.romaji.trim() : undefined;
    return { translation, romaji };
  } catch {
    return null;
  }
}

async function callGemini(text: string, direction: Direction): Promise<{ translation: string; romaji?: string } | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const prompt =
    direction === "ja-id"
      ? `Translate the following Japanese text to natural Indonesian. Return JSON only: {"translation": "..."}. Text: ${text}`
      : `Translate the following Indonesian text to natural Japanese. Return JSON only: {"translation": "...", "romaji": "..."}. The romaji must be the romanization of the Japanese translation. Text: ${text}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.5-flash"}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 512,
          },
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof content !== "string") return null;
    const parsed = JSON.parse(content) as { translation?: unknown; romaji?: unknown };
    const translation = typeof parsed.translation === "string" ? parsed.translation.trim() : "";
    if (!translation) return null;
    const romaji = typeof parsed.romaji === "string" ? parsed.romaji.trim() : undefined;
    return { translation, romaji };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON");
  }

  const text = typeof (body as { text?: unknown })?.text === "string"
    ? (body as { text: string }).text.trim()
    : "";
  const direction = (body as { direction?: unknown })?.direction;

  if (!text || text.length > MAX_TEXT_LENGTH) {
    return jsonError(400, "INVALID_TEXT");
  }
  if (direction !== "ja-id" && direction !== "id-ja") {
    return jsonError(400, "INVALID_DIRECTION");
  }

  const ip = getClientIp(request);
  if (rateLimited(ip)) {
    return jsonError(429, "RATE_LIMITED");
  }

  const key = cacheKey(text, direction);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.savedAt <= CACHE_TTL_MS) {
    return NextResponse.json(
      { translation: cached.translation, romaji: cached.romaji, source: cached.source },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  let result = await callGroq(text, direction);
  let source = "ai-groq";
  if (!result) {
    result = await callGemini(text, direction);
    source = "ai-gemini";
  }

  if (!result) {
    return jsonError(503, "AI_UNAVAILABLE");
  }

  cache.set(key, { translation: result.translation, romaji: result.romaji, source, savedAt: Date.now() });
  pruneCache();

  return NextResponse.json(
    { translation: result.translation, romaji: result.romaji, source },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
