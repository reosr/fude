import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 4: Silakan makan tanpa kecap asin.",
    "description": "Memahami rekomendasi hidangan, bertanya tentang cara makan, memperkenalkan makanan, dan membaca ulasan restoran. Materi Irodori Dasar 2 (A2) pelajaran 4.",
    "path": "/irodori/elementary-2/lesson-4",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 4",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
