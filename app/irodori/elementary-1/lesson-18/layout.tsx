import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 18: Bagaimana kalau memberi sesuatu sebagai hadiah?",
    "description": "Memberi selamat, memilih hadiah, mengucapkan terima kasih, membaca unggahan ulang tahun, dan menulis pesan pada kartu. Materi Irodori Dasar 1 (A2) pelajaran 18.",
    "path": "/irodori/elementary-1/lesson-18",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 18",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
