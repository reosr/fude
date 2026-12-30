import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 14: Bolehkah saya izin tidak masuk sehari?",
    "description": "Menelepon saat terlambat atau tidak masuk, meminta izin, mengajukan cuti, dan memahami formulir permohonan cuti. Materi Irodori Dasar 1 (A2) pelajaran 14.",
    "path": "/irodori/elementary-1/lesson-14",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 14",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
