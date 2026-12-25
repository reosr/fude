"use client";

import { useSyncExternalStore } from "react";
import { getProgress } from "./progress";
import { FUDE_LOCAL_DATA_CHANGED_EVENT } from "./supabase/events";

// Level latihan JLPT terbuka setelah progres belajar mencapai bab pertama
// level tersebut di Peta Belajar (Minna no Nihongo):
// N5 = bab 1–25, N4 = bab 26–50, N3 = bab 51–91.
// N2/N1 belum punya materi sehingga belum punya nomor bab pembuka.
const JLPT_LEVEL_UNLOCK_BAB: Record<string, number> = {
  N5: 1,
  N4: 26,
  N3: 51,
};

/** Bab yang harus dicapai untuk membuka level, atau null bila level belum tersedia. */
export function getJlptUnlockBab(level: string): number | null {
  const key = String(level || "").toUpperCase();
  return Object.prototype.hasOwnProperty.call(JLPT_LEVEL_UNLOCK_BAB, key)
    ? JLPT_LEVEL_UNLOCK_BAB[key]
    : null;
}

export function isJlptLevelUnlocked(level: string, progress: number): boolean {
  const requiredBab = getJlptUnlockBab(level);
  return requiredBab !== null && progress >= requiredBab;
}

function subscribe(callback: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === "fude_progress") callback();
  };
  const handleVisibility = () => {
    if (document.visibilityState === "visible") callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("focus", callback);
  window.addEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, callback);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", callback);
    window.removeEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, callback);
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}

function getSnapshot(): number {
  return getProgress();
}

function getServerSnapshot(): number {
  return 1;
}

/** Progres bab yang terbuka, ikut diperbarui saat progres berubah. */
export function useLearningProgress(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
