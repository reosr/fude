import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonEightClient from "@/components/irodori/IrodoriStarterLesson8Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson8Data";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonEightContent() {
  await connection();
  return <IrodoriPemulaLessonEightClient data={lessonData} />;
}

export default function IrodoriPemulaLessonEightPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonEightContent />
    </Suspense>
  );
}
