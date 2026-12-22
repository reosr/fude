"use client";

import { useState } from "react";
import type { PointerEvent } from "react";
import { awardXpOnce, VOCAB_PRACTICE_XP } from "@/lib/gamification";
import DATA from "./kanji-n5.json";

type Kanji = (typeof DATA)[number];
type Pt = [number, number];
const STEPS = 16;

// Titik berjarak sama di sepanjang garis.
function resample(line: Pt[]): Pt[] {
  const len = [0];
  for (let i = 1; i < line.length; i++)
    len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  let j = 1;
  return Array.from({ length: STEPS }, (_, k) => {
    const d = (len[len.length - 1] * k) / (STEPS - 1);
    while (j < len.length - 1 && len[j] < d) j++;
    const a = line[j - 1], b = line[j] ?? a;
    const t = (d - len[j - 1]) / (len[j] - len[j - 1] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

// Samakan posisi dan ukuran, tanpa mengubah perbandingan lebar dan tinggi.
function normalize(strokes: Pt[][]): Pt[][] {
  const all = strokes.flat();
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const scale = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return strokes.map((s) => resample(s).map(([x, y]) => [(x - cx) / scale, (y - cy) / scale]));
}

const dist = (a: Pt[], b: Pt[]) =>
  a.reduce((sum, p, i) => sum + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / STEPS;
const loose = (a: Pt[], b: Pt[]) => Math.min(dist(a, b), dist(a, [...b].reverse()));

const cache = new Map<string, Pt[][]>();
function reference(item: Kanji) {
  let found = cache.get(item.k);
  if (!found) {
    found = normalize(
      item.s.map((d) => {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        const total = path.getTotalLength();
        return Array.from({ length: 24 }, (_, i): Pt => {
          const p = path.getPointAtLength((total * i) / 23);
          return [p.x, p.y];
        });
      })
    );
    cache.set(item.k, found);
  }
  return found;
}

// Pengenalan: urutan dan arah goresan bebas. Makin kecil makin mirip.
function cost(user: Pt[][], target: Pt[][]) {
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

export default function BrushPad() {
  const [mode, setMode] = useState<"latihan" | "cari">("latihan");
  const [item, setItem] = useState<Kanji>(DATA[0]);
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const [drawing, setDrawing] = useState(false);
  const [result, setResult] = useState("");
  const [found, setFound] = useState<Kanji[]>([]);
  const [ghost, setGhost] = useState(0);

  const clear = () => { setStrokes([]); setResult(""); setFound([]); setGhost(0); };
  const choose = (next: Kanji) => { setItem(next); clear(); };

  const point = (e: PointerEvent<SVGSVGElement>): Pt => {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 109, ((e.clientY - box.top) / box.height) * 109];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    setStrokes((all) => [...all, [p]]);
    setDrawing(true);
    setFound([]);
    setResult("");
    setGhost(0);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    const p = point(e);
    setStrokes((all) => [...all.slice(0, -1), [...all[all.length - 1], p]]);
  };

  const search = () => {
    const user = normalize(strokes);
    const ranked = DATA.map((k) => ({ k, c: cost(user, reference(k)) })).sort((a, b) => a.c - b.c);
    const near = ranked.filter((r) => r.c < 0.25).slice(0, 5).map((r) => r.k);
    setFound(near);
    if (near.length) setItem(near[0]);
    setResult(near.length ? "Kemungkinan kanji yang kamu gambar:" : "Belum ditemukan. Daftar ini baru memuat kanji dasar.");
  };

  // Penilaian: urutan dan arah goresan ikut diperiksa.
  const grade = () => {
    const user = normalize(strokes);
    const target = reference(item);
    const errors = user.map((s, i) => (target[i] ? dist(s, target[i]) : 1));
    const n = Math.max(user.length, target.length);
    const total = errors.reduce((a, b) => a + b, 0) + Math.max(0, target.length - user.length);
    const score = Math.max(0, Math.round(100 - Math.max(0, total / n - 0.05) * 320));
    const wrong = errors.findIndex((e) => e > 0.2);
    let note =
      user.length !== target.length
        ? `Jumlah goresan kamu ${user.length}, seharusnya ${target.length}.`
        : wrong >= 0
          ? `Periksa goresan ke-${wrong + 1}: letak, urutan, atau arahnya.`
          : "Urutan dan arah goresan sudah sesuai.";
    if (score >= 70 && user.length === target.length && wrong < 0) {
      const day = new Date().toLocaleDateString("sv-SE");
      if (awardXpOnce(`kuas:${day}:${item.k}`, VOCAB_PRACTICE_XP)) note += ` +${VOCAB_PRACTICE_XP} EXP.`;
    }
    setResult(`Nilai ${score}. ${note}`);
    setGhost((g) => g + 1);
  };

  return (
    <section className="ps-panel ps-brush">
      <h3>Latihan kuas</h3>
      <div className="ps-actions">
        {(["latihan", "cari"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); clear(); }}>
            {m === "latihan" ? "Latihan menulis" : "Kanji apa ini?"}
          </button>
        ))}
      </div>

      {mode === "latihan" && (
        <div className="ps-picker">
          {DATA.map((k) => (
            <button key={k.k} type="button" aria-pressed={item.k === k.k} title={k.arti} onClick={() => choose(k)}>
              {k.k}
            </button>
          ))}
        </div>
      )}

      <div className="ps-work">
        <div>
          <svg
            viewBox="0 0 109 109"
            className="ps-paper"
            aria-label="Area menulis kanji"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={() => setDrawing(false)}
            onPointerCancel={() => setDrawing(false)}
          >
            <path className="ps-grid" d="M54.5 0V109M0 54.5H109" />
            {mode === "latihan" && !ghost && item.s.map((d) => <path key={d} d={d} className="ps-guide" />)}
            {strokes.map((s, i) => (
              <polyline key={i} className="ps-ink" points={(s.length > 1 ? s : [s[0], s[0]]).join(" ")} />
            ))}
            {ghost > 0 && (
              <g key={ghost}>
                {item.s.map((d, i) => {
                  const [, x, y] = d.match(/^M\s*([\d.]+)[, ]([\d.]+)/) ?? [];
                  const style = { animationDelay: `${i * 0.7}s` };
                  return (
                    <g key={d}>
                      <path d={d} pathLength={1} className="ps-ghost" style={style} />
                      <text x={x} y={y} className="ps-num" style={style}>{i + 1}</text>
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
          <div className="ps-actions">
            <button type="button" onClick={() => { setStrokes(strokes.slice(0, -1)); setGhost(0); }}>Urungkan</button>
            <button type="button" onClick={clear}>Hapus</button>
            <button type="button" className="ps-go" disabled={!strokes.length} onClick={mode === "latihan" ? grade : search}>
              {mode === "latihan" ? "Nilai" : "Cari"}
            </button>
            {mode === "latihan" && (
              <button type="button" onClick={() => setGhost((g) => g + 1)}>Lihat urutan</button>
            )}
          </div>
          <p aria-live="polite">{result}</p>
          {found.length > 0 && (
            <div className="ps-actions">
              {found.map((k) => (
                <button key={k.k} type="button" aria-pressed={item.k === k.k} onClick={() => setItem(k)}>{k.k}</button>
              ))}
            </div>
          )}
        </div>

        {(mode === "latihan" || found.length > 0) && (
          <dl className="ps-detail">
            <strong>{item.k}</strong>
            <dt>Arti</dt><dd>{item.arti}</dd>
            <dt>On'yomi</dt><dd>{item.on}</dd>
            <dt>Kun'yomi</dt><dd>{item.kun}</dd>
            <dt>Contoh</dt><dd>{item.contoh}</dd>
            <dt>Goresan</dt><dd>{item.s.length}</dd>
          </dl>
        )}
      </div>
      <small>Data goresan: KanjiVG © Ulrich Apel, lisensi CC BY-SA 3.0.</small>
    </section>
  );
}