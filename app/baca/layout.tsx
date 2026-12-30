import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Latihan Membaca Bahasa Jepang",
  description:
    "Latihan membaca teks bahasa Jepang dengan furigana, kana, romaji, dan terjemahan untuk melatih pemahaman bacaan.",
  path: "/baca",
  keywords: [
    "latihan membaca bahasa jepang",
    "teks bahasa jepang",
    "bacaan bahasa jepang",
    "dokkai",
    "belajar bahasa jepang",
  ],
});

export default function BacaLayout({ children }: { children: ReactNode }) {
  return children;
}
