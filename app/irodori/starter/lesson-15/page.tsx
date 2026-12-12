import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonFifteenClient from "@/components/irodori/IrodoriStarterLesson15Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson15Data";

async function IrodoriPemulaLessonFifteenContent() {
  await connection();
  return <IrodoriPemulaLessonFifteenClient data={lessonData} />;
}

export default function IrodoriPemulaLessonFifteenPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonFifteenContent />
    </Suspense>
  );
}
