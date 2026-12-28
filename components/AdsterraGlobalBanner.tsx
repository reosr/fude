"use client";

import { usePathname } from "next/navigation";
import AdsterraBanner from "./AdsterraBanner";

// Beranda sudah punya slot sendiri; halaman utilitas tidak menampilkan iklan.
const HIDDEN_PATHS = new Set(["/", "/privasi", "/admin", "/profil"]);

export default function AdsterraGlobalBanner() {
  const pathname = usePathname();
  if (!pathname || HIDDEN_PATHS.has(pathname)) return null;
  return (
    <div className="my-8">
      <AdsterraBanner />
    </div>
  );
}
