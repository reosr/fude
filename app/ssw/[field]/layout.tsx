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

type SswFieldLayoutProps = {
  children: ReactNode;
  params: Promise<{ field: string }>;
};

export async function generateMetadata({
  params,
}: SswFieldLayoutProps): Promise<Metadata> {
  const { field } = await params;
  const fieldId = String(field ?? "");
  const info = FIELDS.find((item) => item.id === fieldId);
  if (!info) {
    return pageMetadata({
      title: "SSW / Tokutei Ginou",
      description:
        "Materi bahasa Jepang untuk program SSW (Tokutei Ginou): kosakata kerja, istilah, percakapan, dan tes per bidang pekerjaan.",
      path: "/ssw/" + fieldId,
    });
  }
  const label = info.title + " (" + info.label + ")";
  return pageMetadata({
    title: "SSW " + label,
    description:
      "Belajar bahasa Jepang bidang " +
      label +
      " untuk program SSW (Tokutei Ginou): kosakata kerja, istilah, percakapan, dan latihan.",
    path: "/ssw/" + info.id,
    keywords: [
      "SSW " + info.title,
      "Tokutei Ginou " + info.title,
      "bahasa jepang kerja",
      info.label,
      info.reading,
      info.romaji,
      "belajar bahasa jepang",
    ],
  });
}

export default function SswFieldLayout({ children }: { children: ReactNode }) {
  return children;
}
