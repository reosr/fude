import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Flashcard Kosakata Bahasa Jepang",
  description:
    "Hafalkan kosakata bahasa Jepang dengan flashcard interaktif untuk Minna no Nihongo dan Irodori, lengkap dengan audio.",
  path: "/flashcard",
  keywords: [
    "flashcard bahasa jepang",
    "kartu hafalan bahasa jepang",
    "kosakata bahasa jepang",
    "belajar kosakata jepang",
  ],
});

export default function FlashcardLayout({ children }: { children: ReactNode }) {
  return children;
}
