// Aturan ringkas bingkai rank (sisi/varian/tier) untuk papan peringkat Oni.
// Tier diselesaikan sama seperti resolveSideTier() di components/RankFrame.tsx,
// tanpa akses browser; tampilan bingkainya sendiri memakai komponen RankFrame.

export type RankFrameSide = "light" | "dark" | "cute" | "cyber" | "ice";
export type RankFrameVariant = "ring" | "aura";
export type RankTierChoice = "auto" | number;

export function normalizeRankFrameSide(value: unknown): RankFrameSide {
  return value === "dark" ||
    value === "cute" ||
    value === "cyber" ||
    value === "ice"
    ? value
    : "light";
}

export function normalizeRankFrameVariant(value: unknown): RankFrameVariant {
  return value === "aura" ? "aura" : "ring";
}

export function parseRankTierChoice(
  value: unknown,
  legacyValue?: unknown
): RankTierChoice {
  const parse = (raw: unknown): RankTierChoice | null => {
    if (typeof raw === "number") {
      return Number.isInteger(raw) && raw >= 0 ? raw : null;
    }
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (trimmed === "auto") return "auto";
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    return null;
  };
  const direct = parse(value);
  if (direct !== null) return direct;
  const legacy = parse(legacyValue);
  return legacy !== null ? legacy : "auto";
}

const RANK_FROM = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91, 105];

function gachaLevelForXp(totalXp: number): number {
  const xp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const discriminant = 450 * 450 + 200 * xp;
  const previousLevels = Math.max(
    0,
    Math.floor((-450 + Math.sqrt(discriminant)) / 100)
  );
  return previousLevels + 1;
}

function rankTierForLevel(level: number): number {
  let tier = 0;
  for (let i = 0; i < RANK_FROM.length; i += 1) {
    if (level >= RANK_FROM[i]) tier = i;
  }
  return tier;
}

export function resolveRankFrameTier(
  side: RankFrameSide,
  choice: RankTierChoice,
  ownedFrames: string[],
  gachaXp: number
): number {
  if (side === "light") {
    const actual = rankTierForLevel(gachaLevelForXp(gachaXp));
    return choice === "auto" ? actual : Math.min(choice, actual);
  }
  const prefix = `frame:${side}:`;
  const owned = ownedFrames
    .filter((id) => typeof id === "string" && id.startsWith(prefix))
    .map((id) => Number(id.slice(prefix.length)))
    .filter((tier) => Number.isInteger(tier) && tier >= 1);
  if (choice !== "auto" && owned.includes(choice)) return choice;
  return owned.length > 0 ? Math.max(...owned) : 0;
}
