import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 5: Tempat ini sangat ramai dan nyaman.",
    "description": "Mendeskripsikan kota, bertanya tentang tempat rekomendasi, dan membaca peta sederhana. Materi Irodori Dasar 1 (A2) pelajaran 5.",
    "path": "/irodori/elementary-1/lesson-5",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 5",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
