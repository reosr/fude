"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { awardXpOnce, VOCAB_PRACTICE_XP, type LevelInfo } from "@/lib/gamification";
import "./profil-screen.css";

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
const TABS = ["Kemampuan", "Perjalanan", "Duel kanji"];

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
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(0);
  const [quiz, setQuiz] = useState(draw);
  const [picked, setPicked] = useState("");
  const [note, setNote] = useState("");
  const here = Math.min(50, completed + 1);
  const [region, setRegion] = useState(Math.floor((here - 1) / 10));

  const answer = (meaning: string) => {
    if (picked) return;
    setPicked(meaning);
    if (meaning !== quiz.answer[2]) return setNote("Belum tepat.");
    const day = new Date().toLocaleDateString("sv-SE");
    const ok = awardXpOnce(`duel:${day}:${quiz.answer[0]}`, VOCAB_PRACTICE_XP);
    setNote(ok ? `Benar, +${VOCAB_PRACTICE_XP} EXP.` : "Benar.");
  };

  return (
    <div className="ps">
      <aside className="ps-card ps-me">
        {avatar}
        <h2>{name}</h2>
        <p>{level.rank}, level {level.level}</p>
        <div className="ps-bar"><i style={{ width: `${level.progressPercent}%` }} /></div>
        <p>{level.remainingExp} EXP lagi ke level {level.level + 1}. Total {totalXp.toLocaleString("id-ID")}.</p>
        <button type="button" className="ps-main" onClick={onEdit}>Edit karakter</button>
        <button type="button" onClick={onFrames}>Ganti bingkai</button>
      </aside>

      <section className="ps-card">
        <div className="ps-tabs">
          {TABS.map((t, i) => (
            <button key={t} type="button" aria-pressed={tab === i} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>

        {tab === 0 && (
          <ul className="ps-skills">
            {skills.map((s, i) => (
              <li key={s.short}>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  <b>{s.kanji}</b>
                  <span>
                    {s.label}
                    <span className="ps-bar"><i style={{ width: `${pct(s)}%` }} /></span>
                  </span>
                  <em>{s.value}/{s.max}</em>
                </button>
                {open === i && <p>{s.desc} Sudah {pct(s)}%.</p>}
              </li>
            ))}
          </ul>
        )}

        {tab === 1 && (
          <div>
            <div className="ps-tabs">
              {[0, 1, 2, 3, 4].map((r) => (
                <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)}>
                  {r * 10 + 1}–{r * 10 + 10}
                </button>
              ))}
            </div>
            <ol className="ps-road">
              {Array.from({ length: 10 }, (_, i) => region * 10 + i + 1).map((n) => (
                <li key={n} className={n <= completed ? "is-done" : n === here ? "is-now" : ""}>
                  <b>{n}</b>
                  {n <= completed ? "Selesai" : n === here ? "Lo di sini" : "Belum"}
                </li>
              ))}
            </ol>
          </div>
        )}

        {tab === 2 && (
          <div className="ps-duel">
            <strong>{quiz.answer[0]}</strong>
            <div>
              {quiz.options.map(([kanji, , meaning]) => (
                <button
                  key={kanji}
                  type="button"
                  onClick={() => answer(meaning)}
                  className={!picked ? "" : meaning === quiz.answer[2] ? "is-right" : meaning === picked ? "is-wrong" : ""}
                >
                  {meaning}
                </button>
              ))}
            </div>
            <p aria-live="polite">{picked ? `${note} Dibaca ${quiz.answer[1]}.` : "Pilih artinya."}</p>
            {picked && (
              <button type="button" className="ps-main" onClick={() => { setQuiz(draw()); setPicked(""); }}>
                Soal berikutnya
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
