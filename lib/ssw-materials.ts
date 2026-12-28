import sswMaterialsData from "@/data/ssw-materials.json";
import type { StudyProgress } from "./study-progress";

export type SswWord = {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
};

export type SswPattern = {
  pattern: string;
  reading: string;
  romaji: string;
  meaning: string;
  formula: string;
  explanation: string;
  examples: SswWord[];
};

export type SswDialogueLine = {
  speaker: string;
  jp: string;
  reading: string;
  romaji: string;
  meaning: string;
};

export type SswDialogue = {
  title: string;
  context: string;
  lines: SswDialogueLine[];
};

export type SswChapter = {
  id: string;
  number: number;
  title: string;
  vocab: SswWord[];
  phrases: SswWord[];
  patterns: SswPattern[];
  dialogues: SswDialogue[];
};

export type SswMaterial = {
  id: string;
  chapters: SswChapter[];
};

export const SSW_MATERIALS = sswMaterialsData as SswMaterial[];

export function findSswMaterial(fieldId: string): SswMaterial | undefined {
  return SSW_MATERIALS.find((item) => item.id === fieldId);
}

export function countSswVocab(material: SswMaterial): number {
  return material.chapters.reduce((total, chapter) => total + chapter.vocab.length, 0);
}

export function sswChapterKey(fieldId: string, chapterId: string): string {
  return `${fieldId}:${chapterId}`;
}

export function isSswChapterComplete(
  progress: StudyProgress,
  fieldId: string,
  chapterId: string
): boolean {
  if (progress.completedSswFields.includes(fieldId)) return true;
  return progress.completedSswChapters.includes(sswChapterKey(fieldId, chapterId));
}
