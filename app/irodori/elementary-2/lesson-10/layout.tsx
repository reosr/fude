import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 10: Pakaian seperti apa yang sebaiknya saya kenakan?",
    "description": "Menanyakan etiket acara, memilih pakaian yang sesuai, membandingkan kebiasaan antarnegara, membaca unggahan tentang etiket, dan menceritakan pengalaman lintas budaya. Materi Irodori Dasar 2 (A2) pelajaran 10.",
    "path": "/irodori/elementary-2/lesson-10",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 10",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
