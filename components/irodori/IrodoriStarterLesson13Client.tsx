"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BusFront,
  CheckCircle2,
  Clock3,
  Compass,
  MapPin,
  RefreshCw,
  Signpost,
  TrainFront,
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
import type { IrodoriStarterLesson13Data } from "@/components/irodori/data/IrodoriStarterLesson13Data";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};



export default function IrodoriPemulaLessonThirteenClient({ data }: { data: IrodoriStarterLesson13Data }) {
  const {
    busConversation,
    stationConversation,
    commuteConversation,
    directionConversation,
    signConversation,
    speakers,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    transportWords,
    travelWords,
    stationSigns,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [destinationChoice, setDestinationChoice] = useState("");
  const [destinationSubmitted, setDestinationSubmitted] = useState(false);
  const [stationChoice, setStationChoice] = useState("");
  const [stationSubmitted, setStationSubmitted] = useState(false);
  const [routeChoice, setRouteChoice] = useState("");
  const [routeSubmitted, setRouteSubmitted] = useState(false);
  const [signChoice, setSignChoice] = useState("");
  const [signSubmitted, setSignSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-13");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const destinationIsCorrect = destinationSubmitted && destinationChoice === "23";
  const stationIsCorrect = stationSubmitted && stationChoice === "current";
  const routeIsCorrect = routeSubmitted && routeChoice === "correct";
  const signIsCorrect = signSubmitted && signChoice === "east";
  const activitiesComplete = destinationIsCorrect && stationIsCorrect && routeIsCorrect && signIsCorrect;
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
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">IRODORI • PEMULA A1 • PELAJARAN 13</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Apakah bus ini menuju bandara?</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]"><ruby>街<rt>まち</rt></ruby>を<ruby>歩<rt>ある</rt></ruby>く · Berjalan-jalan di kota</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Pelajari cara memastikan tujuan bus atau kereta, memahami pengumuman stasiun, menjelaskan lama perjalanan, meminta petunjuk arah, dan membaca papan informasi transportasi.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><BusFront size={14} className="text-[rgb(var(--fp-gold-bright))]" />Transportasi umum</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><TrainFront size={14} className="text-[rgb(var(--fp-gold-soft))]" />Stasiun & jalur</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Clock3 size={14} className="text-[rgb(var(--fp-gold-soft))]" />Durasi perjalanan</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Signpost size={14} className="text-[rgb(var(--fp-gold-soft))]" />Papan petunjuk</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-bg)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2"><Compass size={16} className="text-[rgb(var(--fp-gold-bright))]" /><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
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
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA PERSIAPAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Jenis transportasi</h2><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kenali nama kendaraan yang umum digunakan untuk bepergian.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {transportWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Dengarkan dan pahami percakapan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Semua dialog disusun khusus untuk latihan Fude. Furigana ditampilkan pada kanji agar mudah dibaca.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Memastikan bus menuju tujuan" speakers={[speakers.yui, speakers.kenji]} utterances={busConversation} />
          <IrodoriConversation title="Memastikan nama stasiun" speakers={[speakers.sota, speakers.akiko]} utterances={stationConversation} />
          <IrodoriConversation title="Menceritakan cara dan lama perjalanan" speakers={[speakers.kenji, speakers.yui]} utterances={commuteConversation} />
          <IrodoriConversation title="Meminta petunjuk menuju tujuan" speakers={[speakers.sota, speakers.akiko]} utterances={directionConversation} />
          <IrodoriConversation title="Membaca papan petunjuk stasiun" speakers={[speakers.yui, speakers.sota]} utterances={signConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KOSAKATA PERJALANAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tempat dan ungkapan transportasi</h2></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {travelWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">PAPAN PETUNJUK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kenali tanda di stasiun</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Papan petunjuk biasanya memakai kata singkat dan arah panah. Pelajari kosakata berikut.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {stationSigns.map((sign) => (
            <article key={sign.jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[rgb(var(--fp-gold-soft)/0.1)] text-lg font-bold text-[rgb(var(--fp-gold-bright))]">{sign.symbol}</span>
              </div>
              <JapaneseVocabularyReading reading={sign.reading} meaning={sign.meaning} contentClassName="mt-2 font-mincho text-xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-muted))]">{sign.jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">KATA KANJI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Arah mata angin dan kata kerja</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["東", "ひがし · higashi", "Timur"],
            ["西", "にし · nishi", "Barat"],
            ["南", "みなみ · minami", "Selatan"],
            ["北", "きた · kita", "Utara"],
            ["会社", "かいしゃ · kaisha", "Perusahaan"],
            ["来ます", "きます · kimasu", "Datang"],
            ["行きます", "いきます · ikimasu", "Pergi"],
            ["乗ります", "のります · norimasu", "Naik kendaraan"],
          ].map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Bertanya dan menjelaskan perjalanan</h2></div>
        {[
          {
            title: "01 · Memastikan tujuan kendaraan",
            pattern: "この【kendaraan】は【tujuan】に行きますか？",
            example: <>このバスは<ruby>空港<rt>くうこう</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか？</>,
            romaji: "Kono basu wa kuukou ni ikimasu ka?",
            note: "Gunakan に untuk menandai tempat tujuan. Jawaban sederhana: 「はい、行きますよ」 (Ya, menuju ke sana) atau 「いいえ、行きません」 (Tidak, tidak menuju ke sana).",
          },
          {
            title: "02 · Memastikan posisi dan pemberhentian",
            pattern: "ここは【tempat】ですか？ ／ 次は【tempat】ですか？",
            example: <>ここは、みどり<ruby>駅<rt>えき</rt></ruby>ですか？ ／ <ruby>次<rt>つぎ</rt></ruby>は、<ruby>中央<rt>ちゅうおう</rt></ruby><ruby>駅<rt>えき</rt></ruby>ですか？</>,
            romaji: "Koko wa, Midori eki desu ka? / Tsugi wa, Chuuou eki desu ka?",
            note: "ここ digunakan untuk memastikan tempat saat ini. 次は digunakan untuk bertanya tentang pemberhentian berikutnya.",
          },
          {
            title: "03 · Menyebutkan alat transportasi",
            pattern: "【kendaraan】で来ます ／ どうやって行きますか？",
            example: <><ruby>電車<rt>でんしゃ</rt></ruby>で<ruby>来<rt>き</rt></ruby>ます。／ バスで<ruby>行<rt>い</rt></ruby>きます。</>,
            romaji: "Densha de kimasu. / Basu de ikimasu.",
            note: "Partikel で menandai sarana atau cara. Untuk berjalan kaki, gunakan bentuk 歩いて. Pertanyaan どうやって行きますか berarti bagaimana cara pergi ke sana?",
          },
          {
            title: "04 · Menyatakan lama perjalanan",
            pattern: "【durasi】ぐらいかかります",
            example: <>30<ruby>分<rt>ぷん</rt></ruby>ぐらいかかります。／ 1<ruby>時間<rt>じかん</rt></ruby>ぐらいかかります。</>,
            romaji: "Sanjuppun gurai kakarimasu. / Ichijikan gurai kakarimasu.",
            note: "どのぐらいかかりますか menanyakan berapa lama waktu yang diperlukan. ぐらい berarti kira-kira; 時間 untuk jam sebagai durasi, 分 untuk menit.",
          },
          {
            title: "05 · Naik dan turun kendaraan",
            pattern: "【tempat】で【kendaraan】に乗ります ／ 【kendaraan】を降ります",
            example: <>ここから、7<ruby>番<rt>ばん</rt></ruby>のバスに<ruby>乗<rt>の</rt></ruby>ります。／ <ruby>中央駅前<rt>ちゅうおうえきまえ</rt></ruby>でバスを<ruby>降<rt>お</rt></ruby>ります。</>,
            romaji: "Koko kara, nanaban no basu ni norimasu. / Chuuou ekimae de basu o orimasu.",
            note: "に dipakai bersama 乗ります untuk kendaraan yang dinaiki. を dipakai bersama 降ります untuk kendaraan yang ditinggalkan. で menandai tempat naik atau turun.",
          },
          {
            title: "06 · Menyebutkan titik awal dan akhir",
            pattern: "【tempat awal】から【tempat tujuan】まで",
            example: <>ここから<ruby>図書館<rt>としょかん</rt></ruby>まで、バスで<ruby>行<rt>い</rt></ruby>きます。</>,
            romaji: "Koko kara toshokan made, basu de ikimasu.",
            note: "から berarti dari dan menunjukkan titik awal. まで berarti sampai dan menunjukkan batas tujuan atau titik akhir perjalanan.",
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

      <InFeedAd slot={2} />
<section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 01 · TUJUAN KENDARAAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih bus yang benar</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu ingin pergi ke akuarium. Informasi di halte menunjukkan bahwa bus nomor 23 menuju akuarium.</p></div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><BusFront size={15}/> INFORMASI HALTE</div>
          <p className="mt-3 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]"><ruby>水族館<rt>すいぞくかん</rt></ruby> 行き</p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Tujuan: Akuarium · Bus: 23番</p>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Bus nomor berapa yang harus kamu naiki?</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { key: "12", label: "12番のバス" },
            { key: "23", label: "23番のバス" },
            { key: "35", label: "35番のバス" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={destinationSubmitted} aria-pressed={destinationChoice === item.key} onClick={() => setDestinationChoice(item.key)} className={"rounded-xl border px-3 py-3 text-sm font-bold transition-colors " + (destinationSubmitted && item.key === "23" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : destinationSubmitted && destinationChoice === item.key ? "border-red-400/50 bg-red-400/10 text-red-200" : destinationChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]")}>{item.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{destinationSubmitted ? destinationIsCorrect ? "Benar. Bus nomor 23 menuju akuarium." : "Belum tepat. Perhatikan kembali informasi halte." : "Pilih satu nomor bus."}</p>
          {destinationSubmitted ? <button type="button" onClick={() => { setDestinationChoice(""); setDestinationSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!destinationChoice} onClick={() => setDestinationSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 02 · NAMA STASIUN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Tanyakan posisi sekarang</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Pengumuman di kereta terdengar kurang jelas. Kamu ingin memastikan stasiun tempat kereta berhenti sekarang.</p></div>
        <div className="rounded-xl border border-white/[0.06] bg-black/15 p-4">
          <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-gold-bright))]">PENGUMUMAN KERETA</p>
          <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">「まもなく、みどり駅です。」</p>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Sebentar lagi, Stasiun Midori.</p>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Kalimat mana yang tepat untuk memastikan lokasi saat ini?</p>
        <div className="grid gap-2">
          {[
            { key: "current", label: "ここは、どこですか？", meaning: "Sekarang ini tempat apa?" },
            { key: "next", label: "次は、どこですか？", meaning: "Pemberhentian berikutnya apa?" },
            { key: "time", label: "どのぐらい、かかりますか？", meaning: "Berapa lama waktu yang diperlukan?" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={stationSubmitted} aria-pressed={stationChoice === item.key} onClick={() => setStationChoice(item.key)} className={"rounded-xl border p-3 text-left transition-colors " + (stationSubmitted && item.key === "current" ? "border-emerald-500/50 bg-emerald-500/10" : stationSubmitted && stationChoice === item.key ? "border-red-400/50 bg-red-400/10" : stationChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)]" : "border-white/[0.07] bg-black/10")}>
              <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]">{item.label}</p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{stationSubmitted ? stationIsCorrect ? "Benar. ここは digunakan untuk memastikan tempat saat ini." : "Belum tepat. Bedakan lokasi saat ini dengan pemberhentian berikutnya." : "Pilih ungkapan yang tepat."}</p>
          {stationSubmitted ? <button type="button" onClick={() => { setStationChoice(""); setStationSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!stationChoice} onClick={() => setStationSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 03 · PETUNJUK RUTE</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Temukan rute ke perpustakaan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Mulai dari halte di depan stasiun. Pilih petunjuk yang sesuai dengan informasi pada dialog.</p></div>
        <div className="rounded-xl border border-white/[0.06] bg-black/15 p-4">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><span>HALTE STASIUN</span><span className="text-[rgb(var(--fp-muted))]">TUJUAN: 図書館</span></div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center">
            <div className="min-w-[86px] rounded-lg border border-[rgb(var(--fp-gold-soft)/0.3)] bg-[rgb(var(--fp-gold-soft)/0.1)] p-2"><MapPin size={15} className="mx-auto text-[rgb(var(--fp-gold-bright))]"/><p className="mt-1 text-[10px] text-[rgb(var(--fp-gold-pale))]">ここ</p></div>
            <span className="text-[rgb(var(--fp-gold-bright))]">→</span>
            <div className="min-w-[86px] rounded-lg border border-white/[0.08] bg-white/[0.03] p-2"><BusFront size={15} className="mx-auto text-[rgb(var(--fp-muted))]"/><p className="mt-1 text-[10px] text-[rgb(var(--fp-gold-pale))]">7番バス</p></div>
            <span className="text-[rgb(var(--fp-gold-bright))]">→</span>
            <div className="min-w-[86px] rounded-lg border border-white/[0.08] bg-white/[0.03] p-2"><MapPin size={15} className="mx-auto text-[rgb(var(--fp-muted))]"/><p className="mt-1 text-[10px] text-[rgb(var(--fp-gold-pale))]">中央駅前</p></div>
            <span className="text-[rgb(var(--fp-gold-bright))]">→</span>
            <div className="min-w-[86px] rounded-lg border border-white/[0.08] bg-white/[0.03] p-2"><Compass size={15} className="mx-auto text-[rgb(var(--fp-muted))]"/><p className="mt-1 text-[10px] text-[rgb(var(--fp-gold-pale))]">徒歩5分</p></div>
          </div>
        </div>
        <p className="text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">Petunjuk mana yang benar?</p>
        <div className="grid gap-2">
          {[
            { key: "wrong-a", label: "12番のバスに乗って、水族館前で降ります。" },
            { key: "correct", label: "7番のバスに乗って、中央駅前で降ります。それから歩きます。" },
            { key: "wrong-b", label: "電車に乗って、空港で降ります。" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={routeSubmitted} aria-pressed={routeChoice === item.key} onClick={() => setRouteChoice(item.key)} className={"rounded-xl border p-3 text-left font-mincho text-sm leading-6 transition-colors " + (routeSubmitted && item.key === "correct" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-100" : routeSubmitted && routeChoice === item.key ? "border-red-400/50 bg-red-400/10 text-red-100" : routeChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/10 text-[rgb(var(--fp-muted))]")}>{item.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{routeSubmitted ? routeIsCorrect ? "Benar. Naik bus 7, turun di depan Stasiun Chuo, lalu berjalan kaki." : "Belum tepat. Cocokkan nomor bus dan tempat turun dengan petunjuk." : "Pilih satu rute."}</p>
          {routeSubmitted ? <button type="button" onClick={() => { setRouteChoice(""); setRouteSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!routeChoice} onClick={() => setRouteSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa rute</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">SIMULASI 04 · PAPAN PETUNJUK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Cari pintu keluar timur</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Kamu ingin keluar dari stasiun melalui sisi timur. Pilih papan petunjuk yang harus diikuti.</p></div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { jp: "西口", meaning: "Barat", reading: "Nishiguchi" },
            { jp: "東口", meaning: "Timur", reading: "Higashiguchi" },
            { jp: "北口", meaning: "Utara", reading: "Kitaguchi" },
          ].map((item) => (
            <div key={item.jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-center">
              <p className="font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]"><JapaneseReading allowIndexFallback>{item.jp}</JapaneseReading></p>
              <p className="mt-1 text-[9px] text-[rgb(var(--fp-gold-bright))]">{item.reading}</p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: "west", label: "西口" },
            { key: "east", label: "東口" },
            { key: "north", label: "北口" },
          ].map((item) => (
            <button key={item.key} type="button" disabled={signSubmitted} aria-pressed={signChoice === item.key} onClick={() => setSignChoice(item.key)} className={"rounded-xl border py-3 font-mincho text-base font-bold transition-colors " + (signSubmitted && item.key === "east" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : signSubmitted && signChoice === item.key ? "border-red-400/50 bg-red-400/10 text-red-200" : signChoice === item.key ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.07] bg-black/10 text-[rgb(var(--fp-muted))]")}>{item.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[10px] text-[rgb(var(--fp-muted))]">{signSubmitted ? signIsCorrect ? "Benar. 東口 berarti pintu keluar timur." : "Belum tepat. Ingat, 東 berarti timur." : "Pilih papan petunjuk."}</p>
          {signSubmitted ? <button type="button" onClick={() => { setSignChoice(""); setSignSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]"><RefreshCw size={12}/>Ulangi</button> : <button type="button" disabled={!signChoice} onClick={() => setSignSubmitted(true)} className="fude-btn px-4 py-2 text-xs font-bold">Periksa tanda</button>}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">LATIHAN PRAKTIK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Periksa pemahaman dasar</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab enam pertanyaan. Untuk membuka evaluasi akhir, seluruh jawaban praktik perlu benar.</p></div>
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
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">Nilai lima kemampuan setelah menyelesaikan praktik dan kuis. </p>
        <div className="mt-4 space-y-3">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]"><span className="mr-2 text-[rgb(var(--fp-gold-bright))]">0{index + 1}</span>{item.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => (
                  <button key={option.value} type="button" aria-pressed={ratings[item.id] === option.value} onClick={() => { const next = { ...ratings, [item.id]: option.value }; setRatings(next); saveIrodoriSelfEvaluation("starter-13", next); }} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (ratings[item.id] === option.value ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/>Pelajaran selesai</span> : <button type="button" onClick={() => completeIrodoriLesson("starter-13")} disabled={!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated} className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"><CheckCircle2 size={15}/>Tandai pelajaran selesai</button>}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !activitiesComplete || !canDosRated) && <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan keempat simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, nama tempat, nomor bus, dan situasi latihan disusun orisinal oleh Fude. Contoh rute bersifat fiktif.</p>
    </main>
  );

}
