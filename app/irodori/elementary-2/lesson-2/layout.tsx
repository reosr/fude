import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 2: Dia tampak seperti orang yang serius.",
    "description": "Mengenali ciri seseorang, mendeskripsikan sifat, membicarakan figur favorit, dan memahami artikel wawancara. Materi Irodori Dasar 2 (A2) pelajaran 2.",
    "path": "/irodori/elementary-2/lesson-2",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 2",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
