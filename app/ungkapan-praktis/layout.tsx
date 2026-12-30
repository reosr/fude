import type { ReactNode } from "react";
import PracticalMaterialEnhancer from "@/components/PracticalMaterialEnhancer";
import { pageMetadata } from "@/lib/seo";
import "./ungkapan-praktis.css";

export const metadata = pageMetadata({
  title: "Ungkapan Praktis Bahasa Jepang Sehari-hari",
  description:
    "Belajar ungkapan praktis bahasa Jepang untuk belanja, restoran, transportasi, hotel, kesehatan, sekolah, kantor, dan kehidupan sehari-hari.",
  path: "/ungkapan-praktis",
  keywords: [
    "ungkapan bahasa jepang",
    "percakapan bahasa jepang",
    "bahasa jepang sehari-hari",
    "frasa bahasa jepang",
    "belajar bahasa jepang",
  ],
});

export default function UngkapanPraktisLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PracticalMaterialEnhancer />
      {children}
    </>
  );
}
