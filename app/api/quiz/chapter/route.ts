import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import { isN3Locked, resolveViewer } from "@/lib/server/n3-access";

type BankQuestion = {
  id?: string;
  type?: string;
  question?: string;
  sentence?: string;
  answer?: string;
  options?: string[];
  explanation?: string;
};

type QuizGroup = {
  bab: number;
  questions: BankQuestion[];
};

type ValidQuestion = {
  id: string;
  type: "grammar" | "vocab";
  question: string;
  sentence: string;
  answer: string;
  options: string[];
  explanation: string;
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildValidQuestions(group: QuizGroup): ValidQuestion[] {
  const questions: ValidQuestion[] = [];

  (group.questions ?? []).forEach((item, index) => {
    const sentence = item.sentence?.trim();
    const answer = item.answer?.trim();
    if (!sentence || !answer) return;
    if (!sentence.includes("___")) return;
    if (!Array.isArray(item.options)) return;

    const uniqueOptions = Array.from(
      new Set(item.options.map((option) => option.trim()).filter(Boolean))
    );
    if (!uniqueOptions.includes(answer)) return;
    if (uniqueOptions.length < 2) return;

    const wrongOptions = shuffle(
      uniqueOptions.filter((option) => option !== answer)
    ).slice(0, 3);
    const options = shuffle([answer, ...wrongOptions]);

    questions.push({
      id: item.id || `bab-question-${index + 1}`,
      type: item.type === "vocab" ? "vocab" : "grammar",
      question:
        item.question ||
        "Pilih jawaban yang paling tepat untuk melengkapi kalimat berikut.",
      sentence,
      answer,
      options,
      explanation:
        item.explanation || "文全体の意味を確認しましょう。",
    });
  });

  return questions;
}

async function loadGroupQuestions(bab: number): Promise<ValidQuestion[]> {
  const file = bab >= 51 ? "n3-grammar-quiz.json" : "grammar-quiz.json";
  const raw = await readFile(path.join(process.cwd(), "data", file), "utf8");
  const groups = JSON.parse(raw) as QuizGroup[];
  const group = groups.find((item) => Number(item.bab) === bab);
  return group ? buildValidQuestions(group) : [];
}

function parseBab(value: unknown): number {
  const bab = typeof value === "string" ? Number(value) : value;
  return typeof bab === "number" && Number.isInteger(bab) ? bab : NaN;
}

async function checkN3Access(bab: number): Promise<Response | null> {
  if (bab < 51) return null;

  const viewer = await resolveViewer();
  if (viewer.kind === "unavailable") {
    return jsonError(503, "N3_ACCESS_UNAVAILABLE");
  }
  if (isN3Locked(viewer)) {
    return jsonError(403, "N3_LOCKED");
  }
  return null;
}

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "quiz-chapter-read", {
    perMinute: 60,
    perHour: 600,
  });
  if (limited) return limited;

  const url = new URL(request.url);
  const bab = parseBab(url.searchParams.get("bab"));
  if (!Number.isInteger(bab) || bab < 1 || bab > 91) {
    return jsonError(400, "INVALID_BAB");
  }

  const n3Blocked = await checkN3Access(bab);
  if (n3Blocked) return n3Blocked;

  try {
    const valid = await loadGroupQuestions(bab);
    if (valid.length === 0) return jsonError(404, "QUIZ_NOT_FOUND");

    // Kirim soal tanpa kunci jawaban dan tanpa pembahasan.
    const questions = valid.map((item) => ({
      id: item.id,
      type: item.type,
      question: item.question,
      sentence: item.sentence,
      options: item.options,
    }));

    return Response.json(
      { ok: true, questions },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memuat soal bab:", error);
    return jsonError(503, "QUIZ_LOAD_FAILED");
  }
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "quiz-chapter-check", {
    perMinute: 30,
    perHour: 300,
  });
  if (limited) return limited;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { bab?: unknown; id?: unknown; answer?: unknown };

  const bab = parseBab(body?.bab);
  if (!Number.isInteger(bab) || bab < 1 || bab > 91) {
    return jsonError(400, "INVALID_BAB");
  }
  if (typeof body?.id !== "string" || typeof body?.answer !== "string") {
    return jsonError(400, "INVALID_ANSWER");
  }

  const n3Blocked = await checkN3Access(bab);
  if (n3Blocked) return n3Blocked;

  try {
    const valid = await loadGroupQuestions(bab);
    const question = valid.find((item) => item.id === body.id);
    if (!question) return jsonError(404, "QUIZ_NOT_FOUND");

    const chosen = body.answer.trim();
    const correct = chosen === question.answer;

    return Response.json(
      {
        ok: true,
        correct,
        correctAnswer: question.answer,
        explanation: question.explanation,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memeriksa jawaban bab:", error);
    return jsonError(503, "QUIZ_CHECK_FAILED");
  }
}
