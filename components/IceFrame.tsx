"use client";

import type { CSSProperties, ReactNode } from "react";
import IceAura from "@/components/IceAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI ES — MUSIM DINGIN KRISTAL.
// Ring beku yang berputar, kelopak salju yang jatuh, mandala kepingan salju raksasa,
// kristal es yang tumbuh di tepi bingkai, pita aurora, cincin kanji beku, orbit berlian es.
// Hanya didapat dari Gacha. Tiap RARITY membuka lapisan baru (bukan sekadar lebih terang):
//   rare (1-4)    : ring kristal tipis, gerigi embun, salju halus, 2-4 pecahan es
//   epic (5-7)    : + mandala salju, cincin kanji beku, cincin putus-putus, aurora tipis, kilau kaca
//   mythic (8-10) : + mandala kedua (berlawanan arah), orbit berlian es, 3 lapis aurora, prism
//   legendary (11-13): + tiga mandala, mahkota kristal, halo beku, sayap kristal (1/2/3),
//                       cincin gyro miring (0/1/2), orb roh es (5/7/9), kelap-kelip kristal.
// ---------------------------------------------------------------------------
export type IceLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  ticks: number;
  /** 0 polos, 1 rare, 2 epic, 3 mythic, 4 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4;
  snow: number;
  crystals: number;
  /** Cincin putus-putus berputar di luar bingkai (epic+). */
  dash: boolean;
  /** Jumlah lapis mandala kepingan salju di belakang bingkai (0-3). */
  mandala: 0 | 1 | 2 | 3;
  /** Pita aurora di belakang bingkai (epic+). */
  aurora: boolean;
  /** Jumlah berlian es yang mengorbit (mythic+). */
  orbit: number;
  /** Mahkota kristal (legendary). */
  crown: boolean;
  /** Halo beku berdenyut (legendary). */
  halo: boolean;
  /** Sayap kristal: 0 tanpa, 1 kecil, 2 besar, 3 dua pasang (legendary, hanya tampilan penuh). */
  wings: 0 | 1 | 2 | 3;
  /** Jumlah cincin gyro miring di belakang foto (legendary, hanya tampilan penuh). */
  gyro: 0 | 1 | 2;
  /** Jumlah orb roh es yang melintas depan-belakang foto (legendary; di dock dibatasi 3). */
  orbs: number;
  /** Kilau hue aurora pelan (mythic+). */
  prism: boolean;
  /** Kilau kaca menyapu foto (epic+). */
  glare: boolean;
};

export const ICE_RARITY_NAMES = ["polos", "rare", "epic", "mythic", "legendary"] as const;

const I = (
  colors: [string, string, string],
  thickness: [number, number],
  aura: number,
  ticks: number,
  snow: number,
  crystals: number,
  extra: Partial<Pick<IceLook, "rarity" | "dash" | "mandala" | "aurora" | "orbit" | "crown" | "halo" | "wings" | "gyro" | "orbs" | "prism" | "glare">> = {},
): IceLook => ({ colors, thickness, aura, ticks, snow, crystals, rarity: 0, dash: false, mandala: 0, aurora: false, orbit: 0, crown: false, halo: false, wings: 0, gyro: 0, orbs: 0, prism: false, glare: false, ...extra });

export const ICE_LOOKS: IceLook[] = [
  // 0: polos (belum punya aura)
  I(["154,186,208", "198,226,242", "236,248,255"], [1.5, 2.8], 0, 0, 0, 0),
  // 1-4 RARE: ring beku tipis, gerigi embun, salju halus, pecahan es di sisi bingkai.
  I(["168,208,236", "216,238,252", "250,253,255"], [1.8, 3.2], 0.3, 10, 6, 2, { rarity: 1 }),
  I(["120,198,242", "202,238,255", "255,255,255"], [2, 3.6], 0.38, 12, 8, 2, { rarity: 1 }),
  I(["92,180,247", "162,230,255", "238,251,255"], [2.1, 4], 0.46, 14, 10, 4, { rarity: 1 }),
  I(["66,170,248", "128,224,255", "230,249,255"], [2.2, 4.3], 0.54, 16, 12, 4, { rarity: 1 }),
  // 5-7 EPIC: mandala salju, cincin kanji beku, cincin putus-putus, aurora, kilau kaca.
  I(["54,206,242", "156,246,255", "246,255,255"], [2.6, 5], 0.72, 18, 14, 4, { rarity: 2, dash: true, mandala: 1, aurora: true }),
  I(["86,224,224", "176,252,244", "250,255,255"], [2.8, 5.4], 0.82, 20, 16, 6, { rarity: 2, dash: true, mandala: 1, aurora: true, glare: true }),
  I(["112,170,255", "148,234,255", "240,249,255"], [3, 5.8], 0.92, 22, 18, 6, { rarity: 2, dash: true, mandala: 1, aurora: true, glare: true }),
  // 8-10 MYTHIC: mandala kedua, orbit berlian es, prism aurora, lebih banyak kristal.
  I(["134,154,255", "130,230,255", "248,250,255"], [3.4, 6.6], 1.05, 24, 20, 6, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 4, prism: true, glare: true }),
  I(["88,194,255", "184,156,255", "246,251,255"], [3.5, 7], 1.15, 26, 22, 8, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 5, prism: true, glare: true }),
  I(["94,238,234", "202,158,255", "250,255,255"], [3.6, 7.4], 1.24, 28, 24, 8, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 6, prism: true, glare: true }),
  // 11-13 LEGENDARY: tiga mandala, mahkota, halo, sayap kristal, cincin gyro, orb es, salju lebat.
  I(["126,206,255", "194,164,255", "234,250,255"], [3.8, 8], 1.34, 30, 26, 8, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 6, crown: true, halo: true, wings: 1, gyro: 0, orbs: 5, prism: true, glare: true }),
  I(["152,226,255", "255,172,228", "238,251,255"], [4, 8.4], 1.44, 32, 28, 10, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 7, crown: true, halo: true, wings: 2, gyro: 1, orbs: 7, prism: true, glare: true }),
  I(["142,228,255", "206,172,255", "180,255,240"], [4.2, 8.8], 1.52, 34, 30, 10, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 8, crown: true, halo: true, wings: 3, gyro: 2, orbs: 9, prism: true, glare: true }),
];

const ICE_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
@keyframes ice-fall {
  0% { transform: translate3d(0, 0, 0); opacity: 0; }
  8% { opacity: 0.95; }
  92% { opacity: 0.85; }
  100% { transform: translate3d(var(--ice-sway, 8px), 118%, 0); opacity: 0; }
}
@keyframes ice-flap {
  0%, 100% { transform: rotate(-2.5deg) scaleY(1); }
  50% { transform: rotate(3.5deg) scaleY(0.95); }
}
@keyframes ice-halo {
  0%, 100% { opacity: 0.55; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.035); }
}
@keyframes ice-aurora-a {
  0%, 100% { opacity: 0.5; transform: rotate(0deg) scale(1); }
  50% { opacity: 1; transform: rotate(8deg) scale(1.05); }
}
@keyframes ice-aurora-b {
  0%, 100% { opacity: 0.72; transform: rotate(0deg) scale(1.04); }
  50% { opacity: 0.28; transform: rotate(-10deg) scale(0.97); }
}
@keyframes ice-glare {
  0%, 14% { transform: translateX(0) rotate(18deg); opacity: 0; }
  30% { opacity: 0.5; }
  62% { opacity: 0.32; }
  78%, 100% { transform: translateX(430%) rotate(18deg); opacity: 0; }
}
@keyframes ice-prism {
  0%, 100% { filter: hue-rotate(-14deg) saturate(1.05); }
  50% { filter: hue-rotate(16deg) saturate(1.14); }
}
@keyframes ice-crown {
  0%, 100% { opacity: 0.68; }
  50% { opacity: 1; }
}
@keyframes ice-twinkle {
  0%, 100% { opacity: 0.35; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.18); }
}
.ice-snow-col { position: absolute; height: 100%; animation-name: ice-fall; animation-timing-function: linear; animation-iteration-count: infinite; will-change: transform, opacity; }
.ice-wing { transform-origin: 100% 57%; animation: ice-flap 5.2s ease-in-out infinite; will-change: transform; }
.ice-halo-pulse { animation: ice-halo 2.8s ease-in-out infinite; }
.ice-aurora-a { opacity: 0.62; animation: ice-aurora-a 18s ease-in-out infinite; will-change: transform, opacity; }
.ice-aurora-b { opacity: 0.5; animation: ice-aurora-b 24s ease-in-out infinite; will-change: transform, opacity; }
.ice-glare { opacity: 0.22; animation: ice-glare 7s ease-in-out infinite; will-change: transform, opacity; }
.ice-prism { animation: ice-prism 9s ease-in-out infinite; }
.ice-crown-pulse { animation: ice-crown 2.4s ease-in-out infinite; }
.ice-twinkle { animation: ice-twinkle 2.8s ease-in-out infinite; }
.rf-still .rf-a-spin, .rf-still [class*="ice-"] { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, [class*="ice-"] { animation: none !important; }
}
`;

function polar(r: number, a: number) {
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
}

function rand(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Satu kepingan salju kristalin 6 arah. */
function Snowflake({ color, accent }: { color: string; accent: string }) {
  return (
    <svg viewBox="0 0 20 20" className="block h-auto w-full overflow-visible" style={{ aspectRatio: "1 / 1" }} aria-hidden="true">
      <g fill="none" stroke={`rgb(${color})`} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 1.2V18.8M2.5 5.6L17.5 14.4M17.5 5.6L2.5 14.4" />
        <path d="M10 4.6L8.1 2.9M10 4.6L11.9 2.9M10 15.4L8.1 17.1M10 15.4L11.9 17.1M4.5 7.1L4.3 5M4.5 7.1L2.5 8.1M15.5 12.9L15.7 15M15.5 12.9L17.5 11.9M15.5 7.1L15.7 5M15.5 7.1L17.5 8.1M4.5 12.9L4.3 15M4.5 12.9L2.5 11.9" stroke={`rgb(${accent})`} strokeWidth="0.7" />
      </g>
      <circle cx="10" cy="10" r="1.25" fill="#fff" opacity="0.92" />
    </svg>
  );
}

/** Gerigi embun di luar cincin (nuansa kristal). */
function IceTicks({ c1, c2, count }: { c1: string; c2: string; count: number }) {
  if (count <= 0) return null;
  const lines = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 4 === 0;
    const [x1, y1] = polar(long ? 44 : 45.4, a);
    const [x2, y2] = polar(long ? 48.4 : 47.4, a);
    const [gx, gy] = polar(long ? 49.2 : 48.2, a);
    return (
      <g key={i}>
        <line x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgb(${long ? c2 : c1})`} strokeWidth={long ? 0.9 : 0.5} strokeLinecap="round" opacity={long ? 0.95 : 0.72} />
        {long && <circle cx={gx.toFixed(2)} cy={gy.toFixed(2)} r="0.7" fill={`rgb(${c2})`} opacity="0.9" />}
      </g>
    );
  });
  return (
    <svg viewBox="0 0 100 100" className="rf-a-spin rf-a-rev pointer-events-none absolute inset-[-10%] h-[120%] w-[120%]" style={{ animationDuration: "88s" }} aria-hidden="true">
      {lines}
    </svg>
  );
}

/** Cincin putus-putus berputar di luar bingkai (epic+). */
function IceDash({ c2, c3, strong }: { c2: string; c3: string; strong: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="rf-a-spin pointer-events-none absolute inset-[-14%] h-[128%] w-[128%]" style={{ animationDuration: "30s" }} aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.65" strokeDasharray="6 3 1.5 3" opacity="0.82" />
      {strong && <circle cx="50" cy="50" r="45.6" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.35" strokeDasharray="1 4" opacity="0.78" />}
    </svg>
  );
}

/** Salju turun yang tersebar deterministik (tidak pernah menutupi foto karena berada di belakang kotak avatar). */
function IceSnow({ c1, c2, count, compact }: { c1: string; c2: string; count: number; compact: boolean }) {
  if (count <= 0) return null;
  const flakes = Array.from({ length: count }, (_, i) => {
    const left = 2 + rand(i * 3.13 + 1.7) * 96;
    const top = -14 + rand(i * 6.31 + 0.9) * 82;
    const size = (compact ? 3 : 3.5) + rand(i * 7.71 + 2.3) * (compact ? 3 : 4.6);
    const duration = 6.4 + rand(i * 5.37 + 0.4) * 7.2;
    const delay = -rand(i * 9.11 + 3.3) * duration;
    const sway = (rand(i * 2.97 + 5.1) - 0.5) * 22;
    return (
      <span
        key={i}
        aria-hidden="true"
        className="ice-snow-col"
        style={{
          left: `calc(${left.toFixed(2)}% - ${(size / 2).toFixed(2)}%)`,
          top: `${top.toFixed(2)}%`,
          width: `${size.toFixed(2)}%`,
          animationDuration: `${duration.toFixed(2)}s`,
          animationDelay: `${delay.toFixed(2)}s`,
          "--ice-sway": `${sway.toFixed(1)}px`,
          opacity: 0.5 + rand(i * 4.41 + 1.2) * 0.4,
        } as CSSProperties}
      >
        <Snowflake color={i % 3 === 0 ? c1 : c2} accent={c2} />
      </span>
    );
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes}
    </div>
  );
}

/**
 * Mandala kepingan salju raksasa di belakang bingkai.
 * variant 0 = kepingan bersudut penuh, 1 = renda 12 kelopak, 2 = cincin kristal luar.
 */
function IceMandala({
  c1,
  c2,
  c3,
  variant,
  seconds,
  reverse,
  inset,
}: {
  c1: string;
  c2: string;
  c3: string;
  variant: 0 | 1 | 2;
  seconds: number;
  reverse: boolean;
  inset: number;
}) {
  const nodes: ReactNode[] = [];

  if (variant === 0) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const [x0, y0] = polar(11, a);
      const [x1, y1] = polar(49, a);
      nodes.push(<line key={`spine-${i}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke={`rgb(${c2})`} strokeWidth="0.75" opacity="0.82" />);
      for (const [rr, len, w] of [[22, 8, 0.68], [31, 7, 0.62], [39, 5.5, 0.54]] as const) {
        const [bx, by] = polar(rr, a);
        for (const side of [-1, 1]) {
          const dir = a + side * (Math.PI / 3);
          const tx = bx + Math.cos(dir) * len;
          const ty = by + Math.sin(dir) * len;
          nodes.push(<line key={`br-${i}-${rr}-${side}`} x1={bx.toFixed(2)} y1={by.toFixed(2)} x2={tx.toFixed(2)} y2={ty.toFixed(2)} stroke={`rgb(${i % 2 === 0 ? c1 : c2})`} strokeWidth={w} opacity="0.78" />);
          const mx = bx + Math.cos(dir) * len * 0.52;
          const my = by + Math.sin(dir) * len * 0.52;
          const twig = dir + side * 0.58;
          nodes.push(<line key={`tw-${i}-${rr}-${side}`} x1={mx.toFixed(2)} y1={my.toFixed(2)} x2={(mx + Math.cos(twig) * len * 0.38).toFixed(2)} y2={(my + Math.sin(twig) * len * 0.38).toFixed(2)} stroke={`rgb(${c1})`} strokeWidth={w * 0.75} opacity="0.66" />);
        }
      }
      const [tx, ty] = polar(48.3, a);
      nodes.push(<path key={`tip-${i}`} d={`M${tx.toFixed(2)} ${(ty - 2.5).toFixed(2)} L${(tx + 1.55).toFixed(2)} ${ty.toFixed(2)} L${tx.toFixed(2)} ${(ty + 2.5).toFixed(2)} L${(tx - 1.55).toFixed(2)} ${ty.toFixed(2)} Z`} fill={`rgba(${c3},0.36)`} stroke={`rgb(${c3})`} strokeWidth="0.5" />);
      const [hx1, hy1] = polar(28, a);
      const [hx2, hy2] = polar(28, a + Math.PI / 3);
      nodes.push(<line key={`hex-${i}`} x1={hx1.toFixed(2)} y1={hy1.toFixed(2)} x2={hx2.toFixed(2)} y2={hy2.toFixed(2)} stroke={`rgb(${c1})`} strokeWidth="0.45" strokeDasharray="1.6 2.2" opacity="0.55" />);
      const [dx, dy] = polar(17, a);
      nodes.push(<circle key={`dot-${i}`} cx={dx.toFixed(2)} cy={dy.toFixed(2)} r="0.75" fill={`rgb(${c3})`} opacity="0.8" />);
    }
    nodes.push(<circle key="ring-a" cx="50" cy="50" r="46.4" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.35" strokeDasharray="0.8 3.2" opacity="0.72" />);
    nodes.push(<circle key="ring-b" cx="50" cy="50" r="40" fill="none" stroke={`rgb(${c1})`} strokeWidth="0.45" opacity="0.5" />);
  } else if (variant === 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const long = i % 2 === 0;
      const [x0, y0] = polar(long ? 17 : 25, a);
      const [x1, y1] = polar(long ? 43 : 37, a);
      nodes.push(<line key={`ray-${i}`} x1={x0.toFixed(2)} y1={y0.toFixed(2)} x2={x1.toFixed(2)} y2={y1.toFixed(2)} stroke={`rgb(${long ? c2 : c1})`} strokeWidth={long ? 0.65 : 0.45} opacity={long ? 0.82 : 0.62} />);
      const [bx, by] = polar(long ? 33 : 31, a);
      const d = long ? 0.8 : 0.65;
      const [lx, ly] = [bx + Math.cos(a - d) * 5, by + Math.sin(a - d) * 5];
      const [rx, ry] = [bx + Math.cos(a + d) * 5, by + Math.sin(a + d) * 5];
      nodes.push(<path key={`vein-${i}`} d={`M${lx.toFixed(2)} ${ly.toFixed(2)} L${x1.toFixed(2)} ${y1.toFixed(2)} L${rx.toFixed(2)} ${ry.toFixed(2)}`} fill="none" stroke={`rgb(${c2})`} strokeWidth="0.5" opacity="0.72" />);
      if (long) {
        const [gx, gy] = polar(26, a);
        nodes.push(<path key={`gem-${i}`} d={`M${gx.toFixed(2)} ${(gy - 1.8).toFixed(2)} L${(gx + 1.1).toFixed(2)} ${gy.toFixed(2)} L${gx.toFixed(2)} ${(gy + 1.8).toFixed(2)} L${(gx - 1.1).toFixed(2)} ${gy.toFixed(2)} Z`} fill={`rgba(${c1},0.36)`} stroke={`rgb(${c3})`} strokeWidth="0.4" />);
      }
    }
    nodes.push(<circle key="r1" cx="50" cy="50" r="44" fill="none" stroke={`rgb(${c1})`} strokeWidth="0.4" strokeDasharray="2 4.5" opacity="0.75" />);
    nodes.push(<circle key="r2" cx="50" cy="50" r="34" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.35" opacity="0.42" />);
  } else {
    nodes.push(<circle key="r0" cx="50" cy="50" r="49" fill="none" stroke={`rgb(${c1})`} strokeWidth="0.45" opacity="0.65" />);
    nodes.push(<circle key="r1" cx="50" cy="50" r="46.4" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.35" strokeDasharray="0.7 2.6" opacity="0.85" />);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const long = i % 2 === 0;
      const [x1, y1] = polar(long ? 47 : 47.6, a);
      const [x2, y2] = polar(long ? 50 : 49.2, a);
      nodes.push(<line key={`tick-${i}`} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgb(${i % 3 === 0 ? c3 : c2})`} strokeWidth={long ? 0.55 : 0.35} strokeLinecap="round" opacity="0.78" />);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const [gx, gy] = polar(47.8, a);
      nodes.push(<path key={`gem-${i}`} d={`M${gx.toFixed(2)} ${(gy - 2.4).toFixed(2)} L${(gx + 1.5).toFixed(2)} ${gy.toFixed(2)} L${gx.toFixed(2)} ${(gy + 2.4).toFixed(2)} L${(gx - 1.5).toFixed(2)} ${gy.toFixed(2)} Z`} fill={`rgba(${c1},0.32)`} stroke={`rgb(${c3})`} strokeWidth="0.45" />);
    }
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={"rf-a-spin pointer-events-none absolute overflow-visible " + (reverse ? "rf-a-rev" : "")}
      style={{ inset: `-${inset}%`, animationDuration: `${seconds}s` }}
      aria-hidden="true"
    >
      {nodes}
    </svg>
  );
}

/** Cincin kanji beku yang berputar; tiap kanji dilawan-putar supaya tetap tegak. */
function IceKanjiRing({
  c1,
  c2,
  count,
  seconds,
  reverse,
  inset,
}: {
  c1: string;
  c2: string;
  count: number;
  seconds: number;
  reverse: boolean;
  inset: number;
}) {
  if (count <= 0) return null;
  const glyphs = ["氷", "雪", "霜", "華", "凍", "結", "凛", "輝", "白", "銀", "風", "光", "晶", "零", "絶", "界"];
  return (
    <div
      aria-hidden="true"
      className={"rf-a-spin pointer-events-none absolute " + (reverse ? "rf-a-rev" : "")}
      style={{ inset: `-${inset}%`, animationDuration: `${seconds}s` }}
    >
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        const [x, y] = polar(50, a);
        const color = i % 2 === 0 ? c2 : c1;
        return (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className="absolute overflow-visible"
            style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%`, width: "11%", height: "11%", transform: "translate(-50%,-50%)" }}
            aria-hidden="true"
          >
            <g className={"rf-a-spin " + (reverse ? "" : "rf-a-rev")} style={{ animationDuration: `${seconds}s`, transformBox: "fill-box", transformOrigin: "center" }}>
              <text x="10" y="14" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f4fbff" opacity="0.9" style={{ filter: `drop-shadow(0 0 2px rgb(${color}))` }}>
                {glyphs[(i + count) % glyphs.length]}
              </text>
            </g>
          </svg>
        );
      })}
    </div>
  );
}

const SHARD_SLOTS: { angle: number; scale: number }[] = [
  { angle: 166, scale: 0.78 },
  { angle: 14, scale: 0.78 },
  { angle: 200, scale: 0.62 },
  { angle: 340, scale: 0.62 },
  { angle: 138, scale: 0.9 },
  { angle: 42, scale: 0.9 },
  { angle: 228, scale: 0.72 },
  { angle: 312, scale: 0.72 },
  { angle: 112, scale: 1.02 },
  { angle: 68, scale: 1.02 },
];

/** Pecahan kristal es yang tumbuh dari tepi bingkai. */
function IceShards({ c1, c2, c3, count }: { c1: string; c2: string; c3: string; count: number }) {
  if (count <= 0) return null;
  return (
    <>
      {SHARD_SLOTS.slice(0, count).map((slot, i) => {
        const [x, y] = polar(50, (slot.angle * Math.PI) / 180);
        const width = 7.4 * slot.scale + (i % 2) * 0.8;
        const height = 16 * slot.scale;
        return (
          <svg
            key={i}
            viewBox="0 0 20 40"
            className="pointer-events-none absolute overflow-visible"
            style={{
              left: `${x.toFixed(2)}%`,
              top: `${y.toFixed(2)}%`,
              width: `${width.toFixed(2)}%`,
              height: `${height.toFixed(2)}%`,
              transform: `translate(-50%,-50%) rotate(${slot.angle + 90}deg)`,
            }}
            aria-hidden="true"
          >
            <polygon points="10,1 16.5,15 10,39 3.5,15" fill={`rgba(${c1},0.18)`} stroke={`rgba(${c2},0.86)`} strokeWidth="0.9" strokeLinejoin="round" />
            <polygon points="10,1 10,39 3.5,15" fill={`rgba(${c3},0.24)`} />
            <polygon points="10,1 16.5,15 10,39" fill={`rgba(${c1},0.14)`} />
            <path d="M10 3.5 L10 36 M6.2 15 L10 9 L13.8 15" fill="none" stroke={`rgba(${c3},0.72)`} strokeWidth="0.55" strokeLinejoin="round" />
            <circle cx="10" cy="15" r="1.35" fill="#fff" opacity="0.9" />
          </svg>
        );
      })}
    </>
  );
}

/** Pita aurora di belakang bingkai (epic+). */
function IceAurora({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  const mask = "radial-gradient(circle closest-side at 50% 48%, transparent 65%, #000 78%, rgba(0,0,0,0.5) 92%, transparent 100%)";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-[-26%]">
      <div
        className="ice-aurora-a absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from 20deg at 50% 48%, transparent 0deg, rgba(${c2},0.3) 34deg, rgba(${c3},0.34) 62deg, transparent 108deg, rgba(${c1},0.28) 176deg, rgba(${c2},0.28) 214deg, transparent 262deg, rgba(${c1},0.24) 318deg, transparent 360deg)`,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />
      <div
        className="ice-aurora-b absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from 200deg at 50% 48%, transparent 0deg, rgba(${c1},0.28) 44deg, transparent 110deg, rgba(${c2},0.22) 190deg, rgba(${c3},0.28) 228deg, transparent 292deg, rgba(${c1},0.2) 332deg, transparent 360deg)`,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />
    </div>
  );
}

/** Halo beku berdenyut di belakang bingkai (legendary). */
function IceHalo({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  return (
    <div
      aria-hidden="true"
      className="ice-halo-pulse pointer-events-none absolute rounded-full"
      style={{ inset: "-12%", border: `1px solid rgba(${c3},0.5)`, boxShadow: `0 0 10px rgba(${c2},0.42), inset 0 0 12px rgba(${c1},0.22)` }}
    />
  );
}

/** Mahkota kristal es di atas bingkai (legendary). */
function IceCrown({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  const spikes = [
    { x: 10, w: 4.5, tip: 25 },
    { x: 26, w: 5.5, tip: 17 },
    { x: 42, w: 6.5, tip: 9 },
    { x: 60, w: 8, tip: 2 },
    { x: 78, w: 6.5, tip: 9 },
    { x: 94, w: 5.5, tip: 17 },
    { x: 110, w: 4.5, tip: 25 },
  ];
  return (
    <svg viewBox="0 0 120 60" className="pointer-events-none absolute left-1/2 top-[-20%] h-[34%] w-[92%] -translate-x-1/2 overflow-visible" aria-hidden="true">
      <g className="ice-crown-pulse">
        {spikes.map((s, i) => {
          const tip = `${s.x},${s.tip}`;
          const bl = `${s.x - s.w},58`;
          const br = `${s.x + s.w},58`;
          const gemY = s.tip + 8;
          return (
            <g key={i}>
              <polygon points={`${tip} ${br} ${s.x},58`} fill={`rgba(${c1},0.16)`} />
              <polygon points={`${tip} ${bl} ${s.x},58`} fill={`rgba(${c3},0.25)`} />
              <polygon points={`${tip} ${br} ${bl}`} fill="none" stroke={`rgba(${c2},0.86)`} strokeWidth="0.75" strokeLinejoin="round" />
              <line x1={s.x} y1={s.tip + 1.5} x2={s.x} y2="58" stroke={`rgba(${c3},0.72)`} strokeWidth="0.5" />
              <polygon points={`${s.x},${s.tip + 1} ${s.x + 1.5},${gemY} ${s.x},${s.tip + 15} ${s.x - 1.5},${gemY}`} fill={`rgba(${c3},0.5)`} stroke={`rgb(${c2})`} strokeWidth="0.35" />
              {i === 3 && <circle cx={s.x} cy={gemY} r="1.5" fill="#fff" opacity="0.92" className="ice-twinkle" style={{ transformBox: "fill-box", transformOrigin: "center" }} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// Ujung bilah sayap kiri pada kotak 100x80; pangkal sayap di (100,46).
const ICE_WING_TIPS: [number, number][] = [[3, 4], [0, 18], [4, 34], [12, 49], [24, 62]];

/** Sepasang sayap kristal: bilah kaca tembus pandang bertepi beku, mengepak pelan. */
function IceWingPair({
  c1,
  c2,
  c3,
  tips,
  width,
  top,
  tilt,
}: {
  c1: string;
  c2: string;
  c3: string;
  tips: [number, number][];
  width: number;
  top: string;
  tilt: number;
}) {
  const f = (n: number) => n.toFixed(1);
  const blade = ([tx, ty]: [number, number]) => {
    const dx = tx - 100;
    const dy = ty - 46;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const bx = 100 + dx * 0.32;
    const by = 46 + dy * 0.32;
    const w = 2.2 + len * 0.06;
    const ax = bx + nx * w;
    const ay = by + ny * w;
    const cx = bx - nx * w * 0.7;
    const cy = by - ny * w * 0.7;
    return {
      outline: `M100 46 L${f(ax)} ${f(ay)} L${f(tx)} ${f(ty)} L${f(cx)} ${f(cy)} Z`,
      facet: `M100 46 L${f(tx)} ${f(ty)} L${f(cx)} ${f(cy)} Z`,
    };
  };
  const lead = tips[0];
  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${-(width - 10)}%` } : { left: `${-(width - 10)}%` }),
            top,
            width: `${width}%`,
            height: `${width * 0.8}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <span className="absolute inset-0" style={{ transformOrigin: "100% 57%", transform: `rotate(${tilt}deg)` }}>
            <svg viewBox="0 0 100 80" className="ice-wing absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {tips.map((tip, i) => {
                const { outline, facet } = blade(tip);
                return (
                  <g key={i}>
                    <path d={outline} fill={`rgba(${i % 2 ? c1 : c2},0.16)`} stroke={`rgba(${i % 2 ? c1 : c2},0.88)`} strokeWidth="0.9" strokeLinejoin="round" />
                    <path d={facet} fill={`rgba(${c3},0.22)`} />
                    <path d={facet} fill="none" stroke={`rgba(${c3},0.45)`} strokeWidth="0.4" />
                  </g>
                );
              })}
              <path d={`M100 46 L${lead[0]} ${lead[1]}`} stroke={`rgb(${c3})`} strokeOpacity="0.9" strokeWidth="1.05" strokeLinecap="round" />
              {[0.34, 0.68].map((k) => (
                <circle key={k} cx={f(100 + (lead[0] - 100) * k)} cy={f(46 + (lead[1] - 46) * k)} r="1.5" fill="#fff" opacity="0.95" />
              ))}
              {tips.slice(1).map(([tx, ty], i) => (
                <path key={`v${i}`} d={`M100 46 L${f(tx)} ${f(ty)}`} stroke={`rgba(${c3},0.4)`} strokeWidth="0.45" strokeDasharray="2 2.5" />
              ))}
            </svg>
          </span>
        </span>
      ))}
    </>
  );
}

/** Sayap kristal. level 1 kecil, 2 besar, 3 menambah sepasang sayap bawah yang lebih kecil. */
function IceWings({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 | 3 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
      {level === 3 && <IceWingPair c1={c1} c2={c2} c3={c3} tips={ICE_WING_TIPS.slice(1, 4)} width={34} top="30%" tilt={-28} />}
      <IceWingPair
        c1={c1}
        c2={c2}
        c3={c3}
        tips={level === 1 ? ICE_WING_TIPS.slice(1, 5) : ICE_WING_TIPS}
        width={level === 1 ? 38 : 46}
        top="6%"
        tilt={0}
      />
    </div>
  );
}

/** Cincin gyro: elips beku miring yang berputar pelan di belakang foto. */
function IceGyro({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const rings = [
    { ry: 34, color: c2, seconds: 58, reverse: false, start: -24, nodes: 3 },
    { ry: 46, color: c1, seconds: 78, reverse: true, start: 32, nodes: 4 },
  ].slice(0, level);
  return (
    <>
      {rings.map((r, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={"rf-a-spin pointer-events-none absolute " + (r.reverse ? "rf-a-rev" : "")}
          style={{ inset: "-24%", animationDuration: `${r.seconds}s` }}
        >
          <svg viewBox="-100 -100 200 200" className="h-full w-full overflow-visible" style={{ transform: `rotate(${r.start}deg)` }} aria-hidden="true">
            <ellipse rx="96" ry={r.ry} fill="none" stroke={`rgba(${r.color},0.7)`} strokeWidth="0.85" />
            <ellipse rx="90" ry={r.ry - 4.5} fill="none" stroke={`rgba(${c3},0.45)`} strokeWidth="0.55" strokeDasharray="1.5 5.5" />
            {Array.from({ length: r.nodes }, (_, n) => {
              const a = (n / r.nodes) * Math.PI * 2 + 0.5;
              const x = Math.cos(a) * 96;
              const y = Math.sin(a) * r.ry;
              return (
                <path
                  key={n}
                  d={`M${x.toFixed(1)} ${(y - 4).toFixed(1)} L${(x + 2.6).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + 4).toFixed(1)} L${(x - 2.6).toFixed(1)} ${y.toFixed(1)} Z`}
                  fill={`rgba(${c3},0.55)`}
                  stroke={`rgb(${r.color})`}
                  strokeWidth="0.65"
                />
              );
            })}
          </svg>
        </div>
      ))}
    </>
  );
}

/** Berlian es yang mengorbit di luar bingkai; berlian dilawan-putar supaya tetap tegak. */
function IceOrbit({
  c1,
  c2,
  c3,
  count,
  pad,
  seconds,
  reverse,
  seed,
}: {
  c1: string;
  c2: string;
  c3: string;
  count: number;
  pad: number;
  seconds: number;
  reverse: boolean;
  seed: number;
}) {
  if (count <= 0) return null;
  return (
    <div
      aria-hidden="true"
      className={"rf-a-spin pointer-events-none absolute " + (reverse ? "rf-a-rev" : "")}
      style={{ inset: `-${pad}%`, animationDuration: `${seconds}s` }}
    >
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + seed * 0.37;
        const [x, y] = polar(50, a);
        const color = i % 2 === 0 ? c2 : c1;
        const size = i % 3 === 0 ? 12 : 9.5;
        return (
          <svg
            key={i}
            viewBox="0 0 20 26"
            className="absolute overflow-visible"
            style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%`, width: `${size}%`, height: `${size * 1.3}%`, transform: "translate(-50%,-50%)" }}
            aria-hidden="true"
          >
            <g className={"rf-a-spin " + (reverse ? "" : "rf-a-rev")} style={{ animationDuration: `${seconds}s`, transformBox: "fill-box", transformOrigin: "center" }}>
              <polygon points="10,1 17,13 10,25 3,13" fill={`rgba(${c1},0.24)`} stroke={`rgb(${color})`} strokeWidth="1.1" strokeLinejoin="round" />
              <polygon points="10,5 14,13 10,22 10,5" fill={`rgba(${c3},0.55)`} />
              <path d="M10 3 L10 23" stroke={`rgba(${color},0.85)`} strokeWidth="0.55" />
            </g>
          </svg>
        );
      })}
    </div>
  );
}

export function IceFrame({
  tierIndex,
  className,
  compact,
  overlay,
  still,
  children,
}: {
  tierIndex: number;
  className: string;
  compact: boolean;
  innerBackground?: string;
  overlay?: ReactNode;
  still: boolean;
  children: ReactNode;
}) {
  const look = ICE_LOOKS[tierIndex] ?? ICE_LOOKS[ICE_LOOKS.length - 1];
  const [c1, c2, c3] = look.colors;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const hi = look.rarity >= 4 ? "#eff8ff" : "#ffffff";
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#8aa6c0,#d6e7f5)"
      : look.rarity >= 4
        ? `conic-gradient(from 0deg, ${hi}, rgb(${c3}), rgb(${c1}), ${hi}, rgb(${c2}), rgb(${c3}), rgb(${c1}), rgb(${c3}), ${hi})`
        : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const tag = getGachaFrameMeta("ice", tierIndex)?.kanji ?? "";
  const backgroundGlow = (look.rarity >= 4 ? 0.09 : 0.04 + look.aura * 0.06).toFixed(2);
  // Kekuatan aura WebGL2 es (mandala salju, aurora, kristal, retakan beku).
  const auraPower = look.rarity >= 4 ? 1.2 + (look.aura - 1.34) * 0.6 : 0.45 + look.aura * 0.8;
  // Orb roh es sekarang digambar mesin WebGL2 (orbit 3D depan-belakang foto), bukan SpiritOrbs generik.
  const orbCount = look.orbs > 0 ? (compact ? Math.min(look.orbs, 3) : Math.min(look.orbs, 12)) : 0;
  const tickCount = compact ? Math.min(look.ticks, 16) : look.ticks;
  const snowCount = compact ? Math.min(look.snow, 6) : still ? Math.min(look.snow, 12) : look.snow;
  const shardCount = compact ? Math.min(look.crystals, 4) : look.crystals;
  const kanjiCount = look.mandala >= 3 ? 16 : look.mandala >= 2 ? 14 : 12;
  const ringSeconds = Math.max(6, 12 - tierIndex * 0.4);
  const glowBlur = 4 + look.aura * 4.5;
  const glowBlur2 = 8 + look.aura * 8;
  const rootStyle = { "--rf-c": c1, "--ice-c1": c1, "--ice-c2": c2, "--ice-c3": c3 } as CSSProperties;

  return (
    <div
      className={"relative " + className + (still ? " rf-still" : "")}
      style={rootStyle}
      data-rank-tier={tierIndex}
      data-rank-side="ice"
      data-ice-rarity={ICE_RARITY_NAMES[look.rarity]}
      data-ice-name={tag}
    >
      <style>{ICE_FRAME_CSS}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{ inset: "-22%", background: `radial-gradient(circle, rgba(${c1},${backgroundGlow}) 0%, rgba(${c2},0.05) 42%, transparent 68%)` }}
      />

      {/* Aura es WebGL2: mandala salju berlipat, aurora, kristal tumbuh, retakan beku, berlian orbit, partikel. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <IceAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.75 + look.aura * 0.30}
            grade={tierIndex / (ICE_LOOKS.length - 1)}
            rarity={look.rarity}
            variant={tierIndex}
            prism={look.prism}
            compact={compact}
            orbs={orbCount}
          />
        </div>
      )}

      {/* Lapisan dekoratif (warna ikut bergeser pelan pada mythic+). */}
      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "ice-prism" : "")}>
        {look.aurora && !compact && <IceAurora c1={c1} c2={c2} c3={c3} />}
        {look.halo && !compact && <IceHalo c1={c1} c2={c2} c3={c3} />}
        {look.wings > 0 && !compact && <IceWings c1={c1} c2={c2} c3={c3} level={look.wings as 1 | 2 | 3} />}
        {look.gyro > 0 && !compact && <IceGyro c1={c1} c2={c2} c3={c3} level={look.gyro as 1 | 2} />}
        {look.mandala > 0 && !compact && (
          <>
            <IceMandala c1={c1} c2={c2} c3={c3} variant={0} seconds={86} reverse={false} inset={24} />
            {look.mandala >= 2 && <IceMandala c1={c1} c2={c2} c3={c3} variant={1} seconds={58} reverse inset={10} />}
            {look.mandala >= 3 && <IceMandala c1={c1} c2={c2} c3={c3} variant={2} seconds={40} reverse={false} inset={2} />}
          </>
        )}
        {look.crown && !compact && <IceCrown c1={c1} c2={c2} c3={c3} />}
        <IceShards c1={c1} c2={c2} c3={c3} count={shardCount} />
        <IceTicks c1={c1} c2={c2} count={tickCount} />
        {look.dash && <IceDash c2={c2} c3={c3} strong={look.rarity >= 3} />}
        {look.mandala > 0 && !compact && <IceKanjiRing c1={c1} c2={c2} count={kanjiCount} seconds={50} reverse={false} inset={8} />}
        {look.orbit > 0 && !compact && (
          <>
            <IceOrbit c1={c1} c2={c2} c3={c3} count={Math.min(look.orbit, 6)} pad={10} seconds={26} reverse={false} seed={tierIndex} />
            {look.crown && <IceOrbit c1={c1} c2={c2} c3={c3} count={look.orbit - 2} pad={20} seconds={40} reverse seed={tierIndex + 5} />}
          </>
        )}
      </div>

      {/* Cincin es berputar. */}
      <span
        aria-hidden="true"
        className="rf-ring rf-a-spin pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: ring,
          animationDuration: `${ringSeconds}s`,
          boxShadow: `0 0 calc(${glowBlur.toFixed(1)}px + var(--ice-surge, 0) * ${compact ? 6 : 16}px) rgba(${c1},0.62), 0 0 calc(${glowBlur2.toFixed(1)}px + var(--ice-surge, 0) * ${compact ? 10 : 30}px) rgba(${c2},0.32), inset 0 0 3px rgba(${c3},0.4)`,
        }}
      />

      <IceSnow c1={c1} c2={c2} count={snowCount} compact={compact} />

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: "radial-gradient(circle at 50% 32%, #183a56 0%, #0b2036 48%, #06121f 82%)" }}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 15% 14%, rgba(255,255,255,0.12), transparent 22%), radial-gradient(circle at 86% 85%, rgba(${c2},0.17), transparent 26%), linear-gradient(180deg, rgba(255,255,255,0.05), transparent 34%)`,
          }}
        />
        {look.glare && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
            <span
              className="ice-glare absolute left-[-70%] top-[-30%] h-[160%] w-[42%]"
              style={{
                background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.55), rgba(${c2},0.38), transparent)`,
                transform: "rotate(18deg)",
                mixBlendMode: "screen",
              }}
            />
          </div>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.55), inset 0 0 14px rgba(${c2},0.2)` }}
        />
      </div>

      {/* Orb roh es yang sedang lewat di DEPAN foto (lapis belakang digambar di IceAura utama). */}
      {orbCount > 0 && look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <IceAura
            layer="front"
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.75 + look.aura * 0.30}
            grade={tierIndex / (ICE_LOOKS.length - 1)}
            rarity={look.rarity}
            variant={tierIndex}
            prism={look.prism}
            compact={compact}
            orbs={orbCount}
          />
        </div>
      )}

      {overlay}
    </div>
  );
}

export default IceFrame;