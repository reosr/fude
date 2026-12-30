import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 7: Ada empat kamar.",
    "description": "Tur rumah, fasilitas yang tersedia, kondisi rumah, jenis hunian, dan tombol mesin cuci serta remote AC. Materi Irodori Pemula (A1) pelajaran 7.",
    "path": "/irodori/starter/lesson-7",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 7",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
