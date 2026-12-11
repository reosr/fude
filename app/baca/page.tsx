"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Play, Square, ArrowLeft, Volume2, User, BookOpen, CheckCircle2 } from "lucide-react";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import storyIndex from "../../data/story-index.json";
import practicalVocabData from "@/data/practical-vocab.json";
import { loadStory } from "../../data/story-loaders";
import type { StoryDetail } from "../../data/story-types";
import { completeReadingStory, useStudyProgress } from "@/lib/study-progress";
import JapaneseReading from "@/components/JapaneseReading";


export default function Baca() {
  const studyProgress = useStudyProgress();
  const { speed } = useAudioSpeed();
  const speedRef = useRef(speed);
  const [selectedStory, setSelectedStory] = useState<StoryDetail | null>(null);
  const [isStoryLoading, setIsStoryLoading] = useState(false);
  const [storyLoadError, setStoryLoadError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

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

  const stopAudio = () => {
    isPlayingRef.current = false;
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
    setIsPlaying(true);
    for (let i = 0; i < story.sentences.length; i++) {
      if (!isPlayingRef.current) break;
      const url = `/audio/${story.id}-${i + 1}.mp3`;
      await playOne(url, i, speedRef.current);
    }
    if (isPlayingRef.current) {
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
    return (
      <div className="fude-reading-page space-y-8 pb-10">
        <div>
          <h2 className="text-3xl font-bold text-[#EAE6DD]">Latihan Baca</h2>
          <p className="text-[#A3A099] text-sm mt-1">
            Pilih cerita atau percakapan sesuai levelmu.
          </p>
        </div>

        {storyLoadError && (
          <p className="text-sm text-red-400">
            Gagal memuat cerita. Silakan coba pilih cerita lagi.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {storyIndex.map((story) => (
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
      </div>
    );
  }

  const relatedPracticalCategory = practicalVocabData.find((category) =>
    category.relatedStories.some((story) => story.id === selectedStory.id)
  );
  const isStoryCompleted = studyProgress.completedStories.includes(selectedStory.id);

  return (
    <div className="fude-reading-page max-w-5xl mx-auto space-y-8 pb-10">
      
      {/* STICKY HEADER (PERSIS KAYAK HALAMAN BELAJAR) */}
      <div className="sticky top-0 z-50 -mx-4 mb-2 px-4 py-2 lg:mx-0 lg:px-0 lg:py-3 pointer-events-none">
        <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#49302D]/90 bg-[#171312]/95 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.32)] backdrop-blur-xl lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:shadow-none lg:backdrop-blur-none xl:-ml-[clamp(0px,calc((100vw-77rem)/2-1rem),16rem)] xl:w-[calc(100%+clamp(0px,calc(100vw-79rem),32rem))]">
          
          <button 
            type="button"
            onClick={() => { stopAudio(); setSelectedStory(null); window.history.replaceState(null, "", "/baca"); window.scrollTo(0, 0); }}
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 py-1 text-left text-sm font-semibold text-[#EAE6DD] transition-all duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93438] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121110] active:scale-[0.98] pointer-events-auto"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C93438]/40 bg-[#C93438]/15 text-[#F06A6E] transition-all duration-200 group-hover:border-[#E05256]/80 group-hover:bg-[#C93438] group-hover:text-white group-hover:shadow-[0_0_22px_rgba(201,52,56,0.28)]">
              <ArrowLeft size={17} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="sm:hidden">Daftar Cerita</span>
              <span className="hidden sm:inline group-hover:text-[#F06A6E]">Kembali ke Daftar Cerita</span>
              <span className="hidden pt-0.5 text-[10px] font-medium tracking-[0.12em] text-[#817A73] sm:block">LATIHAN BACA</span>
            </span>
          </button>

          <div className="pointer-events-auto inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-black/25 px-3 py-2 text-[11px] font-semibold text-[#A3A099] backdrop-blur-md sm:px-3.5 sm:text-xs">
            <BookOpen size={13} className="text-[#B8860B]" />
            <span>Level {selectedStory.level}</span>
          </div>
        </div>
      </div>

      {/* KONTEN CERITA */}
      <div className="space-y-6">
        
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 border-b border-[#33312E] pb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
                {selectedStory.isNatural && (
                  <span className="text-[10px] font-bold text-[#B8860B] bg-[#B8860B]/10 px-2 py-0.5 rounded border border-[#B8860B]/30">
                    Kecepatan alami
                  </span>
                )}
            </div>
            <h2 className="text-3xl font-bold text-[#EAE6DD] leading-tight">{selectedStory.title}</h2>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={playAll}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg whitespace-nowrap ${
                isPlaying 
                  ? "bg-[#33312E] text-[#EAE6DD] shadow-none" 
                  : "bg-[#C93438] text-white hover:bg-[#B02A2E] shadow-[#C93438]/20"
              }`}
            >
              {isPlaying ? <Square size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {isPlaying ? "Hentikan" : "Putar Semua"}
            </button>
          </div>
        </div>

        {relatedPracticalCategory && (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#B8860B]/30 bg-[#1E1D1B]/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B8860B]">LATIHAN SITUASI NYATA</p>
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

        <div className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-3xl p-2 md:p-4 shadow-xl">
          <div className="flex flex-col divide-y divide-[#33312E]/60">
            {selectedStory.sentences.map((s, i) => {
              const isNarrator = s.speaker === "Narator";
              
              return (
                <div 
                  key={i} 
                  className={`group flex flex-col md:flex-row items-start gap-3 md:gap-4 py-2 px-4 rounded-xl transition-all ${
                    activeIndex === i ? "bg-[#C93438]/10" : "hover:bg-[#262523]"
                  }`}
                >
                  <button
                    onClick={() => playAudio(selectedStory.id, i)}
                    className="shrink-0 w-8 h-8 mt-1 rounded-full bg-[#33312E] flex items-center justify-center text-[#A3A099] group-hover:text-white group-hover:bg-[#C93438] transition-all hidden md:flex"
                  >
                    <Volume2 size={16} />
                  </button>

                  <div className="w-full">
                    {!isNarrator && (
                      <p className="text-xs font-bold text-[#B8860B] mb-0.5 flex items-center gap-1.5">
                        <User size={12} /> {s.speaker}
                      </p>
                    )}
                    
                    <JapaneseReading
                      html={s.jp}
                      allowIndexFallback
                      romaji={s.romaji}
                      translation={s.id}
                      contentClassName={`block text-xl md:text-2xl text-[#EAE6DD] font-mincho leading-[2] ${isNarrator ? "italic text-[#A3A099]" : ""} [&_rt]:text-[0.5em] [&_rt]:text-[#B8860B]`}
                      kanaClassName="mt-1 font-mincho text-sm md:text-base leading-relaxed text-[#D6AD4F]"
                      romajiClassName="mt-1 text-sm text-[#B8860B] italic"
                      translationClassName="mt-1 text-sm text-[#A3A099] leading-snug"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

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
      </div>
    </div>
  );
}