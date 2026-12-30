import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 9: Makan siang pukul 12.00 sampai 13.00.",
    "description": "Membicarakan jam bangun dan tidur, memahami jadwal kerja, membaca papan jadwal, dan menyepakati waktu bersama. Materi Irodori Pemula (A1) pelajaran 9.",
    "path": "/irodori/starter/lesson-9",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 9",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
