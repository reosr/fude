import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 7: Saya akan sedikit terlambat karena tersesat.",
    "description": "Menentukan waktu dan tempat pertemuan, membaca pesan keterlambatan, dan memberi kabar jika terlambat. Materi Irodori Dasar 1 (A2) pelajaran 7.",
    "path": "/irodori/elementary-1/lesson-7",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 7",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
