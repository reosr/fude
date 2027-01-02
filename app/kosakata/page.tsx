"use client";

import Image from "next/image";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import type { PointerEvent as ReactPointerEvent } from "react";
import { getUnlockedVocab, getVocabSourceLabel, resolveVocabTrack, type VocabItem } from "../../lib/vocab";
import {
  memo,
  useCallback,
  useState,
  useEffect,
  useRef,
  useMemo,
  useDeferredValue,
} from "react";
import { getProgress, getN3Progress } from "../../lib/progress";
import { getMemorizedVocabKeys } from "../../lib/memorized";
import { getMemorizedVocabKey } from "../../lib/vocab-identity";
import { ArrowUp, ArrowUpRight, Check, Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import SlidingTabs from "../../components/SlidingTabs";
import JapaneseReading from "../../components/JapaneseReading";
import practicalVocabData from "@/data/practical-vocab-index.json";
import { getActiveVocabularyTrack, setActiveVocabularyTrack, type VocabTrack } from "@/lib/vocab-preferences";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { PROFILE_UPDATED_EVENT } from "@/lib/gamification";
import { resolveVocabAudioUrl } from "@/lib/vocab-audio";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import AudioButton from "@/components/AudioButton";
import InFeedAd from "@/components/InFeedAd";
import { CountUp } from "@/components/CountUp";
import { assetUrl } from "@/lib/asset-url";
import "../profil/fude-profile-themes.css";
import "./kosakata.css";

// Badge tipe kata kerja versi token tema.
function vocabTypeBadgeClass(type: string): string {
  const t = (type || "").toLowerCase();
  if (t.includes("ichidan")) return "text-[rgb(var(--fp-success))] bg-[rgb(var(--fp-success-card))] border-[rgb(var(--fp-success-border)/0.4)]";
  if (t.includes("godan")) return "text-[rgb(var(--fp-info))] bg-[rgb(var(--fp-info-card))] border-[rgb(var(--fp-info-border)/0.45)]";
  return "text-[rgb(var(--fp-gold-bright))] bg-[rgb(var(--fp-gold)/0.12)] border-[rgb(var(--fp-gold)/0.35)]";
}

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

const VOCAB_CARD_HEIGHT = 132;
const VOCAB_GAP = 16;
const VOCAB_ROW_HEIGHT = VOCAB_CARD_HEIGHT + VOCAB_GAP;
const VOCAB_OVERSCAN_ROWS = 3;
// Selipkan satu baris iklan setiap beberapa baris kartu kosakata.
const INFEED_AD_EVERY_ROWS = 8;
const INFEED_AD_DEFAULT_HEIGHT = 140;

type GridUnit =
  | { kind: "vocab"; row: number; top: number; height: number }
  | { kind: "ad"; slot: number; top: number; height: number };

function buildGridUnits(
  vocabCount: number,
  columns: number,
  adHeights: Record<number, number>
): { units: GridUnit[]; totalHeight: number } {
  const cols = Math.max(1, columns);
  const rows = Math.ceil(vocabCount / cols);
  const units: GridUnit[] = [];
  let top = 0;
  let slot = 0;
  for (let row = 0; row < rows; row += 1) {
    units.push({ kind: "vocab", row, top, height: VOCAB_CARD_HEIGHT });
    top += VOCAB_CARD_HEIGHT + VOCAB_GAP;
    if ((row + 1) % INFEED_AD_EVERY_ROWS === 0 && row + 1 < rows) {
      const measured = adHeights[slot];
      const height =
        typeof measured === "number" ? measured : INFEED_AD_DEFAULT_HEIGHT;
      const currentSlot = slot;
      slot += 1;
      if (height <= 0) continue;
      units.push({ kind: "ad", slot: currentSlot, top, height });
      top += height + VOCAB_GAP;
    }
  }
  return { units, totalHeight: Math.max(0, top - VOCAB_GAP) };
}

const ORBIT_KANJI = ["語", "学", "詞", "文", "読", "書"];

function getVocabCardImage(kanji: string, kana: string): string {
  const key = `${kanji}-${kana}`;
  let hash = 0;

  for (let index = 0; index < key.length; index += 1) {
    hash = (Math.imul(hash, 31) + key.charCodeAt(index)) >>> 0;
  }

  return bgImages[hash % bgImages.length];
}

function HeroOrbit() {
  return (
    <div
      aria-hidden="true"
      className="fude-orbit pointer-events-none relative hidden shrink-0 md:block"
    >
      <span className="fude-orbit__core" />
      <span className="fude-orbit__ring" />
      {ORBIT_KANJI.map((char, index) => (
        <span
          key={char}
          className="fude-orbit__arm"
          style={{ transform: `rotate(${index * 60}deg)` }}
        >
          <span className="fude-orbit__node">
            <span className="fude-orbit__char">{char}</span>
          </span>
        </span>
      ))}
      <span className="fude-orbit__center font-mincho">語</span>
    </div>
  );
}

// Kartu dibungkus memo: saat scroll hanya baris baru yang dirender,
// kartu yang sudah tampil tidak dihitung ulang.
const VocabCard = memo(function VocabCard({
  v,
  index,
  isMemorized,
  onSelect,
}: {
  v: VocabItem;
  index: number;
  isMemorized: boolean;
  onSelect: (item: VocabItem) => void;
}) {
  // Lebar kolom kiri dibuat tetap agar garis pemisah sejajar di semua card.
  const kanjiColWidth = "w-[38%]";
  const cardImage = getVocabCardImage(v.kanji, v.kana);
  const verbType = v.verbType;

  // Spotlight + tilt 3D mengikuti kursor lewat CSS variable, tanpa re-render.
  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    el.style.setProperty("--mx", `${px}px`);
    el.style.setProperty("--my", `${py}px`);
    el.style.setProperty("--rx", `${((py / rect.height) - 0.5) * -9}deg`);
    el.style.setProperty("--ry", `${((px / rect.width) - 0.5) * 11}deg`);
    el.style.setProperty("--lift", "-6px");
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const el = event.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--lift", "0px");
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(v)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`Lihat detail kosakata ${v.kanji}, ${v.meaning}`}
      style={{
        backgroundImage: "linear-gradient(140deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 55%, rgb(var(--fp-card-deep)))",
        animationDelay: `${Math.min(index, 14) * 18}ms`,
      }}
      className={`fude-vocab-card fude-akari-photo-card group relative flex h-[132px] w-full overflow-hidden rounded-[20px] border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] text-left shadow-[0_10px_28px_rgba(0,0,0,0.25)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold)/0.6)] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--fp-bg))] ${isMemorized ? "fude-vocab-card--mem" : ""}`}
    >
      <Image
        src={cardImage}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        unoptimized
        loading={index < 3 ? "eager" : "lazy"}
        fetchPriority={index === 0 ? "high" : undefined}
        aria-hidden="true"
        className="fude-akari-photo-card__image absolute inset-0 h-full w-full object-cover opacity-25 transition-all duration-700 group-hover:scale-110 group-hover:opacity-40"
      />

      <div className="fude-akari-photo-card__wash fude-akari-photo-card__wash--horizontal absolute inset-0 bg-gradient-to-r from-[rgb(var(--fp-bg)/0.35)] via-[rgb(var(--fp-card)/0.88)] to-[rgb(var(--fp-bg)/0.95)]" />
      <div className="fude-akari-photo-card__edge absolute inset-y-0 left-0 w-[36%] bg-gradient-to-r from-transparent to-[rgb(var(--fp-card)/0.6)]" />

      <span aria-hidden="true" className="fude-vocab-card__spot absolute inset-0 z-[15] pointer-events-none" />
      <span aria-hidden="true" className="fude-vocab-card__sheen absolute inset-0 z-[16] pointer-events-none" />

      <div className="relative z-10 flex h-full w-full min-w-0 items-stretch">
        <div className={`fude-akari-photo-card__rail ${kanjiColWidth} relative flex shrink-0 flex-col items-center justify-center gap-2 overflow-hidden border-r border-[rgb(var(--fp-line)/0.10)] px-3 py-3`}>
          <span aria-hidden="true" className="fude-rail-glow pointer-events-none absolute inset-0" />

          {isMemorized ? (
            <span
              title="Sudah hafal"
              className="fude-mem-dot absolute left-3 top-3 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[rgb(var(--fp-success))] text-[rgb(var(--fp-bg))]"
            >
              <Check size={11} strokeWidth={3.2} />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="absolute left-3 top-3 z-10 h-1 w-6 rounded-full bg-[rgb(var(--fp-gold-bright)/0.85)] transition-all duration-500 group-hover:w-8"
            />
          )}

          <span className="relative z-10 block w-full transition-transform duration-500 group-hover:scale-[1.06]">
            <FitText
              maxSize={38}
              minSize={12}
              className="fude-akari-photo-card__title font-mincho font-bold text-[rgb(var(--fp-text))] transition-colors duration-300 group-hover:text-[rgb(var(--fp-gold-bright))]"
            >
              {v.kanji}
            </FitText>
          </span>

          {verbType && (
            <span className={`fude-akari-type-badge relative z-10 rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur-md ${vocabTypeBadgeClass(verbType)}`}>
              {verbType}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span
              aria-hidden="true"
              className="fude-card-arrow inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised)/0.6)] text-[rgb(var(--fp-gold-bright))] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <ArrowUpRight size={11} />
            </span>
            <span
              title={getVocabSourceLabel(v)}
              className="fude-akari-photo-card__label inline-flex max-w-full items-center truncate rounded-full border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card-raised)/0.85)] px-2 py-1 text-[9px] font-bold leading-none text-[rgb(var(--fp-gold-pale))] shadow-sm backdrop-blur-md"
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
            kanaClassName="fude-akari-photo-card__copy font-mincho text-[14px] leading-snug text-[rgb(var(--fp-text))]"
            romajiClassName="fude-akari-photo-card__muted mt-0.5 truncate text-[11px] italic leading-snug text-[rgb(var(--fp-gold-bright))]"
            translationClassName="fude-akari-photo-card__copy mt-1 line-clamp-2 text-[14px] font-semibold leading-snug text-[rgb(var(--fp-text))]"
          />
        </div>
      </div>
    </button>
  );
});

function KosakataSkeleton() {
  return (
    <div className="space-y-6 pb-10" role="status" aria-live="polite">
      <span className="sr-only">Memuat kosakata…</span>
      <div aria-hidden="true" className="fude-skeleton h-[230px] rounded-[28px]" />
      <div aria-hidden="true" className="fude-skeleton h-[52px] rounded-2xl" />
      <div aria-hidden="true" className="flex flex-wrap gap-2">
        <div className="fude-skeleton h-10 w-44 rounded-full" />
        <div className="fude-skeleton h-10 w-24 rounded-full" />
        <div className="fude-skeleton h-10 w-32 rounded-full" />
      </div>
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="fude-skeleton h-[132px] rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}

export default function Kosakata() {
  const { speed } = useAudioSpeed();
  const { isAdmin, isLoading: isAdminLoading } = useAdminAccess();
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
  useBodyScrollLock(Boolean(selectedWord));
  const [memorized, setMemorized] = useState<string[]>([]);
  const [memFilter, setMemFilter] = useState<"all" | "belum" | "sudah">("all");
  const [virtualRange, setVirtualRange] = useState({ startUnit: 0, endUnit: 12, columns: 1 });
  const [adHeights, setAdHeights] = useState<Record<number, number>>({});
  const handleAdHeight = useCallback((slot: number, height: number) => {
    setAdHeights((current) => {
      const previous = current[slot];
      if (previous !== undefined && Math.abs(previous - height) < 1) {
        return current;
      }
      return { ...current, [slot]: height };
    });
  }, []);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<VocabTrack | "n3" | "practical">("minna");
  const [showToTop, setShowToTop] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vocabGridRef = useRef<HTMLDivElement | null>(null);
  const skipNextProfileRefreshRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [isPlayingVocab, setIsPlayingVocab] = useState(false);

  const initialTrackInitializedRef = useRef(false);

  useEffect(() => {
    // Tunggu status admin diketahui supaya jalur N3 milik admin tidak
    // diturunkan ke Minna saat halaman pertama kali dimuat.
    if (isAdminLoading || initialTrackInitializedRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      if (initialTrackInitializedRef.current) return;
      initialTrackInitializedRef.current = true;
      const requestedCategory = new URLSearchParams(window.location.search).get("category");
      const practicalCategory = practicalVocabData.find((category) => category.id === requestedCategory);
      if (practicalCategory) {
        setCategoryFilter(practicalCategory.id);
        setSourceFilter("practical");
      } else {
        setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack(), isAdmin));
      }
      setTrackReady(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isAdmin, isAdminLoading]);

  // Tombol "/" memfokuskan kolom pencarian dari mana saja.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Scroll progress bar + tombol kembali ke atas.
  useEffect(() => {
    if (!isLoaded) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      const nextShow = window.scrollY > 520;
      setShowToTop((prev) => (prev === nextShow ? prev : nextShow));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [isLoaded]);

  useEffect(() => {
    if (!trackReady) return;
    let active = true;
    const loadData = async () => {
      const progress = getProgress();
      setCurrentBab(isAdmin ? 50 : progress);
      setCurrentN3Bab(getN3Progress());
      // Keep the existing page mounted while the selected vocabulary track reloads.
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
      // A track selection already triggers the loader through sourceFilter.
      // Its own profile event must not start a second, redundant load.
      if (skipNextProfileRefreshRef.current) {
        skipNextProfileRefreshRef.current = false;
        return;
      }

      const requestedCategory = new URLSearchParams(
        window.location.search
      ).get("category");

      if (!requestedCategory) {
        setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack(), isAdmin));
      }
      setReloadKey((value) => value + 1);
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, refreshVocabularyTrack);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshVocabularyTrack);
    };
  }, [isAdmin]);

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

  const vocabPlaybackIdRef = useRef(0);
  const [vocabAudioError, setVocabAudioError] = useState(false);

  const stopVocab = useCallback(() => {
    vocabPlaybackIdRef.current += 1;
    audioRef.current?.pause();
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsPlayingVocab(false);
  }, []);

  const closeWord = () => {
    stopVocab();
    setSelectedWord(null);
  };

  // Esc menutup modal detail.
  useEffect(() => {
    if (!selectedWord) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopVocab();
        setSelectedWord(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedWord, stopVocab]);

  // Item Irodori tanpa audioUrl dicari dari indeks rekaman kosakata Irodori
  // berdasarkan bacaan kanji+kana yang unik, bukan menebak file /audio/vocab.
  const resolveIrodoriAudioUrl = async (kanji: string, kana: string): Promise<string | undefined> => {
    try {
      const mod = await import("@/data/irodori-vocab-audio-index.json");
      const index = mod.default as Record<string, Record<string, string>>;
      const exactKey = JSON.stringify([kanji, kana]);
      const exactUrls = [...new Set(
        Object.values(index).map((entries) => entries[exactKey]).filter(Boolean),
      )];
      if (exactUrls.length === 1) return exactUrls[0];
      const kanaUrls = [...new Set(
        Object.values(index).flatMap((entries) =>
          Object.entries(entries)
            .filter(([key]) => {
              try {
                const [, entryKana] = JSON.parse(key) as [string, string];
                return entryKana === kana;
              } catch {
                return false;
              }
            })
            .map(([, url]) => url),
        ),
      )];
      return kanaUrls.length === 1 ? kanaUrls[0] : undefined;
    } catch {
      return undefined;
    }
  };

  const playVocab = async (kana: string, audioUrl?: string, kanji?: string) => {
    // Klik lagi saat sedang memutar = berhenti.
    if (isPlayingVocab) {
      stopVocab();
      return;
    }

    stopVocab();
    const playbackId = vocabPlaybackIdRef.current + 1;
    vocabPlaybackIdRef.current = playbackId;
    setVocabAudioError(false);
    const isCurrent = () => vocabPlaybackIdRef.current === playbackId;

    let src = audioUrl;
    if (!src && sourceFilter === "irodori" && kanji) {
      src = await resolveIrodoriAudioUrl(kanji, kana);
      if (!isCurrent()) return;
    }
    if (!src && sourceFilter !== "irodori") {
      src = await resolveVocabAudioUrl({ kanji, kana });
      if (!isCurrent()) return;
    }
    if (!src) src = `/audio/vocab/${encodeURIComponent(kana)}.mp3`;

    const finishPlayback = () => {
      if (!isCurrent()) return;
      audioRef.current = null;
      setIsPlayingVocab(false);
    };

    let usedSpeechFallback = false;
    const speakFallback = () => {
      if (usedSpeechFallback || !isCurrent()) return;
      usedSpeechFallback = true;
      if (!kana || typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVocabAudioError(true);
        finishPlayback();
        return;
      }

      // Jangan cancel() tepat sebelum speak(): di Chrome utterance bisa hilang
      // tanpa error/end. stopVocab() di awal klik sudah membatalkan yang lama.
      let spoken = false;
      const doSpeak = () => {
        if (spoken || !isCurrent()) return;
        spoken = true;
        const voices = window.speechSynthesis.getVoices();
        const utterance = new SpeechSynthesisUtterance(kana);
        utterance.lang = "ja-JP";
        const japaneseVoice = voices.find((voice) => voice.lang?.toLowerCase().startsWith("ja"));
        if (japaneseVoice) utterance.voice = japaneseVoice;
        utterance.rate = speed;
        utterance.onstart = () => { if (isCurrent()) setIsPlayingVocab(true); };
        utterance.onend = finishPlayback;
        utterance.onerror = (event) => {
          if (event.error !== "canceled" && event.error !== "interrupted") {
            setVocabAudioError(true);
          }
          finishPlayback();
        };
        window.speechSynthesis.speak(utterance);
      };

      if (window.speechSynthesis.getVoices().length === 0 && "onvoiceschanged" in window.speechSynthesis) {
        window.speechSynthesis.addEventListener("voiceschanged", doSpeak, { once: true });
        window.setTimeout(doSpeak, 600);
      } else {
        doSpeak();
      }
    };

    const audio = new Audio(assetUrl(src));
    audio.playbackRate = speed;
    audio.preservesPitch = true;
    audioRef.current = audio;
    audio.addEventListener("playing", () => { if (isCurrent()) setIsPlayingVocab(true); });
    audio.addEventListener("ended", finishPlayback, { once: true });
    audio.addEventListener("error", speakFallback, { once: true });
    audio.play().catch(() => {
      // Penolakan play() (mis. NotAllowedError) tidak selalu mengisi audio.error;
      // tetap jatuh ke TTS supaya tidak diam tanpa pesan.
      speakFallback();
    });
  };

  // API sudah mengembalikan item untuk sumber yang dipilih.
  const sourceFilteredVocab = allVocab;
  const memorizedKeySet = useMemo(() => new Set(memorized), [memorized]);

  // Dihitung sekali per daftar kosakata: kunci hafalan (normalisasi NFKC) dan teks
  // pencarian huruf kecil. Sebelumnya ini dihitung ulang untuk setiap kartu
  // di setiap ketukan keyboard / klik filter.
  const indexedVocab = useMemo(
    () => sourceFilteredVocab.map((item) => ({
      item,
      memKey: getMemorizedVocabKey(item),
      haystack: `${item.romaji}\n${item.meaning}`.toLocaleLowerCase(),
    })),
    [sourceFilteredVocab]
  );

  const memorizedCount = useMemo(
    () => indexedVocab.reduce(
      (count, entry) => count + (memorizedKeySet.has(entry.memKey) ? 1 : 0),
      0
    ),
    [indexedVocab, memorizedKeySet]
  );
  const notMemorizedCount = sourceFilteredVocab.length - memorizedCount;

  // Input dan tombol filter langsung merespons; daftar kartu menyusul
  // di prioritas rendah sehingga mengetik tidak tersendat.
  const deferredSearch = useDeferredValue(search);
  const deferredMemFilter = useDeferredValue(memFilter);
  const isFilterPending = deferredSearch !== search || deferredMemFilter !== memFilter;

  const searchTerm = deferredSearch.trim();
  const normalizedSearch = searchTerm.toLocaleLowerCase();
  const filteredVocab = useMemo(() => {
    if (deferredMemFilter === "all" && !searchTerm) return sourceFilteredVocab;

    const result: VocabItem[] = [];
    for (const { item, memKey, haystack } of indexedVocab) {
      if (deferredMemFilter !== "all") {
        const isMemorized = memorizedKeySet.has(memKey);
        if ((deferredMemFilter === "sudah") !== isMemorized) continue;
      }
      if (
        searchTerm &&
        !item.kanji.includes(searchTerm) &&
        !item.kana.includes(searchTerm) &&
        !haystack.includes(normalizedSearch)
      ) continue;
      result.push(item);
    }
    return result;
  }, [sourceFilteredVocab, indexedVocab, memorizedKeySet, deferredMemFilter, searchTerm, normalizedSearch]);

  useEffect(() => {
    const grid = vocabGridRef.current;
    if (!grid) return;

    let animationFrame = 0;
    // Pengukuran layout (getComputedStyle / getBoundingClientRect) memaksa browser
    // menghitung ulang layout, jadi hanya dilakukan saat resize atau jumlah item
    // berubah, bukan di setiap frame scroll.
    let columns = 1;
    let gridTop = 0;

    const measure = () => {
      columns = Math.max(
        1,
        window.getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length
      );
      gridTop = grid.getBoundingClientRect().top + window.scrollY;
    };

    const computeRange = () => {
      const { units } = buildGridUnits(
        filteredVocab.length,
        columns,
        adHeights
      );

      const viewportTop = Math.max(0, window.scrollY - gridTop);
      const viewportBottom = Math.max(
        0,
        window.scrollY + window.innerHeight - gridTop
      );

      let firstVisible = units.length;
      for (let index = 0; index < units.length; index += 1) {
        const unit = units[index];
        if (unit.top + unit.height >= viewportTop) {
          firstVisible = index;
          break;
        }
      }
      let lastVisible = firstVisible;
      for (let index = firstVisible; index < units.length; index += 1) {
        const unit = units[index];
        if (unit.top > viewportBottom) break;
        lastVisible = index + 1;
      }

      const startUnit = Math.max(0, firstVisible - VOCAB_OVERSCAN_ROWS);
      const endUnit = Math.min(units.length, lastVisible + VOCAB_OVERSCAN_ROWS);

      setVirtualRange((current) => (
        current.startUnit === startUnit &&
        current.endUnit === endUnit &&
        current.columns === columns
          ? current
          : { startUnit, endUnit, columns }
      ));
    };

    const schedule = (remeasure: boolean) => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        if (remeasure) measure();
        computeRange();
      });
    };

    const onScroll = () => schedule(false);
    const onResize = () => schedule(true);

    measure();
    computeRange();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(onResize)
      : null;
    resizeObserver?.observe(grid);

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
    };
  }, [filteredVocab.length, adHeights]);

  // Animasi kartu masuk saat sumber / filter hafalan / isi daftar berganti.
  // Hanya berlaku ~0,5 detik, jadi kartu yang muncul karena scroll tidak ikut beranimasi.
  const enterSignature = `${sourceFilter}|${deferredMemFilter}|${allVocab.length}`;
  const [seenSignature, setSeenSignature] = useState(enterSignature);
  const [enter, setEnter] = useState({ phase: 0, active: false });
  if (seenSignature !== enterSignature) {
    setSeenSignature(enterSignature);
    setEnter((current) => ({ phase: current.phase + 1, active: true }));
  }
  useEffect(() => {
    if (!enter.active) return;
    const timer = window.setTimeout(
      () => setEnter((current) => ({ ...current, active: false })),
      560
    );
    return () => window.clearTimeout(timer);
  }, [enter]);

  const { units: gridUnits } = useMemo(
    () => buildGridUnits(filteredVocab.length, virtualRange.columns, adHeights),
    [filteredVocab.length, virtualRange.columns, adHeights]
  );
  const totalUnits = gridUnits.length;
  const startUnit = Math.min(virtualRange.startUnit, totalUnits);
  const endUnit = Math.min(
    Math.max(startUnit, virtualRange.endUnit),
    totalUnits
  );
  const visibleUnits = gridUnits.slice(startUnit, endUnit);
  const topSpacerHeight = startUnit > 0 && startUnit < totalUnits
    ? gridUnits[startUnit].top - VOCAB_GAP
    : 0;
  const bottomSpacerHeight = endUnit < totalUnits && endUnit > 0
    ? gridUnits[totalUnits - 1].top +
      gridUnits[totalUnits - 1].height -
      gridUnits[endUnit].top
    : 0;

  if (!isLoaded) return <KosakataSkeleton />;

  const selectedPracticalCategory = practicalVocabData.find((category) => category.id === categoryFilter);
  const minnaCount = vocabCounts.minna;
  const n3Count = vocabCounts.n3;
  const irodoriCount = vocabCounts.irodori;
  const selectedIrodoriLabel = irodoriCourseLabel;
  const selectedVerbType = selectedWord?.verbType;
  const memorizedPct = sourceFilteredVocab.length > 0
    ? Math.round((memorizedCount / sourceFilteredVocab.length) * 100)
    : 0;
  // Tab N3 hanya muncul setelah seluruh materi Minna selesai (atau untuk admin).
  // Sebelum terbuka, n3Count dari server = 0.
  const canUseN3 = isAdmin || n3Count > 0;
  const trackTabs: { key: "minna" | "n3" | "irodori"; label: string; count: number }[] = [
    { key: "minna", label: "Minna no Nihongo", count: minnaCount },
    ...(canUseN3 ? [{ key: "n3" as const, label: "N3", count: n3Count }] : []),
    { key: "irodori", label: selectedIrodoriLabel, count: irodoriCount },
  ];

  return (
    <div className="fude-kosakata-page relative isolate max-w-full space-y-6 overflow-x-clip pb-10">

      <div className="fude-scroll-progress" aria-hidden="true">
        <div ref={progressBarRef} className="fude-scroll-progress__bar" />
      </div>

      <header
        className="fude-hero relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
        <span aria-hidden="true" className="fude-aurora fude-aurora--a" />
        <span aria-hidden="true" className="fude-aurora fude-aurora--b" />

        <div className="relative z-10 flex items-center justify-between gap-8">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
              <span aria-hidden="true" className="fude-hero-dot inline-block h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
              FUDE • ARSIP KOSAKATA
            </p>
            <h2 className="fude-hero-title mt-2 text-2xl font-black leading-tight md:text-4xl">
              Daftar Kosakata
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
              {selectedPracticalCategory
                ? `${sourceFilteredVocab.length} kosakata dari Ungkapan Praktis · ${selectedPracticalCategory.label}.`
                : sourceFilter === "minna"
                  ? `${sourceFilteredVocab.length} kosakata dari Minna no Nihongo (sampai Bab ${currentBab}).`
                  : sourceFilter === "n3"
                    ? `${sourceFilteredVocab.length} kosakata N3 (${isAdmin ? "semua bab" : `sampai Bab ${currentN3Bab}`}).`
                    : `${sourceFilteredVocab.length} kosakata dari ${selectedIrodoriLabel}.`}
            </p>

            <div className="fude-stat-grid mt-5">
              <span className="fude-stat-tile">
                <span className="fude-stat-tile__label">Total</span>
                <b className="fude-stat-tile__value">
                  <CountUp value={sourceFilteredVocab.length} duration={650} />
                </b>
              </span>
              <span className="fude-stat-tile fude-stat-tile--ok">
                <span className="fude-stat-tile__label">Sudah hafal</span>
                <b className="fude-stat-tile__value">
                  <CountUp value={memorizedCount} duration={650} />
                </b>
              </span>
              <span className="fude-stat-tile fude-stat-tile--warn">
                <span className="fude-stat-tile__label">Belum</span>
                <b className="fude-stat-tile__value">
                  <CountUp value={notMemorizedCount} duration={650} />
                </b>
              </span>
            </div>

            <div className="mt-4 max-w-[27rem]">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-muted))]">
                <span>Progres hafalan</span>
                <span className="tabular-nums text-[rgb(var(--fp-gold-bright))]">{memorizedPct}%</span>
              </div>
              <div className="fude-progress mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--fp-line)/0.14)]">
                <div className="fude-progress__fill h-full rounded-full" style={{ width: `${memorizedPct}%` }}>
                  <span className="fude-progress__flow" aria-hidden="true" />
                </div>
              </div>
            </div>

            {categoryFilter && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter(null);
                  setSourceFilter(resolveVocabTrack(getActiveVocabularyTrack(), isAdmin));
                  window.history.replaceState(null, "", "/kosakata");
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-gold)/0.12)] px-3 py-1.5 text-xs font-semibold text-[rgb(var(--fp-gold-bright))] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[rgb(var(--fp-gold)/0.2)] hover:text-[rgb(var(--fp-gold-pale))]"
              >
                Tampilkan semua kosakata
                <ArrowUpRight size={12} />
              </button>
            )}
          </div>

          <HeroOrbit />
        </div>
      </header>

      <div className="fude-search group relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-4">
          <Search size={18} className="fude-search__icon text-[rgb(var(--fp-gold))]" />
        </div>

        <input
          ref={searchInputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Cari kanji, kana, romaji, atau arti..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-2xl border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-card)/0.85)] py-3.5 pl-11 pr-24 text-[rgb(var(--fp-text))] placeholder:text-[rgb(var(--fp-dim))] focus:outline-none"
        />

        <div className="absolute inset-y-0 right-3 z-10 flex items-center gap-2">
          {search.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                searchInputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))] transition-all duration-300 hover:rotate-90 hover:text-[rgb(var(--fp-text))]"
            >
              <X size={15} />
            </button>
          ) : (
            <kbd aria-hidden="true" className="fude-kbd hidden sm:inline-flex">/</kbd>
          )}
        </div>
      </div>

      <div className="relative z-20 space-y-3 md:sticky md:top-3 md:rounded-2xl md:border md:border-[rgb(var(--fp-line)/0.12)] md:bg-[rgb(var(--fp-bg)/0.72)] md:p-3 md:shadow-[0_18px_50px_rgba(0,0,0,0.35)] md:backdrop-blur-xl">
        {!categoryFilter && (
          <SlidingTabs
            variant="solid"
            className="w-full max-w-xl"
            options={trackTabs}
            value={sourceFilter}
            onChange={(key) => {
              if (sourceFilter === key) return;
              if (key === "n3" && !canUseN3) return;
              setSourceFilter(key);
              setMemFilter("all");
              // saveFudeProfile dispatches this event synchronously.
              skipNextProfileRefreshRef.current = true;
              try {
                setActiveVocabularyTrack(key);
              } finally {
                skipNextProfileRefreshRef.current = false;
              }
            }}
          />
        )}

        {/* FILTER HAFALAN */}
        <SlidingTabs
          variant="tonal"
          options={[
            { key: "all", label: "Semua", count: sourceFilteredVocab.length },
            { key: "belum", label: "Belum hafal", count: notMemorizedCount },
            { key: "sudah", label: "Sudah hafal", count: memorizedCount },
          ] as const}
          value={memFilter}
          onChange={setMemFilter}
        />

        {(searchTerm || deferredMemFilter !== "all") && (
          <p className="flex items-center gap-2 px-1 text-xs tabular-nums text-[rgb(var(--fp-muted))]" aria-live="polite">
            <span
              aria-hidden="true"
              className={`inline-block h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                isFilterPending ? "animate-pulse bg-[rgb(var(--fp-accent))]" : "bg-[rgb(var(--fp-gold-bright))]"
              }`}
            />
            Menampilkan <b className="font-bold text-[rgb(var(--fp-text))]">{filteredVocab.length}</b> dari {sourceFilteredVocab.length} kosakata
          </p>
        )}
      </div>

      <div
        ref={vocabGridRef}
        data-enter={enter.active ? (enter.phase % 2 ? "a" : "b") : "off"}
        className={`fude-vocab-grid grid grid-cols-1 gap-4 transition-opacity duration-150 md:grid-cols-2 lg:grid-cols-3 ${
          isFilterPending ? "opacity-60" : "opacity-100"
        }`}
      >
        {topSpacerHeight > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none"
            style={{ height: `${topSpacerHeight}px`, gridColumn: "1 / -1" }}
          />
        )}
        {visibleUnits.map((unit) => {
          if (unit.kind === "ad") {
            return (
              <InFeedAd
                key={`infeed-ad-${unit.slot}`}
                slot={unit.slot}
                onHeight={handleAdHeight}
              />
            );
          }
          const rowStart = unit.row * virtualRange.columns;
          const rowItems = filteredVocab.slice(
            rowStart,
            rowStart + virtualRange.columns
          );
          return rowItems.map((v, offset) => (
            <VocabCard
              key={`${v.kanji}-${v.kana}`}
              v={v}
              index={rowStart + offset}
              isMemorized={memorizedKeySet.has(getMemorizedVocabKey(v))}
              onSelect={setSelectedWord}
            />
          ));
        })}

        {filteredVocab.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-3 rounded-3xl border border-dashed border-[rgb(var(--fp-gold-dark)/0.5)] bg-[rgb(var(--fp-card)/0.7)] px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-bright))]">
              <Search size={20} />
            </span>
            <p className="text-sm text-[rgb(var(--fp-muted))]">
              Tidak ada kosakata yang cocok dengan pencarian{" "}
              <span className="font-semibold text-[rgb(var(--fp-text))]">&quot;{search}&quot;</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setMemFilter("all");
              }}
              className="rounded-full border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.12)] px-4 py-1.5 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[rgb(var(--fp-gold)/0.2)]"
            >
              Reset pencarian &amp; filter
            </button>
          </div>
        )}
        {bottomSpacerHeight > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none"
            style={{ height: `${bottomSpacerHeight}px`, gridColumn: "1 / -1" }}
          />
        )}
      </div>

      <button
        type="button"
        data-show={showToTop}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Kembali ke atas"
        tabIndex={showToTop ? 0 : -1}
        className="fude-to-top"
      >
        <ArrowUp size={18} />
      </button>

      {selectedWord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail kosakata ${selectedWord.kanji}`}
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
          onClick={closeWord}
        >
          <div aria-hidden="true" className="fude-word-modal__scrim absolute inset-0 bg-black/55 backdrop-blur-md" />

          <div
            className="fude-word-modal__panel relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] shadow-[0_24px_90px_rgba(0,0,0,0.55)] sm:rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgb(var(--fp-gold-bright)/0.7)] to-transparent" />

            <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.92)] px-5 py-4 backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.12)] px-2.5 py-1 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
                  {getVocabSourceLabel(selectedWord)}
                </span>
                {selectedVerbType && (
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${vocabTypeBadgeClass(selectedVerbType)}`}>
                    {selectedVerbType}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeWord}
                aria-label="Tutup detail"
                className="rounded-full border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] p-2 text-[rgb(var(--fp-muted))] transition-all duration-300 hover:rotate-90 hover:border-[rgb(var(--fp-gold)/0.5)] hover:text-[rgb(var(--fp-text))]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-y-auto">
              <div className="relative flex min-h-[380px] flex-col justify-center px-6 py-9 text-center sm:px-8">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <Image
                    src={getVocabCardImage(selectedWord.kanji, selectedWord.kana)}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 576px"
                    unoptimized
                    aria-hidden="true"
                    className="object-cover opacity-25"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--fp-card))] via-[rgb(var(--fp-card)/0.88)] to-[rgb(var(--fp-card)/0.35)]" />
                  <span className="fude-word-glow" />
                </div>

                <div className="relative z-10 w-full">
                  <JapaneseReading
                    allowIndexFallback
                    kana={selectedWord.kana}
                    romaji={selectedWord.romaji}
                    translation={selectedWord.meaning}
                    contentClassName="mb-1 block px-6 text-center"
                    kanaClassName="mt-2 font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-bright))]"
                    romajiClassName="mt-1 text-base text-[rgb(var(--fp-muted))]"
                    translationClassName="mt-5 mb-6 block rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-raised)/0.8)] p-5 text-xl font-bold text-[rgb(var(--fp-text))] shadow-inner backdrop-blur-sm"
                  >
                    <span className="block">
                      <FitText maxSize={64} minSize={22} className="font-mincho text-[rgb(var(--fp-text))]">
                        {selectedWord.kanji}
                      </FitText>
                    </span>
                  </JapaneseReading>

                  <KanjiStroke kanji={selectedWord.kanji} />
                  <KanaStroke kana={selectedWord.kana} />

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <AudioButton
                      variant="pill"
                      tone="red"
                      playing={isPlayingVocab}
                      label="Dengar Suara"
                      ariaLabel={`Dengarkan ${selectedWord.kana}`}
                      onClick={() => playVocab(
                        selectedWord.kana,
                        sourceFilter === "irodori"
                          ? selectedWord.audioUrl
                          : selectedWord.minnaAudioUrl,
                        selectedWord.kanji,
                      )}
                    />
                    {vocabAudioError && (
                      <p role="status" className="text-[11px] text-[rgb(var(--fp-accent))]">
                        Audio tidak dapat diputar.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-20 flex shrink-0 items-center justify-between border-t border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.92)] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--fp-dim))]">
              <span>FUDE • Kosakata</span>
              <span className="hidden sm:inline">Esc untuk menutup</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}