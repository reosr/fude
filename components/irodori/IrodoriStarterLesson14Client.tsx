"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  RefreshCw,
  Signpost,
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
import type { IrodoriStarterLesson14Data } from "@/components/irodori/data/IrodoriStarterLesson14Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonFourteenClient({ data }: { data: IrodoriStarterLesson14Data }) {
  const {
    speakers,
    facilityConversation,
    phoneConversation,
    positionConversation,
    townConversation,
    streetConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    locationWords,
    facilityWords,
    adjectiveWords,
    signWords,
    shopSigns,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [facilityChoice, setFacilityChoice] = useState("");
  const [facilitySubmitted, setFacilitySubmitted] = useState(false);
  const [locationChoice, setLocationChoice] = useState("");
  const [locationSubmitted, setLocationSubmitted] = useState(false);
  const [impressionChoice, setImpressionChoice] = useState("");
  const [impressionSubmitted, setImpressionSubmitted] = useState(false);
  const [signChoice, setSignChoice] = useState("");
  const [signSubmitted, setSignSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-14");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const facilityIsCorrect = facilitySubmitted && facilityChoice === "toilet";
  const locationIsCorrect = locationSubmitted && locationChoice === "inside";
  const impressionIsCorrect = impressionSubmitted && impressionChoice === "quiet";
  const signIsCorrect = signSubmitted && signChoice === "aoba";
  const activitiesComplete = facilityIsCorrect && locationIsCorrect && impressionIsCorrect && signIsCorrect;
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
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">街</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 14</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Gedungnya besar, ya.</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>大<rt>おお</rt></ruby>きな<ruby>建物<rt>たてもの</rt></ruby>ですね</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar menanyakan letak fasilitas umum, menjelaskan posisi saat menelepon teman, menyampaikan kesan tentang tempat, dan membaca papan jam operasional.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><MapPin size={14} className="text-[rgb(var(--fp-gold-bright))]" />Lokasi fasilitas</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><MessageCircle size={14} className="text-[rgb(var(--fp-gold-bright))]" />Percakapan telepon</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Building2 size={14} className="text-[rgb(var(--fp-gold-soft))]" />Kesan tentang tempat</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Clock3 size={14} className="text-[rgb(var(--fp-gold-bright))]" />Jam operasional</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><Signpost size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 01</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Fasilitas di tempat umum</h2><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Nama fasilitas dan tempat yang mungkin kamu cari saat berada di gedung atau kawasan kota.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {facilityWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan dan pahami percakapan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog orisinal Fude dengan furigana pada kanji. Baca, dengarkan, lalu perhatikan cara bertanya dan menjelaskan lokasi.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Menanyakan letak fasilitas" speakers={[speakers.yui, speakers.kenji]} utterances={facilityConversation} />
          <IrodoriConversation title="Menjelaskan posisi melalui telepon" speakers={[speakers.sota, speakers.akiko]} utterances={phoneConversation} />
          <IrodoriConversation title="Memastikan lokasi saat bertemu" speakers={[speakers.kenji, speakers.yui]} utterances={positionConversation} />
          <IrodoriConversation title="Memberikan kesan tentang tempat" speakers={[speakers.akiko, speakers.sota]} utterances={townConversation} />
          <IrodoriConversation title="Mengomentari kawasan pertokoan" speakers={[speakers.yui, speakers.kenji]} utterances={streetConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 02</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kata posisi</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Gabungkan kata tempat dengan の untuk menjelaskan posisi benda atau seseorang.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {locationWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-2xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA 03</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kata sifat untuk menggambarkan tempat</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {adjectiveWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
          Ingat: きれい adalah KS-な, sedangkan 広い adalah KS-い. 大きい dan 小さい dapat memakai bentuk khusus 大きな dan 小さな saat menerangkan kata benda.
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menanyakan lokasi dan menyampaikan kesan</h2></div>
        {[
          {
            title: "01 · Menanyakan apakah ada fasilitas di dekat sini",
            pattern: "【tempat】に【benda / fasilitas】はありますか？",
            example: <>この<ruby>近<rt>ちか</rt></ruby>くに、ATMはありますか？</>,
            romaji: "Kono chikaku ni, ATM wa arimasu ka?",
            note: "Pola ini digunakan untuk bertanya apakah suatu fasilitas tersedia di sekitar lokasi. Jawaban dapat berupa 「はい、この先にあります」 (Ya, ada di depan sana) atau 「このビルにはありません」 (Tidak ada di gedung ini). Untuk bertanya lokasi secara langsung, gunakan 「Nはどこですか？」 atau 「Nはどこにありますか？」.",
          },
          {
            title: "02 · Menjelaskan posisi seseorang",
            pattern: "N の【posisi】にいます ／ N の【posisi】です",
            example: <>今、<ruby>改札<rt>かいさつ</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>にいます。／ コンビニの<ruby>中<rt>なか</rt></ruby>です。</>,
            romaji: "Ima, kaisatsu no mae ni imasu. / Konbini no naka desu.",
            note: "Sebutkan penanda tempat terlebih dahulu, lalu posisi orang terhadap penanda itu. Contoh posisi: 前 (depan), 後ろ (belakang), 中 (dalam), 横 (samping), 上 (atas), dan 下 (bawah). Bentuk ～です dapat menggantikan ～にいます dalam jawaban singkat.",
          },
          {
            title: "03 · Menyampaikan kesan dengan kata sifat",
            pattern: "ナA-なNですね ／ イA-いNですね",
            example: <><ruby>静<rt>しず</rt></ruby>かな<ruby>公園<rt>こうえん</rt></ruby>ですね。／ <ruby>広<rt>ひろ</rt></ruby>い<ruby>通<rt>とお</rt></ruby>りですね。</>,
            romaji: "Shizuka na kouen desu ne. / Hiroi toori desu ne.",
            note: "kata sifat -na memakai な sebelum kata benda, seperti にぎやかな通り dan きれいな建物. kata sifat -i memakai bentuk い, seperti 広い公園 dan 高いビル. 大きい dan 小さい juga bisa menjadi 大きな dan 小さな. Tambahan ですね membuat komentar terdengar seperti menyampaikan kesan atau mengajak lawan bicara setuju.",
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">PAPAN INFORMASI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Membaca jam operasional</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Contoh papan di bawah bersifat fiktif. Perhatikan rentang jam dan hari libur sebelum berkunjung.</p></div>
        <div className="grid gap-3 md:grid-cols-3">
          {shopSigns.map((sign) => (
            <article key={sign.id} className="rounded-xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))] p-4">
              <div className="flex items-center gap-2"><Clock3 size={15} className="text-[rgb(var(--fp-gold-bright))]"/><p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">{sign.name}</p></div>
              <p className="mt-3 text-[9px] font-black tracking-[0.12em] text-[rgb(var(--fp-gold))]">営業時間</p>
              <JapaneseReading allowIndexFallback romaji={sign.reading} translation={sign.meaning} contentClassName="mt-1 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{sign.hours}</JapaneseReading>
              <div className="mt-3 border-t border-white/[0.06] pt-3">
                <JapaneseReading allowIndexFallback romaji={sign.closedRomaji} translation={sign.closedMeaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-bright))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{sign.closed}</JapaneseReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {signWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · BERTANYA LOKASI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Cari toilet di dalam gedung</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu sedang berada di lobi. Peta sederhana menunjukkan toilet berada di lorong bagian depan.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PETUNJUK LOKASI</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">ロビー</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Lobi</p></div>
            <div className="rounded-lg border border-[rgb(var(--fp-gold-soft)/0.35)] bg-[rgb(var(--fp-gold-soft)/0.1)] p-3"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">トイレ</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">Lorong depan</p></div>
            <div className="rounded-lg border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">ATM</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Sisi belakang</p></div>
          </div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Manakah pertanyaan yang sesuai untuk memastikan apakah toilet tersedia di dekat sini?</p>
        <div className="grid gap-2">
          {[
            { key: "toilet", label: "この近くに、トイレはありますか？", meaning: "Apakah ada toilet di dekat sini?" },
            { key: "where", label: "今、どこにいますか？", meaning: "Sekarang berada di mana?" },
            { key: "impression", label: "大きなトイレですね。", meaning: "Toiletnya besar, ya." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={facilitySubmitted} aria-pressed={facilityChoice === item.key} onClick={() => setFacilityChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (facilitySubmitted && item.key === "toilet" ? "border-emerald-500/50 bg-emerald-500/10" : facilitySubmitted && facilityChoice === item.key ? "border-red-400/50 bg-red-400/10" : facilityChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{facilitySubmitted ? facilityIsCorrect ? "Benar. Gunakan pola この近くに～はありますか untuk menanyakan keberadaan fasilitas." : "Belum tepat. Pilih pertanyaan tentang keberadaan fasilitas." : "Pilih satu pertanyaan."}</p>
          {facilitySubmitted ? <button type="button" onClick={() => { setFacilityChoice(""); setFacilitySubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!facilityChoice} onClick={() => setFacilitySubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · POSISI SAAT INI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Temukan teman melalui telepon</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Akiko sedang berada di dalam minimarket. Pilih kalimat yang paling tepat untuk menjelaskan lokasinya.</p></div>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center"><p className="font-mincho text-base text-[rgb(var(--fp-muted))]">コンビニ</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Minimarket</p></div>
          <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.35)] bg-[rgb(var(--fp-gold-soft)/0.1)] p-3 text-center"><p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">中</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">Di dalam</p></div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center"><p className="font-mincho text-base text-[rgb(var(--fp-muted))]">外</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">Di luar</p></div>
        </div>
        <div className="grid gap-2">
          {[
            { key: "front", label: "コンビニの前にいます。", meaning: "Saya berada di depan minimarket." },
            { key: "inside", label: "コンビニの中にいます。", meaning: "Saya berada di dalam minimarket." },
            { key: "above", label: "コンビニの上にいます。", meaning: "Saya berada di atas minimarket." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={locationSubmitted} aria-pressed={locationChoice === item.key} onClick={() => setLocationChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (locationSubmitted && item.key === "inside" ? "border-emerald-500/50 bg-emerald-500/10" : locationSubmitted && locationChoice === item.key ? "border-red-400/50 bg-red-400/10" : locationChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{locationSubmitted ? locationIsCorrect ? "Benar. Nの中にいます berarti berada di dalam N." : "Belum tepat. Cocokkan kalimat dengan posisi yang ditunjukkan." : "Pilih kalimat yang sesuai."}</p>
          {locationSubmitted ? <button type="button" onClick={() => { setLocationChoice(""); setLocationSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!locationChoice} onClick={() => setLocationSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa lokasi</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · KESAN TENTANG TEMPAT</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih komentar yang cocok</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu diajak mengunjungi taman dengan suasana tenang. Pilih komentar yang sesuai.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4 text-center">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">TEMPAT YANG DIKUNJUNGI</p>
          <p className="mt-3 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]"><ruby>静<rt>しず</rt></ruby>かな<ruby>公園<rt>こうえん</rt></ruby></p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Taman yang tenang, banyak pepohonan dan bangku.</p>
        </div>
        <div className="grid gap-2">
          {[
            { key: "busy", label: "にぎやかな通りですね。", meaning: "Jalan yang ramai, ya." },
            { key: "quiet", label: "静かな公園ですね。", meaning: "Tamannya tenang, ya." },
            { key: "high", label: "高いビルですね。", meaning: "Gedungnya tinggi, ya." },
          ].map((item) => (
            <button key={item.key} type="button" disabled={impressionSubmitted} aria-pressed={impressionChoice === item.key} onClick={() => setImpressionChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (impressionSubmitted && item.key === "quiet" ? "border-emerald-500/50 bg-emerald-500/10" : impressionSubmitted && impressionChoice === item.key ? "border-red-400/50 bg-red-400/10" : impressionChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback translation={item.meaning} contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{item.label}</JapaneseReading>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{impressionSubmitted ? impressionIsCorrect ? "Benar. 静かな公園 memakai KS-な + な sebelum kata benda." : "Belum tepat. Pilih komentar yang menggambarkan taman yang tenang." : "Pilih satu komentar."}</p>
          {impressionSubmitted ? <button type="button" onClick={() => { setImpressionChoice(""); setImpressionSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!impressionChoice} onClick={() => setImpressionSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa komentar</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · JAM OPERASIONAL</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Cari tempat yang masih buka</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Sekarang hari Senin pukul 19.00. Periksa tiga papan informasi di atas, lalu pilih tempat yang masih buka.</p></div>
        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><Clock3 size={15}/> SEKARANG</div>
          <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">月曜日 · 19:00</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Senin · pukul tujuh malam</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { key: "aoba", label: "Pasar Aoba", detail: "Setiap hari · 09.00–21.00" },
            { key: "hana", label: "Kafe Hana", detail: "Selasa–Minggu · 10.00–18.00" },
            { key: "mori", label: "Pusat Informasi Mori", detail: "Setiap hari · 09.00–17.00" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={signSubmitted} aria-pressed={signChoice === item.key} onClick={() => setSignChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (signSubmitted && item.key === "aoba" ? "border-emerald-500/50 bg-emerald-500/10" : signSubmitted && signChoice === item.key ? "border-red-400/50 bg-red-400/10" : signChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">{item.label}</p><p className="mt-1 text-[9px] leading-4 text-[rgb(var(--fp-muted))]">{item.detail}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{signSubmitted ? signIsCorrect ? "Benar. Aoba Market masih buka sampai pukul 21.00 dan tidak libur pada hari Senin." : "Belum tepat. Perhatikan jam tutup serta hari libur setiap tempat." : "Pilih tempat yang masih buka."}</p>
          {signSubmitted ? <button type="button" onClick={() => { setSignChoice(""); setSignSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!signChoice} onClick={() => setSignSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa jam buka</button>}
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
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">Nilai empat kemampuan setelah menyelesaikan praktik, simulasi, dan kuis. </p>
        <div className="mt-4 space-y-3">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]"><span className="mr-2 text-[rgb(var(--fp-gold-bright))]">0{index + 1}</span>{item.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => (
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-14", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-14")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan keempat simulasi dengan tepat, lalu isi keempat penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, nama tempat, dan papan informasi disusun orisinal oleh Fude. Seluruh lokasi dan jadwal dalam latihan bersifat fiktif.</p>
    </main>
  );

}
