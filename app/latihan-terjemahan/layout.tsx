import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Latihan Terjemahan Indonesia–Jepang",
  description:
    "Latihan menerjemahkan kalimat Indonesia ke bahasa Jepang per bab, dengan penilaian otomatis dan jawaban alternatif.",
  path: "/latihan-terjemahan",
  keywords: [
    "latihan terjemahan bahasa jepang",
    "terjemahan indonesia jepang",
    "soal menerjemahkan jepang",
    "latihan menulis kalimat jepang",
    "belajar bahasa jepang",
  ],
});

export default function LatihanTerjemahanLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}