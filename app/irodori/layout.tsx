import type { ReactNode } from "react";
import IrodoriLessonAccessGate from "@/components/IrodoriLessonAccessGate";
import { IrodoriReadingProvider } from "@/components/IrodoriReadingProvider";
import IrodoriMaterialEnhancer from "@/components/IrodoriMaterialEnhancer";
import { pageMetadata } from "@/lib/seo";
import "../profil/fude-profile-themes.css";
import "./irodori-material.css";

export const metadata = pageMetadata({
  title: "Belajar Bahasa Jepang dengan Irodori",
  description:
    "Materi bahasa Jepang Irodori dari tingkat Pemula (A1) sampai Pra-Menengah (A2/B1): membaca, kosakata, tata bahasa, percakapan, dan latihan.",
  path: "/irodori",
  keywords: [
    "Irodori",
    "buku Irodori",
    "bahasa jepang A1",
    "bahasa jepang A2",
    "belajar bahasa jepang",
    "materi bahasa jepang",
  ],
});

export default function IrodoriLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="irodori-learning">
      <IrodoriMaterialEnhancer />
      <IrodoriReadingProvider>
        <IrodoriLessonAccessGate>{children}</IrodoriLessonAccessGate>
      </IrodoriReadingProvider>
    </div>
  );
}
