import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 9: Apa yang dilakukan orang pada Hari Kedewasaan?",
    "description": "Memahami perayaan tahunan, menceritakan liburan, memperkenalkan festival negara sendiri, membaca artikel acara, dan menulis ucapan Tahun Baru. Materi Irodori Dasar 2 (A2) pelajaran 9.",
    "path": "/irodori/elementary-2/lesson-9",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 9",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
