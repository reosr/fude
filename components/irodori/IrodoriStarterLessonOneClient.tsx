"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Compass,
  MessageCircle,
  Sparkles} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriStarterLessonOneData } from "@/components/irodori/data/IrodoriStarterLessonOneData";
import InFeedAd from "@/components/InFeedAd";

function renderJapaneseOption(option: string) {
  switch (option) {
    case "お先に失礼します":
      return (
        <>
          お<ruby>先<rt>さき</rt></ruby>に
          <ruby>失礼<rt>しつれい</rt></ruby>します
        </>
      );
    case "お疲れさまでした":
      return (
        <>
          お<ruby>疲<rt>つか</rt></ruby>れさまでした
        </>
      );
    default:
      return option;
  }
}

export default function IrodoriPemulaLessonOneClient({ data }: { data: IrodoriStarterLessonOneData }) {
  const {
    speakers,
    morningGreetings,
    casualMorningGreetings,
    daytimeGreetings,
    eveningGreetings,
    leavingConversation,
    friendFarewellConversation,
    nightFarewellConversation,
    thanksConversation,
    thanksWithSumimasenConversation,
    apologyConversation,
    casualApologyConversation,
    situationQuestions,
    stickerQuestions,
    vocabulary,
    canDos,
    canDoRatingOptions,
    hiraganaWords,
  } = data;
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [situationAnswers, setSituationAnswers] = useState<Record<number, string>>({});
  const [situationQuizSubmitted, setSituationQuizSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const canDoRatings = progress.selfEvaluations["starter-01"] ?? {};
  const isLessonCompleted = progress.completedLessons.includes("starter-01");

  const answeredCount = Object.keys(answers).length;
  const score = stickerQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const situationAnsweredCount = Object.keys(situationAnswers).length;
  const situationScore = situationQuestions.filter(
    (question, index) => situationAnswers[index] === question.answer
  ).length;

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const resetSituationQuiz = () => {
    setSituationAnswers({});
    setSituationQuizSubmitted(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <div className="pointer-events-none fixed left-3 top-3 z-[55] md:hidden">
        <Link
          href="/irodori/starter"
          aria-label="Kembali ke daftar pelajaran"
          title="Kembali ke daftar pelajaran"
          className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-deep)/0.95)] px-3 text-[11px] font-semibold text-[rgb(var(--fp-gold-pale))] shadow-lg shadow-black/25 backdrop-blur-md transition-colors hover:border-[rgb(var(--fp-gold-bright)/0.6)] hover:bg-[rgb(var(--fp-card-deep))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold-bright)/0.5)]"
        >
          <ArrowLeft size={14} className="text-[rgb(var(--fp-gold-bright))]" />
          Kembali
        </Link>
      </div>
      <div className="hidden items-center justify-between gap-3 md:flex">
        <Link
          href="/irodori/starter"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
        >
          <ArrowLeft size={15} />
          Kembali
        </Link>
        <span className="rounded-full border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[rgb(var(--fp-gold-bright))]">
          PEMULA • A1
        </span>
      </div>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-6 -top-10 select-none font-mincho text-[190px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">
          挨
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 01 • MULAI BERBICARA BAHASA JEPANG
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 1
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Selamat pagi!</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            おはようございます
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar menyapa, berpamitan, berterima kasih, dan meminta maaf
            melalui ungkapan sederhana yang bisa langsung digunakan sehari-hari.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              Dialog dengan 2 tokoh
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              Kuis pemahaman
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
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menyapa saat bertemu
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Sapaan Jepang berubah mengikuti waktu saat bertemu. Pada pagi hari,
          gunakan おはようございます dalam situasi sopan dan おはよう kepada
          teman dekat. Pada siang hari gunakan こんにちは, sedangkan pada malam
          hari saat bertemu gunakan こんばんは.
        </p>
        <IrodoriConversation
          title="Percakapan A · Pagi hari (sopan)"
          speakers={speakers}
          utterances={morningGreetings}
        />
        <IrodoriConversation
          title="Percakapan B · Pagi hari (akrab)"
          speakers={speakers}
          utterances={casualMorningGreetings}
        />
        <IrodoriConversation
          title="Percakapan C · Bertemu pada siang hari"
          speakers={speakers}
          utterances={daytimeGreetings}
        />
        <IrodoriConversation
          title="Percakapan D · Bertemu pada malam hari"
          speakers={speakers}
          utterances={eveningGreetings}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">PAGI</p>
            <p className="mt-1 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">おはよう</p>
            <p className="text-[10px] text-[rgb(var(--fp-muted))]">おはようございます lebih sopan.</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">SIANG</p>
            <p className="mt-1 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">こんにちは</p>
            <p className="text-[10px] text-[rgb(var(--fp-muted))]">Sapaan umum pada siang hari.</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">MALAM</p>
            <p className="mt-1 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">こんばんは</p>
            <p className="text-[10px] text-[rgb(var(--fp-muted))]">Sapaan saat bertemu pada malam hari.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-bright))]">
            <Compass size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Berpamitan saat pulang
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Dalam situasi kerja, orang yang pulang lebih dahulu dapat mengatakan
          <ruby>お先<rt>おさき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します.
          Rekan yang masih tinggal dapat membalas dengan
          お<ruby>疲<rt>つか</rt></ruby>れさまでした.
        </p>
        <IrodoriConversation
          title="Percakapan A · Pulang lebih dahulu dari tempat kerja"
          speakers={speakers}
          utterances={leavingConversation}
        />
        <IrodoriConversation
          title="Percakapan B · Berpisah dengan teman"
          speakers={speakers}
          utterances={friendFarewellConversation}
        />
        <IrodoriConversation
          title="Percakapan C · Sebelum tidur"
          speakers={speakers}
          utterances={nightFarewellConversation}
        />
        <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Ingat perbedaannya</p>
          <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            じゃあ、また dan またね cocok untuk perpisahan santai.
            お<ruby>先<rt>さき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します
            digunakan saat meninggalkan tempat kerja lebih dahulu. おやすみなさい
            diucapkan sebelum tidur, bukan sebagai sapaan ketika baru bertemu.
          </p>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-success))]">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Berterima kasih dan meminta maaf
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          ありがとうございます adalah ucapan terima kasih yang sopan.
          すみません dapat menyampaikan permintaan maaf, menarik perhatian,
          atau rasa terima kasih saat menerima bantuan. ごめんね lebih akrab
          dan digunakan kepada orang yang dekat.
        </p>
        <IrodoriConversation
          title="Percakapan A · Menerima sesuatu"
          speakers={speakers}
          utterances={thanksConversation}
        />
        <IrodoriConversation
          title="Percakapan B · Menerima bantuan dengan sopan"
          speakers={speakers}
          utterances={thanksWithSumimasenConversation}
        />
        <IrodoriConversation
          title="Percakapan C · Meminta maaf dengan sopan"
          speakers={speakers}
          utterances={apologyConversation}
        />
        <IrodoriConversation
          title="Percakapan D · Meminta maaf kepada teman"
          speakers={speakers}
          utterances={casualApologyConversation}
        />
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Memahami stiker pesan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Stiker pada aplikasi pesan sering memakai ungkapan singkat. Pilih
          makna yang paling sesuai untuk setiap pesan.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {stickerQuestions.map((question, index) => (
            <article
              key={question.sticker}
              className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-black tracking-widest text-[rgb(var(--fp-gold))]">
                  STIKER 0{index + 1}
                </span>
                <span className="text-[10px] text-[rgb(var(--fp-muted))]">
                  {question.reading}
                </span>
              </div>
              <div className="my-4 flex min-h-20 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-card-deep))]">
                <span className="font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]">
                  {question.sticker}
                </span>
              </div>
              <p className="mb-3 text-xs font-semibold text-[rgb(var(--fp-gold-pale))]">
                {question.question}
              </p>
              <div className="space-y-2">
                {question.options.map((option) => {
                  const selected = answers[index] === option;
                  const correct = option === question.answer;
                  const showResult = quizSubmitted;

                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        if (quizSubmitted) return;
                        setAnswers((current) => ({ ...current, [index]: option }));
                      }}
                      disabled={quizSubmitted}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-[11px] transition-colors ${
                        showResult && correct
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : showResult && selected
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected
                              ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]"
                              : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))] hover:border-white/20"
                      }`}
                    >
                      <span className="mr-2 inline-block w-4 text-center">
                        {showResult && correct ? "✓" : selected ? "●" : "○"}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  {question.explanation}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {quizSubmitted
              ? `Hasil latihan: ${score} dari ${stickerQuestions.length} benar.`
              : `${answeredCount} dari ${stickerQuestions.length} pertanyaan dijawab.`}
          </p>
          {quizSubmitted ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
            >
              Ulangi latihan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={answeredCount !== stickerQuestions.length}
              className="fude-btn px-4 py-2 text-xs font-bold"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            PRAKTIK SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pilih ungkapan sesuai situasi
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Baca waktunya dan perhatikan siapa lawan bicaramu. Pilih ungkapan
            yang paling sesuai, bukan sekadar yang artinya kamu ingat.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {situationQuestions.map((question, index) => (
            <article
              key={index}
              className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <p className="text-[9px] font-black tracking-widest text-[rgb(var(--fp-gold))]">
                SITUASI 0{index + 1}
              </p>
              <p className="mt-3 min-h-12 text-xs font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading>
              </p>
              <div className="mt-3 space-y-2">
                {question.options.map((option) => {
                  const selected = situationAnswers[index] === option;
                  const correct = option === question.answer;

                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        if (situationQuizSubmitted) return;
                        setSituationAnswers((current) => ({
                          ...current,
                          [index]: option,
                        }));
                      }}
                      disabled={situationQuizSubmitted}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                        situationQuizSubmitted && correct
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : situationQuizSubmitted && selected
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected
                              ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]"
                              : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))] hover:border-white/20"
                      }`}
                    >
                      <span className="mr-2 inline-block w-4 text-center">
                        {situationQuizSubmitted && correct
                          ? "✓"
                          : selected
                            ? "●"
                            : "○"}
                      </span>
                      <span className="font-mincho text-sm [&_rt]:text-[0.65em] [&_rt]:text-[rgb(var(--fp-gold-soft))]">{renderJapaneseOption(option)}</span>
                    </button>
                  );
                })}
              </div>
              {situationQuizSubmitted && (
                <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  {index === 4 ? (
                    <>
                      Orang yang pulang lebih dahulu mengatakan
                      {" "}お<ruby>先<rt>さき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します.
                      {" "}Rekan yang masih bekerja dapat membalas
                      {" "}お<ruby>疲<rt>つか</rt></ruby>れさまでした.
                    </>
                  ) : (
                    question.explanation
                  )}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {situationQuizSubmitted
              ? `Hasil latihan: ${situationScore} dari ${situationQuestions.length} benar.`
              : `${situationAnsweredCount} dari ${situationQuestions.length} situasi dijawab.`}
          </p>
          {situationQuizSubmitted ? (
            <button
              type="button"
              onClick={resetSituationQuiz}
              className="rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
            >
              Ulangi latihan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSituationQuizSubmitted(true)}
              disabled={situationAnsweredCount !== situationQuestions.length}
              className="fude-btn px-4 py-2 text-xs font-bold"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            UNGKAPAN PENTING
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Kosakata dan frasa
          </h2>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))]">
          {vocabulary.map((item, index) => (
            <div
              key={item.romaji}
              className={`grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-4 ${
                index > 0 ? "border-t border-white/[0.05]" : ""
              }`}
            >
              <JapaneseReading
                allowIndexFallback
                romaji={item.romaji}
                translation={item.meaning}
                contentClassName="font-mincho text-base font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                romajiClassName="mt-1 text-sm italic leading-relaxed text-[rgb(var(--fp-gold))]"
                translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
              >
                {item.jp}
              </JapaneseReading>
              <IrodoriVocabularyAudioButton word={item.jp} reading={item.romaji} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            KATA-KATA HIRAGANA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Baca ungkapan berikut
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Semua contoh di bawah ditulis dengan hiragana. Coba baca perlahan,
            lalu cocokkan dengan romaji dan artinya.
          </p>
          <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-text))]">
            <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Catatan baca:</span>{" "}
            pada こんにちは dan こんばんは, huruf は di akhir sapaan dibaca
            “wa”, bukan “ha”.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {hiraganaWords.map((item) => (
            <article
              key={item.word}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <JapaneseReading
                romaji={item.romaji}
                translation={item.meaning}
                contentClassName="font-mincho text-2xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold))]"
                translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
              >
                {item.word}
              </JapaneseReading>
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
            Perhatikan konteksnya
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Sapaan dan gestur
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sapaan dapat disertai anggukan atau sedikit membungkuk. Ikuti
              situasi dan kebiasaan orang yang sedang diajak bicara.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Tidak semua pamit adalah さようなら
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Untuk teman, じゃあ、また atau またね terdengar santai.
              Di tempat kerja, gunakan ungkapan pamit dan balasan yang sesuai.
              おやすみなさい khusus untuk mengucapkan selamat tidur.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Makna すみません
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Selain meminta maaf, すみません juga dapat dipakai untuk menarik
              perhatian seseorang. Dalam konteks tertentu, ungkapan ini juga
              menyampaikan rasa terima kasih.
            </p>
          </article>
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
          Nilai kemampuanmu setelah mencoba aktivitas dan latihan. ★☆☆ berarti
          sudah bisa tetapi masih perlu latihan, ★★☆ berarti sudah bisa, dan
          ★★★ berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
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
                {canDoRatingOptions.map((option) => {
                  const selected = canDoRatings[canDo.id] === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        const nextRatings = {
                          ...canDoRatings,
                          [canDo.id]: option.value,
                        };
                        saveIrodoriSelfEvaluation("starter-01", nextRatings);
                      }}
                      className={`rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors ${
                        selected
                          ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]"
                          : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))] hover:border-white/20 hover:text-[rgb(var(--fp-gold-pale))]"
                      }`}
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
          {isLessonCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 size={15} />
              Pelajaran selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => completeIrodoriLesson("starter-01")}
              disabled={
                !quizSubmitted ||
                !situationQuizSubmitted ||
                canDos.some((canDo) => !canDoRatings[canDo.id])
              }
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
            <ChevronRight size={15} />
          </Link>
        </div>
        {!quizSubmitted && (
          <p className="mt-2 text-[10px] text-[rgb(var(--fp-muted))]">
            Selesaikan kuis stiker dan latihan situasi, lalu isi penilaian
            target komunikasi untuk menyelesaikan pelajaran.
          </p>
        )}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula.
      </p>
    </main>
  );

}
