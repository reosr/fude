import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 15: Saya ingin melihat Sakurajima.",
    "description": "Memahami video dan artikel wisata, lalu menjelaskan tempat yang ingin dikunjungi. Materi Irodori Pra-Menengah (A2/B1) pelajaran 15.",
    "path": "/irodori/pre-intermediate/lesson-15",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 15",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
