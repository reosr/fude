import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Restoran dan Makanan",
    "description": "Reservasi, memilih menu, memesan hidangan, dan membayar. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/restoran-makanan",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Restoran dan Makanan",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanRestoranMakananLayout({ children }: { children: ReactNode }) {
  return children;
}
