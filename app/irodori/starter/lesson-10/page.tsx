import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonTenClient from "@/components/irodori/IrodoriStarterLesson10Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson10Data";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonTenContent() {
  await connection();
  return <IrodoriPemulaLessonTenClient data={lessonData} />;
}

export default function IrodoriPemulaLessonTenPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonTenContent />
    </Suspense>
  );
}
