// Pemetaan aset publik (/audio/..., /images/...) ke Supabase Storage.
// File di public/ diunggah ke bucket publik "fude-assets" dengan struktur path
// yang sama, jadi app cukup memanggil assetUrl("/audio/...") di titik konsumsi.
//
// Catatan: Supabase Storage menolak object key non-ASCII (InvalidKey), jadi
// nama file/segmen non-ASCII dipetakan ke nama ASCII deterministik:
// "__u_" + percent-encoding dengan "%" diganti "_". Skrip upload memakai
// pemetaan yang sama persis.

const ASSET_BUCKET = "fude-assets";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");

const ASSET_PATH_PATTERN = /^(\/(?:audio|images)\/)([^?#]*)(.*)$/;

// Karakter yang diterima Storage sebagai object key (selain "/" pemisah path).
const SAFE_KEY_SEGMENT = /^[A-Za-z0-9_\-.*~!'() ]+$/;

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    // Nama file dengan "%" literal: pakai apa adanya.
    return segment;
  }
}

function toKeySegment(decoded: string): string {
  if (SAFE_KEY_SEGMENT.test(decoded)) return decoded;
  return "__u_" + encodeURIComponent(decoded).replace(/%/g, "_");
}

export function assetKeyForPath(pathname: string): string {
  return pathname
    .split("/")
    .map((segment) => encodeURIComponent(toKeySegment(decodeSegment(segment))))
    .join("/");
}

export function assetUrl(src: string): string;
export function assetUrl(src: string | null | undefined): string | undefined;
export function assetUrl(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  // URL absolut (Supabase, Unsplash, data/blob, /api/tts) tidak diubah.
  const match = ASSET_PATH_PATTERN.exec(src);
  if (!match || !SUPABASE_URL) return src;
  const [, prefix, pathname, suffix] = match;
  const key = assetKeyForPath(prefix.slice(1) + pathname);
  return `${SUPABASE_URL}/storage/v1/object/public/${ASSET_BUCKET}/${key}${suffix}`;
}
