"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BACK_BUTTON_POSITION } from "@/components/MobileBackButton";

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
  /** Tidak dipakai lagi: posisi tombol sekarang sama di semua halaman. */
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
    <div data-fude-page-back className={BACK_BUTTON_POSITION}>
      <div className="pointer-events-auto">{button}</div>
    </div>
  );
}