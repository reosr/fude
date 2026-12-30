import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 5: Saya suka udon.",
    "description": "Menyatakan makanan yang disukai, merespons tawaran minuman, membahas sarapan, dan menulis unggahan makanan. Materi Irodori Pemula (A1) pelajaran 5.",
    "path": "/irodori/starter/lesson-5",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 5",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
