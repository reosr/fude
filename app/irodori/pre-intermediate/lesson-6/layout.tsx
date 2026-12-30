import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 6: Saya memasak sendiri setiap hari.",
    "description": "Membicarakan belanja bahan makanan, kebiasaan makan, dan cara mengatur menu sehari-hari. Materi Irodori Pra-Menengah (A2/B1) pelajaran 6.",
    "path": "/irodori/pre-intermediate/lesson-6",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 6",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
