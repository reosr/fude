"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const ROUTES_WITH_OWN_BACK = [
  "/irodori",
  "/jlpt",
  "/ungkapan-praktis",
  "/belajar",
];

function hasOwnBackNavigation(pathname: string): boolean {
  return ROUTES_WITH_OWN_BACK.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export default function MobileBackButton() {
  const pathname = usePathname();

  if (!pathname || pathname === "/" || hasOwnBackNavigation(pathname)) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed left-3 top-[4.75rem] z-[55] md:hidden">
      <Link
        href="/"
        aria-label="Kembali ke Beranda"
        title="Kembali ke Beranda"
        className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-[#B8860B]/30 bg-[#1E1D1B]/95 px-3 text-[11px] font-semibold text-[#EAE6DD] shadow-lg shadow-black/25 backdrop-blur-md transition-colors hover:border-[#D9B66D]/60 hover:bg-[#29251E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B66D]/50"
      >
        <ArrowLeft size={14} className="text-[#D9B66D]" />
        Beranda
      </Link>
    </div>
  );
}
