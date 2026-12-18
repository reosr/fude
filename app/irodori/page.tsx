"use client";

import Link from "next/link";
import { useIrodoriProgress } from "@/lib/irodori-progress";
import { setActiveIrodoriCourseId, type IrodoriCourseId } from "@/lib/vocab-preferences";
import { ArrowLeft, BookOpen, Compass, Headphones, MessageCircle, Sparkles } from "lucide-react";
import "../profil/fude-profile-themes.css";

const courses = [
  {
    id: "starter",
    progressPrefix: "starter-",
    number: "01",
    title: "Pemula",
    level: "A1",
    lessonSummary: "18 pelajaran",
    description: "Mulai dari ungkapan sederhana, perkenalan, dan kebutuhan sehari-hari.",
    status: "Mulai belajar",
    statusTone: "border-[rgb(var(--fp-gold-soft)/0.35)] bg-[rgb(var(--fp-gold-soft)/0.1)] text-[rgb(var(--fp-gold-bright))]",
    accent: "from-[rgb(var(--fp-gold)/0.25)]",
  },
  {
    id: "elementary-1",
    progressPrefix: "elementary1-",
    number: "02",
    title: "Dasar 1",
    level: "A2",
    lessonSummary: "18 pelajaran",
    description: "Mengembangkan percakapan sehari-hari dan menceritakan keadaan terkini.",
    status: "Mulai belajar",
    statusTone: "border-[rgb(var(--fp-success)/0.35)] bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-success))]",
    accent: "from-[rgb(var(--fp-success-border)/0.2)]",
  },
  {
    id: "elementary-2",
    progressPrefix: "elementary2-",
    number: "03",
    title: "Dasar 2",
    level: "A2",
    lessonSummary: "18 pelajaran",
    description: "Memperluas kemampuan berkomunikasi dalam beragam aktivitas harian.",
    status: "Mulai belajar",
    statusTone: "border-[rgb(var(--fp-info)/0.35)] bg-[rgb(var(--fp-info-border)/0.15)] text-[rgb(var(--fp-info))]",
    accent: "from-[rgb(var(--fp-info)/0.2)]",
  },
  {
    id: "pre-intermediate",
    progressPrefix: "preintermediate-",
    number: "04",
    title: "Pra-Menengah",
    level: "A2/B1",
    lessonSummary: "18 dari 18 tersedia",
    description: "Berlatih menyampaikan informasi dan pengalaman dengan lebih mandiri.",
    status: "Mulai belajar",
    statusTone: "border-[rgb(var(--fp-gold-pale)/0.35)] bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]",
    accent: "from-[rgb(var(--fp-gold-soft)/0.25)]",
  },
];

export default function IrodoriPage() {
  const progress = useIrodoriProgress();
  const completedLessonIds = new Set(progress.completedLessons);
  const irodoriPrefixes = courses.map((course) => course.progressPrefix);
  const totalCompleted = Array.from(completedLessonIds).filter((id) =>
    irodoriPrefixes.some((prefix) => {
      if (!id.startsWith(prefix)) return false;
      const lessonNumber = Number(id.slice(prefix.length));
      return Number.isInteger(lessonNumber) && lessonNumber >= 1 && lessonNumber <= 18;
    })
  ).length;

  return (
    <main className="fude-irodori-index mx-auto max-w-5xl space-y-7 pb-10">
      <Link
        href="/"
        className="hidden md:inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
      >
        <ArrowLeft size={15} />
        Kembali ke Beranda
      </Link>

      <section className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[rgb(var(--fp-gold)/0.15)]" />
        <div className="pointer-events-none absolute -right-2 -top-10 h-44 w-44 rounded-full border border-[rgb(var(--fp-accent)/0.15)]" />
        <div className="pointer-events-none absolute right-8 top-2 select-none font-serif text-[150px] leading-none text-[rgb(var(--fp-gold-soft)/0.06)]">
          彩
        </div>

        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] px-3 py-1.5 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
            <Sparkles size={12} />
            JAPAN FOUNDATION • IRODORI
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[rgb(var(--fp-muted))]">
              JALUR BELAJAR TERPISAH
            </p>
            <h1 className="mt-2 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">
              Bahasa Jepang untuk kehidupan sehari-hari
            </h1>
          </div>

          <p className="max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar melalui situasi nyata dan target komunikasi.
            Pilih tahap sesuai kemampuanmu. Progres Irodori berdiri sendiri,
            terpisah dari Minna no Nihongo dan JLPT.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              <MessageCircle size={14} className="text-[rgb(var(--fp-gold-soft))]" />
              Fokus komunikasi
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              <Headphones size={14} className="text-[rgb(var(--fp-gold-soft))]" />
              Menyimak & dialog
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              <Compass size={14} className="text-[rgb(var(--fp-gold-soft))]" />
              CEFR: A1–B1
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold))]">
              PILIH JALUR
            </p>
            <h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
              Level Irodori
            </h2>
          </div>
          <span className="text-[10px] font-semibold text-[rgb(var(--fp-muted))]">
            {totalCompleted}/72 pelajaran selesai
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {courses.map((course) => {
            const completedCount = Array.from(completedLessonIds).filter((id) =>
              id.startsWith(course.progressPrefix) &&
              Number.isInteger(Number(id.slice(course.progressPrefix.length))) &&
              Number(id.slice(course.progressPrefix.length)) >= 1 &&
              Number(id.slice(course.progressPrefix.length)) <= 18
            ).length;
            const progressPercent = Math.round((completedCount / 18) * 100);
            const courseStatus = completedCount === 18
              ? "Tuntas"
              : completedCount > 0
                ? "Sedang berjalan"
                : "Mulai belajar";
            const card = (
              <div className={`relative isolate h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br ${course.accent} to-[rgb(var(--fp-bg))] p-5 shadow-lg shadow-black/10 transition-all ${(course.id === "starter" || course.id === "elementary-1" || course.id === "elementary-2" || course.id === "pre-intermediate") ? "group-hover:-translate-y-0.5 group-hover:border-[rgb(var(--fp-gold-pale)/0.6)]" : "opacity-75"}`}>
                <div className="pointer-events-none absolute -right-5 -top-8 select-none font-mincho text-[112px] font-bold leading-none text-white/[0.035]">
                  {course.number}
                </div>

                <div className="relative z-10 flex min-h-[176px] flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                      IRODORI • {course.number}
                    </span>
                    <span className="rounded-lg border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-2.5 py-1 text-xs font-black text-[rgb(var(--fp-gold-bright))]">
                      {course.level}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
                    {course.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-xs leading-6 text-[rgb(var(--fp-muted))]">
                    {course.description}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[rgb(var(--fp-muted))]">
                      <BookOpen size={13} />
                      {completedCount}/18 selesai
                    </span>
                    <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold ${course.statusTone}`}>
                      {courseStatus}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/30">
                    <div
                      className="h-full rounded-full bg-[rgb(var(--fp-gold-soft))] transition-all"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );

            return course.id === "starter" || course.id === "elementary-1" || course.id === "elementary-2" || course.id === "pre-intermediate" ? (
              <Link
                key={course.id}
                href={course.id === "starter" ? "/irodori/starter" : course.id === "elementary-1" ? "/irodori/elementary-1" : course.id === "elementary-2" ? "/irodori/elementary-2" : "/irodori/pre-intermediate"}
                onClick={() => setActiveIrodoriCourseId(course.id as IrodoriCourseId)}
                aria-label={course.id === "starter" ? "Buka Irodori Pemula A1" : course.id === "elementary-1" ? "Buka Irodori Dasar 1 A2" : course.id === "elementary-2" ? "Buka Irodori Dasar 2 A2" : "Buka Irodori Pra-Menengah A2/B1"}
                className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold-soft))]"
              >
                {card}
              </Link>
            ) : (
              <div key={course.id}>{card}</div>
            );
          })}
        </div>
      </section>

      <div className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <p className="text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Catatan:</span> halaman ini
          adalah pemilih jalur. Pemula A1 dan Dasar 1 A2 sudah lengkap masing-masing delapan belas pelajaran.
          Dasar 2 A2 sudah memiliki 18 pelajaran. Pra-Menengah A2/B1
          memiliki 18 rencana pelajaran, dan seluruh 18 pelajaran sudah tersedia.
        </p>
      </div>
    </main>
  );
}
