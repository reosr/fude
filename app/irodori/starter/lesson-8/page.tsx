import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonEightClient from "@/components/irodori/IrodoriStarterLesson8Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson8Data";

async function IrodoriPemulaLessonEightContent() {
  await connection();
  return <IrodoriPemulaLessonEightClient data={lessonData} />;
}

export default function IrodoriPemulaLessonEightPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonEightContent />
    </Suspense>
  );
}
