import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 18: Saya ingin pergi ke pemandian air panas.",
    "description": "Menceritakan rencana liburan, menyampaikan keinginan, menulis unggahan, dan berbagi pengalaman perjalanan. Materi Irodori Pemula (A1) pelajaran 18.",
    "path": "/irodori/starter/lesson-18",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 18",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
