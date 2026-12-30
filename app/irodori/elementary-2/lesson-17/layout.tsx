import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 17: Sekarang saya bisa berbicara bahasa Jepang lebih baik daripada sebelumnya.",
    "description": "Menceritakan perubahan kehidupan, membicarakan perkembangan pekerjaan belakangan ini, menjelaskan kemampuan yang meningkat, serta menulis pesan kabar terbaru kepada guru. Materi Irodori Dasar 2 (A2) pelajaran 17.",
    "path": "/irodori/elementary-2/lesson-17",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 17",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
