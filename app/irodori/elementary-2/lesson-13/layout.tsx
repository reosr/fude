import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 13: Mereka memajang banyak bahan.",
    "description": "Mengenal fasilitas umum, memahami aturan gym dan perpustakaan, membaca panduan layanan, serta memahami tanda larangan. Materi Irodori Dasar 2 (A2) pelajaran 13.",
    "path": "/irodori/elementary-2/lesson-13",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 13",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
