import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 16: Jangan panik jika terjadi gempa.",
    "description": "Memahami pengumuman bencana dan latihan kesiapsiagaan, mendengarkan penjelasan tentang gempa, mencari informasi tempat pengungsian, serta membaca brosur pencegahan bencana. Materi Irodori Dasar 2 (A2) pelajaran 16.",
    "path": "/irodori/elementary-2/lesson-16",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 16",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
