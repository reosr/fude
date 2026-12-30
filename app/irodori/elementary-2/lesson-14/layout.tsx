import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 14: Bisakah poni saya dipotong sedikit lebih pendek?",
    "description": "Menggunakan layanan penatu dan pengiriman, memahami pemberitahuan pengiriman ulang, menyampaikan permintaan di salon, serta mengenal layanan untuk warga asing. Materi Irodori Dasar 2 (A2) pelajaran 14.",
    "path": "/irodori/elementary-2/lesson-14",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 14",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
