import type { ReactNode } from "react";
import IrodoriLessonAccessGate from "@/components/IrodoriLessonAccessGate";
import { IrodoriReadingProvider } from "@/components/IrodoriReadingProvider";
import IrodoriMaterialEnhancer from "@/components/IrodoriMaterialEnhancer";
import "../profil/fude-profile-themes.css";
import "./irodori-material.css";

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
