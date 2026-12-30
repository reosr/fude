import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Latihan Menulis Kanji dengan Kuas",
  description:
    "Latihan menulis kanji dan huruf Jepang dengan kuas digital, lengkap dengan urutan goresan untuk melatih tulisan tangan.",
  path: "/latihan-kuas",
  keywords: [
    "latihan menulis kanji",
    "menulis huruf jepang",
    "urutan goresan kanji",
    "kaligrafi jepang",
    "belajar bahasa jepang",
  ],
});

export default function LatihanKuasLayout({ children }: { children: ReactNode }) {
  return children;
}
