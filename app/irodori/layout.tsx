import type { ReactNode } from "react";
import IrodoriLessonAccessGate from "@/components/IrodoriLessonAccessGate";
import { IrodoriReadingProvider } from "@/components/IrodoriReadingProvider";
import "../profil/fude-profile-themes.css";

export default function IrodoriLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="irodori-learning">
      <IrodoriReadingProvider>
        <IrodoriLessonAccessGate>{children}</IrodoriLessonAccessGate>
      </IrodoriReadingProvider>
    </div>
  );
}
