"use client";

import { getFudeProfile, saveFudeProfile } from "./gamification";

export type VocabTrack = "minna" | "irodori" | "n3";
export type IrodoriCourseId =
  | "starter"
  | "elementary-1"
  | "elementary-2"
  | "pre-intermediate";

const ACTIVE_VOCAB_TRACK_KEY = "fude_active_vocab_track_v1";
const ACTIVE_IRODORI_COURSE_KEY = "fude_active_irodori_course_v1";

const IRODORI_COURSE_IDS: IrodoriCourseId[] = [
  "starter",
  "elementary-1",
  "elementary-2",
  "pre-intermediate",
];

export function normalizeIrodoriCourseId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function getActiveVocabularyTrack(): VocabTrack {
  return getFudeProfile().activeVocabularyTrack ?? "minna";
}

export function setActiveVocabularyTrack(track: VocabTrack): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_VOCAB_TRACK_KEY, track);
    saveFudeProfile({ activeVocabularyTrack: track });
  } catch (error) {
    console.warn("Gagal menyimpan jalur kosakata aktif:", error);
  }
}

export function getActiveIrodoriCourseId(): IrodoriCourseId {
  const saved = getFudeProfile().activeIrodoriCourseId;
  return IRODORI_COURSE_IDS.includes(saved as IrodoriCourseId)
    ? (saved as IrodoriCourseId)
    : "starter";
}

export function setActiveIrodoriCourseId(courseId: IrodoriCourseId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_IRODORI_COURSE_KEY, courseId);
    window.localStorage.setItem(ACTIVE_VOCAB_TRACK_KEY, "irodori");
    saveFudeProfile({
      activeIrodoriCourseId: courseId,
      activeVocabularyTrack: "irodori",
    });
  } catch (error) {
    console.warn("Gagal menyimpan level Irodori aktif:", error);
  }
}
