import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonFourClient from "@/components/irodori/IrodoriStarterLesson4Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson4Data";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonFourContent() {
  await connection();
  return <IrodoriPemulaLessonFourClient data={lessonData} />;
}

export default function IrodoriPemulaLessonFourPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonFourContent />
    </Suspense>
  );
}
