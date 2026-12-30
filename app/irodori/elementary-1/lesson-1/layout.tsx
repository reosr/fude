import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 1: Saya bekerja di restoran.",
    "description": "Sapaan setelah lama tidak bertemu, kabar terkini, durasi tinggal, dan kegiatan sehari-hari. Materi Irodori Dasar 1 (A2) pelajaran 1.",
    "path": "/irodori/elementary-1/lesson-1",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 1",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
