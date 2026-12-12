"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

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
};

/**
 * Tombol kembali standar Fude (satu gaya di semua halaman, semua tema).
 * Gayanya ada di globals.css: .fude-back-action dan .fude-back-action-icon.
 */
export default function BackButton({ href, onClick, label = "Kembali", className = "" }: BackButtonProps) {
  const router = useRouter();
  const classes = ("fude-back-action fude-inline-back " + className).trim();
  const content = (
    <>
      <ArrowLeft size={15} strokeWidth={2.2} className="fude-back-action-icon" aria-hidden />
      <span>{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick ?? (() => router.back())} className={classes}>
      {content}
    </button>
  );
}