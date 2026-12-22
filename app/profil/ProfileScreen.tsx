"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { awardXpOnce, VOCAB_PRACTICE_XP, type LevelInfo } from "@/lib/gamification";
import "./profil-screen.css";
import Aura from "./Aura";
import BrushPad from "./BrushPad";

type Skill = { kanji: string; short: string; label: string; desc: string; value: number; max: number };

// [kanji, bacaan, arti]
const WORDS = [
  ["水", "みず", "air"], ["火", "ひ", "api"], ["山", "やま", "gunung"], ["川", "かわ", "sungai"],
  ["人", "ひと", "orang"], ["本", "ほん", "buku"], ["車", "くるま", "mobil"], ["雨", "あめ", "hujan"],
  ["花", "はな", "bunga"], ["魚", "さかな", "ikan"], ["空", "そら", "langit"], ["木", "き", "pohon"],
];
const draw = () => {
  const options = [...WORDS].sort(() => Math.random() - 0.5).slice(0, 4);
  return { options, answer: options[Math.floor(Math.random() * 4)] };
};
const pct = (s: Skill) => (s.max > 0 ? Math.round(Math.min(1, s.value / s.max) * 100) : 0);
// urutannya sama dengan daftar keahlian
const ROUTES = ["/belajar", "/jlpt", "/irodori", "/ungkapan-praktis", "/baca", "/flashcard"];
const at = (n: number) => {
  // jalur berkelok: 10 pos per baris, arah bolak-balik
  const row = Math.floor((n - 1) / 10);
  const col = (n - 1) % 10;
  return { x: 30 + (row % 2 ? 9 - col : col) * 60, y: 30 + row * 62 };
};

export default function ProfileScreen({
  avatar, name, level, totalXp, skills, completed, onEdit, onFrames,
}: {
  avatar: ReactNode;
  name: string;
  level: LevelInfo;
  totalXp: number;
  skills: Skill[];
  completed: number;
  onEdit: () => void;
  onFrames: () => void;
}) {
  const [sel, setSel] = useState(0);
  const [turn, setTurn] = useState(0);
  const here = Math.min(50, completed + 1);
  const [post, setPost] = useState(here);

  const [quiz, setQuiz] = useState(draw);
  const [picked, setPicked] = useState<string | null>(null);
  const [run, setRun] = useState(false);
  const [boss, setBoss] = useState(100);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [gained, setGained] = useState(0);
  const over = boss <= 0 || hearts <= 0;

  const pick = (i: number) => {
    setSel(i);
    // putar lewat jalan terpendek supaya pilihan naik ke puncak orbit
    setTurn((t) => t + ((((-i * 60 - t) % 360) + 540) % 360) - 180);
  };

  const answer = (meaning: string) => {
    if (!run || picked !== null || over) return;
    setPicked(meaning);
    if (meaning !== quiz.answer[2]) {
      setHearts((h) => h - 1);
      setCombo(0);
      return;
    }
    setBoss((hp) => Math.max(0, hp - 20 - combo * 5));
    setCombo((c) => c + 1);
    const day = new Date().toLocaleDateString("sv-SE");
    if (awardXpOnce(`duel:${day}:${quiz.answer[0]}`, VOCAB_PRACTICE_XP)) setGained((g) => g + VOCAB_PRACTICE_XP);
  };

  // Waktu habis dihitung salah; setelah menjawab, soal berganti sendiri.
  useEffect(() => {
    if (!run || over) return;
    const id = window.setTimeout(
      () => {
        if (picked === null) {
          setPicked("");
          setHearts((h) => h - 1);
          setCombo(0);
        } else {
          setQuiz(draw());
          setPicked(null);
        }
      },
      picked === null ? 7000 : 1100
    );
    return () => window.clearTimeout(id);
  }, [run, over, picked, quiz]);

  const start = () => {
    setRun(true);
    setBoss(100);
    setHearts(3);
    setCombo(0);
    setGained(0);
    setPicked(null);
    setQuiz(draw());
  };

  const s = skills[sel];

  return (
    <div className="ps">
      <section className="ps-stage">
        <Aura />
        <div className="ps-id">
          <h2>{name}</h2>
          <p>{level.rank}</p>
          <strong>{level.level}</strong>
          <p>{level.remainingExp} EXP ke level berikutnya</p>
          <p>Total {totalXp.toLocaleString("id-ID")} EXP</p>
          <div>
            <button type="button" onClick={onEdit}>Edit karakter</button>
            <button type="button" onClick={onFrames}>Bingkai</button>
          </div>
        </div>

        <div className="ps-space">
          <svg viewBox="0 0 100 100" className="ps-xp" aria-hidden="true">
            <circle cx="50" cy="50" r="23" />
            <circle cx="50" cy="50" r="23" pathLength="100" strokeDasharray={`${level.progressPercent} 100`} />
          </svg>
          <div className="ps-core">{avatar}</div>
          <div className="ps-orbit" style={{ rotate: `${turn}deg` }}>
            {skills.map((k, i) => (
              <div key={k.short} className="ps-arm" style={{ rotate: `${i * 60}deg` }}>
                <button
                  type="button"
                  className="ps-node"
                  aria-pressed={sel === i}
                  aria-label={`${k.label}, ${pct(k)}%`}
                  onClick={() => pick(i)}
                  style={{ rotate: `${-i * 60 - turn}deg`, background: `conic-gradient(rgb(var(--fp-gold-bright)) ${pct(k)}%, rgb(var(--fp-track)) 0)` }}
                >
                  <b>{k.kanji}</b>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div key={sel} className="ps-info" aria-live="polite">
          <b>{s.kanji}</b>
          <h3>{s.label}</h3>
          <strong>{pct(s)}%</strong>
          <p>{s.value} dari {s.max}</p>
          <p>{s.desc}</p>
          <Link className="ps-link" href={ROUTES[sel]}>Lanjut belajar</Link>
        </div>
      </section>

      <section className="ps-panel ps-battle">
        <h3>Lawan Oni Kanji</h3>
        <div className="ps-hp"><i style={{ width: `${boss}%` }} /></div>
        <div key={boss} className={boss < 100 ? "ps-oni is-hit" : "ps-oni"} aria-hidden="true">{boss > 0 ? "鬼" : "勝"}</div>
        <p aria-live="polite">
          {"♥".repeat(Math.max(0, hearts))} {combo > 1 && `Combo ${combo}x`} {gained > 0 && `+${gained} EXP`}
        </p>
        {!run || over ? (
          <>
            {run && <p>{boss <= 0 ? "Oni berhasil dikalahkan!" : "Belum berhasil. Silakan coba lagi."}</p>}
            <button type="button" className="ps-go" onClick={start}>{run ? "Main lagi" : "Mulai bertarung"}</button>
          </>
        ) : (
          <>
            <strong>{quiz.answer[0]}</strong>
            <div className="ps-time">{picked === null && <i key={quiz.answer[0] + hearts + boss} />}</div>
            <div className="ps-choices">
              {quiz.options.map(([kanji, , meaning]) => (
                <button
                  key={kanji}
                  type="button"
                  onClick={() => answer(meaning)}
                  className={picked === null ? "" : meaning === quiz.answer[2] ? "is-right" : meaning === picked ? "is-wrong" : ""}
                >
                  {meaning}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="ps-panel">
        <h3>Peta perjalanan</h3>
        <svg viewBox="0 0 600 308" className="ps-map">
          <polyline points={Array.from({ length: 50 }, (_, i) => `${at(i + 1).x},${at(i + 1).y}`).join(" ")} />
          {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
            <g
              key={n}
              role="button"
              tabIndex={0}
              aria-label={`Bab ${n}`}
              className={`${n <= completed ? "is-done" : n === here ? "is-now" : ""}${post === n ? " is-sel" : ""}`}
              onClick={() => setPost(n)}
              onKeyDown={(e) => e.key === "Enter" && setPost(n)}
            >
              <circle cx={at(n).x} cy={at(n).y} r={n % 10 === 0 ? 21 : 16} />
              <text x={at(n).x} y={at(n).y + 5}>{n === here ? "旅" : n}</text>
            </g>
          ))}
        </svg>
        <p>
          Bab {post}: {post <= completed ? "sudah diselesaikan." : post === here ? "posisi kamu saat ini." : `masih terkunci, ${post - here} pos lagi.`}
        </p>
        <Link className="ps-link" href="/belajar">
          {post > here ? `Lanjutkan Bab ${here} dulu` : "Buka halaman belajar"}
        </Link>
      </section>

      <BrushPad />
    </div>
  );
}