import "server-only";

import { NextResponse } from "next/server";

const MAX_VOCAB = 60;
const MAX_COUNT = 6;
const DEFAULT_COUNT = 4;
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

type ExerciseOut = {
  prompt: string;
  answer: string;
  answerKana: string;
  sentenceType: "statement" | "question" | "transformation";
};

type RequestBody = {
  level: string;
  bab: number;
  grammarIndex: number;
  grammar?: {
    pattern?: string;
    formula?: string;
    meaning?: string;
    explanation?: string;
  };
  vocabulary?: Array<{ kanji?: string; kana?: string; meaning?: string }>;
  count?: number;
};

const cache = new Map<string, { exercises: ExerciseOut[]; savedAt: number }>();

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
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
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

function buildSystemPrompt(input: RequestBody, count: number): string {
  const vocab = (input.vocabulary ?? [])
    .slice(0, MAX_VOCAB)
    .map((item) => `${item.kanji ?? ""} (${item.kana ?? ""}) = ${item.meaning ?? ""}`)
    .filter((line) => line.trim().length > 0)
    .join("\n");

  const grammar = input.grammar ?? {};
  return [
    "You are a Japanese language exercise generator.",
    `Generate ${count} translation exercises for students at level ${input.level} Bab ${input.bab}.`,
    "Grammar pattern to practice:",
    grammar.pattern ? `- Pattern: ${grammar.pattern}` : "",
    grammar.meaning ? `- Meaning: ${grammar.meaning}` : "",
    grammar.formula ? `- Formula: ${grammar.formula}` : "",
    "Each exercise asks the student to translate an Indonesian sentence into Japanese.",
    "Use only vocabulary from the provided list. Keep sentences short and natural.",
    "Return only valid JSON, no markdown, no extra text. Use this shape:",
    '{"exercises":[{"prompt":"Indonesian sentence","answer":"Japanese sentence","answerKana":"kana reading","sentenceType":"statement|question|transformation"}]}',
    "Vocabulary list:",
    vocab || "(none)",
  ]
    .filter(Boolean)
    .join("\n");
}


function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) return text.slice(start, end + 1);
  return text;
}

function parseExercises(content: string): ExerciseOut[] | null {
  try {
    const parsed = JSON.parse(extractJson(content)) as { exercises?: unknown };
    if (!Array.isArray(parsed.exercises)) return null;
    const result: ExerciseOut[] = [];
    for (const item of parsed.exercises) {
      if (!item || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      const prompt = typeof record.prompt === "string" ? record.prompt.trim() : "";
      const answer = typeof record.answer === "string" ? record.answer.trim() : "";
      const answerKana = typeof record.answerKana === "string" ? record.answerKana.trim() : "";
      const sentenceTypeRaw = record.sentenceType;
      const sentenceType =
        sentenceTypeRaw === "question" || sentenceTypeRaw === "transformation"
          ? sentenceTypeRaw
          : "statement";
      if (!prompt || !answer) continue;
      result.push({
        prompt,
        answer,
        answerKana: answerKana || answer,
        sentenceType,
      });
    }
    return result.length > 0 ? result : null;
  } catch {
    return null;
  }
}

async function callGroq(system: string): Promise<{ result: ExerciseOut[] | null; status?: number; detail?: string }> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return { result: null };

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
          { role: "user", content: "Generate the exercises now." },
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) { const _t = await res.text().catch(() => ""); return { result: null, status: res.status, detail: _t.replace(/\s+/g, " ").slice(0, 120) }; }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") return { result: null };
    return { result: parseExercises(content) };
  } catch (error) {
    return { result: null, detail: error instanceof Error ? error.message : String(error) };
  }
}

async function callGemini(system: string): Promise<{ result: ExerciseOut[] | null; status?: number; detail?: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { result: null };

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.8-flash"}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: system + "\n\nGenerate the exercises now." }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
            maxOutputTokens: 512,
          },
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    if (!res.ok) { const _t = await res.text().catch(() => ""); return { result: null, status: res.status, detail: _t.replace(/\s+/g, " ").slice(0, 120) }; }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof content !== "string") return { result: null };
    return { result: parseExercises(content) };
  } catch (error) {
    return { result: null, detail: error instanceof Error ? error.message : String(error) };
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON");
  }

  const input = body as RequestBody;
  const level = typeof input?.level === "string" ? input.level.trim() : "";
  const bab = typeof input?.bab === "number" && Number.isFinite(input.bab) ? input.bab : NaN;
  const grammarIndex = typeof input?.grammarIndex === "number" && Number.isFinite(input.grammarIndex)
    ? input.grammarIndex
    : 0;
  const countRaw = typeof input?.count === "number" ? input.count : DEFAULT_COUNT;
  const count = Math.min(MAX_COUNT, Math.max(1, Math.floor(countRaw)));

  if (!level || !Number.isFinite(bab) || bab < 1) {
    return jsonError(400, "INVALID_INPUT");
  }

  const ip = getClientIp(request);
  if (rateLimited(ip)) {
    return jsonError(429, "RATE_LIMITED");
  }

  const cacheKey = JSON.stringify({
    level,
    bab,
    grammarIndex,
    grammar: input?.grammar ?? {},
    vocab: (input?.vocabulary ?? []).slice(0, MAX_VOCAB),
    count,
  });

  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt <= CACHE_TTL_MS) {
    return NextResponse.json(
      { exercises: cached.exercises, source: "cache" },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const normalizedInput: RequestBody = {
    level,
    bab,
    grammarIndex,
    grammar: input?.grammar,
    vocabulary: (input?.vocabulary ?? []).slice(0, MAX_VOCAB),
    count,
  };

  const system = buildSystemPrompt(normalizedInput, count);

  if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
    return jsonError(503, "NO_API_KEY");
  }

  const groq = await callGroq(system);
  let exercises = groq.result;
  let source = "ai-groq";
  if (!exercises) {
    const gemini = await callGemini(system);
    exercises = gemini.result;
    source = "ai-gemini";
    if (!exercises) {
      return jsonError(503, "AI_PROVIDERS_FAILED (groq:" + (groq.status ?? "err") + ":" + (groq.detail ?? "") +
        ",gemini:" + (gemini.status ?? "err") + ":" + (gemini.detail ?? "") + ")");
    }
  }

  cache.set(cacheKey, { exercises, savedAt: Date.now() });
  pruneCache();

  return NextResponse.json(
    { exercises, source },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
