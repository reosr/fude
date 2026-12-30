import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 17: Ini jimat pribadi yang diberikan kakak laki-laki saya.",
    "description": "Bertamu, memberikan oleh-oleh, menjelaskan asal-usul barang pribadi, dan menulis email terima kasih. Materi Irodori Dasar 1 (A2) pelajaran 17.",
    "path": "/irodori/elementary-1/lesson-17",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 17",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
