"use client";

import { getCompletedIrodoriLessons } from "./irodori-progress";
import { getN3Progress, isN3Unlocked } from "./progress";
import { getActiveIrodoriCourseId } from "./vocab-preferences";
import { getVocabSourceLabel, vocabKey } from "./vocab-core";
import type { VocabItem, VocabSource } from "./vocab-core";

export { getVocabSourceLabel, vocabKey };
export type { VocabItem, VocabSource };

export type VocabTrackKey = "minna" | "n3" | "irodori" | "practical";
export interface VocabLoadResult {
  items: VocabItem[];
  counts: { minna: number; n3: number; irodori: number };
  irodoriLabel: string;
}

const MAX_CACHED_VOCAB_RESPONSES = 6;
const vocabResponseCache = new Map<string, VocabLoadResult>();
const pendingVocabRequests = new Map<string, Promise<VocabLoadResult>>();

// Jalur N3 terkunci sampai semua materi Minna no Nihongo selesai.
// Pilihan jalur lama yang tersimpan ("n3") jatuh kembali ke Minna.
export function resolveVocabTrack(track: VocabTrackKey, includeLocked = false): VocabTrackKey {
  return track === "n3" && !includeLocked && !isN3Unlocked() ? "minna" : track;
}

export async function getUnlockedVocab(
  currentBab: number,
  options: { track?: VocabTrackKey; practicalCategoryId?: string | null; includeLocked?: boolean } = {}
): Promise<VocabLoadResult> {
  const includeLocked = options.includeLocked === true;
  const track = resolveVocabTrack(options.track ?? "minna", includeLocked);
  const n3Unlocked = includeLocked || isN3Unlocked();
  const query = new URLSearchParams({
    track,
    bab: String(currentBab),
    n3Bab: String(includeLocked ? 100 : n3Unlocked ? getN3Progress() : 0),
    course: getActiveIrodoriCourseId(),
    completed: getCompletedIrodoriLessons().join(","),
    includeLocked: includeLocked ? "1" : "0",
  });
  if (options.practicalCategoryId) query.set("category", options.practicalCategoryId);

  const cacheKey = query.toString();
  const cached = vocabResponseCache.get(cacheKey);
  if (cached) {
    vocabResponseCache.delete(cacheKey);
    vocabResponseCache.set(cacheKey, cached);
    return cached;
  }

  const pending = pendingVocabRequests.get(cacheKey);
  if (pending) return pending;

  const request = (async (): Promise<VocabLoadResult> => {
    const response = await fetch(`/api/vocabulary?${cacheKey}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`Gagal memuat kosakata: HTTP ${response.status}`);

    const result = (await response.json()) as VocabLoadResult;
    if (!result || !Array.isArray(result.items) || !result.counts) {
      throw new Error("Format data kosakata dari server tidak valid.");
    }
    return result;
  })();

  pendingVocabRequests.set(cacheKey, request);

  try {
    const result = await request;
    vocabResponseCache.set(cacheKey, result);

    while (vocabResponseCache.size > MAX_CACHED_VOCAB_RESPONSES) {
      const oldestKey = vocabResponseCache.keys().next().value;
      if (!oldestKey) break;
      vocabResponseCache.delete(oldestKey);
    }

    return result;
  } finally {
    pendingVocabRequests.delete(cacheKey);
  }
}
