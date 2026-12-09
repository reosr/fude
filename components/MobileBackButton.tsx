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

export default function MobileBackButton() {
  const pathname = usePathname();
  const navigation = getBackNavigation(pathname);

  if (!navigation) return null;

  return (
    <div
      data-mobile-back-scope={navigation.scope}
      className="pointer-events-none fixed left-3 top-3 z-[55] md:hidden"
    >
      <Link
        href={navigation.href}
        aria-label={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        title={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        className="fude-mobile-back-link pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-[#B8860B]/30 bg-[#1E1D1B]/95 px-3 text-[11px] font-semibold text-[#EAE6DD] shadow-lg shadow-black/25 backdrop-blur-md transition-colors hover:border-[#D9B66D]/60 hover:bg-[#29251E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B66D]/50"
      >
        <ArrowLeft size={14} className="text-[#D9B66D]" />
        {navigation.label}
      </Link>
    </div>
  );
}
