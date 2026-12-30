import "server-only";

import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import { createEconomyServiceClient, getSessionUserId } from "@/lib/server/economy";
import { isOniDifficulty } from "@/lib/economy-rules";
import {
  ONI_RATING_MAX,
  ONI_RATING_START,
  createEmptyOniStats,
  isValidOniSessionCounts,
  type OniStats,
} from "@/lib/oni-rating";

const headers = { "Cache-Control": "private, no-store" };

function toInt(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

function mapStatsRow(row: Record<string, unknown>): OniStats {
  const rating = Math.max(
    0,
    Math.min(ONI_RATING_MAX, toInt(row.rating, ONI_RATING_START))
  );
  const peakRating = Math.max(
    rating,
    Math.min(ONI_RATING_MAX, toInt(row.peak_rating, ONI_RATING_START))
  );
  const answered = toInt(row.answered);
  const correct = Math.min(answered, toInt(row.correct));
  const easyAnswered = toInt(row.easy_answered);
  const easyCorrect = Math.min(easyAnswered, toInt(row.easy_correct));
  const mediumAnswered = toInt(row.medium_answered);
  const mediumCorrect = Math.min(mediumAnswered, toInt(row.medium_correct));
  const hardAnswered = toInt(row.hard_answered);
  const hardCorrect = Math.min(hardAnswered, toInt(row.hard_correct));

  return {
    rating,
    peakRating,
    answered,
    correct,
    sessions: toInt(row.sessions),
    byDifficulty: {
      easy: { answered: easyAnswered, correct: easyCorrect },
      medium: { answered: mediumAnswered, correct: mediumCorrect },
      hard: { answered: hardAnswered, correct: hardCorrect },
    },
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
  };
}

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  try {
    const service = createEconomyServiceClient();
    const { data, error } = await service
      .from("fude_oni_stats")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error(
        "Gagal memuat statistik Oni (pastikan migrasi fude_oni_stats sudah diterapkan):",
        error.message
      );
      return jsonError(503, "ONI_STATS_UNAVAILABLE");
    }

    const stats = data
      ? mapStatsRow(data as Record<string, unknown>)
      : createEmptyOniStats();
    return Response.json({ ok: true, stats }, { headers });
  } catch (error) {
    console.error("Gagal memproses statistik Oni:", error);
    return jsonError(503, "ONI_STATS_UNAVAILABLE");
  }
}

export async function POST(request: Request) {
  // Rate limit, cek sesi, dan baca body berjalan paralel.
  const [limited, userId, parsed] = await Promise.all([
    enforceApiRateLimit(request, "oni-stats", {
      perMinute: 30,
      perHour: 240,
    }),
    getSessionUserId(),
    readJsonBody(request, MAX_AI_BODY_BYTES),
  ]);
  if (limited) return limited;
  if (!userId) return jsonError(401, "AUTH_REQUIRED");
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as {
    difficulty?: unknown;
    correct?: unknown;
    wrong?: unknown;
  };

  if (!isOniDifficulty(body?.difficulty)) {
    return jsonError(400, "INVALID_ONI_DIFFICULTY");
  }
  const correct = typeof body?.correct === "number" ? body.correct : NaN;
  const wrong = typeof body?.wrong === "number" ? body.wrong : NaN;
  if (!isValidOniSessionCounts(correct, wrong)) {
    return jsonError(400, "INVALID_ONI_RESULT");
  }

  try {
    const service = createEconomyServiceClient();
    const { data, error } = await service.rpc("fude_oni_stats_record", {
      p_user_id: userId,
      p_difficulty: body.difficulty,
      p_correct: correct,
      p_wrong: wrong,
    });

    if (error || !data || typeof data !== "object") {
      console.error(
        "Gagal mencatat sesi Oni (pastikan migrasi fude_oni_stats sudah diterapkan):",
        error?.message
      );
      return jsonError(503, "ONI_STATS_UNAVAILABLE");
    }

    const raw = data as Record<string, unknown>;
    const stats = mapStatsRow(raw);
    const delta =
      typeof raw.delta === "number" && Number.isFinite(raw.delta)
        ? Math.round(raw.delta)
        : 0;
    return Response.json({ ok: true, stats, delta }, { headers });
  } catch (error) {
    console.error("Gagal memproses sesi Oni:", error);
    return jsonError(503, "ONI_STATS_UNAVAILABLE");
  }
}
