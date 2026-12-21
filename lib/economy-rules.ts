// Shared economy rules. Safe to import on the server and in the browser.
// These numbers mirror lib/gamification.ts. Keep them in sync.

export const XP_PER_LEVEL = 500;
export const XP_LEVEL_INCREMENT = 100;

export const BAB_COMPLETION_XP = 1000;
export const JLPT_COMPLETION_XP = 500;
export const JLPT_HIGH_SCORE_BONUS_XP = 250;
export const IRODORI_LESSON_COMPLETION_XP = 100;
export const READING_STORY_COMPLETION_XP = 50;
export const PRACTICAL_CATEGORY_COMPLETION_XP = 100;
export const VOCAB_PRACTICE_XP = 10;
export const DAILY_GOAL_BONUS_XP = 50;
export const DAILY_XP_GOAL = 500;

export const CHAPTER_TOKEN_REWARD = 25;
export const CHAPTER_MILESTONE_TOKEN_BONUS = 20;
export const LEVEL_UP_TOKEN_REWARD = 5;
export const JLPT_PERFECT_TOKEN_REWARD = 50;

export const JLPT_LEVEL_TOKEN_REWARDS: Record<string, number> = {
  N4: 100,
  N3: 200,
  N2: 200,
  N1: 200,
};

export const STREAK_MILESTONES: Array<{ days: number; xp: number }> = [
  { days: 3, xp: 100 },
  { days: 7, xp: 250 },
  { days: 14, xp: 500 },
  { days: 30, xp: 1000 },
];

export function levelForXp(totalXp: number): number {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const previousLevels = Math.floor(
    (-450 + Math.sqrt(450 * 450 + 200 * safeXp)) / 100
  );
  return Math.max(0, previousLevels) + 1;
}

// ---------------------------------------------------------------------------
// Gacha pool (mirrors lib/gacha-rewards.ts). No browser APIs in this module.
// ---------------------------------------------------------------------------

export const GACHA_SIDES = ["dark", "cute", "cyber", "ice"] as const;
export type GachaSide = (typeof GACHA_SIDES)[number];
export const GACHA_TIER_COUNT = 13; // tiers 1..13

// Nama frame sama dengan GACHA_FRAME_META di lib/gacha-rewards.ts.
const GACHA_FRAME_NAMES: Record<GachaSide, string[]> = {
  dark: ["Kasumi", "Doku", "Chi", "Murasaki", "Onibi", "Jigoku", "Kokuu", "Enma", "Orochi", "Yomi", "Seiza", "Zan", "Nisshoku"],
  cute: ["Momo", "Koi", "Kiri", "Ribon", "Fuwa", "Neko", "Hoshi", "Shinju", "Sakura", "Niji", "Hime", "Sumire", "Joou"],
  cyber: ["Nebula", "Pulsar", "Kuasar", "Magnetar", "Foton", "Plasma", "Wormhole", "Heliks", "Antimateri", "Skalar", "Horizon", "Nova", "Singularitas"],
  ice: ["Kaze", "Bifuu", "Hayate", "Arashi", "Tsumuji", "Oikaze", "Reppuu", "Tatsumaki", "Kamikaze", "Shippuu", "Taifuu", "Fuujin", "Tenpuu"],
};

export type GachaServerReward =
  | {
      kind: "frame";
      id: string;
      side: GachaSide;
      tier: number;
      name: string;
      rarity: string;
    }
  | {
      kind: "xp-scroll";
      id: string;
      size: "small" | "medium" | "large";
      name: string;
      xp: number;
      rarity: string;
    };

const FRAME_SHARE = 0.14;
const FRAME_FLOOR = 0.15;
const FRAME_STEEPNESS = 2.4;
const FRAME_RANK_COUNT = 14; // RANKS.length in lib/gamification.ts

function frameRarity(tier: number): string {
  if (tier <= 1) return "common";
  if (tier <= 3) return "uncommon";
  if (tier <= 6) return "rare";
  if (tier <= 9) return "epic";
  if (tier <= 11) return "mythic";
  return "legendary";
}

function frameWeight(tier: number): number {
  const fraction = tier / (FRAME_RANK_COUNT - 1);
  return Math.pow(
    1 - (1 - FRAME_FLOOR) * fraction,
    FRAME_STEEPNESS
  );
}

export function buildServerGachaPool(): Array<GachaServerReward & { weight: number }> {
  const pool: Array<GachaServerReward & { weight: number }> = [];
  const frames: Array<GachaServerReward & { weight: number }> = [];

  for (const side of GACHA_SIDES) {
    for (let tier = 1; tier <= GACHA_TIER_COUNT; tier += 1) {
      frames.push({
        kind: "frame",
        id: `frame:${side}:${tier}`,
        side,
        tier,
        name: GACHA_FRAME_NAMES[side][tier - 1] ?? `${side}-${tier}`,
        rarity: frameRarity(tier),
        weight: frameWeight(tier),
      });
    }
  }

  const scrolls: Array<GachaServerReward & { weight: number }> = [
    { kind: "xp-scroll", id: "xp-scroll:small", size: "small", name: "XP Scroll Kecil", xp: 100, rarity: "common", weight: 60 },
    { kind: "xp-scroll", id: "xp-scroll:medium", size: "medium", name: "XP Scroll Sedang", xp: 300, rarity: "uncommon", weight: 30 },
    { kind: "xp-scroll", id: "xp-scroll:large", size: "large", name: "XP Scroll Besar", xp: 1000, rarity: "rare", weight: 10 },
  ];

  const scrollTotal = 100;
  const frameTotal = (scrollTotal * FRAME_SHARE) / (1 - FRAME_SHARE);
  const rawSum = frames.reduce((sum, f) => sum + f.weight, 0) || 1;
  for (const frame of frames) {
    frame.weight = (frame.weight / rawSum) * frameTotal;
    pool.push(frame);
  }
  for (const scroll of scrolls) pool.push(scroll);

  return pool;
}

export function pickWeightedReward(
  pool: Array<GachaServerReward & { weight: number }>,
  randomUnit: number
): GachaServerReward & { weight: number } {
  const total = pool.reduce((sum, reward) => sum + reward.weight, 0);
  let roll = randomUnit * total;
  for (const reward of pool) {
    roll -= reward.weight;
    if (roll <= 0) return reward;
  }
  return pool[pool.length - 1];
}
