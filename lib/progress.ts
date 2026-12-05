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
