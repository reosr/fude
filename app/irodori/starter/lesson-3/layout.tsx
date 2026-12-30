import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 3: Senang berkenalan dengan Anda.",
    "description": "Memperkenalkan diri, menulis kartu nama, menanyakan asal, dan memahami formulir. Materi Irodori Pemula (A1) pelajaran 3.",
    "path": "/irodori/starter/lesson-3",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 3",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
