import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import { buildListeningTranscripts, type JLPTTranscript } from "@/lib/jlpt-transcripts";

const SECTIONS = ["vocab", "grammar", "reading", "listening"] as const;
type SectionId = (typeof SECTIONS)[number];

type SetQuestion = {
  question?: string;
  dialogue?: { speaker: string; jp: string }[];
  spokenQuestion?: string;
  spokenOptions?: string[];
  [key: string]: unknown;
  options?: unknown[];
  answer?: number;
  explanation?: string;
  correctOrder?: number[];
};

type JlptSet = {
  id: string;
  level?: string;
  sections?: Partial<Record<SectionId, SetQuestion[]>>;
};

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "quiz-jlpt-grade", {
    perMinute: 8,
    perHour: 40,
  });
  if (limited) return limited;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES * 4);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as {
    level?: unknown;
    setId?: unknown;
    answers?: unknown;
  };

  const level = typeof body?.level === "string" ? body.level.toUpperCase() : "";
  const setId =
    typeof body?.setId === "string" ? body.setId.toLowerCase() : "";

  if (
    !/^N[1-5]$/.test(level) ||
    !/^n[1-5]-set-[a-z0-9-]+$/.test(setId) ||
    !setId.startsWith(`n${level.slice(1).toLowerCase()}-`)
  ) {
    return jsonError(400, "INVALID_JLPT_SET");
  }

  if (
    !body?.answers ||
    typeof body.answers !== "object" ||
    Array.isArray(body.answers)
  ) {
    return jsonError(400, "INVALID_ANSWERS");
  }

  try {
    const raw = await readFile(
      path.join(process.cwd(), "data", "jlpt-sets", `${setId}.json`),
      "utf8"
    );
    const testSet = JSON.parse(raw) as JlptSet;

    if (
      testSet.id !== setId ||
      String(testSet.level || "").toUpperCase() !== level
    ) {
      return jsonError(404, "JLPT_SET_NOT_FOUND");
    }

    const rawAnswers = body.answers as Record<string, unknown>;
    let totalQuestions = 0;
    let totalCorrect = 0;
    let answeredQuestions = 0;

    const sections: Record<
      string,
      {
        correct: number;
        total: number;
        answers: Record<string, number>;
        explanations: Record<string, string>;
        correctOrders: Record<string, number[]>;
        transcripts?: Record<string, JLPTTranscript>;
      }
    > = {};

    for (const section of SECTIONS) {
      const questions = testSet.sections?.[section] ?? [];
      const sectionAnswers = rawAnswers[section];
      totalQuestions += questions.length;

      const sectionResult = {
        correct: 0,
        total: questions.length,
        answers: {} as Record<string, number>,
        explanations: {} as Record<string, string>,
        correctOrders: {} as Record<string, number[]>,
        transcripts:
          ["N3", "N4", "N5"].includes(level) && section === "listening"
            ? buildListeningTranscripts(questions)
            : undefined,
      };

      questions.forEach((question, index) => {
        const selected =
          sectionAnswers && typeof sectionAnswers === "object"
            ? (sectionAnswers as Record<string, unknown>)[index]
            : undefined;

        if (
          typeof selected === "number" &&
          Number.isInteger(selected) &&
          selected >= 0 &&
          selected < (question.options?.length ?? 0)
        ) {
          answeredQuestions += 1;
          if (selected === question.answer) {
            totalCorrect += 1;
            sectionResult.correct += 1;
          }
        }

        if (typeof question.answer === "number") {
          sectionResult.answers[String(index)] = question.answer;
        }
        if (typeof question.explanation === "string") {
          sectionResult.explanations[String(index)] = question.explanation;
        }
        if (Array.isArray(question.correctOrder)) {
          sectionResult.correctOrders[String(index)] = question.correctOrder;
        }
      });

      sections[section] = sectionResult;
    }

    if (totalQuestions === 0) {
      return jsonError(400, "EMPTY_JLPT_SET");
    }

    const isTimedExam = level === "N5" || level === "N4" || level === "N3";
    const minimumAnswered = isTimedExam
      ? Math.ceil(totalQuestions * 0.5)
      : totalQuestions;
    // Kunci untuk review hanya dikirim jika jawaban cukup banyak, supaya
    // endpoint ini tidak bisa dipakai mengambil kunci dengan kiriman kosong.
    const reviewUnlocked = answeredQuestions >= minimumAnswered;
    const scorePercent = Math.round((totalCorrect / totalQuestions) * 100);
    const perfect = totalCorrect === totalQuestions;

    return Response.json(
      {
        ok: true,
        result: {
          totalCorrect,
          totalQuestions,
          scorePercent,
          perfect,
        },
        sections: reviewUnlocked ? sections : {},
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (code === "ENOENT") return jsonError(404, "JLPT_SET_NOT_FOUND");
    console.error("Gagal menilai JLPT:", error);
    return jsonError(503, "JLPT_GRADE_FAILED");
  }
}
