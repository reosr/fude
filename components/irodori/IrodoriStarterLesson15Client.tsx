"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Signpost,
  Store,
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
import type { IrodoriStarterLesson15Data } from "@/components/irodori/data/IrodoriStarterLesson15Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonFifteenClient({ data }: { data: IrodoriStarterLesson15Data }) {
  const {
    speakers,
    storeConversation,
    floorGuideConversation,
    staffConversation,
    productConversation,
    signConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    storeTypes,
    itemWords,
    floorGuide,
    productWords,
    signWords,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [storeChoice, setStoreChoice] = useState("");
  const [storeSubmitted, setStoreSubmitted] = useState(false);
  const [floorChoice, setFloorChoice] = useState("");
  const [floorSubmitted, setFloorSubmitted] = useState(false);
  const [staffChoice, setStaffChoice] = useState("");
  const [staffSubmitted, setStaffSubmitted] = useState(false);
  const [commentChoice, setCommentChoice] = useState("");
  const [commentSubmitted, setCommentSubmitted] = useState(false);
  const [signChoice, setSignChoice] = useState("");
  const [signSubmitted, setSignSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-15");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const storeIsCorrect = storeSubmitted && storeChoice === "convenience";
  const floorIsCorrect = floorSubmitted && floorChoice === "third";
  const staffIsCorrect = staffSubmitted && staffChoice === "ask-floor";
  const commentIsCorrect = commentSubmitted && commentChoice === "cool";
  const signIsCorrect = signSubmitted && signChoice === "pull";
  const activitiesComplete = storeIsCorrect && floorIsCorrect && staffIsCorrect && commentIsCorrect && signIsCorrect;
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
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">店</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 15</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya perlu baterai.</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>電池<rt>でんち</rt></ruby>がほしいんですが…</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar menanyakan tempat membeli barang, membaca panduan lantai, mencari barang dengan bantuan staf, menyampaikan komentar tentang produk, dan memahami papan tanda di pusat perbelanjaan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Store size={14} className="text-[rgb(var(--fp-gold-soft))]" />Jenis toko</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Layers size={14} className="text-[rgb(var(--fp-gold-soft))]" />Panduan lantai</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><MessageCircle size={14} className="text-[rgb(var(--fp-gold-soft))]" />Komentar produk</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Signpost size={14} className="text-[rgb(var(--fp-gold-soft))]" />Papan tanda</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><ShoppingBag size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 01</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Jenis toko</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Nama tempat yang biasa dikunjungi untuk mencari kebutuhan sehari-hari.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {storeTypes.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan dan pahami percakapan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog orisinal Fude dengan furigana pada kanji. Perhatikan cara menyampaikan kebutuhan, bertanya kepada staf, dan memberi komentar.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Menanyakan tempat membeli barang" speakers={[speakers.yui, speakers.kenji]} utterances={storeConversation} />
          <IrodoriConversation title="Membaca panduan lantai" speakers={[speakers.sota, speakers.yui]} utterances={floorGuideConversation} />
          <IrodoriConversation title="Bertanya kepada staf toko" speakers={[speakers.akiko, speakers.kenji]} utterances={staffConversation} />
          <IrodoriConversation title="Bertukar komentar tentang produk" speakers={[speakers.yui, speakers.sota]} utterances={productConversation} />
          <IrodoriConversation title="Memahami tanda di pusat perbelanjaan" speakers={[speakers.kenji, speakers.akiko]} utterances={signConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 02</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Barang yang dicari</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {itemWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">PANDUAN LANTAI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Cari bagian yang tepat</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Panduan pusat belanja fiktif ini menunjukkan barang yang tersedia di setiap lantai.</p></div>
        <div className="space-y-2">
          {floorGuide.map((floor) => (
            <article key={floor.floor} className="flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 sm:flex-row sm:items-center">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] font-mincho text-xl font-bold text-[rgb(var(--fp-gold-bright))]">{floor.floor}</div>
              <div className="min-w-0 flex-1">
                <JapaneseReading allowIndexFallback romaji={floor.nameRomaji} translation={floor.meaning} contentClassName="font-mincho text-base font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{floor.name}</JapaneseReading>
                <JapaneseReading allowIndexFallback romaji={floor.itemsRomaji} contentClassName="mt-2 font-mincho text-xs leading-6 text-[rgb(var(--fp-gold-bright))]" kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold-bright))]">{floor.items}</JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">CARA MEMBACA ～階</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              ["1階", "いっかい"],
              ["2階", "にかい"],
              ["3階", "さんがい"],
              ["4階", "よんかい"],
              ["5階", "ごかい"],
              ["6階", "ろっかい"],
              ["7階", "ななかい"],
              ["8階", "はっかい"],
              ["9階", "きゅうかい"],
              ["10階", "じゅっかい"],
            ].map(([jp, reading]) => (
              <div key={jp} className="rounded-lg border border-white/[0.06] bg-black/15 p-2 text-center">
                <JapaneseVocabularyReading reading={reading} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]">{jp}</JapaneseVocabularyReading>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[9px] leading-5 text-[rgb(var(--fp-muted))]">3階 juga dapat dibaca さんかい, sedangkan 10階 juga dapat dibaca じっかい. Untuk 8階, bacaan yang umum digunakan adalah はっかい seperti pada kartu.</p>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 03</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Memberi komentar tentang produk</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {productWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menyatakan keinginan dan komentar</h2></div>
        {[
          {
            title: "01 · Menyatakan barang yang diinginkan",
            pattern: "N が ほしいんですが…",
            example: <><ruby>電池<rt>でんち</rt></ruby>がほしいんですが…。</>,
            romaji: "Denchi ga hoshii n desu ga...",
            note: "ほしい berarti ingin atau membutuhkan sesuatu. Barang yang diinginkan memakai partikel が. Akhiran んですが menjelaskan keadaan kita dan membuka percakapan untuk meminta bantuan atau saran.",
          },
          {
            title: "02 · Menanyakan tempat membeli",
            pattern: "どこで買えますか？",
            example: <>ノートはどこで<ruby>買<rt>か</rt></ruby>えますか？</>,
            romaji: "Nooto wa doko de kaemasu ka?",
            note: "Gunakan どこで買えますか untuk menanyakan di mana barang dapat dibeli. Pada tingkat ini, hafalkan 買えます sebagai satu ungkapan praktis; bentuk potensialnya dipelajari lebih lanjut pada tahap berikutnya.",
          },
          {
            title: "03 · Menanyakan lokasi barang di toko",
            pattern: "N は どこですか？ ／ N は どこにありますか？ ／ N は 何階ですか？",
            example: <>カメラは<ruby>何階<rt>なんがい</rt></ruby>ですか？ ／ スマホケースはどこにありますか？</>,
            romaji: "Kamera wa nangai desu ka? / Sumaho keesu wa doko ni arimasu ka?",
            note: "Pilih pertanyaan sesuai informasi yang diperlukan: tempat secara umum, lokasi barang, atau lantai tempat barang dijual. Staf dapat menjawab secara sopan dengan 2階にございます atau ご案内します.",
          },
          {
            title: "04 · Memberi komentar dengan kata sifat",
            pattern: "ナA-ですね ／ イA-いですね ／ ナA！ ／ イA-い！",
            example: <>このバッグ、かっこいいですね。／ この<ruby>店<rt>みせ</rt></ruby>、きれいですね。／ かわいい！</>,
            romaji: "Kono baggu, kakkoii desu ne. / Kono mise, kirei desu ne. / Kawaii!",
            note: "kata sifat -i memakai bentuk い sebelum ですね, misalnya 安いですね. kata sifat -na memakai な sebelum kata benda, misalnya きれいな店. Saat berkomentar singkat, bentuk ですね dapat dihilangkan: かわいい！ atau すてき！.",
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">PAPAN TANDA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kenali tanda di pusat perbelanjaan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Tanda-tanda umum ini membantu pengunjung menemukan fasilitas dan memahami petunjuk pintu.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {signWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["入口", "↘", "Masuk"],
            ["出口", "↗", "Keluar"],
            ["押す", "→", "Dorong"],
            ["引く", "←", "Tarik"],
            ["開く", "＋", "Buka"],
            ["閉じる", "－", "Tutup"],
            ["上り", "↑", "Naik"],
            ["下り", "↓", "Turun"],
          ].map(([jp, symbol, meaning]) => (
            <article key={jp} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--fp-gold-soft)/0.1)] text-lg font-bold text-[rgb(var(--fp-gold-bright))]">{symbol}</span>
              <div><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="text-[9px] text-[rgb(var(--fp-muted))]">{meaning}</p></div>
            </article>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · MENANYAKAN TEMPAT MEMBELI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Cari baterai</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu sedang berada di lingkungan pusat kota. Papan informasi dua toko menunjukkan ketersediaan baterai.</p></div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-card-deep))] p-3"><p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">さくらコンビニ</p><p className="mt-2 text-sm text-[rgb(var(--fp-gold-bright))]">電池 · tersedia</p><p className="text-[9px] text-[rgb(var(--fp-muted))]">Baterai tersedia di minimarket.</p></div>
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3"><p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">みどり文房具店</p><p className="mt-2 text-sm text-[rgb(var(--fp-muted))]">ノート・ペン</p><p className="text-[9px] text-[rgb(var(--fp-muted))]">Buku catatan dan pulpen.</p></div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Toko mana yang dapat kamu pilih untuk membeli baterai?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { key: "convenience", label: "さくらコンビニ", meaning: "Minimarket · tersedia baterai" },
            { key: "stationery", label: "みどり文房具店", meaning: "Toko alat tulis · buku dan pulpen" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={storeSubmitted} aria-pressed={storeChoice === item.key} onClick={() => setStoreChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (storeSubmitted && item.key === "convenience" ? "border-emerald-500/50 bg-emerald-500/10" : storeSubmitted && storeChoice === item.key ? "border-red-400/50 bg-red-400/10" : storeChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="text-sm font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{storeSubmitted ? storeIsCorrect ? "Benar. Baterai tersedia di Sakura Konbini." : "Belum tepat. Periksa barang yang tersedia di setiap toko." : "Pilih salah satu toko."}</p>
          {storeSubmitted ? <button type="button" onClick={() => { setStoreChoice(""); setStoreSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!storeChoice} onClick={() => setStoreSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa toko</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · PANDUAN LANTAI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Temukan buku catatan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Gunakan panduan lantai di atas. Kamu ingin membeli ノート (buku catatan).</p></div>
        <div className="rounded-xl border border-white/[0.06] bg-black/15 p-4">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">ITEM YANG DICARI</p>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-pale))]">ノート</p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Buku catatan · bagian buku dan alat tulis</p>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Kartu lantai mana yang harus kamu tuju?</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { key: "first", label: "1F", detail: "食品・サービス" },
            { key: "second", label: "2F", detail: "ファッション" },
            { key: "third", label: "3F", detail: "本・文房具・ホビー" },
            { key: "fourth", label: "4F", detail: "家電・生活用品" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={floorSubmitted} aria-pressed={floorChoice === item.key} onClick={() => setFloorChoice(item.key)} className={"rounded-xl border p-3 text-center transition-colors " + (floorSubmitted && item.key === "third" ? "border-emerald-500/50 bg-emerald-500/10" : floorSubmitted && floorChoice === item.key ? "border-red-400/50 bg-red-400/10" : floorChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-xl font-bold text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">{item.detail}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{floorSubmitted ? floorIsCorrect ? "Benar. Buku catatan ada di lantai tiga." : "Belum tepat. Cari 文房具 di panduan lantai." : "Pilih lantai."}</p>
          {floorSubmitted ? <button type="button" onClick={() => { setFloorChoice(""); setFloorSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!floorChoice} onClick={() => setFloorSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa lantai</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · BERTANYA KEPADA STAF</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tanyakan lokasi kamera</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu berada di toko elektronik dan ingin mencari kamera. Pilih pertanyaan yang paling tepat kepada staf.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">TOKO ELEKTRONIK · PANDUAN LANTAI</p>
          <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">カメラ · 4階</p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kamera · lantai empat</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "ask-time", label: "カメラは何時ですか？", meaning: "Kamera pukul berapa?" },
            { key: "ask-floor", label: "すみません。カメラは何階ですか？", meaning: "Permisi. Kamera ada di lantai berapa?" },
            { key: "ask-price", label: "カメラは何人ですか？", meaning: "Kamera berapa orang?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={staffSubmitted} aria-pressed={staffChoice === item.key} onClick={() => setStaffChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (staffSubmitted && item.key === "ask-floor" ? "border-emerald-500/50 bg-emerald-500/10" : staffSubmitted && staffChoice === item.key ? "border-red-400/50 bg-red-400/10" : staffChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{staffSubmitted ? staffIsCorrect ? "Benar. 何階ですか menanyakan lantai." : "Belum tepat. 何階 menanyakan lantai, bukan waktu atau jumlah orang." : "Pilih pertanyaan kepada staf."}</p>
          {staffSubmitted ? <button type="button" onClick={() => { setStaffChoice(""); setStaffSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!staffChoice} onClick={() => setStaffSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa pertanyaan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · KOMENTAR PRODUK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih komentar yang sesuai</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Temanmu menunjukkan tas dengan desain keren. Pilih komentar sederhana yang cocok.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4 text-center">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PRODUK</p>
          <div className="mx-auto mt-3 flex size-20 items-center justify-center rounded-2xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-gold-soft)/0.1)]"><ShoppingBag size={34} className="text-[rgb(var(--fp-gold-bright))]"/></div>
          <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">かっこいいバッグ</p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Tas dengan desain keren</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "cute", label: "このバッグ、かわいいですね。", meaning: "Tas ini imut, ya." },
            { key: "cool", label: "このバッグ、かっこいいですね。", meaning: "Tas ini keren, ya." },
            { key: "expensive", label: "このバッグ、高いですね。", meaning: "Tas ini mahal, ya." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={commentSubmitted} aria-pressed={commentChoice === item.key} onClick={() => setCommentChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (commentSubmitted && item.key === "cool" ? "border-emerald-500/50 bg-emerald-500/10" : commentSubmitted && commentChoice === item.key ? "border-red-400/50 bg-red-400/10" : commentChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{commentSubmitted ? commentIsCorrect ? "Benar. かっこいい menyatakan kesan keren." : "Belum tepat. Pilih komentar yang sesuai dengan desain produk." : "Pilih satu komentar."}</p>
          {commentSubmitted ? <button type="button" onClick={() => { setCommentChoice(""); setCommentSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!commentChoice} onClick={() => setCommentSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa komentar</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 05 · MEMAHAMI PAPAN TANDA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih tanda pada pintu</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu melihat tulisan PULL pada pintu. Pilih tanda Jepang yang memiliki arti sama.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4 text-center">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">TANDA PADA PINTU</p>
          <p className="mt-2 text-3xl font-black tracking-[0.18em] text-[rgb(var(--fp-gold-pale))]">PULL</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Tarik</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { key: "push", label: "押す", meaning: "Dorong" },
            { key: "pull", label: "引く", meaning: "Tarik" },
            { key: "entrance", label: "入口", meaning: "Pintu masuk" },
            { key: "exit", label: "出口", meaning: "Pintu keluar" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={signSubmitted} aria-pressed={signChoice === item.key} onClick={() => setSignChoice(item.key)} className={"rounded-xl border p-3 text-center transition-colors " + (signSubmitted && item.key === "pull" ? "border-emerald-500/50 bg-emerald-500/10" : signSubmitted && signChoice === item.key ? "border-red-400/50 bg-red-400/10" : signChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-xl font-bold text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{signSubmitted ? signIsCorrect ? "Benar. 引く berarti tarik. 押す berarti dorong." : "Belum tepat. Bedakan 押す (dorong) dan 引く (tarik)." : "Pilih tanda yang tepat."}</p>
          {signSubmitted ? <button type="button" onClick={() => { setSignChoice(""); setSignSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!signChoice} onClick={() => setSignSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa tanda</button>}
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
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-15", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-15")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, nama toko, dan panduan lantai disusun orisinal oleh Fude. Seluruh tempat dan situasi latihan bersifat fiktif.</p>
    </main>
  );

}
