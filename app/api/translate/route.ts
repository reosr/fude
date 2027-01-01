import "server-only";

import { NextResponse } from "next/server";
import {
  enforceAiRateLimit,
  getAuthenticatedUserId,
  jsonError,
  requireAuthenticatedUser,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";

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
        model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
        temperature: 0.2,
        max_tokens: 512,
      }),
      signal: AbortSignal.timeout(6000),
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
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.8-flash"}:generateContent?key=${encodeURIComponent(key)}`,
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
        signal: AbortSignal.timeout(6000),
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

type TranslationResult = {
  translation: string;
  romaji?: string;
  source: string;
};

// Groq jadi jalur utama. Bila belum menjawab dalam 2,5 detik, Gemini ikut
// dijalankan paralel supaya respons tidak tertahan menunggu satu penyedia.
async function translateWithFallback(
  text: string,
  direction: Direction
): Promise<TranslationResult | null> {
  const groqPromise = callGroq(text, direction).then((result) =>
    result ? { ...result, source: "ai-groq" } : null
  );

  let hedgeTimer: ReturnType<typeof setTimeout> | undefined;
  const hedge = new Promise<"hedge">((resolve) => {
    hedgeTimer = setTimeout(() => resolve("hedge"), 2500);
  });
  const first = await Promise.race([groqPromise, hedge]);
  if (hedgeTimer) clearTimeout(hedgeTimer);

  if (first === "hedge") {
    const geminiPromise = callGemini(text, direction).then((result) =>
      result ? { ...result, source: "ai-gemini" } : null
    );
    return await new Promise<TranslationResult | null>((resolve) => {
      let settled = false;
      let remaining = 2;
      const settle = (value: TranslationResult | null) => {
        if (settled) return;
        if (value) {
          settled = true;
          resolve(value);
        } else if (--remaining === 0) {
          settled = true;
          resolve(null);
        }
      };
      groqPromise.then(settle);
      geminiPromise.then(settle);
    });
  }

  if (first) return first;

  const gemini = await callGemini(text, direction);
  return gemini ? { ...gemini, source: "ai-gemini" } : null;
}

// Pemanasan ringan saat fitur terjemahan dibuka.
export async function GET() {
  await getAuthenticatedUserId();
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(request: Request) {
  // Baca body, cek login, dan rate limit berjalan paralel supaya tidak saling tunggu.
  const parsedPromise = readJsonBody(request, MAX_AI_BODY_BYTES);
  const authPromise = requireAuthenticatedUser();
  const limitPromise = enforceAiRateLimit(request, "translate", {
    perMinute: 20,
    perHour: 300,
  });

  const [parsed, authError, limitResponse] = await Promise.all([
    parsedPromise,
    authPromise,
    limitPromise,
  ]);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;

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

  if (authError) return authError;
  if (limitResponse) return limitResponse;

  const key = cacheKey(text, direction);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.savedAt <= CACHE_TTL_MS) {
    return NextResponse.json(
      { translation: cached.translation, romaji: cached.romaji, source: cached.source },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const result = await translateWithFallback(text, direction);
  if (!result) {
    return jsonError(503, "AI_UNAVAILABLE");
  }

  cache.set(key, {
    translation: result.translation,
    romaji: result.romaji,
    source: result.source,
    savedAt: Date.now(),
  });
  pruneCache();

  return NextResponse.json(
    { translation: result.translation, romaji: result.romaji, source: result.source },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
