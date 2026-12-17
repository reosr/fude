"use client";

import Image from "next/image";

import { getUnlockedVocab, getVocabSourceLabel, type VocabItem } from "../../lib/vocab";
import { memo, useState, useEffect, useRef, useMemo, useDeferredValue } from "react";
import { getProgress, getN3Progress } from "../../lib/progress";
import { getMemorizedVocabKeys } from "../../lib/memorized";
import { getMemorizedVocabKey } from "../../lib/vocab-identity";
import { Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import SlidingTabs from "../../components/SlidingTabs";
import JapaneseReading from "../../components/JapaneseReading";
import practicalVocabData from "@/data/practical-vocab-index.json";
import { getActiveVocabularyTrack, setActiveVocabularyTrack, type VocabTrack } from "@/lib/vocab-preferences";
import { typeBadgeClass } from "../../components/verbType";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { PROFILE_UPDATED_EVENT } from "@/lib/gamification";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import AudioButton from "@/components/AudioButton";
import "../profil/fude-profile-themes.css";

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

const VOCAB_ROW_HEIGHT = 148;
const VOCAB_OVERSCAN_ROWS = 3;

function getVocabCardImage(kanji: string, kana: string): string {
  const key = `${kanji}-${kana}`;
  let hash = 0;

  for (let index = 0; index < key.length; index += 1) {
    hash = (Math.imul(hash, 31) + key.charCodeAt(index)) >>> 0;
  }

  return bgImages[hash % bgImages.length];
}

// Kartu dibungkus memo: saat scroll hanya baris baru yang dirender,
// kartu yang sudah tampil tidak dihitung ulang.
const VocabCard = memo(function VocabCard({
  v,
  onSelect,
}: {
  v: VocabItem;
  onSelect: (item: VocabItem) => void;
}) {
  // Lebar kolom kiri dibuat tetap agar garis pemisah sejajar di semua card.
  const kanjiColWidth = "w-[38%]";
  const cardImage = getVocabCardImage(v.kanji, v.kana);
  const verbType = v.verbType;

  return (
    <button
      key={`${v.kanji}-${v.kana}`}
      type="button"
      onClick={() => onSelect(v)}
      aria-label={`Lihat detail kosakata ${v.kanji}, ${v.meaning}`}
      style={{ backgroundImage: "linear-gradient(140deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 55%, rgb(var(--fp-card-deep)))" }}
      className="fude-akari-photo-card group relative flex h-[132px] w-full overflow-hidden rounded-[20px] border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] text-left shadow-[0_10px_28px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.55)] hover:shadow-[0_18px_44px_rgba(0,0,0,0.35),0_0_28px_rgb(var(--fp-gold)/0.14)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold)/0.6)] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--fp-bg))]"
    >
      <Image
        src={cardImage}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        unoptimized
        aria-hidden="true"
        className="fude-akari-photo-card__image absolute inset-0 h-full w-full object-cover opacity-25 transition-all duration-500 group-hover:scale-105 group-hover:opacity-40"
      />

      <div className="fude-akari-photo-card__wash fude-akari-photo-card__wash--horizontal absolute inset-0 bg-gradient-to-r from-[rgb(var(--fp-bg)/0.35)] via-[rgb(var(--fp-card)/0.88)] to-[rgb(var(--fp-bg)/0.95)]" />
      <div className="fude-akari-photo-card__edge absolute inset-y-0 left-0 w-[36%] bg-gradient-to-r from-transparent to-[rgb(var(--fp-card)/0.6)]" />

      <div className="relative z-10 flex h-full w-full min-w-0 items-stretch">
        <div className={`fude-akari-photo-card__rail ${kanjiColWidth} relative flex shrink-0 flex-col items-center justify-center gap-2 overflow-hidden border-r border-[rgb(var(--fp-line)/0.10)] px-3 py-3`}>
          <span className="absolute left-3 top-3 h-1 w-6 rounded-full bg-[rgb(var(--fp-gold-bright)/0.85)]" />
          <FitText
            maxSize={36}
            minSize={12}
            className="fude-akari-photo-card__title font-mincho font-bold text-[rgb(var(--fp-text))] transition-colors duration-300 group-hover:text-[rgb(var(--fp-gold-bright))]"
          >
            {v.kanji}
          </FitText>
          {verbType && (
            <span className={`fude-akari-type-badge rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur-md ${vocabTypeBadgeClass(verbType)}`}>
              {verbType}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center justify-end">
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
            kanaClassName="fude-akari-photo-card__copy font-mincho text-[13px] leading-snug text-[rgb(var(--fp-text))]"
            romajiClassName="fude-akari-photo-card__muted mt-0.5 truncate text-[11px] italic leading-snug text-[rgb(var(--fp-gold-bright))]"
            translationClassName="fude-akari-photo-card__copy mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-[rgb(var(--fp-text))]"
          />
        </div>
      </div>
    </button>
  );
});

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
  const [virtualRange, setVirtualRange] = useState({ startRow: 0, endRow: 12, columns: 1 });
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<VocabTrack | "n3" | "practical">("minna");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vocabGridRef = useRef<HTMLDivElement | null>(null);
  const skipNextProfileRefreshRef = useRef(false);
  const [isPlayingVocab, setIsPlayingVocab] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const requestedCategory = new URLSearchParams(window.location.search).get("category");
      const practicalCategory = practicalVocabData.find((category) => category.id === requestedCategory);
      if (practicalCategory) {
        setCategoryFilter(practicalCategory.id);
        setSourceFilter("practical");
      } else {
        setSourceFilter(getActiveVocabularyTrack());
      }
      setTrackReady(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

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

  const vocabPlaybackIdRef = useRef(0);
  const [vocabAudioError, setVocabAudioError] = useState(false);

  const stopVocab = () => {
    vocabPlaybackIdRef.current += 1;
    audioRef.current?.pause();
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsPlayingVocab(false);
  };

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

    const audio = new Audio(src);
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
      const totalRows = Math.ceil(filteredVocab.length / columns);
      const totalGridHeight = Math.max(0, totalRows * VOCAB_ROW_HEIGHT - 16);

      // Keep the last results in view if a filter makes the list much shorter.
      const maxListScroll = gridTop + totalGridHeight - window.innerHeight + 48;
      if (totalRows > 0 && window.scrollY > maxListScroll) {
        window.scrollTo({ top: Math.max(0, maxListScroll), behavior: "auto" });
      }

      const viewportTop = Math.max(0, window.scrollY - gridTop);
      const viewportBottom = Math.max(
        0,
        window.scrollY + window.innerHeight - gridTop
      );
      const firstVisibleRow = Math.floor(viewportTop / VOCAB_ROW_HEIGHT);
      const lastVisibleRow = Math.ceil(viewportBottom / VOCAB_ROW_HEIGHT);

      const startRow = Math.max(0, Math.min(
        totalRows,
        firstVisibleRow - VOCAB_OVERSCAN_ROWS
      ));
      const endRow = Math.max(startRow, Math.min(
        totalRows,
        lastVisibleRow + VOCAB_OVERSCAN_ROWS
      ));

      setVirtualRange((current) => (
        current.startRow === startRow &&
        current.endRow === endRow &&
        current.columns === columns
          ? current
          : { startRow, endRow, columns }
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
  }, [filteredVocab.length]);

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

  const totalRows = Math.ceil(filteredVocab.length / virtualRange.columns);
  const startRow = Math.min(virtualRange.startRow, totalRows);
  const endRow = Math.min(Math.max(startRow, virtualRange.endRow), totalRows);
  const startIndex = startRow * virtualRange.columns;
  const endIndex = Math.min(filteredVocab.length, endRow * virtualRange.columns);
  const visibleVocab = filteredVocab.slice(startIndex, endIndex);
  const topSpacerHeight = startRow > 0
    ? startRow * VOCAB_ROW_HEIGHT - 16
    : 0;
  const remainingRows = Math.max(0, totalRows - endRow);
  const bottomSpacerHeight = remainingRows > 0
    ? remainingRows * VOCAB_ROW_HEIGHT - 16
    : 0;

  if (!isLoaded) return null;

  const selectedPracticalCategory = practicalVocabData.find((category) => category.id === categoryFilter);
  const minnaCount = vocabCounts.minna;
  const n3Count = vocabCounts.n3;
  const irodoriCount = vocabCounts.irodori;
  const selectedIrodoriLabel = irodoriCourseLabel;
  const selectedVerbType = selectedWord?.verbType;

  return (
    <div className="fude-kosakata-page relative max-w-full space-y-6 overflow-x-clip pb-10">
      <header
        className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 right-4 select-none font-serif text-[104px] leading-none text-[rgb(var(--fp-gold)/0.10)]"
        >
          語
        </span>
        <div className="relative">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
            FUDE • ARSIP KOSAKATA
          </p>
          <h2 className="mt-1 text-2xl font-black text-[rgb(var(--fp-text))] md:text-3xl">Daftar Kosakata</h2>
          <p className="mt-2 max-w-2xl text-sm text-[rgb(var(--fp-muted))]">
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
              className="mt-2 text-xs font-semibold text-[rgb(var(--fp-gold-bright))] hover:text-[rgb(var(--fp-gold-pale))]"
            >
              Tampilkan semua kosakata
            </button>
          )}
        </div>
      </header>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search size={18} className="text-[rgb(var(--fp-gold))]" />
        </div>
        
        <input
          type="text"
          placeholder="Cari kanji, kana, romaji, atau arti..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-2xl border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-card)/0.85)] py-3 pl-11 pr-12 text-[rgb(var(--fp-text))] placeholder:text-[rgb(var(--fp-dim))] transition-all focus:border-[rgb(var(--fp-gold)/0.55)] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--fp-gold)/0.25)]"
        />

        {search.length > 0 && (
          <button
            onClick={() => setSearch("")}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))] transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {!categoryFilter && (
        <SlidingTabs
          variant="solid"
          className="w-full max-w-xl"
          options={[
            { key: "minna", label: "Minna no Nihongo", count: minnaCount },
            { key: "n3", label: "N3", count: n3Count },
            { key: "irodori", label: selectedIrodoriLabel, count: irodoriCount },
          ] as const}
          value={sourceFilter}
          onChange={(key) => {
            if (sourceFilter === key) return;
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
        <p className="text-xs text-[rgb(var(--fp-muted))] tabular-nums" aria-live="polite">
          Menampilkan <b className="font-bold text-[rgb(var(--fp-text))]">{filteredVocab.length}</b> dari {sourceFilteredVocab.length} kosakata
        </p>
      )}

      <div
        ref={vocabGridRef}
        data-enter={enter.active ? (enter.phase % 2 ? "a" : "b") : "off"}
        className={`fude-vocab-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity duration-150 ${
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
        {visibleVocab.map((v) => (
          <VocabCard key={`${v.kanji}-${v.kana}`} v={v} onSelect={setSelectedWord} />
        ))}

        {filteredVocab.length === 0 && (
          <div className="col-span-full rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] py-10 text-center text-[rgb(var(--fp-muted))]">
            Tidak ada kosakata yang cocok dengan pencarian &quot;{search}&quot;.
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

      {selectedWord && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedWord(null)}
        >
          <div 
            className="w-full max-w-xl overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] shadow-[0_24px_80px_rgba(0,0,0,0.5)] animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.92)] p-5 backdrop-blur-md">
              <div className="flex items-center gap-2">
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
                onClick={() => setSelectedWord(null)}
                className="rounded-full bg-[rgb(var(--fp-card-raised))] p-1 text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative p-8 pt-10 text-center min-h-[400px] flex flex-col justify-center">
              
              <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                <Image
                  src={getVocabCardImage(selectedWord.kanji, selectedWord.kana)}
                  alt=""
                  fill
                  sizes="100vw"
                  unoptimized
                  aria-hidden="true"
                  className="w-full h-full object-cover opacity-20"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--fp-card))] via-[rgb(var(--fp-card)/0.9)] to-transparent"></div>
              </div>

              <div className="relative z-10 w-full">
                <JapaneseReading allowIndexFallback
                  kana={selectedWord.kana}
                  romaji={selectedWord.romaji}
                  translation={selectedWord.meaning}
                  contentClassName="mb-1 block px-6 text-center"
                  kanaClassName="mt-2 font-mincho text-xl leading-relaxed text-[rgb(var(--fp-gold-bright))]"
                  romajiClassName="mt-1 text-base text-[rgb(var(--fp-muted))]"
                  translationClassName="mt-5 mb-6 block rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-raised)/0.8)] p-5 text-xl font-bold text-[rgb(var(--fp-text))] shadow-inner backdrop-blur-sm"
                >
                  <FitText maxSize={60} minSize={20} className="font-mincho text-[rgb(var(--fp-text))]">
                    {selectedWord.kanji}
                  </FitText>
                </JapaneseReading>

                <KanjiStroke kanji={selectedWord.kanji} />
                <KanaStroke kana={selectedWord.kana} />

                <div className="flex gap-3 justify-center mt-6">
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
                    <p role="status" className="text-center text-[11px] text-[rgb(var(--fp-accent))]">
                      Audio tidak dapat diputar.
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}