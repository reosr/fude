"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import BackButton from "@/components/BackButton";
import InFeedAd from "@/components/InFeedAd";
import PracticalAudioButton from "@/components/PracticalAudioButton";
import { assetUrl } from "@/lib/asset-url";
import sswVocabData from "@/data/ssw-vocab.json";
import { findSswMaterial } from "@/lib/ssw-materials";

type SswField = {
  id: string;
  label: string;
  reading: string;
  romaji: string;
  title: string;
};

const FIELDS = sswVocabData as SswField[];

function SswFieldTerms({ fieldId }: { fieldId: string }) {
  const field = FIELDS.find((item) => item.id === fieldId);
  const material = findSswMaterial(fieldId);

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

  const totalTerms = material.chapters.reduce(
    (sum, chapter) => sum + chapter.work.terms.length,
    0
  );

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
            SSW · {field.label} · Istilah
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">
            Istilah teknis
          </h1>
          <p className="mt-3 text-xs font-semibold text-[rgb(var(--fp-muted))]">
            {totalTerms} istilah
          </p>
        </div>
      </header>

      {material.chapters.map((chapter, index) => {
        const chapterNumber = index + 1;
        const showAd =
          chapterNumber % 3 === 0 &&
          chapterNumber < material.chapters.length &&
          chapterNumber <= 9;
        return (
        <Fragment key={chapter.id}>
        <section
          className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-gold))]">
                Bab {chapter.number}
              </p>
              <h2 className="mt-0.5 text-base font-bold text-[rgb(var(--fp-text))]">
                {chapter.title}
              </h2>
            </div>
            <Link
              href={`/ssw/${field.id}/${chapter.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-3 py-1.5 text-[11px] font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:border-[rgb(var(--fp-gold)/0.45)] hover:text-[rgb(var(--fp-gold-bright))]"
            >
              Buka bab <ArrowRight size={12} />
            </Link>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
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
        {showAd && <InFeedAd slot={chapterNumber / 3} />}
        </Fragment>
        );
      })}
    </div>
  );
}

export default function SswFieldTermsPage() {
  const params = useParams();
  const fieldId = String(params.field ?? "");
  return <SswFieldTerms key={fieldId} fieldId={fieldId} />;
}
