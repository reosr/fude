import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Pelajaran 12: Penyedot debu ini ringan dan mudah dipindahkan.",
    "description": "Meminta saran membeli barang elektronik, memahami iklan barang bekas, membaca tabel perbandingan, dan menanyakan spesifikasi serta harga kepada pegawai toko. Materi Irodori Dasar 2 (A2) pelajaran 12.",
    "path": "/irodori/elementary-2/lesson-12",
    "keywords": [
      "Irodori Dasar 2",
      "Irodori pelajaran 12",
      "bahasa jepang Dasar 2",
      "materi bahasa jepang",
      "belajar bahasa jepang"
    ]
  });

export default function IrodoriLessonLayout({ children }: { children: ReactNode }) {
  return children;
}
