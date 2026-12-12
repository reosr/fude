import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonFiveClient from "@/components/irodori/IrodoriStarterLesson5Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson5Data";

async function IrodoriPemulaLessonFiveContent() {
  await connection();
  return <IrodoriPemulaLessonFiveClient data={lessonData} />;
}

export default function IrodoriPemulaLessonFivePage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonFiveContent />
    </Suspense>
  );
}
