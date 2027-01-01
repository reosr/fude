import "server-only";

import { createClient as createServiceSupabase } from "@supabase/supabase-js";
import { createClient as createUserSupabase } from "@/lib/supabase/server";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type EconomyState = {
  total_xp: number;
  token_balance: number;
  gacha_xp: number | string;
  level: number;
  claims: Array<{
    reward_id: string;
    xp: number | string;
    tokens: number | string;
    created_at: string;
  }>;
  spends: Array<{
    action_id: string;
    amount: number | string;
    created_at: string;
  }>;
  owned_frames: string[];
};

function makeEconomyServiceClient(supabaseUrl: string, secretKey: string) {
  return createServiceSupabase(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

let cachedEconomyClient: {
  url: string;
  key: string;
  client: ReturnType<typeof makeEconomyServiceClient>;
} | null = null;

export function createEconomyServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error("ECONOMY_SERVER_CONFIG_MISSING");
  }

  if (
    cachedEconomyClient &&
    cachedEconomyClient.url === supabaseUrl &&
    cachedEconomyClient.key === secretKey
  ) {
    return cachedEconomyClient.client;
  }

  const client = makeEconomyServiceClient(supabaseUrl, secretKey);
  cachedEconomyClient = { url: supabaseUrl, key: secretKey, client };
  return client;
}

export async function isEconomyAdmin(userId: string): Promise<boolean> {
  // Query dengan sesi pengguna sendiri (RPC/REST memakai cookies login),
  // karena policy RLS hanya mengizinkan pengguna membaca barisnya sendiri.
  // Service role tidak dipakai di sini karena belum punya izin SELECT
  // pada tabel fude_analytics_admins.
  const supabase = await createUserSupabase();
  const { data, error } = await supabase
    .from("fude_analytics_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "ADMIN_CHECK_FAILED");
  }

  return Boolean(data);
}

export async function getSessionUserId(): Promise<string | null> {
  try {
    const supabase = await createUserSupabase();
    const { data } = await supabase.auth.getClaims();
    const subject = data?.claims?.sub;
    return typeof subject === "string" && UUID_PATTERN.test(subject)
      ? subject
      : null;
  } catch {
    return null;
  }
}

export async function grantReward(
  userId: string,
  rewardId: string,
  xp: number,
  tokens: number
): Promise<{ granted: boolean; rewards: unknown[]; economy: EconomyState }> {
  const service = createEconomyServiceClient();
  const { data, error } = await service.rpc("fude_economy_grant", {
    p_user_id: userId,
    p_reward_id: rewardId,
    p_xp: xp,
    p_tokens: tokens,
  });

  if (error || !data || typeof data !== "object") {
    throw new Error(error?.message || "ECONOMY_GRANT_FAILED");
  }

  const result = data as Record<string, unknown>;
  return {
    granted: result.granted === true,
    rewards: Array.isArray(result.rewards) ? result.rewards : [],
    economy: result as unknown as EconomyState,
  };
}

/**
 * Grant XP Hadiah (gacha XP) lewat ledger klaim yang sama. Dipakai untuk
 * XP Scroll dari drop Oni; id klaim idempoten sehingga aman diulang.
 */
export async function grantGachaXp(
  userId: string,
  rewardId: string,
  amount: number
): Promise<{ granted: boolean; economy: EconomyState }> {
  const service = createEconomyServiceClient();
  const { data, error } = await service.rpc("fude_gacha_xp_grant", {
    p_user_id: userId,
    p_reward_id: rewardId,
    p_amount: amount,
  });

  if (error) {
    const code = (error as { code?: string }).code ?? "";
    const message = error.message ?? "";
    // RPC fude_gacha_xp_grant belum diterapkan di database: pakai jalur
    // cadangan yang memakai tabel yang sudah ada (service_role punya izinnya).
    if (
      code === "PGRST202" ||
      code === "42883" ||
      /fude_gacha_xp_grant|schema cache/i.test(message)
    ) {
      return grantGachaXpFallback(userId, rewardId, amount);
    }
    throw new Error(message || "GACHA_XP_GRANT_FAILED");
  }

  if (!data || typeof data !== "object") {
    throw new Error("GACHA_XP_GRANT_FAILED");
  }

  const result = data as Record<string, unknown>;
  return {
    granted: result.granted === true,
    economy: result as unknown as EconomyState,
  };
}

/**
 * Cadangan grantGachaXp tanpa RPC: catat klaim idempoten (xp/tokens 0) lewat
 * fude_economy_grant, lalu tambah gacha_xp langsung. Kalau update gagal, klaim
 * dihapus lagi supaya id hadiah bisa dicoba ulang.
 */
async function grantGachaXpFallback(
  userId: string,
  rewardId: string,
  amount: number
): Promise<{ granted: boolean; economy: EconomyState }> {
  if (!Number.isInteger(amount) || amount <= 0 || amount > 10000) {
    throw new Error("INVALID_REWARD_AMOUNT");
  }

  const claim = await grantReward(userId, rewardId, 0, 0);
  if (!claim.granted) {
    return { granted: false, economy: claim.economy };
  }

  const service = createEconomyServiceClient();
  try {
    const { data: row, error: readError } = await service
      .from("fude_economy")
      .select("gacha_xp")
      .eq("user_id", userId)
      .maybeSingle();
    if (readError) throw new Error(readError.message || "GACHA_XP_READ_FAILED");

    const current = Number(
      (row as { gacha_xp?: number | string } | null)?.gacha_xp ?? 0
    );
    const { error: updateError } = await service
      .from("fude_economy")
      .update({
        gacha_xp: (Number.isFinite(current) ? current : 0) + amount,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    if (updateError) throw new Error(updateError.message || "GACHA_XP_UPDATE_FAILED");
  } catch (error) {
    // Gulung balik klaim supaya reward_id ini tidak dianggap sudah terpakai.
    const { error: rollbackError } = await service
      .from("fude_reward_claims")
      .delete()
      .eq("user_id", userId)
      .eq("reward_id", rewardId);
    if (rollbackError) {
      console.error("Gagal menggulung balik klaim XP Hadiah:", rollbackError);
    }
    throw error;
  }

  const economy = await getEconomyState(userId);
  return { granted: true, economy };
}

export async function hasVerifiedChapterCompletion(
  userId: string,
  chapterBab: number
): Promise<boolean> {
  const service = createEconomyServiceClient();
  const { data, error } = await service
    .from("fude_verified_completions")
    .select("item_id")
    .eq("user_id", userId)
    .eq("kind", "chapter")
    .eq("item_id", String(chapterBab))
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "COMPLETION_CHECK_FAILED");
  }

  return Boolean(data);
}

/**
 * Progres bab resmi versi server (1..51). Mengembalikan null bila baris
 * progres belum ada. Nilai ini sudah dihitung trigger dari riwayat
 * penyelesaian bab yang terverifikasi.
 */
export async function getServerLearningBab(userId: string): Promise<number | null> {
  const service = createEconomyServiceClient();
  const { data, error } = await service
    .from("fude_learning_progress")
    .select("current_bab")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "PROGRESS_READ_FAILED");
  }

  if (!data) return null;

  const bab = Number((data as { current_bab?: number | string }).current_bab);
  if (!Number.isFinite(bab)) return null;
  return Math.max(1, Math.trunc(bab));
}

export async function recordCompletion(
  userId: string,
  kind: "chapter" | "irodori" | "story" | "practical" | "vocab",
  itemId: string
): Promise<boolean> {
  const service = createEconomyServiceClient();
  const { data, error } = await service.rpc("fude_record_completion", {
    p_user_id: userId,
    p_kind: kind,
    p_item_id: itemId,
  });

  if (error) {
    throw new Error(error.message || "COMPLETION_RECORD_FAILED");
  }

  return data === true;
}

export async function getEconomyState(userId: string): Promise<EconomyState> {
  const service = createEconomyServiceClient();
  const { data, error } = await service.rpc("fude_economy_state", {
    p_user_id: userId,
  });

  if (error || !data || typeof data !== "object") {
    throw new Error(error?.message || "ECONOMY_STATE_FAILED");
  }

  return data as unknown as EconomyState;
}
