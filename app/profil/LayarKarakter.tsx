"use client";

import { useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type CSSProperties, type ReactNode } from "react";
import { RANKS, getRankForLevel } from "@/lib/gamification";
import {
  GACHA_FRAME_META, RARITY_FX, getFrameRarity, getOwnedGachaFrameTiers,
  getGachaFrameOwnershipSnapshot, subscribeGachaFrameOwnership, type GachaFrameSide,
} from "@/lib/gacha-rewards";
import "./layar-karakter.css";

type Stat = { tone: string; kanji: string; short: string; label: string; desc: string; value: number; max: number };
const SIDES: [GachaFrameSide, string][] = [["dark", "Gelap"], ["cute", "Cute"], ["cyber", "Cyber"], ["ice", "Es"]];

export default function LayarKarakter(p: {
  name: string; level: number; currentExp: number; requiredExp: number; percent: number;
  stats: Stat[]; color: string; kanji: string; badge: ReactNode; children: ReactNode;
  onEdit: () => void; onOpenFrames: () => void;
}) {
  const [pick, setPick] = useState(0);
  const [side, setSide] = useState<GachaFrameSide>("dark");
  useSyncExternalStore(subscribeGachaFrameOwnership, getGachaFrameOwnershipSnapshot, () => "");
  const owned = getOwnedGachaFrameTiers(side);
  const rank = getRankForLevel(p.level);
  const now = p.stats[pick];
  const frames = Object.entries(GACHA_FRAME_META[side]);

  const [rot, setRot] = useState(0);
  const [dragging, setDragging] = useState(false);
  const moved = useRef(0);

  const turnTo = (i: number) => {
    setPick(i);
    setRot((old) => -i * 60 + Math.round((old + i * 60) / 360) * 360);
  };

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    moved.current = 0;
    if ((e.target as HTMLElement).closest(".lk-avatar")) return;
    const box = e.currentTarget.getBoundingClientRect();
    const angle = (x: number, y: number) => (Math.atan2(y - box.top - box.height / 2, x - box.left - box.width / 2) * 180) / Math.PI;
    let last = angle(e.clientX, e.clientY), value = rot;
    const move = (ev: PointerEvent) => {
      const next = angle(ev.clientX, ev.clientY);
      const delta = ((next - last + 540) % 360) - 180;
      last = next; value += delta; moved.current += Math.abs(delta);
      setRot(value);
      setPick(((Math.round(-value / 60) % 6) + 6) % 6);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDragging(false);
      setRot(Math.round(value / 60) * 60);
    };
    setDragging(true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  // Titik tiap peringkat di gunung: makin tinggi rank, makin ke atas.
  const spot = (i: number) => {
    const up = i / (RANKS.length - 1);
    return { x: 50 + (i % 2 ? 1 : -1) * 26 * (1 - up), y: 95 - up * 89 };
  };
  const reached = RANKS.filter((r) => p.level >= r.from).length;
  const line = (n: number) => RANKS.slice(0, n).map((_, i) => `${spot(i).x},${spot(i).y}`).join(" ");

  return (
    <div className="lk" style={{ "--rank": p.color } as CSSProperties}>
      <section className="lk-screen">
        <span aria-hidden="true" className="lk-bigkanji font-mincho">{p.kanji}</span>
        <div aria-hidden="true" className="lk-rays" />
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} aria-hidden="true" className="lk-ember" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 0.45}s`, animationDuration: `${5 + (i % 4)}s` }} />
        ))}

        <div className={`lk-orbit${dragging ? " is-drag" : ""}`} onPointerDown={startDrag}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {p.stats.map((r, i) => {
              const from = i * 60 - 116 + rot, len = (52 * r.value) / (r.max || 1);
              return (
                <g key={r.short} fill="none" strokeWidth="2.4" strokeLinecap="round">
                  <circle cx="50" cy="50" r="41" pathLength="360" stroke={`rgb(${r.tone} / 0.22)`} strokeDasharray="52 308" transform={`rotate(${from} 50 50)`} />
                  {r.value > 0 && <circle cx="50" cy="50" r="41" pathLength="360" stroke={`rgb(${r.tone})`} strokeDasharray={`${Math.min(52, len)} 360`} transform={`rotate(${from} 50 50)`} />}
                </g>
              );
            })}
          </svg>
          <span aria-hidden="true" className="lk-needle">▼</span>
          <div className="lk-avatar">{p.children}</div>
          {p.stats.map((r, i) => {
            const a = ((i * 60 - 90 + rot) * Math.PI) / 180;
            return (
              <button key={r.short} type="button" aria-pressed={pick === i} className="lk-seal" onClick={() => { if (moved.current < 5) turnTo(i); }}
                style={{ left: `${50 + 41 * Math.cos(a)}%`, top: `${50 + 41 * Math.sin(a)}%`, "--tone": r.tone } as CSSProperties}>
                <span className="font-mincho">{r.kanji}</span>
                <small>{r.short}</small>
              </button>
            );
          })}
        </div>
        <div className="lk-hero">
          <h2 className="lk-name">{p.name}</h2>
          {p.badge}
          <div className="lk-exp">
            <span>LV {p.level}</span>
            <div className="lk-bar"><div style={{ width: `${p.percent}%` }} /></div>
            <span>{p.currentExp}/{p.requiredExp}</span>
          </div>
          <div className="lk-actions">
            <button type="button" className="lk-btn lk-btn--main" onClick={p.onOpenFrames}>Ganti aura</button>
            <button type="button" className="lk-btn" onClick={p.onEdit}>Edit karakter</button>
          </div>
        </div>

        <p key={pick} className="lk-info"><strong>{now.label}: {now.value} / {now.max}.</strong> {now.desc}</p>
      </section>

      <section>
        <h3 className="lk-title font-mincho">Jalan Peringkat</h3>
        <div className="lk-mount">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="lk-peak" d="M0 100 L28 45 L38 55 L50 3 L63 52 L72 42 L100 100Z" />
            <polyline className="lk-trail" points={line(RANKS.length)} />
            <polyline className="lk-trail lk-trail--done" points={line(reached)} />
          </svg>
          <ol>
            {RANKS.map((r, i) => (
              <li key={r.name} style={{ left: `${spot(i).x}%`, top: `${spot(i).y}%` }} className={`${r.name === rank.name ? "is-now" : p.level >= r.from ? "is-done" : ""}${i % 2 ? "" : " is-left"}`}>
                <span className="lk-medal font-mincho">{r.kanji.slice(0, 1)}</span>
                <span className="lk-tag"><strong>{r.name}</strong><small>{r.name === rank.name ? "Kamu di sini" : `LV ${r.from}`}</small></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <h3 className="lk-title font-mincho">Koleksi Aura</h3>
        <p className="lk-sub">{frames.filter(([t]) => owned.includes(Number(t))).length} dari {frames.length} bingkai didapat</p>
        <div className="lk-tabs">
          {SIDES.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={side === id} className="lk-btn" onClick={() => setSide(id)}>{label}</button>
          ))}
        </div>
        <div className="lk-cards">
          {frames.map(([t, meta]) => {
            const has = owned.includes(Number(t));
            const fx = RARITY_FX[getFrameRarity(Number(t))];
            return (
              <button key={`${side}${t}`} type="button" onClick={p.onOpenFrames}
                className={`lk-card${has ? "" : " is-locked"}`} style={{ "--c": fx.css } as CSSProperties}>
                <span aria-hidden="true" className="lk-sil"><i /><b className="font-mincho">{meta.kanji}</b></span>
                <strong>{meta.name}</strong>
                <small>{"★".repeat(fx.stars)}</small>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}