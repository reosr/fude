import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 16: Berapa harga barang ini?",
    "description": "Menanyakan harga, menyebut jumlah barang, menjawab pertanyaan kasir, dan membaca tanda diskon. Materi Irodori Pemula (A1) pelajaran 16.",
    "path": "/irodori/starter/lesson-16",
    "keywords": [
      "Irodori Pemula",
      "Irodori pelajaran 16",
      "bahasa jepang Pemula",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
