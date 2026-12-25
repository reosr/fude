"use client";

import Image from "next/image";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Lock, PlayCircle, Trophy } from "lucide-react";
import type { JLPTLevelIndex, JLPTSetSummary, SavedJLPTResult } from "../../data/jlpt-types";
import { assetUrl } from "@/lib/asset-url";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useGuestLoginRequired } from "@/components/useGuestLoginRequired";
import { getJlptUnlockBab, useLearningProgress } from "@/lib/jlpt-access";
import "../profil/fude-profile-themes.css";

interface LevelSummary {
  level: string;
  totalSets: number;
  completedSets: number;
}

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];

const LEVEL_DETAILS: Record<string, { subtitle: string; image: string }> = {
  N5: {
    subtitle: "Level dasar · Mulai dari fondasi bahasa Jepang",
    image: assetUrl("/images/jlpt/jlpt-n5.webp"),
  },
  N4: {
    subtitle: "Dasar lanjutan · Perluas pemahaman bahasa Jepang",
    image: assetUrl("/images/jlpt/jlpt-n4.webp"),
  },
  N3: {
    subtitle: "Menengah · Gunakan bahasa Jepang lebih mandiri",
    image: assetUrl("/images/jlpt/jlpt-n3.webp"),
  },
  N2: {
    subtitle: "Menengah atas · Pahami bahasa Jepang yang lebih kompleks",
    image: assetUrl("/images/jlpt/jlpt-n2.webp"),
  },
  N1: {
    subtitle: "Mahir · Tantang kemampuan bahasa Jepang tingkat tinggi",
    image: assetUrl("/images/jlpt/jlpt-n1.webp"),
  },
};

function getCompletedSetCount(sets: JLPTSetSummary[]): number {
  return sets.filter((set) => {
    const saved = localStorage.getItem(`jlpt_result_${set.id}`);
    if (!saved) return false;

    try {
      const parsed = JSON.parse(saved) as SavedJLPTResult;
      return parsed.completedOnce === true || parsed.isFinished === true;
    } catch (error) {
      console.error(`Gagal membaca progres set ${set.id}:`, error);
      return false;
    }
  }).length;
}

export default function JLPTPage() {
  const [summaries, setSummaries] = useState<LevelSummary[]>(
    LEVELS.map((level) => ({ level, totalSets: 0, completedSets: 0 }))
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const progress = useLearningProgress();
  const { isAdmin } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();

  useEffect(() => {
    let active = true;
    let jlptLevels: JLPTLevelIndex[] = [];

    const refreshProgress = () => {
      if (!active || jlptLevels.length === 0) return;

      setSummaries(
        LEVELS.map((level) => {
          const levelData = jlptLevels.find(
            (item) => String(item.level).toUpperCase() === level
          );
          const sets = Array.isArray(levelData?.sets) ? levelData.sets : [];

          return {
            level,
            totalSets: sets.length,
            completedSets: getCompletedSetCount(sets),
          };
        })
      );
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.startsWith("jlpt_result_")) {
        refreshProgress();
      }
    };

    const handleFocus = () => refreshProgress();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") refreshProgress();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    const loadData = async () => {
      try {
        // Data dimuat secara dinamis agar tidak masuk ke initial bundle.
        const jlptModule = await import("../../data/jlpt-index.json");
        if (!active) return;

        jlptLevels = jlptModule.default as JLPTLevelIndex[];
        refreshProgress();
      } catch (error) {
        console.error("Gagal memuat daftar level JLPT:", error);
        if (active) setLoadError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadData();

    return () => {
      active = false;
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div className="fude-jlpt-page jlpt-page relative mx-auto max-w-6xl space-y-6 pb-10">
<header
        className="jlpt-hero relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
        <span
          aria-hidden="true"
          className="jlpt-hero__mark pointer-events-none absolute -top-3 right-4 select-none font-serif text-[104px] leading-none text-[rgb(var(--fp-gold)/0.10)]"
        >
          試
        </span>
        <div className="relative">
        <p className="text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">FUDE • LATIHAN UJIAN</p>
        <div className="mt-1 flex items-center gap-3">
          <Trophy className="text-[rgb(var(--fp-gold-bright))]" size={26} />
          <h2 className="text-2xl font-black text-[rgb(var(--fp-text))] md:text-3xl">
            Latihan Soal JLPT
          </h2>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          Pilih level yang ingin kamu latih. Setiap level memiliki kumpulan soal
          Kosakata, Tata Bahasa, Membaca, dan Mendengar. Level terbuka seiring
          progres belajarmu: N4 setelah mencapai Bab 26, N3 setelah semua bab
          Minna no Nihongo selesai.
        </p>
        {guestLoginRequired === true && (
          <p className="mt-2 text-xs text-[rgb(var(--fp-gold-bright))]">
            Sebagai tamu kamu bisa mencoba Set 1 N5. Masuk dengan Google untuk
            membuka set berikutnya.
          </p>
        )}
        </div>
      </header>

      {isLoading ? (
        <div className="py-16 text-center text-sm text-[rgb(var(--fp-muted))]">
          Memuat level JLPT...
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] py-16 text-center text-sm text-[rgb(var(--fp-muted))]">
          Gagal memuat data JLPT. Silakan muat ulang halaman.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((summary, summaryIndex) => {
            const details = LEVEL_DETAILS[summary.level];
            const requiredBab = getJlptUnlockBab(summary.level);
            const available = requiredBab !== null;
            const unlocked = isAdmin || (available && progress >= requiredBab);
            const percent = unlocked && summary.totalSets > 0
              ? Math.round((summary.completedSets / summary.totalSets) * 100)
              : 0;

            const cardClassName = `jlpt-level-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card))] p-5 transition-all${
              unlocked ? "" : " opacity-80"
            }`;

            const cardContent = (
              <>
                <Image
                  src={details.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized
                  aria-hidden="true"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                    unlocked
                      ? "opacity-60 group-hover:scale-105 group-hover:opacity-75"
                      : "opacity-25 saturate-50"
                  }`}
                />
                <div className="jlpt-level-card__wash jlpt-level-card__wash--h absolute inset-0 bg-gradient-to-r from-[rgb(var(--fp-bg)/0.92)] via-[rgb(var(--fp-bg)/0.55)] to-[rgb(var(--fp-bg)/0.12)]" />
                <div className="jlpt-level-card__wash jlpt-level-card__wash--v absolute inset-0 bg-gradient-to-t from-[rgb(var(--fp-bg))] via-[rgb(var(--fp-bg)/0.72)] to-[rgb(var(--fp-bg)/0.28)]" />

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div>
                    <p className="jlpt-level-card__level text-4xl font-black tracking-tight text-white drop-shadow-md transition-colors group-hover:text-[rgb(var(--fp-gold-bright))]">
                      {summary.level}
                    </p>
                    <p className="jlpt-level-card__subtitle mt-2 max-w-[240px] text-xs leading-relaxed text-white/85">
                      {details.subtitle}
                    </p>
                  </div>
                  <span className="jlpt-level-card__pill inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/20 bg-black/30 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white/85 backdrop-blur-sm">
                    {unlocked ? (
                      "JLPT"
                    ) : (
                      <>
                        <Lock size={10} aria-hidden="true" />
                        {available ? "Terkunci" : "Segera hadir"}
                      </>
                    )}
                  </span>
                </div>

                <div className="relative z-10 mt-6">
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                    <span className="jlpt-level-card__meta font-semibold text-white/85">
                      {!available
                        ? "Belum ada set latihan"
                        : !unlocked
                          ? `Buka setelah mencapai Bab ${requiredBab}`
                          : summary.totalSets > 0
                            ? `${summary.completedSets}/${summary.totalSets} set selesai`
                            : "Belum ada set latihan"}
                    </span>
                    {unlocked && summary.totalSets > 0 && (
                      <span className="font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
                        {percent}%
                      </span>
                    )}
                  </div>

                  <div className="jlpt-level-card__bar">
                    <div
                      className="jlpt-level-card__fill"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  {unlocked ? (
                    <div className="mt-4 flex items-center justify-end gap-2 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition-transform group-hover:translate-x-1">
                      Lihat Set
                      <PlayCircle size={20} />
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center justify-end gap-2 text-sm font-bold text-white/70">
                      {available ? "Terkunci" : "Segera hadir"}
                      <Lock size={18} />
                    </div>
                  )}
                </div>
              </>
            );

            return unlocked ? (
              <Link
                key={summary.level}
                href={`/jlpt/${summary.level}`}
                style={{ "--i": summaryIndex } as CSSProperties}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            ) : (
              <div
                key={summary.level}
                aria-disabled="true"
                aria-label={`Latihan JLPT ${summary.level} ${
                  available
                    ? `terkunci, buka setelah mencapai Bab ${requiredBab}`
                    : "belum tersedia"
                }`}
                style={{ "--i": summaryIndex } as CSSProperties}
                className={cardClassName}
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
