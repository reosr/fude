"use client";

import { useState, useEffect, useMemo, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { Play, Square, BookOpen, CheckCircle2, Check, ArrowUpRight } from "lucide-react";
import BackButton from "@/components/BackButton";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import storyIndex from "../../data/story-index.json";
import practicalVocabData from "@/data/practical-vocab.json";
import AudioButton from "@/components/AudioButton";
import { loadStory } from "../../data/story-loaders";
import type { StoryDetail } from "../../data/story-types";
import { completeReadingStory, useStudyProgress } from "@/lib/study-progress";
import { getFudeProfile, saveFudeProfile } from "@/lib/gamification";
import { assetUrl } from "@/lib/asset-url";
import JapaneseReading from "@/components/JapaneseReading";
import SlidingTabs from "@/components/SlidingTabs";
import InFeedGrid from "@/components/InFeedGrid";
import "../profil/fude-profile-themes.css";
import "./baca-reader.css";

// Pilihan tampilan teks. Disimpan per browser supaya tidak perlu diatur ulang.
type DisplayPrefs = {
  furigana: boolean;
  kana: boolean;
  romaji: boolean;
  translation: boolean;
};

const DISPLAY_KEY = "fude-reading-display-v1";

// Baris kana lengkap isinya sama dengan furigana, jadi mati secara bawaan.
const DEFAULT_DISPLAY: DisplayPrefs = {
  furigana: true,
  kana: false,
  romaji: true,
  translation: true,
};

const DISPLAY_OPTIONS: { key: keyof DisplayPrefs; label: string }[] = [
  { key: "furigana", label: "Furigana" },
  { key: "kana", label: "Kana" },
  { key: "romaji", label: "Romaji" },
  { key: "translation", label: "Terjemahan" },
];

// Token warna aksen per penutur, urut sesuai kemunculan pertama dalam cerita.
const SPEAKER_TONES = ["--fp-gold", "--fp-accent", "--fp-info", "--fp-success"];

function formatBabs(babs?: number[]) {
  if (!babs || babs.length === 0) return "";
  const sorted = [...babs].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i <= sorted.length; i++) {
    const current = sorted[i];
    if (current === prev + 1) {
      prev = current;
      continue;
    }
    parts.push(start === prev ? String(start) : `${start}–${prev}`);
    start = current;
    prev = current;
  }
  return parts.join(", ");
}

export default function Baca() {
  const studyProgress = useStudyProgress();
  const { speed } = useAudioSpeed();
  const speedRef = useRef(speed);
  const [selectedStory, setSelectedStory] = useState<StoryDetail | null>(null);
  const [isStoryLoading, setIsStoryLoading] = useState(false);
  const [storyLoadError, setStoryLoadError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [display, setDisplay] = useState<DisplayPrefs>(DEFAULT_DISPLAY);
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [babFilter, setBabFilter] = useState<string>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [readingIndex, setReadingIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);
  // Auto-scroll hanya saat "Putar semua", bukan saat satu kalimat diputar manual.
  const playAllRef = useRef(false);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const levels = useMemo(
    () => Array.from(new Set(storyIndex.map((story) => String(story.level)))).sort(),
    []
  );

  const babGroups = useMemo(() => {
    return levels
      .map((level) => {
        const babs = Array.from(
          new Set(
            storyIndex
              .filter((story) => String(story.level) === level)
              .flatMap((story) => (Array.isArray(story.babs) ? story.babs : []))
          )
        ).sort((a, b) => a - b);
        return { level, babs };
      })
      .filter((group) => group.babs.length > 0);
  }, [levels]);

  const handleLevelChange = (next: string) => {
    setLevelFilter(next);
    setBabFilter("all");
  };

  const handleBabChange = (value: string) => {
    setBabFilter(value);
    if (value !== "all") {
      const [level] = value.split(":");
      if (levelFilter !== level) setLevelFilter(level);
    }
  };

  const speakerColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const sentence of selectedStory?.sentences ?? []) {
      if (!sentence.speaker || sentence.speaker === "Narator") continue;
      if (!map.has(sentence.speaker)) {
        map.set(sentence.speaker, SPEAKER_TONES[map.size % SPEAKER_TONES.length]);
      }
    }
    return map;
  }, [selectedStory]);

  useEffect(() => {
    audioRef.current = new Audio();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
  }, [speed]);

  // Baca pilihan tampilan setelah halaman muncul (localStorage tidak ada di server).
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const profileDisplay = getFudeProfile().readingDisplay;
        if (profileDisplay) {
          setDisplay({
            furigana: typeof profileDisplay.furigana === "boolean" ? profileDisplay.furigana : DEFAULT_DISPLAY.furigana,
            kana: typeof profileDisplay.kana === "boolean" ? profileDisplay.kana : DEFAULT_DISPLAY.kana,
            romaji: typeof profileDisplay.romaji === "boolean" ? profileDisplay.romaji : DEFAULT_DISPLAY.romaji,
            translation:
              typeof profileDisplay.translation === "boolean" ? profileDisplay.translation : DEFAULT_DISPLAY.translation,
          });
          return;
        }
        const raw = window.localStorage.getItem(DISPLAY_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<DisplayPrefs>;
        setDisplay({
          furigana: typeof saved.furigana === "boolean" ? saved.furigana : DEFAULT_DISPLAY.furigana,
          kana: typeof saved.kana === "boolean" ? saved.kana : DEFAULT_DISPLAY.kana,
          romaji: typeof saved.romaji === "boolean" ? saved.romaji : DEFAULT_DISPLAY.romaji,
          translation:
            typeof saved.translation === "boolean" ? saved.translation : DEFAULT_DISPLAY.translation,
        });
      } catch {
        // Penyimpanan tidak tersedia atau datanya rusak: pakai pilihan bawaan.
      }
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const toggleDisplay = (key: keyof DisplayPrefs) => {
    const next = { ...display, [key]: !display[key] };
    setDisplay(next);
    try {
      window.localStorage.setItem(DISPLAY_KEY, JSON.stringify(next));
    } catch {
      // Tidak tersimpan, tapi tampilan tetap berubah untuk sesi ini.
    }
    try {
      saveFudeProfile({ readingDisplay: next });
    } catch {
      // Profil belum bisa disimpan; tampilan tetap tersimpan lokal.
    }
  };

  // Kalimat yang sedang diputar selalu disorot dan diikuti gulirannya.
  useEffect(() => {
    if (activeIndex === null || !isPlaying) return;
    const row = rowRefs.current[activeIndex];
    if (!row) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: playAllRef.current ? "center" : "nearest",
    });
  }, [activeIndex, isPlaying]);

  // Posisi baca: kalimat teratas di layar dan progres gulir halaman.
  useEffect(() => {
    if (!selectedStory) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      const anchor = window.innerHeight * 0.42;
      let current = 0;
      rowRefs.current.forEach((row, index) => {
        if (row && row.getBoundingClientRect().top <= anchor) current = index;
      });
      // Di dasar halaman, kalimat terakhir pasti sudah terbaca.
      if (max > 0 && window.scrollY >= max - 2) {
        for (let i = rowRefs.current.length - 1; i >= 0; i -= 1) {
          if (rowRefs.current[i]) {
            current = i;
            break;
          }
        }
      }
      setReadingIndex(current);
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [selectedStory]);

  const stopAudio = () => {
    isPlayingRef.current = false;
    playAllRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setActiveIndex(null);
  };

  const openStory = async (storyId: string) => {
    stopAudio();
    setIsStoryLoading(true);
    setStoryLoadError(false);

    try {
      const story = await loadStory(storyId);

      rowRefs.current = [];
      setReadingIndex(0);
      setScrollProgress(0);
      setSelectedStory(story);
      window.scrollTo(0, 0);
    } catch (error) {
      console.error("Gagal memuat cerita:", error);
      setStoryLoadError(true);
    } finally {
      setIsStoryLoading(false);
    }
  };

  useEffect(() => {
    const requestedStoryId = new URLSearchParams(window.location.search).get("story");
    const isKnownStory = storyIndex.some((story) => story.id === requestedStoryId);

    if (!requestedStoryId || !isKnownStory) return;

    // Jalankan setelah effect selesai agar perubahan state tidak terjadi
    // secara sinkron di dalam body effect.
    const timeoutId = window.setTimeout(() => {
      void openStory(requestedStoryId);
    }, 0);

    return () => window.clearTimeout(timeoutId);
    // Deep link hanya diperiksa sekali saat halaman dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playOne = (url: string, index: number, rate: number) => {
    return new Promise<void>((resolve) => {
      if (!audioRef.current) return resolve();
      const audio = audioRef.current;
      audio.src = url;
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      setActiveIndex(index);
      audio.onended = () => resolve();
      audio.onerror = () => {
        console.error("Gagal muter:", url);
        resolve();
      };
      audio.play().catch((err) => {
        console.warn("Browser ngeblokir audio:", err);
        resolve();
      });
    });
  };

  const playAudio = async (storyId: string, index: number) => {
    stopAudio();
    isPlayingRef.current = true;
    setIsPlaying(true);
    const url = assetUrl(`/audio/${storyId}-${index + 1}.mp3`);
    await playOne(url, index, speedRef.current);
    if (isPlayingRef.current) {
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  const playAll = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    const story = selectedStory;
    if (!story) return;

    stopAudio();
    isPlayingRef.current = true;
    playAllRef.current = true;
    setIsPlaying(true);
    for (let i = 0; i < story.sentences.length; i++) {
      if (!isPlayingRef.current) break;
      const url = assetUrl(`/audio/${story.id}-${i + 1}.mp3`);
      await playOne(url, i, speedRef.current);
    }
    if (isPlayingRef.current) {
      playAllRef.current = false;
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  if (isStoryLoading) {
    return (
      <div className="fude-reading-page flex min-h-[50vh] items-center justify-center text-sm font-semibold tracking-wider text-[rgb(var(--fp-muted))]">
        Memuat cerita...
      </div>
    );
  }

  if (!selectedStory) {
    const visibleStories = storyIndex.filter((story) => {
      if (levelFilter !== "all" && String(story.level) !== levelFilter) return false;
      if (babFilter !== "all") {
        const [babLevel, babValue] = babFilter.split(":");
        if (String(story.level) !== babLevel) return false;
        if (!Array.isArray(story.babs) || !story.babs.includes(Number(babValue))) return false;
      }
      if (unreadOnly && studyProgress.completedStories.includes(story.id)) return false;
      return true;
    });

    const levelOptions = [
      { key: "all", label: "Semua level", count: storyIndex.length },
      ...levels.map((level) => ({
        key: level,
        label: level,
        count: storyIndex.filter((story) => String(story.level) === level).length,
      })),
    ];

    // Senada dengan chip tonal pada SlidingTabs, tapi ini sakelar (bisa nyala bersama filter level).
    const unreadChipClass =
      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors duration-300 motion-reduce:transition-none sm:text-xs " +
      (unreadOnly
        ? "border-[rgb(var(--fp-gold)/0.55)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-bright))]"
        : "border-[rgb(var(--fp-line)/0.14)] text-[rgb(var(--fp-muted))] hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-text))]");

    return (
      <div className="fude-reading-page relative max-w-5xl mx-auto space-y-6 pb-28">
        {/* HEADER */}
        <header className="flex items-end justify-between gap-4 px-1">
          <div>
            <p className="text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
              FUDE • ARSIP CERITA
            </p>
            <h1 className="mt-1 flex flex-wrap items-baseline gap-x-3 text-2xl font-black text-[rgb(var(--fp-text))] md:text-3xl">
              <span className="font-serif leading-none">読み物</span>
              <span>Latihan Baca</span>
            </h1>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card))] px-4 py-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-[rgb(var(--fp-accent))]" />
            <span className="text-[10px] font-bold tracking-widest text-[rgb(var(--fp-gold-pale))]">
              {storyIndex.length} CERITA
            </span>
          </div>
        </header>

        {/* FILTER */}
        <section className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-4 md:p-5">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[rgb(var(--fp-accent)/0.08)] blur-3xl" />
          <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label="Filter cerita">
            <SlidingTabs
              variant="tonal"
              options={levelOptions}
              value={levelFilter}
              onChange={handleLevelChange}
            />
            <select
              value={babFilter}
              onChange={(event) => handleBabChange(event.target.value)}
              aria-label="Filter bab"
              className="rounded-full border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] px-3 py-1.5 text-[11px] font-bold text-[rgb(var(--fp-muted))] outline-none transition-colors duration-300 hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-text))] focus-visible:border-[rgb(var(--fp-gold)/0.55)] sm:text-xs"
            >
              <option value="all">Semua bab</option>
              {babGroups.map((group) => (
                <optgroup key={group.level} label={group.level}>
                  {group.babs.map((bab) => (
                    <option key={bab} value={`${group.level}:${bab}`}>
                      Bab {bab}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <span className="mx-1 hidden h-4 w-px bg-[rgb(var(--fp-line)/0.12)] sm:block" aria-hidden="true" />
            <button
              type="button"
              aria-pressed={unreadOnly}
              onClick={() => setUnreadOnly((value) => !value)}
              className={unreadChipClass}
            >
              {unreadOnly && <Check size={12} strokeWidth={2.6} aria-hidden="true" />}
              Belum dibaca
            </button>
          </div>
        </section>

        {storyLoadError && (
          <p className="rounded-2xl border border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-card))] p-4 text-sm text-[rgb(var(--fp-gold-pale))]">
            Gagal memuat cerita. Silakan coba pilih cerita lagi.
          </p>
        )}

        {visibleStories.length === 0 ? (
          <p className="rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-6 text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
            Tidak ada cerita yang cocok dengan filter ini. Ubah level atau matikan &quot;Belum dibaca&quot;.
          </p>
        ) : (
          <InFeedGrid
            items={visibleStories}
            getKey={(story) => story.id}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
            renderItem={(story) => {
              const done = studyProgress.completedStories.includes(story.id);
              return (
                <button
                  key={story.id}
                  onClick={() => openStory(story.id)}
                  className="group relative flex h-full min-h-[176px] flex-col overflow-hidden rounded-[24px] border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-5 text-left transition-all duration-500 hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.55)] hover:shadow-[0_18px_50px_rgba(0,0,0,0.35),0_0_34px_rgb(var(--fp-gold)/0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(140deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 55%, rgb(var(--fp-card-deep)))",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-5 select-none font-serif text-[96px] leading-none text-[rgb(var(--fp-gold)/0.08)] transition-colors duration-500 group-hover:text-[rgb(var(--fp-gold)/0.15)]"
                  >
                    読
                  </span>

                  <div className="relative flex w-full flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-3 py-1 text-[10px] font-black tracking-[0.18em] text-[rgb(var(--fp-gold-bright))]">
                        TINGKAT {story.level}
                      </span>
                      {story.babs && story.babs.length > 0 && (
                        <span className="rounded-full border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] px-2.5 py-1 text-[10px] font-bold text-[rgb(var(--fp-muted))]">
                          Bab {formatBabs(story.babs)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {done && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[rgb(var(--fp-success))]">
                          <CheckCircle2 size={11} /> Selesai
                        </span>
                      )}
                      {story.isNatural && (
                        <span className="rounded-full border border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-accent)/0.12)] px-2 py-0.5 text-[10px] font-bold text-[rgb(var(--fp-gold-pale))]">
                          Alami
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="relative mt-4 text-lg font-bold leading-snug text-[rgb(var(--fp-text))] transition-colors duration-300 group-hover:text-[rgb(var(--fp-gold-bright))]">
                    {story.title}
                  </h3>
                  <p className="relative mt-2 line-clamp-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                    {story.previewId}
                  </p>

                  <div className="relative mt-auto flex w-full items-center justify-between pt-5">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-dim))]">
                      BACA CERITA
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgb(var(--fp-gold)/0.45)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))] transition duration-300 group-hover:bg-[rgb(var(--fp-gold))] group-hover:text-[rgb(var(--fp-card-deep))]">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </button>
              );
            }}
          />
        )}
      </div>
    );
  }

  const relatedPracticalCategory = practicalVocabData.find((category) =>
    category.relatedStories.some((story) => story.id === selectedStory.id)
  );
  const isStoryCompleted = studyProgress.completedStories.includes(selectedStory.id);
  const totalSentences = selectedStory.sentences.length;
  // Perkiraan kasar: sekitar 12 detik per kalimat termasuk membaca terjemahan.
  const estimatedMinutes = Math.max(1, Math.round((totalSentences * 12) / 60));
  const storyPosition = storyIndex.findIndex((story) => story.id === selectedStory.id);
  const nextStory = storyPosition >= 0 ? storyIndex[storyPosition + 1] ?? null : null;
  const speakerOrder = Array.from(
    new Set(
      selectedStory.sentences
        .map((sentence) => sentence.speaker)
        .filter((speaker) => speaker && speaker !== "Narator")
    )
  );
  const currentIndex = activeIndex !== null ? activeIndex : readingIndex;
  const progressPercent = totalSentences > 0
    ? Math.round(((Math.min(currentIndex, totalSentences - 1) + 1) / totalSentences) * 100)
    : 0;
  const isPlayingSentence = isPlaying && activeIndex !== null;

  return (
    <div className="fude-reading-page baca-reader max-w-5xl mx-auto space-y-6 pb-28">
      <div className="baca-progress" aria-hidden="true">
        <span className="baca-progress__bar" style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <BackButton
          label="Kembali"
          onClick={() => {
            stopAudio();
            setSelectedStory(null);
            window.history.replaceState(null, "", "/baca");
            window.scrollTo(0, 0);
          }}
        />

        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card))] px-3.5 py-2 text-[11px] font-bold tracking-wider text-[rgb(var(--fp-gold-pale))] sm:text-xs">
          <BookOpen size={13} className="text-[rgb(var(--fp-gold-bright))]" />
          <span>Tingkat {selectedStory.level}</span>
        </div>
      </div>

      {/* JUDUL + INFO RINGKAS */}
      <section
        className="baca-hero relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.18), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.10), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
        <span
          aria-hidden="true"
          className="baca-hero__mark pointer-events-none absolute right-4 top-3 select-none font-serif text-[96px] leading-none text-[rgb(var(--fp-gold)/0.10)] md:text-[120px]"
        >
          読
        </span>

        {(selectedStory.isNatural || isStoryCompleted) && (
          <div className="relative mb-3 flex flex-wrap items-center gap-2">
            {selectedStory.isNatural && (
              <span className="rounded-full border border-[rgb(var(--fp-accent)/0.4)] bg-[rgb(var(--fp-accent)/0.12)] px-2.5 py-0.5 text-[10px] font-bold text-[rgb(var(--fp-gold-pale))]">
                Kecepatan alami
              </span>
            )}
            {isStoryCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[rgb(var(--fp-success-border)/0.4)] bg-[rgb(var(--fp-success-card))] px-2.5 py-0.5 text-[10px] font-bold text-[rgb(var(--fp-success))]">
                <CheckCircle2 size={11} /> Selesai dibaca
              </span>
            )}
          </div>
        )}
        <h2 className="relative text-3xl font-bold leading-tight text-[rgb(var(--fp-text))] md:text-4xl">
          {selectedStory.title}
        </h2>
        <div className="relative mt-2 flex flex-wrap items-center gap-2 text-sm text-[rgb(var(--fp-muted))]">
          {selectedStory.babs && selectedStory.babs.length > 0 && (
            <span className="rounded-full border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] px-2.5 py-0.5 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
              Bab {formatBabs(selectedStory.babs)}
            </span>
          )}
          <span>{totalSentences} kalimat, perkiraan {estimatedMinutes} menit baca</span>
        </div>
      </section>

      {/* BAR KONTROL: tetap terlihat saat scroll */}
      <div className="sticky top-16 md:top-3 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card)/0.92)] px-3 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.35)] backdrop-blur-md">
        <button
          type="button"
          onClick={playAll}
          className={`px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors duration-300 ${
            isPlaying
              ? "flex items-center justify-center gap-2 rounded-full border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-text))]"
              : "flex items-center justify-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.55)] bg-[rgb(var(--fp-gold)/0.16)] text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.26)]"
          }`}
        >
          {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          {isPlaying ? "Hentikan" : "Putar semua"}
        </button>

        <div className="flex min-w-[11rem] flex-1 items-center gap-2.5">
          <div
            className="baca-bar__track"
            role="progressbar"
            aria-label={isPlayingSentence ? "Posisi kalimat yang sedang diputar" : "Posisi baca"}
            aria-valuemin={0}
            aria-valuemax={totalSentences}
            aria-valuenow={Math.min(currentIndex + 1, totalSentences)}
          >
            <div className="baca-bar__fill" style={{ width: `${progressPercent}%` }}>
              <span className="baca-bar__flow" aria-hidden="true" />
            </div>
          </div>
          <span className="baca-bar__count">
            {isPlayingSentence && <span className="baca-bar__dot" aria-hidden="true" />}
            Kalimat {Math.min(currentIndex + 1, totalSentences)} / {totalSentences}
          </span>
        </div>

        <div
          role="group"
          aria-label="Tampilan teks"
          className="flex max-w-full items-center gap-1.5 overflow-x-auto"
        >
          {DISPLAY_OPTIONS.map(({ key, label }) => {
            const on = display[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDisplay(key)}
                className={
                  "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors duration-300 " +
                  (on
                    ? "border-[rgb(var(--fp-gold)/0.55)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-bright))]"
                    : "border-[rgb(var(--fp-line)/0.14)] text-[rgb(var(--fp-dim))] hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-text))]")
                }
              >
                {on && <Check size={11} strokeWidth={2.6} aria-hidden="true" />}
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ISI CERITA */}
      <section
        className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] p-2 shadow-xl md:p-4"
        style={{
          backgroundImage:
            "linear-gradient(160deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 42%, rgb(var(--fp-card-deep)))",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-8 hidden select-none font-serif text-[140px] leading-none text-[rgb(var(--fp-gold)/0.045)] md:block"
          style={{ writingMode: "vertical-rl" }}
        >
          物語
        </span>

        <div className="relative flex flex-col gap-2">
          {selectedStory.sentences.map((s, i) => {
            const isNarrator = s.speaker === "Narator";
            const isActive = activeIndex === i;
            const isDimmed = isPlayingSentence && !isActive;
            const tone = isNarrator
              ? "var(--fp-muted)"
              : `var(${speakerColors.get(s.speaker) ?? "--fp-gold"})`;
            const side = !isNarrator && speakerOrder.indexOf(s.speaker) % 2 === 1 ? "right" : "left";
            const audioButton = (
              <AudioButton
                variant="icon"
                playing={isPlaying && isActive}
                ariaLabel={`Putar kalimat ${i + 1}`}
                className="shrink-0"
                onClick={() => {
                  if (isPlaying && isActive) {
                    stopAudio();
                    return;
                  }
                  void playAudio(selectedStory.id, i);
                }}
              />
            );

            if (isNarrator) {
              return (
                <div
                  key={i}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={`baca-row baca-row--narr ${isActive ? "baca-row--active" : ""} ${isDimmed ? "baca-row--dim" : ""}`}
                >
                  {audioButton}
                  <div className="min-w-0 flex-1">
                    <JapaneseReading
                      html={s.jp}
                      allowIndexFallback
                      romaji={s.romaji}
                      translation={s.id}
                      contentClassName={`block text-lg md:text-xl font-mincho leading-[2] text-[rgb(var(--fp-muted))] [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold-bright))] ${display.furigana ? "" : "[&_rt]:!hidden"}`}
                      kanaClassName={
                        display.kana
                          ? "mt-1 font-mincho text-sm md:text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                          : "!hidden"
                      }
                      romajiClassName={
                        display.romaji ? "mt-1 text-sm text-[rgb(var(--fp-gold))] italic" : "!hidden"
                      }
                      translationClassName={
                        display.translation ? "mt-1 text-sm text-[rgb(var(--fp-muted))] leading-snug" : "!hidden"
                      }
                    />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                aria-current={isActive ? "true" : undefined}
                data-side={side}
                style={{ "--baca-tone": tone } as CSSProperties}
                className={`baca-row baca-row--say ${isActive ? "baca-row--active" : ""} ${isDimmed ? "baca-row--dim" : ""}`}
              >
                <span className="baca-avatar" aria-hidden="true">
                  {s.speaker.charAt(0)}
                </span>
                <div className="baca-bubble">
                  <p className="baca-bubble__speaker">
                    {s.speaker}
                    {isActive && isPlaying && (
                      <span className="baca-eq" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                        <span />
                      </span>
                    )}
                  </p>
                  <JapaneseReading
                    html={s.jp}
                    allowIndexFallback
                    romaji={s.romaji}
                    translation={s.id}
                    contentClassName={`block text-xl md:text-2xl font-mincho leading-[2] text-[rgb(var(--fp-text))] [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold-bright))] ${display.furigana ? "" : "[&_rt]:!hidden"}`}
                    kanaClassName={
                      display.kana
                        ? "mt-1 font-mincho text-sm md:text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                        : "!hidden"
                    }
                    romajiClassName={
                      display.romaji ? "mt-1 text-sm text-[rgb(var(--fp-gold))] italic" : "!hidden"
                    }
                    translationClassName={
                      display.translation ? "mt-1 text-sm text-[rgb(var(--fp-muted))] leading-snug" : "!hidden"
                    }
                  />
                </div>
                <div className="baca-row__audio">{audioButton}</div>
              </div>
            );
          })}
        </div>

        <div className="baca-end" aria-hidden="true">
          <span className="baca-end__line" />
          <span className="baca-end__mark">終</span>
          <span className="baca-end__text">Akhir cerita</span>
          <span className="baca-end__line" />
        </div>
      </section>

      {selectedStory.patterns && selectedStory.patterns.length > 0 && (
        <details className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-4 md:p-5">
          <summary className="cursor-pointer text-sm font-bold text-[rgb(var(--fp-gold-bright))]">
            Pola kalimat ({selectedStory.patterns.length})
          </summary>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[rgb(var(--fp-text))]">
            {selectedStory.patterns.map((pattern, index) => (
              <li key={index}>{pattern}</li>
            ))}
          </ol>
        </details>
      )}

      {/* AKHIR CERITA: tandai selesai dan lanjut ke cerita berikutnya */}
      <section className={`baca-finish ${isStoryCompleted ? "baca-finish--done" : ""}`}>
        <div className="baca-finish__glow" aria-hidden="true" />
        <div className="baca-finish__head">
          <span className="baca-finish__icon" aria-hidden="true">
            <CheckCircle2 size={22} />
          </span>
          <div className="min-w-0">
            <p className="baca-finish__title">
              {isStoryCompleted ? "Cerita ini sudah selesai dibaca" : "Sudah selesai membaca cerita ini?"}
            </p>
            <p className="baca-finish__desc">
              {isStoryCompleted
                ? "Progres membaca tersimpan. Lanjutkan ke cerita berikutnya atau buka Ungkapan Praktis."
                : "Tandai setelah selesai membaca seluruh isi cerita. Catatan ini hanya menyimpan progres membaca."}
            </p>
          </div>
        </div>
        <div className="baca-finish__actions">
          <button
            type="button"
            onClick={() => completeReadingStory(selectedStory.id)}
            disabled={isStoryCompleted}
            className={`baca-finish__btn baca-finish__btn--done ${isStoryCompleted ? "is-done" : ""}`}
          >
            <CheckCircle2 size={15} />
            {isStoryCompleted ? "Sudah ditandai selesai" : "Tandai selesai dibaca"}
          </button>
          {nextStory ? (
            <button
              type="button"
              onClick={() => void openStory(nextStory.id)}
              className="baca-finish__btn baca-finish__btn--next"
            >
              <span className="min-w-0">
                <span className="baca-finish__btn-label">Cerita berikutnya</span>
                <span className="baca-finish__btn-title">{nextStory.title}</span>
              </span>
              <ArrowUpRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setSelectedStory(null);
                window.history.replaceState(null, "", "/baca");
                window.scrollTo(0, 0);
              }}
              className="baca-finish__btn baca-finish__btn--next"
            >
              <span className="min-w-0">
                <span className="baca-finish__btn-label">Kembali ke daftar</span>
                <span className="baca-finish__btn-title">Pilih cerita lain</span>
              </span>
              <ArrowUpRight size={16} />
            </button>
          )}
        </div>
      </section>

      {/* LANGKAH LANJUTAN: setelah cerita selesai dibaca */}
      {relatedPracticalCategory && (
        <section
          className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold)/0.35)] bg-gradient-to-r from-[rgb(var(--fp-card-raised))] to-[rgb(var(--fp-card-deep))] p-5 md:p-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-5 select-none font-serif text-[92px] leading-none text-[rgb(var(--fp-gold)/0.08)]"
          >
            話
          </span>
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
                LATIHAN SITUASI NYATA
              </p>
              <p className="mt-1 text-sm font-semibold text-[rgb(var(--fp-text))]">
                Lanjutkan dengan ungkapan: {relatedPracticalCategory.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                Pelajari pilihan kalimat dan respons yang digunakan dalam situasi serupa.
              </p>
            </div>
            <Link
              href={relatedPracticalCategory.href}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[rgb(var(--fp-gold)/0.5)] bg-[rgb(var(--fp-gold)/0.14)] px-4 py-2.5 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-colors duration-300 hover:bg-[rgb(var(--fp-gold)/0.24)]"
            >
              Buka Ungkapan Praktis
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
