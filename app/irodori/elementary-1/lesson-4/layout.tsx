import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 4: Kemarin hujan deras.",
    "description": "Menyapa sambil membicarakan cuaca, memahami prakiraan, dan membaca unggahan cuaca. Materi Irodori Dasar 1 (A2) pelajaran 4.",
    "path": "/irodori/elementary-1/lesson-4",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 4",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
