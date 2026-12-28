import { notifyFudeLocalDataChanged } from "./supabase/events";
import type { LessonSessionsProgress } from "./lesson-session-progress";
import { getFudeSyncAccount } from "./supabase/account-guard";
import { getN3Progress, getProgress } from "./progress";
import { ignoreDailyXp } from "./daily-activity";
import { DEFAULT_PLAYER_NAME, normalizePlayerName } from "./player-name";

// Akun yang login memakai ekonomi server. Fungsi hadiah lokal tidak boleh
// mengubah saldo; server mengirim saldo resmi lewat lib/server-economy.ts.
function isServerEconomyActive(): boolean {
  return typeof window !== "undefined" && Boolean(getFudeSyncAccount());
}

// =====================================================
// STORAGE KEYS
// =====================================================

export const PROFILE_KEY = "fude_profile";


export const XP_KEY = "fude_xp";
export const XP_REWARDS_KEY = "fude_xp_rewards";

// EXP Hadiah: didapat dari XP Scroll di Gacha, dipakai untuk membuka Aura Frame Cahaya.
// Terpisah dari EXP belajar, jadi tidak menaikkan level belajar dan tidak memberi token.
export const GACHA_XP_KEY = "fude_gacha_xp";
export const GACHA_XP_EVENTS_KEY = "fude_gacha_xp_events";

export const XP_BASE_KEY = "fude_xp_base";
export const XP_EVENTS_KEY = "fude_xp_events";

export interface FudeXpEvent {
  id: string;
  amount: number;
}

export const TOKEN_KEY = "fude_tokens";
export const TOKEN_REWARDS_KEY = "fude_token_rewards";
export const TOKEN_SPENDS_KEY = "fude_token_spends";
export const TOKEN_TRANSACTIONS_KEY = "fude_token_transactions";
export const ECONOMY_VERSION_KEY = "fude_economy_version";

// =====================================================
// EVENTS
// =====================================================

export const PROFILE_UPDATED_EVENT = "fude-profile-updated";
export const XP_UPDATED_EVENT = "fude-xp-updated";
export const TOKEN_UPDATED_EVENT = "fude-token-updated";
export const GACHA_XP_UPDATED_EVENT = "fude-gacha-xp-updated";

// =====================================================
// ECONOMY CONFIGURATION
// =====================================================

// Token economy diaktifkan untuk sistem Gacha dan reward game.
const TOKEN_ECONOMY_ENABLED = true;

// Level 1 membutuhkan 500 EXP.
// Setiap level berikutnya membutuhkan tambahan 100 EXP.
export const XP_PER_LEVEL = 500;
export const XP_LEVEL_INCREMENT = 100;

// Reward EXP diperbarui agar penyelesaian materi terasa lebih bermakna.
export const BAB_COMPLETION_XP = 1_000;
export const JLPT_COMPLETION_XP = 500;
export const JLPT_HIGH_SCORE_BONUS_XP = 250;
export const IRODORI_LESSON_COMPLETION_XP = 100;
export const READING_STORY_COMPLETION_XP = 50;
export const PRACTICAL_CATEGORY_COMPLETION_XP = 100;
export const VOCAB_PRACTICE_XP = 10;
// Hadiah Latihan Kosakata (per kata benar). Fitur latihan lain tetap memakai VOCAB_PRACTICE_XP.
export const VOCAB_QUIZ_XP = 30;

// Token rewards.
export const CHAPTER_TOKEN_REWARD = 10;
export const CHAPTER_MILESTONE_TOKEN_BONUS = 20;
export const LEVEL_UP_TOKEN_REWARD = 5;
export const JLPT_PERFECT_TOKEN_REWARD = 50;

// Duel Oni Kanji: satu arc = 10 level. Tiap akhir arc (level 10, 20, ...)
// dijamin dapat Token Gacha acak 3–10 + satu XP Scroll Sedang (300 EXP Hadiah).
// Di luar akhir arc, token hanya bisa drop dengan peluang sangat kecil (1 token).
// Hadiah hanya untuk akun yang sudah login; tamu melihat drop terkunci.
export const ONI_ARC_SIZE = 10;
export const ONI_ARC_TOKEN_MIN = 3;
export const ONI_ARC_TOKEN_MAX = 10;
export const ONI_ARC_SCROLL_XP = 300;
export const ONI_LUCKY_TOKEN_CHANCE = 0.01;

// Reward penyelesaian JLPT.
export const JLPT_LEVEL_TOKEN_REWARDS: Record<string, number> = {
  N4: 100,
  N3: 200,
  N2: 200,
  N1: 200,
};

// =====================================================
// TYPES
// =====================================================

export type FudeAudioSpeed = 0.75 | 0.85 | 0.9 | 1 | 1.15;
export const FUDE_THEMES = [
  { id: "default", label: "Default" },
  { id: "sakura", label: "Sakura" },
  { id: "matcha", label: "Matcha" },
  { id: "yoru", label: "Yoru" },
  { id: "fuji", label: "Fuji" },
  { id: "momiji", label: "Momiji" },
  { id: "umi", label: "Umi" },
  { id: "neon-pop", label: "Neon Pop" },
  { id: "akari", label: "Akari" },
  { id: "sumi", label: "Sumi" },
  { id: "tsuki", label: "Tsuki" },
  { id: "kinpaku", label: "Kinpaku" },
  { id: "kitsune", label: "Kitsune" },
] as const;

export type FudeThemeId = (typeof FUDE_THEMES)[number]["id"];

export function isFudeThemeId(value: unknown): value is FudeThemeId {
  return typeof value === "string" && FUDE_THEMES.some((t) => t.id === value);
}
export type FudeVocabTrack = "minna" | "irodori" | "n3";
export type FudeIrodoriCourseId =
  | "starter"
  | "elementary-1"
  | "elementary-2"
  | "pre-intermediate";

export interface FudeProfile {
  name: string;
  avatar: string;
  themeId?: FudeThemeId;
  photoDataUrl?: string | null;
  equippedBadgeId?: string | null;
  equippedFrameId?: string | null;
  photoPositionX?: number;
  photoPositionY?: number;
  photoZoom?: number;
  sidebarCollapsed?: boolean;
  audioSpeed?: FudeAudioSpeed;
  activeVocabularyTrack?: FudeVocabTrack;
  activeIrodoriCourseId?: FudeIrodoriCourseId;
  // Preferensi tampilan Bingkai & Aura (tersinkron ke akun).
  rankSide?: "light" | "dark" | "cute" | "cyber" | "ice";
  rankVariant?: "ring" | "aura";
  rankDockDetail?: "simple" | "full";
  // Pilihan aura yang dipasang, per sisi (tema). Tetap ada rankTierChoice lama untuk kompatibilitas.
  rankTierChoice?: "auto" | number;
  rankTierChoiceLight?: "auto" | number;
  rankTierChoiceDark?: "auto" | number;
  rankTierChoiceCute?: "auto" | number;
  rankTierChoiceCyber?: "auto" | number;
  rankTierChoiceIce?: "auto" | number;
  // Daftar Aura Frame Gacha yang sudah dimiliki (disinkronkan ke akun).
  ownedGachaFrames?: string[];
  // Preferensi Gacha (disinkronkan ke akun).
  gachaSkipAnim?: boolean;
  gachaPullCount?: 1 | 10;
  // Preferensi tampilan baca (disinkronkan ke akun).
  readingDisplay?: {
    furigana: boolean;
    kana: boolean;
    romaji: boolean;
    translation: boolean;
  };
  // Progres sesi materi interaktif per bab (disinkronkan ke akun).
  lessonSessions?: LessonSessionsProgress;
}

export interface LevelInfo {
  level: number;
  rank: string;
  currentExp: number;
  requiredExp: number;
  progressPercent: number;
  remainingExp: number;
}

export interface TokenTransaction {
  id: string;
  type: "earn" | "spend" | "migration";
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: number;
}

export interface ChapterRewardResult {
  xpAwarded: boolean;
  chapterTokensAwarded: boolean;
  milestoneTokensAwarded: boolean;
}

export const DEFAULT_PROFILE: FudeProfile = {
  name: DEFAULT_PLAYER_NAME,
  avatar: "筆",
  themeId: "default",
  photoDataUrl: null,
  equippedBadgeId: null,
  equippedFrameId: "classic",

  photoPositionX: 50,
  photoPositionY: 50,
  photoZoom: 1,
  sidebarCollapsed: false,
  audioSpeed: 1,
  activeVocabularyTrack: "minna",
  activeIrodoriCourseId: "starter",
  rankSide: "light",
  rankVariant: "ring",
  rankDockDetail: "simple",
  rankTierChoice: "auto",
  rankTierChoiceLight: "auto",
  rankTierChoiceDark: "auto",
  rankTierChoiceCute: "auto",
  rankTierChoiceCyber: "auto",
  rankTierChoiceIce: "auto",
  ownedGachaFrames: [],
  gachaSkipAnim: false,
  gachaPullCount: 1,
  readingDisplay: {
    furigana: true,
    kana: false,
    romaji: true,
    translation: true,
  },
};

// =====================================================
// SAFE STORAGE READERS
// =====================================================

function readStringArray(key: string): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string"
    );
  } catch {
    return [];
  }
}

function readXpEvents(): FudeXpEvent[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(XP_EVENTS_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const events = new Map<string, FudeXpEvent>();

    for (const item of parsed) {
      if (
        item &&
        typeof item === "object" &&
        "id" in item &&
        "amount" in item &&
        typeof item.id === "string" &&
        item.id.length > 0 &&
        typeof item.amount === "number" &&
        Number.isSafeInteger(item.amount) &&
        item.amount > 0
      ) {
        const existing = events.get(item.id);

        events.set(item.id, {
          id: item.id,
          amount: Math.max(existing?.amount ?? 0, item.amount),
        });
      }
    }

    return Array.from(events.values());
  } catch {
    return [];
  }
}

export function getFudeXpSyncState(): {
  base: number;
  events: FudeXpEvent[];
} {
  if (typeof window === "undefined") {
    return { base: 0, events: [] };
  }

  initializeXp();

  const totalXp = getFudeXp();
  const events = readXpEvents();

  try {
    const rawBase = localStorage.getItem(XP_BASE_KEY);

    if (rawBase === null || !/^\d+$/.test(rawBase)) {
      const hasEventStorage =
        localStorage.getItem(XP_EVENTS_KEY) !== null;

      const eventTotal = events.reduce(
        (sum, event) => sum + event.amount,
        0
      );

      const base = hasEventStorage
        ? Math.max(0, totalXp - eventTotal)
        : totalXp;

      localStorage.setItem(XP_BASE_KEY, String(base));

      if (!hasEventStorage) {
        localStorage.setItem(XP_EVENTS_KEY, "[]");
      }

      return { base, events };
    }

    let base = Number(rawBase);

    if (!Number.isSafeInteger(base)) {
      throw new Error("Saldo dasar EXP tidak valid.");
    }

    const eventTotal = events.reduce(
      (sum, event) => sum + event.amount,
      0
    );

    const trackedTotal = base + eventTotal;

    if (totalXp > trackedTotal) {
      base += totalXp - trackedTotal;
      localStorage.setItem(XP_BASE_KEY, String(base));
    } else if (totalXp < trackedTotal) {
      localStorage.setItem(XP_KEY, String(trackedTotal));
    }

    return { base, events };
  } catch (error) {
    console.error("Gagal membaca ledger EXP:", error);
    throw error;
  }
}

function readRewards(): string[] {
  return readStringArray(XP_REWARDS_KEY);
}

function readTokenRewards(): string[] {
  return readStringArray(TOKEN_REWARDS_KEY);
}

function readTokenSpends(): string[] {
  return readStringArray(TOKEN_SPENDS_KEY);
}

function getStoredTokenBalance(): number {
  if (typeof window === "undefined") return 0;

  try {
    const value = Number(localStorage.getItem(TOKEN_KEY));

    return Number.isFinite(value)
      ? Math.max(0, Math.floor(value))
      : 0;
  } catch (error) {
    console.error("Gagal membaca saldo Token:", error);
    return 0;
  }
}

function readTransactions(): TokenTransaction[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(TOKEN_TRANSACTIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is TokenTransaction =>
        item !== null &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.amount === "number" &&
        typeof item.balanceAfter === "number" &&
        typeof item.description === "string"
    );
  } catch {
    return [];
  }
}

function appendTransaction(
  transaction: TokenTransaction
): void {
  const history = readTransactions();

  // Simpan transaksi terbaru di urutan pertama.
  // Batasi riwayat lokal agar penyimpanan tidak terus membesar.
  const updated = [
    transaction,
    ...history.filter((item) => item.id !== transaction.id),
  ].slice(0, 2000);

  localStorage.setItem(
    TOKEN_TRANSACTIONS_KEY,
    JSON.stringify(updated)
  );
}

// =====================================================
// RANKS
// =====================================================

// Jalur peringkat pemain. `from` adalah level pertama untuk rank tersebut.
// Dipakai getLevelInfo dan halaman profil, jadi ubah di sini saja.
export const RANKS = [
  { name: "Minarai", kanji: "見習い", from: 1 },
  { name: "Kenshi", kanji: "剣士", from: 3 },
  { name: "Bushi", kanji: "武士", from: 6 },
  { name: "Samurai", kanji: "侍", from: 10 },
  { name: "Hatamoto", kanji: "旗本", from: 15 },
  { name: "Daimyo", kanji: "大名", from: 21 },
  { name: "Shogun", kanji: "将軍", from: 28 },
  { name: "Tenkaichi", kanji: "天下一", from: 36 },
  { name: "Hao", kanji: "覇王", from: 45 },
  { name: "Ryujin", kanji: "龍神", from: 55 },
  { name: "Mugen", kanji: "無限", from: 66 },
  { name: "Tenjin", kanji: "天神", from: 78 },
  { name: "Kensei", kanji: "剣聖", from: 91 },
  { name: "Nihonjin", kanji: "日本人", from: 105 },
] as const;

export type FudeRank = (typeof RANKS)[number];

export type RewardUnlockNotice =
  | {
      id: string;
      type: "aura-frame";
      name: string;
      level: number;
      description?: string;
      categoryLabel?: string;
    }
  | {
      id: string;
      type: "image-item";
      name: string;
      imageUrl?: string;
      description?: string;
      categoryLabel?: string;
      rarity?: string;
      amount?: number;
    };

export type RankUnlockNotice = Extract<RewardUnlockNotice, { type: "aura-frame" }>;
export type RewardUnlockInput = RewardUnlockNotice;

export const REWARD_UNLOCK_EVENT = "fude-reward-unlocked";
/** Event lama tetap didukung untuk simulasi dan data rank yang sudah ada. */
export const RANK_UNLOCK_EVENT = "fude-rank-unlocked";

const REWARD_UNLOCK_QUEUE_KEY = "fude_reward_unlock_queue";
const REWARD_UNLOCK_SEEN_KEY = "fude_reward_unlock_seen";
const LEGACY_RANK_UNLOCK_QUEUE_KEY = "fude_rank_unlock_queue";
const LEGACY_RANK_UNLOCK_SEEN_KEY = "fude_rank_unlock_seen";

function parseRewardUnlocks(value: unknown): RewardUnlockNotice[] {
  if (!Array.isArray(value)) return [];

  const results: RewardUnlockNotice[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || !("id" in item) || !("name" in item)) continue;
    if (typeof item.id !== "string" || typeof item.name !== "string") continue;

    // Data rank yang dibuat sebelum Universal Reward tetap dimigrasikan otomatis.
    if (
      !("type" in item) &&
      "level" in item &&
      typeof item.level === "number"
    ) {
      results.push({
        id: item.id,
        type: "aura-frame",
        name: item.name,
        level: item.level,
        description: "Aura frame rank baru berhasil dibuka.",
        categoryLabel: "AURA FRAME",
      });
      continue;
    }

    if ("type" in item && item.type === "aura-frame" && "level" in item && typeof item.level === "number") {
      results.push({
        id: item.id,
        type: "aura-frame",
        name: item.name,
        level: item.level,
        description: "description" in item && typeof item.description === "string" ? item.description : undefined,
        categoryLabel: "categoryLabel" in item && typeof item.categoryLabel === "string" ? item.categoryLabel : "AURA FRAME",
      });
      continue;
    }

    if ("type" in item && item.type === "image-item") {
      results.push({
        id: item.id,
        type: "image-item",
        name: item.name,
        imageUrl: "imageUrl" in item && typeof item.imageUrl === "string" ? item.imageUrl : undefined,
        description: "description" in item && typeof item.description === "string" ? item.description : undefined,
        categoryLabel: "categoryLabel" in item && typeof item.categoryLabel === "string" ? item.categoryLabel : "REWARD ITEM",
        rarity: "rarity" in item && typeof item.rarity === "string" ? item.rarity : undefined,
        amount: "amount" in item && typeof item.amount === "number" ? item.amount : undefined,
      });
    }
  }

  return results;
}

function readPendingRewardUnlocks(): RewardUnlockNotice[] {
  try {
    const raw = localStorage.getItem(REWARD_UNLOCK_QUEUE_KEY);
    const legacyRaw = localStorage.getItem(LEGACY_RANK_UNLOCK_QUEUE_KEY);
    const current = parseRewardUnlocks(raw ? JSON.parse(raw) : []);
    const legacy = parseRewardUnlocks(legacyRaw ? JSON.parse(legacyRaw) : []);
    const merged = new Map<string, RewardUnlockNotice>();

    for (const item of [...legacy, ...current]) merged.set(item.id, item);
    return [...merged.values()];
  } catch {
    return [];
  }
}

/**
 * Tambahkan hadiah ke antrean unlock universal.
 *
 * Contoh hadiah visual baru (avatar, badge, scroll, atau item gacha):
 * enqueueRewardUnlock({
 *   id: "profile-avatar:sakura",
 *   type: "image-item",
 *   name: "Sakura",
 *   categoryLabel: "FOTO PROFIL",
 *   imageUrl: "/rewards/avatars/sakura.webp",
 *   description: "Foto profil Sakura berhasil diperoleh.",
 * });
 *
 * Jenis hadiah visual biasa memakai renderer image-item yang sudah tersedia.
 */
export function enqueueRewardUnlock(reward: RewardUnlockInput): boolean {
  if (typeof window === "undefined") return false;
  if (!reward.id || !reward.name) return false;

  try {
    const pending = readPendingRewardUnlocks();
    const seen = new Set([
      ...readStringArray(REWARD_UNLOCK_SEEN_KEY),
      ...readStringArray(LEGACY_RANK_UNLOCK_SEEN_KEY),
    ]);
    const queued = new Set(pending.map((item) => item.id));

    if (seen.has(reward.id) || queued.has(reward.id)) return false;

    localStorage.setItem(
      REWARD_UNLOCK_QUEUE_KEY,
      JSON.stringify([...pending, reward])
    );
    window.dispatchEvent(new Event(REWARD_UNLOCK_EVENT));
    // Kompatibilitas untuk skrip simulasi lama.
    if (reward.type === "aura-frame") {
      window.dispatchEvent(new Event(RANK_UNLOCK_EVENT));
    }
    return true;
  } catch (error) {
    console.error("Gagal menyimpan hadiah unlock:", error);
    return false;
  }
}

/** Ambil antrean sekali saja; semua jenis hadiah memakai ledger seen yang sama. */
export function consumePendingRewardUnlocks(): RewardUnlockNotice[] {
  if (typeof window === "undefined") return [];

  try {
    const pending = readPendingRewardUnlocks();
    const seen = new Set([
      ...readStringArray(REWARD_UNLOCK_SEEN_KEY),
      ...readStringArray(LEGACY_RANK_UNLOCK_SEEN_KEY),
    ]);
    const fresh = pending.filter((item) => !seen.has(item.id));

    localStorage.setItem(
      REWARD_UNLOCK_SEEN_KEY,
      JSON.stringify([...seen, ...fresh.map((item) => item.id)].slice(-200))
    );
    localStorage.setItem(REWARD_UNLOCK_QUEUE_KEY, "[]");
    localStorage.setItem(LEGACY_RANK_UNLOCK_QUEUE_KEY, "[]");

    return fresh;
  } catch (error) {
    console.error("Gagal membaca antrean reward unlock:", error);
    return [];
  }
}

/** Rank otomatis masuk antrean Universal Reward saat EXP melewati level rank. */
function enqueueRankUnlocks(previousXp: number, nextXp: number): void {
  if (typeof window === "undefined" || nextXp <= previousXp) return;

  const previousLevel = getLevelInfo(previousXp).level;
  const nextLevel = getLevelInfo(nextXp).level;
  if (nextLevel <= previousLevel) return;

  const unlocked = RANKS.filter(
    (rank) => rank.from > previousLevel && rank.from <= nextLevel
  );

  for (const rank of unlocked) {
    enqueueRewardUnlock({
      id: `rank:${rank.name}:${rank.from}`,
      type: "aura-frame",
      name: rank.name,
      level: rank.from,
      categoryLabel: "AURA FRAME",
      description: `Aura Frame ${rank.name} kini terbuka dan siap digunakan.`,
    });
  }
}

export function getRankForLevel(level: number): FudeRank {
  const safeLevel = Math.max(1, Math.floor(level));
  let current: FudeRank = RANKS[0];

  for (const rank of RANKS) {
    if (safeLevel >= rank.from) current = rank;
  }

  return current;
}

// =====================================================
// PROGRESSIVE EXP LEVEL
// =====================================================

export function getRequiredXpForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));

  return XP_PER_LEVEL +
    (safeLevel - 1) * XP_LEVEL_INCREMENT;
}

// Total EXP yang dibutuhkan untuk mencapai level tertentu.
function getTotalXpForLevel(level: number): number {
  const previousLevels = Math.max(0, Math.floor(level) - 1);

  return (
    XP_PER_LEVEL * previousLevels +
    (XP_LEVEL_INCREMENT *
      previousLevels *
      (previousLevels - 1)) / 2
  );
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Number.isFinite(totalXp)
    ? Math.max(0, Math.floor(totalXp))
    : 0;

  // Cari level berdasarkan kurva EXP progresif.
  // Rumus ini menghindari loop panjang ketika EXP sangat besar.
  const discriminant =
    450 * 450 + 200 * safeXp;

  const previousLevels = Math.max(
    0,
    Math.floor(
      (-450 + Math.sqrt(discriminant)) / 100
    )
  );

  const level = previousLevels + 1;

  const xpBeforeCurrentLevel =
    getTotalXpForLevel(level);

  const requiredExp = getRequiredXpForLevel(level);

  const currentExp = Math.max(
    0,
    safeXp - xpBeforeCurrentLevel
  );

  const remainingExp = Math.max(
    0,
    requiredExp - currentExp
  );

  const rank: string = getRankForLevel(level).name;

  return {
    level,
    rank,
    currentExp,
    requiredExp,
    progressPercent: Math.min(
      100,
      (currentExp / requiredExp) * 100
    ),
    remainingExp,
  };
}

// =====================================================
// INITIALIZE LEGACY EXP
// =====================================================

const LEGACY_BAB_COMPLETION_XP = 100;
const LEGACY_JLPT_COMPLETION_XP = 50;
const N3_BAB_OFFSET = 50;
const MAX_N3_BAB_PROGRESS = 99;

type StoredJlptResult = {
  setId: string;
  completed: boolean;
  scorePercent: number;
  hasHighScoreReward: boolean;
};

function readStoredIds(key: string, field: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const value = parsed?.[field];
    if (!Array.isArray(value)) return [];
    return Array.from(new Set(value.filter(
      (item): item is string => typeof item === "string" && item.length > 0
    )));
  } catch {
    return [];
  }
}

function readStoredJlptResults(rewards: Set<string>, events: Map<string, FudeXpEvent>): StoredJlptResult[] {
  const results: StoredJlptResult[] = [];

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith("jlpt_result_")) continue;

    const setId = key.slice("jlpt_result_".length);
    if (!setId) continue;

    try {
      const raw = localStorage.getItem(key);
      const result = raw ? JSON.parse(raw) : null;
      if (!result || typeof result !== "object") continue;

      const completed = result.completedOnce === true || result.isFinished === true;
      const storedPercent = Number(result.scorePercent);
      const scorePercent = Number.isFinite(storedPercent)
        ? (storedPercent >= 0 && storedPercent <= 1 ? storedPercent * 100 : storedPercent)
        : result.isPerfect === true ? 100 : 0;
      const highScoreId = `jlpt-high-score:${setId}`;

      results.push({
        setId,
        completed,
        scorePercent,
        hasHighScoreReward:
          result.isPerfect === true ||
          scorePercent >= 80 ||
          rewards.has(highScoreId) ||
          events.has(highScoreId),
      });
    } catch {
      // Abaikan hasil JLPT lama yang tidak valid.
    }
  }

  return results;
}

function initializeXp(): void {
  if (typeof window === "undefined") return;

  if (isServerEconomyActive()) {
    if (localStorage.getItem(XP_KEY) === null) {
      localStorage.setItem(XP_KEY, "0");
      localStorage.setItem(XP_BASE_KEY, "0");
      localStorage.setItem(XP_EVENTS_KEY, "[]");
      localStorage.setItem(XP_REWARDS_KEY, "[]");
    }
    return;
  }

  if (localStorage.getItem(XP_KEY) !== null) {
    // Versi lama dapat memiliki saldo EXP tanpa ledger klaim.
    // Rekonstruksi penanda dari progres/hasil tersimpan tanpa mengubah saldo.
    let hasValidXpLedger = false;
    try {
      const rawLedger = localStorage.getItem(XP_REWARDS_KEY);
      const parsedLedger = rawLedger === null ? null : JSON.parse(rawLedger);
      hasValidXpLedger =
        Array.isArray(parsedLedger) &&
        parsedLedger.every((item: unknown) => typeof item === "string");
    } catch {
      hasValidXpLedger = false;
    }

    if (!hasValidXpLedger) {
      const migratedRewards = new Set<string>();
      const progress = Number(getProgress());
      const completedBab = Number.isFinite(progress)
        ? Math.max(0, Math.floor(progress) - 1)
        : 0;

      for (let bab = 1; bab <= completedBab; bab += 1) {
        migratedRewards.add(`bab:${bab}`);
      }

      const n3Progress = Number(getN3Progress());
      const completedN3Bab = Number.isFinite(n3Progress)
        ? Math.min(MAX_N3_BAB_PROGRESS, Math.max(0, Math.floor(n3Progress) - 1))
        : 0;
      for (let chapter = 1; chapter <= completedN3Bab; chapter += 1) {
        migratedRewards.add(`bab:${N3_BAB_OFFSET + chapter}`);
      }

      const eventMap = new Map<string, FudeXpEvent>();
      for (const event of readXpEvents()) {
        eventMap.set(event.id, event);
      }
      const jlptResults = readStoredJlptResults(migratedRewards, eventMap);
      for (const result of jlptResults) {
        if (!result.completed) continue;
        migratedRewards.add(`jlpt:${result.setId}`);
        migratedRewards.add(`jlpt-completion:${result.setId}`);
        if (result.hasHighScoreReward) {
          migratedRewards.add(`jlpt-high-score:${result.setId}`);
        }
      }

      localStorage.setItem(
        XP_REWARDS_KEY,
        JSON.stringify(Array.from(migratedRewards))
      );
    }

    return;
  }

  // XP_KEY belum pernah dibuat: inisialisasi dengan tarif lama terlebih dahulu.
  // syncCompletedActivityXp() akan memberikan selisih ke tarif baru secara idempoten.
  const progress = Number(getProgress());
  const completedBab = Number.isFinite(progress)
    ? Math.max(0, Math.floor(progress) - 1)
    : 0;

  let totalXp = completedBab * LEGACY_BAB_COMPLETION_XP;
  const rewards: string[] = [];

  for (let bab = 1; bab <= completedBab; bab += 1) {
    rewards.push(`bab:${bab}`);
  }

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith("jlpt_result_")) continue;

    try {
      const raw = localStorage.getItem(key);
      const result = raw ? JSON.parse(raw) : null;
      if (result?.completedOnce === true || result?.isFinished === true) {
        const setId = key.slice("jlpt_result_".length);
        if (setId && !rewards.includes(`jlpt:${setId}`)) {
          totalXp += LEGACY_JLPT_COMPLETION_XP;
          rewards.push(`jlpt:${setId}`);
        }
      }
    } catch {
      // Lewati hasil JLPT lama yang tidak valid.
    }
  }

  localStorage.setItem(XP_KEY, String(totalXp));
  localStorage.setItem(XP_REWARDS_KEY, JSON.stringify(rewards));
}

/**
 * Menjaga reward untuk semua progres tersimpan tetap sesuai tarif terbaru.
 * Tiap aktivitas memakai ID stabil sehingga migrasi aman dipanggil berulang,
 * termasuk saat progres cloud baru selesai disinkronkan ke perangkat.
 */
let isSyncingCompletedXp = false;

function syncCompletedActivityXp(): void {
  if (typeof window === "undefined" || isSyncingCompletedXp) return;
  if (isServerEconomyActive()) return;
  isSyncingCompletedXp = true;

  let xpAdded = 0;
  let scaleAdjusted = 0;

  try {
    const oldXpRaw = localStorage.getItem(XP_KEY);
    const currentXp = oldXpRaw !== null && /^\d+$/.test(oldXpRaw)
      ? Number(oldXpRaw)
      : 0;
    const oldEvents = readXpEvents();
    const eventMap = new Map<string, FudeXpEvent>();
    for (const event of oldEvents) {
      eventMap.set(event.id, event);
    }
    const rewards = new Set(readRewards());

    const ensureReward = (
      rewardId: string,
      targetAmount: number,
      legacyAmount: number | null,
      legacyAliases: string[] = []
    ) => {
      const existingEvent = eventMap.get(rewardId);

      if (existingEvent) {
        const difference = Math.max(0, targetAmount - existingEvent.amount);
        const adjustmentId = `reward-scale-v2:${rewardId}`;
        if (difference > 0 && !eventMap.has(adjustmentId)) {
          eventMap.set(adjustmentId, { id: adjustmentId, amount: difference });
          xpAdded += difference;
          scaleAdjusted += difference;
        }
      } else {
        const hasLegacyClaim = [rewardId, ...legacyAliases].some((id) => rewards.has(id));
        if (hasLegacyClaim) {
          const difference = legacyAmount === null
            ? 0
            : Math.max(0, targetAmount - legacyAmount);
          const adjustmentId = `reward-scale-v2:${rewardId}`;
          if (difference > 0 && !eventMap.has(adjustmentId)) {
            eventMap.set(adjustmentId, { id: adjustmentId, amount: difference });
            xpAdded += difference;
          }
        } else {
          eventMap.set(rewardId, { id: rewardId, amount: targetAmount });
          xpAdded += targetAmount;
        }
      }

      rewards.add(rewardId);
      for (const alias of legacyAliases) rewards.add(alias);
    };

    const progress = Number(getProgress());
    const completedMinnaBab = Number.isFinite(progress)
      ? Math.min(50, Math.max(0, Math.floor(progress) - 1))
      : 0;
    for (let bab = 1; bab <= completedMinnaBab; bab += 1) {
      ensureReward(`bab:${bab}`, BAB_COMPLETION_XP, LEGACY_BAB_COMPLETION_XP);
    }

    const n3Progress = Number(getN3Progress());
    const completedN3Bab = Number.isFinite(n3Progress)
      ? Math.min(MAX_N3_BAB_PROGRESS, Math.max(0, Math.floor(n3Progress) - 1))
      : 0;
    for (let chapter = 1; chapter <= completedN3Bab; chapter += 1) {
      const babId = N3_BAB_OFFSET + chapter;
      ensureReward(`bab:${babId}`, BAB_COMPLETION_XP, LEGACY_BAB_COMPLETION_XP);
    }

    const jlptResults = readStoredJlptResults(rewards, eventMap);
    for (const result of jlptResults) {
      if (!result.completed) continue;
      ensureReward(
        `jlpt-completion:${result.setId}`,
        JLPT_COMPLETION_XP,
        LEGACY_JLPT_COMPLETION_XP,
        [`jlpt:${result.setId}`]
      );
      if (result.hasHighScoreReward) {
        ensureReward(
          `jlpt-high-score:${result.setId}`,
          JLPT_HIGH_SCORE_BONUS_XP,
          25
        );
      }
    }

    for (const lessonId of readStoredIds("fude_irodori_progress_v1", "completedLessons")) {
      ensureReward(
        `irodori-lesson:${lessonId}`,
        IRODORI_LESSON_COMPLETION_XP,
        null
      );
    }

    for (const storyId of readStoredIds("fude_learning_progress_v1", "completedStories")) {
      ensureReward(
        `reading-story:${storyId}`,
        READING_STORY_COMPLETION_XP,
        null
      );
    }

    for (const categoryId of readStoredIds("fude_learning_progress_v1", "completedPracticalCategories")) {
      ensureReward(
        `practical-category:${categoryId}`,
        PRACTICAL_CATEGORY_COMPLETION_XP,
        null
      );
    }

    for (const fieldId of readStoredIds("fude_learning_progress_v1", "completedSswFields")) {
      ensureReward(
        `practical-category:ssw-${fieldId}`,
        PRACTICAL_CATEGORY_COMPLETION_XP,
        null
      );
    }

    const nextEvents = Array.from(eventMap.values());
    const oldEventTotal = oldEvents.reduce((sum, event) => sum + event.amount, 0);
    let base = Math.max(0, currentXp - oldEventTotal);
    const trackedBefore = base + oldEventTotal;
    if (currentXp > trackedBefore) base += currentXp - trackedBefore;

    const nextTotal = base + nextEvents.reduce((sum, event) => sum + event.amount, 0);
    const nextRewards = Array.from(rewards);

    if (
      nextEvents.length !== oldEvents.length ||
      nextRewards.length !== readRewards().length ||
      nextTotal !== currentXp
    ) {
      localStorage.setItem(XP_BASE_KEY, String(base));
      localStorage.setItem(XP_EVENTS_KEY, JSON.stringify(nextEvents));
      localStorage.setItem(XP_KEY, String(nextTotal));
      localStorage.setItem(XP_REWARDS_KEY, JSON.stringify(nextRewards));
    }
  } catch (error) {
    console.error("Gagal menyelaraskan reward EXP materi:", error);
    return;
  } finally {
    isSyncingCompletedXp = false;
  }

  if (scaleAdjusted > 0) ignoreDailyXp(scaleAdjusted);
  if (xpAdded > 0) {
    window.dispatchEvent(new Event(XP_UPDATED_EVENT));
    notifyFudeLocalDataChanged(XP_KEY);
  }
}

// =====================================================
// INITIALIZE TOKEN ECONOMY
// =====================================================

function initializeTokenEconomy(): void {
  if (typeof window === "undefined") return;

  initializeXp();

  if (isServerEconomyActive()) {
    if (localStorage.getItem(TOKEN_KEY) === null) {
      localStorage.setItem(TOKEN_KEY, "0");
      localStorage.setItem(TOKEN_REWARDS_KEY, "[]");
      localStorage.setItem(TOKEN_SPENDS_KEY, "[]");
    }
    return;
  }

  if (
    localStorage.getItem(ECONOMY_VERSION_KEY) === "1"
  ) {
    return;
  }

  // Jika saldo token sudah ada, pertahankan nilainya. Rekonstruksi ledger
  // yang hilang dari riwayat transaksi dan progres lama agar klaim yang
  // pernah terjadi tidak terbuka kembali setelah migrasi.
  if (localStorage.getItem(TOKEN_KEY) !== null) {
    const hasValidStringArray = (key: string): boolean => {
      try {
        const raw = localStorage.getItem(key);
        if (raw === null) return false;
        return Array.isArray(JSON.parse(raw)) &&
          JSON.parse(raw).every((item: unknown) => typeof item === "string");
      } catch {
        return false;
      }
    };

    if (
      !hasValidStringArray(TOKEN_REWARDS_KEY) ||
      !hasValidStringArray(TOKEN_SPENDS_KEY)
    ) {
      const tokenRewards = new Set(readTokenRewards());
      const tokenSpends = new Set(readTokenSpends());

      // Riwayat transaksi menjadi sumber utama untuk ledger lama.
      for (const transaction of readTransactions()) {
        if (transaction.type === "spend") {
          tokenSpends.add(transaction.id);
        } else if (
          transaction.type === "earn" ||
          transaction.type === "migration"
        ) {
          tokenRewards.add(transaction.id);
        }
      }

      // Rekonstruksi reward bab dan milestone dari progres yang tersimpan.
      const progress = Number(getProgress());
      const completedBab = Number.isFinite(progress)
        ? Math.max(0, Math.floor(progress) - 1)
        : 0;

      for (let bab = 1; bab <= completedBab; bab++) {
        tokenRewards.add(`chapter:${bab}`);
        if (bab % 10 === 0) {
          tokenRewards.add(`chapter-milestone:${bab}`);
        }
      }

      // Reward level-up yang sudah tercapai tidak boleh diklaim ulang.
      const currentXp = Number(localStorage.getItem(XP_KEY)) || 0;
      const currentLevel = getLevelInfo(currentXp).level;
      for (let level = 2; level <= currentLevel; level++) {
        tokenRewards.add(`level-up:${level}`);
      }

      // Hasil perfect yang tersimpan menandakan reward JLPT pernah memenuhi syarat.
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith("jlpt_result_")) continue;

        try {
          const raw = localStorage.getItem(key);
          const result = raw ? JSON.parse(raw) : null;
          if (result?.isPerfect === true) {
            const setId = key.slice("jlpt_result_".length);
            if (setId) tokenRewards.add(`jlpt-perfect:${setId}`);
          }
        } catch {
          // Lewati hasil JLPT lama yang tidak valid.
        }
      }

      localStorage.setItem(
        TOKEN_REWARDS_KEY,
        JSON.stringify(Array.from(tokenRewards))
      );
      localStorage.setItem(
        TOKEN_SPENDS_KEY,
        JSON.stringify(Array.from(tokenSpends))
      );
    }

    localStorage.setItem(ECONOMY_VERSION_KEY, "1");
    return;
  }

  /*
   * MIGRASI PROGRES LAMA
   *
   * Bab yang sudah selesai sebelum sistem token dibuat
   * tetap memperoleh reward satu kali.
   */

  const completedBab = Number(getProgress());

  const safeCompletedBab = Number.isFinite(completedBab)
    ? Math.max(0, Math.floor(completedBab) - 1)
    : 0;

  const rewardIds = new Set<string>();
  const xpRewardIds = readRewards();

  // Ambil pencapaian bab dari reward EXP lama dan progres.
  for (let bab = 1; bab <= safeCompletedBab; bab++) {
    rewardIds.add(`chapter:${bab}`);
  }

  // Pertahankan pencatatan bab yang pernah diberi EXP.
  for (const id of xpRewardIds) {
    const match = id.match(/^bab:(\d+)$/);

    if (match) {
      rewardIds.add(`chapter:${Number(match[1])}`);
    }
  }

  let migratedTokens = 0;

  // Reward bab.
  migratedTokens += rewardIds.size * CHAPTER_TOKEN_REWARD;

  const completedChapters = Array.from(rewardIds)
    .map((id) => Number(id.slice("chapter:".length)))
    .filter((bab) => Number.isInteger(bab) && bab > 0);

  // Bonus milestone setiap 10 bab.
  for (const bab of completedChapters) {
    if (bab % 10 === 0) {
      const milestoneId = `chapter-milestone:${bab}`;

      if (!rewardIds.has(milestoneId)) {
        rewardIds.add(milestoneId);
        migratedTokens += CHAPTER_MILESTONE_TOKEN_BONUS;
      }
    }
  }

  // Reward level-up berdasarkan EXP yang sudah dimiliki.
  const existingXp = Number(localStorage.getItem(XP_KEY)) || 0;
  const existingLevel = getLevelInfo(existingXp).level;

  for (let level = 2; level <= existingLevel; level++) {
    const levelRewardId = `level-up:${level}`;

    if (!rewardIds.has(levelRewardId)) {
      rewardIds.add(levelRewardId);
      migratedTokens += LEVEL_UP_TOKEN_REWARD;
    }
  }

  // Migrasikan reward Perfect Score JLPT yang sudah tercapai sebelum
  // ekonomi Token pertama kali diinisialisasi.
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith("jlpt_result_")) continue;

    try {
      const raw = localStorage.getItem(key);
      const result = raw ? JSON.parse(raw) : null;
      if (result?.isPerfect !== true) continue;

      const setId = key.slice("jlpt_result_".length);
      const perfectRewardId = `jlpt-perfect:${setId}`;

      if (setId && !rewardIds.has(perfectRewardId)) {
        rewardIds.add(perfectRewardId);
        migratedTokens += JLPT_PERFECT_TOKEN_REWARD;
      }
    } catch {
      // Lewati hasil JLPT lama yang tidak valid.
    }
  }

  localStorage.setItem(
    TOKEN_REWARDS_KEY,
    JSON.stringify(Array.from(rewardIds))
  );

  localStorage.setItem(TOKEN_SPENDS_KEY, "[]");
  localStorage.setItem(TOKEN_KEY, String(migratedTokens));

  localStorage.setItem(ECONOMY_VERSION_KEY, "1");

  if (migratedTokens > 0) {
    appendTransaction({
      id: "legacy-economy-migration",
      type: "migration",
      amount: migratedTokens,
      balanceAfter: migratedTokens,
      description: "Migrasi reward dari progres Fude sebelumnya",
      createdAt: Date.now(),
    });
  }
}

// =====================================================
// GET EXP AND TOKEN
// =====================================================

export function getFudeXp(): number {
  if (typeof window === "undefined") return 0;

  try {
    initializeXp();
    syncCompletedActivityXp();
  } catch (error) {
    console.error("Gagal menginisialisasi data EXP:", error);
  }

  try {
    const xp = Number(localStorage.getItem(XP_KEY));

    return Number.isFinite(xp)
      ? Math.max(0, Math.floor(xp))
      : 0;
  } catch (error) {
    console.error("Gagal membaca saldo EXP:", error);
    return 0;
  }
}

// =====================================================
// EXP HADIAH (GACHA)
// =====================================================

function readGachaXpEvents(): FudeXpEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GACHA_XP_EVENTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FudeXpEvent =>
        !!item &&
        typeof item === "object" &&
        "id" in item &&
        "amount" in item &&
        typeof (item as FudeXpEvent).id === "string" &&
        (item as FudeXpEvent).id.length > 0 &&
        typeof (item as FudeXpEvent).amount === "number" &&
        Number.isFinite((item as FudeXpEvent).amount) &&
        (item as FudeXpEvent).amount > 0
    );
  } catch {
    return [];
  }
}

export function getGachaXp(): number {
  if (typeof window === "undefined") return 0;

  try {
    const raw = localStorage.getItem(GACHA_XP_KEY);
    const stored = raw === null ? Number.NaN : Number(raw);

    if (isServerEconomyActive()) {
      // Signed-in accounts only read the cache populated by the server. Never
      // fall back to the browser-owned XP event ledger for an account.
      return Number.isFinite(stored) && stored >= 0 ? Math.floor(stored) : 0;
    }

    if (Number.isFinite(stored) && stored > 0) return Math.floor(stored);
  } catch {
    // Abaikan penyimpanan yang tidak tersedia.
  }

  // Guest fallback: sum the local ledger if its cached total is missing.
  return readGachaXpEvents().reduce((sum, event) => sum + event.amount, 0);
}

/** Level EXP Hadiah (kurva sama dengan level belajar). */
export function getGachaLevelInfo(): LevelInfo {
  return getLevelInfo(getGachaXp());
}

export function subscribeGachaXp(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(GACHA_XP_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(GACHA_XP_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Saat level EXP Hadiah naik, Aura Frame Cahaya yang levelnya tercapai ikut terbuka. */
function enqueueGachaFrameUnlocks(previousXp: number, nextXp: number): void {
  if (nextXp <= previousXp) return;
  const previousLevel = getLevelInfo(previousXp).level;
  const nextLevel = getLevelInfo(nextXp).level;
  if (nextLevel <= previousLevel) return;
  const unlocked = RANKS.filter(
    (rank) => rank.from > previousLevel && rank.from <= nextLevel
  );
  for (const rank of unlocked) {
    enqueueRewardUnlock({
      id: `gacha-frame:light:${rank.name}:${rank.from}`,
      type: "aura-frame",
      name: rank.name,
      level: rank.from,
      categoryLabel: "AURA FRAME",
      description: `Aura Frame ${rank.name} kini terbuka lewat EXP Hadiah dan siap digunakan.`,
    });
  }
}

/** Apply the authoritative gacha XP balance returned by the server. */
export function applyServerGachaXp(totalXp: number, enqueueUnlocks: boolean = true): boolean {
  if (typeof window === "undefined" || !Number.isFinite(totalXp) || totalXp < 0) {
    return false;
  }

  const safeTotal = Math.floor(totalXp);
  const previousTotal = getGachaXp();
  const changed = previousTotal !== safeTotal;

  try {
    localStorage.setItem(GACHA_XP_KEY, String(safeTotal));
    // Server balance is authoritative; discard any guest/local event ledger.
    localStorage.setItem(GACHA_XP_EVENTS_KEY, "[]");
  } catch (error) {
    console.error("Gagal menerapkan EXP Hadiah dari server:", error);
    return false;
  }

  if (changed) {
    // Notifikasi unlock hanya saat kenaikan dari bermain, bukan sinkronisasi.
    if (enqueueUnlocks && previousTotal > 0) {
      enqueueGachaFrameUnlocks(previousTotal, safeTotal);
    }
    window.dispatchEvent(new Event(GACHA_XP_UPDATED_EVENT));
  }

  return changed;
}

/** Satu XP Scroll hanya memberi EXP Hadiah satu kali (id unik per roll). */
export function awardGachaXpOnce(rewardId: string, amount: number): boolean {
  if (typeof window === "undefined" || isServerEconomyActive()) return false;
  if (!rewardId || !Number.isFinite(amount) || amount <= 0) return false;

  try {
    const safeAmount = Math.floor(amount);
    if (safeAmount <= 0) return false;

    const events = readGachaXpEvents();
    if (events.some((event) => event.id === rewardId)) return false;

    const previousTotal = getGachaXp();
    const nextTotal = previousTotal + safeAmount;
    localStorage.setItem(GACHA_XP_KEY, String(nextTotal));
    localStorage.setItem(
      GACHA_XP_EVENTS_KEY,
      JSON.stringify([...events, { id: rewardId, amount: safeAmount }])
    );
    enqueueGachaFrameUnlocks(previousTotal, nextTotal);
    window.dispatchEvent(new Event(GACHA_XP_UPDATED_EVENT));
    return true;
  } catch (error) {
    console.error("Gagal memberikan EXP Hadiah:", error);
    return false;
  }
}

export function getFudeTokens(): number {
  if (!TOKEN_ECONOMY_ENABLED || typeof window === "undefined") return 0;

  try {
    initializeTokenEconomy();
  } catch (error) {
    console.error("Gagal menginisialisasi ekonomi Token:", error);
  }

  return getStoredTokenBalance();
}

export function getTokenTransactions(
  limit = 50
): TokenTransaction[] {
  if (!TOKEN_ECONOMY_ENABLED || typeof window === "undefined") return [];

  try {
    initializeTokenEconomy();
  } catch (error) {
    console.error("Gagal menginisialisasi riwayat Token:", error);
  }

  const safeLimit = Number.isFinite(limit)
    ? Math.max(1, Math.min(500, Math.floor(limit)))
    : 50;

  return readTransactions().slice(0, safeLimit);
}

// =====================================================
// INTERNAL TOKEN REWARD
// =====================================================

function awardTokenRewardOnce(
  rewardId: string,
  amount: number,
  description: string
): boolean {
  if (!TOKEN_ECONOMY_ENABLED || typeof window === "undefined") return false;
  if (isServerEconomyActive()) return false;

  if (
    !rewardId ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return false;
  }

  initializeTokenEconomy();

  const rewards = readTokenRewards();

  if (rewards.includes(rewardId)) {
    return false;
  }

  const safeAmount = Math.floor(amount);

  if (safeAmount <= 0) return false;

  const currentBalance = getStoredTokenBalance();
  const newBalance = currentBalance + safeAmount;

  try {
    // Catat klaim terlebih dahulu untuk menghindari duplikasi.
    localStorage.setItem(
      TOKEN_REWARDS_KEY,
      JSON.stringify([...rewards, rewardId])
    );

    localStorage.setItem(
      TOKEN_KEY,
      String(newBalance)
    );

    appendTransaction({
      id: rewardId,
      type: "earn",
      amount: safeAmount,
      balanceAfter: newBalance,
      description,
      createdAt: Date.now(),
    });

    window.dispatchEvent(
      new Event(TOKEN_UPDATED_EVENT)
    );
    notifyFudeLocalDataChanged(TOKEN_KEY);
    notifyFudeLocalDataChanged(TOKEN_REWARDS_KEY);

    return true;
  } catch (error) {
    // Jangan tinggalkan saldo atau klaim setengah tersimpan.
    try {
      localStorage.setItem(TOKEN_KEY, String(currentBalance));
      localStorage.setItem(
        TOKEN_REWARDS_KEY,
        JSON.stringify(rewards)
      );
    } catch (rollbackError) {
      console.error("Gagal mengembalikan reward token:", rollbackError);
    }

    console.error("Gagal memberikan token:", error);
    return false;
  }
}

// Kompensasi ketika seluruh badge dalam satu rarity sudah mencapai Level 3.
export function awardGachaMaxedRarityCompensationOnce(
  rewardId: string,
  rarity: string
): boolean {
  if (!rewardId || !rarity) return false;

  return awardTokenRewardOnce(
    `gacha-compensation:${rewardId}`,
    1,
    `Kompensasi Gacha rarity ${rarity} telah maksimal`
  );
}

// =====================================================
// CHAPTER REWARDS
// =====================================================

export function awardChapterCompletionOnce(
  chapter: number,
  isAdmin: boolean = false
): ChapterRewardResult {
  const emptyResult: ChapterRewardResult = {
    xpAwarded: false,
    chapterTokensAwarded: false,
    milestoneTokensAwarded: false,
  };

  if (typeof window === "undefined") return emptyResult;

  const bab = Math.floor(chapter);
  if (!Number.isFinite(bab) || bab < 1) return emptyResult;

  initializeXp();
  const xpAwarded = awardXpOnce(`bab:${bab}`, BAB_COMPLETION_XP);

  let chapterTokensAwarded = false;
  let milestoneTokensAwarded = false;

  if (!isAdmin && TOKEN_ECONOMY_ENABLED) {
    chapterTokensAwarded = awardTokenRewardOnce(
      `chapter:${bab}`,
      CHAPTER_TOKEN_REWARD,
      `Bab ${bab} selesai`
    );
    if (bab % 10 === 0) {
      milestoneTokensAwarded = awardTokenRewardOnce(
        `chapter-milestone:${bab}`,
        CHAPTER_MILESTONE_TOKEN_BONUS,
        `Milestone bab ${bab}`
      );
    }
  }

  return {
    xpAwarded,
    chapterTokensAwarded,
    milestoneTokensAwarded,
  };
}

// =====================================================
// JLPT TOKEN REWARDS
// =====================================================

// Panggil hanya setelah server atau sistem penilaian
// memastikan set tersebut memperoleh nilai 100%.
export function awardJlptPerfectRewardOnce(
  setId: string
): boolean {
  if (!TOKEN_ECONOMY_ENABLED || !setId || typeof setId !== "string") {
    return false;
  }

  return awardTokenRewardOnce(
    `jlpt-perfect:${setId}`,
    JLPT_PERFECT_TOKEN_REWARD,
    `Perfect Score: ${setId}`
  );
}

// Panggil setelah semua Practice Set wajib dalam satu
// level JLPT benar-benar diselesaikan.
export function awardJlptLevelCompletionOnce(
  level: string
): boolean {
  if (!TOKEN_ECONOMY_ENABLED) return false;
  const normalizedLevel = level.toUpperCase();
  const reward = JLPT_LEVEL_TOKEN_REWARDS[normalizedLevel];

  if (!reward) return false;

  return awardTokenRewardOnce(
    `jlpt-level:${normalizedLevel}`,
    reward,
    `Menyelesaikan JLPT ${normalizedLevel}`
  );
}

// Hadiah menuntaskan level duel Oni Kanji (token arc, peluang token hoki, XP
// Scroll) diberikan oleh server lewat /api/economy/oni untuk akun yang sudah
// login. Tidak ada jalur hadiah lokal untuk tamu; drop tamu ditampilkan terkunci.

// =====================================================
// SPEND TOKEN
// =====================================================

// Untuk summon dan fitur lain yang memerlukan token.
// Setiap actionId hanya boleh mengurangi saldo satu kali.
export function spendFudeTokensOnce(
  actionId: string,
  amount: number,
  description: string
): boolean {
  if (!TOKEN_ECONOMY_ENABLED || typeof window === "undefined") return false;
  if (isServerEconomyActive()) return false;

  if (
    !actionId ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return false;
  }

  initializeTokenEconomy();

  const spends = readTokenSpends();

  if (spends.includes(actionId)) {
    return false;
  }

  const safeAmount = Math.floor(amount);

  if (safeAmount <= 0) return false;

  const currentBalance = getStoredTokenBalance();

  if (currentBalance < safeAmount) {
    return false;
  }

  const newBalance = currentBalance - safeAmount;

  try {
    localStorage.setItem(
      TOKEN_SPENDS_KEY,
      JSON.stringify([...spends, actionId])
    );

    localStorage.setItem(
      TOKEN_KEY,
      String(newBalance)
    );

    appendTransaction({
      id: actionId,
      type: "spend",
      amount: -safeAmount,
      balanceAfter: newBalance,
      description,
      createdAt: Date.now(),
    });

    window.dispatchEvent(
      new Event(TOKEN_UPDATED_EVENT)
    );
    notifyFudeLocalDataChanged(TOKEN_KEY);
    notifyFudeLocalDataChanged(TOKEN_SPENDS_KEY);

    return true;
  } catch (error) {
    // Jika pencatatan transaksi gagal, kembalikan saldo dan
    // daftar spend agar pemanggil tidak kehilangan token.
    try {
      localStorage.setItem(TOKEN_KEY, String(currentBalance));
      localStorage.setItem(
        TOKEN_SPENDS_KEY,
        JSON.stringify(spends)
      );
    } catch (rollbackError) {
      console.error("Gagal mengembalikan saldo token:", rollbackError);
    }

    console.error("Gagal menggunakan token:", error);
    return false;
  }
}

// Kembalikan Token untuk transaksi yang sudah tercatat sebagai spend.
// ID refund unik memastikan pemanggilan ulang tidak menambah saldo dua kali.
export function refundFudeTokensOnce(
  actionId: string,
  amount: number,
  description: string
): boolean {
  if (!TOKEN_ECONOMY_ENABLED || typeof window === "undefined" || !actionId) return false;
  if (isServerEconomyActive()) return false;

  initializeTokenEconomy();

  if (!readTokenSpends().includes(actionId)) {
    return false;
  }

  const refundId = `refund:${actionId}`;
  if (readTokenRewards().includes(refundId)) {
    return true;
  }

  return awardTokenRewardOnce(
    refundId,
    amount,
    description
  );
}

// =====================================================
// EXP REWARD
// =====================================================

// Satu aktivitas hanya boleh memberikan EXP satu kali.
// Setiap level baru yang dicapai memberikan +5 token.
export function awardXpOnce(
  rewardId: string,
  amount: number
): boolean {
  if (typeof window === "undefined") return false;
  if (isServerEconomyActive()) return false;

  if (!rewardId || !Number.isFinite(amount) || amount <= 0) {
    return false;
  }

  try {
    initializeXp();

    const safeAmount = Math.floor(amount);
    if (safeAmount <= 0) return false;

    const initialRewards = readRewards();
    if (initialRewards.includes(rewardId)) return false;

    const xpState = getFudeXpSyncState();
    // getFudeXpSyncState dapat menjalankan backfill progres tersimpan.
    // Baca ulang ledger klaim agar marker hasil backfill tidak tertimpa data lama.
    const rewards = readRewards();
    if (rewards.includes(rewardId)) return false;

    // Cegah reward yang sudah tercatat di ledger baru diberikan kembali.
    if (xpState.events.some((event) => event.id === rewardId)) {
      localStorage.setItem(
        XP_REWARDS_KEY,
        JSON.stringify([...rewards, rewardId])
      );
      return false;
    }

    const newEvent: FudeXpEvent = {
      id: rewardId,
      amount: safeAmount,
    };

    const nextEvents = [...xpState.events, newEvent];
    const nextRewards = [...rewards, rewardId];

    const previousTotalXp =
      xpState.base +
      xpState.events.reduce((sum, event) => sum + event.amount, 0);

    const newTotalXp =
      xpState.base +
      nextEvents.reduce((sum, event) => sum + event.amount, 0);

    const oldXp = localStorage.getItem(XP_KEY);
    const oldRewards = localStorage.getItem(XP_REWARDS_KEY);
    const oldEvents = localStorage.getItem(XP_EVENTS_KEY);

    try {
      localStorage.setItem(XP_KEY, String(newTotalXp));
      localStorage.setItem(
        XP_REWARDS_KEY,
        JSON.stringify(nextRewards)
      );
      localStorage.setItem(
        XP_EVENTS_KEY,
        JSON.stringify(nextEvents)
      );

      enqueueRankUnlocks(previousTotalXp, newTotalXp);
      if (TOKEN_ECONOMY_ENABLED) {
        const previousLevel = getLevelInfo(previousTotalXp).level;
        const newLevel = getLevelInfo(newTotalXp).level;
        for (let level = previousLevel + 1; level <= newLevel; level++) {
          awardTokenRewardOnce(
            `level-up:${level}`,
            LEVEL_UP_TOKEN_REWARD,
            `Naik ke level ${level}`
          );
        }
      }
      window.dispatchEvent(new Event(XP_UPDATED_EVENT));
      notifyFudeLocalDataChanged(XP_KEY);

      return true;
    } catch (error) {
      // Kembalikan data jika salah satu penyimpanan gagal.
      const restore = (
        key: string,
        value: string | null
      ) => {
        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }
      };

      try {
        restore(XP_KEY, oldXp);
        restore(XP_REWARDS_KEY, oldRewards);
        restore(XP_EVENTS_KEY, oldEvents);
      } catch (rollbackError) {
        console.error("Gagal mengembalikan data EXP:", rollbackError);
      }

      console.error("Gagal memberikan EXP:", error);
      return false;
    }
  } catch (error) {
    console.error("Gagal memproses reward EXP:", error);
    return false;
  }
}

// =====================================================
// JLPT EXP REWARDS
// =====================================================

export function awardJlptCompletionXpOnce(
  setId: string
): boolean {
  if (!setId || typeof setId !== "string") {
    return false;
  }
  initializeXp();
  getFudeXp();
  const rewards = readRewards();

  // Cegah klaim ulang dari sistem reward lama.
  if (rewards.includes(`jlpt:${setId}`)) {
    return false;
  }

  return awardXpOnce(
    `jlpt-completion:${setId}`,
    JLPT_COMPLETION_XP
  );
}

export function awardJlptHighScoreBonusOnce(
  setId: string
): boolean {
  if (!setId || typeof setId !== "string") {
    return false;
  }
  // Bonus skor tinggi adalah reward terpisah dari EXP penyelesaian.
  // Marker migrasi lama jlpt:<setId> hanya mewakili EXP penyelesaian
  // dan tidak boleh menghalangi bonus 80% yang belum pernah diklaim.
  initializeXp();

  return awardXpOnce(
    `jlpt-high-score:${setId}`,
    JLPT_HIGH_SCORE_BONUS_XP
  );
}

// =====================================================
// PROFILE
// =====================================================

function readAudioSpeedPreference(value: unknown): FudeAudioSpeed {
  const allowed = [0.75, 0.85, 0.9, 1, 1.15];
  if (typeof value === "number" && allowed.includes(value)) {
    return value as FudeAudioSpeed;
  }
  try {
    const legacy = Number(localStorage.getItem("fude_audio_speed"));
    if (allowed.includes(legacy)) return legacy as FudeAudioSpeed;
  } catch {
    // Ignore unavailable browser storage and use the default.
  }
  return 1;
}

function readVocabularyTrackPreference(value: unknown): FudeVocabTrack {
  if (value === "minna" || value === "irodori" || value === "n3") return value;
  try {
    const saved = localStorage.getItem("fude_active_vocab_track_v1");
    return saved === "irodori" || saved === "n3" ? saved : "minna";
  } catch {
    return "minna";
  }
}

function readIrodoriCoursePreference(value: unknown): FudeIrodoriCourseId {
  const allowed: FudeIrodoriCourseId[] = [
    "starter",
    "elementary-1",
    "elementary-2",
    "pre-intermediate",
  ];
  if (typeof value === "string" && allowed.includes(value as FudeIrodoriCourseId)) {
    return value as FudeIrodoriCourseId;
  }
  try {
    const legacy = localStorage.getItem("fude_active_irodori_course_v1");
    return allowed.includes(legacy as FudeIrodoriCourseId)
      ? (legacy as FudeIrodoriCourseId)
      : "starter";
  } catch {
    return "starter";
  }
}

function readRankSidePreference(value: unknown): "light" | "dark" | "cute" | "cyber" | "ice" {
  if (value === "light" || value === "dark" || value === "cute" || value === "cyber" || value === "ice") return value;
  try {
    const legacy = localStorage.getItem("fude-rank-side");
    if (legacy === "dark" || legacy === "cute" || legacy === "cyber" || legacy === "ice") return legacy;
  } catch {
    // Ignore storage errors.
  }
  return "light";
}

function readRankVariantPreference(value: unknown): "ring" | "aura" {
  if (value === "ring" || value === "aura") return value;
  try {
    const legacy = localStorage.getItem("fude-rank-variant");
    if (legacy === "aura") return "aura";
  } catch {
    // Ignore storage errors.
  }
  return "ring";
}

function readRankDockDetailPreference(value: unknown): "simple" | "full" {
  if (value === "simple" || value === "full") return value;
  try {
    const legacy = localStorage.getItem("fude-rank-dock-detail");
    if (legacy === "full") return "full";
  } catch {
    // Ignore storage errors.
  }
  return "simple";
}

function readOwnedGachaFrames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value.filter(
        (id): id is string =>
          typeof id === "string" && /^frame:(?:dark|cute|cyber|ice):[1-9]\d*$/.test(id)
      )
    )
  );
}

function readRankTierChoicePreference(value: unknown, storageKey: string = "fude-rank-tier"): "auto" | number {
  if (value === "auto") return "auto";
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
    return value;
  }
  try {
    const legacy = localStorage.getItem(storageKey);
    if (legacy !== null && legacy !== "auto") {
      const numberValue = Number(legacy);
      if (Number.isInteger(numberValue) && numberValue >= 0) return numberValue;
    }
    // Fallback to global legacy key for side-specific reads.
    if (storageKey !== "fude-rank-tier") {
      const globalLegacy = localStorage.getItem("fude-rank-tier");
      if (globalLegacy !== null && globalLegacy !== "auto") {
        const numberValue = Number(globalLegacy);
        if (Number.isInteger(numberValue) && numberValue >= 0) return numberValue;
      }
    }
  } catch {
    // Ignore storage errors.
  }
  return "auto";
}

export function getFudeProfile(): FudeProfile {
  if (typeof window === "undefined") {
    return DEFAULT_PROFILE;
  }

  try {
    const raw = localStorage.getItem(PROFILE_KEY);

    if (!raw) {
      return {
        ...DEFAULT_PROFILE,
        // Migrate the old per-browser preference when no profile field exists yet.
        sidebarCollapsed:
          localStorage.getItem("fude_sidebar_collapsed") === "true",
        audioSpeed: readAudioSpeedPreference(undefined),
        activeVocabularyTrack: readVocabularyTrackPreference(undefined),
        activeIrodoriCourseId: readIrodoriCoursePreference(undefined),
        gachaSkipAnim: false,
        gachaPullCount:
          localStorage.getItem("fude_gacha_pull_count") === "10" ? 10 : 1,
        readingDisplay: undefined,
      };
    }

    const parsed = JSON.parse(raw);

    return {
      name: normalizePlayerName(parsed.name) || DEFAULT_PROFILE.name,

      avatar:
        typeof parsed.avatar === "string"
          ? parsed.avatar
          : DEFAULT_PROFILE.avatar,

      themeId: isFudeThemeId(parsed.themeId)
        ? parsed.themeId
        : DEFAULT_PROFILE.themeId,

      photoDataUrl:
        typeof parsed.photoDataUrl === "string"
          ? parsed.photoDataUrl
          : null,

      equippedBadgeId:
        typeof parsed.equippedBadgeId === "string"
          ? parsed.equippedBadgeId
          : null,

      photoPositionX:
        typeof parsed.photoPositionX === "number" &&
        Number.isFinite(parsed.photoPositionX)
          ? Math.min(100, Math.max(0, parsed.photoPositionX))
          : DEFAULT_PROFILE.photoPositionX,

      photoPositionY:
        typeof parsed.photoPositionY === "number" &&
        Number.isFinite(parsed.photoPositionY)
          ? Math.min(100, Math.max(0, parsed.photoPositionY))
          : DEFAULT_PROFILE.photoPositionY,

      photoZoom:
        typeof parsed.photoZoom === "number" &&
        Number.isFinite(parsed.photoZoom)
          ? Math.min(3, Math.max(1, parsed.photoZoom))
          : DEFAULT_PROFILE.photoZoom,

      equippedFrameId:
        typeof parsed.equippedFrameId === "string"
          ? parsed.equippedFrameId
          : DEFAULT_PROFILE.equippedFrameId,

      sidebarCollapsed:
        typeof parsed.sidebarCollapsed === "boolean"
          ? parsed.sidebarCollapsed
          : localStorage.getItem("fude_sidebar_collapsed") === "true",
      audioSpeed: readAudioSpeedPreference(parsed.audioSpeed),
      activeVocabularyTrack: readVocabularyTrackPreference(parsed.activeVocabularyTrack),
      activeIrodoriCourseId: readIrodoriCoursePreference(parsed.activeIrodoriCourseId),
      rankSide: readRankSidePreference(parsed.rankSide),
      rankVariant: readRankVariantPreference(parsed.rankVariant),
      rankDockDetail: readRankDockDetailPreference(parsed.rankDockDetail),
      rankTierChoice: readRankTierChoicePreference(parsed.rankTierChoice),
      rankTierChoiceLight: readRankTierChoicePreference(
        parsed.rankTierChoiceLight ?? parsed.rankTierChoice,
        "fude-rank-tier-light"
      ),
      rankTierChoiceDark: readRankTierChoicePreference(
        parsed.rankTierChoiceDark ?? parsed.rankTierChoice,
        "fude-rank-tier-dark"
      ),
      rankTierChoiceCute: readRankTierChoicePreference(
        parsed.rankTierChoiceCute ?? parsed.rankTierChoice,
        "fude-rank-tier-cute"
      ),
      rankTierChoiceCyber: readRankTierChoicePreference(
        parsed.rankTierChoiceCyber ?? parsed.rankTierChoice,
        "fude-rank-tier-cyber"
      ),
      rankTierChoiceIce: readRankTierChoicePreference(
        parsed.rankTierChoiceIce ?? parsed.rankTierChoice,
        "fude-rank-tier-ice"
      ),
      ownedGachaFrames: readOwnedGachaFrames(parsed.ownedGachaFrames),
      gachaSkipAnim:
        typeof parsed.gachaSkipAnim === "boolean"
          ? parsed.gachaSkipAnim
          : false,
      gachaPullCount:
        parsed.gachaPullCount === 10 || parsed.gachaPullCount === 1
          ? parsed.gachaPullCount
          : localStorage.getItem("fude_gacha_pull_count") === "10"
            ? 10
            : 1,
      readingDisplay:
        parsed.readingDisplay && typeof parsed.readingDisplay === "object"
          ? {
              furigana: typeof parsed.readingDisplay.furigana === "boolean" ? parsed.readingDisplay.furigana : true,
              kana: typeof parsed.readingDisplay.kana === "boolean" ? parsed.readingDisplay.kana : false,
              romaji: typeof parsed.readingDisplay.romaji === "boolean" ? parsed.readingDisplay.romaji : true,
              translation: typeof parsed.readingDisplay.translation === "boolean" ? parsed.readingDisplay.translation : true,
            }
          : (() => {
              try {
                const raw = localStorage.getItem("fude-reading-display-v1");
                if (!raw) return undefined;
                const saved = JSON.parse(raw) as Partial<{
                  furigana: boolean;
                  kana: boolean;
                  romaji: boolean;
                  translation: boolean;
                }>;
                return {
                  furigana: typeof saved.furigana === "boolean" ? saved.furigana : true,
                  kana: typeof saved.kana === "boolean" ? saved.kana : false,
                  romaji: typeof saved.romaji === "boolean" ? saved.romaji : true,
                  translation: typeof saved.translation === "boolean" ? saved.translation : true,
                };
              } catch {
                return undefined;
              }
            })(),
      lessonSessions:
        parsed.lessonSessions && typeof parsed.lessonSessions === "object"
          ? (parsed.lessonSessions as LessonSessionsProgress)
          : undefined,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

// Partial update agar mengubah nama tidak menghapus
// foto, badge, atau frame yang sudah dipilih.
export function saveFudeProfile(
  updates: Partial<FudeProfile>
): void {
  if (typeof window === "undefined") return;

  const current = getFudeProfile();

  // Nama selalu dinormalisasi ke batas karakter, termasuk dari pemanggil lain.
  const nextName =
    updates.name !== undefined
      ? normalizePlayerName(updates.name) || current.name
      : current.name;

  const updated: FudeProfile = {
    ...current,
    ...updates,
    name: nextName,
  };

  localStorage.setItem(
    PROFILE_KEY,
    JSON.stringify(updated)
  );

  window.dispatchEvent(
  new Event(PROFILE_UPDATED_EVENT)
  );

  notifyFudeLocalDataChanged(PROFILE_KEY);
}
