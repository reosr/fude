import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  getSessionUserId,
  grantReward,
  hasVerifiedChapterCompletion,
  isEconomyAdmin,
  recordCompletion,
  type EconomyState,
} from "@/lib/server/economy";
import {
  BAB_COMPLETION_XP,
  CHAPTER_MILESTONE_TOKEN_BONUS,
  CHAPTER_TOKEN_REWARD,
} from "@/lib/economy-rules";

type BankQuestion = {
  id?: string;
  sentence?: string;
  answer?: string;
  options?: string[];
};

type QuizGroup = {
  bab: number;
  questions: BankQuestion[];
};

type SubmittedAnswer = { id: string; answer: string };

function validBankQuestions(group: QuizGroup): Map<string, string> {
  const map = new Map<string, string>();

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

    map.set(item.id || `bab-question-${index + 1}`, answer);
  });

  return map;
}

async function loadQuizGroups(bab: number): Promise<QuizGroup[]> {
  const file =
    bab >= 51 ? "n3-grammar-quiz.json" : "grammar-quiz.json";
  const raw = await readFile(
    path.join(process.cwd(), "data", file),
    "utf8"
  );
  return JSON.parse(raw) as QuizGroup[];
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-chapter", {
    perMinute: 10,
    perHour: 60,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { bab?: unknown; answers?: unknown };

  const bab =
    typeof body?.bab === "number" && Number.isInteger(body.bab)
      ? body.bab
      : NaN;
  if (!Number.isInteger(bab) || bab < 1 || bab > 91) {
    return jsonError(400, "INVALID_BAB");
  }

  if (!Array.isArray(body?.answers) || body.answers.length > 50) {
    return jsonError(400, "INVALID_ANSWERS");
  }

  const submitted: SubmittedAnswer[] = [];
  for (const item of body.answers) {
    if (!item || typeof item !== "object") {
      return jsonError(400, "INVALID_ANSWERS");
    }
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || typeof record.answer !== "string") {
      return jsonError(400, "INVALID_ANSWERS");
    }
    submitted.push({ id: record.id, answer: record.answer.trim() });
  }

  try {
    // Kunci urutan bab di server: non-admin hanya boleh mengerjakan bab yang
    // sudah terbuka (bab sebelumnya terverifikasi lulus). Bab N3 (51+) butuh
    // bab 50 Minna terverifikasi.
    const isAdmin = await isEconomyAdmin(userId).catch(() => false);
    if (!isAdmin) {
      const requiredChapter = bab >= 51 ? 50 : bab - 1;
      if (requiredChapter >= 1) {
        const unlocked = await hasVerifiedChapterCompletion(
          userId,
          requiredChapter
        );
        if (!unlocked) return jsonError(409, "CHAPTER_LOCKED");
      }
    }

    const groups = await loadQuizGroups(bab);
    const group = groups.find((item) => Number(item.bab) === bab);
    if (!group) return jsonError(404, "QUIZ_NOT_FOUND");

    const bank = validBankQuestions(group);
    const expectedCount = Math.min(5, bank.size);
    if (expectedCount === 0) return jsonError(404, "QUIZ_NOT_FOUND");

    const seen = new Set<string>();
    let correct = 0;

    for (const item of submitted) {
      const expected = bank.get(item.id);
      if (expected === undefined || seen.has(item.id)) {
        return jsonError(400, "INVALID_ANSWERS");
      }
      seen.add(item.id);
      if (item.answer === expected) correct += 1;
    }

    const passed =
      submitted.length === expectedCount &&
      correct >= Math.ceil(expectedCount * 0.8);

    if (!passed) {
      return Response.json(
        {
          ok: true,
          passed: false,
          correct,
          total: expectedCount,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    await recordCompletion(userId, "chapter", String(bab));

    const rewards: unknown[] = [];
    let economy: EconomyState | null = null;

    const grants: Array<[string, number, number]> = [
      [`bab:${bab}`, BAB_COMPLETION_XP, 0],
      [`chapter:${bab}`, 0, CHAPTER_TOKEN_REWARD],
    ];
    if (bab % 10 === 0) {
      grants.push([
        `chapter-milestone:${bab}`,
        0,
        CHAPTER_MILESTONE_TOKEN_BONUS,
      ]);
    }

    for (const [rewardId, xp, tokens] of grants) {
      const result = await grantReward(userId, rewardId, xp, tokens);
      rewards.push(...result.rewards);
      economy = result.economy;
    }

    return Response.json(
      {
        ok: true,
        passed: true,
        correct,
        total: expectedCount,
        rewards,
        economy,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memverifikasi kuis bab:", error);
    return jsonError(503, "CHAPTER_VERIFY_FAILED");
  }
}
