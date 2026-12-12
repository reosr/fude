"use client";

import Image from "next/image";

import { getUnlockedVocab, getVocabSourceLabel, type VocabItem } from "../../lib/vocab";
import { useState, useEffect, useRef } from "react";
import { getProgress, getN3Progress } from "../../lib/progress";
import { getMemorizedVocabKeys } from "../../lib/memorized";
import { getMemorizedVocabKey } from "../../lib/vocab-identity";
import { Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import JapaneseReading from "../../components/JapaneseReading";
import practicalVocabData from "@/data/practical-vocab-index.json";
import { getActiveVocabularyTrack, setActiveVocabularyTrack, type VocabTrack } from "@/lib/vocab-preferences";
import { typeBadgeClass } from "../../components/verbType";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { PROFILE_UPDATED_EVENT } from "@/lib/gamification";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import AudioButton from "@/components/AudioButton";

const KanjiStroke = dynamic(() => import("../../components/KanjiStroke"), { ssr: false });
const KanaStroke = dynamic(() => import("../../components/KanaStroke"), { ssr: false });

const bgImages = [
  "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1522383225653-ed111181a951?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1554797589-7241bb691973?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504109586057-7a2ae83d1338?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1533050487297-09b450131914?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1492571350019-22de08371fd3?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512418490979-92798cec1380?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493780474015-ba834fd0ce2f?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1528164344705-47542687000d?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493857671505-72967e2e2760?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1532236204992-f5e85c024202?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1522383225653-ed111181a951?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1554797589-7241bb691973?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504109586057-7a2ae83d1338?q=75&w=400&auto=format&fit=crop"
];


export default function Kosakata() {
  const { speed } = useAudioSpeed();
  const { isAdmin } = useAdminAccess();
  const [allVocab, setAllVocab] = useState<VocabItem[]>([]);
  const [currentBab, setCurrentBab] = useState<number>(1);
  const [currentN3Bab, setCurrentN3Bab] = useState<number>(1);
  const [search, setSearch] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [trackReady, setTrackReady] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [vocabCounts, setVocabCounts] = useState({ minna: 0, n3: 0, irodori: 0 });
  const [irodoriCourseLabel, setIrodoriCourseLabel] = useState("Irodori");
  const [selectedWord, setSelectedWord] = useState<VocabItem | null>(null);
  const [memorized, setMemorized] = useState<string[]>([]);
  const [memFilter, setMemFilter] = useState<"all" | "belum" | "sudah">("all");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<VocabTrack | "n3" | "practical">("minna");
  const [imageMap, setImageMap] = useState<Record<string, string>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingVocab, setIsPlayingVocab] = useState(false);
  const [playingVocabKey, setPlayingVocabKey] = useState<string | null>(null);
  const playingVocabKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    const practicalCategory = practicalVocabData.find((category) => category.id === requestedCategory);
    if (practicalCategory) {
      setCategoryFilter(practicalCategory.id);
      setSourceFilter("practical");
    } else {
      setSourceFilter(getActiveVocabularyTrack());
    }
    setTrackReady(true);
  }, []);

  useEffect(() => {
    if (!trackReady) return;
    let active = true;
    const loadData = async () => {
      const progress = getProgress();
      setCurrentBab(isAdmin ? 50 : progress);
      setCurrentN3Bab(getN3Progress());
      setIsLoaded(false);
      try {
        const data = await getUnlockedVocab(isAdmin ? 50 : progress, {
          track: sourceFilter,
          practicalCategoryId: categoryFilter,
          includeLocked: isAdmin,
        });
        if (!active) return;
        setAllVocab(data.items);
        setVocabCounts(data.counts);
        setIrodoriCourseLabel(data.irodoriLabel);
        setMemorized(await getMemorizedVocabKeys(data.items));

        const stableOrder = [...data.items].sort((a, b) => a.kanji.localeCompare(b.kanji));
        let currentPool = [...bgImages].sort(() => Math.random() - 0.5);
        let poolIndex = 0;
        const newMap: Record<string, string> = {};
        stableOrder.forEach((v) => {
          if (poolIndex >= currentPool.length) {
            currentPool = [...bgImages].sort(() => Math.random() - 0.5);
            poolIndex = 0;
          }
          newMap[`${v.kanji}-${v.kana}`] = currentPool[poolIndex++];
        });
        setImageMap(newMap);
      } catch (error) {
        console.error("Gagal memuat kosakata:", error);
      } finally {
        if (active) setIsLoaded(true);
      }
    };
    void loadData();
    return () => { active = false; };
  }, [isAdmin, sourceFilter, categoryFilter, trackReady, reloadKey]);

  useEffect(() => {
    const refreshVocabularyTrack = () => {
      const requestedCategory = new URLSearchParams(
        window.location.search
      ).get("category");

      if (!requestedCategory) {
        setSourceFilter(getActiveVocabularyTrack());
      }
      setReloadKey((value) => value + 1);
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, refreshVocabularyTrack);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshVocabularyTrack);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
  }, [speed]);

  const stopVocab = () => {
    audioRef.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    playingVocabKeyRef.current = null;
    setPlayingVocabKey(null);
    setIsPlayingVocab(false);
  };

  const playVocab = (kana: string, audioUrl?: string, wordKey = kana) => {
    // Klik tombol yang sedang aktif untuk menghentikan audio.
    if (playingVocabKeyRef.current === wordKey) {
      stopVocab();
      return;
    }

    // Hentikan audio sebelumnya sebelum memutar kosakata lain.
    stopVocab();
    playingVocabKeyRef.current = wordKey;

    let usedSpeechFallback = false;
    const startPlayback = () => {
      if (playingVocabKeyRef.current !== wordKey) return;
      setPlayingVocabKey(wordKey);
      setIsPlayingVocab(true);
    };
    const finishPlayback = () => {
      if (playingVocabKeyRef.current !== wordKey) return;
      playingVocabKeyRef.current = null;
      setPlayingVocabKey(null);
      setIsPlayingVocab(false);
    };

    const speakFallback = () => {
      if (usedSpeechFallback) return;
      usedSpeechFallback = true;
      if (!("speechSynthesis" in window)) {
        finishPlayback();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(kana);
      utterance.lang = "ja-JP";
      utterance.rate = speed;
      utterance.onstart = startPlayback;
      utterance.onend = finishPlayback;
      utterance.onerror = (event) => {
        if (event.error !== "canceled" && event.error !== "interrupted") {
          finishPlayback();
        }
      };
      window.speechSynthesis.speak(utterance);
    };

    // Irodori tidak memakai path audio Minna. Tanpa rekaman, langsung gunakan TTS.
    const resolvedAudioUrl = audioUrl
      || (sourceFilter === "irodori" ? undefined : `/audio/vocab/${encodeURIComponent(kana)}.mp3`);

    if (!resolvedAudioUrl) {
      speakFallback();
      return;
    }

    const audio = new Audio(resolvedAudioUrl);
    audio.playbackRate = speed;
    audio.preservesPitch = true;
    audioRef.current = audio;

    audio.addEventListener("playing", startPlayback);
    audio.addEventListener("ended", finishPlayback);
    audio.addEventListener("error", speakFallback, { once: true });
    audio.play().catch(speakFallback);
  };

  if (!isLoaded) return null;


  const selectedPracticalCategory = practicalVocabData.find((category) => category.id === categoryFilter);
  const hasSource = (item: VocabItem, sourceType: "minna" | "n3" | "irodori" | "practical") =>
    item.sources?.some((source) => source.type === sourceType) ?? false;
  const minnaCount = vocabCounts.minna;
  const n3Count = vocabCounts.n3;
  const irodoriCount = vocabCounts.irodori;
  const selectedIrodoriLabel = irodoriCourseLabel;
    const sourceFilteredVocab = sourceFilter === "minna"
    ? allVocab.filter((item) => hasSource(item, "minna"))
    : sourceFilter === "n3"
      ? allVocab.filter((item) => hasSource(item, "n3"))
      : sourceFilter === "irodori"
        ? allVocab.filter((item) => hasSource(item, "irodori"))
        : allVocab.filter((item) => hasSource(item, "practical") && (!categoryFilter || item.sources?.some(
            (source) => source.type === "practical" && source.categoryId === categoryFilter
          )));
  const memorizedCount = sourceFilteredVocab.filter((v) => memorized.includes(getMemorizedVocabKey(v))).length;
  const notMemorizedCount = sourceFilteredVocab.length - memorizedCount;

  const filteredVocab = sourceFilteredVocab.filter(
    (v) =>
      (memFilter === "all" ||
        (memFilter === "sudah" ? memorized.includes(getMemorizedVocabKey(v)) : !memorized.includes(getMemorizedVocabKey(v)))) &&
      (v.kanji.includes(search) ||
        v.kana.includes(search) ||
        v.romaji.toLowerCase().includes(search.toLowerCase()) ||
        v.meaning.toLowerCase().includes(search.toLowerCase()))
  );

  const selectedVerbType = selectedWord?.verbType;

  return (
    <div className="space-y-6 pb-10 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#EAE6DD]">Daftar Kosakata</h2>
          <p className="text-[#A3A099] text-sm mt-1">
            {selectedPracticalCategory
              ? `${sourceFilteredVocab.length} kosakata dari Ungkapan Praktis · ${selectedPracticalCategory.label}.`
              : sourceFilter === "minna"
                ? `${sourceFilteredVocab.length} kosakata dari Minna no Nihongo (sampai Bab ${currentBab}).`
                : sourceFilter === "n3"
                  ? `${sourceFilteredVocab.length} kosakata N3 (${isAdmin ? "semua bab" : `sampai Bab ${currentN3Bab}`}).`
                  : `${sourceFilteredVocab.length} kosakata dari ${selectedIrodoriLabel}.`}
          </p>
          {categoryFilter && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter(null);
                setSourceFilter(getActiveVocabularyTrack());
                window.history.replaceState(null, "", "/kosakata");
              }}
              className="mt-2 text-xs font-semibold text-[#D9B66D] hover:text-[#F0D38A]"
            >
              Tampilkan semua kosakata
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-[#A3A099]" />
        </div>
        
        <input
          type="text"
          placeholder="Cari kanji, kana, romaji, atau arti..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#1E1D1B]/80 border border-[#33312E] text-[#EAE6DD] rounded-xl py-3 pl-10 pr-12 focus:outline-none focus:border-[#C93438] focus:ring-1 focus:ring-[#C93438] transition-all"
        />

        {search.length > 0 && (
          <button
            onClick={() => setSearch("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#A3A099] hover:text-[#EAE6DD] transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {!categoryFilter && (
        <div className="flex flex-wrap gap-2">
          {([
            { key: "minna", label: "Minna no Nihongo", count: minnaCount },
            { key: "n3", label: "N3", count: n3Count },
            { key: "irodori", label: selectedIrodoriLabel, count: irodoriCount },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setSourceFilter(tab.key);
                setActiveVocabularyTrack(tab.key);
                setMemFilter("all");
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                sourceFilter === tab.key
                  ? "border-[#C93438] bg-[#C93438] text-white"
                  : "border-[#33312E] bg-[#1E1D1B]/80 text-[#A3A099] hover:text-[#EAE6DD]"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      )}

      {/* FILTER HAFALAN */}
      <div className="flex flex-wrap gap-2">
        {([
          { key: "all", label: "Semua", count: sourceFilteredVocab.length },
          { key: "belum", label: "Belum hafal", count: notMemorizedCount },
          { key: "sudah", label: "Sudah hafal", count: memorizedCount },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setMemFilter(f.key)}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
              memFilter === f.key
                ? "bg-[#C93438] border-[#C93438] text-white"
                : "bg-[#1E1D1B]/80 border-[#33312E] text-[#A3A099] hover:text-[#EAE6DD]"
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVocab.map((v) => {
          // Lebar kolom kiri dibuat tetap agar garis pemisah sejajar di semua card.
          const kanjiColWidth = "w-[38%]";
          const vocabKey = `${v.kanji}-${v.kana}`;
          const cardImage = imageMap[vocabKey] || bgImages[0];
          const verbType = v.verbType;

          return (
            <article
              key={vocabKey}
              className="fude-akari-photo-card group relative flex h-[132px] w-full overflow-hidden rounded-2xl border border-[#3A3732] bg-[#1E1D1B] text-left shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D6AD4F]/60 hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => setSelectedWord(v)}
                aria-label={`Lihat detail kosakata ${v.kanji}, ${v.meaning}`}
                className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93438] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171615]"
              />

              <Image
                src={cardImage}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                unoptimized
                aria-hidden="true"
                className="pointer-events-none fude-akari-photo-card__image absolute inset-0 h-full w-full object-cover opacity-30 transition-all duration-500 group-hover:scale-105 group-hover:opacity-40"
              />

              <div className="pointer-events-none fude-akari-photo-card__wash fude-akari-photo-card__wash--horizontal absolute inset-0 bg-gradient-to-r from-[#171615]/20 via-[#1E1D1B]/85 to-[#171615]/95" />
              <div className="pointer-events-none fude-akari-photo-card__edge absolute inset-y-0 left-0 w-[36%] bg-gradient-to-r from-transparent to-[#1E1D1B]/60" />

              <div className="pointer-events-none relative z-10 flex h-full w-full min-w-0 items-stretch">
                <div className={`fude-akari-photo-card__rail ${kanjiColWidth} relative flex shrink-0 flex-col items-center justify-center gap-2 overflow-hidden border-r border-white/10 px-3 py-3`}>
                  <span className="absolute left-3 top-3 h-1 w-6 rounded-full bg-[#D6AD4F]/80" />
                  <FitText
                    maxSize={36}
                    minSize={12}
                    className="fude-akari-photo-card__title font-mincho font-bold text-[#F2EDE3] transition-colors group-hover:text-[#F0D38A]"
                  >
                    {v.kanji}
                  </FitText>
                  {verbType && (
                    <span className={`fude-akari-type-badge rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur-md ${typeBadgeClass(verbType)}`}>
                      {verbType}
                    </span>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-2.5">
                  <div className={`flex min-w-0 items-center justify-end ${sourceFilter === "irodori" ? "pr-9" : ""}`}>
                    <span
                      title={getVocabSourceLabel(v)}
                      className="fude-akari-photo-card__label inline-flex max-w-full items-center truncate rounded-md border border-[#D6AD4F]/20 bg-[#26231F]/85 px-2 py-1 text-[9px] font-bold leading-none text-[#D8C79E] shadow-sm backdrop-blur-md"
                    >
                      {getVocabSourceLabel(v)}
                    </span>
                  </div>

                  <JapaneseReading
                    allowIndexFallback
                    showOriginal={false}
                    kana={v.kana}
                    romaji={v.romaji}
                    translation={v.meaning}
                    kanaClassName="fude-akari-photo-card__copy font-mincho text-[13px] leading-snug text-[#F0EDE6]"
                    romajiClassName="fude-akari-photo-card__muted mt-0.5 truncate text-[11px] italic leading-snug text-[#D9B66D]"
                    translationClassName="fude-akari-photo-card__copy mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-[#F3F0E9]"
                  />
                </div>
              </div>

              {sourceFilter === "irodori" && (
                <div className="absolute right-1.5 top-1.5 z-20">
                  <AudioButton
                    variant="icon"
                    playing={isPlayingVocab && playingVocabKey === vocabKey}
                    label="Dengarkan"
                    ariaLabel={`Dengarkan ${v.kanji}`}
                    onClick={() => playVocab(v.kana, v.audioUrl, vocabKey)}
                  />
                </div>
              )}
            </article>
          );
        })}
        {filteredVocab.length === 0 && (
          <div className="col-span-full text-center py-10 text-[#A3A099]">
            Tidak ada kosakata yang cocok dengan pencarian &quot;{search}&quot;.
          </div>
        )}
      </div>

      {selectedWord && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedWord(null)}
        >
          <div 
            className="bg-[#1A1918] border border-[#33312E] rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            
            <div className="flex justify-between items-center p-5 border-b border-[#33312E] sticky top-0 bg-[#1A1918]/90 backdrop-blur-md z-20">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#C93438] bg-[#C93438]/10 px-2 py-1 rounded-md border border-[#C93438]/20">
                  {getVocabSourceLabel(selectedWord)}
                </span>
                {selectedVerbType && (
                  <span className={`text-xs font-bold px-2 py-1 rounded-md border uppercase tracking-wider ${typeBadgeClass(selectedVerbType)}`}>
                    {selectedVerbType}
                  </span>
                )}
              </div>
              <button 
                onClick={() => setSelectedWord(null)}
                className="text-[#A3A099] hover:text-[#EAE6DD] transition-colors p-1 bg-[#262523] rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative p-8 pt-10 text-center min-h-[400px] flex flex-col justify-center">
              
              <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                <Image
                  src={imageMap[`${selectedWord.kanji}-${selectedWord.kana}`] || bgImages[0]}
                  alt=""
                  fill
                  sizes="100vw"
                  unoptimized
                  aria-hidden="true"
                  className="w-full h-full object-cover opacity-20"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1918] via-[#1A1918]/90 to-transparent"></div>
              </div>

              <div className="relative z-10 w-full">
                <JapaneseReading allowIndexFallback
                  kana={selectedWord.kana}
                  romaji={selectedWord.romaji}
                  translation={selectedWord.meaning}
                  contentClassName="mb-1 block px-6 text-center"
                  kanaClassName="mt-2 font-mincho text-xl leading-relaxed text-[#D6AD4F]"
                  romajiClassName="mt-1 text-base text-[#A3A099]"
                  translationClassName="mt-5 mb-6 block rounded-xl border border-[#33312E]/50 bg-[#262523]/80 p-5 text-xl font-bold text-[#EAE6DD] shadow-inner backdrop-blur-sm"
                >
                  <FitText maxSize={60} minSize={20} className="font-mincho text-[#EAE6DD]">
                    {selectedWord.kanji}
                  </FitText>
                </JapaneseReading>

                <KanjiStroke kanji={selectedWord.kanji} />
                <KanaStroke kana={selectedWord.kana} />

                <div className="flex gap-3 justify-center mt-6">
                  <AudioButton
                    variant={sourceFilter === "irodori" ? "icon" : "pill"}
                    tone="red"
                    playing={isPlayingVocab}
                    label="Dengar Suara"
                    ariaLabel={`Dengarkan ${selectedWord.kana}`}
                    onClick={() => playVocab(
                      selectedWord.kana,
                      sourceFilter === "irodori"
                        ? selectedWord.audioUrl
                        : selectedWord.minnaAudioUrl,
                      `${selectedWord.kanji}-${selectedWord.kana}`
                    )}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}