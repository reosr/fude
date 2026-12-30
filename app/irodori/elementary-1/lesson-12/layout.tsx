import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 12: Bekal makan siangmu kelihatannya enak.",
    "description": "Mengomentari penampilan dan rasa makanan, bertanya tentang bahan masakan, dan memahami petunjuk pada kemasan. Materi Irodori Dasar 1 (A2) pelajaran 12.",
    "path": "/irodori/elementary-1/lesson-12",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 12",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
