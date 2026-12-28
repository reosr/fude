"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  X,
} from "lucide-react";
import BackButton from "@/components/BackButton";
import sswVocabData from "@/data/ssw-vocab.json";
import sswMaterialsData from "@/data/ssw-materials.json";
import { completeSswField, useStudyProgress } from "@/lib/study-progress";

type SswVocab = {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
};

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
  href: string;
  vocab: SswVocab[];
  phrases: SswVocab[];
};

type SswMaterial = {
  id: string;
  patterns: {
    pattern: string;
    reading: string;
    romaji: string;
    meaning: string;
    explanation: string;
    examples: SswVocab[];
  }[];
  dialogues: {
    title: string;
    context: string;
    lines: {
      speaker: string;
      jp: string;
      reading: string;
      romaji: string;
      meaning: string;
    }[];
  }[];
};

type Question = {
  answer: string;
  options: string[];
  item: SswVocab;
};

const FIELDS = sswVocabData as SswField[];
const MATERIALS = sswMaterialsData as SswMaterial[];
const QUIZ_SIZE = 10;

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function buildQuiz(field: SswField, round: number): Question[] {
  const rand = mulberry32(hashSeed(`${field.id}:${round}`));
  const picked = shuffle(
    field.vocab.map((_, index) => index),
    rand
  ).slice(0, Math.min(QUIZ_SIZE, field.vocab.length));

  return picked.map((index) => {
    const item = field.vocab[index];
    const wrongMeanings: string[] = [];
    for (const candidate of shuffle(field.vocab, rand)) {
      if (candidate.meaning === item.meaning) continue;
      if (wrongMeanings.includes(candidate.meaning)) continue;
      wrongMeanings.push(candidate.meaning);
      if (wrongMeanings.length === 3) break;
    }
    return {
      item,
      answer: item.meaning,
      options: shuffle([item.meaning, ...wrongMeanings], rand),
    };
  });
}

function SswFieldStudy({ fieldId }: { fieldId: string }) {
  const field = FIELDS.find((item) => item.id === fieldId);
  const material = MATERIALS.find((item) => item.id === fieldId);
  const progress = useStudyProgress();
  const [round, setRound] = useState(0);
  const [quiz, setQuiz] = useState<Question[]>(() =>
    field ? buildQuiz(field, 0) : []
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!field) {
    return (
      <div className="relative mx-auto max-w-3xl space-y-5 pb-28">
        <BackButton label="SSW" href="/ssw" />
        <div className="rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card)/0.8)] p-6 text-center">
          <p className="text-sm font-semibold text-[rgb(var(--fp-text))]">
            Bidang SSW tidak ditemukan.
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
  const completed = progress.completedSswFields.includes(field.id);

  const choose = (option: string) => {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.answer) setScore((value) => value + 1);
    if (questionIndex === quiz.length - 1) {
      completeSswField(field.id);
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
    setQuiz(buildQuiz(field, nextRound));
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="relative mx-auto max-w-5xl space-y-6 pb-28">
      <BackButton label="SSW" href="/ssw" />

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7" style={{ backgroundImage: "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)" }}>
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">
            SSW · 特定技能
          </p>
          <h1 className="mt-2 font-mincho text-3xl font-bold text-[rgb(var(--fp-text))] sm:text-4xl">
            {field.label}
          </h1>
          <p className="mt-1 text-sm text-[rgb(var(--fp-muted))]">
            {field.reading} ・ {field.romaji}
          </p>
          <p className="mt-2 text-base font-semibold text-[rgb(var(--fp-gold-bright))]">
            {field.title}
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-bold">
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {field.vocab.length} kata
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {field.phrases.length} frasa
            </span>
            <span className={completed ? "rounded-full border border-[rgb(var(--fp-success-border)/0.4)] bg-[#269B70]/10 px-3 py-1 text-[rgb(var(--fp-success))]" : "rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]"}>
              {completed ? "Selesai" : "Belum selesai"}
            </span>
          </div>
        </div>
      </header>

      {material && (
        <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Pola kalimat</h2>
          <div className="mt-4 grid gap-3">
            {material.patterns.map((item) => (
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
      )}

      {material && (
        <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Percakapan</h2>
          <div className="mt-4 grid gap-5">
            {material.dialogues.map((dialogue) => (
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
      )}

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Kosakata</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {field.vocab.map((item) => (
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
              <p className="text-right text-xs text-[rgb(var(--fp-muted))]">
                {item.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Frasa</h2>
        <div className="mt-4 grid gap-2">
          {field.phrases.map((item) => (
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
              <Link
                href="/ssw"
                className="inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
              >
                <ArrowLeft size={14} /> Daftar bidang
              </Link>
            </div>
          </div>
        ) : (
          current && (
            <div className="mt-4">
              <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-muted))]">
                  Arti dari
                </p>
                <p
                  className="mt-2 font-mincho text-3xl text-[rgb(var(--fp-text))] sm:text-4xl"
                  dangerouslySetInnerHTML={{ __html: current.item.word }}
                />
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
                  <p className={`text-xs font-semibold ${selected === current.answer ? "text-[rgb(var(--fp-success))]" : "text-[rgb(var(--fp-accent))]"}`}>
                    {selected === current.answer
                      ? `Benar · ${current.item.reading} (${current.item.romaji})`
                      : `Jawaban: ${current.answer} · ${current.item.reading} (${current.item.romaji})`}
                  </p>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="inline-flex items-center gap-2 rounded-xl bg-[rgb(var(--fp-gold))] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-bg))] transition-colors hover:bg-[rgb(var(--fp-gold-bright))]"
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

export default function SswFieldPage() {
  const params = useParams();
  const fieldId = String(params.field ?? "");
  return <SswFieldStudy key={fieldId} fieldId={fieldId} />;
}
