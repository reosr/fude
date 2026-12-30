"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MessageCircle,
  RefreshCw,
  Star,
  Ticket,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson17Data } from "@/components/irodori/data/IrodoriStarterLesson17Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonSeventeenClient({ data }: { data: IrodoriStarterLesson17Data }) {
  const {
    speakers,
    weekendConversation,
    impressionConversation,
    photoConversation,
    feeConversation,
    messageConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    activityWords,
    impressionWords,
    numberWords,
    facilityFees,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [activityChoice, setActivityChoice] = useState("");
  const [activitySubmitted, setActivitySubmitted] = useState(false);
  const [impressionChoice, setImpressionChoice] = useState("");
  const [impressionSubmitted, setImpressionSubmitted] = useState(false);
  const [postChoice, setPostChoice] = useState("");
  const [postSubmitted, setPostSubmitted] = useState(false);
  const [feeChoice, setFeeChoice] = useState("");
  const [feeSubmitted, setFeeSubmitted] = useState(false);
  const [messageChoice, setMessageChoice] = useState("");
  const [messageSubmitted, setMessageSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-17");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const activityIsCorrect = activitySubmitted && activityChoice === "movie";
  const impressionIsCorrect = impressionSubmitted && impressionChoice === "fun";
  const postIsCorrect = postSubmitted && postChoice === "aquarium";
  const feeIsCorrect = feeSubmitted && feeChoice === "sixteen-hundred";
  const messageIsCorrect = messageSubmitted && messageChoice === "thank-you";
  const activitiesComplete = activityIsCorrect && impressionIsCorrect && postIsCorrect && feeIsCorrect && messageIsCorrect;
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
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 17</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya pergi menonton film.</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>に<ruby>行<rt>い</rt></ruby>きました</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar menceritakan kegiatan saat libur, bertanya tentang pengalaman dan kesan, membaca unggahan sederhana, memahami daftar tarif fasilitas, serta mengirim pesan setelah jalan bersama.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><CalendarDays size={14} className="text-[rgb(var(--fp-gold-bright))]" />Kegiatan akhir pekan</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Star size={14} className="text-[rgb(var(--fp-gold-soft))]" />Kesan pengalaman</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Ticket size={14} className="text-[rgb(var(--fp-gold-soft))]" />Tarif fasilitas</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><MessageCircle size={14} className="text-[rgb(var(--fp-gold-soft))]" />Pesan singkat</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><CalendarDays size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">TARGET KOMUNIKASI 0{index + 1}</p>
              <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-text))]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 01</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kegiatan saat hari libur</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kata kerja ini membantu menceritakan apa yang dilakukan kemarin atau saat akhir pekan.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {activityWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan percakapan dan pesan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog orisinal Fude. Perhatikan bentuk lampau pada kata kerja dan cara menyampaikan kesan.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Bertanya tentang akhir pekan" speakers={[speakers.yui, speakers.kenji]} utterances={weekendConversation} />
          <IrodoriConversation title="Bertanya tentang kesan" speakers={[speakers.sota, speakers.akiko]} utterances={impressionConversation} />
          <IrodoriConversation title="Membicarakan foto kunjungan" speakers={[speakers.yui, speakers.akiko]} utterances={photoConversation} />
          <IrodoriConversation title="Memahami daftar tarif" speakers={[speakers.kenji, speakers.yui]} utterances={feeConversation} />
          <IrodoriConversation title="Mengirim pesan setelah kegiatan bersama" speakers={[speakers.sota, speakers.yui]} utterances={messageConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 02</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menyampaikan kesan</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {impressionWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">BENTUK LAMPAU YANG SERING DIPAKAI</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["楽しかったです", "menyenangkan"],
              ["おもしろかったです", "menarik"],
              ["よかったです", "bagus"],
              ["まあまあでした", "lumayan"],
              ["大変でした", "melelahkan"],
              ["つまらなかったです", "membosankan"],
              ["きれいでした", "indah"],
              ["多くなかったです", "tidak terlalu banyak"],
            ].map(([jp, meaning]) => (
              <div key={jp} className="rounded-lg border border-white/[0.06] bg-black/15 p-2"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">{meaning}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menceritakan hal yang sudah terjadi</h2></div>
        {[
          {
            title: "01 · Kata kerja bentuk lampau positif dan negatif",
            pattern: "V-ます → V-ました ／ V-ません → V-ませんでした",
            example: <><ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>ました。／ <ruby>勉強<rt>べんきょう</rt></ruby>しませんでした。</>,
            romaji: "Eiga o mimashita. / Benkyou shimasen deshita.",
            note: "Gunakan ～ました untuk menyatakan kegiatan yang sudah dilakukan. Gunakan ～ませんでした untuk menyatakan kegiatan yang tidak dilakukan pada waktu lampau. Bentuk ini dipakai untuk menceritakan aktivitas akhir pekan atau hari libur.",
          },
          {
            title: "02 · Menegaskan tidak melakukan apa pun atau tidak pergi ke mana pun",
            pattern: "何も + V-ませんでした ／ どこにも + 行きませんでした",
            example: <>週末は、<ruby>何<rt>なに</rt></ruby>もしませんでした。／ どこにも<ruby>行<rt>い</rt></ruby>きませんでした。</>,
            romaji: "Shuumatsu wa, nani mo shimasen deshita. / Doko ni mo ikimasen deshita.",
            note: "何も berarti tidak melakukan apa pun dan dipakai bersama kata kerja negatif. どこにも berarti tidak ke mana pun dan dalam pola ini dipakai bersama 行きませんでした.",
          },
          {
            title: "03 · Kata sifat bentuk lampau positif",
            pattern: "ナA-です → ナA-でした ／ イA-いです → イA-かったです",
            example: <><ruby>公園<rt>こうえん</rt></ruby>は<ruby>静<rt>しず</rt></ruby>かでした。／ <ruby>映画<rt>えいが</rt></ruby>はおもしろかったです。／ よかったです。</>,
            romaji: "Kouen wa shizuka deshita. / Eiga wa omoshirokatta desu. / Yokatta desu.",
            note: "kata sifat -na mengubah です menjadi でした. kata sifat -i mengubah akhiran い menjadi かったです. Kata いい adalah bentuk khusus: bentuk lampau positifnya よかったです. Untuk bertanya kesan, gunakan どうでしたか？",
          },
          {
            title: "04 · Kalimat nomina bentuk lampau",
            pattern: "Nです → Nでした",
            example: <><ruby>昨日<rt>きのう</rt></ruby>は<ruby>休<rt>やす</rt></ruby>みでした。／ とてもいい<ruby>天気<rt>てんき</rt></ruby>でした。</>,
            romaji: "Kinou wa yasumi deshita. / Totemo ii tenki deshita.",
            note: "Untuk kalimat yang predikatnya nomina, ubah です menjadi でした saat menceritakan keadaan pada masa lalu.",
          },
          {
            title: "05 · Bentuk negatif lampau untuk nomina dan kata sifat",
            pattern: "N／ナA-じゃなかったです ／ イA-くなかったです",
            example: <><ruby>店<rt>みせ</rt></ruby>は<ruby>休<rt>やす</rt></ruby>みじゃなかったです。／ <ruby>映画<rt>えいが</rt></ruby>はおもしろくなかったです。／ <ruby>公園<rt>こうえん</rt></ruby>は<ruby>静<rt>しず</rt></ruby>かじゃなかったです。</>,
            romaji: "Mise wa yasumi ja nakatta desu. / Eiga wa omoshiroku nakatta desu. / Kouen wa shizuka ja nakatta desu.",
            note: "Untuk nomina dan KS-な, gunakan じゃなかったです. Untuk KS-い, ubah い menjadi くなかったです. Bentuk yang lebih formal じゃありませんでした dan くありませんでした juga ada.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-sm font-bold tracking-[0.02em] text-[rgb(var(--fp-gold))]">{item.title}</p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-bright))]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{item.example}</JapaneseReading></p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading></p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KANJI DAN NOMINAL</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Membaca angka dan harga</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kanji dasar 百, 千, dan 万 sering muncul dalam daftar tarif.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {numberWords.map(([number, reading]) => (
            <article key={number} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <JapaneseVocabularyReading reading={reading} contentClassName="font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{number}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">KATA YANG SERING MUNCUL PADA DAFTAR TARIF</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["料金", "りょうきん · ryoukin", "Tarif"],
              ["大人", "おとな · otona", "Dewasa"],
              ["高校生", "こうこうせい · koukousei", "Siswa SMA"],
              ["小・中学生", "しょう・ちゅうがくせい", "SD dan SMP"],
              ["チケット", "chiketto", "Tiket"],
              ["営業時間", "えいぎょうじかん", "Jam operasional"],
              ["休業日", "きゅうぎょうび", "Hari tutup"],
              ["入館券", "にゅうかんけん", "Tiket masuk"],
            ].map(([jp, reading, meaning]) => (
              <div key={jp} className="rounded-lg border border-white/[0.06] bg-black/15 p-2"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">{reading}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">{meaning}</p><IrodoriVocabularyAudioButton word={jp} reading={reading} /></div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">UNGGAHAN SEDERHANA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Baca cerita dari foto</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Lihat petunjuk gambar, kemudian baca tulisan singkat untuk memahami kegiatan yang dilakukan.</p></div>
        <div className="grid gap-3 md:grid-cols-2">
          <article className="overflow-hidden rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-card))] to-[rgb(var(--fp-info-border))] text-6xl">🎬 🍿</div>
            <div className="p-4">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">UNGGAHAN 01 · KENJI</p>
              <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">土曜日、友だちと映画を見に行きました。とてもおもしろかったです！</p>
              <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Hari Sabtu pergi menonton film bersama teman. Filmnya sangat menarik.</p>
            </div>
          </article>
          <article className="overflow-hidden rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-success-card))] to-[rgb(var(--fp-success))] text-6xl">🐧 🪼</div>
            <div className="p-4">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">UNGGAHAN 02 · AKIKO</p>
              <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">家族で水族館に行きました。ペンギンがかわいかったです。</p>
              <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Pergi ke akuarium bersama keluarga. Penguin-nya lucu.</p>
            </div>
          </article>
          <article className="overflow-hidden rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-gold-dark))] to-[rgb(var(--fp-gold-soft))] text-6xl">🎹 🎼</div>
            <div className="p-4">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">UNGGAHAN 03 · YUI</p>
              <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">日曜日、コンサートに行きました。音楽はすばらしかったです。</p>
              <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Hari Minggu pergi ke konser. Musiknya luar biasa.</p>
            </div>
          </article>
          <article className="overflow-hidden rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-gold))] to-[rgb(var(--fp-gold-soft))] text-6xl">🌼 📷</div>
            <div className="p-4">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">UNGGAHAN 04 · SOTA</p>
              <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">公園で花の写真を撮りました。天気がよかったです。</p>
              <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Mengambil foto bunga di taman. Cuacanya bagus.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DAFTAR TARIF</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Membaca harga fasilitas</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Daftar tarif berikut dibuat khusus untuk latihan. Perhatikan kategori pengunjung dan jumlah tiket yang dibutuhkan.</p></div>
        <div className="grid gap-3 md:grid-cols-2">
          {facilityFees.map((facility) => (
            <article key={facility.name} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">{facility.name}</p>
                  <JapaneseReading allowIndexFallback romaji={facility.romaji} contentClassName="mt-1 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-bright))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]">{facility.jp}</JapaneseReading>
                </div>
                <Ticket size={17} className="text-[rgb(var(--fp-gold-bright))]" />
              </div>
              <p className="mt-3 text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">料金表 · DAFTAR TARIF</p>
              <div className="mt-2 space-y-2">
                {facility.fees.map(([category, reading, price]) => (
                  <div key={category} className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-2">
                    <JapaneseVocabularyReading reading={reading} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-[9px] italic text-[rgb(var(--fp-muted))]">{category}</JapaneseVocabularyReading>
                    <p className="font-mincho text-sm font-bold text-[rgb(var(--fp-gold-bright))]">{price}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 inline-flex items-center gap-2 text-[10px] text-[rgb(var(--fp-muted))]"><Clock3 size={12} className="shrink-0 text-[rgb(var(--fp-gold-bright))]"/><JapaneseReading allowIndexFallback romaji={facility.hoursRomaji} contentClassName="text-[10px] leading-5 text-[rgb(var(--fp-muted))]" kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-muted))]">営業時間：{facility.hours}</JapaneseReading></div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
          Contoh menghitung tiket: satu tiket dewasa (800円) + satu tiket siswa SMA (500円) + satu tiket siswa SD/SMP (300円) = 1.600円.
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · KEGIATAN AKHIR PEKAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Jawab pertanyaan tentang hari libur</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Yui bertanya apa yang dilakukan Kenji pada hari Sabtu. Petunjuknya: Kenji pergi menonton film bersama teman.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PERTANYAAN</p>
          <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">週末は何をしましたか？</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Apa yang kamu lakukan akhir pekan kemarin?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "movie", label: "友だちと映画を見ました。", meaning: "Menonton film bersama teman." },
            { key: "study", label: "日本語を勉強します。", meaning: "Belajar bahasa Jepang (sekarang / kebiasaan)." },
            { key: "sleep", label: "毎日、学校へ行きます。", meaning: "Pergi ke sekolah setiap hari." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={activitySubmitted} aria-pressed={activityChoice === item.key} onClick={() => setActivityChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (activitySubmitted && item.key === "movie" ? "border-emerald-500/50 bg-emerald-500/10" : activitySubmitted && activityChoice === item.key ? "border-red-400/50 bg-red-400/10" : activityChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{activitySubmitted ? activityIsCorrect ? "Benar. Jawaban memakai bentuk lampau 見ました." : "Belum tepat. Pilih jawaban yang cocok dengan petunjuk dan gunakan bentuk lampau." : "Pilih jawaban yang sesuai."}</p>
          {activitySubmitted ? <button type="button" onClick={() => { setActivityChoice(""); setActivitySubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!activityChoice} onClick={() => setActivitySubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa jawaban</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · KESAN PENGALAMAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih jawaban yang cocok</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Seseorang bertanya bagaimana film yang kamu tonton. Filmnya seru sekali.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">映画はどうでしたか？</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Bagaimana filmnya?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "hard", label: "大変でした。", meaning: "Melelahkan." },
            { key: "fun", label: "とても楽しかったです。", meaning: "Sangat menyenangkan." },
            { key: "rain", label: "雨でした。", meaning: "Hujan." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={impressionSubmitted} aria-pressed={impressionChoice === item.key} onClick={() => setImpressionChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (impressionSubmitted && item.key === "fun" ? "border-emerald-500/50 bg-emerald-500/10" : impressionSubmitted && impressionChoice === item.key ? "border-red-400/50 bg-red-400/10" : impressionChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{impressionSubmitted ? impressionIsCorrect ? "Benar. 楽しい berubah menjadi 楽しかったです." : "Belum tepat. Pilih kesan yang sesuai dengan petunjuk." : "Pilih satu jawaban."}</p>
          {impressionSubmitted ? <button type="button" onClick={() => { setImpressionChoice(""); setImpressionSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!impressionChoice} onClick={() => setImpressionSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa kesan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · MEMBACA UNGGAHAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pahami kegiatan dari foto</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Baca unggahan Akiko dan perhatikan petunjuk gambar penguin dan ubur-ubur.</p></div>
        <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
          <div className="flex h-32 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-success-card))] to-[rgb(var(--fp-success))] text-6xl">🐧 🪼</div>
          <div className="p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">@akiko · 日曜日</p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">家族で水族館に行きました。ペンギンがかわいかったです。</p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Pergi ke akuarium bersama keluarga. Penguin-nya lucu.</p>
          </div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Ke mana Akiko pergi?</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "park", label: "公園", meaning: "Taman" },
            { key: "aquarium", label: "水族館", meaning: "Akuarium" },
            { key: "cinema", label: "映画館", meaning: "Bioskop" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={postSubmitted} aria-pressed={postChoice === item.key} onClick={() => setPostChoice(item.key)} className={"rounded-xl border p-3 text-center transition-colors " + (postSubmitted && item.key === "aquarium" ? "border-emerald-500/50 bg-emerald-500/10" : postSubmitted && postChoice === item.key ? "border-red-400/50 bg-red-400/10" : postChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{postSubmitted ? postIsCorrect ? "Benar. Unggahan menyebut 水族館 dan foto mendukung petunjuk tersebut." : "Belum tepat. Perhatikan kata 水族館 dan gambar hewan laut." : "Pilih tempat yang dikunjungi."}</p>
          {postSubmitted ? <button type="button" onClick={() => { setPostChoice(""); setPostSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!postChoice} onClick={() => setPostSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa unggahan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · DAFTAR TARIF</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Hitung jumlah tiket masuk</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Satu orang dewasa, satu siswa SMA, dan satu siswa SD/SMP akan masuk ke Planetarium Aoba. Berapa total biayanya?</p></div>
        <div className="overflow-hidden rounded-xl border border-white/[0.07]">
          <div className="flex items-center justify-between bg-[rgb(var(--fp-card-deep))] p-3"><div><p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">Planetarium Aoba</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">あおばプラネタリウム · 料金表</p></div><Ticket size={17} className="text-[rgb(var(--fp-gold-bright))]"/></div>
          <div className="space-y-2 bg-black/15 p-3">
            {[
              ["大人", "1人", "800円"],
              ["高校生", "1人", "500円"],
              ["小・中学生", "1人", "300円"],
            ].map(([category, amount, price]) => (
              <div key={category} className="flex items-center justify-between border-b border-white/[0.06] pb-2 text-xs">
                <span className="font-mincho text-[rgb(var(--fp-gold-pale))]">{category} <span className="text-[9px] text-[rgb(var(--fp-muted))]">× {amount}</span></span><span className="font-bold text-[rgb(var(--fp-gold-bright))]">{price}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "fourteen-hundred", label: "1,400円" },
            { key: "sixteen-hundred", label: "1,600円" },
            { key: "eighteen-hundred", label: "1,800円" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={feeSubmitted} aria-pressed={feeChoice === item.key} onClick={() => setFeeChoice(item.key)} className={"rounded-xl border p-3 text-center font-mincho text-lg font-bold transition-colors " + (feeSubmitted && item.key === "sixteen-hundred" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : feeSubmitted && feeChoice === item.key ? "border-red-400/50 bg-red-400/10 text-red-200" : feeChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/10 text-[rgb(var(--fp-muted))]")}>{item.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{feeSubmitted ? feeIsCorrect ? "Benar. 800 + 500 + 300 = 1.600 yen." : "Belum tepat. Jumlahkan ketiga harga berdasarkan kategori." : "Pilih jumlah yang benar."}</p>
          {feeSubmitted ? <button type="button" onClick={() => { setFeeChoice(""); setFeeSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!feeChoice} onClick={() => setFeeSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa total</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 05 · PESAN SETELAH JALAN BERSAMA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih pesan yang sesuai</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu baru pulang setelah menonton film bersama teman. Kamu ingin mengucapkan terima kasih dan menyampaikan kesan.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">CHAT · YUI</p>
          <div className="mt-3 ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[rgb(var(--fp-card))] p-3">
            <p className="font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]">今日はありがとう！</p>
            <p className="mt-1 text-[9px] text-[rgb(var(--fp-success))]">Terima kasih untuk hari ini!</p>
          </div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Pesan mana yang cocok sebagai balasan setelah menonton film bersama?</p>
        <div className="grid gap-2">
          {[
            { key: "where", label: "今、どこですか？", meaning: "Sekarang di mana?" },
            { key: "thank-you", label: "こちらこそ。映画はとても楽しかったです。また行きましょう！", meaning: "Sama-sama. Filmnya seru sekali. Ayo pergi lagi!" },
            { key: "price", label: "チケットはいくらですか？", meaning: "Tiketnya berapa?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={messageSubmitted} aria-pressed={messageChoice === item.key} onClick={() => setMessageChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (messageSubmitted && item.key === "thank-you" ? "border-emerald-500/50 bg-emerald-500/10" : messageSubmitted && messageChoice === item.key ? "border-red-400/50 bg-red-400/10" : messageChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{messageSubmitted ? messageIsCorrect ? "Benar. Pesan berisi terima kasih dan kesan setelah kegiatan bersama." : "Belum tepat. Pilih pesan yang menyampaikan terima kasih dan kesan." : "Pilih balasan yang tepat."}</p>
          {messageSubmitted ? <button type="button" onClick={() => { setMessageChoice(""); setMessageSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!messageChoice} onClick={() => setMessageSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa pesan</button>}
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
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-17", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-17")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, unggahan, dan daftar tarif dibuat orisinal oleh Fude. Semua nama, cerita, lokasi, dan harga bersifat fiktif.</p>
    </main>
  );

}
