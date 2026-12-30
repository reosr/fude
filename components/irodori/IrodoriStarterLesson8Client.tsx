"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ClipboardList,
  Package,
  RefreshCw,
  Users,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson8Data } from "@/components/irodori/data/IrodoriStarterLesson8Data";
import InFeedAd from "@/components/InFeedAd";





export default function IrodoriPemulaLessonEightClient({ data }: { data: IrodoriStarterLesson8Data }) {
  const {
    workplaceTourConversation,
    personLocationConversation,
    equipmentLocationConversation,
    roomSignConversation,
    canDos,
    ratingOptions,
    workplaceRooms,
    officeItems,
    positionWords,
    roomSigns,
    practiceTasks,
    quizQuestions,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-08"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-08");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const practiceAnsweredCount = Object.keys(practiceAnswers).length;
  const practiceScore = practiceTasks.filter(
    (task, index) => practiceAnswers[index] === task.answer
  ).length;
  const canDosRated = canDos.every((canDo) => Boolean(ratings[canDo.id]));
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const resetPractice = () => {
    setPracticeAnswers({});
    setPracticeSubmitted(false);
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
          職
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 04 • RUMAH DAN TEMPAT KERJA
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 8
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Yamada ada di mana?</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            <ruby>山田<rt>やまだ</rt></ruby>さんはどこにいますか？
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Kenali ruangan di tempat kerja, tanyakan lokasi seseorang dan
            perlengkapan, lalu baca papan nama yang biasa dipasang di pintu
            ruangan. Semua contoh tempat dan nama di halaman ini bersifat fiktif.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              10 soal latihan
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
            <Building2 size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Mengikuti tur ruangan di tempat kerja
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat diajak melihat sebuah gedung, dengarkan nama ruangannya dan
          kegiatan yang dilakukan di sana. Partikel で menunjukkan tempat
          berlangsungnya suatu aktivitas: 「ここで<ruby>会議<rt>かいぎ</rt></ruby>をします」 berarti
          “Rapat dilakukan di sini”.
        </p>
        <IrodoriConversation
          title="Percakapan A · Tur keliling kantor"
          speakers={[IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.yui]}
          utterances={workplaceTourConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {workplaceRooms.map((room) => (
            <article
              key={room.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <div className="flex h-12 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {room.icon}
              </div>
              <p className="mt-3 font-mincho text-base font-bold text-[rgb(var(--fp-gold-pale))]">
                {room.jp}
              </p>
              <p className="text-[10px] italic text-[rgb(var(--fp-gold))]">{room.reading}</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">{room.meaning}</p>
              <p className="mt-2 border-t border-white/[0.06] pt-2 font-mincho text-xs leading-5 text-[rgb(var(--fp-gold-bright))]">
                {room.activity}
              </p>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Pola untuk menjelaskan fungsi ruangan
          </p>
          <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
            ここは<ruby>食堂<rt>しょくどう</rt></ruby>です。ここでご飯を<ruby>食<rt>た</rt></ruby>べます。
          </p>
          <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-muted))]">
            Ini kantin. Kita makan di sini.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <Users size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan lokasi seseorang
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Untuk menanyakan keberadaan orang, gunakan 「どこにいますか？」.
          Jawaban dapat menyebutkan ruangan dengan partikel に. Jika orangnya
          tidak ada, gunakan 「いません」 atau 「いないです」.
        </p>
        <IrodoriConversation
          title="Percakapan B · Mencari rekan di gedung"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={personLocationConversation}
        />
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
              FUDE OFFICE · DENAH FIKTIF
            </p>
            <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
              <ruby>人<rt>ひと</rt></ruby>を<ruby>探<rt>さが</rt></ruby>しています · Sedang mencari seseorang
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
              Lihat nama ruangan pada denah contoh. Lokasi nama dan karakter di
              sini hanya untuk latihan.
            </p>
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Yamada", room: <ruby>食堂<rt>しょくどう</rt></ruby>, icon: "🍱", status: "Ada di kantin" },
              { name: "Nagai", room: <ruby>会議室<rt>かいぎしつ</rt></ruby>, icon: "🗣️", status: "Ada di ruang rapat" },
              { name: "Tsuji", room: <ruby>倉庫<rt>そうこ</rt></ruby>, icon: "📦", status: "Ada di gudang" },
            ].map((person) => (
              <article
                key={person.name}
                className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/15 p-3"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgb(var(--fp-gold)/0.1)] text-2xl">
                  {person.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">{person.name}-san</p>
                  <p className="font-mincho text-sm text-[rgb(var(--fp-gold-bright))]">{person.room}</p>
                  <p className="text-[10px] text-[rgb(var(--fp-muted))]">{person.status}</p>
                </div>
              </article>
            ))}
            <article className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.04] text-2xl">
                👤
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Amanda-san</p>
                <p className="font-mincho text-sm text-[rgb(var(--fp-gold-bright))]">—</p>
                <p className="text-[10px] text-[rgb(var(--fp-muted))]">Tidak disebutkan berada di gedung</p>
              </div>
            </article>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              BERTANYA
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              <ruby>山田<rt>やまだ</rt></ruby>さんは、どこにいますか？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Yamada ada di mana?</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              MENJAWAB
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              <ruby>食堂<rt>しょくどう</rt></ruby>にいます。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Ada di kantin.</p>
          </article>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success)/0.15)] text-[rgb(var(--fp-success))]">
            <Package size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan lokasi perlengkapan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Untuk benda, gunakan 「あります」. Kata ここ berarti dekat pembicara,
          そこ dekat pendengar, dan あそこ jauh dari keduanya. Lokasi yang lebih
          spesifik bisa dijelaskan dengan 「Nの上・下・中・横」.
        </p>
        <IrodoriConversation
          title="Percakapan C · Mencari perlengkapan kantor"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji]}
          utterances={equipmentLocationConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {officeItems.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-base font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                POSITION WORDS
              </p>
              <h3 className="mt-1 text-sm font-bold text-[rgb(var(--fp-gold-pale))]">
                Kata untuk menjelaskan posisi
              </h3>
            </div>
            <span className="text-xl">📍</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {positionWords.map((word) => (
              <div
                key={word.reading}
                className="rounded-xl border border-white/[0.06] bg-black/15 p-3 text-center"
              >
                <span className="text-2xl">{word.icon}</span>
                <JapaneseVocabularyReading
                  reading={word.reading}
                  meaning={word.meaning}
                  contentClassName="mt-1 font-mincho text-xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {word.jp}
                </JapaneseVocabularyReading>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              BENDA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              はさみは、ここにあります。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Gunting ada di sini.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              POSISI SPESIFIK
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              のりは、<ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>しの<ruby>中<rt>なか</rt></ruby>にあります。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Lem ada di dalam laci.</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-bright)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <ClipboardList size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membaca papan nama ruangan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Di pintu masuk ruangan, nama tempat sering ditulis pada papan kecil.
          Coba kenali kata yang sering muncul agar kamu bisa menemukan tempat
          yang dituju tanpa harus membaca kalimat panjang.
        </p>
        <IrodoriConversation
          title="Percakapan D · Memastikan tulisan di pintu"
          speakers={[IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.akiko]}
          utterances={roomSignConversation}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {roomSigns.map((sign, index) => (
            <article
              key={index}
              className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]"
            >
              <div className="border-b border-white/[0.07] bg-gradient-to-br from-[rgb(var(--fp-card))] to-[rgb(var(--fp-card-deep))] p-3">
                <p className="text-[9px] font-black tracking-[0.18em] text-[rgb(var(--fp-gold-bright))]">
                  TANDA RUANGAN · 0{index + 1}
                </p>
                <div className="mt-3 flex min-h-20 items-center justify-center rounded-lg border-2 border-[rgb(var(--fp-gold-bright)/0.5)] bg-[rgb(var(--fp-gold-pale))] px-2 text-center shadow-lg">
                  <span className="font-mincho text-2xl font-black text-[rgb(var(--fp-card-deep))] [&_rt]:text-[0.55em]">
                    {sign.jp}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{sign.icon}</span>
                  <p className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">{sign.meaning}</p>
                </div>
                <p className="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{sign.detail}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Cara cepat mengenali papan nama
          </p>
          <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Perhatikan gabungan kanji dan akhiran kata. Misalnya, kanji <ruby>室<rt>しつ</rt></ruby> sering muncul pada nama ruangan, seperti
            <ruby>会議室<rt>かいぎしつ</rt></ruby> dan <ruby>事務室<rt>じむしつ</rt></ruby>. Untuk tahap
            pemula, cukup kenali beberapa nama ruangan yang sering digunakan.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            CATATAN TATA BAHASA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pola penting Pelajaran 8
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              01 · TEMPAT MELAKUKAN AKTIVITAS
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              【place】で V-ます
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              ここで<ruby>会議<rt>かいぎ</rt></ruby>をします。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Partikel で menunjukkan lokasi sebuah tindakan dilakukan.
              Gunakan setelah nama tempat atau kata yang menunjukkan tempat.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              02 · LOKASI ORANG
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              人は place に います
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>山田<rt>やまだ</rt></ruby>さんは<ruby>食堂<rt>しょくどう</rt></ruby>にいます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              います dipakai untuk menyatakan lokasi orang atau hewan.
              Untuk bertanya, gunakan どこにいますか？. Bentuk negatifnya
              adalah いません atau いないです.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              03 · LOKASI BENDA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              ものは place に あります
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              はさみは、そこにあります。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              あります dipakai untuk benda. ここ dekat pembicara, そこ dekat
              pendengar, dan あそこ jauh dari keduanya. ～です dapat menjadi
              jawaban singkat untuk ～にあります.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              04 · MENJELASKAN POSISI
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              N の 上・下・中・横 に あります
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>にあります。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Gunakan の untuk menghubungkan benda acuan dengan posisinya:
              di atas, di bawah, di dalam, atau di samping.
            </p>
          </article>
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Bedakan あります dan います
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">あります</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Untuk benda atau barang.</p>
              <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
                <ruby>机<rt>つくえ</rt></ruby>があります。
              </p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">います</p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Untuk orang atau hewan.</p>
              <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
                <ruby>人<rt>ひと</rt></ruby>がいます。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Kanji lokasi yang perlu dikenali
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { jp: <ruby>上<rt>うえ</rt></ruby>, reading: "ue", meaning: "Atas" },
            { jp: <ruby>下<rt>した</rt></ruby>, reading: "shita", meaning: "Bawah" },
            { jp: <ruby>中<rt>なか</rt></ruby>, reading: "naka", meaning: "Dalam / tengah" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Menemukan ruangan di gedung
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Papan nama di pintu
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Kantor, sekolah, dan fasilitas umum dapat memasang nama ruangan
              di dekat pintu. Perhatikan kata seperti 会議室, 事務室, 食堂, dan
              受付 untuk mengetahui fungsi tempat tersebut.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Bertanya dengan sopan
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Awali pertanyaan kepada staf dengan すみません. Setelah
              memperoleh petunjuk, ucapkan ありがとうございます sebagai
              ungkapan terima kasih.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Ruangan memiliki fungsi berbeda
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Nama ruangan membantu pengunjung memahami tempat yang boleh
              dimasuki dan kegiatannya. Ikuti petunjuk gedung atau tanyakan
              kepada petugas ketika belum yakin.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Perlengkapan bersama
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Barang seperti gunting, lem, dan mesin fotokopi dapat disimpan
              di lokasi bersama. Menanyakan 「どこにありますか？」 adalah cara
              sederhana untuk mencari letaknya.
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
            Cari orang, barang, dan nama ruangan
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Gunakan petunjuk dari dialog dan papan nama. Pilih jawaban terbaik
            untuk kelima situasi berikut.
          </p>
        </div>
        <div className="space-y-3">
          {practiceTasks.map((task, index) => (
            <article
              key={index}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                LATIHAN 0{index + 1}
              </p>
              <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading>
              </h3>
              <select
                value={practiceAnswers[index] ?? ""}
                onChange={(event) =>
                  setPracticeAnswers((current) => ({
                    ...current,
                    [index]: event.target.value,
                  }))
                }
                disabled={practiceSubmitted}
                className="mt-3 w-full rounded-lg border border-white/10 bg-[rgb(var(--fp-card-deep))] px-3 py-3 text-xs text-[rgb(var(--fp-gold-pale))] outline-none focus:border-[rgb(var(--fp-gold-soft)/0.6)] disabled:opacity-70"
              >
                <option value="">Pilih jawaban…</option>
                {task.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                  </option>
                ))}
              </select>
              {practiceSubmitted && (
                <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  <span
                    className={
                      "mr-1 font-bold " +
                      (practiceAnswers[index] === task.answer
                        ? "text-emerald-300"
                        : "text-[rgb(var(--fp-accent))]")
                    }
                  >
                    {practiceAnswers[index] === task.answer ? "Benar." : "Belum tepat."}
                  </span>
                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading>
                </p>
              )}
            </article>
          ))}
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
          Nilai kemampuanmu setelah mencoba tur gedung, mencari seseorang,
          mencari perlengkapan, dan membaca papan nama. ★☆☆ berarti sudah bisa
          tetapi masih perlu latihan, ★★☆ berarti sudah bisa, dan ★★★ berarti
          bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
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
                        saveIrodoriSelfEvaluation("starter-08", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-08")}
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
            Selesaikan kuis, jawab benar seluruh praktik lokasi dan papan nama,
            lalu isi keempat penilaian target komunikasi untuk menandai pelajaran selesai.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Dialog dan latihan disusun orisinal oleh Fude untuk pembelajaran
        komunikasi tingkat pemula. Seluruh nama tokoh dan lokasi merupakan
        contoh fiktif.
      </p>
    </main>
  );

}
