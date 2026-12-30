"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Languages,
} from "lucide-react";
import BackButton from "@/components/BackButton";
import sswVocabData from "@/data/ssw-vocab.json";
import {
  countSswVocab,
  findSswMaterial,
  isSswChapterComplete,
} from "@/lib/ssw-materials";
import { FIELD_TEST_QUESTION_COUNT } from "@/lib/ssw-quiz";
import { useStudyProgress } from "@/lib/study-progress";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
  href: string;
  vocab: unknown[];
  phrases: unknown[];
};

const FIELDS = sswVocabData as SswField[];

function SswFieldChapters({ fieldId }: { fieldId: string }) {
  const field = FIELDS.find((item) => item.id === fieldId);
  const material = findSswMaterial(fieldId);
  const progress = useStudyProgress();

  if (!field || !material) {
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

  const fieldCompleted = progress.completedSswFields.includes(field.id);
  const totalChapters = material.chapters.length;
  const completedChapters = material.chapters.filter((chapter) =>
    isSswChapterComplete(progress, field.id, chapter.id)
  ).length;
  const percent =
    totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  return (
    <div className="relative mx-auto max-w-5xl space-y-6 pb-28">
      <BackButton label="SSW" href="/ssw" />

      <header
        className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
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
              {totalChapters} bab
            </span>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">
              {countSswVocab(material)} kata
            </span>
            <span
              className={
                fieldCompleted
                  ? "rounded-full border border-[rgb(var(--fp-success-border)/0.4)] bg-[#269B70]/10 px-3 py-1 text-[rgb(var(--fp-success))]"
                  : "rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]"
              }
            >
              {fieldCompleted ? "Selesai" : "Belum selesai"}
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-[rgb(var(--fp-muted))]">
              <span>Progres bab</span>
              <b className="tabular-nums text-[rgb(var(--fp-gold-bright))]">
                {completedChapters} / {totalChapters} bab
              </b>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"
              role="progressbar"
              aria-label="Progres bab SSW"
              aria-valuemin={0}
              aria-valuemax={totalChapters}
              aria-valuenow={completedChapters}
            >
              <div
                className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                style={{
                  width: `${percent}%`,
                  background:
                    "linear-gradient(90deg, rgb(var(--fp-gold)), rgb(var(--fp-gold-bright)))",
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3">
        {material.chapters.map((chapter) => {
          const done = isSswChapterComplete(progress, field.id, chapter.id);
          return (
            <Link
              key={chapter.id}
              href={`/ssw/${field.id}/${chapter.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 transition-colors hover:border-[rgb(var(--fp-gold)/0.45)] hover:bg-[rgb(var(--fp-card-raised)/0.8)]"
            >
              <span
                className={
                  done
                    ? "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-success-border)/0.4)] bg-[rgb(var(--fp-success)/0.1)] text-[rgb(var(--fp-success))]"
                    : "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.10)] font-mincho text-xl font-bold text-[rgb(var(--fp-gold-bright))]"
                }
              >
                {done ? <CheckCircle2 size={22} /> : chapter.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-gold))]">
                  Bab {chapter.number}
                </span>
                <span className="mt-0.5 block text-base font-bold text-[rgb(var(--fp-text))]">
                  {chapter.title}
                </span>
                <span className="mt-1 block text-[11px] text-[rgb(var(--fp-muted))]">
                  {chapter.work.steps.length} langkah · {chapter.vocab.length} kata ·{" "}
                  {chapter.phrases.length} frasa · {chapter.patterns.length} pola ·{" "}
                  {chapter.dialogues.length} percakapan
                </span>
              </span>
              <span className="shrink-0 text-[rgb(var(--fp-gold-bright))]">
                {done ? (
                  <CheckCircle2 size={20} className="text-[rgb(var(--fp-success))]" />
                ) : (
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
                )}
              </span>
            </Link>
          );
        })}
      </div>

      <Link
        href={`/ssw/${field.id}/istilah`}
        className="group flex items-center gap-4 rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 transition-colors hover:border-[rgb(var(--fp-gold)/0.45)] hover:bg-[rgb(var(--fp-card-raised)/0.8)]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.10)] text-[rgb(var(--fp-gold-bright))]">
          <Languages size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-[rgb(var(--fp-text))]">
            Istilah teknis
          </span>
          <span className="mt-1 block text-[11px] text-[rgb(var(--fp-muted))]">
            {material.chapters.reduce((sum, chapter) => sum + chapter.work.terms.length, 0)} istilah · 8 bab
          </span>
        </span>
        <span className="shrink-0 text-[rgb(var(--fp-gold-bright))]">
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>

      <Link
        href={`/ssw/${field.id}/tes`}
        className="group flex items-center gap-4 rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.08)] p-4 transition-colors hover:border-[rgb(var(--fp-gold)/0.55)] hover:bg-[rgb(var(--fp-gold)/0.14)]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.12)] text-[rgb(var(--fp-gold-bright))]">
          <ClipboardCheck size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-[rgb(var(--fp-text))]">
            Tes akhir bidang
          </span>
          <span className="mt-1 block text-[11px] text-[rgb(var(--fp-muted))]">
            {FIELD_TEST_QUESTION_COUNT} soal
          </span>
        </span>
        <span className="shrink-0 text-[rgb(var(--fp-gold-bright))]">
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}

export default function SswFieldPage() {
  const params = useParams();
  const fieldId = String(params.field ?? "");
  return <SswFieldChapters key={fieldId} fieldId={fieldId} />;
}
