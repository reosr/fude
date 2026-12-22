"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import TravelPlay from "./TravelPlay";
import "./profil-insights.css";

export type SkillRow = {
  tone: string;
  kanji: string;
  short: string;
  label: string;
  value: number;
  max: number;
};

const ratio = (r: SkillRow) => (r.max > 0 ? Math.min(1, Math.max(0, r.value / r.max)) : 0);

// Titik ke-i pada segi enam; k = jarak dari pusat (0..1).
const point = (i: number, k: number) => {
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return [130 + Math.cos(a) * 88 * k, 120 + Math.sin(a) * 88 * k];
};
const polygon = (values: number[]) => values.map((k, i) => point(i, k).join(",")).join(" ");

export default function ProfileInsights({
  rows,
  selected,
  onPick,
}: {
  rows: SkillRow[];
  selected: number;
  onPick: (index: number) => void;
}) {
  const [skip, setSkip] = useState(0);

  // Misi: keahlian yang paling tertinggal didahulukan.
  const open = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.value < row.max)
    .sort((a, b) => ratio(a.row) - ratio(b.row));
  const mission = open.length ? open[skip % open.length] : null;

  // Tiga segel per keahlian: langkah pertama, separuh jalan, tuntas.
  const goals = (r: SkillRow) => [1, Math.ceil(r.max / 2), r.max];
  const earned = (r: SkillRow) => (r.max > 0 ? goals(r).filter((g) => r.value >= g).length : 0);
  const total = rows.reduce((sum, r) => sum + earned(r), 0);

  const current = rows[selected];
  const nextGoal = goals(current).find((g) => current.value < g);

  return (
    <div className="pi-grid">
      <div className="pi-card">
        <h4>Peta kemampuan</h4>
        <svg viewBox="0 0 260 240" className="pi-radar">
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon key={k} points={polygon(rows.map(() => k))} className="pi-web" />
          ))}
          <polygon points={polygon(rows.map((r) => Math.max(0.04, ratio(r))))} className="pi-area" />
          {rows.map((r, i) => {
            const [x, y] = point(i, 1.22);
            return (
              <g
                key={r.short}
                role="button"
                tabIndex={0}
                aria-label={`${r.short}: ${Math.round(ratio(r) * 100)}%`}
                aria-pressed={selected === i}
                className={selected === i ? "pi-axis is-active" : "pi-axis"}
                onClick={() => onPick(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onPick(i);
                  }
                }}
              >
                <circle cx={x} cy={y} r="17" />
                <text x={x} y={y + 5}>{r.kanji}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="pi-side">
        <div className="pi-card pi-mission" aria-live="polite">
          <h4>Misi berikutnya</h4>
          {mission ? (
            <>
              <p className="pi-big">{mission.row.label}</p>
              <p>
                {mission.row.value} dari {mission.row.max}. Tambah 1 lagi buat maju.
              </p>
              <div className="pi-actions">
                <button type="button" onClick={() => onPick(mission.index)}>Lihat detail</button>
                <button type="button" onClick={() => setSkip(skip + 1)}>Ganti misi</button>
              </div>
            </>
          ) : (
            <p className="pi-big">Semua keahlian sudah tuntas.</p>
          )}
        </div>

        <div className="pi-card">
          <h4>Segel pencapaian: {total} dari {rows.length * 3}</h4>
          <div className="pi-seals">
            {rows.map((r, i) => (
              <button
                key={r.short}
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={selected === i}
                aria-label={`${r.short}, ${earned(r)} dari 3 segel`}
                className={`pi-seal${earned(r) ? " is-earned" : ""}`}
                style={{ "--tone": r.tone } as CSSProperties}
              >
                <b>{r.kanji}</b>
                <span>{"●".repeat(earned(r)) + "○".repeat(3 - earned(r))}</span>
              </button>
            ))}
          </div>
          <p>
            {nextGoal
              ? `${current.short}: segel berikutnya di ${nextGoal} (sekarang ${current.value}).`
              : `${current.short}: semua segel terkumpul.`}
          </p>
        </div>
      </div>
      <TravelPlay completed={rows[0].value} />
    </div>
  );
}