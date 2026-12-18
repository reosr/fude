import "server-only";

import { NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 500;
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;

type GradeRequest = {
  prompt: string;
  expected: string;
  accepted?: string[];
  userAnswer: string;
};

type GradeResult = {
  correct: boolean;
  feedback: string;
  suggested?: string;
};

const cache = new Map<string, { result: GradeResult; savedAt: number }>();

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


function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) return text.slice(start, end + 1);
  return text;
}

function cacheKey(input: GradeRequest): string {
  return JSON.stringify({
    prompt: input.prompt,
    expected: input.expected,
    accepted: input.accepted ?? [],
    userAnswer: input.userAnswer,
  });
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

function buildPrompt(input: GradeRequest): string {
  const accepted = (input.accepted ?? []).slice(0, 20).join("\n- ");
  return [
    "Indonesian prompt:",
    input.prompt,
    "",
    "Expected Japanese answer:",
    input.expected,
    "",
    "Accepted Japanese answers:",
    accepted ? "- " + accepted : "(none)",
    "",
    "Student answer:",
    input.userAnswer,
  ].join("\n");
}

const SYSTEM_PROMPT =
  "You are a Japanese language exercise grader. " +
  "Decide whether the student's Japanese answer is an acceptable translation of the Indonesian prompt. " +
  "Accept natural variations in word order, synonyms, and polite/plain forms only if they do not break the grammar being tested. " +
  "If incorrect, explain briefly in Indonesian and give one corrected Japanese sentence. " +
  'Return only valid JSON, no markdown, no extra text. Example: {"correct": false, "feedback": "Jawaban belum tepat.", "suggested": "Watashi wa gakusei desu."}.';

async function callGroq(input: GradeRequest): Promise<{ result: GradeResult | null; status?: number; detail?: string }> {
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
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildPrompt(input) },
        ],
        temperature: 0.1,
        max_tokens: 128,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) { const _t = await res.text().catch(() => ""); return { result: null, status: res.status, detail: _t.replace(/\s+/g, " ").slice(0, 120) }; }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string") return { result: null };
    const parsed = JSON.parse(extractJson(content)) as {
      correct?: unknown;
      feedback?: unknown;
      suggested?: unknown;
    };
    if (typeof parsed.correct !== "boolean") return { result: null };
    const feedback = typeof parsed.feedback === "string" ? parsed.feedback.trim() : "";
    const suggested = typeof parsed.suggested === "string" ? parsed.suggested.trim() : undefined;
    return { result: { correct: parsed.correct, feedback: feedback || "Hasil pemeriksaan.", suggested } };
  } catch (error) {
    return { result: null, detail: error instanceof Error ? error.message : String(error) };
  }
}

async function callGemini(input: GradeRequest): Promise<{ result: GradeResult | null; status?: number; detail?: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { result: null };

  const prompt = SYSTEM_PROMPT + "\n\n" + buildPrompt(input);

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
            temperature: 0.1,
            maxOutputTokens: 128,
          },
        }),
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!res.ok) { const _t = await res.text().catch(() => ""); return { result: null, status: res.status, detail: _t.replace(/\s+/g, " ").slice(0, 120) }; }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof content !== "string") return { result: null };
    const parsed = JSON.parse(extractJson(content)) as {
      correct?: unknown;
      feedback?: unknown;
      suggested?: unknown;
    };
    if (typeof parsed.correct !== "boolean") return { result: null };
    const feedback = typeof parsed.feedback === "string" ? parsed.feedback.trim() : "";
    const suggested = typeof parsed.suggested === "string" ? parsed.suggested.trim() : undefined;
    return { result: { correct: parsed.correct, feedback: feedback || "Hasil pemeriksaan.", suggested } };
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

  const input: GradeRequest = {
    prompt: typeof (body as { prompt?: unknown })?.prompt === "string"
      ? (body as { prompt: string }).prompt.trim()
      : "",
    expected: typeof (body as { expected?: unknown })?.expected === "string"
      ? (body as { expected: string }).expected.trim()
      : "",
    userAnswer: typeof (body as { userAnswer?: unknown })?.userAnswer === "string"
      ? (body as { userAnswer: string }).userAnswer.trim()
      : "",
    accepted: Array.isArray((body as { accepted?: unknown })?.accepted)
      ? ((body as { accepted: unknown[] }).accepted.filter((item) => typeof item === "string") as string[])
      : [],
  };

  if (!input.prompt || !input.expected || !input.userAnswer) {
    return jsonError(400, "INVALID_INPUT");
  }
  if (
    input.prompt.length > MAX_TEXT_LENGTH ||
    input.expected.length > MAX_TEXT_LENGTH ||
    input.userAnswer.length > MAX_TEXT_LENGTH
  ) {
    return jsonError(400, "TEXT_TOO_LONG");
  }

  const ip = getClientIp(request);
  if (rateLimited(ip)) {
    return jsonError(429, "RATE_LIMITED");
  }

  const key = cacheKey(input);
  const cached = cache.get(key);
  if (cached && Date.now() - cached.savedAt <= CACHE_TTL_MS) {
    return NextResponse.json(
      { ...cached.result, source: "cache" },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
    return jsonError(503, "NO_API_KEY");
  }

  const groq = await callGroq(input);
  let result = groq.result;
  let source = "ai-groq";
  if (!result) {
    const gemini = await callGemini(input);
    result = gemini.result;
    source = "ai-gemini";
    if (!result) {
      return jsonError(
        503,
        "AI_PROVIDERS_FAILED (groq:" + (groq.status ?? "err") + ":" + (groq.detail ?? "") +
          ",gemini:" + (gemini.status ?? "err") + ":" + (gemini.detail ?? "") + ")",
      );
    }
  }

  cache.set(key, { result, savedAt: Date.now() });
  pruneCache();

  return NextResponse.json(
    { ...result, source },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
