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
  isEconomyAdmin,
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

type GachaServiceClient = ReturnType<typeof createEconomyServiceClient>;

async function commitAdminGacha({
  service,
  userId,
  count,
  rewards,
  frameIds,
  transactionId,
}: {
  service: GachaServiceClient;
  userId: string;
  count: number;
  rewards: unknown[];
  frameIds: string[];
  transactionId: string;
}): Promise<EconomyState> {
  const { error: ensureError } = await service.from("fude_economy").upsert(
    { user_id: userId },
    { onConflict: "user_id", ignoreDuplicates: true }
  );
  if (ensureError) throw new Error("ADMIN_GACHA_ECONOMY_FAILED");

  const { data: economyRow, error: readError } = await service
    .from("fude_economy")
    .select("gacha_xp")
    .eq("user_id", userId)
    .maybeSingle();
  if (readError) throw new Error("ADMIN_GACHA_ECONOMY_FAILED");

  const rollXp = rewards.reduce<number>((sum, reward) => {
    const item = reward as { kind?: string; xp?: number };
    return item.kind === "xp-scroll" && typeof item.xp === "number"
      ? sum + item.xp
      : sum;
  }, 0);
  const currentGachaXp = Number(
    (economyRow as { gacha_xp?: number | string } | null)?.gacha_xp ?? 0
  );

  // Update XP, frame, dan catatan roll saling independen; jalankan paralel.
  const [updateResult, framesResult, rollResult] = await Promise.all([
    service
      .from("fude_economy")
      .update({
        gacha_xp: currentGachaXp + rollXp,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId),
    frameIds.length > 0
      ? service
          .from("fude_owned_frames")
          .upsert(
            frameIds.map((frameId) => ({ user_id: userId, frame_id: frameId })),
            { onConflict: "user_id,frame_id", ignoreDuplicates: true }
          )
      : Promise.resolve({ error: null }),
    service.from("fude_gacha_rolls").insert({
      user_id: userId,
      transaction_id: transactionId,
      cost: count,
      rewards,
    }),
  ]);
  if (updateResult.error) throw new Error("ADMIN_GACHA_ECONOMY_FAILED");
  if (framesResult.error) throw new Error("ADMIN_GACHA_FRAMES_FAILED");
  if (rollResult.error) throw new Error("ADMIN_GACHA_ROLL_FAILED");

  const { data: state, error: stateError } = await service.rpc(
    "fude_economy_state",
    { p_user_id: userId }
  );
  if (stateError || !state || typeof state !== "object") {
    throw new Error("ADMIN_GACHA_STATE_FAILED");
  }

  return state as unknown as EconomyState;
}

// Pemanasan ringan: klien memanggil ini saat kartu gacha tampil supaya function
// dan verifikasi sesi sudah hangat sebelum pemain menekan tombol panggil.
export async function GET() {
  await getSessionUserId();
  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(request: Request) {
  const limitedPromise = enforceApiRateLimit(request, "economy-gacha", {
    perMinute: 20,
    perHour: 200,
  });
  const bodyPromise = readJsonBody(request, MAX_AI_BODY_BYTES);
  const userId = await getSessionUserId();

  try {
    const service = userId ? createEconomyServiceClient() : null;
    // Query frame & status admin dimulai lebih awal, paralel dengan rate
    // limit dan pembacaan body, untuk menekan latensi roll.
    const lookupPromise =
      service && userId
        ? Promise.all([
            service
              .from("fude_owned_frames")
              .select("frame_id")
              .eq("user_id", userId),
            isEconomyAdmin(userId),
          ])
        : null;
    lookupPromise?.catch(() => undefined);

    const [limited, parsed] = await Promise.all([limitedPromise, bodyPromise]);
    if (limited) return limited;
    if (!userId || !service) return jsonError(401, "AUTH_REQUIRED");
    if (!parsed.ok) return parsed.response;
    const body = parsed.body as { count?: unknown };

    const count = body?.count === 10 ? 10 : body?.count === 1 ? 1 : NaN;
    if (count !== 1 && count !== 10) {
      return jsonError(400, "INVALID_GACHA_COUNT");
    }

    const [ownedResult, adminStatus] = await lookupPromise!;
    const { data: ownedRows, error: ownedError } = ownedResult;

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

    // Admin memakai token tak terbatas: hadiah tetap disimpan ke akun, tetapi
    // token tidak dicek dan tidak dipotong.
    if (adminStatus) {
      const adminEconomy = await commitAdminGacha({
        service,
        userId,
        count,
        rewards,
        frameIds,
        transactionId,
      });

      return Response.json(
        {
          ok: true,
          rewards,
          economy: adminEconomy,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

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
