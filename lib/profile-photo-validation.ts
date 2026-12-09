const MAX_PROFILE_PHOTO_SIZE = 5 * 1024 * 1024;

const ALLOWED_PROFILE_PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function hasExpectedImageSignature(
  header: Uint8Array,
  mimeType: string
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      header.length >= 3 &&
      header[0] === 0xff &&
      header[1] === 0xd8 &&
      header[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return pngSignature.every((byte, index) => header[index] === byte);
  }

  if (mimeType === "image/webp") {
    return (
      header.length >= 12 &&
      header[0] === 0x52 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x46 &&
      header[8] === 0x57 &&
      header[9] === 0x45 &&
      header[10] === 0x42 &&
      header[11] === 0x50
    );
  }

  return false;
}

export async function validateProfilePhotoFile(file: Blob): Promise<void> {
  const mimeType = file.type.toLowerCase();

  if (!ALLOWED_PROFILE_PHOTO_TYPES.has(mimeType)) {
    throw new Error("Format foto harus JPEG, PNG, atau WebP.");
  }

  if (file.size === 0) {
    throw new Error("File foto kosong atau tidak valid.");
  }

  if (file.size > MAX_PROFILE_PHOTO_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (!hasExpectedImageSignature(header, mimeType)) {
    throw new Error("Isi file tidak sesuai dengan format foto.");
  }
}
