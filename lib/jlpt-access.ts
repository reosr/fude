"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getProgress } from "./progress";
import { getFinishedJlptSetIds } from "./study-progress";
import { FUDE_LOCAL_DATA_CHANGED_EVENT } from "./supabase/events";

export {
  JLPT_LEVEL_UNLOCK_BAB,
  getJlptUnlockBab,
  isJlptLevelUnlocked,
  JLPT_LEVEL_PREREQUISITE,
  isJlptLevelAvailable,
  getJlptPrerequisiteLevel,
  isJlptSetOfLevel,
  isJlptLevelUnlockedBySets,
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

function subscribeCompletedSets(callback: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith("jlpt_result_")) callback();
  };
  const handleLocal = (event: Event) => {
    const key = (event as CustomEvent<{ key?: string }>).detail?.key;
    if (!key || key.startsWith("jlpt_result_")) callback();
  };
  const handleVisibility = () => {
    if (document.visibilityState === "visible") callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("focus", callback);
  window.addEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, handleLocal);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", callback);
    window.removeEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, handleLocal);
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}

// Snapshot berupa string supaya nilainya stabil antar pemanggilan.
function getCompletedSetsSnapshot(): string {
  return getFinishedJlptSetIds().sort().join("|");
}

function getCompletedSetsServerSnapshot(): string {
  return "";
}

/** Id set JLPT yang sudah pernah selesai, ikut diperbarui saat hasil berubah. */
export function useCompletedJlptSetIds(): string[] {
  const snapshot = useSyncExternalStore(
    subscribeCompletedSets,
    getCompletedSetsSnapshot,
    getCompletedSetsServerSnapshot
  );
  return useMemo(
    () => (snapshot ? snapshot.split("|") : []),
    [snapshot]
  );
}
