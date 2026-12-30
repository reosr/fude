import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";
import "./jlpt.css";

export const metadata = pageMetadata({
  title: "Latihan Soal JLPT N5–N3",
  description:
    "Latihan soal JLPT N5, N4, dan N3 dengan pembahasan, skor, dan simulasi ujian lengkap untuk persiapan ujian kemampuan bahasa Jepang.",
  path: "/jlpt",
  keywords: [
    "latihan JLPT",
    "soal JLPT N5",
    "soal JLPT N4",
    "soal JLPT N3",
    "simulasi JLPT",
    "ujian bahasa jepang",
    "belajar bahasa jepang",
  ],
});

export default function JlptLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
