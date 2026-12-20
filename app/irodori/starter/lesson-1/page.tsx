import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import IrodoriPemulaLessonOneClient from "@/components/irodori/IrodoriStarterLessonOneClient";
import { lessonData } from "@/components/irodori/data/IrodoriStarterLessonOneData";
import "../../../profil/fude-profile-themes.css";

// Halaman memakai connection() untuk render saat request, jadi tidak divalidasi sebagai instant route.
export const instant = false;

async function IrodoriStarterLessonOneContent() {
  await connection();
  return <IrodoriPemulaLessonOneClient data={lessonData} />;
}

export default function IrodoriPemulaLessonOnePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriStarterLessonOneContent />
    </Suspense>
  );
}
