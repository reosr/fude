"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { Play, Square, User, BookOpen, CheckCircle2, Check } from "lucide-react";
import BackButton from "@/components/BackButton";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import storyIndex from "../../data/story-index.json";
import practicalVocabData from "@/data/practical-vocab.json";
import AudioButton from "@/components/AudioButton";
import { loadStory } from "../../data/story-loaders";
import type { StoryDetail } from "../../data/story-types";
import { completeReadingStory, useStudyProgress } from "@/lib/study-progress";
import JapaneseReading from "@/components/JapaneseReading";
import SlidingTabs from "@/components/SlidingTabs";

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

// Warna garis kiri per penutur, urut sesuai kemunculan pertama dalam cerita.
const SPEAKER_COLORS = ["#D9B66D", "#E0696D", "#5CC9A0", "#7FA8D6"];
const NARRATOR_COLOR = "#4A4742";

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
  const [unreadOnly, setUnreadOnly] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);
  // Auto-scroll hanya saat "Putar semua", bukan saat satu kalimat diputar manual.
  const playAllRef = useRef(false);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const levels = useMemo(
    () => Array.from(new Set(storyIndex.map((story) => String(story.level)))).sort(),
    []
  );

  const speakerColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const sentence of selectedStory?.sentences ?? []) {
      if (!sentence.speaker || sentence.speaker === "Narator") continue;
      if (!map.has(sentence.speaker)) {
        map.set(sentence.speaker, SPEAKER_COLORS[map.size % SPEAKER_COLORS.length]);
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
  };

  // Saat "Putar semua", bawa kalimat yang sedang dibacakan ke tengah layar.
  useEffect(() => {
    if (activeIndex === null || !playAllRef.current) return;
    const row = rowRefs.current[activeIndex];
    if (!row) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }, [activeIndex]);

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
    const url = `/audio/${storyId}-${index + 1}.mp3`;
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
      const url = `/audio/${story.id}-${i + 1}.mp3`;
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
      <div className="fude-reading-page flex min-h-[50vh] items-center justify-center text-[#A3A099]">
        Memuat cerita...
      </div>
    );
  }

  if (!selectedStory) {
    const visibleStories = storyIndex.filter((story) => {
      if (levelFilter !== "all" && String(story.level) !== levelFilter) return false;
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
      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-300 motion-reduce:transition-none sm:px-3 sm:text-xs " +
      (unreadOnly
        ? "border-[var(--fude-secondary)]/60 bg-[var(--fude-secondary)]/15 text-[var(--fude-secondary-text,var(--fude-secondary))]"
        : "border-[var(--fude-border)] text-[var(--fude-text-muted)] hover:text-[var(--fude-text)]");

    return (
      <div className="fude-reading-page space-y-8 pb-28">
        <div>
          <h2 className="text-3xl font-bold text-[#EAE6DD]">Latihan Baca</h2>
          <p className="text-[#A3A099] text-sm mt-1">
            Pilih cerita atau percakapan sesuai levelmu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter cerita">
          <SlidingTabs
            variant="tonal"
            options={levelOptions}
            value={levelFilter}
            onChange={setLevelFilter}
          />
          <span className="mx-1 h-4 w-px bg-[var(--fude-border)]" aria-hidden="true" />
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

        {storyLoadError && (
          <p className="text-sm text-red-400">
            Gagal memuat cerita. Silakan coba pilih cerita lagi.
          </p>
        )}

        {visibleStories.length === 0 ? (
          <p className="rounded-2xl border border-[#33312E] bg-[#1E1D1B]/80 p-6 text-sm text-[#A3A099]">
            Tidak ada cerita yang cocok dengan filter ini. Ubah level atau matikan &quot;Belum dibaca&quot;.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleStories.map((story) => (
              <button
                key={story.id}
                onClick={() => openStory(story.id)}
                className="relative flex flex-col items-start p-5 rounded-2xl border bg-[#1E1D1B] border-[#33312E] hover:border-[#C93438] transition-all text-left group h-full min-h-[160px]"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 w-full mb-3">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#C93438]/20 text-[#C93438]">
                    Tingkat {story.level}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {studyProgress.completedStories.includes(story.id) && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#8ED8B4]">
                        <CheckCircle2 size={11} /> Selesai dibaca
                      </span>
                    )}
                    {story.isNatural && (
                      <span className="text-[10px] font-bold text-[#B8860B] bg-[#B8860B]/10 px-2 py-0.5 rounded border border-[#B8860B]/30">
                        Alami
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="font-bold text-lg text-[#EAE6DD] group-hover:text-[#C93438] transition-colors mb-2">
                  {story.title}
                </h3>
                <p className="text-xs text-[#A3A099] line-clamp-2 mt-auto">
                  {story.previewId}
                </p>
              </button>
            ))}
          </div>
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
  const progressPercent =
    activeIndex === null ? 0 : Math.round(((activeIndex + 1) / totalSentences) * 100);

  return (
    <div className="fude-reading-page max-w-5xl mx-auto space-y-6 pb-28">
      <div className="flex items-center justify-end gap-3">
        <BackButton
          label="Kembali"
          onClick={() => {
            stopAudio();
            setSelectedStory(null);
            window.history.replaceState(null, "", "/baca");
            window.scrollTo(0, 0);
          }}
        />

        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-black/25 px-3 py-2 text-[11px] font-semibold text-[#A3A099] backdrop-blur-md sm:px-3.5 sm:text-xs">
          <BookOpen size={13} className="text-[#B8860B]" />
          <span>Level {selectedStory.level}</span>
        </div>
      </div>

      {/* JUDUL + INFO RINGKAS */}
      <div className="border-b border-[#33312E] pb-6">
        {(selectedStory.isNatural || isStoryCompleted) && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {selectedStory.isNatural && (
              <span className="text-[10px] font-bold text-[#B8860B] bg-[#B8860B]/10 px-2 py-0.5 rounded border border-[#B8860B]/30">
                Kecepatan alami
              </span>
            )}
            {isStoryCompleted && (
              <span className="inline-flex items-center gap-1 rounded border border-[#269B70]/30 bg-[#269B70]/10 px-2 py-0.5 text-[10px] font-bold text-[#8ED8B4]">
                <CheckCircle2 size={11} /> Selesai dibaca
              </span>
            )}
          </div>
        )}
        <h2 className="text-3xl font-bold text-[#EAE6DD] leading-tight">{selectedStory.title}</h2>
        <p className="mt-2 text-sm text-[#A3A099]">
          {totalSentences} kalimat, perkiraan {estimatedMinutes} menit baca
        </p>
      </div>

      {/* BAR KONTROL: tetap terlihat saat scroll */}
      <div className="sticky top-16 md:top-3 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[#33312E] bg-[#1E1D1B]/90 px-3 py-2.5 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={playAll}
          className={`px-4 py-2 text-sm font-bold whitespace-nowrap ${
            isPlaying
              ? "flex items-center justify-center gap-2 rounded-full bg-[#33312E] text-[#EAE6DD]"
              : "fude-btn"
          }`}
        >
          {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          {isPlaying ? "Hentikan" : "Putar semua"}
        </button>

        <div className="flex min-w-[9rem] flex-1 items-center gap-2">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#33312E]"
            role="progressbar"
            aria-label="Posisi kalimat yang sedang diputar"
            aria-valuemin={0}
            aria-valuemax={totalSentences}
            aria-valuenow={activeIndex === null ? 0 : activeIndex + 1}
          >
            <div
              className="h-full rounded-full bg-[#C93438] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="whitespace-nowrap text-[11px] tabular-nums text-[#A3A099]">
            {activeIndex === null
              ? `${totalSentences} kalimat`
              : `Kalimat ${activeIndex + 1} / ${totalSentences}`}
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
                  "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors " +
                  (on
                    ? "border-[#B8860B]/50 bg-[#B8860B]/15 text-[#D9B66D]"
                    : "border-[#33312E] text-[#8E8B84] hover:border-[#4A4742]")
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
      <div className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-3xl p-2 md:p-4 shadow-xl">
        <div className="flex flex-col gap-1">
          {selectedStory.sentences.map((s, i) => {
            const isNarrator = s.speaker === "Narator";
            const isActive = activeIndex === i;
            const isDimmed = activeIndex !== null && !isActive;
            const accent = isNarrator
              ? NARRATOR_COLOR
              : (s.speaker && speakerColors.get(s.speaker)) || NARRATOR_COLOR;

            return (
              <div
                key={i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                aria-current={isActive ? "true" : undefined}
                style={{ borderLeftColor: accent }}
                className={`group flex scroll-mt-28 flex-col items-start gap-3 rounded-l-sm rounded-r-xl border-l-[3px] px-4 py-2 transition-[background-color,opacity] duration-300 motion-reduce:transition-none md:flex-row md:gap-4 ${
                  isActive ? "bg-[#C93438]/15" : "hover:bg-[#262523]"
                } ${isDimmed ? "opacity-40" : ""}`}
              >
                <AudioButton
                  variant="icon"
                  playing={isPlaying && isActive}
                  ariaLabel={`Putar kalimat ${i + 1}`}
                  className="mt-0.5 shrink-0"
                  onClick={() => {
                    if (isPlaying && isActive) {
                      stopAudio();
                      return;
                    }
                    void playAudio(selectedStory.id, i);
                  }}
                />

                <div className="w-full">
                  {!isNarrator && (
                    <p
                      className="mb-0.5 flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: accent }}
                    >
                      <User size={12} /> {s.speaker}
                    </p>
                  )}

                  <JapaneseReading
                    html={s.jp}
                    allowIndexFallback
                    romaji={s.romaji}
                    translation={s.id}
                    contentClassName={`block text-xl md:text-2xl font-mincho leading-[2] ${
                      isNarrator ? "text-[#C9C4BA]" : "text-[#EAE6DD]"
                    } [&_rt]:text-[0.5em] [&_rt]:text-[#B8860B] ${display.furigana ? "" : "[&_rt]:!hidden"}`}
                    kanaClassName={
                      display.kana
                        ? "mt-1 font-mincho text-sm md:text-base leading-relaxed text-[#D6AD4F]"
                        : "!hidden"
                    }
                    romajiClassName={
                      display.romaji ? "mt-1 text-sm text-[#B8860B] italic" : "!hidden"
                    }
                    translationClassName={
                      display.translation ? "mt-1 text-sm text-[#A3A099] leading-snug" : "!hidden"
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* TANDAI SELESAI */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#33312E] bg-[#1E1D1B]/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-bold text-[#EAE6DD]">
            {isStoryCompleted ? "Cerita sudah selesai dibaca" : "Sudah selesai membaca cerita ini?"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#A3A099]">
            Tandai setelah selesai membaca seluruh isi cerita. Catatan ini hanya menyimpan progres membaca.
          </p>
        </div>
        <button
          type="button"
          onClick={() => completeReadingStory(selectedStory.id)}
          disabled={isStoryCompleted}
          className={"inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors " + (
            isStoryCompleted
              ? "cursor-default border-[#269B70]/30 bg-[#269B70]/10 text-[#8ED8B4]"
              : "border-[#B8860B]/40 bg-[#B8860B]/10 text-[#D9B66D] hover:bg-[#B8860B]/20"
          )}
        >
          <CheckCircle2 size={15} />
          {isStoryCompleted ? "Sudah ditandai selesai" : "Tandai selesai dibaca"}
        </button>
      </div>

      {/* LANGKAH LANJUTAN: setelah cerita selesai dibaca */}
      {relatedPracticalCategory && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#B8860B]/30 bg-[#1E1D1B]/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-xs font-bold text-[#B8860B]">Latihan situasi nyata</p>
            <p className="mt-1 text-sm font-semibold text-[#EAE6DD]">
              Lanjutkan dengan ungkapan: {relatedPracticalCategory.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#A3A099]">
              Pelajari pilihan kalimat dan respons yang digunakan dalam situasi serupa.
            </p>
          </div>
          <Link
            href={relatedPracticalCategory.href}
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 px-4 py-2.5 text-xs font-bold text-[#D9B66D] transition-colors hover:bg-[#B8860B]/20"
          >
            Buka Ungkapan Praktis
          </Link>
        </div>
      )}
    </div>
  );
}