"use client";

import { useState, useEffect, type CSSProperties } from "react";
import { useParams, useRouter } from "next/navigation";
import "../../profil/fude-profile-themes.css";
import Link from "next/link";
import type { JLPTLevelIndex, JLPTSetSummary, SavedJLPTResult, JLPTSectionId } from "../../../data/jlpt-types";
import {
  PlayCircle,
  Trophy,
  CheckCircle2,
  RotateCcw,
  Lock,
} from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useGuestLoginRequired } from "@/components/useGuestLoginRequired";
import JlptLoginBanner from "@/components/JlptLoginBanner";
import {
  getJlptPrerequisiteLevel,
  isJlptLevelAvailable,
  isJlptLevelUnlockedBySets,
  useCompletedJlptSetIds,
} from "@/lib/jlpt-access";

interface SetResult {
  score: number | null;
  hasAnswers: boolean;
  isFinished: boolean;
  isPerfect: boolean;
  completedOnce: boolean;
}

const SECTIONS: JLPTSectionId[] = ["vocab", "grammar", "reading", "listening"];

export default function JLPTLevelPage() {
  const params = useParams();
  const router = useRouter();
  const level = String(params.level ?? "").toUpperCase();
  const completedSetIds = useCompletedJlptSetIds();
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const available = isJlptLevelAvailable(level);
  const prerequisite = getJlptPrerequisiteLevel(level);

  const [levelData, setLevelData] = useState<JLPTLevelIndex | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [results, setResults] = useState<
    Record<string, SetResult>
  >({});

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setIsLoading(true);
      setLoadError(false);
      setLevelData(null);
      setResults({});

      try {
        // Tetap dynamic import agar JSON JLPT tidak masuk
        // ke initial load halaman yang tidak membutuhkannya.
        const jlptModule = await import("../../../data/jlpt-index.json");
        const allJlptData = jlptModule.default as JLPTLevelIndex[];

        const data = allJlptData.find(
          (item) =>
            String(item.level).toUpperCase() === level
        );

        if (!active) return;

        if (!data) {
          setLevelData(null);
          return;
        }

        setLevelData(data);

        const updateResults = () => {
          const newResults: Record<string, SetResult> = {};

          data.sets?.forEach((set: JLPTSetSummary) => {
            const saved = localStorage.getItem(`jlpt_result_${set.id}`);
            if (!saved) return;

            try {
              const parsed = JSON.parse(saved) as SavedJLPTResult;
              const answers = parsed.answers || {};
              let hasAnswers = false;

              const hasAllAnswers = SECTIONS.every((section) => {
                const questionCount = set.sectionCounts?.[section] || 0;
                const sectionAnswers = answers[section] || {};
                if (Object.keys(sectionAnswers).length > 0) hasAnswers = true;

                return Array.from({ length: questionCount }, (_value, index) => index)
                  .every((index) => {
                    const selectedAnswer = sectionAnswers[index];
                    return Number.isInteger(selectedAnswer) && selectedAnswer >= 0;
                  });
              });

              const score =
                typeof parsed.scorePercent === "number" &&
                Number.isFinite(parsed.scorePercent)
                  ? parsed.scorePercent
                  : null;

              const isFinished =
                hasAllAnswers && parsed.isFinished === true;
              const isPerfect =
                hasAllAnswers &&
                (parsed.isPerfect === true || score === 100);
              const completedOnce =
                parsed.completedOnce === true || isFinished || isPerfect;

              newResults[set.id] = {
                score,
                hasAnswers,
                isFinished,
                isPerfect,
                completedOnce,
              };
            } catch (error) {
              console.error(
                `Gagal membaca hasil set ${set.id}:`,
                error
              );
            }
          });

          if (active) {
            setResults(newResults);
          }
        };

        // Muat status awal dari localStorage agar progres langsung tampil.
        updateResults();

        // Refresh status ketika kembali dari halaman ujian
        // atau ketika hasil berubah di tab browser lain.
        const handleFocus = () => updateResults();

        const handleStorage = (event: StorageEvent) => {
          if (
            event.key === null ||
            event.key.startsWith("jlpt_result_")
          ) {
            updateResults();
          }
        };

        const handleVisibility = () => {
          if (document.visibilityState === "visible") {
            updateResults();
          }
        };

        window.addEventListener("focus", handleFocus);
        window.addEventListener("storage", handleStorage);
        document.addEventListener(
          "visibilitychange",
          handleVisibility
        );

        // Simpan cleanup listener untuk unmount.
        cleanupListeners = () => {
          window.removeEventListener("focus", handleFocus);
          window.removeEventListener("storage", handleStorage);
          document.removeEventListener(
            "visibilitychange",
            handleVisibility
          );
        };
      } catch (error) {
        console.error("Gagal memuat data JLPT:", error);

        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    let cleanupListeners = () => {};

    void loadData();

    return () => {
      active = false;
      cleanupListeners();
    };
  }, [level]);

  // Level terkunci bila belum ada 1 set selesai di level sebelumnya;
  // admin tetap bisa membuka semua level. Tunggu cek admin selesai dulu saat
  // prasyarat belum selesai supaya admin tidak sempat melihat layar terkunci.
  const lockedByPrerequisite =
    available && !isJlptLevelUnlockedBySets(level, completedSetIds);
  const levelLocked =
    lockedByPrerequisite && !isAdmin && !adminLoading;

  if (isLoading || (lockedByPrerequisite && adminLoading) || guestLoginRequired === null) {
    return (
      <div className="text-center py-20 text-[rgb(var(--fp-muted))]">
        Memuat daftar ujian...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="text-center py-20 text-[rgb(var(--fp-muted))]">
        Gagal memuat data JLPT. Silakan muat ulang halaman.
      </div>
    );
  }

  // Level yang belum punya materi selalu terkunci, termasuk untuk admin.
  if (!available && levelData) {
    return (
      <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
        <div className="rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-[rgb(var(--fp-text))]">
            Latihan JLPT {level} segera hadir
          </h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/jlpt"
              className="rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-4 py-2.5 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              Kembali ke daftar level
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!levelData) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-[rgb(var(--fp-text))] mb-4">
          Level tidak ditemukan
        </h2>

        <Link
          href="/"
          className="text-[rgb(var(--fp-accent))] hover:underline"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  if (levelLocked && prerequisite) {
    return (
      <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
        <div className="rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-2xl font-bold text-[rgb(var(--fp-text))]">
            Latihan JLPT {level} masih terkunci
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
            Selesaikan 1 set JLPT {prerequisite} dulu supaya level {level} terbuka.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/jlpt/${prerequisite}`}
              className="rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-4 py-2.5 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              Ke latihan JLPT {prerequisite}
            </Link>
            <Link
              href="/jlpt"
              className="rounded-xl border border-[rgb(var(--fp-line)/0.18)] px-4 py-2.5 text-sm font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
            >
              Kembali ke daftar level
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sets = levelData.sets ?? [];

  const completedCount = sets.filter(
    (set: JLPTSetSummary) => results[set.id]?.completedOnce
  ).length;

  const perfectCount = sets.filter(
    (set: JLPTSetSummary) => results[set.id]?.isPerfect
  ).length;

  return (
    <div className="fude-jlpt-page jlpt-page relative max-w-4xl mx-auto space-y-6 pb-10">
      {/* Header */}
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
          {level}
        </span>
        <div className="relative">
        <p className="text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">FUDE • SIMULASI JLPT</p>
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="text-[rgb(var(--fp-gold-bright))]" size={28} />

          <h2 className="text-3xl font-bold text-[rgb(var(--fp-text))]">
            Simulasi JLPT {level}
          </h2>
        </div>

        {(level === "N5" || level === "N4") && (
          <p className="mt-2 text-xs text-[rgb(var(--fp-gold-bright))]">
            {level === "N5"
              ? "Waktu sesi: 20 menit · 40 menit · 30 menit."
              : "Waktu sesi: 25 menit · 55 menit · 35 menit."}
          </p>
        )}

        {sets.length > 0 && (
          <div className="mt-5 bg-[rgb(var(--fp-card-raised)/0.7)] border border-[rgb(var(--fp-gold)/0.2)] rounded-2xl p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-[rgb(var(--fp-muted))]">
                Set diselesaikan
              </span>

              <span className="font-bold text-[rgb(var(--fp-text))]">
                {completedCount} / {sets.length}
              </span>
            </div>

            <div className="h-2 bg-[rgb(var(--fp-track))] rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-[rgb(var(--fp-gold))] rounded-full transition-all"
                style={{
                  width: `${
                    (completedCount / sets.length) * 100
                  }%`,
                }}
              />
            </div>

            <p className="text-xs text-[rgb(var(--fp-muted))] mt-3">
              Selesai sempurna: {perfectCount} / {sets.length}
            </p>
          </div>
        )}
        </div>
      </header>

      {/* List Set Ujian */}
      <JlptLoginBanner show={guestLoginRequired === true && sets.length > 1} />
      <div className="space-y-4">
        {sets.length > 0 ? (
          sets.map((set, index: number) => {
            const result = results[set.id];
            // Aturan tamu: hanya Set 1 N5 yang bisa dicoba tanpa login.
            const guestFreeSet = level === "N5" && index === 0;
            const loginBlocked = guestLoginRequired === true && !guestFreeSet;

            const hasAnswers = result?.hasAnswers ?? false;
            const isFinished = result?.isFinished ?? false;
            const isPerfect = result?.isPerfect ?? false;
            const completedOnce =
              result?.completedOnce ?? false;
            const isPassed =
              (isFinished || completedOnce) &&
              (result?.score == null || result.score >= 60);

            let statusLabel = "BELUM DICOBA";
            let statusClass =
              "bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))]";
            let actionLabel = "Mulai Ujian";

            if (isPerfect) {
              statusLabel = "PERFECT COMPLETED";
              statusClass =
                "bg-[rgb(var(--fp-gold)/0.1)] border border-[rgb(var(--fp-gold)/0.3)] text-[rgb(var(--fp-gold))]";
              actionLabel = "Lihat Hasil";
            } else if (isFinished || (completedOnce && !hasAnswers)) {
              statusLabel = "SUDAH DICOBA · BISA DIULANG";
              statusClass =
                "bg-[rgb(var(--fp-track))] border border-[rgb(var(--fp-gold-dark))] text-[rgb(var(--fp-muted))]";
              actionLabel = isFinished
                ? "Lihat Hasil"
                : "Mulai Ujian";
            } else if (hasAnswers) {
              statusLabel = "SEDANG DIKERJAKAN";
              statusClass =
                "bg-[rgb(var(--fp-accent)/0.1)] border border-[rgb(var(--fp-accent)/0.3)] text-[rgb(var(--fp-accent))]";
              actionLabel = "Lanjutkan Ujian";
            }

            if (loginBlocked) {
              statusLabel = "WAJIB LOGIN";
              statusClass =
                "bg-[rgb(var(--fp-card-raised))] border border-[rgb(var(--fp-gold)/0.3)] text-[rgb(var(--fp-gold))]";
              actionLabel = "Login dulu";
            }

            const cardContent = (
              <>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-[rgb(var(--fp-text))] transition-colors mb-2 group-hover:text-[rgb(var(--fp-accent))]">
                      {set.title || `Set Ujian ${index + 1}`}
                    </h3>

                    <div className="flex flex-wrap gap-2 text-xs font-bold text-[rgb(var(--fp-muted))]">
                      <span className="bg-[rgb(var(--fp-card-raised))] px-2 py-1 rounded">
                        {set.sectionCounts?.vocab || 0} Vocab
                      </span>

                      <span className="bg-[rgb(var(--fp-card-raised))] px-2 py-1 rounded">
                        {set.sectionCounts?.grammar || 0} Tata Bahasa
                      </span>

                      <span className="bg-[rgb(var(--fp-card-raised))] px-2 py-1 rounded">
                        {set.sectionCounts?.reading || 0} Membaca
                      </span>

                      <span className="bg-[rgb(var(--fp-card-raised))] px-2 py-1 rounded">
                        {set.sectionCounts?.listening || 0} Mendengar
                      </span>
                    </div>

                    <div className="mt-4">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${statusClass}`}
                      >
                        {loginBlocked ? (
                          <Lock size={14} />
                        ) : isPerfect ? (
                          <CheckCircle2 size={14} />
                        ) : completedOnce || isFinished ? (
                          <RotateCcw size={14} />
                        ) : null}

                        {statusLabel}
                      </span>

                      {isPassed && !isPerfect && !loginBlocked && (
                        <span className="pointer-events-none inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[rgb(var(--fp-accent)/0.7)] text-[9px] font-black leading-none text-[rgb(var(--fp-accent)/0.85)] rotate-[-12deg] motion-reduce:rotate-0">
                          合格
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-3 font-bold transition-transform whitespace-nowrap ${
                      loginBlocked ? "" : "group-hover:translate-x-1"
                    } ${
                      loginBlocked || isPerfect
                        ? "text-[rgb(var(--fp-gold))]"
                        : "text-[rgb(var(--fp-accent))]"
                    }`}
                  >
                    {!loginBlocked && (isFinished || hasAnswers) && result?.score !== null && result?.score !== undefined && (
                      <span className="text-sm font-bold text-[rgb(var(--fp-muted))]">
                        Skor: {result.score}%
                      </span>
                    )}

                    {!loginBlocked && !isPerfect && (hasAnswers || isFinished || completedOnce) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          try {
                            localStorage.removeItem(`jlpt_result_${set.id}`);
                          } catch {}
                          router.push(`/jlpt/${level}/${set.id}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[rgb(var(--fp-gold-dark))] bg-[rgb(var(--fp-card-raised))] px-2.5 py-1.5 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
                      >
                        <RotateCcw size={13} />
                        Ulangi
                      </button>
                    )}

                    {actionLabel}

                    {loginBlocked ? (
                      <Lock size={22} />
                    ) : isPerfect ? (
                      <Trophy size={22} />
                    ) : (
                      <PlayCircle size={24} />
                    )}
                  </div>
                </div>
              </>
            );

            const cardClassName =
              "jlpt-set-card w-full block text-left bg-[rgb(var(--fp-card))] border border-[rgb(var(--fp-gold)/0.28)] rounded-[24px] p-6 transition-all duration-500 group";

            return loginBlocked ? (
              <div
                key={set.id}
                aria-disabled="true"
                aria-label={`${set.title || `Set Ujian ${index + 1}`} wajib login`}
                style={{ "--i": index } as CSSProperties}
                className={`${cardClassName} cursor-not-allowed opacity-80`}
              >
                {cardContent}
              </div>
            ) : (
              <Link
                key={set.id}
                href={`/jlpt/${level}/${set.id}`}
                style={{ "--i": index } as CSSProperties}
                className={cardClassName}
              >
                {cardContent}
              </Link>
            );
          })
        ) : (
          <div className="text-center py-16 bg-[rgb(var(--fp-card))] border border-[rgb(var(--fp-line)/0.10)] rounded-2xl">
            <p className="text-[rgb(var(--fp-muted))]">
              Belum ada set ujian untuk level {level}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}