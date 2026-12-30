import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 1: Selamat pagi!",
    "description": "Sapaan, berpamitan, ucapan terima kasih, dan permintaan maaf. Materi Irodori Pemula (A1) pelajaran 1.",
    "path": "/irodori/starter/lesson-1",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 1",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
