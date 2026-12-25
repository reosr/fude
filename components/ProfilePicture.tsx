"use client";

import { useState } from "react";
import Image from "next/image";
import { getProfilePhotoLayout } from "@/lib/profile-photo-layout";
import { assetUrl } from "@/lib/asset-url";

interface ProfilePictureProps {
  avatar?: string;
  photoSrc?: string | null;
  size?: number;
  className?: string;
  photoPositionX?: number;
  photoPositionY?: number;
  photoZoom?: number;
  /** false = muat & decode foto belakangan (untuk daftar kartu yang panjang). */
  eager?: boolean;
}

// Cache dimensi gambar per src agar remount (mis. saat ganti sisi/tema)
// tidak mereset ukuran dan tidak membuat foto berkedip.
const imageDimensionCache = new Map<string, { width: number; height: number }>();

export default function ProfilePicture({
  photoSrc,
  size = 64,
  className = "",
  photoPositionX = 50,
  photoPositionY = 50,
  photoZoom = 1,
  eager = true,
}: ProfilePictureProps) {
  const cached = photoSrc ? imageDimensionCache.get(photoSrc) : undefined;
  const [imageSize, setImageSize] = useState<{
    src: string | null;
    width: number;
    height: number;
  }>({
    src: photoSrc ?? null,
    width: cached?.width ?? 0,
    height: cached?.height ?? 0,
  });

  // Jika src berubah (mis. foto baru), reset ke cache/src baru.
  if (photoSrc && imageSize.src !== photoSrc) {
    const nextCached = imageDimensionCache.get(photoSrc);
    setImageSize({
      src: photoSrc,
      width: nextCached?.width ?? 0,
      height: nextCached?.height ?? 0,
    });
  }

  const layout =
    photoSrc && imageSize.src === photoSrc && imageSize.width > 0
      ? getProfilePhotoLayout(
          imageSize.width,
          imageSize.height,
          size,
          { photoPositionX, photoPositionY, photoZoom }
        )
      : null;

  return (
    <div
      role="img"
      aria-label={photoSrc ? "Foto profil pengguna" : "Foto profil default Fude"}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#B8860B]/50 bg-gradient-to-br from-[#49302D] via-[#282632] to-[#151719] shadow-inner ${className}`}
      style={{ width: size, height: size }}
    >
      {photoSrc ? (
        <Image
          src={photoSrc}
          alt=""
          width={imageSize.width || size}
          height={imageSize.height || size}
          unoptimized
          loading={eager ? "eager" : "lazy"}
          decoding={eager ? "sync" : "async"}
          draggable={false}
          onLoad={(event) => {
            const width = event.currentTarget.naturalWidth;
            const height = event.currentTarget.naturalHeight;
            imageDimensionCache.set(photoSrc, { width, height });
            setImageSize({ src: photoSrc, width, height });
          }}
          className="absolute max-w-none"
          style={layout ? {
            width: layout.width,
            height: layout.height,
            left: layout.left,
            top: layout.top,
          } : {
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        <Image
          src={assetUrl("/images/default-profile.webp")}
          alt=""
          width={512}
          height={512}
          unoptimized
          loading={eager ? "eager" : "lazy"}
          decoding={eager ? "sync" : "async"}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      )}
    </div>
  );
}