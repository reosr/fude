import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 2: Saya suka bermain gim video.",
    "description": "Hobi, hal yang disukai, kegiatan hari libur, rutinitas, dan kemampuan sederhana. Materi Irodori Dasar 1 (A2) pelajaran 2.",
    "path": "/irodori/elementary-1/lesson-2",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 2",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
