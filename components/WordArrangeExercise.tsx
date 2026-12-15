"use client";

import { useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Shuffle } from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import { GRAMMAR_ROLE_COLORS, type GrammarColorSegment, type GrammarRole } from "@/components/GrammarPatternDisplay";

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
    // Tanda baca yang berdiri sendiri menempel pada kartu sebelumnya.
    if (/^[。、！？!?.,]+$/u.test(text) && tiles.length) {
      tiles[tiles.length - 1] = { ...tiles[tiles.length - 1], text: tiles[tiles.length - 1].text + text };
      continue;
    }
    tiles.push({ id: tiles.length, text, role: segment.role });
  }
  return tiles;
}

export default function WordArrangeExercise({
  segments,
  translation,
}: {
  segments: GrammarColorSegment[];
  translation?: string;
}) {
  const tiles = useMemo(() => toTiles(segments), [segments]);
  const seedText = useMemo(() => tiles.map((tile) => tile.text).join(""), [tiles]);
  const [resetCount, setResetCount] = useState(0);
  const [tray, setTray] = useState<number[]>(() => shuffledTray(tiles.length, seedText, 0));
  const [answer, setAnswer] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "correct">("idle");
  const [attempts, setAttempts] = useState(0);
  const dragRef = useRef<{ from: "tray" | "answer"; id: number } | null>(null);
  const [dragOverAnswerIndex, setDragOverAnswerIndex] = useState<number | null>(null);
  const [dragOverTray, setDragOverTray] = useState(false);

  const tileById = useMemo(() => new Map(tiles.map((tile) => [tile.id, tile])), [tiles]);

  if (tiles.length < 3) return null;

  const reset = () => {
    setTray(shuffledTray(tiles.length, seedText, resetCount + 1));
    setResetCount((count) => count + 1);
    setAnswer([]);
    setStatus("idle");
  };

  const placeFromTray = (id: number) => {
    if (status === "correct") return;
    setTray((current) => current.filter((tileId) => tileId !== id));
    setAnswer((current) => [...current, id]);
    setStatus("idle");
  };

  const returnToTray = (id: number) => {
    if (status === "correct") return;
    setAnswer((current) => current.filter((tileId) => tileId !== id));
    setTray((current) => [...current, id]);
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
    const color = tile.role ? GRAMMAR_ROLE_COLORS[tile.role] : "#C8C5BC";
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
          setDragOverAnswerIndex(null);
          setDragOverTray(false);
        }}
        onClick={() => (location === "tray" ? placeFromTray(id) : returnToTray(id))}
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
    <section
      aria-label="Latihan menyusun kalimat"
      className="mt-4 rounded-xl border border-white/[0.10] bg-[#171C22] p-3 md:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D6AD4F]">
          Latihan: Susun Kalimat
        </h5>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12]"
        >
          <Shuffle size={13} /> Acak ulang
        </button>
      </div>

      <p className="mt-2 text-xs leading-6 text-[#B8C0CC] md:text-sm">
        Seret atau ketuk kartu kata untuk menyusun kalimat bahasa Jepang yang benar.
      </p>
      {translation && (
        <p className="mt-1 text-xs leading-6 text-[#8D98A7] md:text-sm">
          Artinya: <span className="font-semibold text-[#C7CED8]">{translation}</span>
        </p>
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
    </section>
  );
}
