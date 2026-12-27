"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useLayoutEffect, useCallback, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { getUnlockedVocab, resolveVocabTrack, type VocabItem } from "../../lib/vocab";
import { getProgress } from "../../lib/progress";
import { getMemorizedVocabKeys, saveMemorizedVocabKeys } from "../../lib/memorized";
import { getMemorizedVocabKey } from "../../lib/vocab-identity";
import { ArrowLeft, ArrowRight, Play, Pause, CheckCircle2, X, BookOpen, ChevronRight, Volume2, List, Eye } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import JapaneseReading from "../../components/JapaneseReading";
import practicalVocabData from "@/data/practical-vocab-index.json";
import { getActiveVocabularyTrack, setActiveVocabularyTrack, type VocabTrack } from "@/lib/vocab-preferences";
import { typeBadgeClass } from "../../components/verbType";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import BackButton from "@/components/BackButton";
import { assetUrl } from "@/lib/asset-url";
import "./flashcard.css";

const KanjiStroke = dynamic(() => import("../../components/KanjiStroke"), { ssr: false });
const KanaStroke = dynamic(() => import("../../components/KanaStroke"), { ssr: false });

// Latar kartu memakai pola CSS murni yang dipilih deterministik dari kata,
// jadi tiap kata punya corak tetap tanpa memuat gambar dari internet.
const FC_PATTERN_COUNT = 6;
function fcPattern(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return `fude-fc-pat--${hash % FC_PATTERN_COUNT}`;
}

// Baris gojuon untuk mengelompokkan daftar kosakata seperti indeks kamus.
const KANA_ROWS: [string, string][] = [
  ["あ", "あいうえおぁぃぅぇぉ"],
  ["か", "かきくけこがぎぐげござじずぜぞ"],
  ["さ", "さしすせそ"],
  ["た", "たちつてとだぢづでどっ"],
  ["な", "なにぬねの"],
  ["は", "はひふへほばびぶべぼぱぴぷぺぽ"],
  ["ま", "まみむめも"],
  ["や", "やゆよゃゅょ"],
  ["ら", "らりるれろ"],
  ["わ", "わをんゎゐゑ"],
];
const DECK_GROUP_ORDER = ["あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ", "他"];
function kanaGroup(kana: string): string {
  const chars = [...(kana || "").normalize("NFKC")];
  const ch = chars.find((c) => /[\u3041-\u309f\u30a1-\u30fa]/.test(c));
  if (!ch) return "他";
  let code = ch.charCodeAt(0);
  if (code >= 0x30a1 && code <= 0x30f6) code -= 0x60; // katakana -> hiragana
  const hira = String.fromCharCode(code);
  for (const [row, members] of KANA_ROWS) {
    if (members.includes(hira)) return row;
  }
  return "他";
}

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
      className={`fude-fc-tabs ${solid ? "fude-fc-tabs--solid" : "fude-fc-tabs--tonal"} ${className}`}
    >
      {box && (
        <span
          aria-hidden="true"
          className="fude-fc-tabs__indicator"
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
            className={`fude-fc-tabs__btn ${active ? "is-active" : ""}`}
          >
            {solid ? (
              <span className="fude-fc-tabs__label">{option.label}</span>
            ) : (
              <>
                {option.count !== undefined && <span className="fude-fc-tabs__count">{option.count}</span>}
                <span className="fude-fc-tabs__label">{option.label}</span>
              </>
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
  const { isAdmin } = useAdminAccess();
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeckListOpen, setIsDeckListOpen] = useState(false);
  // Admin bisa mematikan bypass materi supaya melihat deck yang sama dengan pelajar biasa.
  const [previewAsStudent, setPreviewAsStudent] = useState(false);
  const unlockAll = isAdmin && !previewAsStudent;
  // Tab N3 hanya muncul setelah seluruh materi Minna selesai (atau untuk admin).
  const canUseN3 = unlockAll || n3Count > 0;
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isWindowFocused, setIsWindowFocused] = useState(true);

  const [isAdvancing, setIsAdvancing] = useState(false);
  const [isRewinding, setIsRewinding] = useState(false);
  const [swipeDir, setSwipeDir] = useState<"left" | "right">("left");

  const [undoKey, setUndoKey] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakTokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const keyActionsRef = useRef<{ next: () => void; prev: () => void; flip: () => void; memo: () => void; speak: () => void } | null>(null);

  const TIMER_FRONT = 5;
  const TIMER_BACK = 5;
  const [timeLeft, setTimeLeft] = useState(TIMER_FRONT * 20);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    const practicalCategory = practicalVocabData.find((category) => category.id === requestedCategory);
    if (practicalCategory) {
      setCategoryFilter(practicalCategory.id);
      setSourceFilter("practical");
    } else {
      setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack()));
    }
    setTrackReady(true);
  }, []);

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

  // Audio hasil generate (sama seperti halaman daftar kosakata). Kalau file
  // audio gagal dimuat, jatuh ke suara bahasa Jepang bawaan perangkat.
  const playCard = useCallback(
    (card: VocabItem) => {
      if (typeof window === "undefined") return;
      const token = ++speakTokenRef.current;
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();

      const audioUrl = sourceFilter === "irodori" ? card.audioUrl : card.minnaAudioUrl;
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
    [sourceFilter, speed]
  );

  // Kecepatan dari kontrol "1.0x" berlaku juga untuk audio yang sedang diputar.
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
  }, [speed]);

  // Kunci scroll halaman saat Daftar Hafalan terbuka (termasuk iOS Safari).
  useEffect(() => {
    if (!isModalOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const scrollbar = window.innerWidth - html.clientWidth;
    const prev = {
      htmlOverflow: html.style.overflow,
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
    };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.overflow;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      window.scrollTo(0, scrollY);
    };
  }, [isModalOpen]);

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
  // Pratinjau pelajar: kalau jalur N3 terkunci untuk pelajar, kembali ke Minna.
  useEffect(() => {
    if (trackReady && !categoryFilter && sourceFilter === "n3" && !canUseN3) {
      setSourceFilter("minna");
    }
  }, [trackReady, categoryFilter, sourceFilter, canUseN3]);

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
  const verbDeck = sourceDeck.filter(isVerbCard);
  const generalDeck = sourceDeck.filter((card) => !isVerbCard(card));
  const typeFilteredDeck = wordTypeFilter === "verbs"
    ? verbDeck
    : wordTypeFilter === "general"
      ? generalDeck
      : sourceDeck;
  const filteredDeck = typeFilteredDeck.filter((card) => !memorized.includes(getMemorizedVocabKey(card)));
  const safeCurrentIndex = filteredDeck.length > 0
    ? currentIndex % filteredDeck.length
    : 0;

  const handleNext = useCallback(() => {
    if (isAdvancing || isRewinding || filteredDeck.length <= 1) return;

    // Begin the next card on its front side with a fresh five-second phase.
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setSwipeDir("left");
    setIsAdvancing(true);

    window.setTimeout(() => {
      setCurrentIndex((safeCurrentIndex + 1) % filteredDeck.length);
      setIsAdvancing(false);
    }, 400);
  }, [isAdvancing, isRewinding, filteredDeck.length, safeCurrentIndex]);

  useEffect(() => {
    return () => {
      speakTokenRef.current += 1;
      audioRef.current?.pause();
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
      setIsSpeaking(false);
    };
  }, [safeCurrentIndex]);

  // Reset only when the active card/deck changes—not when a card flips.
  useEffect(() => {
    setTimeLeft(TIMER_FRONT * 20);
  }, [safeCurrentIndex, filteredDeck.length]);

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

    if (!isFlipped) {
      // Flip first, then reset the clock in the same state transition.
      // This avoids a zero-delay timeout racing the phase-reset effect.
      setIsFlipped(true);
      setTimeLeft(TIMER_BACK * 20);
      return;
    }

    handleNext();
  }, [timeLeft, isAutoPlay, isHovered, isWindowFocused, isModalOpen, isDeckListOpen, isAdvancing, isFlipped, handleNext]);

  if (!isLoaded) return null;

  const handleBackToAllCards = () => {
    setCategoryFilter(null);
    setSourceFilter(getActiveVocabularyTrack());
    setIsFlipped(false);
    setTimeLeft(TIMER_FRONT * 20);
    setCurrentIndex(0);
    window.history.replaceState(null, "", "/flashcard");
  };

  const mobileBackControl = categoryFilter ? (
    <BackButton label="Kembali" onClick={handleBackToAllCards} />
  ) : (
    <BackButton label="Beranda" href="/" />
  );

  if (filteredDeck.length === 0) return (
    <>
    {mobileBackControl}
    <div className="fude-fc">
      <div className="fude-fc-empty fude-fc-pat--1">
        <span className="fude-fc-emblem fude-fc-emblem--empty" aria-hidden="true" />
        <span className="fude-fc-frame" aria-hidden="true" />
        <p className="fude-fc-empty__text">
          {deck.length === 0
            ? "Belum ada kosakata yang terbuka."
            : sourceDeck.length === 0
              ? "Belum ada kosakata yang terbuka untuk jalur ini. Coba pilih jalur lain atau buka materi terlebih dahulu."
              : typeFilteredDeck.length === 0
                ? "Belum ada kartu untuk jenis kata ini di jalur ini."
                : selectedPracticalCategory
                  ? `Semua kartu dalam kategori ${selectedPracticalCategory.label} sudah kamu hafal. Hebat!`
                  : "Semua kartu di jalur ini sudah kamu hafal! Hebat!"}
        </p>
        <div className="fude-fc-empty__actions">
          {wordTypeFilter !== "all" && (
            <button
              type="button"
              onClick={() => {
                setWordTypeFilter("all");
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className="fude-fc-empty__btn"
            >
              Tampilkan semua jenis kata
            </button>
          )}
          {categoryFilter && (
            <button
              type="button"
              onClick={handleBackToAllCards}
              className="fude-fc-empty__btn hidden md:inline-flex"
            >
              Kembali
            </button>
          )}
          <Link href="/kosakata" className="fude-fc-empty__link">
            Buka Daftar Kosakata
          </Link>
        </div>
      </div>
    </div>
    </>
  );

  const handlePrev = () => {
    if (isAdvancing || isRewinding || filteredDeck.length <= 1) return;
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
  };

  const currentCard = filteredDeck[safeCurrentIndex];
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

  // Indeks kamus: kelompokkan antrean berdasarkan baris gojuon dari kana.
  const deckGroups: { key: string; items: (VocabItem & { uid: string })[] }[] = [];
  {
    const byRow = new Map<string, (VocabItem & { uid: string })[]>();
    for (const item of filteredDeck) {
      const row = kanaGroup(item.kana);
      let bucket = byRow.get(row);
      if (!bucket) {
        bucket = [];
        byRow.set(row, bucket);
        deckGroups.push({ key: row, items: bucket });
      }
      bucket.push(item);
    }
    deckGroups.sort((a, b) => DECK_GROUP_ORDER.indexOf(a.key) - DECK_GROUP_ORDER.indexOf(b.key));
  }

  const learnedInTrack = sourceDeck.filter((card) => memorized.includes(getMemorizedVocabKey(card))).length;
  const learnedPct = sourceDeck.length ? (learnedInTrack / sourceDeck.length) * 100 : 0;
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
        className={`fude-fc-speak ${isSpeaking ? "is-speaking" : ""}`}
      >
        <Volume2 size={18} />
      </button>
  );

  const flipCard = () => {
    const nextIsFlipped = !isFlipped;
    setIsFlipped(nextIsFlipped);
    setTimeLeft((nextIsFlipped ? TIMER_BACK : TIMER_FRONT) * 20);
  };
  const anyModalOpen = isModalOpen || isDeckListOpen;
  keyActionsRef.current = {
    next: () => { if (!anyModalOpen) handleNext(); },
    prev: () => { if (!anyModalOpen) handlePrev(); },
    flip: () => { if (!anyModalOpen) flipCard(); },
    memo: () => { if (!anyModalOpen) toggleMemorized(); },
    speak: () => { if (!anyModalOpen && currentCard) playCard(currentCard); },
  };

  return (
    <>
    {mobileBackControl}
    <div className="fude-fc">
      <div className="fude-fc-layout">

        {/* PANEL: judul, jalur, filter, statistik */}
        <aside className="fude-fc-panel">
          <div className="fude-fc-head">
            <div className="min-w-0">
              <h2 className="fude-fc-title">Flashcard</h2>
              {selectedPracticalCategory && (
                <p className="fude-fc-subtitle hidden sm:block">
                  {selectedPracticalCategory.label}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              aria-label={isAutoPlay ? "Jeda otomatis" : "Putar otomatis"}
              aria-pressed={isAutoPlay}
              className="fude-fc-timer"
            >
              <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r="20" fill="none" strokeWidth="2.5" className="fude-fc-timer__track" />
                <circle
                  cx="24" cy="24" r="20" fill="none" strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray={125.66}
                  strokeDashoffset={125.66 * (1 - progressWidth / 100)}
                  className={`fude-fc-timer__bar transition-[stroke-dashoffset,opacity] duration-100 ease-linear ${isAutoPlay ? "opacity-100" : "opacity-0"}`}
                />
              </svg>
              {isAutoPlay ? <Pause size={16} /> : <Play size={16} className="translate-x-px" />}
            </button>
          </div>

          {!categoryFilter && (
            <SlidingTabs
              variant="solid"
              className="w-full"
              options={trackTabs}
              value={sourceFilter}
              onChange={(key) => {
                if (key === "n3" && !canUseN3) return;
                setSourceFilter(key);
                // Simpan ke profil (memicu sync + event) setelah animasi tab selesai,
                // supaya main thread tidak sibuk saat penanda bergeser.
                window.setTimeout(() => setActiveVocabularyTrack(key), TAB_ANIMATION_MS + 50);
                setCurrentIndex(0);
                setIsFlipped(false);
                setTimeLeft(TIMER_FRONT * 20);
              }}
            />
          )}

          <SlidingTabs
            variant="tonal"
            className="w-full"
            options={[
              { key: "all", label: "Semua", count: sourceDeck.length },
              { key: "verbs", label: "Kata kerja", count: verbDeck.length },
              { key: "general", label: "Umum", count: generalDeck.length },
            ] as const}
            value={wordTypeFilter}
            onChange={(key) => {
              setWordTypeFilter(key);
              setCurrentIndex(0);
              setIsFlipped(false);
              setTimeLeft(TIMER_FRONT * 20);
            }}
          />

          <div className="fude-fc-stats">
            <div className="fude-fc-stat">
              <span className="fude-fc-stat__label">Kartu</span>
              <span className="fude-fc-stat__value">
                {fmt(safeCurrentIndex + 1)}
                <small>dari {fmt(filteredDeck.length)}</small>
              </span>
            </div>
            {memorized.length > 0 ? (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label="Buka daftar hafalan"
                className="fude-fc-stat fude-fc-stat--mem fude-fc-stat--btn"
              >
                <span className="fude-fc-stat__label">
                  <BookOpen size={12} />
                  Hafal
                </span>
                <span className="fude-fc-stat__value">
                  {fmt(learnedInTrack)}
                  <small>dari {fmt(sourceDeck.length)}</small>
                </span>
                <ChevronRight size={14} className="fude-fc-stat__chev" aria-hidden="true" />
              </button>
            ) : (
              <div className="fude-fc-stat fude-fc-stat--mem">
                <span className="fude-fc-stat__label">
                  <BookOpen size={12} />
                  Hafal
                </span>
                <span className="fude-fc-stat__value">
                  0
                  <small>dari {fmt(sourceDeck.length)}</small>
                </span>
              </div>
            )}
          </div>

          <div
            className="fude-fc-progress"
            role="progressbar"
            aria-label="Progres hafalan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(learnedPct)}
          >
            <div className="fude-fc-progress__fill" style={{ width: `${learnedPct}%` }} />
          </div>

          <button
            type="button"
            onClick={() => setIsDeckListOpen(true)}
            className="fude-fc-deck-btn"
          >
            <List size={15} />
            <span>Lihat daftar kosakata</span>
            <span className="fude-fc-deck-btn__count">{fmt(filteredDeck.length)}</span>
          </button>

          {isAdmin && (
            <div className="fude-fc-admin">
              <div className="min-w-0">
                <p className="fude-fc-admin__title">
                  <Eye size={13} className="shrink-0" style={{ color: "var(--fc-gold)" }} />
                  Pratinjau pelajar
                </p>
                <p className="fude-fc-admin__desc">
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
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setTimeLeft(TIMER_FRONT * 20);
                }}
                className={`fude-fc-switch ${previewAsStudent ? "is-on" : ""}`}
              >
                <span className="fude-fc-switch__knob" />
              </button>
            </div>
          )}
        </aside>

        {/* PANGGUNG: tumpukan kartu + kontrol */}
        <section className="fude-fc-stage">
          <div
            className="fude-fc-stack"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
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
              const verbType = card.verbType;
              const pattern = fcPattern(card.uid);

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
                  <div className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${(isTop && isFlipped) ? "[transform:rotateY(180deg)]" : ""}`}>

                    {/* SISI DEPAN */}
                    <div
                      className={`fude-fc-face fude-fc-face--front ${pattern} ${isTop ? "is-top" : "pointer-events-none"} ${(isTop && isFlipped) ? "pointer-events-none" : ""}`}
                      onClick={() => {
                        if (isTop) {
                          setIsFlipped(true);
                          setTimeLeft(TIMER_BACK * 20);
                        }
                      }}
                    >
                      <span className="fude-fc-emblem" aria-hidden="true" />
                      <span className="fude-fc-frame" aria-hidden="true" />
                      <span className="fude-fc-hint fude-fc-hint--front">Ketuk untuk balik</span>
                      {isTop && renderSpeakButton(card)}
                      <div className="fude-fc-front-body">
                        <h3 className="relative z-10 w-full">
                          <FitText
                            maxSize={136}
                            minSize={20}
                            className="fude-fc-kanji font-mincho"
                          >
                            {card.kanji}
                          </FitText>
                        </h3>
                        {verbType && (
                          <span className={`fude-fc-verb relative z-10 mt-4 ${typeBadgeClass(verbType)}`}>
                            {verbType}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* SISI BELAKANG */}
                    <div
                      className={`fude-fc-face fude-fc-face--back ${pattern} ${isTop ? "cursor-pointer" : "pointer-events-none"} ${(isTop && isFlipped) ? "" : "pointer-events-none"}`}
                      onClick={(e) => {
                        if (isTop && !(e.target as HTMLElement).closest("[data-no-flip]")) {
                          setIsFlipped(false);
                          setTimeLeft(TIMER_FRONT * 20);
                        }
                      }}
                    >
                      <span className="fude-fc-emblem fude-fc-emblem--back" aria-hidden="true" />
                      <span className="fude-fc-frame" aria-hidden="true" />
                      {isTop && renderSpeakButton(card)}
                      <div className="relative z-10 flex h-full w-full min-h-0 flex-col items-center">
                        {/* Seluruh isi sisi belakang diukur sebagai satu kelompok agar tidak terpotong saat kontennya tinggi. */}
                        <ScaleToFit className="flex-1 min-h-0 py-1">
                          <div className="flex w-full flex-col items-center">
                            <div className="mb-1 w-full text-center md:mb-3">
                              {verbType && (
                                <span className={`fude-fc-verb mb-1.5 inline-block md:mb-3 ${typeBadgeClass(verbType)}`}>
                                  {verbType}
                                </span>
                              )}
                              <JapaneseReading allowIndexFallback
                                showOriginal={false}
                                kana={card.kana}
                                romaji={card.romaji}
                                translation={card.meaning}
                                kanaClassName="fude-fc-kana mt-1 font-mincho"
                                romajiClassName="fude-fc-romaji mt-1 break-words"
                                translationClassName="fude-fc-meaning mt-2 font-bold break-words"
                              />
                            </div>

                            <div className="mb-1 flex w-full flex-col items-center gap-2 md:mb-3">
                              {isTop && isWindowFocused ? (
                                <>
                                  <KanjiStroke kanji={card.kanji} />
                                  <KanaStroke kana={card.kana} />
                                </>
                              ) : <div className="h-[76px] md:h-[120px]"></div>}
                            </div>

                            <p className="fude-fc-hint fude-fc-hint--back">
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
          <div className="fude-fc-controls">
            {undoKey && (
              <div role="status" className="fude-fc-undo animate-in fade-in slide-in-from-bottom-2 duration-200">
                <span className="flex items-center gap-2"><CheckCircle2 size={15} style={{ color: "var(--fc-success)" }} />Ditandai hafal</span>
                <button type="button" onClick={handleUndo} className="fude-fc-undo__btn">Urungkan</button>
              </div>
            )}

            <button
              onClick={handlePrev}
              disabled={isAdvancing}
              aria-label="Kartu sebelumnya"
              className="fude-fc-nav"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              onClick={toggleMemorized}
              aria-label={isMemorized ? "Batalkan hafal" : "Tandai hafal"}
              aria-pressed={isMemorized}
              className={`fude-fc-memo ${isMemorized ? "is-memorized" : ""}`}
            >
              <CheckCircle2 size={18} />
              <span>Sudah hafal</span>
            </button>

            <button
              onClick={handleNext}
              disabled={isAdvancing}
              aria-label="Kartu berikutnya"
              className="fude-fc-nav fude-fc-nav--next"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </div>

      {isDeckListOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fude-fc-modal animate-in fade-in duration-200"
          onClick={() => setIsDeckListOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deck-list-title"
            className="fude-fc-sheet animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fude-fc-handle" aria-hidden="true" />
            <div className="fude-fc-sheet__head">
              <div className="min-w-0">
                <h3 id="deck-list-title" className="fude-fc-sheet__title">Kosakata di Flashcard Otomatis</h3>
                <p className="fude-fc-sheet__desc">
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
                className="fude-fc-close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="fude-fc-sheet__body fude-fc-index">
              {deckGroups.map((group) => (
                <section key={group.key} className="fude-fc-index__group">
                  <h4 className="fude-fc-index__row font-mincho">
                    <span className="fude-fc-index__row-kana">{group.key}</span>
                    <span className="fude-fc-index__row-line" aria-hidden="true" />
                    <span className="fude-fc-index__row-count">{group.items.length}</span>
                  </h4>
                  <ul className="fude-fc-index__list">
                    {group.items.map((v) => (
                      <li key={v.uid} className="fude-fc-index__item">
                        <div className="fude-fc-index__word">
                          <span className="fude-fc-index__kanji font-mincho">{v.kanji}</span>
                          <span className="fude-fc-index__kana font-mincho">{v.kana}</span>
                        </div>
                        <div className="fude-fc-index__def">
                          <span className="fude-fc-index__meaning">{v.meaning}</span>
                          {v.romaji ? <span className="fude-fc-index__romaji">{v.romaji}</span> : null}
                          {v.verbType && (
                            <span className={`fude-fc-index__type ${typeBadgeClass(v.verbType)}`}>
                              {v.verbType}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      {isModalOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fude-fc-modal animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="memorized-list-title"
            className="fude-fc-sheet animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fude-fc-handle" aria-hidden="true" />
            <div className="fude-fc-sheet__head">
              <div>
                <h3 id="memorized-list-title" className="fude-fc-sheet__title">Daftar Hafalan</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup daftar hafalan"
                className="fude-fc-close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="fude-fc-memgrid">
              {deck
                .filter((v, i, self) => {
                  const key = getMemorizedVocabKey(v);
                  return memorized.includes(key) && self.findIndex((item) => getMemorizedVocabKey(item) === key) === i;
                })
                .map((v, i) => (
                  <div
                    key={i}
                    className={`fude-fc-memcard ${fcPattern(getMemorizedVocabKey(v))}`}
                  >
                    <span className="fude-fc-emblem fude-fc-emblem--mini" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => removeFromMemorized(v)}
                      aria-label={`Hapus ${v.kanji} dari daftar hafalan`}
                      className="fude-fc-memcard__remove"
                    >
                      <X size={14} />
                    </button>
                    <div className="relative z-10 mt-2 w-full">
                      <p className="fude-fc-memcard__kanji font-mincho">{v.kanji}</p>
                      <JapaneseReading allowIndexFallback
                        showOriginal={false}
                        kana={v.kana}
                        romaji={v.romaji}
                        translation={v.meaning}
                        kanaClassName="fude-fc-memcard__kana font-mincho"
                        romajiClassName="fude-fc-memcard__romaji"
                        translationClassName="fude-fc-memcard__meaning"
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
    </>
  );
}
