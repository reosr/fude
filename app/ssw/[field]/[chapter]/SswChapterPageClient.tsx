"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  X,
} from "lucide-react";
import BackButton from "@/components/BackButton";
import InFeedAd from "@/components/InFeedAd";
import PracticalAudioButton from "@/components/PracticalAudioButton";
import { assetUrl } from "@/lib/asset-url";
import sswVocabData from "@/data/ssw-vocab.json";
import {
  findSswMaterial,
  isSswChapterComplete,
  type SswWord,
} from "@/lib/ssw-materials";
import { buildChapterQuiz, type SswQuizQuestion } from "@/lib/ssw-quiz";
import { completeSswChapter, useStudyProgress } from "@/lib/study-progress";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
  href: string;
  vocab: SswWord[];
  phrases: SswWord[];
};

type Question = SswQuizQuestion;

const FIELDS = sswVocabData as SswField[];

function SswChapterStudy({
  fieldId,
  chapterId,
}: {
  fieldId: string;
  chapterId: string;
}) {
  const field = FIELDS.find((item) => item.id === fieldId);
  const material = findSswMaterial(fieldId);
  const chapter = material?.chapters.find((item) => item.id === chapterId);
  const progress = useStudyProgress();
  const [round, setRound] = useState(0);
  const [quiz, setQuiz] = useState<Question[]>(() =>
    field && material && chapter
      ? buildChapterQuiz({
          fieldId: field.id,
          fieldVocab: field.vocab,
          material,
          chapter,
          round: 0,
        })
      : []
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!field || !material || !chapter) {
    return (
      <div className="relative mx-auto max-w-3xl space-y-5 pb-28">
        <BackButton
          label={field ? field.label : "SSW"}
          href={field ? `/ssw/${field.id}` : "/ssw"}
        />
        <div className="rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card)/0.8)] p-6 text-center">
          <p className="text-sm font-semibold text-[rgb(var(--fp-text))]">
            Bab SSW tidak ditemukan.
          </p>
          <Link
            href="/ssw"
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.12)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))]"
          >
            <ArrowLeft size={14} /> Kembali ke SSW
          </Link>
        </div>
      </div>
    );
  }

  const current = quiz[questionIndex];
  const completed = isSswChapterComplete(progress, field.id, chapter.id);
  const isLastChapter = chapter.number === material.chapters.length;
  const nextChapter = material.chapters.find(
    (item) => item.number === chapter.number + 1
  );

  const choose = (option: string) => {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.answer) setScore((value) => value + 1);
    if (questionIndex === quiz.length - 1) {
      completeSswChapter(field.id, chapter.id, isLastChapter);
    }
  };

  const nextQuestion = () => {
    if (questionIndex + 1 >= quiz.length) {
      setFinished(true);
      return;
    }
    setQuestionIndex((value) => value + 1);
    setSelected(null);
  };

  const restart = () => {
    const nextRound = round + 1;
    setRound(nextRound);
    setQuiz(
      buildChapterQuiz({
        fieldId: field.id,
        fieldVocab: field.vocab,
        material,
        chapter,
        round: nextRound,
      })
    );
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="relative mx-auto max-w-5xl space-y-6 pb-28">
      <BackButton label={field.label} href={`/ssw/${field.id}`} />

      <header
        className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">
            SSW · {field.label} · Bab {chapter.number}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">
            {chapter.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-bold">
            <span className="rounded-full border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.10)] px-3 py-1 text-[rgb(var(--fp-gold-bright))]">
              {chapter.work.steps.length} langkah
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {chapter.vocab.length} kata
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {chapter.phrases.length} frasa
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {chapter.patterns.length} pola
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {chapter.dialogues.length} percakapan
            </span>
            <span
              className={
                completed
                  ? "rounded-full border border-[rgb(var(--fp-success-border)/0.4)] bg-[#269B70]/10 px-3 py-1 text-[rgb(var(--fp-success))]"
                  : "rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]"
              }
            >
              {completed ? "Selesai" : "Belum selesai"}
            </span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Prosedur kerja</h2>
        <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          {chapter.work.goal}
        </p>
        <ol className="mt-4 grid gap-2">
          {chapter.work.steps.map((step, index) => (
            <li
              key={`${index}-${step.title}`}
              className="flex gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.10)] text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[rgb(var(--fp-text))]">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4 rounded-xl border border-[rgb(var(--fp-gold)/0.18)] bg-[rgb(var(--fp-gold)/0.06)] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-gold))]">
            Keselamatan & aturan
          </h3>
          <ul className="mt-2 grid gap-1.5">
            {chapter.work.safety.map((item, index) => (
              <li
                key={`${index}-${item}`}
                className="flex gap-2 text-xs leading-relaxed text-[rgb(var(--fp-text))]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-muted))]">
            Hal yang perlu diperhatikan
          </h3>
          <ul className="mt-2 grid gap-1.5">
            {chapter.work.tips.map((item, index) => (
              <li
                key={`${index}-${item}`}
                className="flex gap-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[rgb(var(--fp-muted))]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Pengetahuan bidang</h2>
        <div className="mt-4 grid gap-2">
          {chapter.work.knowledge.map((item, index) => (
            <div
              key={`${index}-${item.title}`}
              className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <p className="text-sm font-bold text-[rgb(var(--fp-text))]">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-gold))]">
            Etika kerja
          </h3>
          <ul className="mt-2 grid gap-1.5">
            {chapter.work.etiquette.map((item, index) => (
              <li
                key={`${index}-${item}`}
                className="flex gap-2 text-xs leading-relaxed text-[rgb(var(--fp-text))]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Istilah teknis</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {chapter.work.terms.map((item) => (
            <div
              key={item.reading}
              className="flex items-start justify-between gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <div className="min-w-0">
                <p
                  className="font-mincho text-base leading-relaxed text-[rgb(var(--fp-text))]"
                  dangerouslySetInnerHTML={{ __html: item.word }}
                />
                <p className="mt-0.5 text-[11px] text-[rgb(var(--fp-muted))]">
                  {item.romaji}
                </p>
              </div>
              <div className="flex shrink-0 basis-[45%] items-start justify-end gap-2">
                <p className="text-right text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                  {item.meaning}
                </p>
                <PracticalAudioButton
                  src={assetUrl(`/audio/vocab/${encodeURIComponent(item.reading)}.mp3`)}
                  label="Dengarkan"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <InFeedAd slot={1} />

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Studi kasus</h2>
        <div className="mt-4 grid gap-3">
          {chapter.work.cases.map((item, index) => (
            <div
              key={`${index}-${item.situation}`}
              className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--fp-gold))]">
                Situasi
              </p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[rgb(var(--fp-text))]">
                {item.situation}
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--fp-muted))]">
                Penanganan
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                {item.handling}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Pola kalimat</h2>
        <div className="mt-4 grid gap-3">
          {chapter.patterns.map((item) => (
            <div
              key={item.pattern}
              className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-4"
            >
              <p
                className="font-mincho text-lg leading-loose text-[rgb(var(--fp-text))]"
                dangerouslySetInnerHTML={{ __html: item.pattern }}
              />
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                {item.reading} ・ {item.romaji}
              </p>
              <p className="mt-1 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
                {item.meaning}
              </p>
              <div className="mt-2 rounded-lg border border-[rgb(var(--fp-gold)/0.18)] bg-[rgb(var(--fp-gold)/0.06)] p-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--fp-gold))]">
                  Rumus
                </p>
                <p
                  className="mt-1 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-text))]"
                  dangerouslySetInnerHTML={{ __html: item.formula }}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                {item.explanation}
              </p>
              <div className="mt-3 grid gap-2">
                {item.examples.map((example, index) => (
                  <div
                    key={`${index}-${example.word}`}
                    className="rounded-lg border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card)/0.6)] p-3"
                  >
                    <p
                      className="font-mincho text-base leading-loose text-[rgb(var(--fp-text))]"
                      dangerouslySetInnerHTML={{ __html: example.word }}
                    />
                    <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-muted))]">
                      {example.reading} ・ {example.romaji}
                    </p>
                    <p className="mt-0.5 text-xs text-[rgb(var(--fp-muted))]">
                      {example.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <InFeedAd slot={2} />

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Percakapan</h2>
        <div className="mt-4 grid gap-5">
          {chapter.dialogues.map((dialogue) => (
            <div key={dialogue.title}>
              <p className="text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
                {dialogue.title}
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                {dialogue.context}
              </p>
              <div className="mt-3 grid gap-2">
                {dialogue.lines.map((line, index) => (
                  <div
                    key={`${index}-${line.jp}`}
                    className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
                  >
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--fp-gold))]"
                      dangerouslySetInnerHTML={{ __html: line.speaker }}
                    />
                    <p
                      className="mt-1 font-mincho text-base leading-loose text-[rgb(var(--fp-text))]"
                      dangerouslySetInnerHTML={{ __html: line.jp }}
                    />
                    <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                      {line.reading} ・ {line.romaji}
                    </p>
                    <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                      {line.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Kosakata</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {chapter.vocab.map((item) => (
            <div
              key={item.word + item.reading}
              className="flex items-center justify-between gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <div className="min-w-0">
                <p
                  className="font-mincho text-lg text-[rgb(var(--fp-text))]"
                  dangerouslySetInnerHTML={{ __html: item.word }}
                />
                <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-muted))]">
                  {item.reading} ・ {item.romaji}
                </p>
              </div>
              <div className="flex shrink-0 items-center justify-end gap-2">
                <p className="text-right text-xs text-[rgb(var(--fp-muted))]">
                  {item.meaning}
                </p>
                <PracticalAudioButton
                  src={assetUrl(`/audio/vocab/${encodeURIComponent(item.reading)}.mp3`)}
                  label="Dengarkan"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <InFeedAd slot={3} />

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Frasa</h2>
        <div className="mt-4 grid gap-2">
          {chapter.phrases.map((item) => (
            <div
              key={item.word + item.meaning}
              className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3"
            >
              <p
                className="font-mincho text-base leading-loose text-[rgb(var(--fp-text))]"
                dangerouslySetInnerHTML={{ __html: item.word }}
              />
              <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                {item.reading} ・ {item.romaji}
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Latihan</h2>
          {!finished && (
            <span className="text-xs font-semibold tabular-nums text-[rgb(var(--fp-muted))]">
              {questionIndex + 1} / {quiz.length}
            </span>
          )}
        </div>

        {finished ? (
          <div className="mt-4 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-muted))]">
              Hasil
            </p>
            <p className="mt-2 font-mincho text-4xl font-black text-[rgb(var(--fp-gold-bright))]">
              {score} / {quiz.length}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.12)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-gold)/0.22)]"
              >
                <RotateCcw size={14} /> Ulangi
              </button>
              {nextChapter && (
                <Link
                  href={`/ssw/${field.id}/${nextChapter.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[rgb(var(--fp-gold))] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-bg))] transition-colors hover:bg-[rgb(var(--fp-gold-bright))]"
                >
                  Bab berikutnya <ArrowRight size={14} />
                </Link>
              )}
              {isLastChapter && (
                <Link
                  href={`/ssw/${field.id}/tes`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.12)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-gold)/0.22)]"
                >
                  Tes akhir bidang
                </Link>
              )}
              <Link
                href={`/ssw/${field.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
              >
                <ArrowLeft size={14} /> Daftar bab
              </Link>
            </div>
          </div>
        ) : (
          current && (
            <div className="mt-4">
              <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-muted))]">
                  {current.kind === "work" ? "Prosedur kerja" : "Arti dari"}
                </p>
                {current.kind === "work" ? (
                  <p className="mt-2 text-base font-semibold leading-relaxed text-[rgb(var(--fp-text))] sm:text-lg">
                    {current.prompt}
                  </p>
                ) : (
                  <p
                    className="mt-2 font-mincho text-3xl text-[rgb(var(--fp-text))] sm:text-4xl"
                    dangerouslySetInnerHTML={{ __html: current.item.word }}
                  />
                )}
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {current.options.map((option) => {
                  const isSelected = selected === option;
                  const isAnswer = option === current.answer;
                  const revealed = selected !== null;
                  const tone = !revealed
                    ? "border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-card-raised)/0.6)] hover:border-[rgb(var(--fp-gold)/0.45)]"
                    : isAnswer
                      ? "border-[rgb(var(--fp-success-border)/0.6)] bg-[rgb(var(--fp-success)/0.12)] text-[rgb(var(--fp-success))]"
                      : isSelected
                        ? "border-[rgb(var(--fp-accent)/0.6)] bg-[rgb(var(--fp-accent)/0.12)] text-[rgb(var(--fp-accent))]"
                        : "border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card-raised)/0.35)] opacity-60";
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={revealed}
                      onClick={() => choose(option)}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold text-[rgb(var(--fp-text))] transition-colors disabled:cursor-default ${tone}`}
                    >
                      <span>{option}</span>
                      {revealed && isAnswer && <CheckCircle2 size={16} className="shrink-0" />}
                      {revealed && isSelected && !isAnswer && <X size={16} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 grow basis-full sm:basis-0">
                    <p className={`text-xs font-semibold ${selected === current.answer ? "text-[rgb(var(--fp-success))]" : "text-[rgb(var(--fp-accent))]"}`}>
                      {current.kind === "work"
                        ? selected === current.answer
                          ? "Benar"
                          : `Jawaban: ${current.answer}`
                        : selected === current.answer
                          ? `Benar · ${current.item.reading} (${current.item.romaji})`
                          : `Jawaban: ${current.answer} · ${current.item.reading} (${current.item.romaji})`}
                    </p>
                    {current.kind === "work" && (
                      <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                        {current.explanation}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[rgb(var(--fp-gold))] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-bg))] transition-colors hover:bg-[rgb(var(--fp-gold-bright))]"
                  >
                    {questionIndex + 1 >= quiz.length ? "Lihat hasil" : "Lanjut"}
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </section>
    </div>
  );
}

export default function SswChapterPage() {
  const params = useParams();
  const fieldId = String(params.field ?? "");
  const chapterId = String(params.chapter ?? "");
  return (
    <SswChapterStudy
      key={`${fieldId}:${chapterId}`}
      fieldId={fieldId}
      chapterId={chapterId}
    />
  );
}