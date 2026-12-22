"use client";

import { useState } from "react";
import { awardXpOnce, VOCAB_PRACTICE_XP } from "@/lib/gamification";

// [kanji, bacaan, arti]
const WORDS = [
  ["水", "みず", "air"], ["火", "ひ", "api"], ["山", "やま", "gunung"], ["川", "かわ", "sungai"],
  ["人", "ひと", "orang"], ["本", "ほん", "buku"], ["車", "くるま", "mobil"], ["雨", "あめ", "hujan"],
  ["花", "はな", "bunga"], ["魚", "さかな", "ikan"], ["空", "そら", "langit"], ["木", "き", "pohon"],
];

const draw = () => {
  const pool = [...WORDS].sort(() => Math.random() - 0.5).slice(0, 4);
  return { answer: pool[Math.floor(Math.random() * 4)], options: pool };
};

export default function TravelPlay({ completed }: { completed: number }) {
  const current = Math.min(50, completed + 1);
  const [post, setPost] = useState(current);
  const [quiz, setQuiz] = useState(draw);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const [gain, setGain] = useState("");

  const choose = (meaning: string) => {
    if (picked) return;
    setPicked(meaning);
    const next = meaning === quiz.answer[2] ? streak + 1 : 0;
    setStreak(next);
    setBest(Math.max(best, next));

    if (!next) {
      setGain("Belum tepat, coba soal berikutnya.");
      return;
    }
    // Tiap kanji memberi EXP sekali per hari, supaya tidak bisa diulang-ulang.
    const day = new Date().toLocaleDateString("sv-SE");
    const awarded = awardXpOnce(`duel:${day}:${quiz.answer[0]}`, VOCAB_PRACTICE_XP);
    setGain(awarded ? `Benar, +${VOCAB_PRACTICE_XP} EXP.` : "Benar. Tidak ada EXP tambahan.");
  };

  return (
    <>
      <div className="pi-card">
        <h4>Jalur 50 pos</h4>
        <div className="pi-road">
          {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPost(n)}
              aria-pressed={post === n}
              className={n <= completed ? "is-done" : n === current ? "is-now" : ""}
            >
              {n === current ? "旅" : n}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          Bab {post}:{" "}
          {post <= completed
            ? "sudah dilewati."
            : post === current
              ? "lo lagi di sini."
              : `${post - current} pos lagi dari posisi lo.`}
        </p>
      </div>

      <div className="pi-card pi-duel">
        <h4>Duel kanji. Beruntun {streak}, terbaik {best}</h4>
        <strong>{quiz.answer[0]}</strong>
        <div>
          {quiz.options.map(([kanji, , meaning]) => (
            <button
              key={kanji}
              type="button"
              onClick={() => choose(meaning)}
              className={!picked ? "" : meaning === quiz.answer[2] ? "is-right" : meaning === picked ? "is-wrong" : ""}
            >
              {meaning}
            </button>
          ))}
        </div>
        <p aria-live="polite">{picked ? gain : `Jawab benar: +${VOCAB_PRACTICE_XP} EXP`}</p>
        {picked && (
          <button type="button" className="pi-next" onClick={() => { setQuiz(draw()); setPicked(null); }}>
            {quiz.answer[0]} dibaca {quiz.answer[1]}. Lanjut
          </button>
        )}
      </div>
    </>
  );
}