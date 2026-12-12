import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonSixClient from "@/components/irodori/IrodoriStarterLesson6Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson6Data";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
async function IrodoriPemulaLessonSixContent() {
  await connection();
  return <IrodoriPemulaLessonSixClient data={lessonData} />;
}

export default function IrodoriPemulaLessonSixPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonSixContent />
    </Suspense>
  );
}
