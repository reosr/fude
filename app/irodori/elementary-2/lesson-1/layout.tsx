import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 1: Saya baru datang ke Jepang minggu lalu.",
    "description": "Memahami peran anggota, memperkenalkan diri lebih lengkap, menceritakan kota asal, dan menulis profil singkat. Materi Irodori Dasar 2 (A2) pelajaran 1.",
    "path": "/irodori/elementary-2/lesson-1",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 1",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
