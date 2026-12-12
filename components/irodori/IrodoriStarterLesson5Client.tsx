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
          食
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[#D6AD4F]">
            TOPIK 03 • MAKANAN KESUKAAN
          </p>
          <p className="mt-5 text-sm font-semibold text-[#B9A98B]">
            Pelajaran 5
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[#F1EBDD] md:text-4xl">Saya suka udon.</h1>
          <p className="mt-2 font-mincho text-2xl text-[#D9B66D]">
            うどんが<ruby>好き<rt>す</rt></ruby>
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#B6B0A5]">
            Ungkapkan makanan yang kamu sukai, bertanya tentang makanan Jepang,
            merespons tawaran minuman, membicarakan kebiasaan sarapan, dan
            menulis keterangan sederhana tentang makanan.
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
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C93438]/15 text-[#E46A6D]">
            <Heart size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Makanan yang disukai dan tidak disukai
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Gunakan <span className="font-semibold text-[#E7D2A1]"><ruby>好<rt>す</rt></ruby>きです</span>{" "}
          untuk mengatakan suka, dan{" "}
          <span className="font-semibold text-[#E7D2A1]"><ruby>好<rt>す</rt></ruby>きじゃないです</span>{" "}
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
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/20 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-lg font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Pola sederhana</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">
                <ruby>魚<rt>さかな</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです。
              </p>
              <p className="mt-1 text-xs text-[#A9A398]">Saya suka ikan.</p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-lg text-[#F1EBDD]">
                <ruby>肉<rt>にく</rt></ruby>は<ruby>好<rt>す</rt></ruby>きじゃないです。
              </p>
              <p className="mt-1 text-xs text-[#A9A398]">Saya tidak suka daging.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6AD4F]/15 text-[#D9B66D]">
            <Utensils size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Makanan khas Jepang
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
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
              className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <div className="flex h-14 items-center justify-center rounded-lg bg-black/15 text-3xl">
                {item.icon}
              </div>
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="mt-3 font-mincho text-lg font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 mt-1 text-xs leading-5 text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[#B8860B]/15 bg-[#1B1A18] p-4">
          <p className="font-mincho text-lg text-[#F1EBDD]">
            <ruby>日本<rt>にほん</rt></ruby>の<ruby>食べ物<rt>たべもの</rt></ruby>、<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">
            Makanan Jepang apa yang kamu suka?
          </p>
          <p className="mt-3 font-mincho text-lg text-[#D9B66D]">
            <ruby>納豆<rt>なっとう</rt></ruby>は、ちょっと……。
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">
            Kalau natto, saya kurang cocok…
          </p>
          <p className="mt-3 text-[10px] leading-5 text-[#817A73]">
            「ちょっと…」 sengaja tidak menyelesaikan kalimat. Pendengar biasanya
            memahami bahwa pembicara sedang menolak atau menyatakan kurang suka.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4B8B9B]/15 text-[#8FCAD4]">
            <Coffee size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Menanggapi tawaran minuman
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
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
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div>
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-lg font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] text-[#B8860B]"
                  translationClassName="mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">
              MENERIMA
            </p>
            <p className="mt-2 font-mincho text-xl text-[#F1EBDD]">
              はい、<ruby>お願い<rt>おねが</rt></ruby>。
            </p>
            <p className="mt-1 text-xs text-[#A9A398]">Ya, boleh. Terima kasih.</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">
              MENOLAK DENGAN SOPAN
            </p>
            <p className="mt-2 font-mincho text-xl text-[#F1EBDD]">
              いえ、けっこうです。
            </p>
            <p className="mt-1 text-xs text-[#A9A398]">Tidak, terima kasih.</p>
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p className="font-mincho text-lg text-[#F1EBDD]">
            <ruby>何<rt>なに</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みますか？
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">Mau minum apa?</p>
          <p className="mt-3 font-mincho text-lg text-[#D9B66D]">
            <ruby>水<rt>みず</rt></ruby>、お<ruby>願<rt>ねが</rt></ruby>いします。
          </p>
          <p className="mt-1 text-xs text-[#A9A398]">Air putih, tolong.</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7D9C69]/15 text-[#A8C791]">
            <BookOpen size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Membicarakan kebiasaan sarapan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Gunakan kata kerja bentuk ます untuk menceritakan kebiasaan makan dan
          minum. Kata <span className="font-semibold text-[#E7D2A1]">いつも</span>{" "}
          berarti selalu, <span className="font-semibold text-[#E7D2A1]">よく</span>{" "}
          berarti sering, dan <span className="font-semibold text-[#E7D2A1]">あまり</span>{" "}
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
              className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-2xl">
                {item.icon}
              </span>
              <div className="min-w-0">
                <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-base font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-[10px] text-[#B8860B]"
                  translationClassName="mt-2 text-xs text-[#A9A398]"
                >
                  {item.jp}
                </JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3">
            <p className="text-xs font-bold text-[#E7D2A1]">いつも</p>
            <p className="mt-1 text-xs text-[#A9A398]">Selalu</p>
            <p className="mt-2 font-mincho text-base text-[#F1EBDD]">
              いつも<ruby>食<rt>た</rt></ruby>べます。
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3">
            <p className="text-xs font-bold text-[#E7D2A1]">よく</p>
            <p className="mt-1 text-xs text-[#A9A398]">Sering</p>
            <p className="mt-2 font-mincho text-base text-[#F1EBDD]">
              よく<ruby>飲<rt>の</rt></ruby>みます。
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3">
            <p className="text-xs font-bold text-[#E7D2A1]">あまり ～ ません</p>
            <p className="mt-1 text-xs text-[#A9A398]">Tidak terlalu sering</p>
            <p className="mt-2 font-mincho text-base text-[#F1EBDD]">
              あまり<ruby>食<rt>た</rt></ruby>べません。
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A77FBD]/15 text-[#C7A9DB]">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
              KEGIATAN 05
            </p>
            <h2 className="text-lg font-black text-[#EAE6DD]">
              Menulis unggahan tentang makanan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[#A9A398]">
          Sebuah unggahan sederhana dapat berisi nama makanan dan minuman.
          Perhatikan contoh fiktif berikut, lalu buat keterangan pendek dalam
          bahasa Jepang. Kamu tidak perlu mengunggah foto asli atau menuliskan
          informasi pribadi.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B8860B]/15 text-lg">
                🍙
              </span>
              <div>
                <p className="text-xs font-bold text-[#EAE6DD]">haru_kitchen</p>
                <p className="text-[9px] text-[#817A73]">Contoh unggahan fiktif</p>
              </div>
            </div>
            <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-[#493322] to-[#25201B] text-6xl">
              🍚 🥣 🥬
            </div>
            <div className="p-4">
              <p className="font-mincho text-base leading-8 text-[#F1EBDD]">
                <ruby>今日<rt>きょう</rt></ruby>の<ruby>朝ご飯<rt>あさごはん</rt></ruby> 🌞
                <br />
                <ruby>ご飯<rt>ごはん</rt></ruby>とみそ<ruby>汁<rt>しる</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。
                <br />
                <ruby>お茶<rt>おちゃ</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。
                <br />
                いただきます！
              </p>
              <p className="mt-3 text-[10px] text-[#B8860B]">
                #<ruby>朝ご飯<rt>あさごはん</rt></ruby> #<ruby>和食<rt>わしょく</rt></ruby>
              </p>
            </div>
          </article>
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B8860B]/15 text-lg">
                🐈
              </span>
              <div>
                <p className="text-xs font-bold text-[#EAE6DD]">mika_days</p>
                <p className="text-[9px] text-[#817A73]">Contoh unggahan fiktif</p>
              </div>
            </div>
            <div className="flex min-h-36 items-center justify-center bg-gradient-to-br from-[#4B4630] to-[#25201B] text-6xl">
              🍞 🥚 🍎
            </div>
            <div className="p-4">
              <p className="font-mincho text-base leading-8 text-[#F1EBDD]">
                <ruby>今日<rt>きょう</rt></ruby>の<ruby>朝ご飯<rt>あさごはん</rt></ruby> ✨
                <br />
                パンと<ruby>卵<rt>たまご</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。
                <br />
                <ruby>果物<rt>くだもの</rt></ruby>も<ruby>食<rt>た</rt></ruby>べます。
                <br />
                おいしいです！
              </p>
              <p className="mt-3 text-[10px] text-[#B8860B]">
                #<ruby>朝ご飯<rt>あさごはん</rt></ruby> #フルーツ
              </p>
            </div>
          </article>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#1B1A18] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-[#D9B66D]" />
            <p className="text-xs font-bold text-[#E7D2A1]">
              Praktik menulis
            </p>
          </div>
          <label
            htmlFor="irodori-breakfast-caption"
            className="mt-3 block text-xs leading-6 text-[#A9A398]"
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
            className="mt-2 w-full resize-y rounded-xl border border-white/[0.09] bg-black/20 px-3 py-3 font-mincho text-base leading-7 text-[#F1EBDD] outline-none placeholder:text-[#746F65] focus:border-[#B8860B]/50"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] text-[#817A73]">
              {postCaption.length}/160 karakter
            </p>
            <button
              type="button"
              onClick={() => setPreviewCaption(postCaption.trim())}
              disabled={!postCaption.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C93438] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#B02A2E] disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              <Send size={13} />
              Buat pratinjau
            </button>
          </div>
          {postSubmitted && (
            <div className="mt-4 rounded-xl border border-[#B8860B]/20 bg-black/15 p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-300" />
                <p className="text-[10px] font-bold text-emerald-200">
                  Pratinjau berhasil dibuat
                </p>
              </div>
              <p className="mt-3 whitespace-pre-wrap font-mincho text-base leading-8 text-[#F1EBDD]">
                {previewCaption}
              </p>
              <p className="mt-2 text-[9px] text-[#817A73]">
                Pratinjau ini hanya tersimpan sementara di halaman latihan.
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
            Pola penting Pelajaran 5
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              01 · MENYATAKAN SUKA
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              Nが<ruby>好き<rt>す</rt></ruby>
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              うどんが<ruby>好き<rt>す</rt></ruby>。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Gunakan が setelah kata benda untuk menyebut sesuatu yang disukai.
              Bentuk negatifnya adalah Nは<ruby>好き<rt>す</rt></ruby>.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              02 · MENOLAK DENGAN HALUS
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              Nは、ちょっと…
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              わさびは、ちょっと…。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Cara halus untuk menyatakan kurang suka atau kurang cocok tanpa
              mengatakan penolakan secara langsung.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              03 · MENAWARKAN DAN MEMILIH
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              V-ますか？
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              <ruby>お茶<rt>おちゃ</rt></ruby>、<ruby>飲<rt>の</rt></ruby>みますか？
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Untuk menerima, ucapkan はい、<ruby>お願い<rt>おねが</rt></ruby>. Untuk menolak dengan
              sopan, ucapkan いえ、けっこうです.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              04 · OBJEK KATA KERJA
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              NをV-ます
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              パンを<ruby>食<rt>た</rt></ruby>べます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Partikel を menandai objek dan dibaca “o”. Dalam percakapan,
              partikel ini terkadang dihilangkan pada pertanyaan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              05 · BENTUK NEGATIF
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              V-ません
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              <ruby>朝<ruby>ご飯<rt>ごはん</rt></ruby><rt>あさごはん</rt></ruby>は<ruby>食<rt>た</rt></ruby>べません。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Ubah akhiran ます menjadi ません untuk membuat bentuk negatif
              yang sopan. <ruby>食<rt>た</rt></ruby>べないです memiliki arti serupa dan sering terdengar
              dalam percakapan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[#B8860B]">
              06 · FREKUENSI
            </p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]">
              いつも / よく / あまり
            </p>
            <p className="mt-1 font-mincho text-base text-[#D9B66D]">
              よく<ruby>食<rt>た</rt></ruby>べます。
            </p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              いつも berarti selalu, よく berarti sering. あまり dipakai
              bersama kalimat negatif, misalnya あまり<ruby>食<rt>た</rt></ruby>べません。
            </p>
          </article>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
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
              className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"
            >
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-2xl font-bold text-[#F1EBDD]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[#B8860B]"
                  translationClassName="mt-2 mt-2 text-xs text-[#A9A398]"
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
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">
            Mengenal beberapa hidangan Jepang
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">Udon dan soba</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Udon adalah mi tebal berbahan dasar tepung terigu. Soba dibuat dari tepung biji tanaman
              soba. Keduanya bisa disajikan
              berkuah hangat atau dingin dengan saus celup.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">Sushi dan sashimi</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Sushi biasanya memadukan nasi berbumbu dengan bahan lain.
              Sashimi adalah irisan bahan segar yang disajikan tanpa nasi.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">Tempura</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Sayuran atau bahan laut dibalut adonan tepung lalu digoreng.
              Tempura juga sering dijadikan pelengkap mi atau nasi.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <h3 className="text-xs font-bold text-[#E7D2A1]">いただきます</h3>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]">
              Ungkapan yang biasa diucapkan sebelum mulai makan. Ini merupakan
              cara menghargai makanan dan orang-orang yang menyiapkannya.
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
                        saveIrodoriSelfEvaluation("starter-05", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-05")}
              disabled={!quizSubmitted || !postSubmitted || !canDosRated}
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
        {!quizSubmitted || !postSubmitted || !canDosRated ? (
          <p className="mt-2 text-[10px] leading-5 text-[#817A73]">
            Selesaikan kuis, buat pratinjau tulisan, dan isi kelima penilaian
            target komunikasi untuk menyelesaikan pelajaran.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[#746F65]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula.
      </p>
    </main>
  );

}
