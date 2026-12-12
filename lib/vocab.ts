"use client";

import { getCompletedIrodoriLessons } from "./irodori-progress";
import { getN3Progress } from "./progress";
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

export async function getUnlockedVocab(
  currentBab: number,
  options: { track?: VocabTrackKey; practicalCategoryId?: string | null; includeLocked?: boolean } = {}
): Promise<VocabLoadResult> {
  const track = options.track ?? "minna";
  const query = new URLSearchParams({
    track,
    bab: String(currentBab),
    n3Bab: String(options.includeLocked ? 100 : getN3Progress()),
    course: getActiveIrodoriCourseId(),
    completed: getCompletedIrodoriLessons().join(","),
    includeLocked: options.includeLocked ? "1" : "0",
  });
  if (options.practicalCategoryId) query.set("category", options.practicalCategoryId);

  const response = await fetch(`/api/vocabulary?${query.toString()}`, {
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
}
