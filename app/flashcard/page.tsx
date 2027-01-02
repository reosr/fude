"use client";

import Image from "next/image";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";

import Link from "next/link";
import { useState, useEffect, useRef, useLayoutEffect, useCallback, type ReactNode } from "react";
import { getUnlockedVocab, resolveVocabTrack, type VocabItem } from "../../lib/vocab";
import { getProgress } from "../../lib/progress";
import { getMemorizedVocabKeys, saveMemorizedVocabKeys } from "../../lib/memorized";
import { getMemorizedVocabKey } from "../../lib/vocab-identity";
import { ArrowLeft, ArrowRight, Play, Pause, CheckCircle2, X, BookOpen, ChevronRight, ChevronDown, Check, Volume2, List, Eye } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import JapaneseReading from "../../components/JapaneseReading";
import practicalVocabData from "@/data/practical-vocab-index.json";
import { getActiveVocabularyTrack, setActiveVocabularyTrack, type VocabTrack } from "@/lib/vocab-preferences";
import { typeBadgeClass } from "../../components/verbType";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import InFeedGrid from "@/components/InFeedGrid";
import BackButton from "@/components/BackButton";
import { assetUrl } from "@/lib/asset-url";
import { resolveVocabAudioUrl } from "@/lib/vocab-audio";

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


// Mengecilkan isi (mis. kotak stroke) otomatis supaya muat di ruang yang tersedia.
// Di ruang yang cukup (desktop) skalanya tetap 1, jadi tampilan tidak berubah.
function ScaleToFit({ children, className = "" }: { children: ReactNode; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;

    const fit = () => {
      const bw = box.clientWidth;
      const bh = box.clientHeight;
      const ih = inner.offsetHeight;
      const iw = Math.max(inner.offsetWidth, inner.scrollWidth); // scrollWidth: isi yang melebar keluar
      if (!bw || !bh || !iw || !ih) return;
      const next = Math.min(1, bw / iw, bh / ih);
      setScale((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    ro.observe(inner); // KanjiStroke dimuat belakangan -> ukur ulang
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={`flex items-center justify-center w-full min-h-0 overflow-hidden ${className}`}
    >
      <div
        ref={innerRef}
        className="shrink-0 w-full flex flex-col items-center"
        style={{
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "center center",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// Tab/filter dengan penanda terpilih yang bergeser mulus (dipakai untuk dua baris filter).
function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  variant,
  className = "",
}: {
  options: readonly { key: T; label: string; count?: number }[];
  value: string;
  onChange: (key: T) => void;
  variant: "solid" | "tonal";
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const signature = options.map((option) => option.key + option.label + (option.count ?? "")).join("|");

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => {
      const active = container.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) return;
      const next = {
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      };
      setBox((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
          ? prev
          : next
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [value, signature]);

  const solid = variant === "solid";

  return (
    <div
      ref={containerRef}
      className={`relative flex ${
        solid
          ? "p-1 rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-raised)]/50 backdrop-blur-xl"
          : "flex-wrap gap-2"
      } ${className}`}
    >
      {box && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            solid
              ? "rounded-full bg-[var(--fude-primary)] shadow-[0_6px_18px_-6px_var(--fude-primary)]"
              : "rounded-full border border-[var(--fude-secondary)]/60 bg-[var(--fude-secondary)]/15"
          }`}
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      )}
      {options.map((option) => {
        const active = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            data-active={active}
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={`relative z-10 whitespace-nowrap text-xs transition-colors duration-300 motion-reduce:transition-none ${
              solid ? "flex-1 rounded-full px-3 py-2.5 font-bold" : "shrink-0 rounded-full border px-3 py-1.5 font-semibold"
            } ${
              solid
                ? active
                  ? "text-[rgb(var(--fp-on-accent,255_255_255))]"
                  : "text-[var(--fude-text-muted)] hover:text-[var(--fude-text)]"
                : active
                  ? "border-transparent text-[var(--fude-secondary-text,var(--fude-secondary))]"
                  : "border-[var(--fude-border)] text-[var(--fude-text-muted)] hover:text-[var(--fude-text)]"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className="ml-1.5 text-[10px] font-medium tabular-nums opacity-60">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Sama dengan duration-300 pada penanda SlidingTabs.
const TAB_ANIMATION_MS = 300;

export default function Flashcard() {
  const { isAdmin, isLoading: isAdminLoading } = useAdminAccess();
  const { speed } = useAudioSpeed();
  const [deck, setDeck] = useState<(VocabItem & { uid: string })[]>([]);
  const [n3Count, setN3Count] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [trackReady, setTrackReady] = useState(false);
  
  const [memorized, setMemorized] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<VocabTrack | "n3" | "practical">("minna");
  const hasLoadedOnceRef = useRef(false);
  // Jalur/kategori yang SEDANG dipakai `deck`. Dipisah dari sourceFilter supaya saat filter
  // diganti, kartu lama tetap tampil sampai data baru siap (UI tidak sempat kosong/unmount).
  const [deckKey, setDeckKey] = useState<{ source: VocabTrack | "n3" | "practical"; category: string | null }>({
    source: "minna",
    category: null,
  });
  const [wordTypeFilter, setWordTypeFilter] = useState<"all" | "verbs" | "general">("all");
  const [babFilter, setBabFilter] = useState<number | null>(null);
  const [isBabMenuOpen, setIsBabMenuOpen] = useState(false);
  const babMenuRef = useRef<HTMLDivElement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeckListOpen, setIsDeckListOpen] = useState(false);
  useBodyScrollLock(isModalOpen || isDeckListOpen);
  // Admin bisa mematikan bypass materi supaya melihat deck yang sama dengan pelajar biasa.
  const [previewAsStudent, setPreviewAsStudent] = useState(false);
  const unlockAll = isAdmin && !previewAsStudent;
  // Tab N3 hanya muncul setelah seluruh materi Minna selesai (atau untuk admin).
  const canUseN3 = unlockAll || n3Count > 0;
  // Pratinjau pelajar: kalau jalur N3 terkunci untuk pelajar, kembali ke Minna.
  const [prevTrackGuard, setPrevTrackGuard] = useState({ trackReady, categoryFilter, sourceFilter, canUseN3 });
  if (
    prevTrackGuard.trackReady !== trackReady ||
    prevTrackGuard.categoryFilter !== categoryFilter ||
    prevTrackGuard.sourceFilter !== sourceFilter ||
    prevTrackGuard.canUseN3 !== canUseN3
  ) {
    setPrevTrackGuard({ trackReady, categoryFilter, sourceFilter, canUseN3 });
    if (trackReady && !categoryFilter && sourceFilter === "n3" && !canUseN3) {
      setSourceFilter("minna");
      setBabFilter(null);
    }
  }
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isRewinding, setIsRewinding] = useState(false); 
  const [swipeDir, setSwipeDir] = useState<"left" | "right">("left"); 
  
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  // Muat semua gambar latar lebih awal supaya pergantian kartu/filter tidak
  // menampilkan kotak kosong sebentar ("kedip").
  useEffect(() => {
    bgImages.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);
  const [undoKey, setUndoKey] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakTokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const keyActionsRef = useRef<{ next: () => void; prev: () => void; flip: () => void; memo: () => void; speak: () => void } | null>(null);

  const TIMER_FRONT = 5;
  const TIMER_BACK = 5;
  const [timeLeft, setTimeLeft] = useState(TIMER_FRONT * 20); 

  
const initialTrackInitializedRef = useRef(false);

useEffect(() => {
  // Tunggu status admin diketahui supaya jalur N3 milik admin tidak
  // diturunkan ke Minna saat halaman pertama kali dimuat.
  if (isAdminLoading || initialTrackInitializedRef.current) return;
  let cancelled = false;
  const timer = window.setTimeout(() => {
    if (cancelled || initialTrackInitializedRef.current) return;
    initialTrackInitializedRef.current = true;
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    const practicalCategory = practicalVocabData.find((category) => category.id === requestedCategory);
    if (practicalCategory) {
      setCategoryFilter(practicalCategory.id);
      setSourceFilter("practical");
    } else {
      setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack(), unlockAll));
    }
    setTrackReady(true);
  }, 0);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}, [isAdminLoading, unlockAll]);

useEffect(() => {
  if (!trackReady) return;
  let active = true;
  const loadData = async () => {
    // Keep Flashcard mounted so SlidingTabs can animate between tracks.
    try {
      // Ganti jalur: beri waktu penanda tab bergeser dulu sebelum memuat 1.700+ kartu
      // (pemuatan awal tidak ditunda).
      if (hasLoadedOnceRef.current) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, TAB_ANIMATION_MS + 50));
        if (!active) return;
      }
      const resolvedSource = resolveVocabTrack(sourceFilter, unlockAll);
      const result = await getUnlockedVocab(unlockAll ? 50 : getProgress(), {
        track: resolvedSource,
        practicalCategoryId: categoryFilter,
        includeLocked: unlockAll,
      });
      if (!active) return;
      setN3Count(result.counts?.n3 ?? 0);
      setMemorized(await getMemorizedVocabKeys(result.items));

      const stableOrder = [...result.items].sort((a, b) => a.kanji.localeCompare(b.kanji));
      // Pilih gambar secara deterministik dari kata, supaya foto tidak berganti
      // (dan berkedip) setiap kali filter berubah atau halaman dimuat ulang.
      const imageFor = (key: string) => {
        let hash = 0;
        for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
        return bgImages[hash % bgImages.length];
      };
      const newMap: Record<string, string> = {};
      stableOrder.forEach((v) => {
        const key = `${v.kanji}-${v.kana}`;
        newMap[key] = imageFor(key);
      });
      setImageMap(newMap);

      const shuffled = [...result.items]
        .sort(() => Math.random() - 0.5)
        .map((v) => ({ ...v, uid: `${v.kanji}-${v.kana}` }));
      setDeck(shuffled);
      setDeckKey({ source: resolvedSource, category: categoryFilter });
    } catch (error) {
      console.error("Gagal memuat Flashcard:", error);
    } finally {
      if (active) {
        hasLoadedOnceRef.current = true;
        setIsLoaded(true);
      }
    }
  };
  void loadData();
  return () => { active = false; };
}, [unlockAll, sourceFilter, categoryFilter, trackReady]);



  // Shortcut keyboard: ← → pindah kartu, Spasi balik kartu, M tandai hafal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (el?.isContentEditable || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const onButton = tag === "BUTTON" || tag === "A";
      const a = keyActionsRef.current;
      if (!a) return;
      if (e.key === "ArrowRight") a.next();
      else if (e.key === "ArrowLeft") a.prev();
      else if (e.key === " " && !onButton) { e.preventDefault(); a.flip(); }
      else if (e.key.toLowerCase() === "m") a.memo();
      else if (e.key.toLowerCase() === "s") a.speak();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Escape menutup modal yang sedang terbuka.
  useEffect(() => {
    if (!isModalOpen && !isDeckListOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsModalOpen(false);
      setIsDeckListOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen, isDeckListOpen]);

  // Audio hasil generate (sama seperti halaman daftar kosakata). Kalau file
  // audio gagal dimuat, jatuh ke suara bahasa Jepang bawaan perangkat.
  const playCard = useCallback(
    async (card: VocabItem) => {
      if (typeof window === "undefined") return;
      const token = ++speakTokenRef.current;
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();

      const isIrodori = deckKey.source === "irodori";
      const audioUrl = await resolveVocabAudioUrl({
        kanji: card.kanji,
        kana: card.kana,
        preferredUrl: isIrodori ? card.audioUrl : card.minnaAudioUrl,
        useIndex: !isIrodori,
      });
      if (token !== speakTokenRef.current || typeof window === "undefined") return;
      const audio = new Audio(assetUrl(audioUrl || `/audio/vocab/${encodeURIComponent(card.kana)}.mp3`));
      audio.playbackRate = speed;
      audio.preservesPitch = true;
      audioRef.current = audio;

      const isCurrent = () => token === speakTokenRef.current;
      const stop = () => { if (isCurrent()) setIsSpeaking(false); };
      let usedFallback = false;
      const speakFallback = () => {
        if (usedFallback || !isCurrent() || !("speechSynthesis" in window)) { stop(); return; }
        usedFallback = true;
        const clean = card.kana.replace(/[()（）～〜~]/g, "").trim();
        if (!clean) { stop(); return; }
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "ja-JP";
        utterance.rate = speed;
        utterance.onstart = () => { if (isCurrent()) setIsSpeaking(true); };
        utterance.onend = stop;
        utterance.onerror = stop;
        window.speechSynthesis.speak(utterance);
      };

      audio.addEventListener("playing", () => { if (isCurrent()) setIsSpeaking(true); });
      audio.addEventListener("ended", stop);
      audio.addEventListener("error", speakFallback, { once: true });
      audio.play().catch(() => {
        if (audio.error) speakFallback();
        else stop();
      });
    },
    [deckKey.source, speed]
  );

  // Kecepatan dari kontrol "1.0x" berlaku juga untuk audio yang sedang diputar.
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
  }, [speed]);

  useEffect(() => {
    if (!undoKey) return;
    const t = window.setTimeout(() => setUndoKey(null), 4500);
    return () => window.clearTimeout(t);
  }, [undoKey]);

  useEffect(() => {
    const handleFocus = () => setIsWindowFocused(true);
    const handleBlur = () => setIsWindowFocused(false);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  const selectedPracticalCategory = practicalVocabData.find((category) => category.id === categoryFilter);

  const sourceDeck = deck.filter((card) =>
    deckKey.source === "minna"
      ? card.sources?.some((source) => source.type === "minna")
      : deckKey.source === "n3"
        ? card.sources?.some((source) => source.type === "n3")
        : deckKey.source === "irodori"
          ? card.sources?.some((source) => source.type === "irodori")
          : card.sources?.some((source) => source.type === "practical" && (!deckKey.category || source.categoryId === deckKey.category))
  );
  const isVerbCard = (card: VocabItem) => card.verbType !== undefined;
  // Nomor bab yang tersedia untuk jalur Minna/N3 (diambil dari kartu yang sudah terbuka).
  const babOptions: number[] = [];
  if (deckKey.source === "minna" || deckKey.source === "n3") {
    const babTrack = deckKey.source;
    for (const card of sourceDeck) {
      for (const source of card.sources ?? []) {
        if (source.type === babTrack && !babOptions.includes(source.bab)) {
          babOptions.push(source.bab);
        }
      }
    }
    babOptions.sort((a, b) => a - b);
  }
  const babDeck = babFilter === null
    ? sourceDeck
    : sourceDeck.filter((card) =>
        (card.sources ?? []).some(
          (source) =>
            (source.type === "minna" || source.type === "n3") &&
            source.type === deckKey.source &&
            source.bab === babFilter
        )
      );
  const verbDeck = babDeck.filter(isVerbCard);
  const generalDeck = babDeck.filter((card) => !isVerbCard(card));
  const typeFilteredDeck = wordTypeFilter === "verbs"
    ? verbDeck
    : wordTypeFilter === "general"
      ? generalDeck
      : babDeck;
  const filteredDeck = typeFilteredDeck.filter((card) => !memorized.includes(getMemorizedVocabKey(card)));
  const memorizedDeck = deck.filter((v, i, self) => {
    const key = getMemorizedVocabKey(v);
    return memorized.includes(key) && self.findIndex((item) => getMemorizedVocabKey(item) === key) === i;
  });
  const safeCurrentIndex = filteredDeck.length > 0
    ? currentIndex % filteredDeck.length
    : 0;
  const activeCard = filteredDeck[safeCurrentIndex];
  const filteredDeckLength = filteredDeck.length;
  const nextCardIndex = filteredDeckLength > 0 ? (safeCurrentIndex + 1) % filteredDeckLength : 0;

  const handleNext = useCallback(() => {
    if (isAdvancing || isRewinding) return;
    if (filteredDeckLength <= 1) {
      if (filteredDeckLength === 1) {
        setIsFlipped(false);
        setTimeLeft(TIMER_FRONT * 20);
      }
      return;
    }

    // Begin the next card on its front side with a fresh five-second phase.
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setSwipeDir("left");
    setIsAdvancing(true);

    window.setTimeout(() => {
      setCurrentIndex(nextCardIndex);
      setIsAdvancing(false);
    }, 400);
  }, [isAdvancing, isRewinding, filteredDeckLength, nextCardIndex]);

  useEffect(() => {
    return () => {
      speakTokenRef.current += 1;
      audioRef.current?.pause();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
      setIsSpeaking(false);
    };
  }, [safeCurrentIndex, activeCard, sourceFilter, wordTypeFilter, babFilter, categoryFilter, deckKey.source, deckKey.category, unlockAll]);

  // One continuous clock runs through both sides. It never stops at zero;
  // the phase controller below immediately loads the next five-second phase.
  useEffect(() => {
    if (!isAutoPlay || isHovered || !isWindowFocused || filteredDeck.length === 0 || isModalOpen || isDeckListOpen || isAdvancing) return;

    const timer = window.setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 50);

    return () => window.clearInterval(timer);
  }, [isAutoPlay, isHovered, isWindowFocused, filteredDeck.length, isModalOpen, isDeckListOpen, isAdvancing]);

  useEffect(() => {
    if (timeLeft !== 0 || !isAutoPlay || isHovered || !isWindowFocused || isModalOpen || isDeckListOpen || isAdvancing) return;

    const timer = window.setTimeout(() => {
      if (!isFlipped) {
        // Flip first, then reset the clock in the same state transition.
        setIsFlipped(true);
        setTimeLeft(TIMER_BACK * 20);
        return;
      }
      handleNext();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [timeLeft, isAutoPlay, isHovered, isWindowFocused, isModalOpen, isDeckListOpen, isAdvancing, isFlipped, handleNext]);

  const babMenuOpen = isBabMenuOpen && babOptions.length > 0;

  useEffect(() => {
    if (!babMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (babMenuRef.current && !babMenuRef.current.contains(event.target as Node)) {
        setIsBabMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsBabMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [babMenuOpen]);

  // Reset only when the active card/deck changes—not when a card flips.
  const [prevCardReset, setPrevCardReset] = useState<{
    index: number;
    length: number;
    card: VocabItem | undefined;
  }>({ index: 0, length: 0, card: undefined });
  if (
    prevCardReset.index !== safeCurrentIndex ||
    prevCardReset.length !== filteredDeck.length ||
    prevCardReset.card !== activeCard
  ) {
    setPrevCardReset({ index: safeCurrentIndex, length: filteredDeck.length, card: activeCard });
    setTimeLeft(TIMER_FRONT * 20);
  }

  const handleBackToAllCards = () => {
    setCategoryFilter(null);
    setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack(), unlockAll));
    setBabFilter(null);
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setCurrentIndex(0);
    setUndoKey(null);
    window.history.replaceState(null, "", "/flashcard");
  };

  const selectBab = (value: number | null) => {
    setBabFilter(value);
    setIsBabMenuOpen(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setUndoKey(null);
  };

  const mobileBackControl = categoryFilter ? (
    <BackButton label="Kembali" onClick={handleBackToAllCards} />
  ) : (
    <BackButton label="Beranda" href="/" />
  );

  const handlePrev = () => {
    if (isAdvancing || isRewinding) return;
    if (filteredDeck.length <= 1) {
      if (filteredDeck.length === 1) {
        setIsFlipped(false);
        setTimeLeft(TIMER_FRONT * 20);
      }
      return;
    }
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setSwipeDir("right");
    setIsAdvancing(true);

    setTimeout(() => {
      setCurrentIndex((safeCurrentIndex - 1 + filteredDeck.length) % filteredDeck.length);
      setIsAdvancing(false);
      
      setIsRewinding(true);
      setTimeout(() => setIsRewinding(false), 50);
    }, 400);
  };

  const toggleMemorized = () => {
    if (isAdvancing || isRewinding) return;
    const currentCard = filteredDeck[safeCurrentIndex];
    if (!currentCard) return;

    const currentKey = getMemorizedVocabKey(currentCard);
    const newMemorized = memorized.includes(currentKey)
      ? memorized.filter((key) => key !== currentKey)
      : [...memorized, currentKey];

    setMemorized(newMemorized);
    saveMemorizedVocabKeys(newMemorized);
    if (!memorized.includes(currentKey)) {
      setUndoKey(currentKey);
      setIsFlipped(false); // kartu berikutnya selalu mulai dari depan
      setTimeLeft(TIMER_FRONT * 20);
      if (typeof navigator !== "undefined") navigator.vibrate?.(12);
    } else {
      setUndoKey(null);
    }
  };

  const handleUndo = () => {
    if (!undoKey) return;
    const next = memorized.filter((key) => key !== undoKey);
    setMemorized(next);
    saveMemorizedVocabKeys(next);
    setUndoKey(null);
  };

  const removeFromMemorized = (vocab: VocabItem) => {
    const key = getMemorizedVocabKey(vocab);
    const newMemorized = memorized.filter((item) => item !== key);
    setMemorized(newMemorized);
    saveMemorizedVocabKeys(newMemorized);
    if (undoKey === key) setUndoKey(null);
  };

  const currentCard = activeCard;
  const isMemorized = currentCard
    ? memorized.includes(getMemorizedVocabKey(currentCard))
    : false;
  const maxTime = (isFlipped ? TIMER_BACK : TIMER_FRONT) * 20;
  const progressWidth = Math.max(0, (timeLeft / maxTime) * 100);

  const stackCards = [];
  for (let i = 0; i < 3; i++) {
    if (filteredDeck.length > i) {
      stackCards.push(filteredDeck[(safeCurrentIndex + i) % filteredDeck.length]);
    }
  }

  const learnedInTrack = babDeck.filter((card) => memorized.includes(getMemorizedVocabKey(card))).length;
  const learnedPct = babDeck.length ? (learnedInTrack / babDeck.length) * 100 : 0;
  const hasCards = filteredDeck.length > 0;
  const fmt = (n: number) => n.toLocaleString("id-ID");
  // Sebelum N3 terbuka, n3Count dari server = 0.
  const trackTabs: { key: "minna" | "n3" | "irodori"; label: string }[] = [
    { key: "minna", label: "Minna no Nihongo" },
    ...(canUseN3 ? [{ key: "n3" as const, label: "N3" }] : []),
    { key: "irodori", label: "Irodori" },
  ];

  const renderSpeakButton = (card: VocabItem) => (
      <button
        type="button"
        data-no-flip
        onClick={(e) => {
          e.stopPropagation();
          playCard(card);
        }}
        aria-label="Dengarkan pengucapan"
        className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/30 text-[#EAE6DD] backdrop-blur-md touch-manipulation transition-all duration-200 hover:bg-black/45 active:scale-90"
      >
        <Volume2
          size={18}
          className={isSpeaking ? "animate-pulse text-[var(--fude-primary,#C93438)]" : ""}
        />
      </button>
  );

  const flipCard = () => {
    const nextIsFlipped = !isFlipped;
    setIsFlipped(nextIsFlipped);
    setTimeLeft((nextIsFlipped ? TIMER_BACK : TIMER_FRONT) * 20);
  };
  const anyModalOpen = isModalOpen || isDeckListOpen;
  useEffect(() => {
    keyActionsRef.current = currentCard ? {
      next: () => { if (!anyModalOpen) handleNext(); },
      prev: () => { if (!anyModalOpen) handlePrev(); },
      flip: () => { if (!anyModalOpen) flipCard(); },
      memo: () => { if (!anyModalOpen) toggleMemorized(); },
      speak: () => { if (!anyModalOpen && currentCard) playCard(currentCard); },
    } : null;
  });

  if (!isLoaded) return null;

  return (
    <>
    {mobileBackControl}
    <div className="space-y-2 md:space-y-6 pb-28 md:pb-28 flex flex-col items-center relative overflow-hidden">
      <div className="w-full max-w-md flex flex-row justify-between items-end gap-3 relative z-20">
        <div>
          <h2 className="text-2xl md:text-[28px] font-bold tracking-tight text-[var(--fude-text,#EAE6DD)]">Flashcard</h2>
          {selectedPracticalCategory && (
            <p className="hidden sm:block text-[var(--fude-text-muted,#A3A099)] text-[13px] mt-0.5 leading-snug">
              {selectedPracticalCategory.label}
            </p>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="w-full max-w-md z-20 flex items-center justify-between gap-3 rounded-2xl border border-[#33312E] bg-[#1E1D1B]/70 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#EAE6DD]">
              <Eye size={13} className="shrink-0 text-[#D6AD4F]" />
              Pratinjau pelajar
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#A3A099]">
              {previewAsStudent
                ? "Hanya materi yang sudah terbuka untuk pelajar yang masuk flashcard."
                : "Sebagai admin, semua materi ikut masuk flashcard."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={previewAsStudent}
            aria-label="Pratinjau sebagai pelajar biasa"
            onClick={() => {
              setPreviewAsStudent((previous) => !previous);
              setBabFilter(null);
              setCurrentIndex(0);
              setIsFlipped(false);
              setTimeLeft(TIMER_FRONT * 20);
              setUndoKey(null);
            }}
            className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-200 ${
              previewAsStudent
                ? "border-[#D6AD4F]/60 bg-[#B8860B]/40"
                : "border-[#33312E] bg-[#262523]"
            }`}
          >
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#EAE6DD] shadow transition-all duration-200 ${
                previewAsStudent ? "left-[26px]" : "left-1"
              }`}
            />
          </button>
        </div>
      )}

      {!categoryFilter && (
        <SlidingTabs
          variant="solid"
          className="w-full max-w-md z-20"
          options={trackTabs}
          value={sourceFilter}
          onChange={(key) => {
            if (key === "n3" && !canUseN3) return;
            setSourceFilter(key);
            // Simpan ke profil (memicu sync + event) setelah animasi tab selesai,
            // supaya main thread tidak sibuk saat penanda bergeser.
            window.setTimeout(() => setActiveVocabularyTrack(key), TAB_ANIMATION_MS + 50);
            setBabFilter(null);
            setCurrentIndex(0);
            setIsFlipped(false);
            setTimeLeft(TIMER_FRONT * 20);
            setUndoKey(null);
          }}
        />
      )}

      <SlidingTabs
        variant="tonal"
        className="w-full max-w-md z-20"
        options={[
          { key: "all", label: "Semua", count: babDeck.length },
          { key: "verbs", label: "Kata kerja", count: verbDeck.length },
          { key: "general", label: "Umum", count: generalDeck.length },
        ] as const}
        value={wordTypeFilter}
        onChange={(key) => {
          setWordTypeFilter(key);
          setCurrentIndex(0);
          setIsFlipped(false);
          setTimeLeft(TIMER_FRONT * 20);
          setUndoKey(null);
        }}
      />

      {babOptions.length > 0 && (
        <div ref={babMenuRef} className="relative z-30 w-full max-w-md">
          <button
            type="button"
            onClick={() => setIsBabMenuOpen((open) => !open)}
            aria-haspopup="listbox"
            aria-expanded={babMenuOpen}
            aria-controls="flashcard-bab-menu"
            className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border px-3.5 text-xs font-semibold text-[var(--fude-text,#EAE6DD)] transition-colors ${
              babMenuOpen
                ? "border-[#B8860B]/60 bg-[#262523]"
                : "border-[#33312E] bg-[#1E1D1B] hover:border-[#B8860B]/40"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-[var(--fude-text-muted,#A3A099)]">Bab</span>
              <span className="truncate">
                {babFilter === null ? "Semua bab" : `Bab ${babFilter}`}
              </span>
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`shrink-0 text-[#A3A099] transition-transform duration-200 ${
                babMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {babMenuOpen && (
            <div
              id="flashcard-bab-menu"
              role="listbox"
              aria-label="Pilih bab"
              className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#B8860B]/30 bg-[#1E1D1B] p-2 shadow-2xl shadow-black/50"
            >
              <button
                type="button"
                role="option"
                aria-selected={babFilter === null}
                onClick={() => selectBab(null)}
                className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-xs font-semibold transition-colors ${
                  babFilter === null
                    ? "bg-[#B8860B]/20 text-[#E7C46A]"
                    : "text-[#C5C0B7] hover:bg-[var(--fude-surface-raised,#262523)] hover:text-[#EAE6DD]"
                }`}
              >
                Semua bab
                {babFilter === null && <Check size={14} aria-hidden="true" />}
              </button>
              <div className="my-1.5 h-px bg-white/10" aria-hidden="true" />
              <div className="grid max-h-48 grid-cols-5 gap-1 overflow-y-auto overscroll-contain">
                {babOptions.map((bab) => {
                  const active = babFilter === bab;
                  return (
                    <button
                      key={bab}
                      type="button"
                      role="option"
                      aria-selected={active}
                      aria-label={`Bab ${bab}`}
                      onClick={() => selectBab(bab)}
                      className={`grid h-9 place-items-center rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? "bg-[#B8860B]/20 text-[#E7C46A] ring-1 ring-inset ring-[#B8860B]/50"
                          : "text-[#C5C0B7] hover:bg-[var(--fude-surface-raised,#262523)] hover:text-[#EAE6DD]"
                      }`}
                    >
                      {bab}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {hasCards ? (
        <>
      <div className="w-full max-w-md mt-1 md:mt-2 relative z-20">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 text-xs font-medium tabular-nums text-[var(--fude-text-muted,#A3A099)]">
            <p>Kartu <b className="text-sm font-bold text-[var(--fude-text,#EAE6DD)]">{fmt(safeCurrentIndex + 1)}</b> dari {fmt(filteredDeck.length)}</p>
            {learnedInTrack > 0 ? (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label="Buka daftar hafalan"
                className="mt-1 -ml-0.5 inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 pl-2.5 pr-2 text-xs font-semibold text-emerald-300 touch-manipulation transition-all active:scale-95 hover:bg-emerald-500/20"
              >
                <BookOpen size={14} />
                <span>{fmt(learnedInTrack)} hafal dari {fmt(babDeck.length)}</span>
                <ChevronRight size={14} className="opacity-70" />
              </button>
            ) : (
              <p className="mt-0.5">0 hafal dari {fmt(babDeck.length)}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            aria-label={isAutoPlay ? "Jeda otomatis" : "Putar otomatis"}
            aria-pressed={isAutoPlay}
            className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full touch-manipulation text-[var(--fude-text,#EAE6DD)] transition-transform duration-200 active:scale-90"
          >
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="20" cy="20" r="17" fill="none" strokeWidth="2.5" style={{ stroke: "rgba(255,255,255,0.12)" }} />
              <circle
                cx="20" cy="20" r="17" fill="none" strokeWidth="2.5" strokeLinecap="round"
                strokeDasharray={106.8}
                strokeDashoffset={106.8 * (1 - progressWidth / 100)}
                className={`transition-[stroke-dashoffset,opacity] duration-100 ease-linear ${isAutoPlay ? "opacity-100" : "opacity-0"}`}
                style={{ stroke: "var(--fude-primary,#C93438)" }}
              />
            </svg>
            {isAutoPlay ? <Pause size={15} /> : <Play size={15} className="translate-x-px" />}
          </button>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--fude-border,#33312E)]/70" role="progressbar" aria-label="Progres hafalan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(learnedPct)}>
          <div className="h-full rounded-full bg-emerald-400 transition-[width] duration-500" style={{ width: `${learnedPct}%` }} />
        </div>
        <button
          type="button"
          onClick={() => setIsDeckListOpen(true)}
          className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#33312E] bg-[#1E1D1B]/70 px-3 text-xs font-semibold text-[#C5C0B7] touch-manipulation transition-colors hover:border-[#B8860B]/40 hover:text-[#EAE6DD] active:scale-95"
        >
          <List size={14} />
          Lihat daftar kosakata ({fmt(filteredDeck.length)})
        </button>
      </div>

      <div 
        className="relative w-full max-w-md h-[clamp(260px,calc(100svh_-_490px),460px)] sm:h-[min(420px,52svh)] md:h-[clamp(280px,calc(100svh_-_500px),500px)] [perspective:1200px] mt-0 md:mt-4"
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setIsHovered(true); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setIsHovered(false); }}
        onTouchStart={(e) => {
          e.currentTarget.dataset.sx = String(e.touches[0].clientX);
          e.currentTarget.dataset.sy = String(e.touches[0].clientY);
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - Number(e.currentTarget.dataset.sx);
          const dy = e.changedTouches[0].clientY - Number(e.currentTarget.dataset.sy);
          if (!Number.isFinite(dx) || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          if (dx < 0) handleNext();
          else handlePrev();
        }}
      >
        {stackCards.map((card, i) => {
          const isTop = i === 0;
          const cardImg = imageMap[`${card.kanji}-${card.kana}`] || bgImages[0];
          const verbType = card.verbType;
          
          let wrapperStyle = "";
          if (i === 0) {
            if (isRewinding) {
              wrapperStyle = "translate-x-[-120%] rotate-[-10deg] opacity-0 scale-100 !transition-none";
            } else if (isAdvancing) {
              if (swipeDir === "left") {
                wrapperStyle = "translate-x-[-120%] rotate-[-10deg] opacity-0 scale-100"; 
              } else {
                wrapperStyle = "translate-y-4 scale-[0.95] brightness-[0.6]"; 
              }
            } else {
              wrapperStyle = "translate-x-0 rotate-0 opacity-100 scale-100";
            }
          } else if (i === 1) {
            wrapperStyle = "translate-y-4 scale-[0.95] brightness-[0.6]";
          } else {
            wrapperStyle = "translate-y-8 scale-[0.90] brightness-[0.3]";
          }

          return (
            <div 
              key={card.uid}
              className={`absolute inset-0 w-full h-full transition-all duration-400 ease-in-out origin-bottom ${wrapperStyle}`}
              style={{ zIndex: 10 - i }}
            >
              <div className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${(isTop && isFlipped) ? '[transform:rotateY(180deg)]' : ''}`}>
                
                <div 
                  className={`absolute inset-0 w-full h-full [backface-visibility:hidden] fude-akari-photo-card bg-[#1E1D1B] border border-white/15 rounded-[28px] flex flex-col items-center justify-center shadow-[0_30px_60px_-32px_var(--fude-primary)] overflow-hidden ${isTop ? "cursor-pointer hover:border-[var(--fude-primary,#C93438)]/60" : "pointer-events-none"} ${(isTop && isFlipped) ? "pointer-events-none" : ""}`}
                  onClick={() => {
                    if (isTop) {
                      setIsFlipped(true);
                      setTimeLeft(TIMER_BACK * 20);
                    }
                  }}
                >
                  <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                    <Image src={cardImg} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized loading={isTop ? "eager" : "lazy"} fetchPriority={isTop ? "high" : undefined} aria-hidden="true" className="fude-akari-photo-card__image w-full h-full object-cover opacity-40" />
                    <div className="fude-akari-photo-card__wash absolute inset-0 bg-gradient-to-t from-[#1E1D1B] via-[#1E1D1B]/80 to-transparent"></div>
                    <div className="fude-akari-photo-card__vignette absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,29,27,0.75)_0%,rgba(30,29,27,0.45)_45%,transparent_75%)]"></div>
                  </div>

                  <span className="fude-akari-photo-card__label normal-case tracking-normal text-[11px] font-semibold text-[#A3A099] absolute top-4 md:top-6 bg-[#33312E]/60 backdrop-blur-md px-3 py-1 rounded-full z-10 border border-white/10">Ketuk untuk balik</span>
                  {isTop && renderSpeakButton(card)}
                  <h3 className="relative z-10 w-full px-6">
                    <FitText
                      maxSize={72}
                      minSize={18}
                      className="fude-akari-photo-card__title font-mincho text-[#EAE6DD] font-bold"
                    >
                      {card.kanji}
                    </FitText>
                  </h3>
                  {verbType && (
                    <span className={`fude-akari-type-badge relative z-10 mt-4 text-[10px] font-bold px-2.5 py-1 rounded-md border uppercase tracking-wider backdrop-blur-sm ${typeBadgeClass(verbType)}`}>
                      {verbType}
                    </span>
                  )}
                </div>

                <div 
                  className={`absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] fude-akari-photo-card bg-[#1A1918] border border-[var(--fude-primary,#C93438)]/60 rounded-[28px] flex flex-col items-center justify-center p-3 sm:p-5 md:p-6 shadow-2xl overflow-hidden ${isTop ? "cursor-pointer" : "pointer-events-none"} ${(isTop && isFlipped) ? "" : "pointer-events-none"}`}
                  onClick={(e) => {
                    if (isTop && !(e.target as HTMLElement).closest("[data-no-flip]")) {
                      setIsFlipped(false);
                      setTimeLeft(TIMER_FRONT * 20);
                    }
                  }}
                >
                  <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                    <Image src={cardImg} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized loading={isTop ? "eager" : "lazy"} aria-hidden="true" className="fude-akari-photo-card__image w-full h-full object-cover opacity-30" />
                    <div className="fude-akari-photo-card__wash absolute inset-0 bg-gradient-to-t from-[#1A1918] via-[#1A1918]/90 to-transparent"></div>
                    <div className="fude-akari-photo-card__vignette absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(26,25,24,0.75)_0%,rgba(26,25,24,0.45)_45%,transparent_75%)]"></div>
                  </div>

                  {isTop && renderSpeakButton(card)}
                  <div className="relative z-10 flex h-full w-full min-h-0 flex-col items-center">
                    {/* Seluruh isi sisi belakang diukur sebagai satu kelompok agar tidak terpotong saat kontennya tinggi. */}
                    <ScaleToFit className="flex-1 min-h-0 py-1">
                      <div className="flex w-full flex-col items-center">
                        <div className="text-center w-full mb-1 md:mb-4">
                          {verbType && (
                            <span className={`fude-akari-type-badge inline-block mb-1.5 md:mb-3 text-[10px] font-bold px-2.5 py-1 rounded-md border uppercase tracking-wider backdrop-blur-sm ${typeBadgeClass(verbType)}`}>
                              {verbType}
                            </span>
                          )}
                          <JapaneseReading allowIndexFallback
                            showOriginal={false}
                            kana={card.kana}
                            romaji={card.romaji}
                            translation={card.meaning}
                            kanaClassName="fude-akari-photo-card__copy mt-1 font-mincho text-xl md:text-2xl leading-relaxed text-[#EAE6DD]"
                            romajiClassName="fude-akari-photo-card__muted mt-1 text-xs md:text-sm text-[#A3A099] break-words"
                            translationClassName="fude-akari-photo-card__accent mt-2 text-xl sm:text-3xl font-bold text-[#C93438] leading-snug break-words"
                          />
                        </div>

                        <div className="mb-1 md:mb-4 flex w-full flex-col items-center gap-2">
                          {isTop && isWindowFocused ? (
                            <>
                              <KanjiStroke kanji={card.kanji} />
                              <KanaStroke kana={card.kana} />
                            </>
                          ) : <div className="h-[76px] md:h-[120px]"></div>}
                        </div>

                        <p className="fude-akari-photo-card__label normal-case tracking-normal text-[10px] md:text-[11px] font-semibold text-[#A3A099] bg-[#33312E]/60 backdrop-blur-md px-2 md:px-3 py-1 rounded-full mt-1 md:mt-2">
                          Ketuk di luar kanji untuk kembali
                        </p>
                      </div>
                    </ScaleToFit>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* KONTROL */}
      <div className="flex items-center gap-1.5 w-full max-w-md mt-4 md:mt-10 relative z-20 shrink-0 p-1.5 rounded-[28px] bg-[var(--fude-surface-raised,#1E1D1B)]/40 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.6)]">
        {undoKey && (
          <div role="status" className="absolute bottom-full left-0 right-0 mb-2 flex h-11 items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 text-xs font-semibold text-[var(--fude-text,#EAE6DD)] backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
            <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" />Ditandai hafal</span>
            <button type="button" onClick={handleUndo} className="px-2 py-1 font-bold text-emerald-300 hover:text-emerald-200">Urungkan</button>
          </div>
        )}

        <button
          onClick={handlePrev}
          disabled={isAdvancing}
          aria-label="Kartu sebelumnya"
          className="h-12 w-12 shrink-0 rounded-[22px] border flex items-center justify-center touch-manipulation backdrop-blur-md transition-all duration-200 active:scale-95 border border-[var(--fude-border)] bg-[var(--fude-surface-raised)]/60 text-[var(--fude-text)] hover:bg-[var(--fude-surface-raised)] disabled:opacity-40"
        >
          <ArrowLeft size={18} />
        </button>

        <button
          onClick={toggleMemorized}
          aria-label={isMemorized ? "Batalkan hafal" : "Tandai hafal"}
          aria-pressed={isMemorized}
          className={`h-12 min-w-0 flex-1 rounded-[22px] border flex items-center justify-center gap-2 text-sm font-bold touch-manipulation backdrop-blur-md transition-all duration-200 active:scale-95 shadow-[0_10px_24px_-14px_rgba(52,211,153,0.7)] ${
            isMemorized
              ? "border-emerald-400/60 bg-emerald-500/30 text-emerald-300"
              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
          }`}
        >
          <CheckCircle2 size={18} />
          <span>Sudah hafal</span>
        </button>

        <button
          onClick={handleNext}
          disabled={isAdvancing}
          aria-label="Kartu berikutnya"
          className="h-12 w-12 shrink-0 rounded-[22px] border flex items-center justify-center touch-manipulation backdrop-blur-md transition-all duration-200 active:scale-95 border border-[var(--fude-border)] bg-[var(--fude-surface-raised)]/60 text-[var(--fude-text)] hover:bg-[var(--fude-surface-raised)] disabled:opacity-40"
        >
          <ArrowRight size={18} />
        </button>
      </div>
        </>
      ) : (
        <div className="mx-auto mt-4 flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-[#33312E] bg-[#1E1D1B]/80 p-6 text-center relative z-20">
          {undoKey && (
            <div role="status" className="flex w-full items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-semibold text-[var(--fude-text,#EAE6DD)]">
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-400" />Ditandai hafal</span>
              <button type="button" onClick={handleUndo} className="px-2 py-1 font-bold text-emerald-300 hover:text-emerald-200">Urungkan</button>
            </div>
          )}
          <p className="text-sm leading-relaxed text-[#C5C0B7]">
            {deck.length === 0
              ? "Belum ada kosakata yang terbuka."
              : sourceDeck.length === 0
                ? "Belum ada kosakata yang terbuka untuk jalur ini. Coba pilih jalur lain atau buka materi terlebih dahulu."
                : babDeck.length === 0
                  ? "Belum ada kartu untuk bab ini."
                  : typeFilteredDeck.length === 0
                    ? "Belum ada kartu untuk jenis kata ini di jalur ini."
                    : babFilter !== null
                      ? `Semua kartu di Bab ${babFilter} sudah kamu hafal. Hebat!`
                      : selectedPracticalCategory
                        ? `Semua kartu dalam kategori ${selectedPracticalCategory.label} sudah kamu hafal. Hebat!`
                        : "Semua kartu di jalur ini sudah kamu hafal! Hebat!"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {wordTypeFilter !== "all" && (
              <button
                type="button"
                onClick={() => {
                  setWordTypeFilter("all");
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setTimeLeft(TIMER_FRONT * 20);
                }}
                className="rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 px-3 py-2 text-xs font-bold text-[#D9B66D]"
              >
                Tampilkan semua jenis kata
              </button>
            )}
            {babFilter !== null && (
              <button
                type="button"
                onClick={() => {
                  setBabFilter(null);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setTimeLeft(TIMER_FRONT * 20);
                }}
                className="rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 px-3 py-2 text-xs font-bold text-[#D9B66D]"
              >
                Tampilkan semua bab
              </button>
            )}
            {categoryFilter && (
              <button
                type="button"
                onClick={handleBackToAllCards}
                className="hidden md:inline-flex rounded-xl border border-[#B8860B]/40 bg-[#B8860B]/10 px-3 py-2 text-xs font-bold text-[#D9B66D]"
              >
                Kembali
              </button>
            )}
            {learnedInTrack > 0 && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
              >
                <BookOpen size={14} />
                Lihat daftar hafalan
              </button>
            )}
            <Link
              href="/kosakata"
              className="rounded-xl border border-[#33312E] px-3 py-2 text-xs font-semibold text-[#C5C0B7] hover:text-[#EAE6DD]"
            >
              Buka Daftar Kosakata
            </Link>
          </div>
        </div>
      )}

      {isDeckListOpen && (
        <div
          className="fixed inset-0 z-[100] overscroll-contain flex items-end md:items-center justify-center md:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsDeckListOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deck-list-title"
            className="bg-[#1A1918] border border-[#33312E] rounded-t-[28px] md:rounded-[28px] w-full max-w-2xl max-h-[85svh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300 pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20 md:hidden" aria-hidden="true" />
            <div className="flex justify-between items-center gap-3 p-5 border-b border-[#33312E]">
              <div className="min-w-0">
                <h3 id="deck-list-title" className="text-xl font-bold text-[#EAE6DD]">Kosakata di Flashcard Otomatis</h3>
                <p className="text-xs text-[#A3A099] mt-1 leading-snug">
                  {fmt(filteredDeck.length)} kartu masuk antrean putar otomatis
                  {previewAsStudent ? " (mode pelajar)" : isAdmin ? " (mode admin, semua materi terbuka)" : ""}.
                  {typeFilteredDeck.length > filteredDeck.length
                    ? ` ${fmt(typeFilteredDeck.length - filteredDeck.length)} kartu yang sudah hafal tidak ikut.`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeckListOpen(false)}
                aria-label="Tutup daftar kosakata"
                className="text-[#A3A099] hover:text-[#EAE6DD] transition-colors p-2 bg-[#262523] rounded-full shrink-0"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto overscroll-contain">
              <InFeedGrid
                items={filteredDeck}
                getKey={(v) => v.uid}
                className="space-y-2"
                renderItem={(v, i) => (
                <div
                  className="flex items-start gap-3 rounded-xl border border-[#33312E] bg-[#1E1D1B] px-3 py-2.5"
                >
                  <span className="w-6 shrink-0 pt-1 text-right text-[11px] tabular-nums text-[#A3A099]">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-mincho text-base font-bold text-[#EAE6DD]">{v.kanji}</span>
                      <span className="font-mincho text-xs text-[#D6AD4F]">{v.kana}</span>
                      {v.verbType && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${typeBadgeClass(v.verbType)}`}>
                          {v.verbType}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 break-words text-xs text-[#C5C0B7]">
                      {v.meaning}
                      {v.romaji ? <span className="text-[#A3A099]"> · {v.romaji}</span> : null}
                    </p>
                  </div>
                </div>
                )}
              />
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[100] overscroll-contain flex items-end md:items-center justify-center md:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            role="dialog"
            aria-modal="true"
            aria-labelledby="memorized-list-title"
            className="bg-[#1A1918] border border-[#33312E] rounded-t-[28px] md:rounded-[28px] w-full max-w-2xl max-h-[85svh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300 pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20 md:hidden" aria-hidden="true" />
            <div className="flex justify-between items-center p-5 border-b border-[#33312E]">
              <div>
                <h3 id="memorized-list-title" className="text-xl font-bold text-[#EAE6DD]">Daftar Hafalan</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup daftar hafalan"
                className="text-[#A3A099] hover:text-[#EAE6DD] transition-colors p-2 bg-[#262523] rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto overscroll-contain">
              <InFeedGrid
                items={memorizedDeck}
                getKey={(v, i) => `${v.kanji}-${v.kana}-${i}`}
                className="grid grid-cols-2 md:grid-cols-3 gap-3"
                renderItem={(v) => {
                  const modalImage = imageMap[`${v.kanji}-${v.kana}`] || bgImages[0];
                  return (
                    <div className="relative bg-[#1E1D1B] border border-[#33312E] rounded-xl overflow-hidden p-4 flex flex-col items-center justify-center text-center shadow-lg group min-h-[120px]">
                      <Image src={modalImage} alt="" fill sizes="(max-width: 768px) 50vw, 33vw" unoptimized aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-20" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1E1D1B] via-[#1E1D1B]/80 to-transparent"></div>
                      <button 
                        onClick={() => removeFromMemorized(v)}
                        className="absolute top-2 right-2 z-20 text-white bg-black/50 hover:bg-red-500 p-1.5 rounded-full transition-colors border border-white/20"
                      >
                        <X size={14} />
                      </button>
                      <div className="relative z-10 w-full mt-2">
                        <p className="font-bold text-2xl text-[#EAE6DD] mb-1 font-mincho">{v.kanji}</p>
                        <JapaneseReading allowIndexFallback
                          showOriginal={false}
                          kana={v.kana}
                          romaji={v.romaji}
                          translation={v.meaning}
                          kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                          romajiClassName="mt-1 text-[10px] text-[#A3A099]"
                          translationClassName="mt-2 text-xs font-semibold text-[#C93438]"
                        />
                      </div>
                    </div>
                  );
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}