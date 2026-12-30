import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 3: Bagaimana persiapan pindahanmu?",
    "description": "Mencari informasi tempat tinggal, memahami rekomendasi lokasi, dan meminta bantuan pindahan. Materi Irodori Pra-Menengah (A2/B1) pelajaran 3.",
    "path": "/irodori/pre-intermediate/lesson-3",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 3",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
