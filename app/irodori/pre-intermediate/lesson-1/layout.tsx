import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 1: Futsal itu apa, ya?",
    "description": "Memahami komentar tentang olahraga favorit, mengundang teman ke acara, dan menulis pesan untuk membatalkan rencana. Materi Irodori Pra-Menengah (A2/B1) pelajaran 1.",
    "path": "/irodori/pre-intermediate/lesson-1",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 1",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
