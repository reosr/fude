"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  BookText,
  BriefcaseBusiness,
  GraduationCap,
  Layers,
  MessageCircle,
  Trophy,
} from "lucide-react";
import jlptIndex from "@/data/jlpt-index.json";
import { CountUp } from "./CountUp";
import storyIndex from "@/data/story-index.json";
import practicalVocabData from "@/data/practical-vocab.json";
import sswVocabData from "@/data/ssw-vocab.json";
import { getProgress } from "@/lib/progress";
import { getUnlockedVocab } from "@/lib/vocab";
import { getActiveVocabularyTrack } from "@/lib/vocab-preferences";
import {
  PROFILE_UPDATED_EVENT,
  XP_REWARDS_KEY,
  XP_UPDATED_EVENT,
} from "@/lib/gamification";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { getMemorizedVocabKeys } from "@/lib/memorized";
import { getMemorizedVocabKey } from "@/lib/vocab-identity";
import { useIrodoriProgress } from "@/lib/irodori-progress";
import { getCompletedJlptSetIds, useStudyProgress } from "@/lib/study-progress";

type FlashcardProgress = {
  memorized: number;
  available: number;
};

type VocabPracticeProgress = {
  mastered: number;
  available: number;
};

function getVocabPracticeKeys(): Set<string> {
  const keys = new Set<string>();
  if (typeof window === "undefined") return keys;
  try {
    const raw = window.localStorage.getItem(XP_REWARDS_KEY);
    const rewards: string[] = raw ? JSON.parse(raw) : [];
    for (const id of rewards) {
      if (typeof id !== "string" || !id.startsWith("vocab-practice:")) continue;
      const rest = id.slice("vocab-practice:".length);
      const sep = rest.indexOf(":");
      if (sep < 0) continue;
      keys.add(`${rest.slice(0, sep)}|${rest.slice(sep + 1)}`);
    }
  } catch {
    // Abaikan data reward yang tidak valid.
  }
  return keys;
}

const IRODORI_PREFIXES = [
  "starter-",
  "elementary1-",
  "elementary2-",
  "preintermediate-",
];

const JLPT_TOTAL_SETS = jlptIndex.reduce(
  (total, level) => total + (Array.isArray(level.sets) ? level.sets.length : 0),
  0
);

export default function LearningJourneyOverview() {
  const irodoriProgress = useIrodoriProgress();
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  const studyProgress = useStudyProgress();
  const [completedBab, setCompletedBab] = useState(0);
  const [completedJlpt, setCompletedJlpt] = useState(0);
  const [localReady, setLocalReady] = useState(false);
  const [flashReady, setFlashReady] = useState(false);
  const [flashcardProgress, setFlashcardProgress] = useState<FlashcardProgress>({
    memorized: 0,
    available: 0,
  });
  const [vocabPractice, setVocabPractice] = useState<VocabPracticeProgress>({
    mastered: 0,
    available: 0,
  });

  const refreshLocalProgress = useCallback(() => {
    const currentBab = Math.min(51, Math.max(1, getProgress()));
    setCompletedBab(Math.min(50, Math.max(0, currentBab - 1)));
    setCompletedJlpt(getCompletedJlptSetIds().length);
  }, []);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      refreshLocalProgress();
      setLocalReady(true);

      // Tunggu status akses selesai dicek, supaya hitungannya sama dengan halaman Flashcard.
      if (adminLoading) return;

      try {
        const vocab = (
          await getUnlockedVocab(isAdmin ? 50 : getProgress(), {
            track: getActiveVocabularyTrack(),
            includeLocked: isAdmin,
          })
        ).items;
        if (!active) return;

        const availableKeys = new Set(vocab.map(getMemorizedVocabKey));
        const memorizedKeys = new Set(
          (await getMemorizedVocabKeys(vocab)).filter((key) => availableKeys.has(key))
        );

        setFlashcardProgress({
          memorized: memorizedKeys.size,
          available: availableKeys.size,
        });

        const availableRawKeys = new Set(
          vocab.map((item) => `${item.kanji}|${item.kana}`)
        );
        const masteredPractice = [...getVocabPracticeKeys()].filter((key) =>
          availableRawKeys.has(key)
        ).length;
        setVocabPractice({
          mastered: masteredPractice,
          available: availableKeys.size,
        });
        setFlashReady(true);
      } catch (error) {
        console.error("Gagal memuat ringkasan Flashcard:", error);
        setFlashReady(true);
      }
    };

    const handleRefresh = () => {
      void refresh();
    };

    void refresh();
    window.addEventListener("storage", handleRefresh);
    window.addEventListener("focus", handleRefresh);
    window.addEventListener("fude:local-data-changed", handleRefresh);
    window.addEventListener("fude:irodori-progress-updated", handleRefresh);
    window.addEventListener(PROFILE_UPDATED_EVENT, handleRefresh);
    window.addEventListener(XP_UPDATED_EVENT, handleRefresh);

    return () => {
      active = false;
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("focus", handleRefresh);
      window.removeEventListener("fude:local-data-changed", handleRefresh);
      window.removeEventListener("fude:irodori-progress-updated", handleRefresh);
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleRefresh);
      window.removeEventListener(XP_UPDATED_EVENT, handleRefresh);
    };
  }, [refreshLocalProgress, isAdmin, adminLoading]);

  const validPracticalIds = new Set(practicalVocabData.map((category) => category.id));
  const completedPractical = new Set(
    studyProgress.completedPracticalCategories.filter((id) => validPracticalIds.has(id))
  ).size;

  const validSswIds = new Set(sswVocabData.map((field) => field.id));
  const completedSsw = new Set(
    (studyProgress.completedSswFields ?? []).filter((id) => validSswIds.has(id))
  ).size;

  const validStoryIds = new Set(storyIndex.map((story) => story.id));
  const completedStories = new Set(
    studyProgress.completedStories.filter((id) => validStoryIds.has(id))
  ).size;

  const validIrodoriIds = new Set(
    irodoriProgress.completedLessons.filter((id) =>
      IRODORI_PREFIXES.some((prefix) => {
        if (!id.startsWith(prefix)) return false;
        const lessonNumber = Number(id.slice(prefix.length));
        return Number.isInteger(lessonNumber) && lessonNumber >= 1 && lessonNumber <= 18;
      })
    )
  );
  const completedIrodori = validIrodoriIds.size;

  const cards = [
    {
      title: "Minna no Nihongo",
      subtitle: "Jalur materi utama",
      detail: `${completedBab}/50 bab selesai`,
      current: completedBab,
      total: 50,
      pending: !localReady,
      href: "/belajar",
      icon: BookOpen,
      tone: "text-[#F06A6E]",
      bar: "bg-[#C93438]",
    },
    {
      title: "Irodori",
      subtitle: "Jalur komunikasi A1–B1",
      detail: `${completedIrodori}/72 pelajaran selesai`,
      current: completedIrodori,
      total: 72,
      href: "/irodori",
      icon: BookText,
      tone: "text-[#D9B66D]",
      bar: "bg-[#B8860B]",
    },
    {
      title: "Latihan JLPT",
      subtitle: "Pilih level N5–N1",
      detail: `${completedJlpt}/${JLPT_TOTAL_SETS} set selesai`,
      current: completedJlpt,
      total: JLPT_TOTAL_SETS,
      pending: !localReady,
      href: "/jlpt",
      icon: Trophy,
      tone: "text-[#D9B66D]",
      bar: "bg-[#B8860B]",
    },
    {
      title: "Ungkapan Praktis",
      subtitle: "Situasi sehari-hari di Jepang",
      detail: `${completedPractical}/${practicalVocabData.length} kategori selesai`,
      current: completedPractical,
      total: practicalVocabData.length,
      href: "/ungkapan-praktis",
      icon: MessageCircle,
      tone: "text-[#D9B66D]",
      bar: "bg-[#B8860B]",
    },
    {
      title: "SSW (特定技能)",
      subtitle: "Kosakata bidang kerja",
      detail: `${completedSsw}/${sswVocabData.length} bidang selesai`,
      current: completedSsw,
      total: sswVocabData.length,
      href: "/ssw",
      icon: BriefcaseBusiness,
      tone: "text-[#8FB8E8]",
      bar: "bg-[#5B88BD]",
    },
    {
      title: "Latihan Baca",
      subtitle: "Cerita dan percakapan",
      detail: `${completedStories}/${storyIndex.length} cerita selesai dibaca`,
      current: completedStories,
      total: storyIndex.length,
      href: "/baca",
      icon: BookText,
      tone: "text-[#8FB8E8]",
      bar: "bg-[#5B88BD]",
    },
    {
      title: "Flashcard",
      subtitle: "Kosakata yang sudah dihafal",
      detail: `${flashcardProgress.memorized}/${flashcardProgress.available} kata dihafal`,
      current: flashcardProgress.memorized,
      total: flashcardProgress.available,
      pending: !flashReady,
      href: "/flashcard",
      icon: Layers,
      tone: "text-[#8ED8B4]",
      bar: "bg-[#269B70]",
    },
    {
      title: "Latihan Kosakata",
      subtitle: "Uji hafalan arti kosakata",
      detail: `${vocabPractice.mastered}/${vocabPractice.available} kata dikuasai`,
      current: vocabPractice.mastered,
      total: vocabPractice.available,
      pending: !flashReady,
      href: "/latihan-kosakata",
      icon: GraduationCap,
      tone: "text-[#C3A6E8]",
      bar: "bg-[#7D5BB8]",
    },
  ];

  return (
    <section className="fude-journey space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="fude-journey-title text-xl font-bold text-[#EAE6DD]">
            Progres Semua Modul
          </h3>
          <p className="fude-journey-description mt-1 text-[13px] leading-relaxed text-[#B5B0A7]">
            Setiap jalur punya progres sendiri.
          </p>
        </div>
        <Link
          href="/profil"
          className="fude-journey-profile-link text-sm font-semibold text-[#D9B66D] transition-colors hover:text-[#F0D38A]"
        >
          Lihat profil
        </Link>
      </div>

      <div className="fude-home-module-card grid overflow-hidden rounded-2xl border border-[#33312E] bg-[#1E1D1B]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          const percent = card.total > 0
            ? Math.min(100, Math.round((card.current / card.total) * 100))
            : 0;
          const pending = Boolean(card.pending);
          const notStarted = !pending && card.current === 0;

          return (
            <Link
              key={card.title}
              href={card.href}
              className="fude-journey-row group border-t border-[#33312E] px-4 py-3.5 first:border-t-0 md:odd:border-r md:[&:nth-child(2)]:border-t-0"
            >
              <div className="flex items-center gap-3">
                <span className="fude-home-module-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#33312E] bg-[#121110]/70">
                  <Icon size={17} className={card.tone} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="fude-home-module-title truncate text-sm font-bold text-[#EAE6DD] group-hover:text-[#D9B66D]">
                    {card.title}
                  </h4>
                  <p className="fude-home-module-subtitle truncate text-xs text-[#B5B0A7]">
                    {card.subtitle}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-sm tabular-nums ${
                    notStarted
                      ? "fude-home-module-detail text-xs font-medium text-[#8A857C]"
                      : "fude-home-module-percent font-bold text-[#C5C0B7]"
                  }`}
                >
                  {pending ? (
                    "–"
                  ) : notStarted ? (
                    "Belum mulai"
                  ) : (
                    <>
                      <CountUp value={percent} enabled={!pending} />%
                    </>
                  )}
                </span>
              </div>

              <div
                className="fude-home-module-progress-track mt-3 h-1.5 overflow-hidden rounded-full bg-[#121110]"
                role="progressbar"
                aria-label={`Progres ${card.title}`}
                aria-valuemin={0}
                aria-valuemax={Math.max(1, card.total)}
                aria-valuenow={Math.min(card.current, card.total)}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 motion-reduce:transition-none ${card.bar}`}
                  style={{ width: `${pending ? 0 : percent}%` }}
                />
              </div>
              <p className="fude-home-module-detail mt-1.5 text-xs font-medium text-[#B5B0A7]">
                {pending ? (
                  <span
                    className="inline-block h-3 w-28 animate-pulse rounded bg-[#A3A099]/20 align-middle"
                    aria-hidden="true"
                  />
                ) : (
                  card.detail
                )}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
