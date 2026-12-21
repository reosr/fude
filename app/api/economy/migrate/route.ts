import "server-only";

import { enforceApiRateLimit, jsonError } from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
} from "@/lib/server/economy";
import { createClient as createUserSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-migrate", {
    perMinute: 5,
    perHour: 20,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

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

    // Baca progres cloud (migrasi guest) dengan sesi pengguna sendiri (RLS).
    const userSupabase = await createUserSupabase();
    const { data: progress, error: progressError } = await userSupabase
      .from("fude_learning_progress")
      .select(
        "total_xp, xp_base, xp_rewards, token_balance, token_rewards"
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (progressError) {
      return jsonError(500, "MIGRATE_PROGRESS_READ_FAILED");
    }

    const cloudTotalXp = Number(progress?.total_xp ?? 0);
    const cloudTokenBalance = Number(progress?.token_balance ?? 0);
    const xpRewards = Array.isArray(progress?.xp_rewards)
      ? (progress.xp_rewards as string[])
      : [];
    const tokenRewards = Array.isArray(progress?.token_rewards)
      ? (progress.token_rewards as string[])
      : [];

    console.log("MIGRATE DEBUG userId=", userId, "hasServerData=", hasServerData, "serverTotalXp=", serverTotalXp, "claims=", claimRows?.length, "cloudTotalXp=", cloudTotalXp, "cloudToken=", cloudTokenBalance, "progressError=", progressError?.message);

    // Akun sudah punya ekonomi server atau tidak ada data migrasi.
    if (hasServerData || (cloudTotalXp === 0 && cloudTokenBalance === 0)) {
      return Response.json(
        { ok: true, migrated: false, debug: { hasServerData, serverTotalXp, claims: claimRows?.length, cloudTotalXp, cloudTokenBalance, progressError: progressError?.message ?? null, progressFound: Boolean(progress), progressRow: progress } },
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
    let remainingXp = Math.max(0, Math.floor(cloudTotalXp));
    let remainingTokens = Math.max(0, Math.floor(cloudTokenBalance));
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
      new Set([...xpRewards, ...tokenRewards])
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
