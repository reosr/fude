import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 10: Saya ingin mengikuti kelas bahasa Jepang.",
    "description": "Membaca jadwal kelas, menanyakan kelas yang diminati, membicarakan kelas bahasa Jepang, dan menjelaskan tujuan belajar. Materi Irodori Dasar 1 (A2) pelajaran 10.",
    "path": "/irodori/elementary-1/lesson-10",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 10",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
