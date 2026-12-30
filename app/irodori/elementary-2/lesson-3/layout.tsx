import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 3: Saya tidak bisa memakannya karena alergi.",
    "description": "Menyampaikan alergi dan alasan, memesan tempat, memahami menu, dan membaca kupon restoran. Materi Irodori Dasar 2 (A2) pelajaran 3.",
    "path": "/irodori/elementary-2/lesson-3",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 3",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
