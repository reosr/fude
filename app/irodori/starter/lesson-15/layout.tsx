import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 15: Saya perlu baterai.",
    "description": "Mencari tempat membeli barang, membaca panduan lantai, bertanya kepada staf, memberi komentar produk, dan memahami papan tanda toko. Materi Irodori Pemula (A1) pelajaran 15.",
    "path": "/irodori/starter/lesson-15",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 15",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
