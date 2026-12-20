import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonEighteenClient from "@/components/irodori/IrodoriStarterLesson18Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson18Data";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonEighteenContent() {
  await connection();
  return <IrodoriPemulaLessonEighteenClient data={lessonData} />;
}

export default function IrodoriPemulaLessonEighteenPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonEighteenContent />
    </Suspense>
  );
}
