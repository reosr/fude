"use client";

import { useSyncExternalStore } from "react";
import { getProgress } from "./progress";
import { FUDE_LOCAL_DATA_CHANGED_EVENT } from "./supabase/events";

export {
  JLPT_LEVEL_UNLOCK_BAB,
  getJlptUnlockBab,
  isJlptLevelUnlocked,
} from "./jlpt-unlock";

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
