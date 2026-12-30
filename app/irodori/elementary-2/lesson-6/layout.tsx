import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 6: Saya senang bisa mengunjungi banyak tempat.",
    "description": "Membaca tiket dan pengumuman kereta, menjelaskan rencana, menceritakan kesan perjalanan, dan menulis unggahan singkat. Materi Irodori Dasar 2 (A2) pelajaran 6.",
    "path": "/irodori/elementary-2/lesson-6",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 6",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
