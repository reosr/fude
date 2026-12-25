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
import kanjiData from "./kanji-vocab.json";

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

const DATA = kanjiData as Kanji[];
const STEPS = 16;
const VIEW_SIZE = 1024;
const MAX_CANDIDATES = 6;
const MAX_SUGGESTIONS = 24;
const SHORTLIST_SIZE = 80;
const MISS_COST = 0.5;
// Jeda sebelum pindah otomatis ke kanji berikutnya setelah jawaban benar.
const AUTO_NEXT_MS = 2000;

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
function resample(line: Pt[]): Pt[] {
  const len = [0];
  for (let i = 1; i < line.length; i++)
    len.push(
      len[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])
    );
  let j = 1;
  return Array.from({ length: STEPS }, (_, k) => {
    const d = (len[len.length - 1] * k) / (STEPS - 1);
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

const dist = (a: Pt[], b: Pt[]) =>
  a.reduce((sum, p, i) => sum + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) /
  STEPS;
const loose = (a: Pt[], b: Pt[]) => Math.min(dist(a, b), dist(a, [...b].reverse()));

const cache = new Map<string, Pt[][]>();
function reference(item: Kanji) {
  let found = cache.get(item.k);
  if (!found) {
    found = normalize(item.m as Pt[][]);
    cache.set(item.k, found);
  }
  return found;
}

// Perkiraan kasar untuk menyaring kandidat dengan cepat.
function coarseCost(user: Pt[][], target: Pt[][]): number {
  const free = [...target];
  let sum = 0;
  for (const stroke of user) {
    if (!free.length) break;
    const all = free.map((t) => loose(stroke, t));
    const best = Math.min(...all);
    free.splice(all.indexOf(best), 1);
    sum += best;
  }
  const n = Math.max(user.length, target.length);
  return (sum + Math.abs(user.length - target.length) * 0.35) / n;
}

// Jarak dua goresan tanpa peduli titik mulai, arah, atau panjang goresan.
function chamfer(a: Pt[], b: Pt[]): number {
  let ab = 0;
  for (const p of a) {
    let best = Infinity;
    for (const q of b) {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best) best = d;
    }
    ab += best;
  }
  let ba = 0;
  for (const q of b) {
    let best = Infinity;
    for (const p of a) {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best) best = d;
    }
    ba += best;
  }
  return (ab / a.length + ba / b.length) / 2;
}

// Jumlah biaya minimum memasangkan goresan user dengan goresan kanji target.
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

// Biaya pencocokan halus: pasangkan tiap goresan ke goresan target terdekat
// (boleh tidak berpasangan dengan biaya penalti), lalu bagi rata.
function refinedCost(user: Pt[][], target: Pt[][]): number {
  const nU = user.length;
  const nT = target.length;
  const size = nU + nT;
  const matrix = Array.from({ length: size }, () =>
    new Array<number>(size).fill(0)
  );

  for (let i = 0; i < nU; i++) {
    for (let j = 0; j < nT; j++) matrix[i][j] = chamfer(user[i], target[j]);
    for (let j = nT; j < size; j++) matrix[i][j] = MISS_COST;
  }
  for (let i = nU; i < size; i++) {
    for (let j = 0; j < nT; j++) matrix[i][j] = MISS_COST;
  }

  return hungarian(matrix) / Math.max(nU, nT);
}

function confidenceOf(cost: number): number {
  return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-cost * 8))));
}

// Ubah titik-titik goresan menjadi path SVG. Goresan satu titik dibuat garis
// pendek ke titik yang sama supaya tetap tampil sebagai titik tinta.
function toPath(points: number[][]): string {
  const pts = points.length === 1 ? [points[0], points[0]] : points;
  return pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");
}

function rankMatch(item: Kanji, q: string): number {
  const fields = [
    item.k.toLowerCase(),
    item.word.toLowerCase(),
    item.kana.toLowerCase(),
    item.romaji.toLowerCase(),
    item.arti.toLowerCase(),
  ];
  if (fields.some((v) => v === q)) return 0;
  if (fields.some((v) => v.startsWith(q))) return 1;
  if ([fields[1], fields[2], fields[3]].some((v) => v.includes(q))) return 2;
  return 3;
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
  const [grade, setGrade] = useState<{ score: number; note: string } | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const autoNextRef = useRef<number | null>(null);
  // Hanya satu jari/pena yang boleh menggambar; sentuhan lain (mis. telapak
  // tangan) diabaikan supaya tidak jadi goresan tambahan.
  const activePointerRef = useRef<number | null>(null);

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
    setItem((current) => pickRandomKanji(current.k));
    return () => {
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
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return DATA.filter((k) =>
      [k.k, k.word, k.kana, k.romaji, k.arti].some((value) =>
        value.toLowerCase().includes(q)
      )
    )
      .sort((a, b) => rankMatch(a, q) - rankMatch(b, q))
      .slice(0, MAX_SUGGESTIONS);
  }, [query]);

  const runSearch = useCallback((source: Pt[][]) => {
    if (!source.length) return;
    const user = normalize(source);

    // Saring cepat dulu, lalu hitung kecocokan halus untuk kandidat terdekat.
    const shortlist = DATA.map((k) => ({
      item: k,
      cost: coarseCost(user, reference(k)),
    }))
      .sort((a, b) => a.cost - b.cost)
      .slice(0, SHORTLIST_SIZE);

    const ranked: Candidate[] = shortlist
      .map(({ item: k }) => {
        const cost = refinedCost(user, reference(k));
        return { item: k, cost, confidence: confidenceOf(cost) };
      })
      .sort((a, b) => a.cost - b.cost)
      .slice(0, MAX_CANDIDATES);

    setCandidates(ranked);
    setPicked(ranked[0]?.item.k ?? null);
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
    resetFeedback();
    setStrokes((all) => [...all, [p]]);
    setDrawing(true);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing || activePointerRef.current !== e.pointerId) return;
    cancelAutoNext();
    const p = point(e);
    setStrokes((all) => {
      const last = all[all.length - 1];
      if (!last) return all;
      const prev = last[last.length - 1];
      if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 3.3) return all;
      return [...all.slice(0, -1), [...last, p]];
    });
  };

  const endDrawing = (e: PointerEvent<SVGSVGElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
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

  // Penilaian: urutan dan arah goresan ikut diperiksa.
  const gradeDrawing = () => {
    if (!strokes.length) return;
    const user = normalize(strokes);
    const target = reference(item);
    const errors = user.map((s, i) => (target[i] ? dist(s, target[i]) : 1));
    const n = Math.max(user.length, target.length);
    const total =
      errors.reduce((a, b) => a + b, 0) +
      Math.max(0, target.length - user.length);
    const score = Math.max(
      0,
      Math.round(100 - Math.max(0, total / n - 0.05) * 320)
    );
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
    } else {
      note = "Urutan dan arah goresan sudah sesuai.";
    }

    const passed = score >= 70 && user.length === target.length && wrong < 0;
    if (passed) {
      const day = new Date().toLocaleDateString("sv-SE");
      if (awardXpOnce(`kuas:${day}:${item.k}`, VOCAB_PRACTICE_XP)) {
        note += ` +${VOCAB_PRACTICE_XP} EXP.`;
      }
    }

    setGrade({ score, note });
    setGhost((g) => g + 1);

    // Jawaban benar: beri jeda sebentar agar hasil dan EXP terlihat, lalu
    // otomatis lanjut ke kanji acak berikutnya dari bab yang sudah terbuka.
    if (passed) {
      cancelAutoNext();
      autoNextRef.current = window.setTimeout(() => {
        autoNextRef.current = null;
        pickItem(pickRandomKanji(item.k));
      }, AUTO_NEXT_MS);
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
            <p>
              {mode === "latihan"
                ? "Tulis goresannya di kanvas. Urutan dan arah goresan ikut dinilai; kalau benar, kanji berikutnya dipilih acak dari bab yang sudah terbuka. Mau pilih sendiri? Cari di daftar kosakata."
                : "Tulis kanji yang kamu lihat di kanvas. Daftar kanji yang paling mirip akan muncul di samping, lengkap dengan arti dan cara bacanya."}
            </p>
          </div>

          {mode === "latihan" && (
            <>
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

              {hasQuery ? (
                filtered.length > 0 ? (
                  <ul
                    className="kuas-candidates kuas-suggestions"
                    aria-label="Saran kanji"
                  >
                    {filtered.map((k) => (
                      <li key={k.k}>
                        <button
                          type="button"
                          aria-pressed={item.k === k.k}
                          onClick={() => pickItem(k)}
                        >
                          <span
                            className="kuas-candidate__kanji font-mincho"
                            aria-hidden="true"
                          >
                            {k.k}
                          </span>
                          <span className="kuas-candidate__text">
                            <span className="kuas-candidate__word">
                              <span className="kuas-word__kanji font-mincho">
                                {k.word}
                              </span>
                              <span className="kuas-word__kana">{k.kana}</span>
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
                )
              ) : (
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
                          style={{ animationDelay: `${i * 0.5}s` }}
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
                          style={{ animationDelay: `${i * 0.5 + 0.12}s` }}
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
                <p>{grade.note}</p>
              </div>
            )}
          </div>
        </div>

        <aside className="kuas-card kuas-info" aria-label="Detail kanji">
          {mode === "latihan" ? (
            <KanjiDetail item={item} />
          ) : pickedItem ? (
            <>
              <div className="kuas-card__head">
                <h2>Kanji yang mirip</h2>
                <p>
                  Urut dari yang paling mirip. Pilih kanji untuk melihat arti
                  dan cara bacanya.
                </p>
              </div>
              <p className="sr-only" role="status">
                {candidates.length} kanji mirip ditemukan.
              </p>
              <ul className="kuas-candidates">
                {candidates.map((c) => (
                  <li key={c.item.k}>
                    <button
                      type="button"
                      aria-pressed={picked === c.item.k}
                      onClick={() => {
                        setPicked(c.item.k);
                        setAnimKey(0);
                      }}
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
                          <span className="kuas-word__kana">
                            {c.item.kana}
                          </span>
                        </small>
                      </span>
                      <span className="kuas-candidate__score">
                        {c.confidence}%
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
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
