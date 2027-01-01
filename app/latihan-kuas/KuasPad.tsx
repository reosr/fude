"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import {
  Eraser,
  Eye,
  ScanSearch,
  Search,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { awardXpOnce, VOCAB_PRACTICE_XP } from "@/lib/gamification";
import { getProgress } from "@/lib/progress";
import { claimServerKuas, isServerEconomyActive } from "@/lib/server-economy";
import kanjiData from "./kanji-vocab.json";
import kanjiVocabIndex from "./kanji-vocab-index.json";
import radicalData from "./kanji-radicals.json";

type Kanji = {
  k: string;
  word: string;
  kana: string;
  romaji: string;
  arti: string;
  bab: number;
  m: number[][][];
};

type Pt = [number, number];
type Mode = "latihan" | "cari";
type Candidate = { item: Kanji; cost: number; confidence: number };

type RadicalData = {
  kanji: Record<string, string[]>;
  shapes: Record<string, Pt[][]>;
};

const DATA = kanjiData as Kanji[];
const RADICAL_DATA = radicalData as unknown as RadicalData;
type VocabIndexEntry = [word: string, kana: string, arti: string, bab: number];
// Semua kosakata Minna yang memuat tiap kanji (untuk pencarian).
const EXTRA_VOCAB = kanjiVocabIndex as unknown as Record<string, VocabIndexEntry[]>;
const STEPS = 16;
const VIEW_SIZE = 1024;
const MAX_CANDIDATES = 6;
const MAX_SUGGESTIONS = 24;
// Pencarian "Kanji apa ini?" memakai titik-titik per goresan (bukan bitmap)
// supaya tidak peduli urutan dan arah goresan.
const MATCH_STEPS = 8;
const STROKE_COUNT_PENALTY = 0.04;
// Pemasangan goresan satu-satu: goresan yang tidak punya pasangan dihukum
// cukup besar, tapi tetap lebih ringan dari goresan yang salah tempat.
const ASSIGN_MISS_COST = 0.2;
const ASSIGN_WEIGHT = 0.65;
// Tambahan bobot bentuk goresan itu sendiri (tanpa posisi/ukuran), supaya
// goresan yang bergeser atau berbeda panjang tetap dikenali bentuknya.
const SHAPE_WEIGHT = 0.08;
// Kanji yang cocok lewat radikal/bagian (bukan gambar utuh) diberi sedikit
// penalti supaya kanji utuh yang sama miripnya tetap di atas.
const COMPONENT_MATCH_PENALTY = 0.01;
// Batas skor agar kandidat yang jauh tidak ikut tampil. Kandidat juga harus
// cukup dekat dengan skor terbaik (relatif), bukan hanya di bawah batas ini.
const MAX_MATCH_COST = 0.15;
const RELATIVE_MATCH_FACTOR = 1.5;
const RELATIVE_MATCH_MARGIN = 0.06;
// Animasi urutan goresan: tiap goresan muncul berurutan (lihat .kuas-ghost).
const GHOST_STEP_MS = 500;
const GHOST_SHOW_MS = 450;
// Jeda minimum sebelum pindah otomatis ke kanji berikutnya setelah jawaban
// benar, ditambah jeda setelah animasi urutan goresan selesai.
const AUTO_NEXT_MS = 2000;
const GHOST_HOLD_MS = 900;

// Pilih kanji acak dari bab yang sudah terbuka (progres 1–50; di atas 50 berarti
// semua kanji sudah terbuka). Hindari kanji yang sedang dilatih bila bisa.
function pickRandomKanji(exclude?: string): Kanji {
  const bab = getProgress();
  const unlocked = DATA.filter((k) => k.bab <= bab);
  const pool = unlocked.length ? unlocked : DATA;
  const choices =
    exclude && pool.length > 1 ? pool.filter((k) => k.k !== exclude) : pool;
  return choices[Math.floor(Math.random() * choices.length)] ?? pool[0] ?? DATA[0];
}

// Titik berjarak sama di sepanjang garis.
function resample(line: Pt[], count = STEPS): Pt[] {
  const len = [0];
  for (let i = 1; i < line.length; i++)
    len.push(
      len[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    );
  let j = 1;
  return Array.from({ length: count }, (_, k) => {
    const d = (len[len.length - 1] * k) / (count - 1);
    while (j < len.length - 1 && len[j] < d) j++;
    const a = line[j - 1];
    const b = line[j] ?? a;
    const t = (d - len[j - 1]) / (len[j] - len[j - 1] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

// Samakan posisi dan ukuran, tanpa mengubah perbandingan lebar dan tinggi.
function normalize(strokes: Pt[][]): Pt[][] {
  const all = strokes.flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const scale =
    Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) ||
    1;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return strokes.map((s) =>
    resample(s).map(([x, y]) => [(x - cx) / scale, (y - cy) / scale])
  );
}

// Untuk pencarian visual: bentuk dipaskan ke kotak yang sama pada tiap sumbu,
// lalu digeser ke titik berat seluruh goresan (bukan titik tengah kotak).
// Dengan begitu satu goresan yang nyasar tidak menggeser seluruh gambar.
function normalizeForMatch(strokes: Pt[][]): Pt[][] {
  const all = strokes.flat();
  if (!all.length) return strokes;
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const width = Math.max(...xs) - minX;
  const height = Math.max(...ys) - minY;
  const sampled = strokes.map((s) => resample(s, MATCH_STEPS));
  const flat = sampled.flat();
  const cx = flat.reduce((sum, p) => sum + p[0], 0) / flat.length;
  const cy = flat.reduce((sum, p) => sum + p[1], 0) / flat.length;
  return sampled.map((s) =>
    s.map(([x, y]) => [
      width > 0 ? (x - cx) / width : 0,
      height > 0 ? (y - cy) / height : 0,
    ])
  );
}

const dist = (a: Pt[], b: Pt[]) =>
  a.reduce((sum, p, i) => sum + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) /
  STEPS;

const cache = new Map<string, Pt[][]>();
function reference(item: Kanji) {
  let found = cache.get(item.k);
  if (!found) {
    found = normalize(item.m as Pt[][]);
    cache.set(item.k, found);
  }
  return found;
}

type PreparedMatch = { points: Pt[][]; shapes: Pt[][] };

// Bentuk intrinsik satu goresan: digeser ke titik beratnya sendiri dan
// diskalakan, jadi tidak terpengaruh posisi maupun panjang goresan.
function strokeShape(points: Pt[]): Pt[] {
  const count = points.length || 1;
  const cx = points.reduce((sum, p) => sum + p[0], 0) / count;
  const cy = points.reduce((sum, p) => sum + p[1], 0) / count;
  const radius =
    Math.sqrt(
      points.reduce(
        (sum, p) => sum + (p[0] - cx) ** 2 + (p[1] - cy) ** 2,
        0
      ) / count
    ) || 1;
  return points.map(([x, y]) => [(x - cx) / radius, (y - cy) / radius]);
}

function prepareMatch(strokes: Pt[][]): PreparedMatch {
  const points = normalizeForMatch(strokes);
  return { points, shapes: points.map(strokeShape) };
}

const matchCache = new Map<string, PreparedMatch>();
function matchReference(item: Kanji): PreparedMatch {
  let found = matchCache.get(item.k);
  if (!found) {
    found = prepareMatch(item.m as Pt[][]);
    matchCache.set(item.k, found);
  }
  return found;
}

type RadicalEntry = { item: Kanji; match: PreparedMatch };

// Indeks radikal/bagian kanji per jumlah goresan, supaya pencocokan radikal
// bisa disaring cepat berdasarkan jumlah goresan gambar pengguna.
let radicalIndex: Map<number, RadicalEntry[]> | null = null;
function getRadicalIndex(): Map<number, RadicalEntry[]> {
  if (!radicalIndex) {
    radicalIndex = new Map();
    for (const item of DATA) {
      const components = RADICAL_DATA.kanji[item.k];
      if (!components) continue;
      for (const name of components) {
        const shape = RADICAL_DATA.shapes[name];
        if (!shape) continue;
        const match = prepareMatch(shape);
        const count = match.points.length;
        const entry = { item, match };
        const list = radicalIndex.get(count);
        if (list) list.push(entry);
        else radicalIndex.set(count, [entry]);
      }
    }
  }
  return radicalIndex;
}

// Jarak dua goresan tanpa peduli arah: rata-rata jarak tiap titik ke titik
// terdekat di goresan lawan, dihitung untuk kedua arah.
function strokeDistance(a: Pt[], b: Pt[]): number {
  let ab = 0;
  for (const p of a) {
    let best = Infinity;
    for (const q of b) {
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      const d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    ab += Math.sqrt(best);
  }
  ab /= a.length || 1;
  let ba = 0;
  for (const q of b) {
    let best = Infinity;
    for (const p of a) {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    ba += Math.sqrt(best);
  }
  ba /= b.length || 1;
  return (ab + ba) / 2;
}

// Penugasan minimum (Hungarian) untuk matriks biaya n x m.
function hungarian(cost: number[][]): number {
  const n = cost.length;
  const m = cost[0].length;
  const u = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(m + 1).fill(0);
  const p = new Array<number>(m + 1).fill(0);
  const way = new Array<number>(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array<number>(m + 1).fill(Infinity);
    const used = new Array<boolean>(m + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) {
          minv[j] = cur;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0);
  }
  let total = 0;
  for (let j = 1; j <= m; j++) {
    if (p[j] !== 0) total += cost[p[j] - 1][j - 1];
  }
  return total;
}

// Jarak visual dua gambar kanji, gabungan dua ukuran:
// 1. tiap goresan dicarikan goresan lawan terdekat (tahan terhadap goresan
//    yang tersambung/terpecah dan bentuk yang agak meleset);
// 2. pemasangan goresan satu-satu (Hungarian) supaya goresan yang hanya
//    "kebetulan dekat" tidak bisa dipakai berulang oleh banyak goresan.
// Jarak tiap pasangan goresan menggabungkan posisi di gambar dan bentuk
// intrinsik goresannya, jadi pergeseran/perbedaan panjang tidak langsung
// membuat goresan dengan bentuk sama dianggap tidak cocok.
// Keduanya tidak peduli urutan dan arah goresan.
function visualCost(user: PreparedMatch, target: PreparedMatch): number {
  const nU = user.points.length;
  const nT = target.points.length;
  if (!nU || !nT) return 1;
  const dist: number[][] = [];
  const nearestU = new Array<number>(nU).fill(Infinity);
  const nearestT = new Array<number>(nT).fill(Infinity);
  for (let i = 0; i < nU; i++) {
    const row = new Array<number>(nT);
    for (let j = 0; j < nT; j++) {
      const d =
        strokeDistance(user.points[i], target.points[j]) +
        SHAPE_WEIGHT * strokeDistance(user.shapes[i], target.shapes[j]);
      row[j] = d;
      if (d < nearestU[i]) nearestU[i] = d;
      if (d < nearestT[j]) nearestT[j] = d;
    }
    dist.push(row);
  }
  const avgU = nearestU.reduce((a, b) => a + b, 0) / nU;
  const avgT = nearestT.reduce((a, b) => a + b, 0) / nT;
  const nearest = (avgU + avgT) / 2;

  const size = nU + nT;
  const cost: number[][] = [];
  for (let i = 0; i < size; i++) {
    const row = new Array<number>(size).fill(0);
    if (i < nU) {
      for (let j = 0; j < nT; j++) row[j] = dist[i][j];
      for (let j = nT; j < size; j++) row[j] = ASSIGN_MISS_COST;
    } else {
      for (let j = 0; j < nT; j++) row[j] = ASSIGN_MISS_COST;
    }
    cost.push(row);
  }
  const assigned = hungarian(cost) / Math.max(nU, nT);

  const countDiff = Math.abs(nU - nT) / Math.max(nU, nT);
  return (
    (1 - ASSIGN_WEIGHT) * nearest +
    ASSIGN_WEIGHT * assigned +
    STROKE_COUNT_PENALTY * countDiff
  );
}

function confidenceOf(cost: number): number {
  return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-cost * 8))));
}

function boundsOf(points: Pt[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return {
    w: maxX - minX,
    h: maxY - minY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

// Jarak titik ke ruas garis, dipakai untuk mengukur goyangan garis.
function pointSegmentDistance(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (!lenSq) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq)
  );
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Nilai kerapian (0–100): garis stabil (tidak gemetar) dan proporsi, ukuran,
// serta posisi gambar sesuai kanji contoh di kanvas.
function neatnessOf(strokes: Pt[][], item: Kanji): number {
  const all = strokes.flat();
  if (!all.length) return 0;
  const userBox = boundsOf(all);
  const targetBox = boundsOf(item.m.flat() as Pt[]);
  const userMax = Math.max(userBox.w, userBox.h) || 1;
  const targetMax = Math.max(targetBox.w, targetBox.h) || 1;

  let devSum = 0;
  let devCount = 0;
  for (const stroke of strokes) {
    if (stroke.length < 5) continue;
    for (let i = 2; i < stroke.length - 2; i++) {
      devSum += pointSegmentDistance(stroke[i], stroke[i - 2], stroke[i + 2]);
      devCount++;
    }
  }
  const jitter = devCount ? devSum / devCount / userMax : 0;
  const smooth = Math.exp(-jitter * 80);

  const aspectDiff = Math.abs(
    Math.log((userBox.w || 1) / (userBox.h || 1)) -
      Math.log((targetBox.w || 1) / (targetBox.h || 1))
  );
  const sizeDiff = Math.abs(Math.log(userMax / targetMax));
  const centerDiff =
    Math.hypot(userBox.cx - targetBox.cx, userBox.cy - targetBox.cy) /
    targetMax;
  const layout = Math.exp(
    -(aspectDiff * 2 + sizeDiff * 0.5 + centerDiff * 1.2)
  );

  return Math.round(
    Math.max(0, Math.min(100, (smooth * 0.55 + layout * 0.45) * 100))
  );
}

// Stabilizer: rata-rata bergerak dari beberapa posisi pointer terakhir (yang
// terbaru berbobot paling besar). Getaran kecil hilang, garis tetap dekat
// dengan gerakan sebenarnya. Mouse memakai jendela lebih panjang karena
// getarannya biasanya lebih terasa.
function smoothPointer(history: Pt[], raw: Pt, windowSize: number): Pt {
  history.push(raw);
  if (history.length > windowSize) history.shift();
  let sx = 0;
  let sy = 0;
  let sw = 0;
  for (let i = 0; i < history.length; i++) {
    const w = i + 1;
    sx += history[i][0] * w;
    sy += history[i][1] * w;
    sw += w;
  }
  return [sx / sw, sy / sw];
}

// Ubah titik-titik goresan menjadi path SVG. Goresan satu titik dibuat garis
// pendek ke titik yang sama supaya tetap tampil sebagai titik tinta.
function toPath(points: number[][]): string {
  const pts = points.length === 1 ? [points[0], points[0]] : points;
  return pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");
}

function rankMatch(item: Kanji, q: string): number | null {
  const extras = EXTRA_VOCAB[item.k] ?? [];
  const fields = [
    item.k.toLowerCase(),
    item.word.toLowerCase(),
    item.kana.toLowerCase(),
    item.romaji.toLowerCase(),
    item.arti.toLowerCase(),
  ];
  const extra = extras.flatMap(([word, kana, arti]) => [
    word.toLowerCase(),
    kana.toLowerCase(),
    arti.toLowerCase(),
  ]);
  const all = [...fields, ...extra];
  if (all.some((v) => v === q)) return 0;
  if (all.some((v) => v.startsWith(q))) return 1;
  if (q.includes(item.k)) return 2;
  if (all.some((v) => v.includes(q))) return 2;
  // Bentuk kamus vs bentuk ます: "たべる" → "たべ" cocok dengan たべます,
  // tapi hanya untuk kosakata yang memang diawali kanji yang dicari.
  for (const cut of [1, 2]) {
    if (q.length - cut < 2) continue;
    const stem = q.slice(0, -cut);
    if (fields.some((v) => v.startsWith(stem))) return 2;
    if (
      extras.some(
        ([word, kana]) =>
          word.startsWith(item.k) &&
          (word.toLowerCase().startsWith(stem) ||
            kana.toLowerCase().startsWith(stem)),
      )
    )
      return 2;
  }
  return null;
}

type Suggestion = {
  item: Kanji;
  word: string;
  kana: string;
  arti: string;
};

function bestExtraMatch(item: Kanji, q: string): VocabIndexEntry | null {
  const extras = EXTRA_VOCAB[item.k] ?? [];
  if (!extras.length) return null;
  const tests: Array<(v: string) => boolean> = [
    (v) => v === q,
    (v) => v.startsWith(q),
  ];
  for (const cut of [1, 2]) {
    if (q.length - cut >= 2) {
      const stem = q.slice(0, -cut);
      tests.push((v) => v.startsWith(stem));
    }
  }
  tests.push((v) => v.includes(q));
  for (const test of tests) {
    for (const entry of extras) {
      const vals = [
        entry[0].toLowerCase(),
        entry[1].toLowerCase(),
        entry[2].toLowerCase(),
      ];
      if (vals.some(test)) return entry;
    }
  }
  return null;
}

// Bentuk goresan lengkap (sama dengan data animasi urutan goresan di halaman
// Kosakata) dimuat sekali dari file lokal lewat dynamic import, tanpa fetch.
let strokeMap: Record<string, string[]> | null = null;
let strokeMapPromise: Promise<Record<string, string[]> | null> | null = null;

function loadStrokeMap(): Promise<Record<string, string[]> | null> {
  if (strokeMap) return Promise.resolve(strokeMap);
  if (!strokeMapPromise) {
    strokeMapPromise = import("./kanji-strokes.json")
      .then((mod) => {
        const data = (mod.default ?? mod) as Record<string, string[]>;
        strokeMap = data;
        return data;
      })
      .catch(() => {
        strokeMapPromise = null;
        return null;
      });
  }
  return strokeMapPromise;
}

// undefined = masih memuat, null = gagal dimuat.
function useKanjiStrokes(kanji: string): string[] | null | undefined {
  const [loaded, setLoaded] = useState<{
    k: string;
    strokes: string[] | null;
  } | null>(null);

  useEffect(() => {
    if (strokeMap) return;
    let active = true;
    void loadStrokeMap().then((map) => {
      if (active) setLoaded({ k: kanji, strokes: map?.[kanji] ?? null });
    });
    return () => {
      active = false;
    };
  }, [kanji]);

  if (strokeMap) return strokeMap[kanji] ?? null;
  return loaded && loaded.k === kanji ? loaded.strokes : undefined;
}

export default function KuasPad() {
  const [mode, setMode] = useState<Mode>("latihan");
  const [query, setQuery] = useState("");
  const [item, setItem] = useState<Kanji>(DATA[0]);
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const [drawing, setDrawing] = useState(false);
  const [ghost, setGhost] = useState(0);
  const [grade, setGrade] = useState<{
    score: number;
    orderScore: number;
    neatness: number;
    note: string;
  } | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const autoNextRef = useRef<number | null>(null);
  // Hanya satu jari/pena yang boleh menggambar; sentuhan lain (mis. telapak
  // tangan) diabaikan supaya tidak jadi goresan tambahan.
  const activePointerRef = useRef<number | null>(null);
  // Riwayat posisi pointer terakhir untuk stabilizer (meredam getaran).
  const smoothPointerRef = useRef<Pt[]>([]);

  const strokePaths = useKanjiStrokes(item.k);

  const cancelAutoNext = () => {
    if (autoNextRef.current !== null) {
      window.clearTimeout(autoNextRef.current);
      autoNextRef.current = null;
    }
  };

  // Kanji pertama dipilih acak di klien (bukan saat render awal) supaya tidak
  // bentrok dengan hasil render server dan selalu mengikuti bab yang terbuka.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItem((current) => pickRandomKanji(current.k));
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (autoNextRef.current !== null) {
        window.clearTimeout(autoNextRef.current);
        autoNextRef.current = null;
      }
    };
  }, []);

  const resetFeedback = () => {
    setGrade(null);
    setGhost(0);
    setCandidates([]);
    setPicked(null);
    setSearched(false);
    setAnimKey(0);
  };

  const clearDrawing = () => {
    cancelAutoNext();
    setStrokes([]);
    resetFeedback();
  };

  const pickItem = (next: Kanji) => {
    setItem(next);
    setQuery("");
    clearDrawing();
  };

  const showStrokeOrder = () => {
    cancelAutoNext();
    setGhost((g) => g + 1);
  };

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    clearDrawing();
  };

  // Saran kanji dari daftar kosakata, hanya muncul setelah pengguna mengetik.
  const filtered = useMemo<Suggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DATA.map((item) => {
      const rank = rankMatch(item, q);
      if (rank == null) return null;
      const extra = bestExtraMatch(item, q);
      return {
        rank,
        item,
        word: extra ? extra[0] : item.word,
        kana: extra ? extra[1] : item.kana,
        arti: extra ? extra[2] : item.arti,
      };
    })
      .filter(
        (x): x is Suggestion & { rank: number } => x != null,
      )
      .sort((a, b) => a.rank - b.rank)
      .slice(0, MAX_SUGGESTIONS)
      .map(({ item, word, kana, arti }) => ({ item, word, kana, arti }));
  }, [query]);

  const runSearch = useCallback((source: Pt[][]) => {
    if (!source.length) return;
    const user = prepareMatch(source);

    const ranked: Candidate[] = DATA.map((k) => {
      const cost = visualCost(user, matchReference(k));
      return { item: k, cost, confidence: confidenceOf(cost) };
    }).sort((a, b) => a.cost - b.cost);

    // Cocokkan juga gambar ke radikal/bagian kanji (mis. gambar 金
    // memunculkan 金 plus 銀, 鉄, 鏡 yang memakai 金 sebagai radikal), lalu
    // gabungkan dengan hasil kanji utuh dalam satu daftar berurutan skor.
    const merged = new Map<string, { item: Kanji; cost: number }>();
    for (const candidate of ranked) {
      merged.set(candidate.item.k, {
        item: candidate.item,
        cost: candidate.cost,
      });
    }
    const index = getRadicalIndex();
    const strokeCount = user.points.length;
    for (const count of [strokeCount - 1, strokeCount, strokeCount + 1]) {
      for (const entry of index.get(count) ?? []) {
        const cost = visualCost(user, entry.match) + COMPONENT_MATCH_PENALTY;
        const prev = merged.get(entry.item.k);
        if (!prev || cost < prev.cost) {
          merged.set(entry.item.k, { item: entry.item, cost });
        }
      }
    }
    const combined: Candidate[] = [...merged.values()]
      .map(({ item, cost }) => ({
        item,
        cost,
        confidence: confidenceOf(cost),
      }))
      .sort((a, b) => a.cost - b.cost);

    const bestCost = combined[0]?.cost ?? Infinity;
    const cutoff = Math.min(
      MAX_MATCH_COST,
      bestCost * RELATIVE_MATCH_FACTOR + RELATIVE_MATCH_MARGIN
    );
    const visible = combined
      .filter((candidate) => candidate.cost <= cutoff)
      .slice(0, MAX_CANDIDATES);

    setCandidates(visible);
    setPicked(visible[0]?.item.k ?? null);
    setAnimKey(0);
    setSearched(true);
  }, []);

  // Di mode "Kanji apa ini?", daftar kanji mirip muncul otomatis setelah
  // goresan selesai dibuat (atau setelah goresan terakhir diurungkan).
  useEffect(() => {
    if (mode !== "cari" || drawing || strokes.length === 0) return;
    const id = window.setTimeout(() => runSearch(strokes), 200);
    return () => window.clearTimeout(id);
  }, [mode, drawing, strokes, runSearch]);

  const point = (e: PointerEvent<SVGSVGElement>): Pt => {
    const box = e.currentTarget.getBoundingClientRect();
    return [
      ((e.clientX - box.left) / box.width) * VIEW_SIZE,
      ((e.clientY - box.top) / box.height) * VIEW_SIZE,
    ];
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Pointer sintetis atau sudah dilepas: lanjut tanpa capture.
    }
    const p = point(e);
    smoothPointerRef.current = [p];
    resetFeedback();
    setStrokes((all) => [...all, [p]]);
    setDrawing(true);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing || activePointerRef.current !== e.pointerId) return;
    cancelAutoNext();
    const raw = point(e);
    const history = smoothPointerRef.current;
    const windowSize = e.pointerType === "mouse" ? 5 : 3;
    const p = smoothPointer(history, raw, windowSize);
    setStrokes((all) => {
      const last = all[all.length - 1];
      if (!last) return all;
      const stored = last[last.length - 1];
      if (Math.hypot(p[0] - stored[0], p[1] - stored[1]) < 3.3) return all;
      return [...all.slice(0, -1), [...last, p]];
    });
  };

  const endDrawing = (e: PointerEvent<SVGSVGElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    smoothPointerRef.current = [];
    if (!drawing) return;
    setDrawing(false);
    // Ketukan tanpa gerakan (mis. jari tersenggol) bukan goresan; buang supaya
    // tidak ikut dihitung saat dinilai.
    setStrokes((all) => {
      const last = all[all.length - 1];
      return last && last.length === 1 ? all.slice(0, -1) : all;
    });
  };

  const undo = () => {
    if (!strokes.length) return;
    cancelAutoNext();
    setStrokes(strokes.slice(0, -1));
    resetFeedback();
  };

  // Penilaian: urutan & arah goresan serta kerapian garis dinilai.
  const gradeDrawing = () => {
    if (!strokes.length) return;
    const user = normalize(strokes);
    const target = reference(item);
    const errors = user.map((s, i) => (target[i] ? dist(s, target[i]) : 1));
    const n = Math.max(user.length, target.length);
    const total =
      errors.reduce((a, b) => a + b, 0) +
      Math.max(0, target.length - user.length);
    const orderScore = Math.max(
      0,
      Math.round(100 - Math.max(0, total / n - 0.05) * 320)
    );
    const neatness = neatnessOf(strokes, item);
    const score = Math.round(orderScore * 0.7 + neatness * 0.3);
    const wrong = errors.findIndex((e) => e > 0.2);
    let note: string;
    if (user.length !== target.length) {
      note = `Jumlah goresan kamu ${user.length}, seharusnya ${target.length}.`;
      if (user.length > target.length) {
        // Goresan yang nyaris sama persis dengan goresan sebelumnya biasanya
        // tergambar dua kali tanpa disadari.
        const duplicate = user.findIndex(
          (s, i) => i > 0 && dist(s, user[i - 1]) < 0.05
        );
        if (duplicate > 0) {
          note += ` Goresan ke-${duplicate + 1} tampaknya sama dengan goresan ke-${duplicate} (tergambar dua kali).`;
        }
      }
    } else if (wrong >= 0) {
      note = `Periksa goresan ke-${wrong + 1}: letak, urutan, atau arahnya.`;
    } else if (neatness < 60) {
      note = "Urutan dan arah goresan sudah sesuai, tapi garisnya masih kurang rapi.";
    } else {
      note = "Urutan, arah, dan kerapian goresan sudah sesuai.";
    }

    const passed = score >= 70 && user.length === target.length && wrong < 0;
    let pendingServerReward = false;
    if (passed) {
      if (isServerEconomyActive()) {
        pendingServerReward = true;
      } else {
        const day = new Date().toLocaleDateString("sv-SE");
        if (awardXpOnce(`kuas:${day}:${item.k}`, VOCAB_PRACTICE_XP)) {
          note += ` +${VOCAB_PRACTICE_XP} EXP.`;
        }
      }
    }

    setGrade({ score, orderScore, neatness, note });
    setGhost((g) => g + 1);

    if (pendingServerReward) {
      void claimServerKuas(item.k)
        .then((result) => {
          if (!result.granted) return;
          setGrade((current) =>
            current && current.note === note
              ? {
                  ...current,
                  note: `${current.note} +${VOCAB_PRACTICE_XP} EXP.`,
                }
              : current
          );
        })
        .catch((error) => {
          console.error("Gagal mencatat hadiah Latihan kuas:", error);
        });
    }

    // Jawaban benar: beri jeda agar hasil dan EXP terlihat serta animasi
    // urutan goresan selesai dulu, lalu otomatis lanjut ke kanji acak
    // berikutnya dari bab yang sudah terbuka.
    if (passed) {
      cancelAutoNext();
      const ghostMs =
        Math.max(0, item.m.length - 1) * GHOST_STEP_MS +
        GHOST_SHOW_MS +
        GHOST_HOLD_MS;
      autoNextRef.current = window.setTimeout(() => {
        autoNextRef.current = null;
        pickItem(pickRandomKanji(item.k));
      }, Math.max(AUTO_NEXT_MS, ghostMs));
    }
  };

  const pickedItem = useMemo(
    () => DATA.find((k) => k.k === picked) ?? null,
    [picked]
  );

  const hasQuery = query.trim().length > 0;

  return (
    <>
      <div className="kuas-tabs" role="group" aria-label="Mode latihan">
        <button
          type="button"
          aria-pressed={mode === "latihan"}
          onClick={() => switchMode("latihan")}
        >
          <Sparkles size={15} aria-hidden="true" />
          Latihan menulis
        </button>
        <button
          type="button"
          aria-pressed={mode === "cari"}
          onClick={() => switchMode("cari")}
        >
          <ScanSearch size={15} aria-hidden="true" />
          Kanji apa ini?
        </button>
      </div>

      <section className="kuas-layout" aria-label="Area latihan kuas">
        <div className="kuas-card kuas-draw">
          <div className="kuas-card__head">
            <h2>
              {mode === "latihan"
                ? "Tulis kanji yang kamu pilih"
                : "Gambar kanji yang kamu lihat"}
            </h2>
          </div>

          {mode === "latihan" && (
            <>
              <div className="kuas-search-box">
                <label className="kuas-search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari kanji, arti, atau bacaan…"
                    aria-label="Cari kanji untuk dilatih"
                    autoComplete="off"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Hapus pencarian"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </label>

                {hasQuery && (
                  <div className="kuas-search-drop">
                    {filtered.length > 0 ? (
                      <ul
                        className="kuas-candidates kuas-suggestions"
                        aria-label="Saran kanji"
                      >
                        {filtered.map((k) => (
                          <li key={k.item.k}>
                            <button
                              type="button"
                              aria-pressed={item.k === k.item.k}
                              onClick={() => pickItem(k.item)}
                            >
                              <span
                                className="kuas-candidate__kanji font-mincho"
                                aria-hidden="true"
                              >
                                {k.item.k}
                              </span>
                              <span className="kuas-candidate__text">
                                <span className="kuas-candidate__word">
                                  <span className="kuas-word__kanji font-mincho">
                                    {k.word}
                                  </span>
                                  <span className="kuas-word__kana">
                                    {k.kana}
                                  </span>
                                </span>
                                <small>{k.arti}</small>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="kuas-empty">
                        Tidak ada kanji yang cocok dengan &ldquo;{query.trim()}
                        &rdquo;. Coba kata lain.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {!hasQuery && (
                <p className="kuas-search-hint">
                  Ketik kanji, arti, atau bacaan untuk melihat saran. Tanpa
                  memilih, kanji acak dari bab yang sudah terbuka yang
                  ditampilkan.
                </p>
              )}
            </>
          )}

          <div className="kuas-paper-wrap">
            <div className="kuas-paper-frame">
              <svg
                viewBox="0 0 1024 1024"
                className="kuas-paper"
                aria-label="Area menulis kanji"
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={endDrawing}
                onPointerCancel={endDrawing}
              >
                <path className="kuas-grid" d="M512 0V1024M0 512H1024" />

                {mode === "latihan" && !ghost && strokePaths && (
                  <g transform="translate(0 900) scale(1 -1)">
                    {strokePaths.map((d, i) => (
                      <path key={i} d={d} className="kuas-guide" />
                    ))}
                  </g>
                )}
                {mode === "latihan" && !ghost && strokePaths === null && (
                  <text
                    x="512"
                    y="512"
                    className="kuas-guide-text font-mincho"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {item.k}
                  </text>
                )}

                {strokes.map((s, i) => (
                  <path key={i} d={toPath(s)} className="kuas-ink" />
                ))}

                {mode === "latihan" && ghost > 0 && strokePaths && (
                  <g key={ghost}>
                    <g transform="translate(0 900) scale(1 -1)">
                      {strokePaths.map((d, i) => (
                        <path
                          key={i}
                          d={d}
                          className="kuas-ghost"
                          style={{
                            animationDelay: `${i * (GHOST_STEP_MS / 1000)}s`,
                          }}
                        />
                      ))}
                    </g>
                    {item.m.map((pts, i) => {
                      const [x, y] = pts[0];
                      return (
                        <text
                          key={i}
                          x={x}
                          y={y}
                          className="kuas-num"
                          style={{
                            animationDelay: `${
                              i * (GHOST_STEP_MS / 1000) + 0.12
                            }s`,
                          }}
                        >
                          {i + 1}
                        </text>
                      );
                    })}
                  </g>
                )}
              </svg>
              {!strokes.length && (
                <p className="kuas-paper-hint" aria-hidden="true">
                  {mode === "latihan" ? `Tulis ${item.k} di sini` : "Tulis kanji di sini"}
                </p>
              )}
            </div>

            <div className="kuas-actions">
              <button type="button" onClick={undo} disabled={!strokes.length}>
                <Undo2 size={15} aria-hidden="true" />
                Urungkan
              </button>
              <button
                type="button"
                onClick={clearDrawing}
                disabled={!strokes.length}
              >
                <Eraser size={15} aria-hidden="true" />
                Hapus
              </button>
              {mode === "latihan" ? (
                <>
                  <button
                    type="button"
                    className="kuas-go"
                    onClick={gradeDrawing}
                    disabled={!strokes.length}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    Nilai
                  </button>
                  <button
                    type="button"
                    onClick={showStrokeOrder}
                    disabled={!strokePaths}
                  >
                    <Eye size={15} aria-hidden="true" />
                    Lihat urutan
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="kuas-go"
                  onClick={() => runSearch(strokes)}
                  disabled={!strokes.length}
                >
                  <ScanSearch size={15} aria-hidden="true" />
                  Cari kanji
                </button>
              )}
            </div>

            {mode === "latihan" && grade && (
              <div
                className={
                  grade.score >= 70 ? "kuas-result is-good" : "kuas-result"
                }
                role="status"
              >
                <strong>{grade.score}</strong>
                <div className="kuas-result__text">
                  <p>{grade.note}</p>
                  <p className="kuas-result__meta">
                    Urutan &amp; bentuk {grade.orderScore} · Kerapian{" "}
                    {grade.neatness}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="kuas-card kuas-info" aria-label="Detail kanji">
          {mode === "latihan" ? (
            <KanjiDetail item={item} />
          ) : pickedItem ? (
            <>
              <p className="sr-only" role="status">
                {candidates.length} kanji ditemukan.
              </p>
              <div className="kuas-card__head">
                <h2>Kanji yang mirip</h2>
              </div>
              <CandidateList
                items={candidates}
                picked={picked}
                onPick={(key) => {
                  setPicked(key);
                  setAnimKey(0);
                }}
              />
              <div className="kuas-detail-wrap">
                <KanjiDetail
                  item={pickedItem}
                  preview={{
                    animKey,
                    onPlay: () => setAnimKey((k) => k + 1),
                  }}
                />
              </div>
            </>
          ) : (
            <div className="kuas-info-empty">
              <span aria-hidden="true" className="font-mincho">
                ？
              </span>
              <h2>Kanji apa ini?</h2>
              <p>
                {searched
                  ? "Belum ada kanji yang cocok. Coba gambar ulang dengan goresan yang lebih jelas."
                  : "Gambar kanji yang kamu lihat di kanvas. Setelah selesai, daftar kanji paling mirip akan muncul di sini lengkap dengan arti dan cara bacanya."}
              </p>
            </div>
          )}
        </aside>
      </section>
    </>
  );
}

function CandidateList({
  items,
  picked,
  onPick,
}: {
  items: Candidate[];
  picked: string | null;
  onPick: (key: string) => void;
}) {
  return (
    <ul className="kuas-candidates">
      {items.map((c) => (
        <li key={c.item.k}>
          <button
            type="button"
            aria-pressed={picked === c.item.k}
            onClick={() => onPick(c.item.k)}
          >
            <span
              className="kuas-candidate__kanji font-mincho"
              aria-hidden="true"
            >
              {c.item.k}
            </span>
            <span className="kuas-candidate__text">
              <strong>{c.item.arti}</strong>
              <small>
                <span className="kuas-word__kanji font-mincho">
                  {c.item.word}
                </span>
                <span className="kuas-word__kana">{c.item.kana}</span>
              </small>
            </span>
            <span className="kuas-candidate__score">{c.confidence}%</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function KanjiDetail({
  item,
  preview,
}: {
  item: Kanji;
  preview?: { animKey: number; onPlay: () => void };
}) {
  const reading = [item.kana, item.romaji].filter(Boolean).join(" · ");
  const previewStrokes = useKanjiStrokes(item.k);

  return (
    <article className="kuas-detail">
      <div className="kuas-detail__top">
        <span className="kuas-detail__kanji font-mincho" aria-hidden="true">
          {item.k}
        </span>
        <div className="kuas-detail__head">
          <p className="kuas-kicker">
            {preview ? "KANJI TERPILIH" : "KANJI LATIHAN"}
          </p>
          <h2 className="font-mincho">{item.word}</h2>
          <p className="kuas-detail__reading">{reading || "—"}</p>
          <p className="kuas-detail__arti">{item.arti}</p>
        </div>
      </div>

      {preview && (
        <div className="kuas-preview">
          <svg
            viewBox="0 0 1024 1024"
            role="img"
            aria-label={`Bentuk kanji ${item.k}`}
          >
            <path className="kuas-grid" d="M512 0V1024M0 512H1024" />
            {previewStrokes ? (
              <>
                <g transform="translate(0 900) scale(1 -1)">
                  {previewStrokes.map((d, i) => (
                    <path key={i} d={d} className="kuas-preview__base" />
                  ))}
                </g>
                {preview.animKey > 0 && (
                  <g key={preview.animKey}>
                    <g transform="translate(0 900) scale(1 -1)">
                      {previewStrokes.map((d, i) => (
                        <path
                          key={i}
                          d={d}
                          className="kuas-ghost"
                          style={{ animationDelay: `${i * 0.45}s` }}
                        />
                      ))}
                    </g>
                    {item.m.map((pts, i) => {
                      const [x, y] = pts[0];
                      return (
                        <text
                          key={i}
                          x={x}
                          y={y}
                          className="kuas-num"
                          style={{ animationDelay: `${i * 0.45 + 0.12}s` }}
                        >
                          {i + 1}
                        </text>
                      );
                    })}
                  </g>
                )}
              </>
            ) : (
              <text
                x="512"
                y="512"
                className="kuas-guide-text font-mincho"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {item.k}
              </text>
            )}
          </svg>
          <button
            type="button"
            onClick={preview.onPlay}
            disabled={!previewStrokes}
          >
            <Eye size={15} aria-hidden="true" />
            Lihat urutan goresan
          </button>
        </div>
      )}

      <dl className="kuas-detail__list">
        <div className="is-wide">
          <dt>Contoh di kosakata</dt>
          <dd className="kuas-example">
            <span className="kuas-word__kanji font-mincho">{item.word}</span>
            <span className="kuas-word__kana">{item.kana}</span>
            <span className="kuas-example__bab">Bab {item.bab}</span>
          </dd>
        </div>
        <div>
          <dt>Arti</dt>
          <dd>{item.arti}</dd>
        </div>
        <div>
          <dt>Cara baca</dt>
          <dd>{item.kana || "—"}</dd>
        </div>
        <div>
          <dt>Romaji</dt>
          <dd>{item.romaji || "—"}</dd>
        </div>
        <div>
          <dt>Jumlah goresan</dt>
          <dd>{item.m.length}</dd>
        </div>
      </dl>
    </article>
  );
}
