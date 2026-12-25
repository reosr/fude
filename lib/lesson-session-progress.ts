import { getFudeProfile, saveFudeProfile } from "./gamification";

/** Progres sesi materi interaktif (1 pola = 1 sesi). Disimpan di profil agar ikut sync. */
export interface LessonPatternProgress {
  bestScore: number;
  attempts: number;
  lastAt: number;
}

export interface LessonBabProgress {
  /** Indeks pola yang terakhir dibuka. */
  current: number;
  /** Key = indeks pola (string). */
  completed: Record<string, LessonPatternProgress>;
}

export type LessonSessionsProgress = Record<string, LessonBabProgress>;

function safeNumber(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : fallback;
}

export function normalizeLessonSessions(value: unknown): LessonSessionsProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: LessonSessionsProgress = {};
  for (const [bab, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const record = raw as Record<string, unknown>;
    const completed: Record<string, LessonPatternProgress> = {};
    if (record.completed && typeof record.completed === "object" && !Array.isArray(record.completed)) {
      for (const [pattern, rawEntry] of Object.entries(record.completed as Record<string, unknown>)) {
        if (!rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
        const entry = rawEntry as Record<string, unknown>;
        completed[pattern] = {
          bestScore: Math.min(100, safeNumber(entry.bestScore, 0)),
          attempts: safeNumber(entry.attempts, 0),
          lastAt: safeNumber(entry.lastAt, 0),
        };
      }
    }
    result[bab] = {
      current: safeNumber(record.current, 0),
      completed,
    };
  }
  return result;
}

export function getLessonBabProgress(bab: number): LessonBabProgress {
  const all = normalizeLessonSessions(getFudeProfile().lessonSessions);
  return all[String(bab)] ?? { current: 0, completed: {} };
}

export function saveLessonBabProgress(bab: number, progress: LessonBabProgress): void {
  const profile = getFudeProfile();
  const all = normalizeLessonSessions(profile.lessonSessions);
  all[String(bab)] = progress;
  saveFudeProfile({ lessonSessions: all });
}
