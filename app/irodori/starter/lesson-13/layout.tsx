import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 13: Apakah bus ini menuju bandara?",
    "description": "Memastikan tujuan kendaraan, menanyakan stasiun, menjelaskan durasi perjalanan, meminta petunjuk rute, dan membaca papan stasiun. Materi Irodori Pemula (A1) pelajaran 13.",
    "path": "/irodori/starter/lesson-13",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 13",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
