import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 14: Gedungnya besar, ya.",
    "description": "Menanyakan letak fasilitas, menjelaskan posisi lewat telepon, menyampaikan kesan tentang tempat, dan membaca jam operasional. Materi Irodori Pemula (A1) pelajaran 14.",
    "path": "/irodori/starter/lesson-14",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 14",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
