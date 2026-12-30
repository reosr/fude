import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 2: Maaf, saya kurang mengerti.",
    "description": "Meminta pengulangan, membicarakan kemampuan bahasa, dan menanyakan cara mengatakan sesuatu. Materi Irodori Pemula (A1) pelajaran 2.",
    "path": "/irodori/starter/lesson-2",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 2",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
