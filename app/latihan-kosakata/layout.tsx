import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Latihan Kosakata Bahasa Jepang",
  description:
    "Latihan kosakata bahasa Jepang interaktif dengan kuis, pilihan ganda, dan tingkat kesulitan yang bisa disesuaikan.",
  path: "/latihan-kosakata",
  keywords: [
    "latihan kosakata bahasa jepang",
    "kuis kosakata jepang",
    "soal kosakata jepang",
    "belajar bahasa jepang",
  ],
});

export default function LatihanKosakataLayout({ children }: { children: ReactNode }) {
  return children;
}
