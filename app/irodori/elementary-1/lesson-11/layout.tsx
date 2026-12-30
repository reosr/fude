import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 11: Saya akan membawa daging dan sayuran.",
    "description": "Membagi barang untuk acara makan bersama, memilih makanan, dan membaca informasi bahan serta tanggal pada label. Materi Irodori Dasar 1 (A2) pelajaran 11.",
    "path": "/irodori/elementary-1/lesson-11",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 11",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
