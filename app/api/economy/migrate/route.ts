import "server-only";

import { enforceApiRateLimit, jsonError, readJsonBody, MAX_AI_BODY_BYTES } from "@/lib/api-security";
import {
  GUEST_MIGRATION_MAX_REWARD_IDS,
  GUEST_MIGRATION_MAX_TOKENS,
  GUEST_MIGRATION_MAX_XP,
  isServerTrackedRewardId,
} from "@/lib/economy-rules";
import {
  createEconomyServiceClient,
  getSessionUserId,
} from "@/lib/server/economy";

const MAX_MIGRATE_BODY_BYTES = MAX_AI_BODY_BYTES * 8;
const CLAIM_INSERT_BATCH = 500;

function parseMigrateAmount(value: unknown, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(Math.floor(parsed), max);
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-migrate", {
    perMinute: 5,
    perHour: 20,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_MIGRATE_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body =
    parsed.body && typeof parsed.body === "object" && !Array.isArray(parsed.body)
      ? (parsed.body as Record<string, unknown>)
      : {};

  const clientTotalXp = parseMigrateAmount(
    body.totalXp,
    GUEST_MIGRATION_MAX_XP
  );
  const clientTokenBalance = parseMigrateAmount(
    body.tokenBalance,
    GUEST_MIGRATION_MAX_TOKENS
  );
  const collectRewardIds = (value: unknown): string[] => {
    if (!Array.isArray(value)) return [];
    const ids = new Set<string>();
    for (const item of value) {
      if (isServerTrackedRewardId(item)) ids.add(item);
      if (ids.size >= GUEST_MIGRATION_MAX_REWARD_IDS) break;
    }
    return Array.from(ids);
  };
  const clientXpRewards = collectRewardIds(body.xpRewards);
  const clientTokenRewards = collectRewardIds(body.tokenRewards);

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

    // Daftarkan reward ID guest yang dikenal server sebagai sudah diklaim
    // (0/0) agar penyelesaian ulang tidak menggandakan hadiah.
    const allRewardIds = Array.from(
      new Set([...clientXpRewards, ...clientTokenRewards])
    ).slice(0, GUEST_MIGRATION_MAX_REWARD_IDS);
    for (
      let offset = 0;
      offset < allRewardIds.length;
      offset += CLAIM_INSERT_BATCH
    ) {
      const batch = allRewardIds
        .slice(offset, offset + CLAIM_INSERT_BATCH)
        .map((rewardId) => ({
          user_id: userId,
          reward_id: rewardId,
          xp: 0,
          tokens: 0,
        }));
      const { error: claimInsertError } = await service
        .from("fude_reward_claims")
        .upsert(batch, {
          onConflict: "user_id,reward_id",
          ignoreDuplicates: true,
        });
      if (claimInsertError) {
        // Saldo sudah dikreditkan; kegagalan penanda klaim cukup dicatat agar
        // hadiah bisa dicoba ulang tanpa menggandakan migrasi utama.
        console.error(
          "Gagal mendaftarkan klaim hasil migrasi:",
          claimInsertError.message
        );
        break;
      }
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
