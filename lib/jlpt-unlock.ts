// Aturan buka level JLPT. Aman diimpor di server maupun browser.
//
// Level latihan JLPT terbuka setelah progres belajar mencapai bab pertama
// level tersebut di Peta Belajar (Minna no Nihongo):
// N5 = bab 1–25, N4 = bab 26–50, N3 = bab 51–91.
// N2/N1 belum punya materi sehingga belum punya nomor bab pembuka.
export const JLPT_LEVEL_UNLOCK_BAB: Record<string, number> = {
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
