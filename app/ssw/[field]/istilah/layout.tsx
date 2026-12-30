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

type SswTermsLayoutProps = {
  children: ReactNode;
  params: Promise<{ field: string }>;
};

export async function generateMetadata({
  params,
}: SswTermsLayoutProps): Promise<Metadata> {
  const { field } = await params;
  const fieldId = String(field ?? "");
  const info = FIELDS.find((item) => item.id === fieldId);
  if (!info) {
    return pageMetadata({
      title: "Istilah SSW",
      description:
        "Daftar istilah bahasa Jepang dunia kerja untuk program SSW (Tokutei Ginou).",
      path: "/ssw/" + fieldId + "/istilah",
    });
  }
  return pageMetadata({
    title: "Istilah SSW " + info.title,
    description:
      "Daftar istilah kerja bahasa Jepang bidang " +
      info.title +
      " (" +
      info.label +
      "): kosakata dan ungkapan penting untuk program SSW (Tokutei Ginou).",
    path: "/ssw/" + info.id + "/istilah",
    keywords: [
      "istilah SSW " + info.title,
      "kosakata kerja jepang",
      "Tokutei Ginou " + info.title,
      info.label,
      "belajar bahasa jepang",
    ],
  });
}

export default function SswTermsLayout({ children }: { children: ReactNode }) {
  return children;
}
