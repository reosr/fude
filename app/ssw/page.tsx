"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  CookingPot,
  Factory,
  Fish,
  HardHat,
  HeartPulse,
  Hotel,
  Plane,
  Ship,
  Sprout,
  TrainFront,
  TreePine,
  Trees,
  Truck,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BackButton from "@/components/BackButton";
import InFeedAd from "@/components/InFeedAd";
import { Fragment } from "react";
import sswVocabData from "@/data/ssw-vocab.json";
import { countSswVocab, findSswMaterial } from "@/lib/ssw-materials";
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

const FIELD_ICONS: Record<string, LucideIcon> = {
  kaigo: HeartPulse,
  cleaning: Building2,
  seizou: Factory,
  kensetsu: HardHat,
  zousen: Ship,
  "jidousha-seibi": Car,
  koukuu: Plane,
  shukuhaku: Hotel,
  unsou: Truck,
  tetsudou: TrainFront,
  nougyou: Sprout,
  gyogyou: Fish,
  shokuhin: CookingPot,
  gaishoku: Utensils,
  ringyou: Trees,
  mokuzai: TreePine,
};

export default function SswPage() {
  const progress = useStudyProgress();
  const completedCount = FIELDS.filter((field) =>
    progress.completedSswFields.includes(field.id)
  ).length;
  const completionPercent = Math.round((completedCount / FIELDS.length) * 100);

  return (
    <div className="relative mx-auto max-w-5xl space-y-6 pb-28">
      <BackButton label="Beranda" href="/" />

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7" style={{ backgroundImage: "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)" }}>
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">
            特定技能
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">
            SSW (特定技能)
          </h1>
          <div className="mt-4">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-[rgb(var(--fp-muted))]">
              <span>Progres</span>
              <b className="tabular-nums text-[rgb(var(--fp-gold-bright))]">
                {completedCount} / {FIELDS.length} bidang selesai
              </b>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"
              role="progressbar"
              aria-label="Progres SSW"
              aria-valuemin={0}
              aria-valuemax={FIELDS.length}
              aria-valuenow={completedCount}
            >
              <div
                className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                style={{
                  width: `${completionPercent}%`,
                  background: "linear-gradient(90deg, rgb(var(--fp-gold)), rgb(var(--fp-gold-bright)))",
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field, index) => {
          const Icon = FIELD_ICONS[field.id] ?? HeartPulse;
          const done = progress.completedSswFields.includes(field.id);
          const material = findSswMaterial(field.id);
          const chapterCount = material?.chapters.length ?? 0;
          const vocabCount = material ? countSswVocab(material) : field.vocab.length;
          return (
            <Fragment key={field.id}>
            <Link
              href={field.href}
              className="group flex items-center gap-4 rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 transition-colors hover:border-[rgb(var(--fp-gold)/0.45)] hover:bg-[rgb(var(--fp-card-raised)/0.8)]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.10)] text-[rgb(var(--fp-gold-bright))]">
                <Icon size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mincho text-lg font-bold text-[rgb(var(--fp-text))]">
                  {field.label}
                </span>
                <span className="block text-[11px] text-[rgb(var(--fp-muted))]">
                  {field.reading} ・ {field.romaji}
                </span>
                <span className="mt-1 block truncate text-xs font-semibold text-[rgb(var(--fp-gold-bright))]">
                  {field.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-[rgb(var(--fp-muted))]">
                  {chapterCount} bab · {vocabCount} kata · {done ? "Selesai" : "Belum selesai"}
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
            {(index === 5 || index === 11) && (
              <InFeedAd slot={index === 5 ? 1 : 2} />
            )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
