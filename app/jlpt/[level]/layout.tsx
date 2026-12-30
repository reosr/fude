import type { ReactNode } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

type JlptLevelLayoutProps = {
  children: ReactNode;
  params: Promise<{ level: string }>;
};

export async function generateMetadata({
  params,
}: JlptLevelLayoutProps): Promise<Metadata> {
  const { level } = await params;
  const normalized = String(level ?? "").toUpperCase();
  const valid = /^N[1-5]$/.test(normalized);
  const label = valid ? normalized : "N5–N3";
  return pageMetadata({
    title: "Latihan Soal JLPT " + label,
    description:
      "Latihan soal JLPT " +
      label +
      " dengan pembahasan, skor, dan simulasi ujian untuk persiapan ujian kemampuan bahasa Jepang.",
    path: valid ? "/jlpt/" + normalized : "/jlpt",
    keywords: [
      "latihan JLPT " + label,
      "soal JLPT " + label,
      "simulasi JLPT",
      "ujian bahasa jepang",
      "belajar bahasa jepang",
    ],
  });
}

export default function JlptLevelLayout({ children }: { children: ReactNode }) {
  return children;
}
