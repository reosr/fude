import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 8: Pernah bermain bisbol?",
    "description": "Menanyakan pengalaman, mengajak teman, menentukan kegiatan berikutnya, dan menyampaikan kesan setelah acara. Materi Irodori Dasar 1 (A2) pelajaran 8.",
    "path": "/irodori/elementary-1/lesson-8",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 8",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
