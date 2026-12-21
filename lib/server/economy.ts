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

export function createEconomyServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error("ECONOMY_SERVER_CONFIG_MISSING");
  }

  return createServiceSupabase(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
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
