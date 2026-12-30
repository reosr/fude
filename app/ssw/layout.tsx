import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "SSW / Tokutei Ginou — Bahasa Jepang Dunia Kerja",
  description:
    "Materi bahasa Jepang untuk program SSW (Tokutei Ginou): kosakata kerja, istilah, percakapan, dan tes per bidang pekerjaan.",
  path: "/ssw",
  keywords: [
    "SSW",
    "Tokutei Ginou",
    "bahasa jepang kerja",
    "kosakata kerja jepang",
    "tes SSW",
    "belajar bahasa jepang",
  ],
});

export default function SswLayout({ children }: { children: ReactNode }) {
  return children;
}
