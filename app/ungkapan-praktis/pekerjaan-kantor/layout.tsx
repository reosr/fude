import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Pekerjaan dan Lingkungan Kantor",
    "description": "Komunikasi dengan atasan, instruksi kerja, laporan, rapat, dan izin. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/pekerjaan-kantor",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Pekerjaan dan Lingkungan Kantor",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanPekerjaanKantorLayout({ children }: { children: ReactNode }) {
  return children;
}
