import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 15: Saya demam dan tenggorokan saya sakit.",
    "description": "Menjelaskan gejala, menyebutkan sejak kapan gejala muncul, memahami arahan di klinik, dan mengisi formulir pertanyaan. Materi Irodori Dasar 1 (A2) pelajaran 15.",
    "path": "/irodori/elementary-1/lesson-15",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 15",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
