import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Kosakata Bahasa Jepang N5–N3",
  description:
    "Daftar kosakata bahasa Jepang lengkap dengan kanji, kana, romaji, arti, dan audio, untuk Minna no Nihongo dan Irodori.",
  path: "/kosakata",
  keywords: [
    "kosakata bahasa jepang",
    "daftar kosakata jepang",
    "kosakata N5",
    "kosakata N4",
    "kosakata N3",
    "belajar bahasa jepang",
  ],
});

export default function KosakataLayout({ children }: { children: ReactNode }) {
  return children;
}
