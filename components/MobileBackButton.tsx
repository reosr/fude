"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type BackNavigation = {
  href: string;
  label: "Kembali" | "Beranda";
  scope: string;
};

function getBackNavigation(pathname: string | null): BackNavigation | null {
  if (!pathname || pathname === "/" || pathname === "/belajar" || pathname === "/flashcard") return null;

  if (pathname === "/irodori") {
    return { href: "/", label: "Beranda", scope: "irodori-home" };
  }

  const irodoriLesson = pathname.match(
    /^\/irodori\/(starter|elementary-1|elementary-2|pre-intermediate)\/lesson-\d+$/
  );
  if (irodoriLesson) {
    return {
      href: `/irodori/${irodoriLesson[1]}`,
      label: "Kembali",
      scope: "irodori-lesson",
    };
  }

  const irodoriCourse = pathname.match(
    /^\/irodori\/(starter|elementary-1|elementary-2|pre-intermediate)$/
  );
  if (irodoriCourse) {
    return { href: "/irodori", label: "Kembali", scope: "irodori-course" };
  }

  if (pathname === "/jlpt") {
    return { href: "/", label: "Beranda", scope: "jlpt-home" };
  }

  const jlptSet = pathname.match(/^\/jlpt\/([^/]+)\/([^/]+)$/);
  if (jlptSet) {
    return {
      href: `/jlpt/${jlptSet[1]}`,
      label: "Kembali",
      scope: "jlpt-set",
    };
  }

  const jlptLevel = pathname.match(/^\/jlpt\/([^/]+)$/);
  if (jlptLevel) {
    return { href: "/jlpt", label: "Kembali", scope: "jlpt-level" };
  }

  if (pathname === "/ungkapan-praktis") {
    return { href: "/", label: "Beranda", scope: "practical-home" };
  }

  if (/^\/ungkapan-praktis\/[^/]+$/.test(pathname)) {
    return {
      href: "/ungkapan-praktis",
      label: "Kembali",
      scope: "practical-category",
    };
  }

  return { href: "/", label: "Beranda", scope: "default" };
}

/**
 * Posisi tombol kembali, SAMA di semua halaman (dipakai juga oleh BackButton):
 * - HP: pojok kiri atas.
 * - Tablet / laptop kecil (md sampai 2xl): pojok kiri atas, konten diberi ruang di atas (globals.css).
 * - Layar >= 2xl: di gutter kiri, di luar kolom konten utama (max-w-6xl = 72rem, sesuai layout.tsx).
 */
export const BACK_BUTTON_POSITION =
  "pointer-events-none fixed left-3 top-4 z-[55] md:left-4 md:top-6 2xl:left-auto 2xl:right-[calc(50vw_+_36rem_+_1rem)]";

export default function MobileBackButton() {
  const pathname = usePathname();
  const navigation = getBackNavigation(pathname);

  if (!navigation) return null;

  return (
    <div
      data-mobile-back-scope={navigation.scope}
      data-desktop-back="true"
      className={BACK_BUTTON_POSITION}
    >
      <Link
        href={navigation.href}
        aria-label={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        title={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        className="fude-back-action fude-mobile-back-link pointer-events-auto max-2xl:!gap-0 max-2xl:!px-3"
      >
        <ArrowLeft size={14} className="fude-back-action-icon" />
        <span className="max-2xl:sr-only">{navigation.label}</span>
      </Link>
    </div>
  );
}