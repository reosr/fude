"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Users,
} from "lucide-react";
import IrodoriConversation, { type IrodoriSpeaker, type IrodoriUtterance } from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import InFeedAd from "@/components/InFeedAd";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

type Simulation = {
  title: string;
  heading: string;
  prompt: string;
  japanese: ReactNode;
  translation: string;
  options: { key: string; label: string; meaning: string }[];
  answer: string;
  explanation: string;
};

type LessonData = {
  speakers: Record<string, IrodoriSpeaker>;
  lessonId: string;
  greetingConversation: IrodoriUtterance[];
  casualGreetingConversation: IrodoriUtterance[];
  recentLifeConversation: IrodoriUtterance[];
  arrivalConversation: IrodoriUtterance[];
  activityConversation: IrodoriUtterance[];
  canDos: { id: string; text: string }[];
  ratingOptions: { value: IrodoriRating; label: string }[];
  practiceTasks: Task[];
  quizQuestions: Task[];
  simulations: Simulation[];
  vocabulary: [string, string, string][];
  kanjiWords: [string, string, string][];
};

export default function IrodoriElementaryOneLessonOneClient({
  data,
}: {
  data: LessonData;
}) {
  const {
    speakers,
    lessonId,
    greetingConversation,
    casualGreetingConversation,
    recentLifeConversation,
    arrivalConversation,
    activityConversation,
    canDos,
    ratingOptions,
    practiceTasks,
    quizQuestions,
    simulations,
    vocabulary,
    kanjiWords,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [simulationChoices, setSimulationChoices] = useState<Record<number, string>>({});
  const [simulationChecked, setSimulationChecked] = useState<Record<number, boolean>>({});
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});

  const isCompleted = progress.completedLessons.includes(lessonId);
  const visibleRatings = {
    ...(progress.selfEvaluations[lessonId] ?? {}),
    ...ratings,
  };
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;

  const simulationsComplete = simulations.every(
    (task, index) => simulationChecked[index] && simulationChoices[index] === task.answer
  );
  const canDosRated = canDos.every((item) => visibleRatings[item.id] !== undefined);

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
        href="/irodori/elementary-1"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
      >
        <ArrowLeft size={15} /> Kembali ke Dasar 1
      </Link>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-success-border)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-success)/0.08)]">仕</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-success))]">IRODORI • DASAR 1 A2 • PELAJARAN 01</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya bekerja di restoran.</h1>
          <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-success))]"><ruby>レストラン<rt>れすとらん</rt></ruby>で<ruby>働<rt>はたら</rt></ruby>いています</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Berlatih menyapa orang yang lama tidak ditemui, menceritakan kabar terkini, menjelaskan kegiatan saat ini, serta bertanya tentang durasi dan kesan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Users size={14} className="text-[rgb(var(--fp-success))]" />Sapaan & kabar</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Clock3 size={14} className="text-[rgb(var(--fp-success))]" />Durasi waktu</span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><BriefcaseBusiness size={14} className="text-[rgb(var(--fp-success))]" />Kegiatan & pekerjaan</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4 md:p-5">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-[rgb(var(--fp-success))]" />
          <h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2>
        </div>
        <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Tiga target pertama mengikuti sasaran komunikasi utama pelajaran resmi. Dua target berikutnya merupakan latihan penguatan Fude.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {canDos.map((item, index) => (
            <article key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3">
              <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-success))]">{index < 3 ? "TARGET KOMUNIKASI UTAMA" : "LATIHAN PENGUATAN"} · 0{index + 1}</p>
              <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-text))]">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">KOSAKATA</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Sapaan, keadaan, dan kegiatan</h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Pelajari kata yang digunakan untuk menyapa kembali, menjelaskan durasi, dan membicarakan kegiatan sehari-hari.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {vocabulary.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">{jp}</p>
              <p className="mt-1 text-[9px] text-[rgb(var(--fp-success))]">{reading}</p>
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{meaning}</p>
              <IrodoriVocabularyAudioButton word={jp} reading={reading} />
            </article>
          ))}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">DIALOG 01–05</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Bertemu kembali dan bertukar kabar</h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Dialog dibuat orisinal oleh Fude. Perhatikan kapan bentuk sopan atau kasual digunakan, serta bagaimana menjelaskan keadaan sekarang.</p>
        </div>
        <div className="space-y-4">
          <IrodoriConversation title="Menyapa kenalan setelah lama tidak bertemu" speakers={[speakers.yui, speakers.akiko]} utterances={greetingConversation} />
          <IrodoriConversation title="Sapaan kasual antar teman dekat" speakers={[speakers.sota, speakers.kenji]} utterances={casualGreetingConversation} />
          <IrodoriConversation title="Menanyakan durasi tinggal dan keadaan" speakers={[speakers.akiko, speakers.sota]} utterances={recentLifeConversation} />
          <IrodoriConversation title="Menanyakan kapan seseorang datang" speakers={[speakers.yui, speakers.akiko]} utterances={arrivalConversation} />
          <IrodoriConversation title="Menjelaskan kegiatan dan kesan" speakers={[speakers.kenji, speakers.yui]} utterances={activityConversation} />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">TATA BAHASA</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Menyampaikan kabar dan kegiatan saat ini</h2>
        </div>
        {[
          {
            title: "01 · Bentuk sopan dan kasual",
            pattern: "お久しぶりです。／ 久しぶり。",
            example: <>お<ruby>元気<rt>げんき</rt></ruby>ですか？ ／ <ruby>元気<rt>げんき</rt></ruby>？</>, romaji: "Ogenki desu ka? / Genki?",
            note: "Bentuk sopan memakai です／ます dan sesuai untuk orang yang belum dekat atau situasi formal. Bentuk kasual sering dipakai di antara teman dekat dan keluarga. Pada tahap ini, utamakan kemampuan memahami keduanya dan menggunakan bentuk sopan dengan tepat.",
          },
          {
            title: "02 · Menyatakan durasi dengan ～になります",
            pattern: "Durasi + になります",
            example: <><ruby>日本<rt>にほん</rt></ruby>に<ruby>来<rt>き</rt></ruby>て、<ruby>一年<rt>いちねん</rt></ruby>になります。</>, romaji: "Nihon ni kite, ichinen ni narimasu.",
            note: "Pola ini menyatakan waktu yang sudah berlalu sejak suatu awal kejadian. Contoh: 一年になります (sudah satu tahun), 半年になります (sudah enam bulan), dan 三か月になります (sudah tiga bulan).",
          },
          {
            title: "03 · Menyebut waktu lampau",
            pattern: "去年／先月／先週 + (、) + V-ました",
            example: <><ruby>去年<rt>きょねん</rt></ruby>の<ruby>四月<rt>しがつ</rt></ruby>に<ruby>来<rt>き</rt></ruby>ました。／ <ruby>先月<rt>せんげつ</rt></ruby>、<ruby>来<rt>き</rt></ruby>ました。</>, romaji: "Kyonen no shigatsu ni kimashita. / Sengetsu, kimashita.",
            note: "Untuk menyebut kapan suatu kejadian terjadi, gunakan bentuk lampau. Kata 去年, 先月, dan 先週 biasanya tidak diikuti partikel に. Nama bulan atau tanggal tertentu dapat memakai に, seperti 四月に来ました.",
          },
          {
            title: "04 · V-ています untuk keadaan atau kegiatan saat ini",
            pattern: "Kata kerja bentuk て + います",
            example: <><ruby>日本語<rt>にほんご</rt></ruby>を<ruby>勉強<rt>べんきょう</rt></ruby>しています。／ レストランで<ruby>働<rt>はたら</rt></ruby>いています。</>, romaji: "Nihongo o benkyou shite imasu. / Resutoran de hataraite imasu.",
            note: "Pola V-ています dapat menjelaskan kegiatan yang sedang menjadi rutinitas atau keadaan seseorang saat ini. Misalnya, belajar bahasa Jepang, bekerja, atau bersekolah.",
          },
          {
            title: "05 · Menyampaikan kesan dengan でも",
            pattern: "S1。でも、S2。",
            example: <><ruby>忙<rt>いそが</rt></ruby>しいです。でも、<ruby>楽<rt>たの</rt></ruby>しいです。</>, romaji: "Isogashii desu. Demo, tanoshii desu.",
            note: "でも berarti “tetapi”. Gunakan saat ingin menyambungkan dua keadaan yang memiliki sisi berbeda, misalnya sibuk tetapi menyenangkan.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-sm font-bold tracking-[0.02em] text-[rgb(var(--fp-success))]">{item.title}</p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p>
            <p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-success))]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{item.example}</JapaneseReading></p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading></p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">KANJI DAN KATA PENTING</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kenali tulisan yang sering muncul</h2>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {kanjiWords.map(([jp, reading, meaning]) => (
            <article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
              <JapaneseVocabularyReading
                reading={reading}
                meaning={meaning}
                contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-success))]"
                romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-muted))]"
                translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
              >
                {jp}
              </JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">SIMULASI INTERAKTIF</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Gunakan ungkapan dalam situasi</h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Selesaikan lima situasi ini dengan memilih respons yang paling sesuai. Setiap situasi harus dijawab benar.</p>
        </div>
        {simulations.map((task, index) => {
          const selected = simulationChoices[index];
          const isCorrect = simulationChecked[index] && selected === task.answer;
          const isWrong = simulationChecked[index] && selected !== task.answer;
          return (
            <article key={task.title} className="space-y-3 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
              <div>
                <p className="text-[9px] font-black tracking-[0.18em] text-[rgb(var(--fp-success))]">{task.title}</p>
                <h3 className="mt-1 text-base font-black text-[rgb(var(--fp-gold-pale))]">{task.heading}</h3>
                <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></p>
              </div>
              <div className="rounded-xl border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
                <p className="font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.japanese}</JapaneseReading></p>
                <p className="mt-1 text-[10px] text-[rgb(var(--fp-success))]">{task.translation}</p>
              </div>
              <div className="grid gap-2">
                {task.options.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    disabled={Boolean(isCorrect)}
                    aria-pressed={selected === option.key}
                    onClick={() => {
                      setSimulationChoices((current) => ({ ...current, [index]: option.key }));
                      setSimulationChecked((current) => ({ ...current, [index]: false }));
                    }}
                    className={"rounded-xl border p-3 text-left transition-colors " + (
                      isCorrect && option.key === task.answer
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : isWrong && selected === option.key
                          ? "border-red-400/50 bg-red-400/10"
                          : selected === option.key
                            ? "border-[rgb(var(--fp-success)/0.6)] bg-[rgb(var(--fp-success-border)/0.15)]"
                            : "border-white/[0.07] bg-black/10"
                    )}
                  >
                    <p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></p>
                    <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{option.meaning}</p>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p role="status" aria-live="polite" className="text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  {isCorrect
                    ? "Benar. " + task.explanation
                    : isWrong
                      ? "Belum tepat. Coba pilih jawaban lain."
                      : "Pilih satu jawaban, lalu periksa."}
                </p>
                <button
                  type="button"
                  disabled={!selected || Boolean(isCorrect)}
                  onClick={() => setSimulationChecked((current) => ({ ...current, [index]: true }))}
                  className="rounded-lg bg-[rgb(var(--fp-success-border))] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[rgb(var(--fp-success-card))] disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]"
                >
                  {isCorrect ? "Selesai" : "Periksa"}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">LATIHAN PRAKTIK</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Periksa pemahaman dasar</h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab enam pertanyaan. Seluruh jawaban praktik harus benar untuk membuka evaluasi akhir.</p>
        </div>
        <div className="space-y-3">
          {practiceTasks.map((task, index) => {
            const selected = practiceAnswers[index];
            const isCorrect = selected === task.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-success))]">LATIHAN {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {task.options.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      disabled={practiceSubmitted}
                      aria-pressed={selected === option.key}
                      onClick={() => setPracticeAnswers((current) => ({ ...current, [index]: option.key }))}
                      className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (
                        practiceSubmitted && option.key === task.answer
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : practiceSubmitted && selected === option.key
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected === option.key
                              ? "border-[rgb(var(--fp-success)/0.6)] bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-gold-pale))]"
                              : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]"
                      )}
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  ))}
                </div>
                {practiceSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                    <span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {practiceSubmitted
              ? "Hasil praktik: " + practiceScore + " dari " + practiceTasks.length + " benar."
              : Object.keys(practiceAnswers).length + " dari " + practiceTasks.length + " pertanyaan dijawab."}
          </p>
          {practiceSubmitted ? (
            <button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-success)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-success))]">
              <RefreshCw size={13} /> Ulangi praktik
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPracticeSubmitted(true)}
              disabled={Object.keys(practiceAnswers).length !== practiceTasks.length}
              className="rounded-lg bg-[rgb(var(--fp-success-border))] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]"
            >
              Periksa praktik
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">KUIS</p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">10 pertanyaan pemahaman</h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab seluruh pertanyaan sebelum memeriksa hasilnya.</p>
        </div>
        <div className="space-y-3">
          {quizQuestions.map((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-success))]">SOAL {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      disabled={quizSubmitted}
                      aria-pressed={selected === option.key}
                      onClick={() => setAnswers((current) => ({ ...current, [index]: option.key }))}
                      className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (
                        quizSubmitted && option.key === question.answer
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : quizSubmitted && selected === option.key
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected === option.key
                              ? "border-[rgb(var(--fp-success)/0.6)] bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-gold-pale))]"
                              : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]"
                      )}
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  ))}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                    <span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span>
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
              ? "Nilai kuis: " + score + " dari " + quizQuestions.length + " benar."
              : Object.keys(answers).length + " dari " + quizQuestions.length + " pertanyaan dijawab."}
          </p>
          {quizSubmitted ? (
            <button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-success)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-success))]">
              <RefreshCw size={13} /> Ulangi kuis
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={Object.keys(answers).length !== quizQuestions.length}
              className="rounded-lg bg-[rgb(var(--fp-success-border))] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-success)/0.25)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-5 md:p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-[rgb(var(--fp-success))]" />
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">CEK TARGET KOMUNIKASI</p>
        </div>
        <h2 className="mt-2 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Nilai kemampuanmu</h2>
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">Selesaikan praktik, lima simulasi, dan kuis sebelum menilai kemampuan. </p>
        <div className="mt-4 space-y-3">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]">
                <span className="mr-2 text-[rgb(var(--fp-success))]">{String(index + 1).padStart(2, "0")}</span>
                {item.text}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    disabled={!quizSubmitted || !practiceIsCorrect || !simulationsComplete}
                    aria-pressed={visibleRatings[item.id] === option.value}
                    onClick={() => {
                      const next = { ...visibleRatings, [item.id]: option.value };
                      setRatings(next);
                      saveIrodoriSelfEvaluation(lessonId, next);
                    }}
                    className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 " + (
                      visibleRatings[item.id] === option.value
                        ? "border-[rgb(var(--fp-success)/0.6)] bg-[rgb(var(--fp-success-border)/0.2)] text-[rgb(var(--fp-success))]"
                        : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]"
                    )}
                  >
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 size={15} /> Pelajaran selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => completeIrodoriLesson(lessonId)}
              disabled={!quizSubmitted || !practiceIsCorrect || !simulationsComplete || !canDosRated}
              className="inline-flex items-center gap-2 rounded-xl bg-[rgb(var(--fp-success-border))] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[rgb(var(--fp-success-card))] disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]"
            >
              <CheckCircle2 size={15} /> Tandai pelajaran selesai
            </button>
          )}
          <Link
            href="/irodori/elementary-1"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-success)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
          >
            Daftar pelajaran <ArrowLeft size={15} className="rotate-180" />
          </Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !simulationsComplete || !canDosRated) && (
          <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.
          </p>
        )}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Dialog, tokoh, dan situasi latihan dibuat orisinal oleh Fude. Materi ini dirancang sebagai latihan bahasa dan bukan panduan kerja.
      </p>
    </main>
  );
}
