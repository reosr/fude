import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 3: Musim dingin sangat dingin.",
    "description": "Empat musim di Jepang, iklim negara sendiri, cuaca, dan musim favorit. Materi Irodori Dasar 1 (A2) pelajaran 3.",
    "path": "/irodori/elementary-1/lesson-3",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 3",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
