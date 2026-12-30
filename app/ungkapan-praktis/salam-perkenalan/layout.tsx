import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Salam dan Perkenalan",
    "description": "Menyapa, memperkenalkan diri dan orang lain, serta membuka percakapan. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/salam-perkenalan",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Salam dan Perkenalan",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanSalamPerkenalanLayout({ children }: { children: ReactNode }) {
  return children;
}
