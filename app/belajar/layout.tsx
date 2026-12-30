import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Belajar Bahasa Jepang Lengkap N5–N4",
  description:
    "Materi belajar bahasa Jepang lengkap: hiragana, katakana, Minna no Nihongo bab 1–50, kosakata, tata bahasa, dan kuis per bab.",
  path: "/belajar",
  keywords: [
    "belajar bahasa jepang",
    "materi bahasa jepang",
    "Minna no Nihongo",
    "hiragana",
    "katakana",
    "tata bahasa jepang N5",
    "tata bahasa jepang N4",
  ],
});

export default function BelajarLayout({ children }: { children: ReactNode }) {
  return children;
}
