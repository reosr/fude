"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSwappingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowRight,
  Check,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Star,
  Trophy,
  Undo2,
  X,
} from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import type { GrammarColorSegment, GrammarRole } from "@/components/GrammarPatternDisplay";

export interface ArrangeSentence {
  segments: GrammarColorSegment[];
  translation?: string;
  /** Kartu pengecoh opsional. Hanya muncul di mode Menantang. */
  distractors?: string[];
}

type Tile = {
  id: number;
  text: string;
  role?: GrammarRole;
  /** Untuk kartu partikel: peran kata yang diikutinya (warna kartu ikut kata itu). */
  host?: GrammarRole;
  distractor?: boolean;
};

type WordPart = { text: string; role?: GrammarRole; host?: GrammarRole };

type Board = { tray: number[]; answer: number[] };
type Status = "idle" | "wrong" | "correct";
type Mark = "ok" | "bad" | undefined;
type Zone = "answer" | "tray";

const NEUTRAL = "#C8C5BC";

/* Satu warna per peran, supaya topik, tempat, waktu, tujuan, dst. langsung bisa dibedakan. */
const ROLE_TONE: Record<GrammarRole, string> = {
  topic: "#B79CF0",
  subject: "#5FD0B5",
  object: "#6FA8F5",
  complement: "#9AA6F7",
  modifier: "#B8C4D6",
  quantity: "#C6D86B",
  time: "#5CC8F2",
  location: "#F5A742",
  destination: "#F2784B",
  reason: "#F08BA0",
  method: "#D58FD9",
  predicate: "#F4D35E",
  action: "#F4D35E",
  polite: "#E8C547",
  adverb: "#9FE0B0",
  relation: "#B8B2C8",
  question: "#FF6B6B",
  qmark: "#FF6B6B",
};

const ROLE_TAG: Record<GrammarRole, string> = {
  topic: "Topik", subject: "Pelaku", predicate: "Predikat", action: "Kata kerja", object: "Objek",
  reason: "Alasan", destination: "Tujuan", location: "Tempat", method: "Cara", time: "Waktu",
  quantity: "Jumlah", adverb: "Keterangan", relation: "Penghubung", question: "Kata tanya",
  qmark: "Tanya", polite: "Sopan", modifier: "Penjelas", complement: "Pelengkap",
};

function toneOf(tile: Tile): string {
  if (tile.role === "relation" && tile.host) return ROLE_TONE[tile.host];
  return tile.role ? ROLE_TONE[tile.role] : NEUTRAL;
}
const OK_COLOR = "#4ADE80";
const BAD_COLOR = "#F87171";

/* ------------------------------------------------------------------ */
/*  Util                                                                */
/* ------------------------------------------------------------------ */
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
  const seed = hashSeed(seedText);
  for (let attempt = 0; attempt < 12; attempt++) {
    const shuffled = seededShuffle(solution, seed + attempt * 7919 + resetCount * 104729);
    const solved = shuffled.every((id, index) => id === index);
    if (!solved || count <= 2) return shuffled;
  }
  return [...solution].reverse();
}

/** Ambil `count` item acak (urutan dan isi ditentukan seed, jadi stabil selama seed sama). */
function pickRandom<T>(items: T[], count: number, seed: number): T[] {
  if (items.length <= count) return items;
  return seededShuffle(
    items.map((_, index) => index),
    seed,
  )
    .slice(0, count)
    .map((index) => items[index]);
}

const NOMINAL_ROLES = new Set<GrammarRole>([
  "topic", "subject", "object", "destination", "location", "time", "modifier", "quantity",
]);
function stripRubyTags(text: string): string {
  return text.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "").replace(/<[^>]+>/g, "");
}

function splitIntoWords(part: string, role?: GrammarRole): WordPart[] {
  // Kata tetap yang mengandung huruf partikel di dalamnya tidak ikut dipecah.
  const FIXED_WORDS = new Set(["ちょっと", "もっと", "たくさん", "なに", "なぜ", "どこ", "ここ", "そこ", "あそこ", "これ", "それ", "あれ", "どれ"]);
  if (FIXED_WORDS.has(part)) return [{ text: part, role }];
  const nominal = role !== undefined && NOMINAL_ROLES.has(role);
  let tokens: WordPart[] = [{ text: part, role }];

  if (nominal) {
    // Partikel menjadi kartu sendiri hanya bila ada kata di depannya:
    // 田中さんの傘は -> 田中さん | の | 傘 | は, tetapi できるだけ tidak terpotong di で.
    const particles = ["から", "まで", "より", "ほど", "だけ", "ぐらい", "くらい", "しか", "の", "は", "が", "を", "に", "へ", "で", "と", "も", "や"];
    const out: WordPart[] = [];
    let start = 0;
    let i = 0;
    while (i < part.length) {
      const matched = i > start ? particles.find((particle) => part.startsWith(particle, i)) : undefined;
      if (matched) {
        out.push({ text: part.slice(start, i), role });
        out.push({ text: matched, role: "relation", host: role });
        i += matched.length;
        start = i;
      } else {
        i++;
      }
    }
    if (start < part.length) out.push({ text: part.slice(start), role });
    return out.length ? out : [{ text: part, role }];
  }

  // Kata kerja/keterangan/predikat: pisahkan に tujuan, verba bantu sesudah
  // bentuk-て (行って|来ます), dan akhiran sopan dari batangnya (食べ|ます).
  tokens = tokens.flatMap((token) => {
    const text = token.text;
    // に di ujung frasa verba (迎えに) juga kartu tersendiri.
    if (text.length >= 3 && text.endsWith("に")) {
      return [
        { text: text.slice(0, -1), role: token.role },
        { text: "に", role: "relation" as GrammarRole, host: token.role },
      ];
    }
    const niIndex = text.indexOf("に", 2);
    if (niIndex >= 2 && /(来|行|帰|買|見|食|飲|遊|働|勉強|仕事|投|送|持)/u.test(text.slice(niIndex + 1))) {
      return [
        { text: text.slice(0, niIndex), role: token.role },
        { text: "に", role: "relation" as GrammarRole, host: token.role },
        { text: text.slice(niIndex + 1), role: token.role },
      ];
    }
    return [token];
  });
  tokens = tokens.flatMap((token) => {
    const match = token.text.match(/^(.+(?:って|いて|んで|いで|して|て|で))(来ます|来ました|来て|行きます|行きました|行って|きます)([。、！？!?]*)$/u);
    return match ? [{ text: match[1], role: token.role }, { text: match[2] + match[3], role: token.role }] : [token];
  });
  tokens = tokens.flatMap((token) => {
    const match = token.text.match(/^(.{2,}?)(ます|ました|ません|ましょう|です|でした|じゃありません|ではありません)([。、！？!?]*)$/u);
    return match ? [{ text: match[1], role: token.role }, { text: match[2] + match[3], role: token.role }] : [token];
  });
  return tokens;
}

function toTiles(segments: GrammarColorSegment[]): Tile[] {
  const tiles: Tile[] = [];
  for (const segment of segments) {
    const text = stripRubyTags(segment.text).trim();
    if (!text) continue;
    const parts = text.split(/(?<=[\s、])/u).map((part) => part.trim()).filter(Boolean);
    for (const part of parts) {
      for (const word of splitIntoWords(part, segment.role)) {
        if (/^[。、！？!?.,]+$/u.test(word.text) && tiles.length) {
          tiles[tiles.length - 1] = { ...tiles[tiles.length - 1], text: tiles[tiles.length - 1].text + word.text };
          continue;
        }
        tiles.push({ id: tiles.length, text: word.text, role: word.role, host: word.host });
      }
    }
  }
  return tiles;
}

/* ------------------------------------------------------------------ */
/*  Tampilan kartu                                                      */
/* ------------------------------------------------------------------ */
const ARRANGE_CSS = `
@keyframes fude-arrange-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-4px); }
  40% { transform: translateX(4px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(3px); }
}
@keyframes fude-arrange-pop {
  0% { transform: scale(1); }
  40% { transform: scale(1.12); }
  100% { transform: scale(1); }
}
@keyframes fude-arrange-in {
  0% { transform: scale(0.8); opacity: 0.25; }
  60% { transform: scale(1.06); opacity: 1; }
  100% { transform: scale(1); }
}
.fude-arrange-in { animation: fude-arrange-in 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.fude-arrange-shake { animation: fude-arrange-shake 380ms ease; }
.fude-arrange-pop { animation: fude-arrange-pop 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .fude-arrange-shake, .fude-arrange-pop, .fude-arrange-in { animation: none; }
}
/* Tema terang Akari: teks kartu digelapkan dan latar diberi warna lebih pekat agar kontras. */
html[data-fude-theme="akari"] [data-tile="true"] {
  --tile-ink: color-mix(in srgb, var(--rc) 42%, #2a211f);
  --tile-border: color-mix(in srgb, var(--rc) 58%, #4a3a36);
  --tile-bg: color-mix(in srgb, var(--rc) 20%, #fff9f3);
  --tile-bg-img: linear-gradient(180deg, color-mix(in srgb, var(--rc) 34%, #fff9f3), color-mix(in srgb, var(--rc) 14%, #fff9f3));
}
html[data-fude-theme="akari"] [data-slot="true"] {
  border-color: color-mix(in srgb, var(--sc, #8a7a74) 65%, #5c4a45) !important;
  background-color: color-mix(in srgb, var(--sc, #8a7a74) 14%, #fff9f3) !important;
  color: color-mix(in srgb, var(--sc, #8a7a74) 55%, #3a2f2c) !important;
}
`;

function TileFace({
  tile,
  colorsOn,
  mark,
  popDelay,
  overlay = false,
}: {
  tile: Tile;
  colorsOn: boolean;
  mark?: Mark;
  /** Jeda animasi pop (ms) saat jawaban benar. undefined = tanpa animasi. */
  popDelay?: number;
  overlay?: boolean;
}) {
  const color = colorsOn ? toneOf(tile) : NEUTRAL;
  const isParticle = tile.role === "relation" && !!tile.host;
  const label = colorsOn && tile.role ? (isParticle ? "partikel" : ROLE_TAG[tile.role]) : undefined;
  const markColor = mark === "ok" ? OK_COLOR : mark === "bad" ? BAD_COLOR : undefined;
  const animation =
    popDelay !== undefined ? "fude-arrange-pop" : mark === "bad" ? "fude-arrange-shake" : "";

  const shadows = ["inset 0 -3px 0 " + color, "0 5px 12px -6px " + color];
  if (overlay) shadows.push("0 18px 34px -8px color-mix(in srgb, " + color + " 65%, black)");
  if (markColor) shadows.push("0 0 0 2px " + markColor);

  return (
    <span
      data-role={colorsOn && tile.role ? tile.role : undefined}
      data-mark={mark}
      data-tile="true"
      className={
        "relative inline-flex min-h-[44px] flex-col items-center justify-center rounded-xl border-[1.5px] font-mincho text-base font-semibold leading-relaxed transition-shadow md:text-lg " +
        (isParticle ? "px-2.5 py-1 " : "px-3 py-1.5 ") +
        animation +
        (overlay ? " -rotate-2 scale-110 cursor-grabbing" : "")
      }
      style={
        {
          "--rc": color,
          color: "var(--tile-ink, " + color + ")",
          borderColor: "var(--tile-border, color-mix(in srgb, " + color + " 55%, transparent))",
          backgroundColor: "var(--tile-bg, color-mix(in srgb, " + color + " 10%, transparent))",
          backgroundImage:
            "var(--tile-bg-img, linear-gradient(180deg, color-mix(in srgb, " + color + " 24%, transparent), color-mix(in srgb, " + color + " 6%, transparent)))",
          boxShadow: shadows.join(", "),
          animationDelay: popDelay !== undefined ? popDelay + "ms" : undefined,
        } as CSSProperties
      }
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
      {label && (
        <span
          aria-hidden="true"
          className="mt-0.5 text-[9px] font-bold uppercase leading-none tracking-wide opacity-80"
        >
          {label}
        </span>
      )}
      {markColor && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full text-[#12161B]"
          style={{ backgroundColor: markColor }}
        >
          {mark === "ok" ? <Check size={10} strokeWidth={3.5} /> : <X size={10} strokeWidth={3.5} />}
        </span>
      )}
    </span>
  );
}

function TrayTile({
  tile,
  colorsOn,
  disabled,
  onActivate,
}: {
  tile: Tile;
  colorsOn: boolean;
  disabled: boolean;
  onActivate: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: tile.id, disabled });
  return (
    <div ref={setNodeRef} className={isDragging ? "opacity-30" : ""}>
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={onActivate}
        aria-label={"Kartu kata " + tile.text + ". Tekan Enter untuk menaruh di jawaban."}
        className="cursor-grab touch-manipulation rounded-xl transition-transform hover:-translate-y-0.5 active:scale-95 active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60"
      >
        <TileFace tile={tile} colorsOn={colorsOn} />
      </button>
    </div>
  );
}

function AnswerTile({
  tile,
  index,
  colorsOn,
  mark,
  popDelay,
  disabled,
  onActivate,
  onMoveBy,
}: {
  tile: Tile;
  index: number;
  colorsOn: boolean;
  mark?: Mark;
  popDelay?: number;
  disabled: boolean;
  onActivate: () => void;
  onMoveBy: (delta: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: tile.id,
    disabled,
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "opacity-30" : ""}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={onActivate}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            onMoveBy(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            onMoveBy(1);
          }
        }}
        aria-label={
          "Posisi " + (index + 1) + ": " + tile.text + ". Enter untuk mengembalikan, panah kiri atau kanan untuk menggeser."
        }
        className="fude-arrange-in inline-flex cursor-grab touch-manipulation items-center gap-1 rounded-xl transition-transform hover:-translate-y-0.5 active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/60"
        title="Geser untuk memindah, atau panah kiri/kanan saat fokus"
      >
        <span aria-hidden="true" className="select-none text-[11px] leading-none opacity-45">⠿</span>
        <TileFace tile={tile} colorsOn={colorsOn} mark={mark} popDelay={popDelay} />
      </button>
    </div>
  );
}

function DropZone({
  id,
  active,
  className,
  children,
}: {
  id: Zone;
  active: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      data-over={active ? "true" : undefined}
      className={className + (active ? " border-white/60 bg-white/[0.07] shadow-[0_0_26px_-8px_rgba(255,255,255,0.4)]" : "")}
    >
      {children}
    </div>
  );
}

/* Pointer yang berada di dalam kartu diprioritaskan; jika tidak, pakai irisan area. */
const collisionDetection: CollisionDetection = (args) => {
  const within = pointerWithin(args);
  return within.length ? within : rectIntersection(args);
};

/* ------------------------------------------------------------------ */
/*  Satu soal                                                           */
/* ------------------------------------------------------------------ */
type SolvedResult = { attempts: number; hints: number; revealed: boolean };

function ArrangeOne({
  segments,
  translation,
  distractors,
  colorsOn,
  hideTranslation,
  onSolved,
}: {
  segments: GrammarColorSegment[];
  translation?: string;
  distractors?: string[];
  colorsOn: boolean;
  hideTranslation: boolean;
  onSolved: (result: SolvedResult) => void;
}) {
  const baseTiles = useMemo(() => toTiles(segments), [segments]);
  const n = baseTiles.length;
  const allTiles = useMemo(() => {
    const extra: Tile[] = (distractors ?? [])
      .filter((text) => text.trim() && !baseTiles.some((tile) => tile.text === text.trim()))
      .map((text, index) => ({ id: n + index, text: text.trim(), distractor: true }));
    return [...baseTiles, ...extra];
  }, [baseTiles, distractors, n]);
  const seedText = useMemo(() => baseTiles.map((tile) => tile.text).join(""), [baseTiles]);
  const tileById = useMemo(() => new Map(allTiles.map((tile) => [tile.id, tile])), [allTiles]);

  const [resetCount, setResetCount] = useState(0);
  const [board, setBoard] = useState<Board>(() => ({
    tray: shuffledTray(allTiles.length, seedText, 0),
    answer: [],
  }));
  const [history, setHistory] = useState<Board[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [translationVisible, setTranslationVisible] = useState(!hideTranslation);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [hover, setHover] = useState<Zone | null>(null);
  const [mounted, setMounted] = useState(false);
  const solvedReportedRef = useRef(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  const locked = status === "correct";
  const { tray, answer } = board;

  const commit = useCallback(
    (next: Board) => {
      setHistory((previous) => [...previous.slice(-30), board]);
      setBoard(next);
      setStatus((current) => (current === "correct" ? current : "idle"));
    },
    [board],
  );

  if (n < 3) return null;

  const place = (id: number) => {
    if (locked || answer.includes(id)) return;
    commit({ tray: tray.filter((value) => value !== id), answer: [...answer, id] });
  };

  const unplace = (id: number) => {
    if (locked) return;
    commit({
      tray: tray.includes(id) ? tray : [...tray, id],
      answer: answer.filter((value) => value !== id),
    });
  };

  const moveBy = (id: number, delta: number) => {
    const from = answer.indexOf(id);
    const to = Math.max(0, Math.min(answer.length - 1, from + delta));
    if (from < 0 || from === to) return;
    commit({ tray, answer: arrayMove(answer, from, to) });
  };

  const undo = () => {
    if (locked || !history.length) return;
    const previous = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setBoard(previous);
    setStatus("idle");
  };

  const reset = () => {
    const nextReset = resetCount + 1;
    setResetCount(nextReset);
    setBoard({ tray: shuffledTray(allTiles.length, seedText, nextReset), answer: [] });
    setHistory([]);
    setStatus("idle");
  };

  // Petunjuk: pertahankan kartu yang sudah benar dari awal, lalu taruh kartu berikutnya.
  let correctPrefix = 0;
  while (correctPrefix < answer.length && answer[correctPrefix] === correctPrefix) correctPrefix++;
  const canHint = !locked && correctPrefix < n;

  const giveHint = () => {
    if (!canHint) return;
    const nextId = correctPrefix;
    const keep = answer.slice(0, correctPrefix);
    const displaced = answer.slice(correctPrefix).filter((id) => id !== nextId);
    setHints((count) => count + 1);
    commit({
      tray: [...tray.filter((id) => id !== nextId), ...displaced],
      answer: [...keep, nextId],
    });
  };

  const checkAnswer = () => {
    const solved = answer.length === n && answer.every((id, index) => id === index);
    if (solved) {
      setStatus("correct");
      if (!solvedReportedRef.current) {
        solvedReportedRef.current = true;
        onSolved({ attempts, hints, revealed });
      }
    } else {
      setStatus("wrong");
      setAttempts((count) => count + 1);
    }
  };

  /* ---------------- drag and drop ---------------- */
  const zoneOf = (id: UniqueIdentifier | undefined): Zone | null => {
    if (id === undefined) return null;
    if (id === "answer" || answer.includes(id as number)) return "answer";
    if (id === "tray" || tray.includes(id as number)) return "tray";
    return null;
  };

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as number);

  const handleDragOver = (event: DragOverEvent) => setHover(zoneOf(event.over?.id));

  const handleDragCancel = () => {
    setActiveId(null);
    setHover(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setHover(null);
    if (!over || locked) return;

    const id = active.id as number;
    const from: Zone = answer.includes(id) ? "answer" : "tray";
    const to = zoneOf(over.id);
    if (!to) return;

    if (from === "answer" && to === "answer") {
      if (over.id === "answer") {
        commit({ tray, answer: [...answer.filter((value) => value !== id), id] });
      } else if (over.id !== id) {
        // Tukar tempat dengan kartu yang dilewati, bukan menggeser semua kartu.
        const fromIndex = answer.indexOf(id);
        const toIndex = answer.indexOf(over.id as number);
        const next = [...answer];
        [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
        commit({ tray, answer: next });
      }
      return;
    }

    if (from === "answer" && to === "tray") {
      unplace(id);
      return;
    }

    if (from === "tray" && to === "answer") {
      let index = answer.length;
      if (over.id !== "answer") {
        const overIndex = answer.indexOf(over.id as number);
        const rect = active.rect.current.translated;
        const after = rect ? rect.left + rect.width / 2 > over.rect.left + over.rect.width / 2 : false;
        index = overIndex + (after ? 1 : 0);
      }
      commit({
        tray: tray.filter((value) => value !== id),
        answer: [...answer.slice(0, index), id, ...answer.slice(index)],
      });
    }
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => "Mengangkat kartu " + (tileById.get(active.id as number)?.text ?? ""),
    onDragOver: () => undefined,
    onDragEnd: ({ over }) => (over ? "Kartu dilepas." : "Kartu kembali ke tempat semula."),
    onDragCancel: () => "Penyeretan dibatalkan.",
  };

  const activeTile = activeId !== null ? tileById.get(activeId) : undefined;
  const slotsLeft = Math.max(0, n - answer.length);
  const okCount = answer.filter((id, index) => id === index).length;
  const hasDistractorInAnswer = answer.some((id) => id >= n);

  const markFor = (id: number, index: number): Mark => {
    if (status === "correct") return "ok";
    if (status === "wrong") return id === index ? "ok" : "bad";
    return undefined;
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            "Tekan Enter untuk menaruh atau mengembalikan kartu. Di area jawaban, gunakan panah kiri dan kanan untuk menggeser. Pengguna mouse atau layar sentuh bisa menyeret kartu.",
        },
      }}
    >
      <style>{ARRANGE_CSS}</style>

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
            setRevealed(true);
          }}
          className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12]"
        >
          <Eye size={13} /> Lihat arti (petunjuk)
        </button>
      )}

      <DropZone
        id="tray"
        active={hover === "tray" && activeId !== null && answer.includes(activeId)}
        className="mt-3 min-h-[60px] rounded-lg border border-dashed border-white/[0.14] bg-black/15 p-2.5 transition-colors"
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8D98A7]">Kartu kata</p>
        {tray.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {tray.map((id) => {
              const tile = tileById.get(id);
              return tile ? (
                <TrayTile key={id} tile={tile} colorsOn={colorsOn} disabled={locked} onActivate={() => place(id)} />
              ) : null;
            })}
          </div>
        ) : (
          <p className="text-xs leading-6 text-[#8D98A7]">Semua kartu sudah terpakai.</p>
        )}
      </DropZone>

      <DropZone
        id="answer"
        active={hover === "answer" && activeId !== null}
        className={
          "mt-3 min-h-[72px] rounded-lg border p-2.5 transition-colors " +
          (status === "correct"
            ? "border-[#4ADE80]/50 bg-[#4ADE80]/[0.05] shadow-[0_0_30px_-10px_rgba(74,222,128,0.55)]"
            : "border-white/[0.12] bg-black/20")
        }
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8D98A7]">Kalimatmu</p>
        <SortableContext items={answer} strategy={rectSwappingStrategy}>
          <div className="flex flex-wrap items-center gap-2">
            {answer.map((id, index) => {
              const tile = tileById.get(id);
              return tile ? (
                <AnswerTile
                  key={id}
                  tile={tile}
                  index={index}
                  colorsOn={colorsOn || status === "correct"}
                  mark={markFor(id, index)}
                  popDelay={status === "correct" ? index * 70 : undefined}
                  disabled={locked}
                  onActivate={() => unplace(id)}
                  onMoveBy={(delta) => moveBy(id, delta)}
                />
              ) : null;
            })}
            {Array.from({ length: slotsLeft }, (_, slot) => {
              const expected = colorsOn ? baseTiles[answer.length + slot] : undefined;
              const slotColor = expected?.role ? toneOf(expected) : undefined;
              return (
                <span
                  key={"slot-" + slot}
                  aria-hidden="true"
                  data-slot="true"
                  className="inline-flex min-h-[44px] min-w-[3.5rem] items-center justify-center rounded-xl border border-dashed border-white/[0.18] bg-white/[0.02] font-sans text-xs font-bold text-white/25"
                  style={
                    slotColor
                      ? ({
                          "--sc": "color-mix(in srgb, " + slotColor + " 55%, transparent)",
                          "--sb": "color-mix(in srgb, " + slotColor + " 9%, transparent)",
                          borderColor: "color-mix(in srgb, " + slotColor + " 55%, transparent)",
                          backgroundColor: "color-mix(in srgb, " + slotColor + " 9%, transparent)",
                          color: "color-mix(in srgb, " + slotColor + " 75%, transparent)",
                        } as CSSProperties)
                      : undefined
                  }
                >
                  {answer.length + slot + 1}
                </span>
              );
            })}
          </div>
        </SortableContext>
      </DropZone>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={checkAnswer}
          disabled={answer.length !== n || locked}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8860B] px-4 py-2 text-sm font-bold text-white shadow-lg shadow-[#B8860B]/20 transition-all hover:bg-[#9A7009] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <Check size={16} /> Periksa
        </button>
        <button
          type="button"
          onClick={undo}
          disabled={locked || history.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2 text-sm font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Undo2 size={15} /> Urungkan
        </button>
        <button
          type="button"
          onClick={giveHint}
          disabled={!canHint}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2 text-sm font-bold text-[#FACC15] transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Lightbulb size={15} /> Petunjuk{hints > 0 ? " (" + hints + ")" : ""}
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={locked}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2 text-sm font-bold text-[#C7CED8] transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} /> Acak ulang
        </button>
      </div>

      <div role="status" aria-live="polite" className="mt-2 min-h-[1.5rem]">
        {status === "wrong" && (
          <p className="text-sm font-semibold text-[#F0ABFC]">
            Belum tepat. {okCount} dari {n} kartu sudah di posisi yang benar
            {hasDistractorInAnswer ? ", dan ada kartu yang tidak termasuk dalam kalimat" : ""}. Kartu bertanda ✕ bisa
            digeser atau dikembalikan.
          </p>
        )}
        {status === "correct" && (
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4ADE80]">
            <Check size={16} /> Benar! Kalimatnya sudah tersusun tepat.
          </p>
        )}
      </div>

      {mounted &&
        createPortal(
          <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
            {activeTile ? <TileFace tile={activeTile} colorsOn={colorsOn} overlay /> : null}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  );
}

/* ------------------------------------------------------------------ */
/*  Rangkaian soal                                                      */
/* ------------------------------------------------------------------ */
export default function WordArrangeExercise({
  sentences,
  questionCount = 5,
  bab,
}: {
  sentences: ArrangeSentence[];
  /** Jumlah soal per sesi. Jika bank soal lebih banyak, yang tampil dipilih acak. */
  questionCount?: number;
  /** Nomor bab sumber soal; bab lebih tinggi memilih soal yang lebih panjang. */
  bab?: number;
}) {
  const fullPool = useMemo(() => {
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
  const [seed] = useState(() => Math.floor(Math.random() * 2147483647) + 1);

  // Soal dipilih acak dari bank; hasilnya stabil untuk seed dan putaran yang sama.
  // Bab yang lebih tinggi memprioritaskan soal dengan kartu lebih banyak (kalimat
  // lebih panjang), dari separuh bank terpanjang agar tetap bervariasi.
  const pool = useMemo(() => {
    const targetTiles = bab === undefined ? 3 : bab >= 36 ? 6 : bab >= 21 ? 5 : bab >= 11 ? 4 : 3;
    let source = fullPool;
    if (targetTiles > 3 && fullPool.length > questionCount) {
      const byLength = [...fullPool].sort(
        (a, b) => toTiles(b.segments).length - toTiles(a.segments).length,
      );
      const preferred = byLength.filter((sentence) => toTiles(sentence.segments).length >= targetTiles);
      source = preferred.length >= 3 ? preferred : byLength.slice(0, Math.max(questionCount, Math.ceil(byLength.length / 2)));
    }
    return pickRandom(source, questionCount, seed + cycle * 7919);
  }, [fullPool, questionCount, seed, cycle, bab]);

  if (!pool.length) return null;

  const current = pool[questionIndex % pool.length];
  const currentKey = current.segments.map((s) => s.text).join("");
  const allSolved = solvedKeys.size >= pool.length;
  const progress = Math.round((solvedKeys.size / pool.length) * 100);

  const handleSolved = (result: SolvedResult) => {
    if (solvedKeys.has(currentKey)) return;
    const points = Math.max(
      20,
      100 - result.attempts * 20 - result.hints * 15 - (result.revealed ? 30 : 0),
    );
    setScore((total) => total + points);
    // Beruntun = selesai tanpa salah dan tanpa petunjuk kartu.
    setStreak((value) => (result.attempts === 0 && result.hints === 0 ? value + 1 : 0));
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

      <div
        className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Kemajuan latihan"
      >
        <div className="h-full rounded-full bg-[#4ADE80] transition-all duration-500" style={{ width: progress + "%" }} />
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
            distractors={mode === "challenge" ? current.distractors : undefined}
            colorsOn={mode === "guided"}
            hideTranslation={mode === "challenge"}
            onSolved={handleSolved}
          />
          {solvedKeys.has(currentKey) && (
            <button
              type="button"
              onClick={nextQuestion}
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#4ADE80] px-4 py-2 text-sm font-bold text-[#12161B] shadow-lg shadow-[#4ADE80]/20 transition-all hover:brightness-110"
            >
              Soal berikutnya <ArrowRight size={16} />
            </button>
          )}
        </>
      )}
    </section>
  );
}