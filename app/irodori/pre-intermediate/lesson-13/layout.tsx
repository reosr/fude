import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 13: Selamat atas pernikahanmu.",
    "description": "Mengucapkan selamat, bertukar kabar, meminta saran tentang hadiah, dan memahami sambutan dalam sebuah acara. Materi Irodori Pra-Menengah (A2/B1) pelajaran 13.",
    "path": "/irodori/pre-intermediate/lesson-13",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 13",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
