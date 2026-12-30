import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 9: Maukah kamu memberi tahu cara membaca ini?",
    "description": "Menceritakan pengalaman belajar, menjelaskan kesan, meminta bantuan dengan sopan, dan membaca saran belajar. Materi Irodori Dasar 1 (A2) pelajaran 9.",
    "path": "/irodori/elementary-1/lesson-9",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 9",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
