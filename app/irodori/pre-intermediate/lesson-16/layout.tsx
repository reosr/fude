import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 16: Saya berhasil mengambil banyak foto bagus.",
    "description": "Mengirim kabar selama perjalanan, meminta penyesuaian layanan, dan menceritakan pengalaman berwisata. Materi Irodori Pra-Menengah (A2/B1) pelajaran 16.",
    "path": "/irodori/pre-intermediate/lesson-16",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 16",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
