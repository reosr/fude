import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 18: Saya berpikir untuk mendirikan perusahaan sendiri di masa depan.",
    "description": "Membicarakan impian dan rencana masa depan, memahami pengalaman serta saran, menjelaskan tujuan, dan menyampaikan ucapan terima kasih dalam pidato perpisahan. Materi Irodori Dasar 2 (A2) pelajaran 18.",
    "path": "/irodori/elementary-2/lesson-18",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 18",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
