import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Irodori Pemula (A1)",
  description:
    "Materi bahasa Jepang Irodori tingkat Pemula (A1) untuk kehidupan sehari-hari: ungkapan dasar, dialog, kosakata, dan latihan.",
  path: "/irodori/starter",
  keywords: [
    "Irodori Pemula",
    "bahasa jepang Pemula",
    "materi Irodori",
    "belajar bahasa jepang",
  ],
});

export default function IrodoriLevelLayout({ children }: { children: ReactNode }) {
  return children;
}
