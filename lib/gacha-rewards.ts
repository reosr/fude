import { RANKS } from "./gamification";
import type { XpScrollSize } from "@/components/XpScrollArt";

export type GachaRewardKind = "frame" | "xp-scroll";
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "mythic" | "legendary";

export const RARITY_ORDER: Rarity[] = ["common", "uncommon", "rare", "epic", "mythic", "legendary"];

export interface FrameReward {
  kind: "frame";
  id: string;
  side: "dark" | "cute";
  tier: number;
  name: string;
  rarity: Rarity;
  /** Bobot peluang relatif (makin kecil makin langka). */
  weight: number;
}

export interface XpScrollReward {
  kind: "xp-scroll";
  id: string;
  size: XpScrollSize;
  name: string;
  xp: number;
  rarity: Rarity;
  weight: number;
}

export type GachaReward = FrameReward | XpScrollReward;

export interface RarityFx {
  /** 0..5, dipakai shader untuk memilih seberapa "wah" efeknya. */
  index: number;
  label: string;
  /** Kanji besar di belakang item. */
  kanji: string;
  /** Jumlah bintang yang muncul satu per satu. */
  stars: number;
  /** Warna CSS utama. */
  css: string;
  /** Warna utama / sekunder untuk shader (RGB 0..1). */
  gold: [number, number, number];
  lav: [number, number, number];
  /** Lama fase charging (detik). Makin langka makin lama. */
  chargeSeconds: number;
  /** Getaran layar puncak saat charging (px). */
  shake: number;
  /** Hentakan layar saat item muncul (px). */
  impact: number;
}

export const RARITY_FX: Record<Rarity, RarityFx> = {
  common: {
    index: 0,
    label: "COMMON",
    kanji: "並",
    stars: 1,
    css: "#C4CCDA",
    gold: [0.8, 0.84, 0.92],
    lav: [0.5, 0.58, 0.75],
    chargeSeconds: 1.5,
    shake: 1.5,
    impact: 3,
  },
  uncommon: {
    index: 1,
    label: "UNCOMMON",
    kanji: "良",
    stars: 2,
    css: "#7CF0B8",
    gold: [0.45, 1.0, 0.7],
    lav: [0.35, 0.8, 1.0],
    chargeSeconds: 1.8,
    shake: 3,
    impact: 5,
  },
  rare: {
    index: 2,
    label: "RARE",
    kanji: "稀",
    stars: 3,
    css: "#6DB8FF",
    gold: [0.4, 0.7, 1.0],
    lav: [0.55, 0.5, 1.0],
    chargeSeconds: 2.3,
    shake: 5,
    impact: 8,
  },
  epic: {
    index: 3,
    label: "EPIC",
    kanji: "極",
    stars: 4,
    css: "#C77DFF",
    gold: [0.75, 0.45, 1.0],
    lav: [1.0, 0.45, 0.85],
    chargeSeconds: 3.0,
    shake: 8,
    impact: 13,
  },
  mythic: {
    index: 4,
    label: "MYTHIC",
    kanji: "神",
    stars: 5,
    css: "#FF5470",
    gold: [1.0, 0.3, 0.42],
    lav: [1.0, 0.62, 0.3],
    chargeSeconds: 3.7,
    shake: 11,
    impact: 18,
  },
  legendary: {
    index: 5,
    label: "LEGENDARY",
    kanji: "伝説",
    stars: 6,
    css: "#FFD27A",
    gold: [1.0, 0.82, 0.42],
    lav: [1.0, 0.5, 0.25],
    chargeSeconds: 4.5,
    shake: 14,
    impact: 24,
  },
};

const SCROLL_XP: Record<XpScrollSize, number> = {
  small: 100,
  medium: 300,
  large: 1000,
};

/** Bobot relatif XP Scroll (jumlahnya 100). */
const SCROLL_WEIGHT: Record<XpScrollSize, number> = {
  small: 60,
  medium: 30,
  large: 10,
};

const SCROLL_RARITY: Record<XpScrollSize, Rarity> = {
  small: "common",
  medium: "uncommon",
  large: "rare",
};

/**
 * Porsi total semua Aura Frame di seluruh gacha (0.14 = sekitar 14%).
 * Ubah angka ini kalau mau frame lebih sering / lebih jarang.
 */
const FRAME_SHARE = 0.14;

/** Bobot relatif tier tertinggi sebelum dipangkat (tier terendah = 1). */
const FRAME_FLOOR = 0.2;
/** Makin besar, makin curam kelangkaan antar tier. */
const FRAME_STEEPNESS = 1.8;

function frameFraction(tier: number): number {
  return RANKS.length <= 1 ? 1 : tier / (RANKS.length - 1);
}

/** Level rendah: rare. Menengah: epic. Menengah ke atas: mythic. Paling atas: legendary. */
function frameRarity(tier: number): Rarity {
  const f = frameFraction(tier);
  if (f < 0.3) return "rare";
  if (f < 0.55) return "epic";
  if (f < 0.8) return "mythic";
  return "legendary";
}

function frameRawWeight(tier: number): number {
  const f = frameFraction(tier);
  return Math.pow(1 - (1 - FRAME_FLOOR) * f, FRAME_STEEPNESS);
}

export function buildGachaRewardPool(): GachaReward[] {
  const pool: GachaReward[] = [];

  const frames: FrameReward[] = [];
  for (const side of ["dark", "cute"] as const) {
    for (let tier = 0; tier < RANKS.length; tier++) {
      const rankName = RANKS[tier]?.name ?? `Tier ${tier + 1}`;
      frames.push({
        kind: "frame",
        id: `frame:${side}:${tier}`,
        side,
        tier,
        name: `Bingkai ${side === "dark" ? "Gelap" : "Cute"} ${rankName}`,
        rarity: frameRarity(tier),
        weight: frameRawWeight(tier),
      });
    }
  }

  const scrollTotal = Object.values(SCROLL_WEIGHT).reduce((a, b) => a + b, 0);
  const frameTotal = (scrollTotal * FRAME_SHARE) / (1 - FRAME_SHARE);
  const rawSum = frames.reduce((sum, f) => sum + f.weight, 0) || 1;
  for (const f of frames) {
    f.weight = (f.weight / rawSum) * frameTotal;
    pool.push(f);
  }

  for (const size of ["small", "medium", "large"] as XpScrollSize[]) {
    pool.push({
      kind: "xp-scroll",
      id: `xp-scroll:${size}`,
      size,
      name: `XP Scroll ${size === "small" ? "Kecil" : size === "medium" ? "Sedang" : "Besar"}`,
      xp: SCROLL_XP[size],
      rarity: SCROLL_RARITY[size],
      weight: SCROLL_WEIGHT[size],
    });
  }

  return pool;
}

export const GACHA_REWARD_POOL = buildGachaRewardPool();

/** Undian berbobot: reward dengan weight kecil lebih jarang keluar. */
export function pickRandomReward(pool: GachaReward[] = GACHA_REWARD_POOL): GachaReward {
  const total = pool.reduce((sum, r) => sum + r.weight, 0);
  let roll = Math.random() * total;
  for (const reward of pool) {
    roll -= reward.weight;
    if (roll <= 0) return reward;
  }
  return pool[pool.length - 1];
}

/** Peluang (0..1) sebuah reward di dalam pool. Berguna untuk menampilkan drop rate. */
export function getDropRate(reward: GachaReward, pool: GachaReward[] = GACHA_REWARD_POOL): number {
  const total = pool.reduce((sum, r) => sum + r.weight, 0);
  return total > 0 ? reward.weight / total : 0;
}