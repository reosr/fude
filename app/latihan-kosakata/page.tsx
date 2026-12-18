"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getProgress, getN3Progress } from "@/lib/progress";
import minnaVocabAudioIndexData from "@/data/minna-vocab-audio-index.json";
import chunk1 from "../../data/bab-chunk-1-to-10.json";
import chunk2 from "../../data/bab-chunk-11-to-20.json";
import chunk3 from "../../data/bab-chunk-21-to-30.json";
import chunk4 from "../../data/bab-chunk-31-to-40.json";
import chunk5 from "../../data/bab-chunk-41-to-50.json";
import n3Bunpou from "../../data/n3-bunpou.json";
import type { LearningVocabEntry } from "@/data/learning-types";
import { Volume2, RotateCcw, Trophy, Flame, Sparkles } from "lucide-react";

type Question = {
  vocab: LearningVocabEntry;
  choices: string[];
  correctIndex: number;
};

const AUDIO_INDEX = minnaVocabAudioIndexData as Record<string, string>;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadUnlockedVocab(): LearningVocabEntry[] {
  const progress = getProgress();
  const n3Progress = getN3Progress();
  const babs: any[] = [];

  const addChunk = (list: any[], maxBab: number) => {
    for (const bab of list) {
      if (Number(bab.bab) <= maxBab) babs.push(bab);
    }
  };

  const c1 = (chunk1 as any).default ?? chunk1;
  const c2 = (chunk2 as any).default ?? chunk2;
  const c3 = (chunk3 as any).default ?? chunk3;
  const c4 = (chunk4 as any).default ?? chunk4;
  const c5 = (chunk5 as any).default ?? chunk5;
  if (progress >= 1) addChunk(c1 as any[], Math.min(progress, 10));
  if (progress >= 11) addChunk(c2 as any[], Math.min(progress, 20));
  if (progress >= 21) addChunk(c3 as any[], Math.min(progress, 30));
  if (progress >= 31) addChunk(c4 as any[], Math.min(progress, 40));
  if (progress >= 41) addChunk(c5 as any[], Math.min(progress, 50));

  if (n3Progress >= 1) {
    const list = (n3Bunpou as any).default ?? n3Bunpou;
    (list as any[]).slice(0, n3Progress).forEach((ch, i) => {
      babs.push({ ...ch, bab: i + 51 });
    });
  }

  const seen = new Set<string>();
  const vocab: LearningVocabEntry[] = [];
  for (const bab of babs) {
    for (const v of bab.vocab ?? []) {
      const key = `${v.kanji}|${v.kana}`;
      if (seen.has(key)) continue;
      seen.add(key);
      vocab.push(v as LearningVocabEntry);
    }
  }
  return vocab;
}

function buildQuestions(vocab: LearningVocabEntry[], count = 20): Question[] {
  if (vocab.length < 4) return [];
  const meanings = vocab.map((v) => v.meaning);
  const pool = shuffle(vocab).slice(0, Math.min(count, vocab.length));
  return pool.map((v) => {
    const wrong = shuffle(meanings.filter((m) => m !== v.meaning)).slice(0, 3);
    const choices = shuffle([v.meaning, ...wrong]);
    return {
      vocab: v,
      choices,
      correctIndex: choices.indexOf(v.meaning),
    };
  });
}

export default function LatihanKosakataPage() {
  const [vocab, setVocab] = useState<LearningVocabEntry[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const v = loadUnlockedVocab();
      setVocab(v);
      setQuestions(buildQuestions(v));
    } catch (e) {
      console.error("vocab load failed", e);
    }
    setLoading(false);
  }, []);

  const current = questions[index];

  const playAudio = (v: LearningVocabEntry) => {
    const key = JSON.stringify([v.kanji, v.kana]);
    const url = AUDIO_INDEX[key];
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (url) {
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.play().catch(() => speakFallback(v.kana));
    } else {
      speakFallback(v.kana);
    }
  };

  const speakFallback = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const handleSelect = (i: number) => {
    if (selected !== null || !current) return;
    setSelected(i);
    const correct = i === current.correctIndex;
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  const handleRestart = () => {
    setQuestions(buildQuestions(vocab));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-text))]">
        <div className="animate-pulse text-lg font-bold">Memuat kosakata...</div>
      </div>
    );
  }

  if (vocab.length < 4) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-text))] p-6 text-center">
        <h1 className="text-2xl font-black">Latihan Kosakata</h1>
        <p className="text-[rgb(var(--fp-dim))] max-w-md">
          Belum cukup kosakata terbuka. Selesaikan bab pertama di halaman Belajar untuk mulai latihan.
        </p>
        <Link href="/belajar" className="rounded-full bg-[rgb(var(--fp-gold))] px-5 py-2 font-bold text-black">
          Ke Belajar
        </Link>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-text))] p-6 text-center">
        <Trophy size={64} className="text-[rgb(var(--fp-gold))]" />
        <h1 className="text-3xl font-black">Sesi Selesai!</h1>
        <div className="text-5xl font-black text-[rgb(var(--fp-gold))]">{pct}%</div>
        <p className="text-[rgb(var(--fp-dim))]">
          Benar {score} dari {questions.length} • Streak terbaik {bestStreak}
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleRestart}
            className="rounded-full bg-[rgb(var(--fp-gold))] px-5 py-2 font-bold text-black flex items-center gap-2 transition hover:scale-105 active:scale-95"
          >
            <RotateCcw size={16} /> Ulangi
          </button>
        </div>
      </div>
    );
  }

  const progressPct = ((index + (selected !== null ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-text))] p-4 md:p-8">
      <style>{`
        @keyframes lvk-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes lvk-pop { 0% { transform: scale(.92); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes lvk-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
        @keyframes lvk-glow { 0%,100% { box-shadow: 0 0 0 0 rgba(214,173,79,.35); } 50% { box-shadow: 0 0 24px 6px rgba(214,173,79,.18); } }
        @keyframes lvk-slide { 0% { opacity: 0; transform: translateY(18px) scale(.97); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes lvk-correct { 0% { transform: scale(1); } 40% { transform: scale(1.06); } 100% { transform: scale(1); } }
        @keyframes lvk-flame { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }
        @keyframes lvk-pulse { 0% { box-shadow: 0 0 0 0 rgba(214,173,79,.5); } 70% { box-shadow: 0 0 0 10px rgba(214,173,79,0); } 100% { box-shadow: 0 0 0 0 rgba(214,173,79,0); } }
        .lvk-blob { animation: lvk-float 6s ease-in-out infinite; }
        .lvk-card { animation: lvk-pop .4s cubic-bezier(.22,1,.36,1) both; }
        .lvk-slide { animation: lvk-slide .45s cubic-bezier(.22,1,.36,1) both; }
        .lvk-shake { animation: lvk-shake .35s ease-in-out; }
        .lvk-glow { animation: lvk-glow 2.4s ease-in-out infinite; }
        .lvk-correct { animation: lvk-correct .35s ease-out; }
        .lvk-flame { animation: lvk-flame .9s ease-in-out infinite; }
        .lvk-audio:active { animation: lvk-pulse .5s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .lvk-blob, .lvk-card, .lvk-slide, .lvk-shake, .lvk-glow, .lvk-correct, .lvk-flame, .lvk-audio { animation: none !important; }
        }
      `}</style>
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[rgb(var(--fp-gold)/0.18)] blur-3xl lvk-blob" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-[rgb(var(--fp-accent)/0.16)] blur-3xl lvk-blob" style={{ animationDelay: "1.2s" }} />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[rgb(var(--fp-gold-bright)/0.12)] blur-3xl lvk-blob" style={{ animationDelay: "2.4s" }} />
      <div className="relative mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-end gap-4 text-sm font-bold">
          <span className={`flex items-center gap-1 text-[rgb(var(--fp-gold))] ${streak >= 3 ? "lvk-flame" : ""}`}>
            <Flame size={16} /> {streak}
            {streak >= 3 && <Sparkles size={14} className="text-[rgb(var(--fp-gold-bright))]" />}
          </span>
          <span className="tabular-nums">
            {score}/{questions.length}
          </span>
        </div>

        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--fp-card-deep))]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold-bright))] via-[rgb(var(--fp-gold))] to-[rgb(var(--fp-accent))] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div key={index} className="lvk-card lvk-slide lvk-glow rounded-3xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card)/0.85)] p-6 md:p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-6 text-center">
            <p className="text-xs font-black tracking-[0.25em] text-[rgb(var(--fp-gold))] mb-2">
              SOAL {index + 1} / {questions.length}
            </p>
            <div className="flex items-center justify-center gap-3">
              <h2 className="text-4xl md:text-5xl font-black font-mincho">{current.vocab.kanji}</h2>
              <button
                type="button"
                onClick={() => playAudio(current.vocab)}
                className="lvk-audio flex h-11 w-11 items-center justify-center rounded-full border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-card-raised))] hover:bg-[rgb(var(--fp-gold))] hover:text-black transition hover:scale-110 active:scale-95"
                aria-label="Dengar pengucapan"
              >
                <Volume2 size={18} />
              </button>
            </div>
            <p className="mt-2 text-sm text-[rgb(var(--fp-dim))]">
              {current.vocab.kana} • {current.vocab.romaji}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {current.choices.map((choice, i) => {
              const isCorrect = i === current.correctIndex;
              const isSelected = i === selected;
              let cls =
                "w-full rounded-2xl border px-4 py-3 text-left font-semibold transition-all duration-200 ";
              if (selected === null) {
                cls += "border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-raised))] hover:border-[rgb(var(--fp-gold))] hover:scale-[1.02] active:scale-[0.99]";
              } else if (isCorrect) {
                cls += "border-emerald-500 bg-emerald-500/20 text-emerald-200 scale-[1.01] lvk-correct";
              } else if (isSelected) {
                cls += "border-rose-500 bg-rose-500/20 text-rose-200 lvk-shake";
              } else {
                cls += "border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] opacity-60";
              }
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelect(i)}
                  disabled={selected !== null}
                  className={cls}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-[rgb(var(--fp-gold))] px-6 py-2 font-bold text-black transition hover:scale-105"
              >
                {index + 1 >= questions.length ? "Lihat Hasil" : "Lanjut"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
