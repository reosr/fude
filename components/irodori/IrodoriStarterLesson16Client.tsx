"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  PackageCheck,
  Percent,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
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
import type { IrodoriStarterLesson16Data } from "@/components/irodori/data/IrodoriStarterLesson16Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonSixteenClient({ data }: { data: IrodoriStarterLesson16Data }) {
  const {
    speakers,
    priceConversation,
    demonstrativeConversation,
    quantityConversation,
    checkoutConversation,
    discountConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    currencyWords,
    numberWords,
    counterWords,
    itemWords,
    discountSigns,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [priceChoice, setPriceChoice] = useState("");
  const [priceSubmitted, setPriceSubmitted] = useState(false);
  const [quantityChoice, setQuantityChoice] = useState("");
  const [quantitySubmitted, setQuantitySubmitted] = useState(false);
  const [checkoutChoice, setCheckoutChoice] = useState("");
  const [checkoutSubmitted, setCheckoutSubmitted] = useState(false);
  const [discountChoice, setDiscountChoice] = useState("");
  const [discountSubmitted, setDiscountSubmitted] = useState(false);
  const [demonstrativeChoice, setDemonstrativeChoice] = useState("");
  const [demonstrativeSubmitted, setDemonstrativeSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-16");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const priceIsCorrect = priceSubmitted && priceChoice === "this";
  const quantityIsCorrect = quantitySubmitted && quantityChoice === "two-each";
  const checkoutIsCorrect = checkoutSubmitted && checkoutChoice === "no-bag";
  const discountIsCorrect = discountSubmitted && discountChoice === "four-hundred";
  const demonstrativeIsCorrect = demonstrativeSubmitted && demonstrativeChoice === "sono";
  const activitiesComplete = priceIsCorrect && quantityIsCorrect && checkoutIsCorrect && discountIsCorrect && demonstrativeIsCorrect;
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
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">円</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 16</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Berapa harga barang ini?</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">これ、いくらですか？</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar memahami harga, menanyakan harga barang, menyebutkan jumlah dan takaran, menjawab pertanyaan kasir, serta membaca papan diskon di toko.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Coins size={14} className="text-[rgb(var(--fp-gold-bright))]" />Harga & angka</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><ShoppingBag size={14} className="text-[rgb(var(--fp-gold-soft))]" />Jumlah barang</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><PackageCheck size={14} className="text-[rgb(var(--fp-gold-soft))]" />Kasir toko</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Percent size={14} className="text-[rgb(var(--fp-gold-soft))]" />Diskon</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><ShoppingCart size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 01</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Uang dan harga</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kenali nominal yen. Harga di bawah digunakan sebagai contoh latihan.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {currencyWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">ANGKA RATUSAN DAN RIBUAN</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {numberWords.map(([number, reading]) => (
              <div key={number} className="rounded-lg border border-white/[0.06] bg-black/15 p-2 text-center">
                <JapaneseVocabularyReading reading={reading} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{number}</JapaneseVocabularyReading>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[9px] leading-5 text-[rgb(var(--fp-muted))]">Perhatikan perubahan bunyi: 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく, 3.000 さんぜん, dan 8.000 はっせん.</p>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan percakapan saat berbelanja</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog disusun orisinal oleh Fude dengan furigana pada kanji. Perhatikan kata tunjuk, harga, jumlah barang, dan pertanyaan kasir.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Menanyakan harga barang" speakers={[speakers.yui, speakers.kenji]} utterances={priceConversation} />
          <IrodoriConversation title="Menanyakan harga barang yang jauh" speakers={[speakers.sota, speakers.akiko]} utterances={demonstrativeConversation} />
          <IrodoriConversation title="Memesan beberapa barang" speakers={[speakers.kenji, speakers.yui]} utterances={quantityConversation} />
          <IrodoriConversation title="Menjawab pertanyaan kasir" speakers={[speakers.akiko, speakers.sota]} utterances={checkoutConversation} />
          <IrodoriConversation title="Memahami tanda diskon" speakers={[speakers.yui, speakers.kenji]} utterances={discountConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 02</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Barang yang biasa dibeli</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {itemWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">HITUNG JUMLAH</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menyebutkan banyak barang</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Gunakan hitungan umum つ atau penghitung 個 untuk menyebut jumlah benda.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {counterWords.map(([jp, reading]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <JapaneseVocabularyReading reading={reading} contentClassName="font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3">
          <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PENGHITUNG 個</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ["1個", "いっこ · ikko"],
              ["2個", "にこ · niko"],
              ["3個", "さんこ · sanko"],
              ["4個", "よんこ · yonko"],
              ["5個", "ごこ · goko"],
              ["6個", "ろっこ · rokko"],
              ["7個", "ななこ · nanako"],
              ["8個", "はっこ · hakko"],
              ["9個", "きゅうこ · kyuuko"],
              ["10個", "じゅっこ · jukko"],
              ["何個", "なんこ · nanko"],
            ].map(([jp, reading]) => (
              <div key={jp} className="rounded-lg border border-white/[0.06] bg-black/15 p-2 text-center"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">{reading}</p></div>
            ))}
          </div>
          <p className="mt-2 text-[9px] leading-5 text-[rgb(var(--fp-muted))]">Untuk berat atau takaran, sebutkan angka lalu satuannya, misalnya 200グラム. Untuk beberapa jenis barang dengan jumlah yang sama, tambahkan ずつ.</p>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Bertanya harga dan jumlah</h2></div>
        {[
          {
            title: "01 · Menanyakan harga benda",
            pattern: "これ／それ／あれ（は）いくらですか？",
            example: <>これ、いくらですか？ ／ あれは、いくらですか？</>,
            romaji: "Kore, ikura desu ka? / Are wa, ikura desu ka?",
            note: "これ menunjuk benda dekat pembicara, それ benda dekat lawan bicara, dan あれ benda yang jauh dari keduanya. いくら berarti berapa harga.",
          },
          {
            title: "02 · Menunjuk benda sebelum kata benda",
            pattern: "この／その／あの + N",
            example: <>このノート、いくらですか？ ／ あのバッグはいくらですか？</>,
            romaji: "Kono nooto, ikura desu ka? / Ano baggu wa ikura desu ka?",
            note: "Jika kata tunjuk langsung diikuti kata benda, gunakan この, その, atau あの. Jangan memakai これノート atau それバッグ.",
          },
          {
            title: "03 · Meminta barang dengan jumlah tertentu",
            pattern: "N を【jumlah】ください ／ お願いします",
            example: <>メロンパンを3つください。／ ノートを2<ruby>個<rt>こ</rt></ruby>お願いします。</>,
            romaji: "Meronpan o mittsu kudasai. / Nooto o niko onegaishimasu.",
            note: "Sebutkan nama barang, jumlah, lalu ください atau お願いします. Untuk berat, gunakan satuan seperti グラム. Gunakan つ atau 個 sesuai benda yang dihitung.",
          },
          {
            title: "04 · Meminta jumlah yang sama untuk setiap jenis",
            pattern: "N と N、【jumlah】ずつお願いします",
            example: <>チョコレートケーキとチーズケーキ、2<ruby>個<rt>こ</rt></ruby>ずつお願いします。</>,
            romaji: "Chokoreeto keeki to chiizukeeki, niko zutsu onegaishimasu.",
            note: "ずつ berarti masing-masing atau setiap jenis mendapat jumlah yang sama. Pada contoh, dua kue cokelat dan dua kue keju.",
          },
          {
            title: "05 · Menjawab pertanyaan kasir",
            pattern: "はい、お願いします ／ いえ、けっこうです ／ だいじょうぶです",
            example: <>温めますか？ → はい、お願いします。／ 袋はどうしますか？ → だいじょうぶです。</>,
            romaji: "Atatamemasu ka? → Hai, onegaishimasu. / Fukuro wa dou shimasu ka? → Daijoubu desu.",
            note: "Gunakan はい、お願いします untuk menerima tawaran. いえ、けっこうです atau だいじょうぶです dapat digunakan untuk menolak dengan sopan. Untuk metode pembayaran, sebutkan ～でお願いします.",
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">PAPAN DISKON</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Memahami harga setelah potongan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Perhatikan istilah yang sering muncul pada label diskon. Semua harga berikut adalah contoh latihan.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {discountSigns.map((item) => (
            <article key={item.id} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
              <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">{item.title}</p>
              <p className="mt-3 text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">TANDA DISKON</p>
              <p className="mt-1 font-mincho text-xl font-bold text-[rgb(var(--fp-gold-bright))]">{item.sign}</p>
              <p className="mt-3 text-[10px] text-[rgb(var(--fp-muted))]">Harga awal: {item.original.toLocaleString("id-ID")} yen</p>
              <p className="mt-1 text-xs font-bold text-emerald-300">Harga akhir: {item.result.toLocaleString("id-ID")} yen</p>
              <p className="mt-2 text-[9px] text-[rgb(var(--fp-muted))]">{item.explanation}</p>
            </article>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            ["～％引き", "パーセントびき", "potongan sekian persen"],
            ["～円引き", "えんびき", "potongan sekian yen"],
            ["半額", "はんがく", "setengah harga"],
            ["値下げ", "ねさげ", "harga diturunkan"],
            ["税込", "ぜいこみ", "sudah termasuk pajak"],
            ["均一", "きんいつ", "harga seragam"],
          ].map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">{reading}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{meaning}</p><IrodoriVocabularyAudioButton word={jp} reading={reading} /></article>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · TANYA HARGA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tanyakan harga barang yang kamu pegang</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu memegang sebuah buku catatan dan ingin tahu harganya.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4 text-center">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">BARANG DI TANGANMU</p>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-pale))]">ノート</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Buku catatan · barang dekat pembicara</p>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Kalimat mana yang tepat untuk bertanya harga?</p>
        <div className="grid gap-2">
          {[
            { key: "this", label: "これ、いくらですか？", meaning: "Yang ini, berapa harganya?" },
            { key: "that", label: "それ、どこですか？", meaning: "Yang itu, di mana?" },
            { key: "far", label: "あれ、なんですか？", meaning: "Yang jauh itu, apa?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={priceSubmitted} aria-pressed={priceChoice === item.key} onClick={() => setPriceChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (priceSubmitted && item.key === "this" ? "border-emerald-500/50 bg-emerald-500/10" : priceSubmitted && priceChoice === item.key ? "border-red-400/50 bg-red-400/10" : priceChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{priceSubmitted ? priceIsCorrect ? "Benar. これ menunjuk benda yang dekat dengan pembicara." : "Belum tepat. Pilih kata tunjuk untuk benda yang sedang kamu pegang." : "Pilih ungkapan yang tepat."}</p>
          {priceSubmitted ? <button type="button" onClick={() => { setPriceChoice(""); setPriceSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!priceChoice} onClick={() => setPriceSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · JUMLAH BARANG</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih pesanan yang benar</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu ingin membeli dua kue cokelat dan dua kue keju.</p></div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3 text-center"><p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">チョコレートケーキ</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Kue cokelat · 2</p></div>
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3 text-center"><p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">チーズケーキ</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Kue keju · 2</p></div>
        </div>
        <div className="grid gap-2">
          {[
            { key: "one-each", label: "チョコレートケーキとチーズケーキ、1個ずつお願いします。", meaning: "Satu masing-masing." },
            { key: "two-each", label: "チョコレートケーキとチーズケーキ、2個ずつお願いします。", meaning: "Dua masing-masing." },
            { key: "four-total", label: "チョコレートケーキとチーズケーキ、4個ずつお願いします。", meaning: "Empat masing-masing." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={quantitySubmitted} aria-pressed={quantityChoice === item.key} onClick={() => setQuantityChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (quantitySubmitted && item.key === "two-each" ? "border-emerald-500/50 bg-emerald-500/10" : quantitySubmitted && quantityChoice === item.key ? "border-red-400/50 bg-red-400/10" : quantityChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{quantitySubmitted ? quantityIsCorrect ? "Benar. 2個ずつ berarti dua untuk setiap jenis." : "Belum tepat. Perhatikan arti ずつ." : "Pilih cara memesan."}</p>
          {quantitySubmitted ? <button type="button" onClick={() => { setQuantityChoice(""); setQuantitySubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!quantityChoice} onClick={() => setQuantitySubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa pesanan</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · KASIR</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Jawab pertanyaan kasir</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kasir menawarkan kantong belanja. Kamu sudah membawa tas sendiri, jadi tidak memerlukan kantong.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">KASIR</p>
          <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">袋は、どうしますか？</p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Bagaimana dengan kantong belanja?</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "bag", label: "はい、お願いします。", meaning: "Ya, tolong." },
            { key: "no-bag", label: "だいじょうぶです。", meaning: "Tidak perlu, terima kasih." },
            { key: "warm", label: "温めてください。", meaning: "Tolong hangatkan." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={checkoutSubmitted} aria-pressed={checkoutChoice === item.key} onClick={() => setCheckoutChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (checkoutSubmitted && item.key === "no-bag" ? "border-emerald-500/50 bg-emerald-500/10" : checkoutSubmitted && checkoutChoice === item.key ? "border-red-400/50 bg-red-400/10" : checkoutChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{checkoutSubmitted ? checkoutIsCorrect ? "Benar. だいじょうぶです dapat menolak tawaran dengan sopan." : "Belum tepat. Pilih ungkapan untuk menyampaikan bahwa kantong tidak diperlukan." : "Pilih jawaban kepada kasir."}</p>
          {checkoutSubmitted ? <button type="button" onClick={() => { setCheckoutChoice(""); setCheckoutSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!checkoutChoice} onClick={() => setCheckoutSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa jawaban</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · DISKON</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Hitung harga setelah potongan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Sebuah barang berharga 500 yen dan mendapat diskon 20%. Berapa harga akhirnya?</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-card-deep))] p-4 text-center">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">DISKON</p>
          <p className="mt-2 font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]">500円</p>
          <p className="mt-1 inline-flex rounded-lg bg-[rgb(var(--fp-accent)/0.15)] px-3 py-1 text-sm font-black text-[rgb(var(--fp-accent))]">20％引き</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "four-hundred", label: "400円" },
            { key: "four-fifty", label: "450円" },
            { key: "four-eighty", label: "480円" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={discountSubmitted} aria-pressed={discountChoice === item.key} onClick={() => setDiscountChoice(item.key)} className={"rounded-xl border p-3 text-center font-mincho text-lg font-bold transition-colors " + (discountSubmitted && item.key === "four-hundred" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : discountSubmitted && discountChoice === item.key ? "border-red-400/50 bg-red-400/10 text-red-200" : discountChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/10 text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback contentClassName="font-mincho text-lg font-bold text-inherit">{item.label}</JapaneseReading></button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{discountSubmitted ? discountIsCorrect ? "Benar. Diskon 20% dari 500 yen adalah 100 yen; harga akhirnya 400 yen." : "Belum tepat. Hitung 20% dari harga awal, lalu kurangi." : "Pilih harga setelah diskon."}</p>
          {discountSubmitted ? <button type="button" onClick={() => { setDiscountChoice(""); setDiscountSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!discountChoice} onClick={() => setDiscountSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa harga</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 05 · KATA TUNJUK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tunjuk barang di dekat staf</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Buku catatan yang ingin kamu tanyakan berada dekat staf toko, bukan dekatmu.</p></div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3 text-center"><p className="font-mincho text-lg text-[rgb(var(--fp-muted))]">これ</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Dekat pembicara</p></div>
          <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.3)] bg-[rgb(var(--fp-gold-soft)/0.1)] p-3 text-center"><p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">それ</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">Dekat lawan bicara</p></div>
          <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3 text-center"><p className="font-mincho text-lg text-[rgb(var(--fp-muted))]">あれ</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Jauh dari keduanya</p></div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Kamu ingin bertanya tentang buku catatan yang berada dekat staf. Pilih kalimat yang tepat.</p>
        <div className="grid gap-2">
          {[
            { key: "kono", label: "このノート、いくらですか？", meaning: "Buku catatan ini (dekat saya), berapa?" },
            { key: "sono", label: "そのノート、いくらですか？", meaning: "Buku catatan itu (dekat Anda), berapa?" },
            { key: "ano", label: "あのノート、いくらですか？", meaning: "Buku catatan yang jauh di sana, berapa?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={demonstrativeSubmitted} aria-pressed={demonstrativeChoice === item.key} onClick={() => setDemonstrativeChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (demonstrativeSubmitted && item.key === "sono" ? "border-emerald-500/50 bg-emerald-500/10" : demonstrativeSubmitted && demonstrativeChoice === item.key ? "border-red-400/50 bg-red-400/10" : demonstrativeChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{demonstrativeSubmitted ? demonstrativeIsCorrect ? "Benar. その dan そのN menunjuk benda yang dekat dengan lawan bicara." : "Belum tepat. Pilih kata tunjuk untuk benda yang dekat dengan lawan bicara." : "Pilih kata tunjuk."}</p>
          {demonstrativeSubmitted ? <button type="button" onClick={() => { setDemonstrativeChoice(""); setDemonstrativeSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!demonstrativeChoice} onClick={() => setDemonstrativeSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa kalimat</button>}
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
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-16", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-16")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, nama toko, harga, barang, dan tanda diskon disusun orisinal oleh Fude. Semua contoh transaksi bersifat fiktif.</p>
    </main>
  );

}
