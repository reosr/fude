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

// Aturan buka level latihan JLPT: selesaikan minimal 1 set di level sebelumnya.
// N5 selalu terbuka; N4 butuh 1 set N5; N3 butuh 1 set N4.
// N2/N1 belum tersedia sehingga tidak ada di peta ini.
export const JLPT_LEVEL_PREREQUISITE: Record<string, string | null> = {
  N5: null,
  N4: "N5",
  N3: "N4",
};

function normalizeJlptLevel(level: string): string {
  return String(level || "").toUpperCase();
}

/** Apakah level punya set latihan yang tersedia. */
export function isJlptLevelAvailable(level: string): boolean {
  return Object.prototype.hasOwnProperty.call(
    JLPT_LEVEL_PREREQUISITE,
    normalizeJlptLevel(level)
  );
}

/**
 * Level sebelumnya yang perlu diselesaikan minimal 1 set-nya,
 * atau null untuk N5 (tidak butuh prasyarat / level belum tersedia).
 */
export function getJlptPrerequisiteLevel(level: string): string | null {
  const key = normalizeJlptLevel(level);
  return Object.prototype.hasOwnProperty.call(JLPT_LEVEL_PREREQUISITE, key)
    ? JLPT_LEVEL_PREREQUISITE[key]
    : null;
}

/** Cocokkan id set (mis. "n5-set-1") dengan kode level (mis. "N5"). */
export function isJlptSetOfLevel(setId: string, level: string): boolean {
  const key = normalizeJlptLevel(level);
  if (!/^N[1-5]$/.test(key) || !setId) return false;
  return new RegExp(`(^|[^a-z0-9])${key}(?!\\d)`, "i").test(setId);
}

/** Buka level bila minimal 1 set level prasyarat sudah selesai. */
export function isJlptLevelUnlockedBySets(
  level: string,
  completedSetIds: Iterable<string>
): boolean {
  if (!isJlptLevelAvailable(level)) return false;
  const prerequisite = getJlptPrerequisiteLevel(level);
  if (!prerequisite) return true;

  for (const setId of completedSetIds) {
    if (isJlptSetOfLevel(setId, prerequisite)) return true;
  }
  return false;
}
