import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Sekolah dan Pendidikan",
    "description": "Bertanya kepada guru, meminta izin, mengurus tugas, dan kerja kelompok. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/sekolah-pendidikan",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Sekolah dan Pendidikan",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanSekolahPendidikanLayout({ children }: { children: ReactNode }) {
  return children;
}
