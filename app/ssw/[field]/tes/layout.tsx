import type { ReactNode } from "react";
import type { Metadata } from "next";
import sswVocab from "@/data/ssw-vocab.json";
import { pageMetadata } from "@/lib/seo";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
};

const FIELDS = sswVocab as SswField[];

type SswTestLayoutProps = {
  children: ReactNode;
  params: Promise<{ field: string }>;
};

export async function generateMetadata({
  params,
}: SswTestLayoutProps): Promise<Metadata> {
  const { field } = await params;
  const fieldId = String(field ?? "");
  const info = FIELDS.find((item) => item.id === fieldId);
  if (!info) {
    return pageMetadata({
      title: "Tes SSW",
      description:
        "Tes bahasa Jepang dunia kerja untuk persiapan program SSW (Tokutei Ginou).",
      path: "/ssw/" + fieldId + "/tes",
    });
  }
  return pageMetadata({
    title: "Tes SSW " + info.title,
    description:
      "Tes bahasa Jepang bidang " +
      info.title +
      " untuk persiapan program SSW (Tokutei Ginou): soal kosakata, istilah kerja, dan pemahaman kerja.",
    path: "/ssw/" + info.id + "/tes",
    keywords: [
      "tes SSW " + info.title,
      "soal SSW",
      "Tokutei Ginou " + info.title,
      info.label,
      "belajar bahasa jepang",
    ],
  });
}

export default function SswTestLayout({ children }: { children: ReactNode }) {
  return children;
}
