"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { CSSProperties } from "react";

type BackButtonProps = {
  /** Tujuan tetap. Kosongkan untuk kembali ke halaman sebelumnya (router.back). */
  href?: string;
  /**
   * Aksi sendiri saat diklik (mis. menutup detail di halaman yang sama).
   * Tanpa href: menggantikan router.back. Dengan href: dijalankan sebelum pindah halaman.
   */
  onClick?: () => void;
  label?: string;
  className?: string;
  /**
   * true (default): tombol melayang dan tetap terlihat saat halaman digulir.
   * false: tombol ikut alur halaman seperti biasa (inline).
   */
  floating?: boolean;
  /**
   * Lebar kolom materi halaman (max-w-5xl = 64rem). Dipakai di layar lebar agar
   * tombol ditaruh di gutter kiri, di luar kolom materi. Isi sesuai max-w halaman,
   * mis. "72rem" untuk max-w-6xl.
   */
  contentWidth?: string;
};

/**
 * Tombol kembali standar Fude (satu gaya di semua halaman, semua tema).
 * Gayanya ada di globals.css: .fude-back-action dan .fude-back-action-icon.
 *
 * Mode melayang:
 * - Layar >= 2xl: pil berteks di gutter kiri, tidak menutupi materi.
 * - Layar lebih kecil: hanya ikon panah di pojok kiri atas.
 */
export default function BackButton({
  href,
  onClick,
  label = "Kembali",
  className = "",
  floating = true,
  contentWidth = "64rem",
}: BackButtonProps) {
  const router = useRouter();
  const classes = (
    "fude-back-action " +
    (floating ? "max-2xl:!gap-0 max-2xl:!px-3 " : "fude-inline-back ") +
    className
  ).trim();

  const content = (
    <>
      <ArrowLeft size={15} strokeWidth={2.2} className="fude-back-action-icon" aria-hidden />
      <span className={floating ? "max-2xl:sr-only" : undefined}>{label}</span>
    </>
  );

  const button = href ? (
    <Link href={href} onClick={onClick} aria-label={label} className={classes}>
      {content}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onClick ?? (() => router.back())}
      aria-label={label}
      className={classes}
    >
      {content}
    </button>
  );

  if (!floating) return button;

  return (
    <div
      style={{ "--fude-back-content": contentWidth } as CSSProperties}
      data-fude-page-back
      className="pointer-events-none fixed left-3 top-3 z-[55] 2xl:left-auto 2xl:top-6 2xl:right-[calc(50vw_+_var(--fude-back-content)_/_2_+_1rem)]"
    >
      <div className="pointer-events-auto">{button}</div>
    </div>
  );
}