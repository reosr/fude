"use client";

import Link from "next/link";
import type { CSSProperties, PointerEvent, ReactNode } from "react";

/**
 * Link kartu dengan sorotan cahaya lembut yang mengikuti kursor (hanya mouse).
 * Isi kartu (gambar, ikon, label) tetap dirender dari server dan dikirim lewat `children`.
 * Sorotan dimatikan otomatis untuk pengguna yang memilih "kurangi gerakan".
 */
export default function SpotlightLink({
  href,
  className = "",
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const handleMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <Link href={href} onPointerMove={handleMove} className={className} style={style}>
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.16), transparent 70%)",
        }}
      />
    </Link>
  );
}
