import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 5: Sebaiknya pesan tempat lebih awal.",
    "description": "Memahami destinasi, menyusun rencana perjalanan, meminta dan memberi saran, serta membaca ulasan perjalanan. Materi Irodori Dasar 2 (A2) pelajaran 5.",
    "path": "/irodori/elementary-2/lesson-5",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 5",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
