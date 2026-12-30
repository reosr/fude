import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 8: Apakah kamu tahu di mana stan makanan?",
    "description": "Membaca program festival, menanyakan waktu dan lokasi acara, memahami persyaratan kegiatan serta pengumuman, dan berbagi pengalaman. Materi Irodori Dasar 2 (A2) pelajaran 8.",
    "path": "/irodori/elementary-2/lesson-8",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 8",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
