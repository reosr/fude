import { notifyFudeLocalDataChanged } from "./supabase/events";

const PROGRESS_KEY = "fude_progress";

export function getProgress(): number {
  if (typeof window === "undefined") return 1;

  try {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved === null || !/^\d+$/.test(saved)) return 1;

    const progress = Number(saved);

    return Number.isSafeInteger(progress) && progress >= 1
      ? progress
      : 1;
  } catch {
    return 1;
  }
}

export function setProgress(bab: number): void {
  if (typeof window === "undefined") return;
  if (!Number.isSafeInteger(bab) || bab < 1) return;

  try {
    localStorage.setItem(PROGRESS_KEY, String(bab));
    notifyFudeLocalDataChanged(PROGRESS_KEY);
  } catch {
    // Progres tetap bisa dibaca dari state halaman selama sesi berjalan.
  }
}

export const MINNA_LAST_BAB = 50;

// N3 baru terbuka setelah seluruh bab Minna no Nihongo (1–50) selesai.
// Menyelesaikan bab 50 menaikkan progres ke 51.
export function isN3Unlocked(): boolean {
  return getProgress() > MINNA_LAST_BAB;
}

// Bab kana (Hiragana = -1, Katakana = 0) tidak memakai nomor bab Minna.
// Selesai dicatat terpisah setelah user menuntaskan satu putaran penuh latihan kana.
const KANA_COMPLETED_KEY = "fude_progress_kana";

export function getKanaCompleted(): number[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(KANA_COMPLETED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is number => typeof value === "number" && Number.isSafeInteger(value));
  } catch {
    return [];
  }
}

export function markKanaCompleted(bab: number): void {
  if (typeof window === "undefined") return;
  if (!Number.isSafeInteger(bab)) return;

  try {
    const current = getKanaCompleted();
    if (current.includes(bab)) return;
    localStorage.setItem(KANA_COMPLETED_KEY, JSON.stringify([...current, bab]));
    notifyFudeLocalDataChanged(KANA_COMPLETED_KEY);
  } catch {
    // Progres tetap bisa dibaca dari state halaman selama sesi berjalan.
  }
}

const N3_PROGRESS_KEY = "fude_progress_n3";

export function getN3Progress(): number {
  if (typeof window === "undefined") return 1;

  try {
    const saved = localStorage.getItem(N3_PROGRESS_KEY);
    if (saved === null || !/^\d+$/.test(saved)) return 1;

    const chapter = Number(saved);
    return Number.isSafeInteger(chapter)
      ? Math.min(100, Math.max(1, chapter))
      : 1;
  } catch {
    return 1;
  }
}

export function setN3Progress(chapter: number): void {
  if (typeof window === "undefined") return;
  if (!Number.isSafeInteger(chapter) || chapter < 1) return;

  try {
    localStorage.setItem(N3_PROGRESS_KEY, String(Math.min(100, chapter)));
    notifyFudeLocalDataChanged(N3_PROGRESS_KEY);
  } catch {
    // Progres N3 tetap tampil selama sesi berjalan.
  }
}
