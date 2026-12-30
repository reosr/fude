import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 16: Saya berusaha untuk tidak makan terlalu banyak.",
    "description": "Memberi saran sederhana, membicarakan kebiasaan sehat, memahami berita singkat, dan membaca poster pencegahan penyakit. Materi Irodori Dasar 1 (A2) pelajaran 16.",
    "path": "/irodori/elementary-1/lesson-16",
    "keywords": [
      "Irodori Dasar 1",
      "Irodori pelajaran 16",
      "bahasa jepang Dasar 1",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
