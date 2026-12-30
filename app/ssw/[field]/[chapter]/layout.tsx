import type { ReactNode } from "react";
import type { Metadata } from "next";
import sswVocab from "@/data/ssw-vocab.json";
import { findSswMaterial } from "@/lib/ssw-materials";
import { pageMetadata } from "@/lib/seo";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
};

const FIELDS = sswVocab as SswField[];

type SswChapterLayoutProps = {
  children: ReactNode;
  params: Promise<{ field: string; chapter: string }>;
};

export async function generateMetadata({
  params,
}: SswChapterLayoutProps): Promise<Metadata> {
  const { field, chapter } = await params;
  const fieldId = String(field ?? "");
  const chapterId = String(chapter ?? "");
  const info = FIELDS.find((item) => item.id === fieldId);
  const material = findSswMaterial(fieldId);
  const chapterInfo = material?.chapters.find(
    (item) => String(item.id) === chapterId
  );
  const chapterLabel = chapterInfo
    ? "Bab " + chapterInfo.number + ": " + chapterInfo.title
    : "Materi Bab " + chapterId;
  const fieldLabel = info ? info.title + " (" + info.label + ")" : fieldId;
  return pageMetadata({
    title: chapterLabel + " — SSW " + fieldLabel,
    description:
      chapterLabel +
      " bahasa Jepang bidang " +
      fieldLabel +
      ": kosakata kerja, istilah, pola kalimat, dialog, dan latihan untuk program SSW (Tokutei Ginou).",
    path:
      "/ssw/" +
      fieldId +
      "/" +
      (chapterInfo ? chapterInfo.id : chapterId),
    keywords: [
      "SSW " + (info ? info.title : fieldId),
      "Tokutei Ginou",
      "bahasa jepang kerja",
      chapterInfo ? chapterInfo.title : "materi SSW",
      "belajar bahasa jepang",
    ],
  });
}

export default function SswChapterLayout({ children }: { children: ReactNode }) {
  return children;
}
