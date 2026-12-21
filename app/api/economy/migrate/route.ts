import "server-only";

import { enforceApiRateLimit, jsonError, readJsonBody, MAX_AI_BODY_BYTES } from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
} from "@/lib/server/economy";

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-migrate", {
    perMinute: 5,
    perHour: 20,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  const body =
    parsed.ok ? (parsed.body as Record<string, unknown>) : {};

  const clientTotalXp = Math.max(
    0,
    Math.floor(Number(body?.totalXp ?? 0))
  );
  const clientTokenBalance = Math.max(
    0,
    Math.floor(Number(body?.tokenBalance ?? 0))
  );
  const clientXpRewards = Array.isArray(body?.xpRewards)
    ? (body.xpRewards as unknown[]).filter(
        (item): item is string => typeof item === "string"
      )
    : [];
  const clientTokenRewards = Array.isArray(body?.tokenRewards)
    ? (body.tokenRewards as unknown[]).filter(
        (item): item is string => typeof item === "string"
      )
    : [];

  const service = createEconomyServiceClient();

  try {
    // Cek apakah ekonomi server sudah memiliki data (akun lama / sudah migrasi).
    const { data: claimRows, error: claimError } = await service
      .from("fude_reward_claims")
      .select("reward_id")
      .eq("user_id", userId)
      .limit(1);

    if (claimError) {
      return jsonError(500, "MIGRATE_CLAIM_CHECK_FAILED");
    }

    const { data: economyRow } = await service
      .from("fude_economy")
      .select("total_xp")
      .eq("user_id", userId)
      .maybeSingle();

    const serverTotalXp = Number(economyRow?.total_xp ?? 0);
    const hasServerData =
      (claimRows?.length ?? 0) > 0 || serverTotalXp > 0;

    if (hasServerData) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    if (clientTotalXp === 0 && clientTokenBalance === 0) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Pastikan tidak ada klaim guest-migration sebelumnya.
    const { data: existingMigration } = await service
      .from("fude_reward_claims")
      .select("reward_id")
      .eq("user_id", userId)
      .eq("reward_id", "guest-migration:0")
      .maybeSingle();

    if (existingMigration) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Hibahkan total EXP/token guest ke ekonomi server (chunk untuk batas RPC).
    let remainingXp = clientTotalXp;
    let remainingTokens = clientTokenBalance;
    let chunkIndex = 0;
    while (remainingXp > 0 || remainingTokens > 0) {
      const xpChunk = Math.min(remainingXp, 100000);
      const tokenChunk = Math.min(remainingTokens, 10000);
      if (xpChunk === 0 && tokenChunk === 0) break;

      const { error: grantError } = await service.rpc("fude_economy_grant", {
        p_user_id: userId,
        p_reward_id: `guest-migration:${chunkIndex}`,
        p_xp: xpChunk,
        p_tokens: tokenChunk,
      });

      if (grantError) {
        console.error("Migrasi guest gagal:", grantError.message);
        return jsonError(500, "MIGRATE_GRANT_FAILED");
      }

      remainingXp -= xpChunk;
      remainingTokens -= tokenChunk;
      chunkIndex += 1;
    }

    // Daftarkan reward ID guest sebagai sudah diklaim (0/0) agar
    // penyelesaian ulang tidak menggandakan hadiah.
    const allRewardIds = Array.from(
      new Set([...clientXpRewards, ...clientTokenRewards])
    );
    for (const rewardId of allRewardIds) {
      if (typeof rewardId !== "string" || rewardId.length === 0) continue;
      await service.rpc("fude_economy_grant", {
        p_user_id: userId,
        p_reward_id: rewardId,
        p_xp: 0,
        p_tokens: 0,
      });
    }

    // Ambil state terbaru (sudah termirror ke cloud).
    const { data: economy } = await service.rpc("fude_economy_state", {
      p_user_id: userId,
    });

    return Response.json(
      { ok: true, migrated: true, economy },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Migrasi ekonomi guest gagal:", error);
    return jsonError(500, "MIGRATE_FAILED");
  }
}
