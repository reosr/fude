import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonThirteenClient from "@/components/irodori/IrodoriStarterLesson13Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson13Data";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonThirteenContent() {
  await connection();
  return <IrodoriPemulaLessonThirteenClient data={lessonData} />;
}

export default function IrodoriPemulaLessonThirteenPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonThirteenContent />
    </Suspense>
  );
}
