"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  AlarmClock,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Coffee,
  Moon,
  RefreshCw,
  Sun,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson9Data } from "@/components/irodori/data/IrodoriStarterLesson9Data";
import InFeedAd from "@/components/InFeedAd";





export default function IrodoriPemulaLessonNineClient({ data }: { data: IrodoriStarterLesson9Data }) {
  const {
    wakeSleepConversation,
    workScheduleConversation,
    scheduleBoardConversation,
    availabilityConversation,
    canDos,
    ratingOptions,
    timeWords,
    clockExamples,
    dailyActivities,
    scheduleBoard,
    weekdays,
    availabilityRows,
    practiceTasks,
    quizQuestions,
  } = data;

  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-09"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-09");

  const practiceAnsweredCount = Object.keys(practiceAnswers).length;
  const practiceScore = practiceTasks.filter(
    (task, index) => practiceAnswers[index] === task.answer
  ).length;
  const practiceIsCorrect =
    practiceSubmitted && practiceScore === practiceTasks.length;
  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const canDosRated = canDos.every((canDo) => Boolean(ratings[canDo.id]));

  const resetPractice = () => {
    setPracticeAnswers({});
    setPracticeSubmitted(false);
  };

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/irodori/starter"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
        >
          <ArrowLeft size={15} />
          Daftar Pelajaran
        </Link>
        <span className="rounded-full border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[rgb(var(--fp-gold-bright))]">
          PEMULA • A1
        </span>
      </div>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-6 -top-10 select-none font-mincho text-[190px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">
          時
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 05 • KEHIDUPAN SEHARI-HARI
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 9
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Makan siang pukul 12.00 sampai 13.00.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            12<ruby>時<rt>じ</rt></ruby>から1<ruby>時<rt>じ</rt></ruby>まで<ruby>昼休<rt>ひるやす</rt></ruby>みです
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Bicarakan kebiasaan harian, pahami jadwal kerja, baca papan jadwal
            sederhana, lalu tentukan hari dan waktu yang cocok untuk membuat
            janji bersama.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              10 soal kuis
            </span>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-gold))]">
            TUJUAN PEMBELAJARAN
          </p>
          <h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
            Setelah pelajaran ini, kamu bisa...
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--fp-gold)/0.15)] text-[10px] font-black text-[rgb(var(--fp-gold-bright))]">
                0{index + 1}
              </span>
              <p className="text-xs leading-6 text-[rgb(var(--fp-text))]">{canDo.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-bright))]">
            <AlarmClock size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan jam bangun dan tidur
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Gunakan 「<ruby>何時<rt>なんじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きますか？」 untuk bertanya jam bangun
          dan 「<ruby>何時<rt>なんじ</rt></ruby>に<ruby>寝<rt>ね</rt></ruby>ますか？」 untuk bertanya jam tidur.
          Waktu yang pasti memakai に, sedangkan waktu perkiraan memakai ごろ.
        </p>
        <IrodoriConversation
          title="Percakapan A · Rutinitas pagi dan malam"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.yui]}
          utterances={wakeSleepConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {timeWords.map((word) => (
            <article
              key={word.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {word.icon}
              </span>
              <div className="min-w-0">
<JapaneseVocabularyReading reading={word.reading} meaning={word.meaning}
                  contentClassName="font-mincho text-base font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
                >
                  {word.jp}
                </JapaneseVocabularyReading>
              </div>
            </article>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
              MEMBACA JAM
            </p>
            <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
              Contoh membaca jam
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
              Perhatikan bacaan khusus untuk beberapa jam dan menit.
            </p>
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {clockExamples.map((item) => (
              <article
                key={item.time}
                className="rounded-xl border border-white/[0.07] bg-black/15 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-black tabular-nums text-[rgb(var(--fp-gold-bright))]">
                    {item.time}
                  </span>
                  <JapaneseVocabularyReading
                    allowIndexFallback
                    reading={item.reading}
                    meaning={
                      <JapaneseReading
                        allowIndexFallback
                        showKana={false}
                        showRomaji={false}
                        contentClassName="text-xs leading-5 text-[rgb(var(--fp-muted))]"
                        kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                      >
                        {formatGrammarNotation(item.note)}
                      </JapaneseReading>
                    }
                    contentClassName="font-mincho text-lg font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                    kanaClassName="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-soft))]"
                    romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                    translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
                  >
                    {item.jp}
                  </JapaneseVocabularyReading>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              WAKTU YANG PASTI
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              7<ruby>時<rt>しちじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きます。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya bangun tepat pukul tujuh.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              WAKTU PERKIRAAN
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              7<ruby>時<rt>しちじ</rt></ruby>ごろ<ruby>起<rt>お</rt></ruby>きます。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya bangun sekitar pukul tujuh.</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <BriefcaseBusiness size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Memahami jadwal satu hari kerja
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Perhatikan penjelasan urutan kegiatan dalam satu hari. Pola 「AからBまで」
          menunjukkan waktu mulai dan waktu selesai. Dengarkan juga kata yang
          menandakan istirahat atau kegiatan kerja.
        </p>
        <IrodoriConversation
          title="Percakapan B · Penjelasan jadwal kantor fiktif"
          speakers={[IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.sota]}
          utterances={workScheduleConversation}
        />
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
              FUDE OFFICE · CONTOH FIKTIF
            </p>
            <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
              <ruby>一日<rt>いちにち</rt></ruby>のスケジュール · Jadwal satu hari
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
              Jadwal contoh untuk latihan memahami waktu mulai, selesai, dan jeda.
            </p>
          </div>
          <div className="space-y-2 p-4">
            {dailyActivities.map((item, index) => (
              <article
                key={index}
                className={"flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center " + item.tone}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-mincho text-sm font-bold text-[rgb(var(--fp-gold-pale))]">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-[rgb(var(--fp-muted))]">{item.description}</p>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
                  {item.time}
                </span>
              </article>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              WAKTU MULAI
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              9<ruby>時<rt>くじ</rt></ruby>からです。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Mulai pukul sembilan.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              WAKTU SELESAI
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              6<ruby>時<rt>ろくじ</rt></ruby>までです。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Sampai pukul enam.</p>
          </article>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success)/0.15)] text-[rgb(var(--fp-success))]">
            <CalendarDays size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membaca papan jadwal kerja
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Papan jadwal dapat menunjukkan siapa yang sedang berada di kantor,
          sedang keluar, libur, datang terlambat, atau pulang lebih awal.
          Perhatikan kolom status dan catatan waktunya.
        </p>
        <IrodoriConversation
          title="Percakapan C · Memeriksa papan kehadiran"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.akiko]}
          utterances={scheduleBoardConversation}
        />
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                  PAPAN INFORMASI PEGAWAI · FIKTIF
                </p>
                <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
                  <ruby>行動予定表<rt>こうどうよていひょう</rt></ruby>
                </h3>
              </div>
              <span className="rounded-lg border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                <ruby>今日<rt>きょう</rt></ruby> · 11.30
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Papan informasi pegawai pada pukul 11.30.
            </p>
          </div>
          <div className="overflow-x-auto p-3">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[rgb(var(--fp-card))] text-[rgb(var(--fp-gold-bright))]">
                  <th className="border border-white/[0.08] p-3">Nama</th>
                  <th className="border border-white/[0.08] p-3">Status</th>
                  <th className="border border-white/[0.08] p-3">Catatan</th>
                  <th className="border border-white/[0.08] p-3">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {scheduleBoard.map((person) => (
                  <tr key={person.name} className="text-[rgb(var(--fp-text))]">
                    <td className="border border-white/[0.08] p-3 font-semibold text-[rgb(var(--fp-gold-pale))]">
                      {person.name}
                    </td>
                    <td className={"border border-white/[0.08] p-3 font-mincho font-bold " + person.color}>
                      {person.status === "在" ? <ruby>在<rt>ざい</rt></ruby> : <ruby>不在<rt>ふざい</rt></ruby>}
                    </td>
                    <td className="border border-white/[0.08] p-3 font-mincho text-[rgb(var(--fp-gold-bright))]">
                      {person.note === "外出 · 銀行" ? <><ruby>外出<rt>がいしゅつ</rt></ruby> · <ruby>銀行<rt>ぎんこう</rt></ruby></> :
                       person.note === "休み" ? <><ruby>休<rt>やす</rt></ruby>み</> :
                       person.note.startsWith("早退") ? <><ruby>早退<rt>そうたい</rt></ruby> · 16.00</> :
                       person.note.startsWith("遅刻") ? <><ruby>遅刻<rt>ちこく</rt></ruby> · <ruby>午後<rt>ごご</rt></ruby>1<ruby>時<rt>じ</rt></ruby>から</> :
                       <><ruby>会議中<rt>かいぎちゅう</rt></ruby> · 10.30–11.30</>}
                    </td>
                    <td className="border border-white/[0.08] p-3 text-[rgb(var(--fp-muted))]">
                      {person.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-2 border-t border-white/[0.07] p-3 sm:grid-cols-3">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-sm font-bold text-emerald-300"><ruby>在<rt>ざい</rt></ruby></p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Berada di tempat kerja</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-sm font-bold text-amber-300"><ruby>不在<rt>ふざい</rt></ruby></p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Tidak berada di tempat kerja</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-sm font-bold text-[rgb(var(--fp-gold-bright))]"><ruby>外出<rt>がいしゅつ</rt></ruby> / <ruby>休<rt>やす</rt></ruby>み</p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Keluar kantor / libur</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Kosakata di papan jadwal
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { jp: <ruby>在<rt>ざい</rt></ruby>, meaning: "Ada / hadir" },
              { jp: <ruby>不在<rt>ふざい</rt></ruby>, meaning: "Tidak hadir" },
              { jp: <ruby>遅刻<rt>ちこく</rt></ruby>, meaning: "Terlambat" },
              { jp: <ruby>早退<rt>そうたい</rt></ruby>, meaning: "Pulang lebih awal" },
              { jp: <ruby>外出<rt>がいしゅつ</rt></ruby>, meaning: "Sedang keluar" },
              { jp: <><ruby>休<rt>やす</rt></ruby>み</>, meaning: "Libur" },
              { jp: <ruby>会議中<rt>かいぎちゅう</rt></ruby>, meaning: "Sedang rapat" },
            ].map((word, index) => (
              <div key={index} className="rounded-lg bg-black/15 p-3">
                <p className="font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">{word.jp}</p>
                <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">{word.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-bright)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <CalendarDays size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menentukan hari dan waktu bersama
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat membuat janji, tanyakan 「いつがいいですか？」. Jawab dengan
          pola 「hari がいいです」. Jika waktu yang ditawarkan tidak cocok,
          kamu bisa mengatakan 「～はちょっと……」 atau 「～はだめです」,
          lalu mengusulkan pilihan lain.
        </p>
        <IrodoriConversation
          title="Percakapan D · Menentukan hari menonton film"
          speakers={[IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.yui]}
          utterances={availabilityConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {weekdays.map((day) => (
            <article
              key={day.key}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center"
            >
              <p className="font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">{day.jp}</p>
              <p className="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]">{day.reading}</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">{day.label}</p>
            </article>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
              AVAILABILITY CHECK · FIKTIF
            </p>
            <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
              Hari yang cocok untuk menonton film
            </h3>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Bandingkan jadwal Yui dan Sota. Tanda ○ berarti bisa, tanda × berarti tidak bisa.
            </p>
          </div>
          <div className="overflow-x-auto p-3">
            <table className="w-full min-w-[440px] border-collapse text-center text-xs">
              <thead>
                <tr className="bg-[rgb(var(--fp-card))] text-[rgb(var(--fp-gold-bright))]">
                  <th className="border border-white/[0.08] p-3">Hari</th>
                  <th className="border border-white/[0.08] p-3">Yui</th>
                  <th className="border border-white/[0.08] p-3">Sota</th>
                </tr>
              </thead>
              <tbody>
                {availabilityRows.map((row) => (
                  <tr key={row.day}>
                    <td className="border border-white/[0.08] p-3 font-mincho font-bold text-[rgb(var(--fp-gold-pale))]">
                      {row.day === "金曜日" ? <ruby>金曜日<rt>きんようび</rt></ruby> :
                       row.day === "土曜日" ? <ruby>土曜日<rt>どようび</rt></ruby> :
                       <ruby>日曜日<rt>にちようび</rt></ruby>}
                    </td>
                    <td className={"border border-white/[0.08] p-3 text-lg font-black " + (row.yui ? "text-emerald-300" : "text-[rgb(var(--fp-accent))]")}>
                      {row.yui ? "○" : "×"}
                    </td>
                    <td className={"border border-white/[0.08] p-3 text-lg font-black " + (row.sota ? "text-emerald-300" : "text-[rgb(var(--fp-accent))]")}>
                      {row.sota ? "○" : "×"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-4 pb-4 text-xs text-[rgb(var(--fp-gold-bright))]">
            Kedua orang bisa pada hari Sabtu, jadi 「土曜日にしましょう」.
          </p>
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Ungkapan untuk menyepakati jadwal
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">いつがいいですか？</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kapan waktu yang cocok?</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">～がいいです。</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">～ cocok untuk saya.</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">～はちょっと……。</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">～ agak sulit / kurang cocok.</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">じゃあ、～にしましょう。</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kalau begitu, kita tetapkan ～.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            CATATAN TATA BAHASA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pola penting Pelajaran 9
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              01 · WAKTU TERTENTU
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              【time】に V-ます
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>朝<rt>あさ</rt></ruby>7<ruby>時<rt>しちじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Partikel に diletakkan setelah waktu yang pasti untuk menyebut
              kapan suatu kegiatan dilakukan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              02 · WAKTU PERKIRAAN
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              【time】ごろ V-ます
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              11<ruby>時<rt>じ</rt></ruby>ごろ<ruby>寝<rt>ね</rt></ruby>ます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              ごろ berarti sekitar. Untuk perkiraan waktu, gunakan ごろ tanpa
              menambahkan に setelah jam.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              03 · WAKTU MULAI DAN SELESAI
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              【time】から【time】まで
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              12<ruby>時<rt>じ</rt></ruby>から1<ruby>時<rt>じ</rt></ruby>まで<ruby>昼休<rt>ひるやす</rt></ruby>みです。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              から menunjukkan waktu mulai, sedangkan まで menunjukkan waktu
              selesai atau batas akhir.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              04 · WAKTU YANG COCOK
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              【date / time】がいいです
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>土曜日<rt>どようび</rt></ruby>がいいです。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              がいいです menyatakan pilihan yang cocok. Untuk menyampaikan
              bahwa waktu kurang cocok, gunakan ～はちょっと…… atau
              ～はだめです.
            </p>
          </article>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Jadwal dan kebiasaan sehari-hari
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div className="flex items-center gap-2">
              <Sun size={17} className="text-[rgb(var(--fp-gold-bright))]" />
              <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Pengarahan pagi</h3>
            </div>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sebagian tempat kerja di Jepang mengadakan <ruby>朝礼<rt>ちょうれい</rt></ruby>,
              yaitu pertemuan singkat sebelum pekerjaan dimulai. Kegiatannya
              dapat berisi salam, informasi pekerjaan, dan pengingat penting.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div className="flex items-center gap-2">
              <Coffee size={17} className="text-[rgb(var(--fp-gold-bright))]" />
              <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Istirahat siang</h3>
            </div>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Waktu istirahat dapat berbeda menurut tempat kerja. Papan jadwal
              membantu pegawai mengetahui kapan kegiatan berhenti dan dimulai
              kembali.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div className="flex items-center gap-2">
              <Moon size={17} className="text-[rgb(var(--fp-gold-bright))]" />
              <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Lembur</h3>
            </div>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              <ruby>残業<rt>ざんぎょう</rt></ruby> berarti bekerja melewati jam kerja
              yang dijadwalkan. Catatan seperti ini dapat muncul pada jadwal
              kerja, tetapi tidak berarti semua pegawai selalu lembur.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div className="flex items-center gap-2">
              <CalendarDays size={17} className="text-[rgb(var(--fp-gold-bright))]" />
              <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Membuat janji</h3>
            </div>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Saat membuat janji, tanyakan ketersediaan orang lain terlebih
              dahulu. Bila waktu yang ditawarkan tidak cocok, sampaikan dengan
              sopan lalu ajukan pilihan lain.
            </p>
          </article>
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            LATIHAN PRAKTIK
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pahami rutinitas dan jadwal
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Gunakan dialog, jadwal kantor, dan tabel ketersediaan untuk menjawab
            keenam pertanyaan berikut.
          </p>
        </div>
        <div className="space-y-3">
          {practiceTasks.map((task, index) => {
            const selectedAnswer = practiceAnswers[index];
            const isCorrect = selectedAnswer === task.answer;

            return (
              <article
                key={index}
                className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
              >
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                  LATIHAN {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading>
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {task.options.map((option) => {
                    const selected = selectedAnswer === option.key;
                    const correct = option.key === task.answer;

                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          if (practiceSubmitted) return;
                          setPracticeAnswers((current) => ({
                            ...current,
                            [index]: option.key,
                          }));
                        }}
                        disabled={practiceSubmitted}
                        className={
                          "w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " +
                          (practiceSubmitted && correct
                            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                            : practiceSubmitted && selected
                              ? "border-red-400/50 bg-red-400/10 text-red-200"
                              : selected
                                ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]"
                                : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))] hover:border-white/20")
                        }
                      >
                        <span className="mr-2 inline-block w-4 text-center">
                          {practiceSubmitted && correct ? "✓" : selected ? "●" : "○"}
                        </span>
                        <span className="font-mincho text-sm [&_rt]:text-[0.65em] [&_rt]:text-[rgb(var(--fp-gold-soft))]">
                          <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {practiceSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                    <span
                      className={
                        "mr-1 font-bold " +
                        (isCorrect ? "text-emerald-300" : "text-[rgb(var(--fp-accent))]")
                      }
                    >
                      {isCorrect ? "Benar." : "Belum tepat."}
                    </span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {practiceSubmitted
              ? "Hasil praktik: " + practiceScore + " dari " + practiceTasks.length + " benar."
              : practiceAnsweredCount + " dari " + practiceTasks.length + " pertanyaan dijawab."}
          </p>
          {practiceSubmitted ? (
            <button
              type="button"
              onClick={resetPractice}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
            >
              <RefreshCw size={13} />
              Ulangi praktik
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPracticeSubmitted(true)}
              disabled={practiceAnsweredCount !== practiceTasks.length}
              className="fude-btn px-4 py-2 text-xs font-bold"
            >
              Periksa praktik
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            LATIHAN SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Periksa pemahamanmu
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Pilih jawaban terbaik untuk setiap pertanyaan. Semua nomor harus
            dijawab sebelum hasil dapat diperiksa.
          </p>
        </div>
        <div className="space-y-3">
          {quizQuestions.map((question, index) => {
            const selectedAnswer = answers[index];
            const isCorrect = selectedAnswer === question.answer;

            return (
              <article
                key={index}
                className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
              >
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                  SOAL {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading>
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => {
                    const selected = selectedAnswer === option.key;
                    const correct = option.key === question.answer;

                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          if (quizSubmitted) return;
                          setAnswers((current) => ({
                            ...current,
                            [index]: option.key,
                          }));
                        }}
                        disabled={quizSubmitted}
                        className={
                          "w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " +
                          (quizSubmitted && correct
                            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                            : quizSubmitted && selected
                              ? "border-red-400/50 bg-red-400/10 text-red-200"
                              : selected
                                ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]"
                                : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))] hover:border-white/20")
                        }
                      >
                        <span className="mr-2 inline-block w-4 text-center">
                          {quizSubmitted && correct ? "✓" : selected ? "●" : "○"}
                        </span>
                        <span className="font-mincho text-sm [&_rt]:text-[0.65em] [&_rt]:text-[rgb(var(--fp-gold-soft))]">
                          <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                    <span
                      className={
                        "mr-1 font-bold " +
                        (isCorrect ? "text-emerald-300" : "text-[rgb(var(--fp-accent))]")
                      }
                    >
                      {isCorrect ? "Benar." : "Belum tepat."}
                    </span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {quizSubmitted
              ? "Hasil latihan: " + score + " dari " + quizQuestions.length + " benar."
              : answeredCount + " dari " + quizQuestions.length + " pertanyaan dijawab."}
          </p>
          {quizSubmitted ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
            >
              <RefreshCw size={13} />
              Ulangi latihan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={answeredCount !== quizQuestions.length}
              className="fude-btn px-4 py-2 text-xs font-bold"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.25)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-5 md:p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
            CEK TARGET KOMUNIKASI
          </p>
        </div>
        <h2 className="mt-2 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
          Coba nilai kemampuanmu
        </h2>
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">
          Nilai kemampuanmu setelah mencoba rutinitas harian, jadwal kerja,
          papan kehadiran, dan menyepakati waktu bersama. ★☆☆ berarti sudah
          bisa tetapi masih perlu latihan, ★★☆ berarti sudah bisa, dan ★★★
          berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
        </p>
        <div className="mt-4 space-y-3">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="rounded-xl border border-white/[0.07] bg-black/15 p-3"
            >
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]">
                <span className="mr-2 text-[rgb(var(--fp-gold-bright))]">0{index + 1}</span>
                {canDo.text}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => {
                  const selected = ratings[canDo.id] === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        const nextRatings = {
                          ...ratings,
                          [canDo.id]: option.value,
                        };
                        saveIrodoriSelfEvaluation("starter-09", nextRatings);
                      }}
                      className={
                        "rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " +
                        (selected
                          ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]"
                          : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))] hover:border-white/20 hover:text-[rgb(var(--fp-gold-pale))]")
                      }
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 size={15} />
              Pelajaran selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => completeIrodoriLesson("starter-09")}
              disabled={!quizSubmitted || !practiceIsCorrect || !canDosRated}
              className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"
            >
              <CheckCircle2 size={15} />
              Tandai pelajaran selesai
            </button>
          )}

          <Link
            href="/irodori/starter"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
          >
            Daftar pelajaran
            <ArrowLeft size={15} className="rotate-180" />
          </Link>
        </div>
        {!quizSubmitted || !practiceIsCorrect || !canDosRated ? (
          <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Selesaikan kuis, jawab benar seluruh enam soal praktik, lalu isi
            keempat penilaian target komunikasi untuk menandai pelajaran selesai.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Dialog, jadwal, dan latihan disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula. Nama tokoh dan jadwal kantor bersifat fiktif.
      </p>
    </main>
  );

}
