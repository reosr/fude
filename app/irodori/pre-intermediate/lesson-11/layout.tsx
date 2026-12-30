import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 11: Ini email penipuan.",
    "description": "Mengenali pesan mencurigakan, memahami aturan, dan menanggapi permintaan untuk mengonfirmasi identitas. Materi Irodori Pra-Menengah (A2/B1) pelajaran 11.",
    "path": "/irodori/pre-intermediate/lesson-11",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 11",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
