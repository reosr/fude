import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Irodori Dasar 2 (A2)",
  description:
    "Materi bahasa Jepang Irodori tingkat Dasar 2 (A2): berinteraksi dengan orang baru, menjelaskan pengalaman, dan memahami situasi sehari-hari.",
  path: "/irodori/elementary-2",
  keywords: [
    "Irodori Dasar 2",
    "bahasa jepang Dasar 2",
    "materi Irodori",
    "belajar bahasa jepang",
  ],
});

export default function IrodoriLevelLayout({ children }: { children: ReactNode }) {
  return children;
}
