"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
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

  const node = (row: Stat, i: number) => (
    <button key={row.short} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}
      className="lk-node" style={{ "--tone": row.tone, "--fill": `${row.max ? Math.min(100, (row.value / row.max) * 100) : 0}%` } as CSSProperties}>
      <span className="lk-node__kanji font-mincho">{row.kanji}</span>
      <span className="lk-node__text"><strong>{row.short}</strong><small>{row.value} / {row.max}</small></span>
    </button>
  );

  return (
    <div className="lk" style={{ "--rank": p.color } as CSSProperties}>
      <section className="lk-screen"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const el = e.currentTarget, r = el.getBoundingClientRect();
          el.style.setProperty("--x", `${(e.clientX - r.left) / r.width - 0.5}`);
          el.style.setProperty("--y", `${(e.clientY - r.top) / r.height - 0.5}`);
        }}
        onPointerLeave={(e) => { e.currentTarget.style.setProperty("--x", "0"); e.currentTarget.style.setProperty("--y", "0"); }}>
        <span aria-hidden="true" className="lk-bigkanji font-mincho">{p.kanji}</span>
        <div aria-hidden="true" className="lk-rays" />
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} aria-hidden="true" className="lk-ember" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 0.45}s`, animationDuration: `${5 + (i % 4)}s` }} />
        ))}

        <div className="lk-col">{p.stats.slice(0, 3).map((r, i) => node(r, i))}</div>

        <div className="lk-hero">
          <div className="lk-avatar">
            <div aria-hidden="true" className="lk-sigil" />
            <i key={pick} aria-hidden="true" className="lk-burst" style={{ "--tone": now.tone } as CSSProperties} />
            {p.children}
          </div>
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

        <div className="lk-col">{p.stats.slice(3).map((r, i) => node(r, i + 3))}</div>

        <p key={pick} className="lk-info"><strong>{now.label}.</strong> {now.desc}</p>
      </section>

      <section>
        <h3 className="lk-title font-mincho">Jalan Peringkat</h3>
        <ol className="lk-ranks">
          {RANKS.map((r) => (
            <li key={r.name} className={r.name === rank.name ? "is-now" : p.level >= r.from ? "is-done" : ""}>
              <span className="lk-medal font-mincho">{r.kanji.slice(0, 1)}</span>
              <strong>{r.name}</strong>
              <small>LV {r.from}</small>
            </li>
          ))}
        </ol>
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
              <button key={`${side}${t}`} type="button" disabled={!has} onClick={p.onOpenFrames}
                className="lk-card" style={{ "--c": fx.css } as CSSProperties}>
                <span className="lk-card__kanji font-mincho">{has ? meta.kanji : "？"}</span>
                <strong>{has ? meta.name : "Terkunci"}</strong>
                <small>{"★".repeat(fx.stars)}</small>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}