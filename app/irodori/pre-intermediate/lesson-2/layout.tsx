import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 2: Saya paling suka menonton drama.",
    "description": "Membaca ulasan, membicarakan film atau drama, dan menjelaskan apa yang disukai beserta alasannya. Materi Irodori Pra-Menengah (A2/B1) pelajaran 2.",
    "path": "/irodori/pre-intermediate/lesson-2",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 2",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
