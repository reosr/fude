// Pemetaan aset publik (/audio/..., /images/...) ke Supabase Storage.
// File di public/ diunggah ke bucket publik "fude-assets" dengan struktur path
// yang sama, jadi app cukup memanggil assetUrl("/audio/...") di titik konsumsi.

const ASSET_BUCKET = "fude-assets";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");

const ASSET_PATH_PATTERN = /^(\/(?:audio|images)\/)([^?#]*)(.*)$/;

// Data lama mencampur path mentah (huruf Jepang) dan path yang sudah
// percent-encoded. Decode dulu tiap segmen lalu encode ulang supaya keduanya
// menghasilkan URL yang sama dan tidak terjadi double-encode.
function encodeAssetPath(pathname: string): string {
  return pathname
    .split("/")
    .map((segment) => {
      let decoded = segment;
      try {
        decoded = decodeURIComponent(segment);
      } catch {
        // Nama file dengan "%" literal: biarkan apa adanya lalu di-encode.
      }
      return encodeURIComponent(decoded);
    })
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
  const encoded = encodeAssetPath(prefix.slice(1) + pathname);
  return `${SUPABASE_URL}/storage/v1/object/public/${ASSET_BUCKET}/${encoded}${suffix}`;
}
