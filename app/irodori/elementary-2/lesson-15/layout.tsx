import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 15: Lampu ruang rapat dibiarkan menyala.",
    "description": "Membaca poster ramah lingkungan, membicarakan kebiasaan hemat energi dan air, membaca panduan pemilahan sampah, serta bertanya cara membuang sampah. Materi Irodori Dasar 2 (A2) pelajaran 15.",
    "path": "/irodori/elementary-2/lesson-15",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 15",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
