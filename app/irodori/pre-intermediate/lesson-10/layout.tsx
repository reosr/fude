import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 10: Bagaimana caramu belajar bahasa Jepang?",
    "description": "Memilih sumber belajar, bertukar cara belajar, dan menulis profil untuk mencari teman bertukar bahasa. Materi Irodori Pra-Menengah (A2/B1) pelajaran 10.",
    "path": "/irodori/pre-intermediate/lesson-10",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 10",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
