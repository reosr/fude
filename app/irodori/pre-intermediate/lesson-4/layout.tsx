import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 4: Sepertinya AC-nya rusak...",
    "description": "Melaporkan masalah tempat tinggal, menyampaikan keluhan, dan menjelaskan kondisi lingkungan rumah. Materi Irodori Pra-Menengah (A2/B1) pelajaran 4.",
    "path": "/irodori/pre-intermediate/lesson-4",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 4",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
