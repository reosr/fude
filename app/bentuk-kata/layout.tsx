import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Bentuk Kata Kerja Bahasa Jepang",
  description:
    "Cari dan pelajari bentuk serta konjugasi kata kerja bahasa Jepang lengkap dengan kanji, kana, dan artinya.",
  path: "/bentuk-kata",
  keywords: [
    "bentuk kata kerja bahasa jepang",
    "konjugasi bahasa jepang",
    "kata kerja bahasa jepang",
    "belajar bahasa jepang",
  ],
});

export default function BentukKataLayout({ children }: { children: ReactNode }) {
  return children;
}
