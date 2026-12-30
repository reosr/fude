import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 7: Kalau hujan, acara akan diadakan di aula.",
    "description": "Membaca pengumuman lingkungan, bertanya tentang acara, memahami siaran komunitas, dan menanyakan detail kegiatan. Materi Irodori Dasar 2 (A2) pelajaran 7.",
    "path": "/irodori/elementary-2/lesson-7",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 7",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
