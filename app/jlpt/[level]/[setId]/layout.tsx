import type { ReactNode } from "react";
import type { Metadata } from "next";
import jlptIndex from "@/data/jlpt-index.json";
import { pageMetadata } from "@/lib/seo";

type JlptIndexLevel = {
  level: string;
  sets: Array<{ id: string; title: string }>;
};

type JlptSetLayoutProps = {
  children: ReactNode;
  params: Promise<{ level: string; setId: string }>;
};

export async function generateMetadata({
  params,
}: JlptSetLayoutProps): Promise<Metadata> {
  const { level, setId } = await params;
  const normalized = String(level ?? "").toUpperCase();
  const normalizedSetId = String(setId ?? "");
  const levelData = (jlptIndex as JlptIndexLevel[]).find(
    (item) => String(item.level).toUpperCase() === normalized
  );
  const set = levelData?.sets.find((item) => item.id === normalizedSetId);
  const title = set?.title ?? "Latihan Soal JLPT " + normalized;
  return pageMetadata({
    title,
    description:
      title +
      ": latihan soal dengan pembahasan, skor, dan simulasi ujian JLPT untuk persiapan ujian kemampuan bahasa Jepang.",
    path: "/jlpt/" + normalized + "/" + normalizedSetId,
    keywords: [
      "latihan JLPT " + normalized,
      "soal JLPT " + normalized,
      "simulasi JLPT",
      "ujian bahasa jepang",
      "belajar bahasa jepang",
    ],
  });
}

export default function JlptSetLayout({ children }: { children: ReactNode }) {
  return children;
}
