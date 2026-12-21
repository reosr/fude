import "server-only";

import { randomInt, randomUUID } from "node:crypto";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
  type EconomyState,
} from "@/lib/server/economy";
import {
  buildServerGachaPool,
  pickWeightedReward,
} from "@/lib/economy-rules";

type GachaRollResult = {
  ok?: boolean;
  reason?: string;
  [key: string]: unknown;
};

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-gacha", {
    perMinute: 20,
    perHour: 200,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { count?: unknown };

  const count = body?.count === 10 ? 10 : body?.count === 1 ? 1 : NaN;
  if (count !== 1 && count !== 10) {
    return jsonError(400, "INVALID_GACHA_COUNT");
  }

  try {
    const service = createEconomyServiceClient();
    const { data: ownedRows, error: ownedError } = await service
      .from("fude_owned_frames")
      .select("frame_id")
      .eq("user_id", userId);

    if (ownedError) return jsonError(503, "GACHA_FAILED");

    const ownedFrameIds = new Set(
      ((ownedRows ?? []) as Array<{ frame_id: string }>).map(
        (row) => row.frame_id
      )
    );

    const fullPool = buildServerGachaPool();
    const available = fullPool.filter(
      (reward) => reward.kind !== "frame" || !ownedFrameIds.has(reward.id)
    );
    const pool = available.length > 0 ? available : fullPool;

    const rewards = Array.from({ length: count }, () => {
      const picked = pickWeightedReward(pool, randomInt(0, 1_000_000) / 1_000_000);
      const { weight: _weight, ...reward } = picked;
      void _weight;
      return reward;
    });

    const frameIds = rewards
      .filter((reward) => reward.kind === "frame")
      .map((reward) => reward.id);

    const transactionId = `g${randomUUID().replace(/-/g, "")}`;

    const { data, error } = await service.rpc("fude_gacha_commit", {
      p_user_id: userId,
      p_transaction_id: transactionId,
      p_cost: count,
      p_rewards: rewards,
      p_frames: frameIds,
    });

    if (error || !data || typeof data !== "object") {
      console.error("Gagal commit gacha:", error);
      return jsonError(503, "GACHA_FAILED");
    }

    const result = data as GachaRollResult;

    if (result.ok !== true) {
      return Response.json(
        {
          ok: false,
          error: "INSUFFICIENT_TOKENS",
          economy: result as unknown as EconomyState,
        },
        { status: 409, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return Response.json(
      {
        ok: true,
        rewards,
        economy: result as unknown as EconomyState,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memproses gacha server:", error);
    return jsonError(503, "GACHA_FAILED");
  }
}
