import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonSeventeenClient from "@/components/irodori/IrodoriStarterLesson17Client";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLesson17Data";

async function IrodoriPemulaLessonSeventeenContent() {
  await connection();
  return <IrodoriPemulaLessonSeventeenClient data={lessonData} />;
}

export default function IrodoriPemulaLessonSeventeenPage() {
  return (
    <Suspense fallback={<main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center"><p className="text-sm text-[#A9A398]">Memuat pelajaran...</p></main>}>
      <IrodoriPemulaLessonSeventeenContent />
    </Suspense>
  );
}
