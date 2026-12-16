"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { SentenceMapData, SentenceRole } from "@/data/sentence-maps";
import s from "./SentenceMap.module.css";

const ROLES: Record<SentenceRole, [label: string, color: string]> = {
  subjek: ["Subjek", "#6DB3F5"],
  waktu: ["Waktu", "#E8B64C"],
  objek: ["Objek", "#F28BAB"],
  sarana: ["Cara", "#4CCDBB"],
  lokasi: ["Tempat", "#4CCDBB"],
  tindakan: ["Tindakan", "#8DD36E"],
  pola: ["Pola ところ", "#A58CFF"],
  seru: ["Seruan", "#9AA0BD"],
  sopan: ["Penutup", "#9AA0BD"],
};

const rc = (r: SentenceRole) => ({ "--rc": ROLES[r][1] }) as CSSProperties;

type Pick = { side: "jp" | "id"; i: number } | null;

export default function SentenceMap({ data }: { data: SentenceMapData }) {
  const stage = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<Pick>(null);
  const [lines, setLines] = useState<{ j: number; t: number; d: string; a: [number, number]; b: [number, number] }[]>([]);

  const edges = data.id.flatMap((token, t) => token.f.map((j) => ({ j, t })));
  const activeJ = new Set(!pick ? [] : pick.side === "jp" ? [pick.i] : data.id[pick.i].f);
  const activeT = new Set(!pick ? [] : pick.side === "id" ? [pick.i] : edges.filter((e) => e.j === pick.i).map((e) => e.t));
  const state = (set: Set<number>, i: number) => (!pick ? "" : set.has(i) ? s.on : s.dim);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const measure = () => {
      const base = root.getBoundingClientRect();
      const vertical = getComputedStyle(root).display === "grid";
      const point = (selector: string, out: boolean): [number, number] => {
        const r = root.querySelector(selector)!.getBoundingClientRect();
        return vertical
          ? [(out ? r.right : r.left) - base.left, r.top + r.height / 2 - base.top]
          : [r.left + r.width / 2 - base.left, (out ? r.bottom : r.top) - base.top];
      };
      setLines(
        data.id.flatMap((token, t) =>
          token.f.map((j) => {
            const a = point(`[data-j="${j}"]`, true);
            const b = point(`[data-t="${t}"]`, false);
            const mx = (a[0] + b[0]) / 2;
            const my = (a[1] + b[1]) / 2;
            const d = vertical
              ? `M${a} C${mx},${a[1]} ${mx},${b[1]} ${b}`
              : `M${a} C${a[0]},${my} ${b[0]},${my} ${b}`;
            return { j, t, d, a, b };
          }),
        ),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root.querySelectorAll("button").forEach((el) => observer.observe(el));
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [data]);

  const toggle = (side: "jp" | "id", i: number) =>
    setPick((p) => (p?.side === side && p.i === i ? null : { side, i }));

  const note = pick ? (pick.side === "jp" ? data.jp[pick.i].n : data.id[pick.i].n) : undefined;

  return (
    <div className={s.board}>
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"
      />
      <div ref={stage} className={s.stage}>
        <svg aria-hidden="true" className={s.svg}>
          {lines.map((l) => {
            const color = ROLES[data.jp[l.j].r][1];
            const faded = pick && !(activeJ.has(l.j) && activeT.has(l.t));
            return (
              <g key={`${l.j}-${l.t}`} opacity={faded ? 0.12 : 1}>
                <path d={l.d} stroke={color} />
                <circle cx={l.a[0]} cy={l.a[1]} r="4.5" fill={color} />
                <circle cx={l.b[0]} cy={l.b[1]} r="4.5" fill={color} />
              </g>
            );
          })}
        </svg>
        <div className={s.row}>
          {data.jp.map((b, j) => (
            <button key={j} type="button" data-j={j} style={rc(b.r)} aria-pressed={pick?.side === "jp" && pick.i === j}
              className={`${s.blk} ${b.r === "pola" ? s.pola : ""} ${state(activeJ, j)}`} onClick={() => toggle("jp", j)}>
              <span className={s.tag}>{ROLES[b.r][0]}</span>
              <span className={s.ja} lang="ja" dangerouslySetInnerHTML={{ __html: b.h }} />
              <span className={s.ro}>{b.ro}</span>
              <span className={s.gl}>{b.gl}</span>
              {!edges.some((e) => e.j === j) && <span className={s.x}>✕ tidak diterjemahkan</span>}
            </button>
          ))}
        </div>
        <div className={s.mid} />
        <div className={s.row}>
          {data.id.map((token, t) => (
            <button key={t} type="button" data-t={t} style={rc(token.r)} aria-pressed={pick?.side === "id" && pick.i === t}
              className={`${s.blk} ${token.f.length ? "" : s.add} ${state(activeT, t)}`} onClick={() => toggle("id", t)}>
              <span className={s.tag}>
                {ROLES[token.r][0]}
                {token.f.length === 0 ? " · tambahan" : token.f.length > 1 ? ` · ${token.f.length} blok` : ""}
              </span>
              <span className={s.tx}>{token.t}</span>
            </button>
          ))}
        </div>
      </div>
      <p className={s.note} aria-live="polite">{note ?? data.note}</p>
    </div>
  );
}
