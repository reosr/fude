import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 13: Sepertinya akan selesai dalam sekitar sepuluh menit.",
    "description": "Melaporkan kendala, memperkirakan waktu pekerjaan, memahami instruksi penggunaan mesin, menyiapkan rapat, dan membaca email. Materi Irodori Dasar 1 (A2) pelajaran 13.",
    "path": "/irodori/elementary-1/lesson-13",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 13",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
