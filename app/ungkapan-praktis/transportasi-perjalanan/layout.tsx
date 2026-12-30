import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Transportasi dan Perjalanan",
    "description": "Tiket, peron, pindah kereta, bus, jadwal, dan kendala perjalanan. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/transportasi-perjalanan",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Transportasi dan Perjalanan",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanTransportasiPerjalananLayout({ children }: { children: ReactNode }) {
  return children;
}
