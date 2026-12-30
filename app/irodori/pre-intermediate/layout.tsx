import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Irodori Pra-Menengah (A2/B1)",
  description:
    "Materi bahasa Jepang Irodori tingkat Pra-Menengah (A2/B1): bertukar pendapat, membaca teks praktis, dan menyampaikan pesan lebih terstruktur.",
  path: "/irodori/pre-intermediate",
  keywords: [
    "Irodori Pra-Menengah",
    "bahasa jepang Pra-Menengah",
    "materi Irodori",
    "belajar bahasa jepang",
  ],
});

export default function IrodoriLevelLayout({ children }: { children: ReactNode }) {
  return children;
}
