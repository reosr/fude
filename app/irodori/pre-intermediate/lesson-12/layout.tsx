import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 12: Saya membutuhkan ambulans.",
    "description": "Menawarkan bantuan, menyampaikan informasi darurat, dan menceritakan pengalaman sulit secara runtut. Materi Irodori Pra-Menengah (A2/B1) pelajaran 12.",
    "path": "/irodori/pre-intermediate/lesson-12",
    "keywords": [
      "Irodori Pra-Menengah",
      "Irodori pelajaran 12",
      "bahasa jepang Pra-Menengah",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
