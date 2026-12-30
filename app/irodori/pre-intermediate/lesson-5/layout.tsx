import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 5: Restoran seperti apa yang bagus?",
    "description": "Memesan makanan, merekomendasikan restoran, dan memahami penjelasan tentang makanan khas. Materi Irodori Pra-Menengah (A2/B1) pelajaran 5.",
    "path": "/irodori/pre-intermediate/lesson-5",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 5",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
