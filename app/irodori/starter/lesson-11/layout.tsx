import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 11: Kamu suka manga seperti apa?",
    "description": "Membahas hobi, hal yang disukai, kegiatan saat libur, dan memahami profil sosial sederhana. Materi Irodori Pemula (A1) pelajaran 11.",
    "path": "/irodori/starter/lesson-11",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 11",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
