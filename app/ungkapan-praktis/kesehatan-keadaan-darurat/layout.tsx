import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Kesehatan dan Keadaan Darurat",
    "description": "Mendaftar di klinik, menjelaskan gejala, bertanya tentang obat, dan meminta bantuan darurat. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/kesehatan-keadaan-darurat",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Kesehatan dan Keadaan Darurat",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanKesehatanKeadaanDaruratLayout({ children }: { children: ReactNode }) {
  return children;
}
