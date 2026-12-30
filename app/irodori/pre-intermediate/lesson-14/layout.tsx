import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 14: Saya sedang menghadapi masalah dengan teman.",
    "description": "Mendengarkan masalah pertemanan, menggambarkan karakter, dan menyampaikan saran yang spesifik. Materi Irodori Pra-Menengah (A2/B1) pelajaran 14.",
    "path": "/irodori/pre-intermediate/lesson-14",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 14",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
