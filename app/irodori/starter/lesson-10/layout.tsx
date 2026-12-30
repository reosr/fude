import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 10: Tolong pinjamkan stapler.",
    "description": "Memahami instruksi kerja, mengonfirmasi jumlah dan waktu, membaca memo tugas, serta meminjam perlengkapan. Materi Irodori Pemula (A1) pelajaran 10.",
    "path": "/irodori/starter/lesson-10",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 10",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
