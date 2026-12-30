import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 6: Saya pesan cheeseburger.",
    "description": "Membaca menu, memesan makanan, memilih hidangan, menyebut jumlah, meminta barang tambahan, dan mengenali papan nama restoran. Materi Irodori Pemula (A1) pelajaran 6.",
    "path": "/irodori/starter/lesson-6",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 6",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
