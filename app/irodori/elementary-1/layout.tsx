import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Irodori Dasar 1 (A2)",
  description:
    "Materi bahasa Jepang Irodori tingkat Dasar 1 (A2): bertukar kabar, menjelaskan kegiatan, dialog, kosakata, dan latihan.",
  path: "/irodori/elementary-1",
  keywords: [
    "Irodori Dasar 1",
    "bahasa jepang Dasar 1",
    "materi Irodori",
    "belajar bahasa jepang",
  ],
});

export default function IrodoriLevelLayout({ children }: { children: ReactNode }) {
  return children;
}
