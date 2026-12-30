import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 11: Saya lupa membawa kartu poin.",
    "description": "Berbelanja pakaian, menjelaskan kartu poin tertinggal, mencari barang yang tertinggal, dan memahami pengumuman pusat perbelanjaan. Materi Irodori Dasar 2 (A2) pelajaran 11.",
    "path": "/irodori/elementary-2/lesson-11",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 11",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
