"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Coffee,
  Heart,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  Utensils,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson5Data } from "@/components/irodori/data/IrodoriStarterLesson5Data";
import InFeedAd from "@/components/InFeedAd";





export default function IrodoriPemulaLessonFiveClient({ data }: { data: IrodoriStarterLesson5Data }) {
  const {
    favoriteFoodConversation,
    japaneseFoodConversation,
    drinkConversation,
    breakfastConversation,
    canDos,
    ratingOptions,
    quizQuestions,
    favoriteFoods,
    japaneseFoods,
    drinks,
    breakfastFoods,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [postCaption, setPostCaption] = useState("");
  const [previewCaption, setPreviewCaption] = useState("");
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-05"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-05");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const canDosRated = canDos.every((canDo) => Boolean(ratings[canDo.id]));
  const postSubmitted = previewCaption.trim().length > 0;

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
          食
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 03 • MAKANAN KESUKAAN
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 5
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya suka udon.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            うどんが<ruby>好き<rt>す</rt></ruby>
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Ungkapkan makanan yang kamu sukai, bertanya tentang makanan Jepang,
            merespons tawaran minuman, membicarakan kebiasaan sarapan, dan
            menulis keterangan sederhana tentang makanan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              5 target komunikasi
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
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-accent))]">
            <Heart size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Makanan yang disukai dan tidak disukai
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Gunakan <span className="font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>好<rt>す</rt></ruby>きです</span>{" "}
          untuk mengatakan suka, dan{" "}
          <span className="font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>好<rt>す</rt></ruby>きじゃないです</span>{" "}
          untuk mengatakan tidak suka. Saat menanggapi pertanyaan, jawaban
          singkat seperti はい、<ruby>好き<rt>す</rt></ruby> juga terdengar alami.
        </p>
        <IrodoriConversation
          title="Percakapan A · Obrolan saat makan siang"
          speakers={[IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.yui]}
          utterances={favoriteFoodConversation}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          {favoriteFoods.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/20 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Pola sederhana</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
                <ruby>魚<rt>さかな</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです。
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya suka ikan.</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
                <ruby>肉<rt>にく</rt></ruby>は<ruby>好<rt>す</rt></ruby>きじゃないです。
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya tidak suka daging.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-bright))]">
            <Utensils size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Makanan khas Jepang
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Untuk menanyakan makanan Jepang yang disukai, gunakan
          「<ruby>日本<rt>にほん</rt></ruby>の<ruby>食べ物<rt>たべもの</rt></ruby>、<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？」. Bila ada makanan yang kurang
          cocok, 「Nは、ちょっと…」 menjadi cara yang lebih halus daripada
          mengatakan tidak suka secara langsung.
        </p>
        <IrodoriConversation
          title="Percakapan B · Membicarakan makanan Jepang"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji]}
          utterances={japaneseFoodConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {japaneseFoods.map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <div className="flex h-14 items-center justify-center rounded-lg bg-black/15 text-3xl">
                {item.icon}
              </div>
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="mt-3 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-1 text-xs leading-5 text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
            <ruby>日本<rt>にほん</rt></ruby>の<ruby>食べ物<rt>たべもの</rt></ruby>、<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
            Makanan Jepang apa yang kamu suka?
          </p>
          <p className="mt-3 font-mincho text-lg text-[rgb(var(--fp-gold-bright))]">
            <ruby>納豆<rt>なっとう</rt></ruby>は、ちょっと……。
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
            Kalau natto, saya kurang cocok…
          </p>
          <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            「ちょっと…」 sengaja tidak menyelesaikan kalimat. Pendengar biasanya
            memahami bahwa pembicara sedang menolak atau menyatakan kurang suka.
          </p>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <Coffee size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanggapi tawaran minuman
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat seseorang menawarkan minuman, kamu dapat menerima dengan
          「はい、<ruby>お願い<rt>おねが</rt></ruby>」 atau menolak dengan sopan menggunakan
          「いえ、けっこうです」. Untuk memilih minuman, sebutkan namanya lalu
          tambahkan <ruby>お願い<rt>おねが</rt></ruby>.
        </p>
        <IrodoriConversation
          title="Percakapan C · Ditawari teh"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={drinkConversation}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          {drinks.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div>
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              MENERIMA
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              はい、<ruby>お願い<rt>おねが</rt></ruby>。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Ya, boleh. Terima kasih.</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              MENOLAK DENGAN SOPAN
            </p>
            <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
              いえ、けっこうです。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Tidak, terima kasih.</p>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
            <ruby>何<rt>なに</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みますか？
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Mau minum apa?</p>
          <p className="mt-3 font-mincho text-lg text-[rgb(var(--fp-gold-bright))]">
            <ruby>水<rt>みず</rt></ruby>、お<ruby>願<rt>ねが</rt></ruby>いします。
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Air putih, tolong.</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success)/0.15)] text-[rgb(var(--fp-success))]">
            <BookOpen size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membicarakan kebiasaan sarapan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Gunakan kata kerja bentuk ます untuk menceritakan kebiasaan makan dan
          minum. Kata <span className="font-semibold text-[rgb(var(--fp-gold-bright))]">いつも</span>{" "}
          berarti selalu, <span className="font-semibold text-[rgb(var(--fp-gold-bright))]">よく</span>{" "}
          berarti sering, dan <span className="font-semibold text-[rgb(var(--fp-gold-bright))]">あまり</span>{" "}
          dipakai bersama kalimat negatif untuk menyatakan tidak terlalu sering.
        </p>
        <IrodoriConversation
          title="Percakapan D · Obrolan tentang sarapan"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji]}
          utterances={breakfastConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {breakfastFoods.map((item) => (
            <article
              key={item.reading}
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-base font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">いつも</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Selalu</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              いつも<ruby>食<rt>た</rt></ruby>べます。
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">よく</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Sering</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              よく<ruby>飲<rt>の</rt></ruby>みます。
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">あまり ～ ません</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Tidak terlalu sering</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              あまり<ruby>食<rt>た</rt></ruby>べません。
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-bright)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 05
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menulis unggahan tentang makanan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Sebuah unggahan sederhana dapat berisi nama makanan dan minuman.
          Perhatikan contoh fiktif berikut, lalu buat keterangan pendek dalam
          bahasa Jepang. Kamu tidak perlu mengunggah foto asli atau menuliskan
          informasi pribadi.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgb(var(--fp-gold)/0.15)] text-lg">
                🍙
              </span>
              <div>
                <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">haru_kitchen</p>
                <p className="text-[9px] text-[rgb(var(--fp-muted))]">Contoh unggahan fiktif</p>
              </div>
            </div>
            <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-card))] to-[rgb(var(--fp-card-deep))] text-6xl">
              🍚 🥣 🥬
            </div>
            <div className="p-4">
              <p className="font-mincho text-base leading-8 text-[rgb(var(--fp-gold-pale))]">
                <ruby>今日<rt>きょう</rt></ruby>の<ruby>朝ご飯<rt>あさごはん</rt></ruby> 🌞
                <br />
                <ruby>ご飯<rt>ごはん</rt></ruby>とみそ<ruby>汁<rt>しる</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。
                <br />
                <ruby>お茶<rt>おちゃ</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。
                <br />
                いただきます！
              </p>
              <p className="mt-3 text-[10px] text-[rgb(var(--fp-gold))]">
                #<ruby>朝ご飯<rt>あさごはん</rt></ruby> #<ruby>和食<rt>わしょく</rt></ruby>
              </p>
            </div>
          </article>
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgb(var(--fp-gold)/0.15)] text-lg">
                🐈
              </span>
              <div>
                <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">mika_days</p>
                <p className="text-[9px] text-[rgb(var(--fp-muted))]">Contoh unggahan fiktif</p>
              </div>
            </div>
            <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-card-raised))] to-[rgb(var(--fp-card-deep))] text-6xl">
              🍞 🥚 🍎
            </div>
            <div className="p-4">
              <p className="font-mincho text-base leading-8 text-[rgb(var(--fp-gold-pale))]">
                <ruby>今日<rt>きょう</rt></ruby>の<ruby>朝ご飯<rt>あさごはん</rt></ruby> ✨
                <br />
                パンと<ruby>卵<rt>たまご</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。
                <br />
                <ruby>果物<rt>くだもの</rt></ruby>も<ruby>食<rt>た</rt></ruby>べます。
                <br />
                おいしいです！
              </p>
              <p className="mt-3 text-[10px] text-[rgb(var(--fp-gold))]">
                #<ruby>朝ご飯<rt>あさごはん</rt></ruby> #フルーツ
              </p>
            </div>
          </article>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-[rgb(var(--fp-gold-bright))]" />
            <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Praktik menulis
            </p>
          </div>
          <label
            htmlFor="irodori-breakfast-caption"
            className="mt-3 block text-xs leading-6 text-[rgb(var(--fp-muted))]"
          >
            Tulis 1–3 kalimat pendek tentang sarapan. Kamu boleh memakai contoh
            fiktif, misalnya makanan yang ingin kamu ceritakan.
          </label>
          <textarea
            id="irodori-breakfast-caption"
            value={postCaption}
            onChange={(event) => {
              setPostCaption(event.target.value);
              setPreviewCaption("");
            }}
            rows={3}
            maxLength={160}
            placeholder="Contoh: ぱんとたまごをたべます。みずをのみます。"
            className="mt-2 w-full resize-y rounded-xl border border-white/[0.09] bg-black/20 px-3 py-3 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))] outline-none placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)]"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] text-[rgb(var(--fp-muted))]">
              {postCaption.length}/160 karakter
            </p>
            <button
              type="button"
              onClick={() => setPreviewCaption(postCaption.trim())}
              disabled={!postCaption.trim()}
              className="fude-btn inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold"
            >
              <Send size={13} />
              Buat pratinjau
            </button>
          </div>
          {postSubmitted && (
            <div className="mt-4 rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-black/15 p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-300" />
                <p className="text-[10px] font-bold text-emerald-200">
                  Pratinjau berhasil dibuat
                </p>
              </div>
              <p className="mt-3 whitespace-pre-wrap font-mincho text-base leading-8 text-[rgb(var(--fp-gold-pale))]">
                {previewCaption}
              </p>
              <p className="mt-2 text-[9px] text-[rgb(var(--fp-muted))]">
                Pratinjau ini hanya tersimpan sementara di halaman latihan.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            CATATAN TATA BAHASA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pola penting Pelajaran 5
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              01 · MENYATAKAN SUKA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              Nが<ruby>好き<rt>す</rt></ruby>
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              うどんが<ruby>好き<rt>す</rt></ruby>。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Gunakan が setelah kata benda untuk menyebut sesuatu yang disukai.
              Bentuk negatifnya adalah Nは<ruby>好き<rt>す</rt></ruby>.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              02 · MENOLAK DENGAN HALUS
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              Nは、ちょっと…
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              わさびは、ちょっと…。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Cara halus untuk menyatakan kurang suka atau kurang cocok tanpa
              mengatakan penolakan secara langsung.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              03 · MENAWARKAN DAN MEMILIH
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              V-ますか？
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>お茶<rt>おちゃ</rt></ruby>、<ruby>飲<rt>の</rt></ruby>みますか？
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Untuk menerima, ucapkan はい、<ruby>お願い<rt>おねが</rt></ruby>. Untuk menolak dengan
              sopan, ucapkan いえ、けっこうです.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              04 · OBJEK KATA KERJA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              NをV-ます
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              パンを<ruby>食<rt>た</rt></ruby>べます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Partikel を menandai objek dan dibaca “o”. Dalam percakapan,
              partikel ini terkadang dihilangkan pada pertanyaan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              05 · BENTUK NEGATIF
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              V-ません
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>朝<ruby>ご飯<rt>ごはん</rt></ruby><rt>あさごはん</rt></ruby>は<ruby>食<rt>た</rt></ruby>べません。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Ubah akhiran ます menjadi ません untuk membuat bentuk negatif
              yang sopan. <ruby>食<rt>た</rt></ruby>べないです memiliki arti serupa dan sering terdengar
              dalam percakapan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              06 · FREKUENSI
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              いつも / よく / あまり
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              よく<ruby>食<rt>た</rt></ruby>べます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              いつも berarti selalu, よく berarti sering. あまり dipakai
              bersama kalimat negatif, misalnya あまり<ruby>食<rt>た</rt></ruby>べません。
            </p>
          </article>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Tiga kata kanji dari pelajaran ini
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { jp: <ruby>水<rt>みず</rt></ruby>, reading: "mizu", meaning: "Air" },
            { jp: <><ruby>食<rt>た</rt></ruby>べます</>, reading: "tabemasu", meaning: "Makan" },
            { jp: <><ruby>飲<rt>の</rt></ruby>みます</>, reading: "nomimasu", meaning: "Minum" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
              <IrodoriVocabularyAudioButton word={item.jp} reading={item.reading} />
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
            Mengenal beberapa hidangan Jepang
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Udon dan soba</h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Udon adalah mi tebal berbahan dasar tepung terigu. Soba dibuat dari tepung biji tanaman
              soba. Keduanya bisa disajikan
              berkuah hangat atau dingin dengan saus celup.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Sushi dan sashimi</h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sushi biasanya memadukan nasi berbumbu dengan bahan lain.
              Sashimi adalah irisan bahan segar yang disajikan tanpa nasi.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Tempura</h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sayuran atau bahan laut dibalut adonan tepung lalu digoreng.
              Tempura juga sering dijadikan pelengkap mi atau nasi.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">いただきます</h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Ungkapan yang biasa diucapkan sebelum mulai makan. Ini merupakan
              cara menghargai makanan dan orang-orang yang menyiapkannya.
            </p>
          </article>
        </div>
      </section>

      <InFeedAd slot={2} />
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
          Nilai kemampuanmu setelah mencoba dialog, kosakata, dan latihan.
          ★☆☆ berarti sudah bisa tetapi masih perlu latihan, ★★☆ berarti
          sudah bisa, dan ★★★ berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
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
                        saveIrodoriSelfEvaluation("starter-05", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-05")}
              disabled={!quizSubmitted || !postSubmitted || !canDosRated}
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
        {!quizSubmitted || !postSubmitted || !canDosRated ? (
          <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Selesaikan kuis, buat pratinjau tulisan, dan isi kelima penilaian
            target komunikasi untuk menyelesaikan pelajaran.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula.
      </p>
    </main>
  );

}
