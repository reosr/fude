// Batas karakter nama tampilan pemain, dihitung per code point (emoji = 1 karakter).
// Dipakai di form profil, penyimpanan lokal, merge, dan sinkronisasi cloud.
export const PLAYER_NAME_MAX_LENGTH = 8;

// Nama bawaan untuk profil yang belum diberi nama.
export const DEFAULT_PLAYER_NAME = "Pelajar";

// Nama bawaan lama (sebelum batas 8 karakter) dianggap belum diberi nama.
const LEGACY_DEFAULT_PLAYER_NAMES = new Set(["pelajar fude"]);

/** Potong nama ke batas karakter tanpa mengubah spasi lain (untuk input ketikan). */
export function clampPlayerName(value: string): string {
  const chars = Array.from(value);
  return chars.length > PLAYER_NAME_MAX_LENGTH
    ? chars.slice(0, PLAYER_NAME_MAX_LENGTH).join("")
    : value;
}

/** Nama final: rapikan spasi, trim, lalu potong ke batas karakter. */
export function normalizePlayerName(value: unknown): string {
  if (typeof value !== "string") return "";
  const collapsed = value.replace(/\s+/g, " ").trim();
  if (!collapsed) return "";
  if (LEGACY_DEFAULT_PLAYER_NAMES.has(collapsed.toLocaleLowerCase("id-ID"))) {
    return DEFAULT_PLAYER_NAME;
  }
  return clampPlayerName(collapsed).trim();
}

/** Jumlah karakter nama (per code point) untuk penghitung di form. */
export function countPlayerNameChars(value: string): number {
  return Array.from(value).length;
}
