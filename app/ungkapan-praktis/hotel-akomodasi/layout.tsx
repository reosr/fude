import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Hotel dan Akomodasi",
    "description": "Reservasi, check-in, fasilitas kamar, bantuan, dan check-out. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/hotel-akomodasi",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Hotel dan Akomodasi",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanHotelAkomodasiLayout({ children }: { children: ReactNode }) {
  return children;
}
