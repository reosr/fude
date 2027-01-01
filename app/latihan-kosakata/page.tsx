"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import Link from "next/link";
import BackButton from "@/components/BackButton";
import { getProgress, getN3Progress, isN3Unlocked } from "@/lib/progress";
import minnaVocabAudioIndexData from "@/data/minna-vocab-audio-index.json";
import { awardXpOnce, VOCAB_QUIZ_XP, XP_REWARDS_KEY, XP_UPDATED_EVENT } from "@/lib/gamification";
import { applyServerEconomy, isServerEconomyActive } from "@/lib/server-economy";
import { assetUrl } from "@/lib/asset-url";
import {
  ArrowRight,
  BookOpen,
  Check,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import "../profil/fude-profile-themes.css";
import "./latihan-kosakata.css";

type Question = {
  key: string;
  vocab: { kanji: string; kana: string; romaji?: string };
  choices: string[];
  answer: string;
};

type VocabListItem = { kanji: string; kana: string };

type VocabRound = { vocab: VocabListItem[]; questions: Question[] };

type AnswerFeedback = { correct: boolean; meaning: string; correctIndex: number };

const AUDIO_INDEX = minnaVocabAudioIndexData as Record<string, string>;

const normAudioPart = (value: string) =>
  (value || "").normalize("NFKC").replace(/[\s\u3000]/g, "").replace(/[～〜]/g, "~");

// Indeks cadangan dengan kunci yang dinormalkan (spasi dan tanda ～ / 〜).
const NORMALIZED_AUDIO_INDEX: Record<string, string> = {};
for (const [key, url] of Object.entries(AUDIO_INDEX)) {
  try {
    const [kanji, kana] = JSON.parse(key) as [string, string];
    NORMALIZED_AUDIO_INDEX[JSON.stringify([normAudioPart(kanji), normAudioPart(kana)])] = url;
  } catch {
    // Lewati kunci yang tidak valid.
  }
}

// Urutan sumber suara: indeks persis, indeks ternormalisasi, file per kana,
// lalu TTS server untuk kata yang belum punya rekaman.
function getAudioCandidates(v: { kanji: string; kana: string }): string[] {
  const urls: string[] = [];
  const exact = AUDIO_INDEX[JSON.stringify([v.kanji, v.kana])];
  if (exact) urls.push(exact);
  const normalized =
    NORMALIZED_AUDIO_INDEX[JSON.stringify([normAudioPart(v.kanji), normAudioPart(v.kana)])];
  if (normalized) urls.push(normalized);
  if (v.kana) urls.push(`/audio/vocab/${encodeURIComponent(v.kana)}.mp3`);
  const ttsText = (v.kana || v.kanji || "")
    .replace(/[～〜]/g, "")
    .replace(/\//g, "、")
    .trim();
  if (ttsText) {
    urls.push(`/api/tts?${new URLSearchParams({ lang: "ja", text: ttsText }).toString()}`);
  }
  return [...new Set(urls.map((url) => assetUrl(url)))];
}

function getMasteredVocabKeys(): Set<string> {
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

// Soal dan pilihan jawaban dibuat di server.
async function fetchVocabRound(mode: VocabMode): Promise<VocabRound> {
  const response = await fetch("/api/quiz/vocab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "start",
      mode,
      progress: getProgress(),
      n3Progress: isN3Unlocked() ? getN3Progress() : 0,
    }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = (await response.json()) as {
    vocab?: VocabListItem[];
    questions?: Question[];
  };
  return {
    vocab: Array.isArray(data.vocab) ? data.vocab : [],
    questions: Array.isArray(data.questions) ? data.questions : [],
  };
}

// Cache soal per mode di level modul supaya pindah mode / kembali ke halaman
// tidak perlu menunggu request server lagi.
const ROUND_CACHE_TTL_MS = 5 * 60 * 1000;
const roundCache = new Map<VocabMode, { round: VocabRound; at: number }>();
const roundInflight = new Map<VocabMode, Promise<VocabRound | null>>();

function loadRound(mode: VocabMode): Promise<VocabRound | null> {
  const cached = roundCache.get(mode);
  if (cached && Date.now() - cached.at <= ROUND_CACHE_TTL_MS) {
    return Promise.resolve(cached.round);
  }
  const pending = roundInflight.get(mode);
  if (pending) return pending;

  const next = fetchVocabRound(mode)
    .then((round) => {
      roundCache.set(mode, { round, at: Date.now() });
      return round;
    })
    .catch((error) => {
      console.error("Gagal memuat kosakata:", error);
      return null;
    })
    .finally(() => {
      if (roundInflight.get(mode) === next) roundInflight.delete(mode);
    });
  roundInflight.set(mode, next);
  return next;
}

function takeCachedRound(mode: VocabMode): VocabRound | null {
  const cached = roundCache.get(mode);
  if (!cached) return null;
  roundCache.delete(mode);
  if (Date.now() - cached.at > ROUND_CACHE_TTL_MS) return null;
  return cached.round;
}

type VocabMode = "normal" | "sulit";
const VOCAB_MODE_KEY = "fude-latihan-kosakata-mode";
const VOCAB_MODE_OPTIONS: readonly { key: VocabMode; label: string }[] = [
  { key: "normal", label: "Normal" },
  { key: "sulit", label: "Sulit" },
];

const CONFETTI_COLORS = [
  "rgb(var(--fp-gold-bright))",
  "rgb(var(--fp-accent))",
  "rgb(var(--fp-success))",
  "#ffffff",
  "rgb(var(--fp-gold))",
];

// Ledakan kertas kecil saat jawaban benar / sesi selesai.
function Confetti({ seed = 1, count = 22 }: { seed?: number; count?: number }) {
  return (
    <span className="lvk-burst" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (seed % 7) * 0.35;
        const dist = 90 + ((i * 47 + seed * 17) % 85);
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist - 24;
        return (
          <span
            key={i}
            className="lvk-confetti"
            style={
              {
                "--tx": `${tx.toFixed(0)}px`,
                "--ty": `${ty.toFixed(0)}px`,
                "--rot": `${((i * 53 + seed * 29) % 360) - 180}deg`,
                "--w": `${6 + (i % 3) * 2}px`,
                "--h": `${9 + (i % 4) * 3}px`,
                "--c": CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                "--dur": `${(0.9 + (i % 4) * 0.12).toFixed(2)}s`,
                "--delay": `${(i % 3) * 0.03}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

function StatChip({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  color: string;
}) {
  return (
    <div className="lvk-chip rounded-2xl border border-[rgb(var(--fp-gold)/0.22)] bg-[rgb(var(--fp-card-raised)/0.72)] px-3 py-2.5 backdrop-blur-xl">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-muted))]">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-xl font-black tabular-nums" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

export default function LatihanKosakataPage() {
  const [vocab, setVocab] = useState<VocabListItem[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<
    { vocab: { kanji: string; kana: string; meaning: string }; picked: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [burst, setBurst] = useState(0);
  const resultPctRef = useRef<HTMLSpanElement | null>(null);
  const resultRingRef = useRef<SVGCircleElement | null>(null);
  const [masteredKeys, setMasteredKeys] = useState<Set<string>>(() => getMasteredVocabKeys());
  const [mode, setMode] = useState<VocabMode>("normal");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playId = useRef(0);
  const burstTimer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      // Baca mode tersimpan sebelum mengambil soal (localStorage tidak ada di server).
      let savedMode: VocabMode = "normal";
      try {
        if (window.localStorage.getItem(VOCAB_MODE_KEY) === "sulit") savedMode = "sulit";
      } catch {
        // Penyimpanan tidak tersedia: pakai mode bawaan.
      }
      const otherMode: VocabMode = savedMode === "normal" ? "sulit" : "normal";
      // Prefetch mode satunya di latar belakang supaya pindah mode instan.
      void loadRound(otherMode);
      const cached = takeCachedRound(savedMode);
      if (cached) {
        setMode(savedMode);
        setVocab(cached.vocab);
        setQuestions(cached.questions);
        setLoading(false);
        // Siapkan soal baru untuk mode ini di latar belakang.
        void loadRound(savedMode);
        return;
      }
      const round = await loadRound(savedMode);
      if (!active) return;
      setMode(savedMode);
      if (round) {
        setVocab(round.vocab);
        setQuestions(round.questions);
      }
      setLoading(false);
      // Cache berisi soal yang baru saja dipakai; ambil versi baru nanti.
      takeCachedRound(savedMode);
      void loadRound(savedMode);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const refresh = () => setMasteredKeys(getMasteredVocabKeys());
    window.addEventListener(XP_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(XP_UPDATED_EVENT, refresh);
  }, []);

  // Bersihkan audio saat halaman ditutup.
  useEffect(() => {
    return () => {
      playId.current += 1;
      if (audioRef.current) audioRef.current.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
    };
  }, []);

  const current = questions[index];

  const stopAudio = () => {
    playId.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  };

  // Cadangan terakhir: suara bawaan browser, hanya jika TTS server juga gagal.
  const speakFallback = (text: string, id: number) => {
    if (playId.current !== id) return;
    if (!("speechSynthesis" in window)) {
      setPlaying(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    u.onstart = () => {
      if (playId.current === id) setPlaying(true);
    };
    u.onend = () => {
      if (playId.current === id) setPlaying(false);
    };
    u.onerror = () => {
      if (playId.current === id) setPlaying(false);
    };
    window.speechSynthesis.speak(u);
  };

  const playAudio = (v: { kanji: string; kana: string }) => {
    if (playing) {
      stopAudio();
      return;
    }
    stopAudio();
    const id = playId.current;
    const candidates = getAudioCandidates(v);
    if (candidates.length === 0) return;
    setPlaying(true);
    let done = false;
    const tryAt = (i: number) => {
      if (done || playId.current !== id) return;
      if (i >= candidates.length) {
        done = true;
        speakFallback(v.kana || v.kanji, id);
        return;
      }
      const audio = new Audio(candidates[i]);
      audioRef.current = audio;
      let advanced = false;
      const next = () => {
        if (advanced || done || playId.current !== id) return;
        advanced = true;
        if (audioRef.current === audio) audioRef.current = null;
        tryAt(i + 1);
      };
      audio.addEventListener(
        "ended",
        () => {
          if (done) return;
          done = true;
          if (audioRef.current === audio) {
            audioRef.current = null;
            setPlaying(false);
          }
        },
        { once: true }
      );
      audio.addEventListener("error", next, { once: true });
      audio.play().catch(next);
    };
    tryAt(0);
  };

  const handleSelect = (i: number) => {
    if (selected !== null || !current) return;
    const chosen = current.choices[i];
    const meaning = current.answer;
    const correct = chosen === meaning;
    const correctIndex = Math.max(0, current.choices.indexOf(meaning));
    setSelected(i);
    setFeedback({ correct, meaning, correctIndex });

    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      setBurst((b) => b + 1);
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurst(0), 1500);
    } else {
      setStreak(0);
      setWrongAnswers((list) => [
        ...list,
        {
          vocab: {
            kanji: current.vocab.kanji,
            kana: current.vocab.kana,
            meaning,
          },
          picked: chosen,
        },
      ]);
    }

    const serverEconomy = isServerEconomyActive();
    if (!serverEconomy) {
      if (correct) awardXpOnce(`vocab-practice:${current.key}`, VOCAB_QUIZ_XP);
      return;
    }

    // Catat jawaban ke server di latar belakang untuk XP & progres; umpan balik
    // sudah tampil instan tanpa menunggu jaringan.
    void fetch("/api/quiz/vocab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "check",
        key: current.key,
        choice: chosen,
      }),
      keepalive: true,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as {
          correct?: boolean;
          economy?: Parameters<typeof applyServerEconomy>[0];
        };
        if (typeof data.correct !== "boolean") throw new Error("CHECK_FAILED");
        if (data.correct) applyServerEconomy(data.economy);
      })
      .catch((error) => {
        console.error("Gagal mencatat jawaban kosakata:", error);
      });
  };

  const handleNext = () => {
    stopAudio();
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setFeedback(null);
    setBurst(0);
  };

  const resetRound = async (targetMode: VocabMode, showSkeleton: boolean) => {
    stopAudio();
    const cached = takeCachedRound(targetMode);
    let round: VocabRound | null = cached;
    if (!round) {
      if (showSkeleton) setLoading(true);
      round = await loadRound(targetMode);
      if (round) takeCachedRound(targetMode);
    }
    // Siapkan soal baru untuk targetMode dan mode satunya di latar belakang.
    void loadRound(targetMode);
    void loadRound(targetMode === "normal" ? "sulit" : "normal");
    if (round) {
      setVocab(round.vocab);
      setQuestions(round.questions);
    }
    setIndex(0);
    setSelected(null);
    setFeedback(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setWrongAnswers([]);
    setBurst(0);
    setFinished(false);
    if (showSkeleton) setLoading(false);
  };

  const changeMode = (next: VocabMode) => {
    if (next === mode) return;
    setMode(next);
    try {
      window.localStorage.setItem(VOCAB_MODE_KEY, next);
    } catch {
      // Tidak tersimpan, tapi tampilan tetap berubah untuk sesi ini.
    }
    void resetRound(next, true);
  };

  const handleRestart = async () => {
    await resetRound(mode, false);
  };

  // Persen hasil dihitung naik saat layar selesai tampil. Angka ditulis langsung
  // lewat ref supaya layar hasil tidak di-render ulang tiap frame.
  useEffect(() => {
    if (!finished || questions.length === 0) return;
    const pct = Math.round((score / questions.length) * 100);
    const ringLength = 2 * Math.PI * 52;
    const paint = (value: number) => {
      if (resultPctRef.current) resultPctRef.current.textContent = `${value}%`;
    };
    const fillRing = () => {
      if (resultRingRef.current) {
        resultRingRef.current.style.strokeDashoffset = String(ringLength * (1 - pct / 100));
      }
    };
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      paint(pct);
      fillRing();
      return;
    }
    paint(0);
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      paint(Math.round(pct * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const timer = window.setTimeout(fillRing, 80);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [finished, score, questions.length]);

  // Pintasan papan tombol: 1-4 memilih jawaban, Enter untuk lanjut.
  useEffect(() => {
    if (loading || finished || !current) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (selected === null) {
        const num = Number(event.key);
        if (num >= 1 && num <= current.choices.length) {
          event.preventDefault();
          handleSelect(num - 1);
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, finished, current, selected, index, questions.length]);

  const handleCardMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 4).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 4).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const handleCardLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
  };

  const handleChoiceMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  if (loading) {
    return (
      <div className="lvk-page mx-auto max-w-3xl space-y-5 pb-28">
        <BackButton label="Beranda" href="/" />
        <div className="h-48 animate-pulse rounded-[30px] border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card)/0.65)]" />
        <div className="h-[420px] animate-pulse rounded-[30px] border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card)/0.65)]" />
      </div>
    );
  }

  if (vocab.length < 4) {
    return (
      <div className="lvk-page relative mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center pb-28">
        <BackButton label="Beranda" href="/" />
        <div className="lvk-rise relative w-full max-w-md overflow-hidden rounded-[30px] border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card)/0.8)] p-8 text-center shadow-2xl backdrop-blur-2xl">
          <span aria-hidden className="lvk-blob -right-16 -top-16 h-44 w-44 bg-[rgb(var(--fp-accent)/0.25)]" />
          <div className="relative z-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[rgb(var(--fp-gold)/0.16)] text-[rgb(var(--fp-gold-bright))]">
              <BookOpen size={30} />
            </div>
            <h1 className="lvk-title mt-5 text-2xl font-black">Latihan Kosakata</h1>
            <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
              Belum cukup kosakata terbuka. Selesaikan bab pertama di halaman Belajar untuk mulai latihan.
            </p>
            <Link
              href="/belajar"
              className="lvk-next mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-black text-[rgb(var(--fp-bg))]"
            >
              Ke Belajar <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const wrong = questions.length - score;
    const ringLength = 2 * Math.PI * 52;
    const title =
      pct >= 90
        ? "Luar biasa!"
        : pct >= 70
          ? "Bagus, terus berlatih!"
          : pct >= 50
            ? "Lumayan, ayo ulangi"
            : "Jangan menyerah!";

    return (
      <div className="lvk-page relative mx-auto max-w-3xl pb-28">
        <BackButton label="Beranda" href="/" />
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <span className="lvk-blob -left-16 -top-16 h-64 w-64 bg-[rgb(var(--fp-gold)/0.2)]" />
          <span className="lvk-blob -bottom-20 -right-12 h-64 w-64 bg-[rgb(var(--fp-accent)/0.22)]" style={{ animationDelay: "-5s" }} />
        </div>

        <div className="lvk-rise relative overflow-hidden rounded-[32px] border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card)/0.78)] p-6 text-center shadow-2xl backdrop-blur-2xl md:p-10">
          {pct >= 60 && <Confetti seed={3} count={34} />}
          <div className="relative z-10">
            <p className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
              <span aria-hidden className="lvk-dot inline-block h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
              SESI SELESAI
            </p>

            <div className="lvk-ring relative mx-auto mt-5 h-44 w-44">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90 overflow-visible">
                <defs>
                  <linearGradient id="lvk-ring-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" style={{ stopColor: "rgb(var(--fp-gold-bright))" }} />
                    <stop offset="55%" style={{ stopColor: "rgb(var(--fp-gold))" }} />
                    <stop offset="100%" style={{ stopColor: "rgb(var(--fp-accent))" }} />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(var(--fp-line)/0.12)" strokeWidth="9" />
                <circle
                  ref={resultRingRef}
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="url(#lvk-ring-grad)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringLength}
                  strokeDashoffset={ringLength}
                  style={{ filter: "drop-shadow(0 0 10px rgb(var(--fp-gold)/0.45))" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span ref={resultPctRef} className="text-4xl font-black tabular-nums text-[rgb(var(--fp-text))]">0%</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[rgb(var(--fp-muted))]">Skor</span>
              </div>
            </div>

            <h1 className="mt-5 text-2xl font-black text-[rgb(var(--fp-text))] md:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm text-[rgb(var(--fp-muted))]">
              Benar {score} dari {questions.length} soal
            </p>

            <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2.5">
              <StatChip label="Benar" value={score} icon={<Check size={13} />} color="rgb(var(--fp-success))" />
              <StatChip label="Salah" value={wrong} icon={<X size={13} />} color="rgb(244 63 94)" />
              <StatChip label="Streak" value={bestStreak} icon={<Flame size={13} />} color="rgb(var(--fp-gold-bright))" />
            </div>

            {wrongAnswers.length > 0 && (
              <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-deep)/0.6)] p-4 text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[rgb(var(--fp-muted))]">
                  Perlu diulang
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {wrongAnswers.slice(0, 6).map((w, i) => (
                    <div
                      key={`${w.vocab.kanji}-${w.vocab.kana}-${i}`}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-xl border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card-raised)/0.5)] px-3 py-2"
                    >
                      <span className="font-mincho font-bold text-[rgb(var(--fp-gold-pale))]">
                        {w.vocab.kanji || w.vocab.kana}
                      </span>
                      {mode === "normal" && w.vocab.kanji && w.vocab.kanji !== w.vocab.kana && (
                        <span className="text-xs text-[rgb(var(--fp-dim))]">{w.vocab.kana}</span>
                      )}
                      <span className="ml-auto text-right text-xs text-[rgb(var(--fp-text))]">{w.vocab.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="lvk-next inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-black text-[rgb(var(--fp-bg))]"
              >
                <RotateCcw size={16} /> Ulangi
              </button>
              <Link
                href="/kosakata"
                className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card-raised)/0.7)] px-6 py-2.5 text-sm font-bold text-[rgb(var(--fp-gold-bright))] transition hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold-bright)/0.7)]"
              >
                <BookOpen size={16} /> Lihat Kosakata
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = ((index + (selected !== null ? 1 : 0)) / questions.length) * 100;
  const masteredCount = vocab.filter((w) => masteredKeys.has(`${w.kanji}|${w.kana}`)).length;
  const currentMastered = masteredKeys.has(`${current?.vocab.kanji}|${current?.vocab.kana}`);
  const answeredCorrect = selected !== null && feedback?.correct === true;
  const showReading = current.vocab.kanji && current.vocab.kanji !== current.vocab.kana;

  return (
    <div className="lvk-page relative mx-auto max-w-3xl pb-28">
      <BackButton label="Beranda" href="/" />
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <span className="lvk-blob -left-20 -top-24 h-64 w-64 bg-[rgb(var(--fp-gold)/0.18)]" />
        <span className="lvk-blob -right-16 top-40 h-72 w-72 bg-[rgb(var(--fp-accent)/0.18)]" style={{ animationDelay: "-4s" }} />
      </div>

      <header
        className="lvk-rise relative isolate overflow-hidden rounded-[30px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.18), transparent 38%), radial-gradient(circle at 6% 110%, rgb(var(--fp-gold-bright) / 0.1), transparent 44%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 70%)",
        }}
      >
        <span aria-hidden="true" className="lvk-blob -right-16 -top-20 h-56 w-56 bg-[rgb(var(--fp-accent)/0.28)]" />
        <span aria-hidden="true" className="lvk-blob -bottom-24 -left-10 h-52 w-52 bg-[rgb(var(--fp-gold-bright)/0.18)]" style={{ animationDelay: "-6s" }} />
        <div className="relative z-10">
          <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
            <span aria-hidden="true" className="lvk-dot inline-block h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-gold-bright))]" />
            FUDE • LATIHAN KOSAKATA
          </p>
          <h1 className="lvk-title mt-2 text-3xl font-black leading-tight md:text-4xl">Latihan Kosakata</h1>
          <div
            className="mt-4 inline-flex rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-deep)/0.6)] p-1"
            role="group"
            aria-label="Mode latihan"
          >
            {VOCAB_MODE_OPTIONS.map((option) => {
              const active = mode === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeMode(option.key)}
                  className={`min-w-[76px] rounded-full px-4 py-1.5 text-xs font-black transition-colors ${
                    active
                      ? "bg-[rgb(var(--fp-gold-bright))] text-[rgb(var(--fp-bg))]"
                      : "text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid max-w-md grid-cols-3 gap-2.5">
            <StatChip label="Benar" value={score} icon={<Check size={13} />} color="rgb(var(--fp-success))" />
            <StatChip label="Streak" value={streak} icon={<Flame size={13} className={streak >= 3 ? "lvk-flame" : ""} />} color="rgb(var(--fp-accent))" />
            <StatChip label="Terbaik" value={bestStreak} icon={<Trophy size={13} />} color="rgb(var(--fp-gold-bright))" />
          </div>
          <p className="mt-3 text-xs font-bold text-[rgb(var(--fp-muted))]">
            Kata dikuasai: {masteredCount} / {vocab.length}
          </p>
        </div>
      </header>

      <div className="relative mt-5">
        <span aria-hidden="true" className="lvk-halo" />
        <div
          key={index}
          className="lvk-card relative overflow-hidden rounded-[30px] border border-[rgb(var(--fp-gold)/0.32)] bg-[rgb(var(--fp-card)/0.78)] p-4 shadow-2xl backdrop-blur-2xl md:p-7"
          onPointerMove={handleCardMove}
          onPointerLeave={handleCardLeave}
        >
          <span aria-hidden="true" className="lvk-spot" />
          {burst > 0 && <Confetti seed={burst} />}

          <div className="relative z-10">
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.22em] text-[rgb(var(--fp-gold))]">
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[rgb(var(--fp-gold-bright))] px-1.5 text-[10px] font-black leading-none text-[rgb(var(--fp-bg))]">
                  {index + 1}
                </span>
                SOAL {index + 1} / {questions.length}
              </p>
              <span className="text-[11px] font-bold tabular-nums text-[rgb(var(--fp-muted))]">
                {Math.round(progressPct)}%
              </span>
              {currentMastered && (
                <span className="rounded-full bg-[rgb(var(--fp-success)/0.18)] px-2.5 py-0.5 text-[10px] font-black text-[rgb(var(--fp-success))]">
                  ✓ Dikuasai
                </span>
              )}
            </div>

            <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[rgb(var(--fp-card-deep))]">
              <div className="lvk-progress-fill h-full rounded-full" style={{ width: `${progressPct}%` }}>
                <span className="lvk-progress-flow" aria-hidden="true" />
              </div>
            </div>

            <div className="lvk-prompt relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-line)/0.08)] px-4 py-6 text-center md:py-8">
              <span aria-hidden="true" className="lvk-watermark font-mincho">
                {current.vocab.kanji || "語"}
              </span>
              <div className="relative z-10">
                <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[rgb(var(--fp-muted))]">
                  <Sparkles size={12} className="text-[rgb(var(--fp-gold-bright))]" />
                  Apa arti kata ini?
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
                  <h2 className="lvk-kanji font-mincho text-5xl font-black leading-none md:text-6xl">
                    {current.vocab.kanji || current.vocab.kana}
                  </h2>
                  {mode === "normal" && (
                    <button
                      type="button"
                      onClick={() => playAudio(current.vocab)}
                      aria-label={playing ? "Hentikan pengucapan" : "Dengar pengucapan"}
                      className={`lvk-audio flex h-12 w-12 items-center justify-center rounded-full border border-[rgb(var(--fp-gold)/0.45)] ${
                        playing
                          ? "bg-[rgb(var(--fp-gold-bright))] text-[rgb(var(--fp-bg))]"
                          : "bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]"
                      }`}
                    >
                      {playing ? (
                        <span className="lvk-eq" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Volume2 size={20} />
                      )}
                    </button>
                  )}
                </div>
                {mode === "normal" && (showReading || current.vocab.romaji) && (
                  <p className="mt-3 text-sm text-[rgb(var(--fp-dim))]">
                    {showReading
                      ? `${current.vocab.kana}${current.vocab.romaji ? ` • ${current.vocab.romaji}` : ""}`
                      : current.vocab.romaji}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {current.choices.map((choice, i) => {
                const isCorrect = feedback !== null && i === feedback.correctIndex;
                const isSelected = i === selected;
                const answered = selected !== null;
                const stateCls = !answered || feedback === null
                  ? ""
                  : isCorrect
                    ? "lvk-choice--correct"
                    : isSelected
                      ? "lvk-choice--wrong"
                      : "lvk-choice--dim";
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => void handleSelect(i)}
                    onPointerMove={handleChoiceMove}
                    disabled={answered}
                    className={`lvk-choice flex min-h-[58px] items-center gap-3 rounded-2xl border border-[rgb(var(--fp-gold)/0.26)] bg-[rgb(var(--fp-card-raised)/0.82)] px-4 py-3 text-left text-[15px] font-semibold text-[rgb(var(--fp-text))] disabled:cursor-default ${stateCls}`}
                    style={{ animationDelay: !answered ? `${i * 60}ms` : undefined }}
                  >
                    <span aria-hidden="true" className="lvk-choice__spot" />
                    <span aria-hidden="true" className="lvk-choice__sheen" />
                    <span aria-hidden="true" className="lvk-choice__key">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="relative z-10 flex-1">{choice}</span>
                    {answered && feedback !== null && isCorrect && (
                      <Check size={18} className="relative z-10 shrink-0 text-[rgb(var(--fp-success))]" />
                    )}
                    {answered && feedback !== null && isSelected && !isCorrect && (
                      <X size={18} className="relative z-10 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {feedback !== null && (
              <div
                className={`lvk-feedback mt-4 flex flex-col gap-3 rounded-2xl border px-4 py-3.5 sm:flex-row sm:items-center ${
                  answeredCorrect ? "lvk-feedback--correct" : "lvk-feedback--wrong"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      answeredCorrect ? "bg-[rgb(var(--fp-success))] text-[rgb(var(--fp-bg))]" : "bg-rose-500 text-white"
                    }`}
                  >
                    {answeredCorrect ? <Check size={16} /> : <X size={16} />}
                  </span>
                  <div>
                    <p className="font-bold text-[rgb(var(--fp-text))]">
                      {answeredCorrect ? "Benar!" : "Belum tepat"}
                    </p>
                    <p className="mt-0.5 text-sm text-[rgb(var(--fp-muted))]">
                      {answeredCorrect ? (
                        <>
                          <span className="font-mincho text-[rgb(var(--fp-gold-pale))]">
                            {current.vocab.kanji || current.vocab.kana}
                          </span>{" "}
                          berarti {feedback.meaning}.
                        </>
                      ) : (
                        <>
                          Jawaban benar:{" "}
                          <b className="text-[rgb(var(--fp-text))]">{current.choices[feedback.correctIndex]}</b>.
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="lvk-next ml-auto inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-black text-[rgb(var(--fp-bg))]"
                >
                  {index + 1 >= questions.length ? "Lihat Hasil" : "Lanjut"}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}

            <p className="mt-4 hidden text-center text-[11px] text-[rgb(var(--fp-dim))] sm:block">
              Tekan{" "}
              <kbd className="rounded-md border border-[rgb(var(--fp-line)/0.18)] bg-[rgb(var(--fp-card-raised))] px-1.5 py-0.5 font-bold text-[rgb(var(--fp-muted))]">
                1
              </kbd>
              –
              <kbd className="rounded-md border border-[rgb(var(--fp-line)/0.18)] bg-[rgb(var(--fp-card-raised))] px-1.5 py-0.5 font-bold text-[rgb(var(--fp-muted))]">
                4
              </kbd>{" "}
              untuk memilih,{" "}
              <kbd className="rounded-md border border-[rgb(var(--fp-line)/0.18)] bg-[rgb(var(--fp-card-raised))] px-1.5 py-0.5 font-bold text-[rgb(var(--fp-muted))]">
                Enter
              </kbd>{" "}
              untuk lanjut
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
