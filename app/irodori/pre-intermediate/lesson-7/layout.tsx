import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 7: Saya berharap bisa berteman dengan banyak orang.",
    "description": "Memahami saran tentang cara berkenalan, mencari informasi klub, dan memperkenalkan diri dengan lebih lengkap. Materi Irodori Pra-Menengah (A2/B1) pelajaran 7.",
    "path": "/irodori/pre-intermediate/lesson-7",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 7",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
