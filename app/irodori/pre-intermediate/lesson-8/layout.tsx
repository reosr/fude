import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 8: Bolehkah saya duduk di sebelahmu?",
    "description": "Memulai percakapan dengan orang baru, merespons obrolan ringan, dan memahami artikel tentang kesan pertama. Materi Irodori Pra-Menengah (A2/B1) pelajaran 8.",
    "path": "/irodori/pre-intermediate/lesson-8",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 8",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
