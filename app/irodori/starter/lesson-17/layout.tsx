import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 17: Saya pergi menonton film.",
    "description": "Menceritakan kegiatan hari libur, menyampaikan kesan, membaca unggahan, memahami daftar tarif, dan mengirim pesan setelah jalan bersama. Materi Irodori Pemula (A1) pelajaran 17.",
    "path": "/irodori/starter/lesson-17",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 17",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
