import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 18: Saya senang sekali kalau bisa bekerja di sana.",
    "description": "Memahami laporan tentang pekerjaan, membaca informasi lowongan kerja, dan menjelaskan kemampuan saat wawancara. Materi Irodori Pra-Menengah (A2/B1) pelajaran 18.",
    "path": "/irodori/pre-intermediate/lesson-18",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 18",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
