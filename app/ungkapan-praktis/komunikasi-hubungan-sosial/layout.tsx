import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(  {
    "title": "Ungkapan Praktis: Komunikasi dan Hubungan Sosial",
    "description": "Telepon, pesan, ajakan, penolakan sopan, dan menyampaikan pendapat. Dilengkapi contoh percakapan, kosakata, dan latihan bahasa Jepang sehari-hari.",
    "path": "/ungkapan-praktis/komunikasi-hubungan-sosial",
    "keywords": [
      "ungkapan praktis bahasa jepang",
      "Komunikasi dan Hubungan Sosial",
      "percakapan bahasa jepang",
      "bahasa jepang sehari-hari",
      "belajar bahasa jepang"
    ]
  });

export default function UngkapanKomunikasiHubunganSosialLayout({ children }: { children: ReactNode }) {
  return children;
}
