import "server-only";

import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
  grantReward,
} from "@/lib/server/economy";
import {
  DAILY_GOAL_BONUS_XP,
  DAILY_XP_GOAL,
  STREAK_MILESTONES,
} from "@/lib/economy-rules";

function jakartaDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function previousDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-daily", {
    perMinute: 20,
    perHour: 120,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { kind?: unknown; date?: unknown; days?: unknown };

  const kind = typeof body?.kind === "string" ? body.kind : "";
  const today = jakartaDateKey(new Date());

  try {
    const service = createEconomyServiceClient();
    const { data: claims, error } = await service
      .from("fude_reward_claims")
      .select("xp, created_at")
      .eq("user_id", userId)
      .gt("xp", 0);

    if (error) {
      return Response.json(
        { ok: true, granted: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const rows = (claims ?? []) as Array<{ xp: number | string; created_at: string }>;
    const xpByDate = new Map<string, number>();

    for (const row of rows) {
      const day = jakartaDateKey(new Date(row.created_at));
      xpByDate.set(day, (xpByDate.get(day) ?? 0) + Number(row.xp));
    }

    if (kind === "daily-goal") {
      const date = typeof body?.date === "string" ? body.date : "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date !== today) {
        return jsonError(400, "INVALID_DAILY_DATE");
      }

      if ((xpByDate.get(today) ?? 0) < DAILY_XP_GOAL) {
        return jsonError(409, "DAILY_GOAL_NOT_REACHED");
      }

      const result = await grantReward(
        userId,
        `daily-goal:${today}`,
        DAILY_GOAL_BONUS_XP,
        0
      );

      return Response.json(
        {
          ok: true,
          granted: result.granted,
          rewards: result.rewards,
          economy: result.economy,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    if (kind === "streak") {
      const days = typeof body?.days === "number" ? Math.floor(body.days) : NaN;
      const milestone = STREAK_MILESTONES.find((item) => item.days === days);
      if (!milestone) return jsonError(400, "INVALID_STREAK_MILESTONE");

      // Hitung streak berjalan dari hari dengan XP masuk, mundur dari hari ini.
      let streak = 0;
      let cursor = today;
      while ((xpByDate.get(cursor) ?? 0) > 0) {
        streak += 1;
        cursor = previousDateKey(cursor);
      }

      if (streak < milestone.days) {
        return jsonError(409, "STREAK_NOT_REACHED");
      }

      const result = await grantReward(
        userId,
        `streak-milestone:${milestone.days}`,
        milestone.xp,
        0
      );

      return Response.json(
        {
          ok: true,
          granted: result.granted,
          rewards: result.rewards,
          economy: result.economy,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return jsonError(400, "INVALID_DAILY_KIND");
  } catch (error) {
    console.error("Gagal memproses hadiah harian:", error);
    return Response.json(
      { ok: true, granted: false },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
