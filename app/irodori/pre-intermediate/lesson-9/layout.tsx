import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 9: Apa yang membuatmu tertarik belajar bahasa Jepang?",
    "description": "Menyampaikan tujuan belajar, bertanya tentang dialek, serta menceritakan pengalaman belajar bahasa Jepang. Materi Irodori Pra-Menengah (A2/B1) pelajaran 9.",
    "path": "/irodori/pre-intermediate/lesson-9",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 9",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
