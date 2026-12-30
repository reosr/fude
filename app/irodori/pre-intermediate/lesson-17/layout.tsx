import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 17: Saya akan menjelaskan tugas staf di area layanan.",
    "description": "Memberi instruksi saat bekerja, memahami aturan di tempat kerja, dan menyampaikan permintaan atau masalah. Materi Irodori Pra-Menengah (A2/B1) pelajaran 17.",
    "path": "/irodori/pre-intermediate/lesson-17",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 17",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
