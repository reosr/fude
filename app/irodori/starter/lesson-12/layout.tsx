import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 12: Bagaimana kalau kita pergi bersama?",
    "description": "Membaca pengumuman acara, menanyakan kehadiran, mengajak teman, dan membalas undangan. Materi Irodori Pemula (A1) pelajaran 12.",
    "path": "/irodori/starter/lesson-12",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 12",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
