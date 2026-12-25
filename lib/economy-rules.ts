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

// Batas atas migrasi ekonomi guest -> akun (satu kali per akun). Nilai riil
// pemain jujur jauh di bawah ini; batas mencegah klien mengklaim EXP/token
// tak terhingga lewat /api/economy/migrate.
export const GUEST_MIGRATION_MAX_XP = 500_000;
export const GUEST_MIGRATION_MAX_TOKENS = 5_000;
export const GUEST_MIGRATION_MAX_REWARD_IDS = 5_000;

// Hanya reward ID yang dikenal server yang boleh didaftarkan sebagai klaim
// hasil migrasi guest. ID lain (mis. hadiah duel harian) tidak dipakai server.
const SERVER_TRACKED_REWARD_ID_RES: RegExp[] = [
  /^bab:\d{1,3}$/,
  /^chapter:\d{1,3}$/,
  /^chapter-milestone:\d{1,3}$/,
  /^level-up:\d{1,5}$/,
  /^jlpt:n[1-5]-set-[a-z0-9-]{1,60}$/,
  /^jlpt-completion:n[1-5]-set-[a-z0-9-]{1,60}$/,
  /^jlpt-high-score:n[1-5]-set-[a-z0-9-]{1,60}$/,
  /^jlpt-perfect:n[1-5]-set-[a-z0-9-]{1,60}$/,
  /^jlpt-level:N[1-5]$/,
  /^irodori-lesson:[a-zA-Z0-9_-]{2,60}$/,
  /^reading-story:[a-z0-9-]{1,100}$/i,
  /^practical-category:[a-z0-9-]{1,80}$/i,
  /^vocab-practice:[^:\u0000-\u001f]{1,80}:[^:\u0000-\u001f]{1,80}$/,
  /^oni-arc:\d{1,5}$/,
  /^oni-arc-scroll:\d{1,5}$/,
];

export function isServerTrackedRewardId(rewardId: unknown): rewardId is string {
  return (
    typeof rewardId === "string" &&
    rewardId.length > 0 &&
    rewardId.length <= 200 &&
    SERVER_TRACKED_REWARD_ID_RES.some((pattern) => pattern.test(rewardId))
  );
}

export const CHAPTER_TOKEN_REWARD = 10;
export const CHAPTER_MILESTONE_TOKEN_BONUS = 20;
export const LEVEL_UP_TOKEN_REWARD = 5;
export const JLPT_PERFECT_TOKEN_REWARD = 50;

export const JLPT_LEVEL_TOKEN_REWARDS: Record<string, number> = {
  N4: 100,
  N3: 200,
  N2: 200,
  N1: 200,
};

// Duel Oni Kanji (mirrors ONI_* di lib/gamification.ts). Satu arc = 10 level;
// akhir arc dijamin dapat Token Gacha acak 3–10 + XP Scroll Sedang (300 EXP Hadiah).
export const ONI_ARC_SIZE = 10;
export const ONI_ARC_TOKEN_MIN = 3;
export const ONI_ARC_TOKEN_MAX = 10;
export const ONI_ARC_SCROLL_XP = 300;
export const ONI_LUCKY_TOKEN_CHANCE = 0.01;
export const ONI_WORDS_PER_LEVEL = 4;

// Pengali hadiah duel Oni per tingkat kesulitan (EXP jawaban, token arc gulir,
// XP Scroll, dan peluang token hoki). Mudah tetap jadi patokan ×1.
export type OniDifficulty = "easy" | "medium" | "hard";
export const ONI_DIFFICULTY_REWARD_SCALE: Record<OniDifficulty, number> = {
  easy: 1,
  medium: 1.25,
  hard: 1.5,
};
export function isOniDifficulty(value: unknown): value is OniDifficulty {
  return value === "easy" || value === "medium" || value === "hard";
}
export function oniRewardScale(difficulty: unknown): number {
  return isOniDifficulty(difficulty)
    ? ONI_DIFFICULTY_REWARD_SCALE[difficulty]
    : ONI_DIFFICULTY_REWARD_SCALE.medium;
}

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
// Migrasi tamu -> akun.
// Nilai EXP/token tamu tidak boleh dipercaya mentah dari klien. Server
// menghitung ulang dari daftar reward ID yang dikenal dan cocok dengan data
// materi sungguhan, memakai tarif tetap yang sama dengan aturan hadiah.
// ---------------------------------------------------------------------------

export const GUEST_MIGRATION_MAX_CHAPTER = 91; // 50 Minna + 41 N3

export type GuestMigrationContent = {
  jlptSetIds: Set<string>;
  irodoriLessonIds: Set<string>;
  storyIds: Set<string>;
  practicalIds: Set<string>;
  vocabKeys: Set<string>;
  maxOniArc: number;
};

export type GuestMigrationRewards = {
  xp: number;
  tokens: number;
  /** Bab Minna berurutan (1..50) yang bukti hadiahnya lengkap. */
  completedChapters: number[];
  /** Reward ID yang boleh ditandai sudah diklaim setelah migrasi. */
  rewardIds: string[];
};

function clampMigrationAmount(value: unknown, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(Math.floor(parsed), max);
}

function collectRewardStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string" || item.length === 0 || item.length > 200) {
      continue;
    }
    if (seen.has(item)) continue;
    seen.add(item);
    result.push(item);
    if (result.length >= GUEST_MIGRATION_MAX_REWARD_IDS) break;
  }
  return result;
}

export function computeGuestMigrationRewards(params: {
  xpRewards: unknown;
  tokenRewards: unknown;
  content: GuestMigrationContent;
  clientTotalXp: unknown;
  clientTokenBalance: unknown;
}): GuestMigrationRewards {
  const { content } = params;
  const xpRewards = collectRewardStrings(params.xpRewards);
  const tokenRewards = collectRewardStrings(params.tokenRewards);
  const xpSet = new Set(xpRewards);
  const tokenSet = new Set(tokenRewards);

  let derivedXp = 0;
  let derivedTokens = 0;
  const chaptersWithXp = new Set<number>();
  const chaptersWithToken = new Set<number>();

  // --- EXP dari hadiah konten yang benar-benar ada ---
  for (const rewardId of xpSet) {
    const babMatch = /^bab:(\d{1,3})$/.exec(rewardId);
    if (babMatch) {
      const bab = Number(babMatch[1]);
      if (bab >= 1 && bab <= GUEST_MIGRATION_MAX_CHAPTER) {
        derivedXp += BAB_COMPLETION_XP;
        chaptersWithXp.add(bab);
      }
      continue;
    }

    const irodoriMatch = /^irodori-lesson:(.+)$/.exec(rewardId);
    if (irodoriMatch) {
      if (content.irodoriLessonIds.has(irodoriMatch[1])) {
        derivedXp += IRODORI_LESSON_COMPLETION_XP;
      }
      continue;
    }

    const storyMatch = /^reading-story:(.+)$/.exec(rewardId);
    if (storyMatch) {
      if (content.storyIds.has(storyMatch[1])) {
        derivedXp += READING_STORY_COMPLETION_XP;
      }
      continue;
    }

    const practicalMatch = /^practical-category:(.+)$/.exec(rewardId);
    if (practicalMatch) {
      if (content.practicalIds.has(practicalMatch[1])) {
        derivedXp += PRACTICAL_CATEGORY_COMPLETION_XP;
      }
      continue;
    }

    const vocabMatch = /^vocab-practice:(.+)$/.exec(rewardId);
    if (vocabMatch) {
      if (content.vocabKeys.has(vocabMatch[1])) {
        derivedXp += VOCAB_PRACTICE_XP;
      }
    }
  }

  // JLPT: satu set hanya dihitung sekali walau punya ID lama + baru.
  for (const setId of content.jlptSetIds) {
    const hasCompletion =
      xpSet.has(`jlpt:${setId}`) || xpSet.has(`jlpt-completion:${setId}`);
    if (!hasCompletion) continue;
    derivedXp += JLPT_COMPLETION_XP;
    if (xpSet.has(`jlpt-high-score:${setId}`)) {
      derivedXp += JLPT_HIGH_SCORE_BONUS_XP;
    }
  }

  // --- Token dari hadiah yang dikenal ---
  for (const rewardId of tokenSet) {
    const chapterMatch = /^chapter:(\d{1,3})$/.exec(rewardId);
    if (chapterMatch) {
      const bab = Number(chapterMatch[1]);
      if (bab >= 1 && bab <= GUEST_MIGRATION_MAX_CHAPTER) {
        derivedTokens += CHAPTER_TOKEN_REWARD;
        chaptersWithToken.add(bab);
      }
      continue;
    }

    const milestoneMatch = /^chapter-milestone:(\d{1,3})$/.exec(rewardId);
    if (milestoneMatch) {
      const bab = Number(milestoneMatch[1]);
      if (
        bab >= 10 &&
        bab <= GUEST_MIGRATION_MAX_CHAPTER &&
        bab % 10 === 0
      ) {
        derivedTokens += CHAPTER_MILESTONE_TOKEN_BONUS;
      }
      continue;
    }

    const perfectMatch = /^jlpt-perfect:(.+)$/.exec(rewardId);
    if (perfectMatch) {
      if (content.jlptSetIds.has(perfectMatch[1])) {
        derivedTokens += JLPT_PERFECT_TOKEN_REWARD;
      }
      continue;
    }

    const levelMatch = /^jlpt-level:(N[1-5])$/.exec(rewardId);
    if (levelMatch) {
      derivedTokens += JLPT_LEVEL_TOKEN_REWARDS[levelMatch[1]] ?? 0;
    }
  }

  // Arc Oni dihitung berurutan dari arc 1 supaya arc yang dilompati ditolak.
  let arc = 1;
  while (arc <= content.maxOniArc && tokenSet.has(`oni-arc:${arc}`)) {
    derivedTokens += ONI_ARC_TOKEN_MAX;
    arc += 1;
  }

  derivedXp = Math.min(derivedXp, GUEST_MIGRATION_MAX_XP);

  // Token level-up dibatasi level yang memang bisa dicapai dari EXP di atas.
  const maxLevel = levelForXp(derivedXp);
  for (const rewardId of tokenSet) {
    const levelUpMatch = /^level-up:(\d{1,5})$/.exec(rewardId);
    if (!levelUpMatch) continue;
    const level = Number(levelUpMatch[1]);
    if (level >= 2 && level <= maxLevel) {
      derivedTokens += LEVEL_UP_TOKEN_REWARD;
    }
  }

  // Bab Minna terverifikasi: prefix berurutan yang punya bukti EXP + token.
  const completedChapters: number[] = [];
  for (let bab = 1; bab <= 50; bab += 1) {
    if (chaptersWithXp.has(bab) && chaptersWithToken.has(bab)) {
      completedChapters.push(bab);
    } else {
      break;
    }
  }

  const clientXp = clampMigrationAmount(
    params.clientTotalXp,
    GUEST_MIGRATION_MAX_XP
  );
  const clientTokens = clampMigrationAmount(
    params.clientTokenBalance,
    GUEST_MIGRATION_MAX_TOKENS
  );

  const rewardIds = new Set<string>();
  for (const rewardId of [...xpRewards, ...tokenRewards]) {
    if (isServerTrackedRewardId(rewardId) && rewardIds.size < GUEST_MIGRATION_MAX_REWARD_IDS) {
      rewardIds.add(rewardId);
    }
  }
  for (const bab of completedChapters) {
    rewardIds.add(`bab:${bab}`);
    rewardIds.add(`chapter:${bab}`);
    if (bab % 10 === 0) rewardIds.add(`chapter-milestone:${bab}`);
  }

  return {
    xp: Math.min(derivedXp, clientXp),
    tokens: Math.min(derivedTokens, clientTokens),
    completedChapters,
    rewardIds: Array.from(rewardIds),
  };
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
  cyber: ["Akari", "Kagerou", "Mugen", "Kurenai", "Ryuusei", "Zankou", "Ougon", "Kougai", "Gokou", "Kouki", "Raikou", "Gokujou", "Kirameki"],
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
