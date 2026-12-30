"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Compass,
  RefreshCw,
  Send,
  TrainFront} from "lucide-react";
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
import type { IrodoriStarterLesson18Data } from "@/components/irodori/data/IrodoriStarterLesson18Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonEighteenClient({ data }: { data: IrodoriStarterLesson18Data }) {
  const {
    speakers,
    holidayPlanConversation,
    japanWishConversation,
    tripConversation,
    socialPostConversation,
    invitationConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    holidayWords,
    wishWords,
    connectors,
    kanjiWords,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [planChoice, setPlanChoice] = useState("");
  const [planSubmitted, setPlanSubmitted] = useState(false);
  const [wishChoice, setWishChoice] = useState("");
  const [wishSubmitted, setWishSubmitted] = useState(false);
  const [sequenceChoice, setSequenceChoice] = useState("");
  const [sequenceSubmitted, setSequenceSubmitted] = useState(false);
  const [postChoice, setPostChoice] = useState("");
  const [postSubmitted, setPostSubmitted] = useState(false);
  const [invitationChoice, setInvitationChoice] = useState("");
  const [invitationSubmitted, setInvitationSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-18");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const planIsCorrect = planSubmitted && planChoice === "relax";
  const wishIsCorrect = wishSubmitted && wishChoice === "hot-spring";
  const sequenceIsCorrect = sequenceSubmitted && sequenceChoice === "sorekara";
  const postIsCorrect = postSubmitted && postChoice === "post-complete";
  const invitationIsCorrect = invitationSubmitted && invitationChoice === "invite";
  const activitiesComplete = planIsCorrect && wishIsCorrect && sequenceIsCorrect && postIsCorrect && invitationIsCorrect;
  const canDosRated = canDos.every((item) => ratings[item.id] !== undefined);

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
      <Link
        href="/irodori/starter"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
      >
        <ArrowLeft size={15} /> Kembali ke Pemula
      </Link>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">休</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 18</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya ingin berendam di onsen.</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>温泉<rt>おんせん</rt></ruby>に<ruby>入<rt>はい</rt></ruby>りたいです</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar menceritakan rencana hari libur, menyampaikan hal yang ingin dilakukan di Jepang, menulis unggahan sederhana, serta berbagi urutan kegiatan dan kesan perjalanan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><CalendarDays size={14} className="text-[rgb(var(--fp-gold-soft))]" />Rencana liburan</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Compass size={14} className="text-[rgb(var(--fp-gold-soft))]" />Keinginan</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><TrainFront size={14} className="text-[rgb(var(--fp-gold-soft))]" />Perjalanan</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Send size={14} className="text-[rgb(var(--fp-gold-soft))]" />Unggahan singkat</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><CalendarDays size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
        <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Tiga target pertama mengikuti target komunikasi utama pelajaran. Dua target terakhir adalah latihan penguatan Fude dari dialog perjalanan.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">{index < 3 ? "TARGET RESMI" : "LATIHAN PENGUATAN"} · 0{index + 1}</p>
              <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-text))]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 01</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Rencana hari libur</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Ungkapan untuk bertanya tentang rencana dan menceritakan kegiatan yang ingin dilakukan.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {holidayWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan rencana dan cerita perjalanan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog orisinal Fude. Perhatikan perbedaan keinginan, rencana, kegiatan lampau, dan kesan.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Bertanya tentang rencana liburan" speakers={[speakers.yui, speakers.kenji]} utterances={holidayPlanConversation} />
          <IrodoriConversation title="Menyampaikan keinginan di Jepang" speakers={[speakers.sota, speakers.akiko]} utterances={japanWishConversation} />
          <IrodoriConversation title="Menceritakan perjalanan" speakers={[speakers.yui, speakers.sota]} utterances={tripConversation} />
          <IrodoriConversation title="Bercerita melalui unggahan foto" speakers={[speakers.akiko, speakers.yui]} utterances={socialPostConversation} />
          <IrodoriConversation title="Mengajak teman pergi bersama" speakers={[speakers.kenji, speakers.yui]} utterances={invitationConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 02</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tempat dan kegiatan yang diinginkan</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {wishWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menyampaikan keinginan dan merangkai cerita</h2></div>
        {[
          {
            title: "01 · Kata kerja bentuk ～たいです",
            pattern: "V-ます → buang ます + たいです",
            example: <><ruby>温泉<rt>おんせん</rt></ruby>に<ruby>入<rt>はい</rt></ruby>りたいです。／ <ruby>雪<rt>ゆき</rt></ruby>が<ruby>見<rt>み</rt></ruby>たいです。</>,
            romaji: "Onsen ni hairitai desu. / Yuki ga mitai desu.",
            note: <>Pola ～たいです digunakan untuk menyatakan keinginan sendiri. Ambil bentuk masu, lepaskan ます, lalu tambahkan たいです: <ruby>行<rt>い</rt></ruby>きます → <ruby>行<rt>い</rt></ruby>きたいです; <ruby>食<rt>た</rt></ruby>べます → <ruby>食<rt>た</rt></ruby>べたいです. Partikel を yang menandai objek sering berubah menjadi が pada pola ini, misalnya お<ruby>菓子<rt>かし</rt></ruby>が<ruby>食<rt>た</rt></ruby>べたいです.</>,
          },
          {
            title: "02 · どこか untuk tempat yang belum ditentukan",
            pattern: "どこか + V-ます / V-たいです",
            example: <>どこか<ruby>旅行<rt>りょこう</rt></ruby>したいです。／ <ruby>休<rt>やす</rt></ruby>みの日、どこか<ruby>行<rt>い</rt></ruby>きませんか？</>,
            romaji: "Dokoka ryokou shitai desu. / Yasumi no hi, dokoka ikimasen ka?",
            note: <>どこか berarti suatu tempat yang belum ditentukan. Bedakan dengan どこ (di mana) dan どこにも yang biasanya dipakai bersama bentuk negatif, misalnya どこにも<ruby>行<rt>い</rt></ruby>きません.</>,
          },
          {
            title: "03 · Partikel へ dan に untuk arah / tujuan",
            pattern: "Place + へ / に + 行きます",
            example: <><ruby>京都<rt>きょうと</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きたいです。／ <ruby>京都<rt>きょうと</rt></ruby>に<ruby>行<rt>い</rt></ruby>きたいです。</>,
            romaji: "Kyouto e ikitai desu. / Kyouto ni ikitai desu.",
            note: "へ ditulis へ tetapi dibaca “e”. Partikel ini menunjukkan arah pada kata kerja perpindahan seperti 行きます, 来ます, dan 帰ります. Untuk contoh ini, に juga dapat menggantikan へ.",
          },
          {
            title: "04 · あと untuk menambahkan keinginan",
            pattern: "S1。あと、S2。",
            example: <><ruby>雪<rt>ゆき</rt></ruby>が<ruby>見<rt>み</rt></ruby>たいです。あと、<ruby>温泉<rt>おんせん</rt></ruby>にも<ruby>入<rt>はい</rt></ruby>りたいです。</>,
            romaji: "Yuki ga mitai desu. Ato, onsen ni mo hairitai desu.",
            note: "あと berarti selain itu atau juga. Gunakan untuk menambahkan satu hal lagi ke daftar keinginan. Ungkapan ini sering muncul dalam percakapan.",
          },
          {
            title: "05 · Mengurutkan kegiatan dan menyampaikan kesan",
            pattern: "S1。それから、S2。／ S1。それに、S2。／ S1。でも、S2。",
            example: <><ruby>船<rt>ふね</rt></ruby>に<ruby>乗<rt>の</rt></ruby>りました。それから、<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>撮<rt>と</rt></ruby>りました。／ <ruby>景色<rt>けしき</rt></ruby>はきれいでした。でも、少し<ruby>寒<rt>さむ</rt></ruby>かったです。</>,
            romaji: "Fune ni norimashita. Sorekara, shashin o torimashita. / Keshiki wa kirei deshita. Demo, sukoshi samukatta desu.",
            note: "それから mengurutkan kejadian berdasarkan waktu (setelah itu). それに menambahkan kesan yang searah (ditambah lagi). でも menyatakan kontras (tetapi). Ketiganya membantu cerita perjalanan terasa runtut.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-sm font-bold tracking-[0.02em] text-[rgb(var(--fp-gold))]">{item.title}</p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-bright))]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{item.example}</JapaneseReading></p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{typeof item.note === "string" ? formatGrammarNotation(item.note) : item.note}</JapaneseReading></p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">UNGKAPAN PENGHUBUNG</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih penghubung yang tepat</h2></div>
        <div className="grid gap-2 sm:grid-cols-2">
          {connectors.map(([word, meaning, note, romaji]) => (
            <article key={word} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseReading allowIndexFallback romaji={romaji} translation={meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">{word}</JapaneseReading>
              <p className="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KANJI DAN KATA PENTING</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Baca kata untuk perjalanan</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {kanjiWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · RENCANA LIBUR</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Jawab tentang rencana berikutnya</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Yui bertanya kepada Kenji apa yang ingin dilakukan saat libur. Kenji ingin beristirahat di rumah.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PERTANYAAN</p>
          <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">休みは、どうしますか？</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Apa rencanamu saat libur?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "relax", label: "うちでゆっくりしたいです。", meaning: "Saya ingin bersantai di rumah." },
            { key: "bought", label: "きのう、買い物をしました。", meaning: "Kemarin saya berbelanja." },
            { key: "where", label: "駅はどこですか？", meaning: "Stasiunnya di mana?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={planSubmitted} aria-pressed={planChoice === item.key} onClick={() => setPlanChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (planSubmitted && item.key === "relax" ? "border-emerald-500/50 bg-emerald-500/10" : planSubmitted && planChoice === item.key ? "border-red-400/50 bg-red-400/10" : planChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{planSubmitted ? planIsCorrect ? "Benar. Jawaban menyampaikan keinginan dengan ～たいです." : "Belum tepat. Pilih kalimat yang sesuai dengan rencana Kenji." : "Pilih jawaban yang sesuai."}</p>
          {planSubmitted ? <button type="button" onClick={() => { setPlanChoice(""); setPlanSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!planChoice} onClick={() => setPlanSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa jawaban</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · KEINGINAN DI JEPANG</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih hal yang ingin dilakukan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Akiko ingin mencoba pengalaman khas saat berkunjung ke Jepang. Ia ingin berendam di onsen.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">日本で何がしたいですか？</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Apa yang ingin dilakukan di Jepang?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "snow", label: "雪を見ました。", meaning: "Saya melihat salju (sudah terjadi)." },
            { key: "hot-spring", label: "温泉に入りたいです。", meaning: "Saya ingin berendam di onsen." },
            { key: "home", label: "うちで休みました。", meaning: "Saya beristirahat di rumah (sudah terjadi)." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={wishSubmitted} aria-pressed={wishChoice === item.key} onClick={() => setWishChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (wishSubmitted && item.key === "hot-spring" ? "border-emerald-500/50 bg-emerald-500/10" : wishSubmitted && wishChoice === item.key ? "border-red-400/50 bg-red-400/10" : wishChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{wishSubmitted ? wishIsCorrect ? "Benar. 入ります berubah menjadi 入りたいです." : "Belum tepat. Pilih bentuk yang menyatakan keinginan." : "Pilih satu jawaban."}</p>
          {wishSubmitted ? <button type="button" onClick={() => { setWishChoice(""); setWishSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!wishChoice} onClick={() => setWishSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa keinginan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · URUTAN KEGIATAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Susun cerita perjalanan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Sota bercerita: ia naik kapal, lalu mengambil foto laut. Pilih penghubung yang tepat.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <p className="font-mincho text-sm leading-7 text-[rgb(var(--fp-gold-pale))]">船に乗りました。＿＿＿、海の写真を撮りました。</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Saya naik kapal. Setelah itu, saya mengambil foto laut.</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "sorekara", label: "それから", meaning: "Setelah itu" },
            { key: "soreni", label: "それに", meaning: "Ditambah lagi" },
            { key: "demo", label: "でも", meaning: "Tetapi" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={sequenceSubmitted} aria-pressed={sequenceChoice === item.key} onClick={() => setSequenceChoice(item.key)} className={"rounded-xl border p-3 text-center transition-colors " + (sequenceSubmitted && item.key === "sorekara" ? "border-emerald-500/50 bg-emerald-500/10" : sequenceSubmitted && sequenceChoice === item.key ? "border-red-400/50 bg-red-400/10" : sequenceChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[9px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{sequenceSubmitted ? sequenceIsCorrect ? "Benar. それから menandai urutan waktu." : "Belum tepat. Pilih kata yang menunjukkan kejadian berikutnya." : "Pilih kata penghubung."}</p>
          {sequenceSubmitted ? <button type="button" onClick={() => { setSequenceChoice(""); setSequenceSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!sequenceChoice} onClick={() => setSequenceSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa penghubung</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · UNGGAHAN SINGKAT</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih unggahan yang lengkap</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Yui ingin bercerita tentang hari liburnya. Unggahan yang baik menyebut tempat, kegiatan, kesan, dan keinginan berikutnya.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">UNGGAHAN YUI · 日曜日</p>
          <JapaneseReading
            allowIndexFallback
            romaji="Nichiyoubi, kouen e ikimashita. Obentou o tabemashita. Totemo tanoshikatta desu. Kondo wa, umi e ikitai desu."
            translation="Hari Minggu pergi ke taman. Makan bento. Sangat menyenangkan. Lain kali ingin pergi ke laut."
            contentClassName="mt-2 font-mincho text-sm leading-7 text-[rgb(var(--fp-gold-pale))]"
            kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-soft))]"
            romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
            translationClassName="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"
          >
            日曜日、公園へ行きました。お弁当を食べました。とても楽しかったです。こんどは、海へ行きたいです。
          </JapaneseReading>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Apa saja informasi yang muncul dalam unggahan?</p>
        <div className="grid gap-2">
          {[
            { key: "only-place", label: "Hanya tempat yang dikunjungi.", meaning: "Informasi kegiatan dan kesan tidak disebut." },
            { key: "post-complete", label: "Tempat, kegiatan, kesan, dan rencana berikutnya.", meaning: "Keempat bagian bisa ditemukan." },
            { key: "only-wish", label: "Hanya hal yang ingin dilakukan nanti.", meaning: "Tidak menjelaskan hari libur yang sudah terjadi." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={postSubmitted} aria-pressed={postChoice === item.key} onClick={() => setPostChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (postSubmitted && item.key === "post-complete" ? "border-emerald-500/50 bg-emerald-500/10" : postSubmitted && postChoice === item.key ? "border-red-400/50 bg-red-400/10" : postChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="text-xs text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{postSubmitted ? postIsCorrect ? "Benar. Unggahan memuat tempat, kegiatan, kesan, dan keinginan berikutnya." : "Belum tepat. Periksa kembali isi unggahan dari awal sampai akhir." : "Pilih informasi yang ditemukan."}</p>
          {postSubmitted ? <button type="button" onClick={() => { setPostChoice(""); setPostSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!postChoice} onClick={() => setPostSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa unggahan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 05 · AJAKAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih tanggapan yang alami</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kenji mengajak Yui pergi ke suatu tempat bersama minggu depan. Pilih tanggapan yang menerima ajakan.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">KENJI</p>
          <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">来週の休み、いっしょにどこか行きませんか？</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Libur minggu depan, mau pergi ke suatu tempat bersama?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "invite", label: "いいですね。いっしょに行きましょう。", meaning: "Boleh juga. Ayo pergi bersama." },
            { key: "no", label: "どこにも行きません。", meaning: "Saya tidak pergi ke mana pun." },
            { key: "where", label: "駅はどこですか？", meaning: "Stasiunnya di mana?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={invitationSubmitted} aria-pressed={invitationChoice === item.key} onClick={() => setInvitationChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (invitationSubmitted && item.key === "invite" ? "border-emerald-500/50 bg-emerald-500/10" : invitationSubmitted && invitationChoice === item.key ? "border-red-400/50 bg-red-400/10" : invitationChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{invitationSubmitted ? invitationIsCorrect ? "Benar. いいですね menerima ajakan, lalu いっしょに行きましょう menunjukkan persetujuan." : "Belum tepat. Pilih ungkapan yang menerima ajakan." : "Pilih tanggapan."}</p>
          {invitationSubmitted ? <button type="button" onClick={() => { setInvitationChoice(""); setInvitationSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!invitationChoice} onClick={() => setInvitationSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa tanggapan</button>}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">LATIHAN PRAKTIK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Periksa pemahaman dasar</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab enam pertanyaan. Seluruh jawaban praktik harus benar untuk membuka evaluasi akhir.</p></div>
        <div className="space-y-3">
          {practiceTasks.map((task, index) => {
            const selected = practiceAnswers[index];
            const isCorrect = selected === task.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">LATIHAN {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {task.options.map((option) => (
                    <button key={option.key} type="button" disabled={practiceSubmitted} aria-pressed={selected === option.key} onClick={() => setPracticeAnswers((current) => ({ ...current, [index]: option.key }))} className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (practiceSubmitted && option.key === task.answer ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : practiceSubmitted && selected === option.key ? "border-red-400/50 bg-red-400/10 text-red-200" : selected === option.key ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                  ))}
                </div>
                {practiceSubmitted && <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"><span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading></p>}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">{practiceSubmitted ? "Hasil praktik: " + practiceScore + " dari " + practiceTasks.length + " benar." : Object.keys(practiceAnswers).length + " dari " + practiceTasks.length + " pertanyaan dijawab."}</p>
          {practiceSubmitted ? <button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={13}/>Ulangi praktik</button> : <button type="button" onClick={() => setPracticeSubmitted(true)} disabled={Object.keys(practiceAnswers).length !== practiceTasks.length} className="fude-btn px-4 py-2 text-xs font-bold">Periksa praktik</button>}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KUIS</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">10 pertanyaan pemahaman</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab seluruh pertanyaan sebelum memeriksa hasilnya.</p></div>
        <div className="space-y-3">
          {quizQuestions.map((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">SOAL {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => (
                    <button key={option.key} type="button" disabled={quizSubmitted} aria-pressed={selected === option.key} onClick={() => setAnswers((current) => ({ ...current, [index]: option.key }))} className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (quizSubmitted && option.key === question.answer ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : quizSubmitted && selected === option.key ? "border-red-400/50 bg-red-400/10 text-red-200" : selected === option.key ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                  ))}
                </div>
                {quizSubmitted && <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"><span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading></p>}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">{quizSubmitted ? "Nilai latihan: " + score + " dari " + quizQuestions.length + " benar." : Object.keys(answers).length + " dari " + quizQuestions.length + " pertanyaan dijawab."}</p>
          {quizSubmitted ? <button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={13}/>Ulangi kuis</button> : <button type="button" onClick={() => setQuizSubmitted(true)} disabled={Object.keys(answers).length !== quizQuestions.length} className="fude-btn px-4 py-2 text-xs font-bold">Periksa jawaban</button>}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.25)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-5 md:p-6">
        <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-[rgb(var(--fp-gold-bright))]"/><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">CEK TARGET KOMUNIKASI</p></div>
        <h2 className="mt-2 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Nilai kemampuanmu</h2>
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">Nilai lima kemampuan setelah menyelesaikan praktik, kelima simulasi, dan kuis. </p>
        <div className="mt-4 space-y-3">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]"><span className="mr-2 text-[rgb(var(--fp-gold-bright))]">0{index + 1}</span>{item.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => (
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-18", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-18")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, unggahan, dan aktivitas latihan dibuat orisinal oleh Fude. Semua nama, cerita, lokasi, dan situasi bersifat fiktif.</p>
    </main>
  );

}
