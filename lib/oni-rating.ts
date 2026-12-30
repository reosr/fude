// Aturan rating & akurasi duel Oni Kanji. Aman diimpor di server dan browser.
// Nilai target/K harus sama dengan fungsi SQL public.fude_oni_stats_record.

import type { OniDifficulty } from "./economy-rules";
import type { RankFrameSide, RankFrameVariant } from "./rank-frame-mini";

export const ONI_RATING_START = 1000;
export const ONI_RATING_MIN = 0;
export const ONI_RATING_MAX = 10000;

// Batas wajar satu sesi duel untuk validasi server.
export const ONI_SESSION_MAX_CORRECT = 100;
export const ONI_SESSION_MAX_WRONG = 50;
export const ONI_SESSION_MAX_TOTAL = 120;

export const ONI_RATING_RULES: Record<OniDifficulty, { target: number; k: number }> = {
  easy: { target: 0.85, k: 16 },
  medium: { target: 0.7, k: 24 },
  hard: { target: 0.55, k: 32 },
};

export type OniDifficultyStats = { answered: number; correct: number };

export type OniStats = {
  rating: number;
  peakRating: number;
  answered: number;
  correct: number;
  sessions: number;
  byDifficulty: Record<OniDifficulty, OniDifficultyStats>;
  updatedAt: string | null;
};

export type OniLeaderboardEntry = {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  photoUrl: string | null;
  frameSide: RankFrameSide;
  frameVariant: RankFrameVariant;
  frameTier: number;
  learningLevel: number;
  oniLevel: number;
  rating: number;
  answered: number;
  correct: number;
};

export type OniLeaderboard = {
  entries: OniLeaderboardEntry[];
  total: number;
  me: OniLeaderboardEntry | null;
};

export function createEmptyOniStats(): OniStats {
  return {
    rating: ONI_RATING_START,
    peakRating: ONI_RATING_START,
    answered: 0,
    correct: 0,
    sessions: 0,
    byDifficulty: {
      easy: { answered: 0, correct: 0 },
      medium: { answered: 0, correct: 0 },
      hard: { answered: 0, correct: 0 },
    },
    updatedAt: null,
  };
}

export function isValidOniSessionCounts(correct: number, wrong: number): boolean {
  if (!Number.isInteger(correct) || !Number.isInteger(wrong)) return false;
  if (correct < 0 || wrong < 0) return false;
  if (correct > ONI_SESSION_MAX_CORRECT) return false;
  if (wrong > ONI_SESSION_MAX_WRONG) return false;
  const total = correct + wrong;
  return total >= 1 && total <= ONI_SESSION_MAX_TOTAL;
}

export function oniRatingChange(
  rating: number,
  difficulty: OniDifficulty,
  correct: number,
  wrong: number
): { rating: number; delta: number } {
  const safeOld = Number.isFinite(rating)
    ? Math.max(ONI_RATING_MIN, Math.min(ONI_RATING_MAX, Math.round(rating)))
    : ONI_RATING_START;
  const rule = ONI_RATING_RULES[difficulty];
  const rawDelta = rule.k * (correct * (1 - rule.target) - wrong * rule.target);
  const next = Math.max(
    ONI_RATING_MIN,
    Math.min(ONI_RATING_MAX, safeOld + Math.round(rawDelta))
  );
  return { rating: next, delta: next - safeOld };
}

export type OniRatingTier = { key: string; label: string; min: number };

const ONI_RATING_TIERS: OniRatingTier[] = [
  { key: "master", label: "Master Oni", min: 1400 },
  { key: "ahli", label: "Ahli", min: 1200 },
  { key: "tangguh", label: "Tangguh", min: 1000 },
  { key: "terlatih", label: "Terlatih", min: 800 },
  { key: "pemula", label: "Pemula", min: 0 },
];

export function oniRatingTier(rating: number): OniRatingTier {
  const safe = Number.isFinite(rating)
    ? Math.max(ONI_RATING_MIN, Math.min(ONI_RATING_MAX, Math.floor(rating)))
    : ONI_RATING_START;
  return ONI_RATING_TIERS.find((tier) => safe >= tier.min) ?? ONI_RATING_TIERS[ONI_RATING_TIERS.length - 1];
}

export function oniAccuracyPercent(correct: number, answered: number): number | null {
  if (!Number.isFinite(correct) || !Number.isFinite(answered) || answered <= 0) {
    return null;
  }
  const safeCorrect = Math.max(0, Math.min(correct, answered));
  return Math.round((safeCorrect / answered) * 100);
}

export function formatOniAccuracy(correct: number, answered: number): string {
  const value = oniAccuracyPercent(correct, answered);
  return value === null ? "—" : `${value}%`;
}
