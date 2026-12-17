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

  const useDesktopFixedPosition = [
    "irodori-course",
    "irodori-lesson",
    "practical-category",
  ].includes(navigation.scope);

  // Halaman tingkat atas (kosakata, konjugasi, profil, dst.) juga memakai tombol ini di desktop,
  // sejajar dengan tepi kiri konten. Halaman JLPT memakai tombol global yang sama agar tidak
  // ada tombol kembali ganda.
  const showOnDesktopAtContentEdge =
    navigation.scope === "default" ||
    navigation.scope === "jlpt-home" ||
    navigation.scope === "jlpt-level" ||
    navigation.scope === "jlpt-set";

  return (
    <div
      data-mobile-back-scope={navigation.scope}
      data-desktop-back={showOnDesktopAtContentEdge ? "true" : undefined}
      className={`pointer-events-none fixed left-5 top-5 z-[55] ${
        useDesktopFixedPosition
          ? "md:left-[18rem] md:top-6"
          : showOnDesktopAtContentEdge
            ? "md:left-[max(2rem,calc((100vw-72rem)/2+2rem))] md:top-6"
            : "md:hidden"
      }`}
    >
      <Link
        href={navigation.href}
        aria-label={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        title={navigation.label === "Beranda" ? "Kembali ke Beranda" : "Kembali"}
        className="fude-back-action fude-mobile-back-link pointer-events-auto"
      >
        <ArrowLeft size={14} className="fude-back-action-icon" />
        {navigation.label}
      </Link>
    </div>
  );
}