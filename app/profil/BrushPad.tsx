"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { awardXpOnce, VOCAB_PRACTICE_XP } from "@/lib/gamification";

const KANJI = ["山", "川", "水", "火", "木", "人", "大", "日", "月", "口"];
const SIZE = 300;

export default function BrushPad() {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState("Ikuti bentuk kanji yang samar, lalu tekan Nilai.");
  const kanji = KANJI[index];

  const clear = () => ref.current?.getContext("2d")?.clearRect(0, 0, SIZE, SIZE);
  useEffect(() => {
    clear();
    setResult("Ikuti bentuk kanji yang samar, lalu tekan Nilai.");
  }, [index]);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * SIZE, y: ((e.clientY - box.top) / box.height) * SIZE };
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const from = last.current;
    const ctx = e.currentTarget.getContext("2d");
    if (!from || !ctx) return;
    const to = point(e);
    // Goresan menebal saat pelan dan menipis saat cepat, seperti kuas.
    ctx.lineWidth = Math.max(9, 24 - Math.hypot(to.x - from.x, to.y - from.y));
    ctx.lineCap = "round";
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    last.current = to;
  };

  const grade = () => {
    const drawn = ref.current?.getContext("2d")?.getImageData(0, 0, SIZE, SIZE).data;
    const mask = (extra: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = SIZE;
      const x = c.getContext("2d")!;
      x.font = "230px serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(kanji, SIZE / 2, SIZE / 2);
      x.lineWidth = extra;
      if (extra) x.strokeText(kanji, SIZE / 2, SIZE / 2);
      return x.getImageData(0, 0, SIZE, SIZE).data;
    };
    if (!drawn) return;
    const core = mask(0);
    const wide = mask(24);
    let target = 0, covered = 0, ink = 0, inside = 0;
    for (let i = 3; i < drawn.length; i += 4) {
      if (core[i] > 100) { target++; if (drawn[i] > 100) covered++; }
      if (drawn[i] > 100) { ink++; if (wide[i] > 100) inside++; }
    }
    const score = ink ? Math.round(Math.min(1, (covered / target) * 1.25) * (inside / ink) * 100) : 0;
    if (score < 60) return setResult(`Nilai ${score}. Coba ikuti bentuknya lebih dekat.`);
    const day = new Date().toLocaleDateString("sv-SE");
    const ok = awardXpOnce(`kuas:${day}:${kanji}`, VOCAB_PRACTICE_XP);
    setResult(`Nilai ${score}. Bagus!${ok ? ` +${VOCAB_PRACTICE_XP} EXP` : ""}`);
  };

  return (
    <section className="ps-panel ps-brush">
      <h3>Latihan kuas</h3>
      <div className="ps-paper">
        <span aria-hidden="true">{kanji}</span>
        <canvas
          ref={ref}
          width={SIZE}
          height={SIZE}
          aria-label={`Area menulis kanji ${kanji}`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = point(e); }}
          onPointerMove={move}
          onPointerUp={() => { last.current = null; }}
          onPointerCancel={() => { last.current = null; }}
        />
      </div>
      <p aria-live="polite">{result}</p>
      <div className="ps-actions">
        <button type="button" onClick={clear}>Hapus</button>
        <button type="button" className="ps-go" onClick={grade}>Nilai</button>
        <button type="button" onClick={() => setIndex((index + 1) % KANJI.length)}>Kanji lain</button>
      </div>
    </section>
  );
}
