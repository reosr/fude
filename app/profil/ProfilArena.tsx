"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./profil-arena.css";

type Stat = { tone: string; kanji: string; short: string; label: string; desc: string; value: number; max: number };
type Track = { id: string; tab: string; kanji: string; sub: string; value: number; total: number };

export default function ProfilArena({ stats, tracks, onOpenFrames }: { stats: Stat[]; tracks: Track[]; onOpenFrames: () => void }) {
  const ring = useRef<HTMLDivElement>(null);
  const spin = useRef({ angle: 0, speed: 0, target: null as number | null, drag: false, x: 0, moved: 0 });
  const frame = useRef(0);
  const running = useRef(false);
  const frontRef = useRef(0);
  const drawnRef = useRef("");
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(0);

  // Loop hanya berjalan saat ada gerakan (drag, sisa momentum, atau animasi ke
  // kartu tujuan) lalu berhenti sendiri saat diam supaya tidak memanggil rAF
  // dan setFront tiap frame terus-menerus.
  const startLoop = () => {
    if (running.current) return;
    running.current = true;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const m = spin.current;
      let active = false;
      if (m.drag) {
        active = true;
      } else if (m.target !== null) {
        const diff = m.target - m.angle;
        if (Math.abs(diff) < 0.05) {
          m.angle = m.target;
          m.target = null;
        } else {
          m.angle += diff * (calm ? 1 : 0.09);
          active = true;
        }
      } else {
        m.angle += m.speed;
        m.speed *= 0.95;
        // berhenti berputar: tempelkan ke kartu terdekat
        if (Math.abs(m.speed) < 0.25) {
          m.speed = 0;
          m.target = Math.round(m.angle / 60) * 60;
        }
        active = true;
      }
      const transform = `rotateY(${m.angle}deg)`;
      if (ring.current && drawnRef.current !== transform) {
        ring.current.style.transform = transform;
        drawnRef.current = transform;
      }
      const nextFront = ((Math.round(-m.angle / 60) % 6) + 6) % 6;
      if (frontRef.current !== nextFront) {
        frontRef.current = nextFront;
        setFront(nextFront);
      }
      if (active) {
        frame.current = requestAnimationFrame(tick);
      } else {
        running.current = false;
        frame.current = 0;
      }
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current);
    running.current = false;
  }, []);

  const goTo = (i: number) => {
    const m = spin.current;
    const base = -i * 60;
    m.target = base + Math.round((m.angle - base) / 360) * 360;
    startLoop();
  };
  const release = () => {
    spin.current.drag = false;
    startLoop();
  };
  const now = stats[front];

  return (
    <div className="ar" style={{ "--tone": now.tone } as CSSProperties}>
      <button type="button" className="ar-portal" aria-haspopup="dialog" onClick={onOpenFrames}>
        <span aria-hidden="true" className="ar-vortex" />
        <span aria-hidden="true" className="ar-portal__kanji font-mincho">宝</span>
        <strong>Lemari Aura</strong>
        <small>Buka gerbang bingkai</small>
      </button>

      <section className="ar-arena" aria-label="Enam keahlian">
        <h3 className="ar-title font-mincho">六芸召喚</h3>
        <p className="ar-hint">Lempar ke samping untuk memutar</p>
        <div
          className="ar-stage"
          onPointerDown={(e) => {
            Object.assign(spin.current, { drag: true, x: e.clientX, speed: 0, target: null, moved: 0 });
            startLoop();
          }}
          onPointerMove={(e) => {
            const m = spin.current;
            if (!m.drag) return;
            const d = (e.clientX - m.x) * 0.4;
            m.x = e.clientX; m.angle += d; m.speed = d; m.moved += Math.abs(d);
          }}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
        >
          <div aria-hidden="true" className="ar-floor" />
          <div aria-hidden="true" className="ar-beam" />
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} aria-hidden="true" className="ar-spark" style={{ left: `${(i * 43) % 100}%`, animationDelay: `${-(i * 0.37)}s`, animationDuration: `${3 + (i % 5)}s` }} />
          ))}
          <div ref={ring} className="ar-ring">
            {stats.map((row, i) => (
              <button
                key={row.short}
                type="button"
                className={`ar-card${front === i ? " is-front" : ""}`}
                style={{ "--c": row.tone, transform: `rotateY(${i * 60}deg) translateZ(var(--radius))` } as CSSProperties}
                onClick={() => { if (spin.current.moved < 6) goTo(i); }}
              >
                <span className="ar-card__kanji font-mincho">{row.kanji}</span>
                <strong>{row.short}</strong>
                <span>{row.value} / {row.max}</span>
              </button>
            ))}
          </div>
        </div>
        <div key={front} className="ar-info">
          <strong>{now.label}</strong>
          <p>{now.desc}</p>
        </div>
      </section>

      <section className="ar-trail" aria-label="Jejak langkah">
        <h3 className="ar-title font-mincho">歩みの印</h3>
        <div className="ar-orbs">
          {tracks.map((t, i) => (
            <button key={t.id} type="button" aria-pressed={open === i} className="ar-orb" onClick={() => setOpen(i)}
              style={{ "--p": `${t.total ? (t.value / t.total) * 360 : 0}deg` } as CSSProperties}>
              <span className="font-mincho">{t.kanji}</span>
              <small>{t.tab}</small>
            </button>
          ))}
        </div>
        <div key={open} className="ar-info">
          <strong>{tracks[open].value} / {tracks[open].total}</strong>
          <p>{tracks[open].sub}</p>
        </div>
      </section>
    </div>
  );
}
