import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 8: Yamada ada di mana?",
    "description": "Mengenali ruangan di tempat kerja, mencari orang, menanyakan lokasi perlengkapan, dan membaca papan nama ruangan. Materi Irodori Pemula (A1) pelajaran 8.",
    "path": "/irodori/starter/lesson-8",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 8",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
