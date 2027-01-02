import translationPracticeIndex from "@/data/translation-practice/index.json";

const AVAILABLE_BABS = new Set<number>(translationPracticeIndex.babs);

export function hasTranslationPracticeBank(bab: number): boolean {
  return AVAILABLE_BABS.has(bab);
}
