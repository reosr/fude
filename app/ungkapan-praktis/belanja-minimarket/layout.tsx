import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Belanja dan Minimarket",
    "description": "Bertanya barang, ukuran, harga, pembayaran, dan bantuan pegawai. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/belanja-minimarket",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Belanja dan Minimarket",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanBelanjaMinimarketLayout({ children }: { children: ReactNode }) {
  return children;
}
