"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Eye, Flame, RotateCcw, Shuffle, Star, Trophy } from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import { GRAMMAR_ROLE_COLORS, type GrammarColorSegment, type GrammarRole } from "@/components/GrammarPatternDisplay";

export interface ArrangeSentence {
  segments: GrammarColorSegment[];
  translation?: string;
}

type Tile = {
  id: number;
  text: string;
  role?: GrammarRole;
};

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle(ids: number[], seed: number): number[] {
  const result = [...ids];
  let state = seed || 1;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffledTray(count: number, seedText: string, resetCount: number): number[] {
  const solution = Array.from({ length: count }, (_, i) => i);
  let seed = hashSeed(seedText);
  for (let attempt = 0; attempt < 12; attempt++) {
    const shuffled = seededShuffle(solution, seed + attempt * 7919 + resetCount * 104729);
    const solved = shuffled.every((id, index) => id === index);
    if (!solved || count <= 2) return shuffled;
  }
  return [...solution].reverse();
}

function toTiles(segments: GrammarColorSegment[]): Tile[] {
  const tiles: Tile[] = [];
  for (const segment of segments) {
    const text = segment.text.trim();
    if (!text) continue;
    if (/^[。、！？!?.,]+$/u.test(text) && tiles.length) {
      tiles[tiles.length - 1] = { ...tiles[tiles.length - 1], text: tiles[tiles.length - 1].text + text };
      continue;
    }
    tiles.push({ id: tiles.length, text, role: segment.role });
  }
  return tiles;
}

function ArrangeOne({
  segments,
  translation,
  colorsOn,
  hideTranslation,
  onSolved,
}: {
  segments: GrammarColorSegment[];
  translation?: string;
  colorsOn: boolean;
  hideTranslation: boolean;
  onSolved: (result: { attempts: number; hintUsed: boolean }) => void;
}) {
  const tiles = useMemo(() => toTiles(segments), [segments]);
  const seedText = useMemo(() => tiles.map((tile) => tile.text).join(""), [tiles]);
  const [resetCount, setResetCount] = useState(0);
  const [tray, setTray] = useState<number[]>(() => shuffledTray(tiles.length, seedText, 0));
  const [answer, setAnswer] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "correct">("idle");
  const [attempts, setAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(!hideTranslation);
  const [translationVisible, setTranslationVisible] = useState(!hideTranslation);
  const dragRef = useRef<{ from: "tray" | "answer"; id: number } | null>(null);
  const justDraggedRef = useRef(false);
  const solvedReportedRef = useRef(false);
  const [dragOverAnswerIndex, setDragOverAnswerIndex] = useState<number | null>(null);
  const [dragOverTray, setDragOverTray] = useState(false);

  const tileById = useMemo(() => new Map(tiles.map((tile) => [tile.id, tile])), [tiles]);

  if (tiles.length < 3) return null;

  const reset = () => {
    setTray(shuffledTray(tiles.length, seedText, resetCount + 1));
    setResetCount((count) => count + 1);
    setAnswer([]);
    setStatus("idle");
    setAttempts(0);
  };

  const placeFromTray = (id: number) => {
    if (status === "correct") return;
    setTray((current) => current.filter((tileId) => tileId !== id));
    // Guard: kartu yang sama tidak boleh masuk dua kali (klik susulan setelah drag).
    setAnswer((current) => (current.includes(id) ? current : [...current, id]));
    setStatus("idle");
  };

  const returnToTray = (id: number) => {
    if (status === "correct") return;
    setAnswer((current) => current.filter((tileId) => tileId !== id));
    setTray((current) => (current.includes(id) ? current : [...current, id]));
    setStatus("idle");
  };

  const moveInAnswer = (fromId: number, toIndex: number) => {
    setAnswer((current) => {
      const without = current.filter((tileId) => tileId !== fromId);
      const insertAt = Math.max(0, Math.min(toIndex, without.length));
      return [...without.slice(0, insertAt), fromId, ...without.slice(insertAt)];
    });
    setStatus("idle");
  };

  const checkAnswer = () => {
    const solved = answer.length === tiles.length && answer.every((id, index) => id === index);
    if (solved) {
      setStatus("correct");
      if (!solvedReportedRef.current) {
        solvedReportedRef.current = true;
        onSolved({ attempts, hintUsed });
      }
    } else {
      setStatus("wrong");
      setAttempts((count) => count + 1);
    }
  };

  const handleDropOnAnswerTile = (targetId: number) => {
    const drag = dragRef.current;
    setDragOverAnswerIndex(null);
    if (!drag || status === "correct") return;
    const targetIndex = answer.indexOf(targetId);
    if (drag.from === "tray") {
      setTray((current) => current.filter((tileId) => tileId !== drag.id));
      setAnswer((current) => {
        if (current.includes(drag.id)) return current;
        const insertAt = targetIndex >= 0 ? targetIndex : current.length;
        return [...current.slice(0, insertAt), drag.id, ...current.slice(insertAt)];
      });
      setStatus("idle");
    } else if (drag.id !== targetId) {
      moveInAnswer(drag.id, targetIndex);
    }
  };

  const handleDropOnTray = () => {
    const drag = dragRef.current;
    setDragOverTray(false);
    setDragOverAnswerIndex(null);
    if (!drag || status === "correct") return;
    if (drag.from === "answer") returnToTray(drag.id);
  };

  const renderTile = (id: number, location: "tray" | "answer", answerIndex?: number) => {
    const tile = tileById.get(id);
    if (!tile) return null;
    const color = colorsOn && tile.role ? GRAMMAR_ROLE_COLORS[tile.role] : "#C8C5BC";
    const isDragOver = location === "answer" && dragOverAnswerIndex === answerIndex;
    return (
      <button
        key={id}
        type="button"
        draggable={status !== "correct"}
        onDragStart={(event) => {
          dragRef.current = { from: location, id };
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", String(id));
        }}
        onDragEnd={() => {
          dragRef.current = null;
          justDraggedRef.current = true;
          setDragOverAnswerIndex(null);
          setDragOverTray(false);
        }}
        onClick={() => {
          // Klik yang menyusul setelah drag selesai diabaikan supaya kartu tidak dobel.
          if (justDraggedRef.current) {
            justDraggedRef.current = false;
            return;
          }
          if (location === "tray") placeFromTray(id);
          else returnToTray(id);
        }}
        onDragOver={(event) => {
          if (location !== "answer") return;
          event.preventDefault();
          setDragOverAnswerIndex(answerIndex ?? null);
        }}
        onDrop={(event) => {
          if (location !== "answer") return;
          event.preventDefault();
          handleDropOnAnswerTile(id);
        }}
        className={
          "cursor-grab rounded-lg border px-2.5 py-1.5 font-mincho text-base font-semibold leading-relaxed transition-all active:cursor-grabbing md:text-lg " +
          (isDragOver ? "ring-2 ring-white/70 " : "") +
          (status === "correct" ? "cursor-default " : "")
        }
        style={{
          color,
          borderColor: color + "66",
          backgroundColor: color + "1F",
          boxShadow: `inset 0 -2.5px 0 ${color}`,
        }}
        aria-label={`Kartu kata ${tile.text}`}
      >
        <JapaneseReading
          allowIndexFallback
          rubyDisplay="over"
          showKana={false}
          showRomaji={false}
          contentClassName="[&_rt]:text-[0.55em]"
        >
          {tile.text}
        </JapaneseReading>
      </button>
    );
  };

  return (
    <div>
      {translation && translationVisible && (
        <p className="mt-2 text-xs leading-6 text-[#8D98A7] md:text-sm">
          Artinya: <span className="font-semibold text-[#C7CED8]">{translation}</span>
        </p>
      )}
      {hideTranslation && !translationVisible && translation && (
        <button
          type="button"
          onClick={() => {
            setTranslationVisible(true);
            setHintUsed(true);
          }}
          className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12]"
        >
          <Eye size={13} /> Lihat arti (petunjuk)
        </button>
      )}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (dragRef.current?.from === "answer") setDragOverTray(true);
        }}
        onDragLeave={() => setDragOverTray(false)}
        onDrop={(event) => {
          event.preventDefault();
          handleDropOnTray();
        }}
        className={
          "mt-3 min-h-[52px] rounded-lg border border-dashed p-2.5 transition-colors " +
          (dragOverTray ? "border-white/50 bg-white/[0.06]" : "border-white/[0.14] bg-black/15")
        }
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8D98A7]">Kartu kata</p>
        {tray.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {tray.map((id) => renderTile(id, "tray"))}
          </div>
        ) : (
          <p className="text-xs leading-6 text-[#8D98A7]">Semua kartu sudah terpakai.</p>
        )}
      </div>

      <div
        className="mt-3 min-h-[64px] rounded-lg border border-white/[0.12] bg-black/20 p-2.5"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const drag = dragRef.current;
          setDragOverAnswerIndex(null);
          if (!drag || status === "correct") return;
          if (drag.from === "tray") {
            placeFromTray(drag.id);
          } else {
            moveInAnswer(drag.id, answer.length);
          }
        }}
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8D98A7]">Kalimatmu</p>
        {answer.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {answer.map((id, index) => renderTile(id, "answer", index))}
          </div>
        ) : (
          <p className="text-xs leading-6 text-[#8D98A7]">Susun kartu di sini.</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={checkAnswer}
          disabled={answer.length !== tiles.length || status === "correct"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8860B] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[#B8860B]/20 transition-all hover:bg-[#9A7009] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <Check size={16} /> Periksa
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2 text-sm font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12]"
        >
          <RotateCcw size={15} /> Ulangi
        </button>
        {status === "wrong" && (
          <p role="status" className="text-sm font-semibold text-[#F0ABFC]">
            Belum tepat{attempts > 0 ? ` (percobaan ${attempts + 1})` : ""} — kartu yang salah posisi bisa diseret ulang.
          </p>
        )}
        {status === "correct" && (
          <p role="status" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4ADE80]">
            <Check size={16} /> Benar! Kalimatnya sudah tersusun tepat.
          </p>
        )}
      </div>
    </div>
  );
}

export default function WordArrangeExercise({
  sentences,
}: {
  sentences: ArrangeSentence[];
}) {
  const pool = useMemo(() => {
    const seen = new Set<string>();
    return sentences.filter((sentence) => {
      const tiles = toTiles(sentence.segments);
      const key = tiles.map((tile) => tile.text).join("");
      if (tiles.length < 3 || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [sentences]);

  const [mode, setMode] = useState<"guided" | "challenge">("guided");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [solvedKeys, setSolvedKeys] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [cycle, setCycle] = useState(0);

  if (!pool.length) return null;

  const current = pool[questionIndex % pool.length];
  const currentKey = current.segments.map((s) => s.text).join("");
  const allSolved = solvedKeys.size >= pool.length;

  const handleSolved = (result: { attempts: number; hintUsed: boolean }) => {
    if (solvedKeys.has(currentKey)) return;
    const points = Math.max(20, 100 - result.attempts * 20 - (result.hintUsed ? 30 : 0));
    setScore((total) => total + points);
    setStreak((value) => value + 1);
    setSolvedKeys((previous) => new Set(previous).add(currentKey));
  };

  const nextQuestion = () => {
    const unsolvedIndex = pool.findIndex(
      (sentence, index) =>
        index !== questionIndex &&
        !solvedKeys.has(sentence.segments.map((s) => s.text).join("")),
    );
    setQuestionIndex(unsolvedIndex >= 0 ? unsolvedIndex : (questionIndex + 1) % pool.length);
  };

  const restartAll = () => {
    setSolvedKeys(new Set());
    setScore(0);
    setStreak(0);
    setCycle((value) => value + 1);
    setQuestionIndex(0);
  };

  return (
    <section
      aria-label="Latihan menyusun kalimat"
      className="mt-4 rounded-xl border border-white/[0.10] bg-[#171C22] p-3 md:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D6AD4F]">
          Latihan: Susun Kalimat
        </h5>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#FACC15]/10 px-2 py-1 text-[11px] font-bold text-[#FACC15]">
            <Star size={12} /> {score}
          </span>
          {streak > 1 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#FF6B35]/10 px-2 py-1 text-[11px] font-bold text-[#FF6B35]">
              <Flame size={12} /> {streak} beruntun
            </span>
          )}
          <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[11px] font-bold text-[#C7CED8]">
            Soal {Math.min(questionIndex + 1, pool.length)}/{pool.length} • Selesai {solvedKeys.size}/{pool.length}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex overflow-hidden rounded-lg border border-white/[0.12]" role="group" aria-label="Mode latihan">
          <button
            type="button"
            onClick={() => setMode("guided")}
            aria-pressed={mode === "guided"}
            className={
              "px-3 py-1.5 text-xs font-bold transition-colors " +
              (mode === "guided" ? "bg-[#B8860B] text-white" : "bg-white/[0.04] text-[#C7CED8] hover:bg-white/[0.10]")
            }
          >
            Dipandu (warna + arti)
          </button>
          <button
            type="button"
            onClick={() => setMode("challenge")}
            aria-pressed={mode === "challenge"}
            className={
              "px-3 py-1.5 text-xs font-bold transition-colors " +
              (mode === "challenge" ? "bg-[#B8860B] text-white" : "bg-white/[0.04] text-[#C7CED8] hover:bg-white/[0.10]")
            }
          >
            Menantang (tanpa warna/arti)
          </button>
        </div>
        <p className="text-xs leading-6 text-[#B8C0CC]">
          Seret atau ketuk kartu kata untuk menyusun kalimat bahasa Jepang yang benar.
        </p>
      </div>

      {allSolved ? (
        <div className="mt-4 rounded-lg border border-[#4ADE80]/30 bg-[#4ADE80]/[0.06] px-4 py-4 text-center">
          <Trophy className="mx-auto text-[#FACC15]" size={28} />
          <p className="mt-2 text-sm font-bold text-[#EAE6DD] md:text-base">
            Semua soal pola ini selesai! Skor akhir: {score}
          </p>
          <button
            type="button"
            onClick={restartAll}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#B8860B] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[#B8860B]/20 transition-all hover:bg-[#9A7009]"
          >
            <Shuffle size={15} /> Main lagi
          </button>
        </div>
      ) : (
        <>
          <ArrangeOne
            key={`${questionIndex}-${cycle}-${mode}`}
            segments={current.segments}
            translation={current.translation}
            colorsOn={mode === "guided"}
            hideTranslation={mode === "challenge"}
            onSolved={handleSolved}
          />
          {solvedKeys.has(currentKey) && (
            <button
              type="button"
              onClick={nextQuestion}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#4ADE80] px-4 py-2 text-sm font-bold text-[#12161B] shadow-lg shadow-[#4ADE80]/20 transition-all hover:brightness-110"
            >
              Soal berikutnya <ArrowRight size={16} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
