"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, X } from "lucide-react";
import BackButton from "@/components/BackButton";
import sswVocabData from "@/data/ssw-vocab.json";
import { findSswMaterial, type SswWord } from "@/lib/ssw-materials";
import { buildFieldTestQuiz, type SswQuizQuestion } from "@/lib/ssw-quiz";
import { completeSswFieldTest } from "@/lib/study-progress";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
  vocab: SswWord[];
};

const FIELDS = sswVocabData as SswField[];

function buildTest(field: SswField, round: number): SswQuizQuestion[] {
  const material = findSswMaterial(field.id);
  if (!material) return [];
  return buildFieldTestQuiz({
    fieldId: field.id,
    fieldVocab: field.vocab,
    material,
    round,
  });
}

function SswFieldTest({ fieldId }: { fieldId: string }) {
  const field = FIELDS.find((item) => item.id === fieldId);
  const [round, setRound] = useState(0);
  const [quiz, setQuiz] = useState<SswQuizQuestion[]>(() =>
    field ? buildTest(field, 0) : []
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!field || quiz.length === 0) {
    return (
      <div className="relative mx-auto max-w-3xl space-y-5 pb-28">
        <BackButton
          label={field ? field.label : "SSW"}
          href={field ? `/ssw/${field.id}` : "/ssw"}
        />
        <div className="rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card)/0.8)] p-6 text-center">
          <p className="text-sm font-semibold text-[rgb(var(--fp-text))]">
            Tes bidang SSW tidak ditemukan.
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

  const choose = (option: string) => {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.answer) setScore((value) => value + 1);
    if (questionIndex === quiz.length - 1) {
      completeSswFieldTest(field.id);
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
    setQuiz(buildTest(field, nextRound));
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="relative mx-auto max-w-3xl space-y-6 pb-28">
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
            SSW · {field.label} · Tes akhir
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">
            Tes akhir bidang
          </h1>
        </div>
      </header>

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

export default function SswFieldTestPage() {
  const params = useParams();
  const fieldId = String(params.field ?? "");
  return <SswFieldTest key={fieldId} fieldId={fieldId} />;
}