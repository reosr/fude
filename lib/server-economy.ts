import type { JLPTTranscript } from "@/lib/jlpt-transcripts";
import type { OniLeaderboard, OniStats } from "./oni-rating";
import { getFudeSyncAccount } from "./supabase/account-guard";
import { applyCloudData } from "./supabase/events";
import {
  ECONOMY_VERSION_KEY,
  PROFILE_UPDATED_EVENT,
  TOKEN_KEY,
  TOKEN_REWARDS_KEY,
  TOKEN_SPENDS_KEY,
  TOKEN_UPDATED_EVENT,
  XP_BASE_KEY,
  XP_EVENTS_KEY,
  XP_KEY,
  XP_REWARDS_KEY,
  XP_UPDATED_EVENT,
  applyServerGachaXp,
  saveFudeProfile,
} from "./gamification";

export interface ServerEconomyState {
  total_xp: number | string;
  token_balance: number | string;
  gacha_xp?: number | string;
  level?: number;
  claims?: Array<{
    reward_id: string;
    xp: number | string;
    tokens: number | string;
  }>;
  spends?: Array<{ action_id: string; amount: number | string }>;
  owned_frames?: string[];
}

/**
 * Server economy is active for devices bound to a signed-in account.
 * Guests keep the old local-only behaviour, which is not authoritative.
 */
export function isServerEconomyActive(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(getFudeSyncAccount());
}

function toNumber(value: number | string | undefined, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : fallback;
}

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

let gachaXpDeferralCount = 0;
let deferredServerGachaXp: number | null = null;
let gachaXpDeferralAccountId: string | null = null;

/**
 * Defer server gacha-XP notifications while the gacha reveal is open. The
 * authoritative balance is applied when the modal closes, preserving the
 * existing unlock-animation timing. Other economy fields still apply at once.
 */
export function deferServerGachaXpUntilGachaCloses(): () => void {
  const accountId = getFudeSyncAccount();
  if (gachaXpDeferralCount === 0) {
    deferredServerGachaXp = null;
    gachaXpDeferralAccountId = accountId;
  }
  gachaXpDeferralCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    gachaXpDeferralCount = Math.max(0, gachaXpDeferralCount - 1);
    if (gachaXpDeferralCount > 0) return;

    const pendingXp = deferredServerGachaXp;
    const ownerAccountId = gachaXpDeferralAccountId;
    deferredServerGachaXp = null;
    gachaXpDeferralAccountId = null;

    if (
      pendingXp !== null &&
      ownerAccountId !== null &&
      getFudeSyncAccount() === ownerAccountId
    ) {
      applyServerGachaXp(pendingXp, true);
    }
  };
}

/**
 * Apply the authoritative economy state returned by the server to the local
 * cache that the UI reads. No-op (and no events) when nothing changed.
 */
export function applyServerEconomy(state: ServerEconomyState | null | undefined): void {
  if (typeof window === "undefined" || !state) return;

  if (state.gacha_xp !== undefined) {
    const nextGachaXp = toNumber(state.gacha_xp);
    if (gachaXpDeferralCount > 0) {
      const activeAccountId = getFudeSyncAccount();
      if (activeAccountId && activeAccountId === gachaXpDeferralAccountId) {
        // Gacha XP only increases; keep the newest/highest value if an older
        // background refresh completes after the gacha transaction response.
        deferredServerGachaXp =
          deferredServerGachaXp === null
            ? nextGachaXp
            : Math.max(deferredServerGachaXp, nextGachaXp);
      }
    } else {
      applyServerGachaXp(nextGachaXp, false);
    }
  }

  const claims = Array.isArray(state.claims) ? state.claims : [];
  const spends = Array.isArray(state.spends) ? state.spends : [];

  const xpClaimIds = claims
    .filter((claim) => toNumber(claim.xp) > 0)
    .map((claim) => claim.reward_id);
  const tokenClaimIds = claims
    .filter((claim) => toNumber(claim.tokens) > 0)
    .map((claim) => claim.reward_id);

  const writes: Array<[string, string]> = [
    [XP_KEY, String(toNumber(state.total_xp))],
    [XP_BASE_KEY, String(toNumber(state.total_xp))],
    [XP_EVENTS_KEY, "[]"],
    [XP_REWARDS_KEY, JSON.stringify(xpClaimIds)],
    [TOKEN_KEY, String(toNumber(state.token_balance))],
    [TOKEN_REWARDS_KEY, JSON.stringify(tokenClaimIds)],
    [TOKEN_SPENDS_KEY, JSON.stringify(spends.map((spend) => spend.action_id))],
    [ECONOMY_VERSION_KEY, "1"],
  ];

  const ownedFrames = Array.isArray(state.owned_frames)
    ? [...state.owned_frames].sort()
    : [];
  const currentFramesRaw = readStored("fude_profile");
  let framesChanged = false;
  if (currentFramesRaw) {
    try {
      const profile = JSON.parse(currentFramesRaw) as {
        ownedGachaFrames?: unknown;
      };
      const currentFrames = Array.isArray(profile.ownedGachaFrames)
        ? [...(profile.ownedGachaFrames as string[])].sort()
        : [];
      framesChanged =
        currentFrames.length !== ownedFrames.length ||
        currentFrames.some((id, index) => id !== ownedFrames[index]);
    } catch {
      framesChanged = true;
    }
  }

  let changed = false;
  for (const [key, value] of writes) {
    if (readStored(key) !== value) {
      changed = true;
      break;
    }
  }

  if (!changed && !framesChanged) return;

  applyCloudData(() => {
    for (const [key, value] of writes) {
      try {
        localStorage.setItem(key, value);
      } catch {
        // Penyimpanan lokal tidak tersedia; UI akan memuat ulang dari server.
      }
    }
    try {
      saveFudeProfile({ ownedGachaFrames: ownedFrames });
    } catch {
      // Profil lokal gagal ditulis; server tetap sumber kebenaran.
    }
  });

  if (changed) {
    window.dispatchEvent(new Event(XP_UPDATED_EVENT));
    window.dispatchEvent(new Event(TOKEN_UPDATED_EVENT));
  }
  if (changed || framesChanged) {
    window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean; error?: string; economy?: ServerEconomyState })
    | null;

  if (data?.economy) applyServerEconomy(data.economy);

  if (!response.ok || !data || data.ok !== true) {
    const code = data?.error || `REQUEST_FAILED_${response.status}`;
    throw new Error(code);
  }

  return data;
}

export async function refreshServerEconomy(): Promise<ServerEconomyState | null> {
  if (!isServerEconomyActive()) return null;

  const response = await fetch("/api/economy", { cache: "no-store" });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    ok?: boolean;
    economy?: ServerEconomyState;
  };
  if (!data?.economy) return null;
  applyServerEconomy(data.economy);
  return data.economy;
}

export async function submitChapterQuiz(
  bab: number,
  answers: Array<{ id: string; answer: string }>
) {
  return postJson<{ passed: boolean; correct: number; total: number }>(
    "/api/economy/chapter",
    { bab, answers }
  );
}

export type JlptGradeSections = Partial<
  Record<
    string,
    {
      correct: number;
      total: number;
      answers: Record<string, number>;
      explanations: Record<string, string>;
      correctOrders: Record<string, number[]>;
      transcripts?: Record<string, JLPTTranscript>;
    }
  >
>;

export async function submitJlptAttempt(
  level: string,
  setId: string,
  answers: Record<string, Record<number, number>>
) {
  return postJson<{
    finished: boolean;
    passed: boolean;
    firstFinish: boolean;
    result: {
      totalCorrect: number;
      totalQuestions: number;
      scorePercent: number;
      perfect: boolean;
    };
    sections?: JlptGradeSections;
  }>("/api/economy/jlpt", { level, setId, answers });
}

export async function claimServerActivity(
  kind: "irodori" | "story" | "practical" | "vocab",
  id: string
) {
  return postJson<{ granted: boolean }>("/api/economy/activity", {
    kind,
    id,
  });
}

export async function claimServerKuas(kanji: string) {
  return postJson<{ granted: boolean }>("/api/economy/kuas", { kanji });
}

export async function claimServerDailyGoal(date: string) {
  return postJson<{ granted: boolean }>("/api/economy/daily", {
    kind: "daily-goal",
    date,
  });
}

export async function claimServerStreak(days: number) {
  return postJson<{ granted: boolean }>("/api/economy/daily", {
    kind: "streak",
    days,
  });
}

export async function rollServerGacha(count: 1 | 10) {
  return postJson<{ rewards: unknown[] }>("/api/economy/gacha", { count });
}

/**
 * Klaim hadiah menuntaskan satu level duel Oni di server (akun login).
 * Server yang mengundi token arc / peluang hoki dan memberi XP Scroll.
 */
export async function claimServerOniLevelClear(
  level: number,
  difficulty: "easy" | "medium" | "hard" = "medium"
) {
  return postJson<{
    granted: boolean;
    arcEnd: boolean;
    tokens: number;
    scrollXp: number;
  }>("/api/economy/oni", { level, difficulty });
}

/**
 * Ambil rating & akurasi Oni milik akun login. Null bila gagal/offline.
 */
export async function fetchServerOniStats(): Promise<OniStats | null> {
  if (!isServerEconomyActive()) return null;
  try {
    const response = await fetch("/api/oni/stats", { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as { ok?: boolean; stats?: OniStats };
    return data?.ok === true && data.stats ? data.stats : null;
  } catch {
    return null;
  }
}

/**
 * Ambil papan peringkat Oni global untuk akun login. Null bila gagal/offline.
 */
export async function fetchServerOniLeaderboard(): Promise<OniLeaderboard | null> {
  if (!isServerEconomyActive()) return null;
  try {
    const response = await fetch("/api/oni/leaderboard", { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      ok?: boolean;
      leaderboard?: OniLeaderboard;
    };
    return data?.ok === true && data.leaderboard ? data.leaderboard : null;
  } catch {
    return null;
  }
}

/**
 * Catat satu sesi duel Oni yang selesai (menang/kalah) ke server.
 * Server menghitung rating dan akurasi dari ringkasan sesi.
 */
export async function recordServerOniSession(
  difficulty: "easy" | "medium" | "hard",
  correct: number,
  wrong: number
) {
  return postJson<{
    stats: OniStats;
    delta: number;
  }>("/api/oni/stats", { difficulty, correct, wrong });
}
