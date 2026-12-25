// Batas karakter nama pemain, dihitung per code point (emoji = 1 karakter).
// Dipakai di form profil, penyimpanan lokal, merge, dan sinkronisasi cloud.
export const PLAYER_NAME_MAX_LENGTH = 24;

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
  return clampPlayerName(collapsed).trim();
}

/** Jumlah karakter nama (per code point) untuk penghitung di form. */
export function countPlayerNameChars(value: string): number {
  return Array.from(value).length;
}
