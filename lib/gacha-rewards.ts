import { getFudeProfile, PROFILE_UPDATED_EVENT, RANKS, saveFudeProfile } from "./gamification";
import type { XpScrollSize } from "@/components/XpScrollArt";

export type GachaRewardKind = "frame" | "xp-scroll";
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "mythic" | "legendary";

export const RARITY_ORDER: Rarity[] = ["common", "uncommon", "rare", "epic", "mythic", "legendary"];

export interface FrameReward {
  kind: "frame";
  id: string;
  side: GachaFrameSide;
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
    shake: 2,
    impact: 4,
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
    shake: 4,
    impact: 6,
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
    shake: 6,
    impact: 10,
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
    shake: 10,
    impact: 16,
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
    shake: 13,
    impact: 22,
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
    shake: 17,
    impact: 30,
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
const FRAME_FLOOR = 0.15;
/** Makin besar, makin curam kelangkaan antar tier. */
const FRAME_STEEPNESS = 2.4;

export type GachaFrameSide = "dark" | "cute" | "cyber" | "ice";
export type GachaFrameMeta = { name: string; kanji: string };

// Nama pendek berbahasa Jepang untuk Aura Frame gacha, dipisah dari nama rank level-up.
// Indeks = tier RankFrame (0 tidak dipakai karena tier 0 tidak punya aura dan tidak ikut gacha).
export const GACHA_FRAME_META: Record<GachaFrameSide, Record<number, GachaFrameMeta>> = {
  dark: {
    1: { name: "Kasumi", kanji: "霞" },
    2: { name: "Doku", kanji: "毒" },
    3: { name: "Chi", kanji: "血" },
    4: { name: "Murasaki", kanji: "紫" },
    5: { name: "Onibi", kanji: "鬼火" },
    6: { name: "Jigoku", kanji: "地獄" },
    7: { name: "Kokuu", kanji: "虚空" },
    8: { name: "Enma", kanji: "閻魔" },
    9: { name: "Orochi", kanji: "大蛇" },
    10: { name: "Yomi", kanji: "黄泉" },
    11: { name: "Seiza", kanji: "星座" },
    12: { name: "Zan", kanji: "斬" },
    13: { name: "Nisshoku", kanji: "日食" },
  },
  cute: {
    1: { name: "Momo", kanji: "桃" },
    2: { name: "Koi", kanji: "恋" },
    3: { name: "Kiri", kanji: "霧" },
    4: { name: "Ribon", kanji: "リボン" },
    5: { name: "Fuwa", kanji: "ふわ" },
    6: { name: "Neko", kanji: "猫" },
    7: { name: "Hoshi", kanji: "星" },
    8: { name: "Shinju", kanji: "真珠" },
    9: { name: "Sakura", kanji: "桜" },
    10: { name: "Niji", kanji: "虹" },
    11: { name: "Hime", kanji: "姫" },
    12: { name: "Sumire", kanji: "菫" },
    13: { name: "Joou", kanji: "女王" },
  },
  cyber: {
    1: { name: "Akari", kanji: "灯" },
    2: { name: "Kagerou", kanji: "陽炎" },
    3: { name: "Mugen", kanji: "夢幻" },
    4: { name: "Kurenai", kanji: "紅" },
    5: { name: "Ryuusei", kanji: "流星" },
    6: { name: "Zankou", kanji: "残光" },
    7: { name: "Ougon", kanji: "黄金" },
    8: { name: "Kougai", kanji: "光害" },
    9: { name: "Gokou", kanji: "極光" },
    10: { name: "Kouki", kanji: "光輝" },
    11: { name: "Raikou", kanji: "雷光" },
    12: { name: "Gokujou", kanji: "極上" },
    13: { name: "Kirameki", kanji: "煌" },
  },
  // Sisi angin (kunci internal tetap "ice" agar data lama tetap cocok).
  ice: {
    1: { name: "Kaze", kanji: "風" },
    2: { name: "Bifuu", kanji: "微風" },
    3: { name: "Hayate", kanji: "疾風" },
    4: { name: "Arashi", kanji: "嵐" },
    5: { name: "Tsumuji", kanji: "旋風" },
    6: { name: "Oikaze", kanji: "追風" },
    7: { name: "Reppuu", kanji: "烈風" },
    8: { name: "Tatsumaki", kanji: "竜巻" },
    9: { name: "Kamikaze", kanji: "神風" },
    10: { name: "Shippuu", kanji: "颶風" },
    11: { name: "Taifuu", kanji: "台風" },
    12: { name: "Fuujin", kanji: "風神" },
    13: { name: "Tenpuu", kanji: "天風" },
  },
};

export function getGachaFrameMeta(side: GachaFrameSide, tier: number): GachaFrameMeta | null {
  return GACHA_FRAME_META[side][tier] ?? null;
}

function frameFraction(tier: number): number {
  return RANKS.length <= 1 ? 1 : tier / (RANKS.length - 1);
}

/**
 * Tingkat rarity Aura Frame, dari common sampai legendary.
 * tier 0-1 common, 2-3 uncommon, 4-6 rare, 7-9 epic, 10-11 mythic, 12-13 legendary.
 * Dipakai juga oleh mesin animasi untuk menentukan level kemegahan efek.
 */
export function getFrameRarity(tier: number): Rarity {
  if (tier <= 1) return "common";
  if (tier <= 3) return "uncommon";
  if (tier <= 6) return "rare";
  if (tier <= 9) return "epic";
  if (tier <= 11) return "mythic";
  return "legendary";
}

function frameRawWeight(tier: number): number {
  const f = frameFraction(tier);
  return Math.pow(1 - (1 - FRAME_FLOOR) * f, FRAME_STEEPNESS);
}

export function buildGachaRewardPool(): GachaReward[] {
  const pool: GachaReward[] = [];

  const frames: FrameReward[] = [];
  for (const side of ["dark", "cute", "cyber", "ice"] as const) {
    // Mulai dari tier 1: tier 0 belum punya aura, jadi tidak diikutkan dalam gacha.
    for (let tier = 1; tier < RANKS.length; tier++) {
      const name = getGachaFrameMeta(side, tier)?.name || `Bingkai ${side === "dark" ? "Gelap" : side === "cute" ? "Cute" : side === "cyber" ? "Cyberpunk" : "Angin"} ${tier + 1}`;
      frames.push({
        kind: "frame",
        id: `frame:${side}:${tier}`,
        side,
        tier,
        name,
        rarity: getFrameRarity(tier),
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

// ----------------------------------------------------------------------------------------------
// Kepemilikan Aura Frame Gelap/Cute: hanya didapat dari Gacha.
// ----------------------------------------------------------------------------------------------
const GACHA_FRAME_OWNED_KEY = "fude_gacha_frames_v1";
export const GACHA_FRAMES_UPDATED_EVENT = "fude-gacha-frames-updated";

function readOwnedFrameIds(): string[] {
  if (typeof window === "undefined") return [];
  const ids = new Set<string>();
  // Cache lokal lama (tetap dibaca supaya kepemilikan lama tidak hilang).
  try {
    const raw = window.localStorage.getItem(GACHA_FRAME_OWNED_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === "string") ids.add(id);
        }
      }
    }
  } catch {
    // Abaikan cache lokal yang rusak.
  }
  // Sumber utama: profil yang ikut disinkronkan ke database.
  try {
    const profile = getFudeProfile();
    for (const id of profile.ownedGachaFrames ?? []) {
      if (typeof id === "string") ids.add(id);
    }
  } catch {
    // Profil belum bisa dibaca; pakai cache lokal.
  }
  return Array.from(ids);
}

export function getGachaFrameOwnershipSnapshot(): string {
  if (typeof window === "undefined") return "";
  return JSON.stringify(readOwnedFrameIds().sort());
}

export function subscribeGachaFrameOwnership(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(GACHA_FRAMES_UPDATED_EVENT, onChange);
  window.addEventListener(PROFILE_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(GACHA_FRAMES_UPDATED_EVENT, onChange);
    window.removeEventListener(PROFILE_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Pindahkan kepemilikan lama dari cache browser ke profil agar ikut tersinkron ke database. */
export function syncGachaFrameOwnershipToProfile(): void {
  if (typeof window === "undefined") return;
  const ids = Array.from(new Set(readOwnedFrameIds())).sort();
  try {
    const current = [...(getFudeProfile().ownedGachaFrames ?? [])].sort();
    if (ids.length === current.length && ids.every((id, index) => id === current[index])) return;
    saveFudeProfile({ ownedGachaFrames: ids });
  } catch {
    // Penyimpanan tidak tersedia; coba lagi saat hadiah berikutnya didapat.
  }
}

export function getOwnedGachaFrameTiers(side: GachaFrameSide): number[] {
  const prefix = `frame:${side}:`;
  return readOwnedFrameIds()
    .filter((id) => id.startsWith(prefix))
    .map((id) => Number(id.slice(prefix.length)))
    .filter((tier) => Number.isInteger(tier) && tier >= 1);
}

export function isGachaFrameOwned(side: GachaFrameSide, tier: number): boolean {
  return getOwnedGachaFrameTiers(side).includes(tier);
}

export function markGachaFrameOwned(side: GachaFrameSide, tier: number): void {
  if (typeof window === "undefined" || tier < 1) return;
  const id = `frame:${side}:${tier}`;
  const ids = readOwnedFrameIds();
  const isNewlyOwned = !ids.includes(id);
  if (!ids.includes(id)) ids.push(id);
  const sorted = Array.from(new Set(ids)).sort();
  try {
    window.localStorage.setItem(GACHA_FRAME_OWNED_KEY, JSON.stringify(sorted));
  } catch {
    // Cache lokal gagal; tetap simpan ke profil.
  }
  try {
    saveFudeProfile({ ownedGachaFrames: sorted });
  } catch {
    // Profil gagal disimpan; cache lokal tetap menyimpan kepemilikan.
  }
  if (isNewlyOwned) markGachaFrameNew(id);
  window.dispatchEvent(new Event(GACHA_FRAMES_UPDATED_EVENT));
}

// ----------------------------------------------------------------------------------------------
// Bingkai yang baru saja didapat dari Gacha: ditandai "NEW" sampai pengguna melihatnya beberapa detik.
// ----------------------------------------------------------------------------------------------
export const GACHA_NEW_FRAMES_KEY = "fude_gacha_new_frames_v1";
export const GACHA_NEW_FRAMES_UPDATED_EVENT = "fude-gacha-new-frames-updated";

function readNewFrameIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GACHA_NEW_FRAMES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((id): id is string => typeof id === "string")));
  } catch {
    return [];
  }
}

function saveNewFrameIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GACHA_NEW_FRAMES_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Abaikan kegagalan penyimpanan.
  }
  window.dispatchEvent(new Event(GACHA_NEW_FRAMES_UPDATED_EVENT));
}

export function getNewGachaFrameIds(): string[] {
  return readNewFrameIds();
}

export function isGachaFrameNew(side: GachaFrameSide, tier: number): boolean {
  return readNewFrameIds().includes(`frame:${side}:${tier}`);
}

export function markGachaFrameNew(id: string): void {
  if (typeof window === "undefined" || !id) return;
  const ids = readNewFrameIds();
  if (ids.includes(id)) return;
  ids.push(id);
  saveNewFrameIds(ids);
}

export function clearGachaFrameNew(id: string): void {
  if (typeof window === "undefined" || !id) return;
  const ids = readNewFrameIds().filter((item) => item !== id);
  saveNewFrameIds(ids);
}

export function clearAllGachaFrameNew(): void {
  if (typeof window === "undefined") return;
  saveNewFrameIds([]);
}

export function getNewGachaFrameSnapshot(): string {
  if (typeof window === "undefined") return "";
  return JSON.stringify(readNewFrameIds().sort());
}

export function subscribeNewGachaFrameOwnership(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(GACHA_NEW_FRAMES_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(GACHA_NEW_FRAMES_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}