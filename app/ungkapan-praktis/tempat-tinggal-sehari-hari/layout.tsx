import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Tempat Tinggal dan Kehidupan Sehari-hari",
    "description": "Masalah rumah, tetangga, aturan sampah, paket, dan fasilitas gedung. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/tempat-tinggal-sehari-hari",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Tempat Tinggal dan Kehidupan Sehari-hari",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanTempatTinggalSehariHariLayout({ children }: { children: ReactNode }) {
  return children;
}
