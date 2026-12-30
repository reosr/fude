import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 6: Tolong beri tahu jalan ke kantor pos.",
    "description": "Meminta dan memberi petunjuk arah secara langsung, melalui telepon, dan saat diantar. Materi Irodori Dasar 1 (A2) pelajaran 6.",
    "path": "/irodori/elementary-1/lesson-6",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 6",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
