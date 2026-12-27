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
import {
  getJlptPrerequisiteLevel,
  isJlptLevelAvailable,
} from "@/lib/jlpt-unlock";
import { resolveViewer } from "@/lib/server/n3-access";
import {
  createEconomyServiceClient,
  getSessionUserId,
  grantReward,
  type EconomyState,
} from "@/lib/server/economy";
import {
  JLPT_COMPLETION_XP,
  JLPT_HIGH_SCORE_BONUS_XP,
  JLPT_LEVEL_TOKEN_REWARDS,
  JLPT_PERFECT_TOKEN_REWARD,
} from "@/lib/economy-rules";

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

type JlptIndexEntry = {
  level: string;
  sets: Array<{ id: string }>;
};

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-jlpt", {
    perMinute: 10,
    perHour: 60,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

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

  // Level harus sudah terbuka: minimal 1 set selesai di level sebelumnya
  // menurut hasil terverifikasi server (admin lolos).
  const viewer = await resolveViewer();
  if (viewer.kind === "guest") {
    return jsonError(401, "AUTH_REQUIRED");
  }
  if (viewer.kind === "unavailable") {
    return jsonError(503, "JLPT_ACCESS_UNAVAILABLE");
  }
  if (viewer.kind === "user") {
    if (!isJlptLevelAvailable(level)) {
      return jsonError(403, "JLPT_LEVEL_LOCKED");
    }

    const prerequisite = getJlptPrerequisiteLevel(level);
    if (prerequisite) {
      try {
        const { data: finishedSets, error: finishedError } =
          await createEconomyServiceClient()
            .from("fude_verified_jlpt")
            .select("set_id")
            .eq("user_id", viewer.userId)
            .eq("level", prerequisite)
            .limit(1);

        if (finishedError) {
          console.error(
            "Gagal memeriksa hasil JLPT untuk membuka level:",
            finishedError
          );
          return jsonError(503, "JLPT_ACCESS_UNAVAILABLE");
        }

        if (!finishedSets || finishedSets.length === 0) {
          return jsonError(403, "JLPT_LEVEL_LOCKED");
        }
      } catch (error) {
        console.error("Gagal memeriksa akses level JLPT:", error);
        return jsonError(503, "JLPT_ACCESS_UNAVAILABLE");
      }
    }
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
    // Ujian bertimer boleh dikumpulkan dengan jawaban kosong, tetapi hadiah
    // hanya diberikan jika minimal separuh soal benar-benar dijawab.
    const minimumAnswered = isTimedExam
      ? Math.ceil(totalQuestions * 0.5)
      : totalQuestions;
    const finished = answeredQuestions >= minimumAnswered;
    const scorePercent = Math.round((totalCorrect / totalQuestions) * 100);
    const perfect = totalCorrect === totalQuestions;
    // "Lulus" mengikuti ambang UI (skor >= 60%). Hadiah penyelesaian dan
    // hitungan token level hanya untuk percobaan yang lulus.
    const passed = finished && scorePercent >= 60;

    const service = createEconomyServiceClient();
    let firstFinish = false;

    if (finished) {
      const { data: existing } = await service
        .from("fude_verified_jlpt")
        .select("score_percent, is_finished")
        .eq("user_id", userId)
        .eq("set_id", setId)
        .maybeSingle();

      const previous = existing as
        | { score_percent?: number; is_finished?: boolean }
        | null;
      const wasFinished = previous?.is_finished === true;

      // Hadiah skor hanya dari kelulusan resmi pertama. Percobaan ulang
      // tetap boleh untuk latihan, tetapi tidak menambah hadiah.
      firstFinish = passed && !wasFinished;

      const { error: upsertError } = await service
        .from("fude_verified_jlpt")
        .upsert(
          {
            user_id: userId,
            set_id: setId,
            level,
            score_percent: Math.max(
              scorePercent,
              Number(previous?.score_percent ?? 0)
            ),
            total_correct: totalCorrect,
            total_questions: totalQuestions,
            is_finished: passed || wasFinished,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,set_id" }
        );

      if (upsertError) {
        console.error("Gagal menyimpan hasil JLPT terverifikasi:", upsertError);
        return jsonError(503, "JLPT_VERIFY_FAILED");
      }
    }

    const rewards: unknown[] = [];
    let economy: EconomyState | null = null;

    if (passed) {
      const grants: Array<[string, number, number]> = [
        [`jlpt-completion:${setId}`, JLPT_COMPLETION_XP, 0],
      ];

      if (firstFinish && scorePercent >= 80) {
        grants.push([`jlpt-high-score:${setId}`, JLPT_HIGH_SCORE_BONUS_XP, 0]);
      }
      if (firstFinish && perfect) {
        grants.push([`jlpt-perfect:${setId}`, 0, JLPT_PERFECT_TOKEN_REWARD]);
      }

      for (const [rewardId, xp, tokens] of grants) {
        const result = await grantReward(userId, rewardId, xp, tokens);
        rewards.push(...result.rewards);
        economy = result.economy;
      }

      const levelReward = JLPT_LEVEL_TOKEN_REWARDS[level];
      if (levelReward) {
        const indexRaw = await readFile(
          path.join(process.cwd(), "data", "jlpt-index.json"),
          "utf8"
        );
        const index = JSON.parse(indexRaw) as JlptIndexEntry[];
        const levelEntry = index.find(
          (item) => item.level.toUpperCase() === level
        );
        const requiredSetIds = (levelEntry?.sets ?? []).map((item) =>
          item.id.toLowerCase()
        );

        if (requiredSetIds.length > 0) {
          const { data: completed } = await service
            .from("fude_verified_jlpt")
            .select("set_id")
            .eq("user_id", userId)
            .eq("level", level)
            .eq("is_finished", true);

          const completedIds = new Set(
            ((completed ?? []) as Array<{ set_id: string }>).map((item) =>
              item.set_id
            )
          );

          if (requiredSetIds.every((id) => completedIds.has(id))) {
            const result = await grantReward(
              userId,
              `jlpt-level:${level}`,
              0,
              levelReward
            );
            rewards.push(...result.rewards);
            economy = result.economy;
          }
        }
      }
    }

    return Response.json(
      {
        ok: true,
        finished,
        passed,
        firstFinish,
        result: {
          totalCorrect,
          totalQuestions,
          scorePercent,
          perfect,
        },
        // Review hanya untuk percobaan yang sudah memenuhi syarat selesai.
        sections: finished ? sections : {},
        rewards,
        economy,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (code === "ENOENT") return jsonError(404, "JLPT_SET_NOT_FOUND");
    console.error("Gagal memverifikasi JLPT:", error);
    return jsonError(503, "JLPT_VERIFY_FAILED");
  }
}
