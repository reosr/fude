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
  Home,
  MessageCircle,
  RefreshCw,
  Settings,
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
import type { IrodoriStarterLesson7Data } from "@/components/irodori/data/IrodoriStarterLesson7Data";





export default function IrodoriPemulaLessonSevenClient({ data }: { data: IrodoriStarterLesson7Data }) {
  const {
    houseTourConversation,
    equipmentConversation,
    describeHouseConversation,
    residenceConversation,
    canDos,
    ratingOptions,
    rooms,
    appliances,
    houseAdjectives,
    residences,
    quizQuestions,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [washerPower, setWasherPower] = useState("入");
  const [washerAction, setWasherAction] = useState("スタート");
  const [airMode, setAirMode] = useState("冷房");
  const [heaterMode, setHeaterMode] = useState("暖房");
  const [appliancePracticeSubmitted, setAppliancePracticeSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-07"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-07");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const canDosRated = canDos.every((canDo) => Boolean(ratings[canDo.id]));
  const appliancePracticeCorrect =
    washerPower === "入" &&
    washerAction === "スタート" &&
    airMode === "冷房" &&
    heaterMode === "暖房";

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const resetAppliancePractice = () => {
    setWasherPower("入");
    setWasherAction("スタート");
    setAirMode("冷房");
    setHeaterMode("暖房");
    setAppliancePracticeSubmitted(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/irodori/starter"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1B1A18]/80 px-4 py-2 text-xs font-semibold text-[#C7C1B5] transition-colors hover:border-[#B8860B]/40 hover:text-[#EAE6DD]"
        >
          <ArrowLeft size={15} />
          Daftar Pelajaran
        </Link>
        <span className="rounded-full border border-[#D6AD4F]/25 bg-[#D6AD4F]/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#E7D2A1]">
          PEMULA • A1
        </span>
      </div>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[#79602F]/45 bg-gradient-to-br from-[#302319] via-[#1B1917] to-[#171615] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-6 -top-10 select-none font-mincho text-[190px] leading-none text-[#D6AD4F]/[0.07]">
          家
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[#D6AD4F]">
            TOPIK 04 • RUMAH DAN TEMPAT KERJA
          </p>
          <p className="mt-5 text-sm font-semibold text-[#B9A98B]">
            Pelajaran 7
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[#F1EBDD] md:text-4xl">Ada empat kamar.</h1>
          <p className="mt-2 font-mincho text-2xl text-[#D9B66D]">
            <ruby>部屋<rt>へや</rt></ruby>が<ruby>四<rt>よっ</rt></ruby>つあります
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#B6B0A5]">
            Ikuti tur rumah, periksa fasilitas yang tersedia, jelaskan kondisi
            tempat tinggal, kenali berbagai jenis hunian, dan pahami tombol
            dasar pada mesin cuci serta remote AC.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[#C9C3B8]">
              5 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[#C9C3B8]">
              4 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[#C9C3B8]">
              10 soal latihan
            </span>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.22em] text-[#B8860B]">
            TUJUAN PEMBELAJARAN
          </p>
          <h2 className="mt-1 text-xl font-black text-[#EAE6DD]">
            Setelah pelajaran ini, kamu bisa...
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#B8860B]/15 text-[10px] font-black text-[#D9B66D]">
                0{index + 1}
              </span>
              <p className="text-xs leading-6 text-[#C7C1B5]">{canDo.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6AD4F]/15 text-[#D9B66D]">
            <Home size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Mengikuti tur rumah
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Saat seseorang menunjukkan bagian rumah, kamu akan mendengar ungkapan
          seperti 「ここは<ruby>玄関<rt>げんかん</rt></ruby>です」. Gunakan 「ここは～です」 untuk menyebut
          tempat yang sedang ditunjuk, dan 「～に～があります」 untuk
          menjelaskan apa yang ada di suatu tempat.
        </p>
        <IrodoriConversation
          title="Percakapan A · Tur rumah contoh"
          speakers={[IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.yui]}
          utterances={houseTourConversation}
        />
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
          <div className="border-b border-white/[0.07] bg-[#2B2118] p-4">
            <p className="text-[9px] font-black tracking-[0.2em] text-[#D9B66D]">
              FUDE HOUSE · CONTOH FIKTIF
            </p>
            <h3 className="mt-1 font-mincho text-lg font-bold text-[#F1EBDD]">
              <ruby>家<rt>いえ</rt></ruby>の<ruby>間取り<rt>まどり</rt></ruby> · Denah rumah
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-[#A9A398]">
              Denah sederhana untuk latihan membaca lokasi dan jumlah ruangan.
            </p>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-2">
            <article className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mincho text-lg font-bold text-[#F1EBDD]">
                  <ruby>一階<rt>いっかい</rt></ruby> · Lantai 1
                </p>
                <span className="rounded-full bg-[#B8860B]/15 px-2.5 py-1 text-[9px] font-bold text-[#D9B66D]">
                  4 ruangan utama
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🚪</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>玄関<rt>げんかん</rt></ruby>
                  </p>
                </div>
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🍳</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>台所<rt>だいどころ</rt></ruby>
                  </p>
                </div>
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🛋️</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>居間<rt>いま</rt></ruby>
                  </p>
                </div>
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🛁</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>風呂<rt>ふろ</rt></ruby>
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[10px] leading-5 text-[#817A73]">
                Ada juga toilet dan tangga menuju lantai dua.
              </p>
            </article>
            <article className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mincho text-lg font-bold text-[#F1EBDD]">
                  <ruby>二階<rt>にかい</rt></ruby> · Lantai 2
                </p>
                <span className="rounded-full bg-[#B8860B]/15 px-2.5 py-1 text-[9px] font-bold text-[#D9B66D]">
                  2 kamar
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🛏️</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>部屋<rt>へや</rt></ruby> A
                  </p>
                </div>
                <div className="flex min-h-20 flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-[#302D29] p-2 text-center">
                  <span className="text-2xl">🛏️</span>
                  <p className="mt-1 font-mincho text-sm font-bold text-[#F1EBDD]">
                    <ruby>部屋<rt>へや</rt></ruby> B
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[10px] leading-5 text-[#817A73]">
                <ruby>二階<rt>にかい</rt></ruby>に<ruby>部屋<rt>へや</rt></ruby>が<ruby>二<rt>ふた</rt></ruby>つあります。
              </p>
            </article>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-base font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Pola untuk menjelaskan lokasi</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">
                ここは<ruby>台所<rt>だいどころ</rt></ruby>です。
              </p>
              <p className="mt-1 text-xs text-[#A9A398]">Ini dapur.</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">
                ここに<ruby>階段<rt>かいだん</rt></ruby>があります。
              </p>
              <p className="mt-1 text-xs text-[#A9A398]">Di sini ada tangga.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4B8B9B]/15 text-[#8FCAD4]">
            <ClipboardList size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Mengecek fasilitas dan perlengkapan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Saat akan tinggal di kamar atau asrama, tanyakan benda yang kamu
          butuhkan dengan pola 「Nはありますか？」. Jawab 「あります」 jika ada,
          atau 「ありません／ないです」 jika tidak ada.
        </p>
        <IrodoriConversation
          title="Percakapan B · Mengecek fasilitas kamar"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={equipmentConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {appliances.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-base font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">
              JIKA TERSEDIA
            </p>
            <p className="mt-2 font-mincho text-xl text-[#F1EBDD]">
              はい、あります。
            </p>
            <p className="mt-1 text-xs text-[#A9A398]">Ya, ada.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">
              JIKA TIDAK TERSEDIA
            </p>
            <p className="mt-2 font-mincho text-xl text-[#F1EBDD]">
              ありません。／ないです。
            </p>
            <p className="mt-1 text-xs text-[#A9A398]">Tidak ada.</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7D9C69]/15 text-[#A8C791]">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Menjelaskan kondisi rumah
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Saat ditanya tempat tinggal, jawab dengan kalimat sederhana. Untuk
          menggambarkan rumah, gunakan kata sifat seperti luas, sempit, baru,
          lama, tenang, atau bersih. Kata 「ちょっと」 berarti agak, sedangkan
          「とても」 berarti sangat.
        </p>
        <IrodoriConversation
          title="Percakapan C · Bercerita tentang rumah fiktif"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.yui]}
          utterances={describeHouseConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {houseAdjectives.map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                    contentClassName="font-mincho text-lg font-bold leading-relaxed text-[#F1EBDD]"
                    kanaClassName="mt-2 font-mincho text-base text-[#D6AD4F]"
                    romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                    translationClassName="mt-2 text-xs leading-5 text-[#A9A398]"
                  >
                    {item.jp}
                  </JapaneseVocabularyReading>
                </div>
                <span className="rounded-md border border-white/[0.08] bg-black/15 px-2 py-1 text-[8px] font-bold text-[#A9A398]">
                  {item.type}
                </span>
              </div>
              <p className="mt-2 border-t border-white/[0.06] pt-2 text-[10px] text-[#817A73]">
                Lawan kata: <span className="font-mincho text-sm text-[#D9B66D]">{item.opposite}</span>
              </p>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Kata penguat dan penghubung</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">ちょっと</p>
              <p className="mt-1 text-xs text-[#A9A398]">Agak / sedikit</p>
              <p className="mt-2 font-mincho text-base text-[#D9B66D]">ちょっとせまいです。</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">とても</p>
              <p className="mt-1 text-xs text-[#A9A398]">Sangat</p>
              <p className="mt-2 font-mincho text-base text-[#D9B66D]">とてもきれいです。</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">でも</p>
              <p className="mt-1 text-xs text-[#A9A398]">Tetapi</p>
              <p className="mt-2 font-mincho text-base text-[#D9B66D]"><ruby>古<rt>ふる</rt></ruby>いです。でも、<ruby>広<rt>ひろ</rt></ruby>いです。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A77FBD]/15 text-[#C7A9DB]">
            <Building2 size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Mengenali jenis tempat tinggal
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Ada beberapa kata untuk menjelaskan jenis hunian di Jepang. Perhatikan
          istilah Jepang 「マンション」: dalam konteks tempat tinggal, kata ini
          biasanya berarti kondominium atau apartemen bertingkat, bukan rumah
          mewah seperti arti mansion dalam bahasa Inggris.
        </p>
        <IrodoriConversation
          title="Percakapan D · Membicarakan jenis hunian"
          speakers={[IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.sota]}
          utterances={residenceConversation}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {residences.map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <div className="flex h-16 items-center justify-center rounded-lg bg-black/15 text-3xl">
                {item.icon}
              </div>
              <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="mt-3 font-mincho text-lg font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 mt-1 text-xs leading-5 text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Pertanyaan yang berguna</p>
          <p className="mt-3 font-mincho text-lg text-[#F1EBDD]">
            どんな<ruby>家<rt>いえ</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいますか？
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">Kamu tinggal di tempat seperti apa?</p>
          <p className="mt-3 font-mincho text-lg text-[#D9B66D]">
            <ruby>会社<rt>かいしゃ</rt></ruby>の<ruby>寮<rt>りょう</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます。
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">Saya tinggal di asrama perusahaan.</p>
        </div>
        <p className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-3 text-[10px] leading-5 text-[#817A73]">
          Semua nama tempat dan contoh tempat tinggal di latihan ini bersifat
          fiktif. Kamu tidak perlu menulis alamat atau informasi rumah yang
          sebenarnya.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C93438]/15 text-[#E46A6D]">
            <Settings size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 05
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Membaca tombol mesin cuci dan remote AC
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Label tombol pada peralatan rumah tangga sering memakai kata Jepang
          yang singkat. Pelajari arti dasar berikut agar kamu bisa mengenali
          fungsi tombol ketika melihat panel atau remote.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="border-b border-white/[0.07] bg-[#2B2118] p-4">
              <p className="text-[9px] font-black tracking-[0.2em] text-[#D9B66D]">
                MESIN CUCI
              </p>
              <h3 className="mt-1 font-mincho text-lg font-bold text-[#F1EBDD]">
                <ruby>洗濯機<rt>せんたくき</rt></ruby> · Mesin cuci
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4">
              {[
                { jp: "入", reading: "いり", meaning: "Nyala", detail: "Menyalakan mesin" },
                { jp: "切", reading: "きり", meaning: "Mati", detail: "Mematikan mesin" },
                { jp: "スタート", reading: "sutaato", meaning: "Mulai", detail: "Memulai proses mencuci" },
                { jp: "一時停止", reading: "いちじていし", meaning: "Jeda", detail: "Menghentikan sementara" },
                { jp: "コース", reading: "koosu", meaning: "Mode", detail: "Memilih jenis cucian" },
                { jp: "水量", reading: "すいりょう", meaning: "Jumlah air", detail: "Mengatur air" },
                { jp: "予約", reading: "よやく", meaning: "Pengatur waktu", detail: "Mengatur waktu mulai" },
              ].map((item) => (
                <div
                  key={item.jp}
                  className="rounded-lg border border-white/[0.07] bg-black/15 p-3"
                >
                  <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="text-center font-mincho text-xl font-black text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 mt-1 text-center text-[9px] text-[#B8860B]"
                  translationClassName="mt-2 mt-2 text-center text-xs font-bold text-[#D9B66D]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
                  <p className="mt-1 text-center text-[9px] leading-4 text-[#817A73]">{item.detail}</p>
                </div>
              ))}
            </div>
          </article>
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="border-b border-white/[0.07] bg-[#2B2118] p-4">
              <p className="text-[9px] font-black tracking-[0.2em] text-[#D9B66D]">
                REMOT AC
              </p>
              <h3 className="mt-1 font-mincho text-lg font-bold text-[#F1EBDD]">
                エアコン · remot AC
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4">
              {[
                { jp: "冷房", reading: "れいぼう", meaning: "Pendingin", icon: "❄️" },
                { jp: "暖房", reading: "だんぼう", meaning: "Pemanas", icon: "🔥" },
                { jp: "除湿", reading: "じょしつ", meaning: "Pengurang lembap", icon: "💧" },
                { jp: "自動", reading: "じどう", meaning: "Otomatis", icon: "🔄" },
                { jp: "温度", reading: "おんど", meaning: "Suhu", icon: "🌡️" },
                { jp: "停止", reading: "ていし", meaning: "Berhenti", icon: "⏹️" },
              ].map((item) => (
                <div
                  key={item.jp}
                  className="rounded-lg border border-white/[0.07] bg-black/15 p-3 text-center"
                >
                  <span className="text-xl">{item.icon}</span>
                  <JapaneseVocabularyReading
                    reading={item.reading}
                    meaning={item.meaning}
                    contentClassName="mt-1 font-mincho text-xl font-black leading-relaxed text-[#F1EBDD]"
                    kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                    romajiClassName="mt-1 text-sm italic text-[#B8860B]"
                    translationClassName="mt-2 text-xs font-bold text-[#D9B66D]"
                  >
                    {item.jp}
                  </JapaneseVocabularyReading>
                </div>
              ))}
            </div>
          </article>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1A18] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Settings size={15} className="text-[#D9B66D]" />
            <p className="text-xs font-bold text-[#E7D2A1]">
              Praktik interaktif · Pilih tombol yang tepat
            </p>
          </div>
          <p className="mt-2 text-xs leading-6 text-[#A9A398]">
            Pilih tombol untuk empat situasi. Ini simulasi membaca label, bukan
            mengoperasikan peralatan sungguhan.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <span className="block text-xs font-bold text-[#EAE6DD]">
                1. Ingin menyalakan mesin cuci
              </span>
              <select
                value={washerPower}
                onChange={(event) => {
                  setWasherPower(event.target.value);
                  setAppliancePracticeSubmitted(false);
                }}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#24221F] px-3 py-2.5 text-sm text-[#F1EBDD] outline-none focus:border-[#B8860B]/50"
              >
                <option value="入">入 · Nyala</option>
                <option value="切">切 · Mati</option>
                <option value="予約">予約 · Atur waktu</option>
              </select>
            </label>
            <label className="block rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <span className="block text-xs font-bold text-[#EAE6DD]">
                2. Mulai proses mencuci
              </span>
              <select
                value={washerAction}
                onChange={(event) => {
                  setWasherAction(event.target.value);
                  setAppliancePracticeSubmitted(false);
                }}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#24221F] px-3 py-2.5 text-sm text-[#F1EBDD] outline-none focus:border-[#B8860B]/50"
              >
                <option value="スタート">スタート · Mulai</option>
                <option value="コース">コース · Mode</option>
                <option value="水量">水量 · Jumlah air</option>
              </select>
            </label>
            <label className="block rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <span className="block text-xs font-bold text-[#EAE6DD]">
                3. Ruangan terasa panas, ingin didinginkan
              </span>
              <select
                value={airMode}
                onChange={(event) => {
                  setAirMode(event.target.value);
                  setAppliancePracticeSubmitted(false);
                }}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#24221F] px-3 py-2.5 text-sm text-[#F1EBDD] outline-none focus:border-[#B8860B]/50"
              >
                <option value="冷房">冷房 · Pendingin</option>
                <option value="暖房">暖房 · Pemanas</option>
                <option value="除湿">除湿 · Pengurang lembap</option>
              </select>
            </label>
            <label className="block rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <span className="block text-xs font-bold text-[#EAE6DD]">
                4. Cuaca dingin, ingin menghangatkan ruangan
              </span>
              <select
                value={heaterMode}
                onChange={(event) => {
                  setHeaterMode(event.target.value);
                  setAppliancePracticeSubmitted(false);
                }}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#24221F] px-3 py-2.5 text-sm text-[#F1EBDD] outline-none focus:border-[#B8860B]/50"
              >
                <option value="暖房">暖房 · Pemanas</option>
                <option value="冷房">冷房 · Pendingin</option>
                <option value="停止">停止 · Berhenti</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAppliancePracticeSubmitted(true)}
              className="rounded-lg bg-[#C93438] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B02A2E]"
            >
              Periksa pilihan
            </button>
            <button
              type="button"
              onClick={resetAppliancePractice}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] px-4 py-2.5 text-xs font-bold text-[#C7C1B5] hover:border-[#B8860B]/40"
            >
              <RefreshCw size={13} />
              Atur ulang
            </button>
          </div>
          {appliancePracticeSubmitted && (
            <div
              role="status"
              className={
                "mt-4 rounded-xl border p-3 " +
                (appliancePracticeCorrect
                  ? "border-emerald-500/25 bg-emerald-500/10"
                  : "border-[#D6AD4F]/20 bg-[#B8860B]/10")
              }
            >
              <p className={"text-xs font-bold " + (appliancePracticeCorrect ? "text-emerald-200" : "text-[#E7D2A1]")}>
                {appliancePracticeCorrect ? "Semua pilihan tepat!" : "Masih ada pilihan yang perlu diperiksa."}
              </p>
              <p className="mt-1 text-[10px] leading-5 text-[#A9A398]">
                {appliancePracticeCorrect
                  ? "Kamu sudah mengenali tombol untuk menyalakan mesin, memulai proses, serta mengatur pendingin dan pemanas."
                  : <>Ingat: <ruby>入<rt>いり</rt></ruby> = nyala, スタート = mulai, <ruby>冷房<rt>れいぼう</rt></ruby> = pendingin, dan <ruby>暖房<rt>だんぼう</rt></ruby> = pemanas. Ubah pilihan lalu periksa lagi.</>}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            CATATAN TATA BAHASA
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
            Pola penting Pelajaran 7
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              01 · MENJELASKAN TEMPAT
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              ここは【tempat】です
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              ここは<ruby>玄関<rt>げんかん</rt></ruby>です。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Gunakan untuk menyebut tempat yang sedang ditunjuk atau dijelaskan.
              ここ berarti “di sini”.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              02 · MENYATAKAN KEBERADAAN
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              【tempat】に Nがあります
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              <ruby>台所<rt>だいどころ</rt></ruby>に<ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>があります。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              に menunjukkan lokasi keberadaan benda. が menandai benda yang ada.
              Untuk jumlah, letakkan jumlah sebelum あります.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              03 · MENYATAKAN TIDAK ADA
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              Nはありません／ないです
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              ベッドはありません。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Kedua bentuk ini berarti tidak ada. ありません adalah bentuk
              negatif sopan dari あります.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              04 · KATA SIFAT POSITIF
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              ナA-です ／ イA-いです
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              <ruby>家<rt>いえ</rt></ruby>は<ruby>静<rt>しず</rt></ruby>かです。／ちょっとせまいです。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              kata sifat -na menggunakan bentuk dasar tanpa な sebelum です.
              kata sifat -i mempertahankan akhiran い sebelum です.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4 sm:col-span-2">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              05 · KATA SIFAT NEGATIF
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              ナA-じゃないです ／ イA-くないです
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-black/15 p-3">
                <p className="font-mincho text-base text-[#D9B66D]">
                  <ruby>静<rt>しず</rt></ruby>かじゃないです。
                </p>
                <p className="mt-1 text-xs text-[#A9A398]">
                  Tidak tenang. kata sifat -na: ganti です menjadi じゃないです.
                </p>
              </div>
              <div className="rounded-lg bg-black/15 p-3">
                <p className="font-mincho text-base text-[#D9B66D]">
                  <ruby>広<rt>ひろ</rt></ruby>くないです。
                </p>
                <p className="mt-1 text-xs text-[#A9A398]">
                  Tidak luas. kata sifat -i: ubah い menjadi くないです.
                </p>
              </div>
            </div>
          </article>
        </div>
        <div className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Catatan khusus</p>
          <p className="mt-2 text-xs leading-6 text-[#A9A398]">
            「きれい」 adalah na-adjective, meskipun berakhir dengan bunyi い.
            Jadi bentuknya 「きれいです」 dan 「きれいじゃないです」, bukan
            「きれくないです」.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
            Empat kata kanji dari pelajaran ini
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { jp: <ruby>家<rt>いえ</rt></ruby>, reading: "ie", meaning: "Rumah" },
            { jp: <><ruby>新<rt>あたら</rt></ruby>しい</>, reading: "atarashii", meaning: "Baru" },
            { jp: <><ruby>広<rt>ひろ</rt></ruby>い</>, reading: "hiroi", meaning: "Luas" },
            { jp: <><ruby>古<rt>ふる</rt></ruby>い</>, reading: "furui", meaning: "Lama / tua" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"
            >
              <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-2xl font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
            Mengenal rumah dan tempat tinggal di Jepang
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]"><ruby>玄関<rt>げんかん</rt></ruby> · Genkan</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Area pintu masuk biasanya memiliki perbedaan tinggi antara bagian
              luar dan bagian dalam rumah. Sepatu dilepas di area ini sebelum
              masuk ke dalam rumah.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]"><ruby>和室<rt>わしつ</rt></ruby> · Washitsu</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Ruang bergaya tradisional Jepang biasanya memakai tatami.
              Sebagian ruangan memiliki pintu geser dan lemari penyimpanan
              untuk futon.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">Futon</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Futon dapat dibentangkan di lantai untuk tidur dan disimpan
              kembali setelah digunakan. Menjemur atau mengeringkannya secara
              berkala membantu menjaga alas tidur tetap nyaman.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">Jenis hunian</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Istilah seperti アパート、マンション、<ruby>寮<rt>りょう</rt></ruby>、シェアハウス、
              dan <ruby>一戸建て<rt>いっこだて</rt></ruby> menunjukkan jenis tempat tinggal yang berbeda.
              Penggunaan istilah dapat bergantung pada ukuran dan bentuk
              bangunan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4 sm:col-span-2">
            <h3 className="text-xs font-bold text-[#E7D2A1]">
              Susunan alamat Jepang
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Alamat Jepang umumnya ditulis dari wilayah yang lebih besar ke
              bagian yang lebih kecil, seperti prefektur, kota atau distrik,
              area, lalu nomor blok dan bangunan. Pada materi ini kita cukup
              mengenali urutannya; tidak perlu menuliskan alamat sebenarnya.
            </p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            LATIHAN SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
            Periksa pemahamanmu
          </h2>
          <p className="mt-1 text-xs leading-6 text-[#A9A398]">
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
                className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"
              >
                <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">
                  SOAL {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[#EAE6DD]">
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
                                ? "border-[#B8860B]/60 bg-[#B8860B]/10 text-[#F1EBDD]"
                                : "border-white/[0.07] bg-black/15 text-[#A9A398] hover:border-white/20")
                        }
                      >
                        <span className="mr-2 inline-block w-4 text-center">
                          {quizSubmitted && correct ? "✓" : selected ? "●" : "○"}
                        </span>
                        <span className="font-mincho text-sm [&_rt]:text-[0.65em] [&_rt]:text-[#D6AD4F]">
                          <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[#A9A398]">
                    <span
                      className={
                        "mr-1 font-bold " +
                        (isCorrect ? "text-emerald-300" : "text-[#E7A1A1]")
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

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[#A9A398]">
            {quizSubmitted
              ? "Hasil latihan: " + score + " dari " + quizQuestions.length + " benar."
              : answeredCount + " dari " + quizQuestions.length + " pertanyaan dijawab."}
          </p>
          {quizSubmitted ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-2 rounded-lg border border-[#B8860B]/35 px-4 py-2 text-xs font-bold text-[#E7D2A1] hover:bg-[#B8860B]/10"
            >
              <RefreshCw size={13} />
              Ulangi latihan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={answeredCount !== quizQuestions.length}
              className="rounded-lg bg-[#C93438] px-4 py-2 text-xs font-bold text-white hover:bg-[#B02A2E] disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#B8860B]/25 bg-gradient-to-br from-[#2B2118] to-[#191817] p-5 md:p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-[#D9B66D]" />
          <p className="text-[9px] font-black tracking-[0.2em] text-[#D9B66D]">
            CEK TARGET KOMUNIKASI
          </p>
        </div>
        <h2 className="mt-2 text-lg font-black text-[#F1EBDD]">
          Coba nilai kemampuanmu
        </h2>
        <p className="mt-2 text-xs leading-6 text-[#B6B0A5]">
          Nilai kemampuanmu setelah mencoba tur rumah, dialog fasilitas,
          percakapan tempat tinggal, dan latihan tombol alat rumah tangga.
          ★☆☆ berarti sudah bisa tetapi masih perlu latihan, ★★☆ berarti
          sudah bisa, dan ★★★ berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
        </p>
        <div className="mt-4 space-y-3">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="rounded-xl border border-white/[0.07] bg-black/15 p-3"
            >
              <p className="text-xs font-semibold leading-5 text-[#EAE6DD]">
                <span className="mr-2 text-[#D9B66D]">0{index + 1}</span>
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
                        saveIrodoriSelfEvaluation("starter-07", nextRatings);
                      }}
                      className={
                        "rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " +
                        (selected
                          ? "border-[#D6AD4F]/60 bg-[#B8860B]/15 text-[#F0D99F]"
                          : "border-white/[0.08] bg-[#24221F] text-[#A3A099] hover:border-white/20 hover:text-[#EAE6DD]")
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
              onClick={() => completeIrodoriLesson("starter-07")}
              disabled={!quizSubmitted || !appliancePracticeSubmitted || !appliancePracticeCorrect || !canDosRated}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C93438] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#B02A2E] disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              <CheckCircle2 size={15} />
              Tandai pelajaran selesai
            </button>
          )}

          <Link
            href="/irodori/starter"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[#C7C1B5] transition-colors hover:border-[#B8860B]/40 hover:text-[#EAE6DD]"
          >
            Daftar pelajaran
            <ArrowLeft size={15} className="rotate-180" />
          </Link>
        </div>
        {!quizSubmitted || !appliancePracticeSubmitted || !appliancePracticeCorrect || !canDosRated ? (
          <p className="mt-2 text-[10px] leading-5 text-[#817A73]">
            Selesaikan kuis, jawab benar praktik tombol peralatan, dan isi
            kelima penilaian target komunikasi untuk menyelesaikan pelajaran.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[#746F65]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula. Contoh tempat tinggal dalam materi ini
        bersifat fiktif.
      </p>
    </main>
  );

}
