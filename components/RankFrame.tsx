"use client";

import {
  useEffect,
  useId,
  useMemo,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { RANKS, getRankForLevel } from "@/lib/gamification";
import SpiritOrbs from "@/components/SpiritOrbs";

/**
 * Bingkai avatar yang makin mewah dan hidup seiring rank naik.
 * Urutan tingkat = urutan di RANKS (lib/gamification.ts). Jika RANKS lebih panjang
 * dari daftar tampilan di bawah, rank di atasnya memakai gaya tertinggi.
 *
 * Warna rank sengaja tetap (tidak mengikuti tema) supaya identitas rank konsisten.
 * Semua gerakan mati otomatis untuk pengguna yang memilih "kurangi gerakan".
 */

type Orbit = { count: number; seconds: number; reverse?: boolean };

type Tier = {
  /** Latar cincin (linear/conic gradient). */
  ring: string;
  /** Warna aksen "r,g,b" untuk cahaya, gelombang, partikel, dan sinar. */
  color: string;
  /** Kekuatan aura di luar cincin: 0 = tanpa aura. */
  glow: number;
  /** Aura berdenyut. */
  pulse: boolean;
  /** Seluruh dekorasi berganti warna pelan (pelangi). */
  prism: boolean;
  /** Detik per putaran cincin; null = cincin diam. */
  spin: number | null;
  /** Detik per putaran kilau di cincin; null = tanpa kilau. */
  glint: number | null;
  /** Jumlah gelombang cahaya yang melebar keluar (0-2). */
  ripples: number;
  /** Kekuatan sinar menyebar di belakang foto (0 = tanpa). */
  rays: number;
  /** Lapisan sinar kedua yang berputar berlawanan arah. */
  raysDouble?: boolean;
  /** Dua lingkaran sihir putus-putus yang berputar pelan di sekeliling foto. */
  circles?: boolean;
  /** Cincin tipis kedua yang berputar berlawanan arah. */
  outerRing: boolean;
  /** Lapisan partikel yang mengorbit foto. */
  orbits: Orbit[];
  /** Jumlah bara/percikan yang naik (hanya tampilan penuh, bukan dock). */
  rise: number;
  /** Sudut (derajat) tiap bintang berkelip di tepi cincin. */
  sparkles: number[];
  /** Mahkota kecil di atas bingkai. */
  crown: "gold" | "royal" | "dark" | null;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
};

/**
 * Tebal cincin utama [dock, profil] dalam px. Sengaja sama untuk semua rank di atas Minarai
 * supaya cincin tetap tipis; tingkat rank terlihat dari efek di sekelilingnya, bukan dari tebal cincin.
 */
const RING_THIN: [number, number] = [2, 3.5];

const TIERS: Tier[] = [
  // 0 Minarai: sederhana
  { ring: "linear-gradient(135deg,#8b9098,#555a62)", color: "150,155,165", glow: 0, pulse: false, prism: false, spin: null, glint: null, ripples: 0, rays: 0, outerRing: false, orbits: [], rise: 0, sparkles: [], crown: null, thickness: [1.5, 3] },
  // 1 Kenshi: baja perak, kilau lewat
  { ring: "linear-gradient(135deg,#eef4fc,#7f93ad 50%,#eef4fc)", color: "170,200,240", glow: 0.6, pulse: false, prism: false, spin: null, glint: 4, ripples: 0, rays: 0, outerRing: false, orbits: [], rise: 0, sparkles: [], crown: null, thickness: RING_THIN },
  // 2 Bushi: perunggu, kilau, satu bara mengorbit
  { ring: "linear-gradient(135deg,#f6cf9c,#a2622f 50%,#ecb277)", color: "240,160,90", glow: 0.8, pulse: false, prism: false, spin: null, glint: 3.4, ripples: 0, rays: 0, outerRing: false, orbits: [{ count: 1, seconds: 7 }], rise: 0, sparkles: [], crown: null, thickness: RING_THIN },
  // 3 Samurai: merah tua dan emas, aura berdenyut, gelombang
  { ring: "linear-gradient(135deg,#ff8a8a,#b3202a 50%,#f4c86a)", color: "255,80,90", glow: 1, pulse: true, prism: false, spin: null, glint: 3, ripples: 1, rays: 0, outerRing: false, orbits: [{ count: 2, seconds: 6 }], rise: 0, sparkles: [], crown: null, thickness: RING_THIN },
  // 4 Hatamoto: ungu dan emas, cincin berputar, orbit
  { ring: "conic-gradient(#7c5cff,#d9b3ff,#f4c86a,#7c5cff)", color: "170,130,255", glow: 1.2, pulse: true, prism: false, spin: 8, glint: 3, ripples: 1, rays: 0, outerRing: false, orbits: [{ count: 2, seconds: 5.5 }], rise: 0, sparkles: [60, 240], crown: null, thickness: RING_THIN },
  // 5 Daimyo: zamrud dan emas, sinar lembut, dua orbit, bara naik
  { ring: "conic-gradient(#10b981,#b9f5dc,#f4c86a,#10b981)", color: "70,230,170", glow: 1.3, pulse: true, prism: false, spin: 6, glint: 2.8, ripples: 1, rays: 0.28, outerRing: false, orbits: [{ count: 3, seconds: 5 }, { count: 2, seconds: 9, reverse: true }], rise: 3, sparkles: [45, 225], crown: null, thickness: RING_THIN },
  // 6 Shogun: emas logam, sinar penuh, cincin kedua, mahkota
  { ring: "conic-gradient(#fff3b0,#f4b73a,#a8710f,#ffe08a,#fff3b0)", color: "255,205,90", glow: 1.6, pulse: true, prism: false, spin: 4.5, glint: 2.4, ripples: 2, rays: 0.5, outerRing: true, orbits: [{ count: 3, seconds: 4.5 }, { count: 3, seconds: 8, reverse: true }], rise: 5, sparkles: [30, 150, 270], crown: "gold", thickness: RING_THIN },
  // 7 Tenkaichi: putih-emas kerajaan + ruby, sinar ganda, lingkaran sihir, mahkota berpermata
  { ring: "conic-gradient(#ffffff,#ffe28a,#f4b73a,#ff4d5a,#ffe28a,#ffffff)", color: "255,232,160", glow: 2.4, pulse: true, prism: false, spin: 3.5, glint: 1.8, ripples: 2, rays: 0.7, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 5, seconds: 4 }, { count: 4, seconds: 7, reverse: true }], rise: 9, sparkles: [20, 80, 140, 200, 260, 320], crown: "royal", thickness: RING_THIN },
  // 8 Hao: aurora perak-ungu-merah muda, tiga lapis orbit
  { ring: "conic-gradient(#ffffff,#a8f0ff,#b69cff,#ffb3e6,#ffffff)", color: "200,215,255", glow: 2.6, pulse: true, prism: false, spin: 3.2, glint: 1.6, ripples: 2, rays: 0.75, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 6, seconds: 3.8 }, { count: 5, seconds: 6.5, reverse: true }, { count: 4, seconds: 10 }], rise: 11, sparkles: [15, 60, 105, 150, 195, 240, 285, 330], crown: "royal", thickness: RING_THIN },
  // 9 Ryujin: giok dan emas, sinar ganda, tiga lapis orbit
  { ring: "conic-gradient(#fff7c2,#3df2b0,#0fa37f,#f4c86a,#7dffd9,#fff7c2)", color: "100,255,205", glow: 2.8, pulse: true, prism: false, spin: 3, glint: 1.5, ripples: 2, rays: 0.8, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 6, seconds: 3.6 }, { count: 5, seconds: 6, reverse: true }, { count: 5, seconds: 9.5 }], rise: 12, sparkles: [10, 46, 82, 118, 154, 190, 226, 262, 298, 334], crown: "royal", thickness: RING_THIN },
  // 10 Mugen: pelangi berganti warna pelan, empat lapis orbit, paling padat
  { ring: "conic-gradient(#ffffff,#ffd36a,#ff6ad5,#6ad7ff,#9cff9c,#ffffff)", color: "255,200,120", glow: 3.2, pulse: true, prism: true, spin: 2.6, glint: 1.4, ripples: 2, rays: 0.9, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 7, seconds: 3.4 }, { count: 6, seconds: 5.8, reverse: true }, { count: 5, seconds: 8.5 }, { count: 4, seconds: 12, reverse: true }], rise: 14, sparkles: [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], crown: "royal", thickness: RING_THIN },
  // 11 Tenjin: biru langit, putih, dan emas; empat lapis orbit, lebih padat dari Mugen
  { ring: "conic-gradient(#ffffff,#9fd8ff,#6aa8ff,#c9a8ff,#ffe28a,#ffffff)", color: "170,215,255", glow: 3.4, pulse: true, prism: false, spin: 2.4, glint: 1.3, ripples: 2, rays: 0.95, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 8, seconds: 3.2 }, { count: 7, seconds: 5.4, reverse: true }, { count: 6, seconds: 8 }, { count: 5, seconds: 11.5, reverse: true }], rise: 16, sparkles: [0, 26, 51, 77, 103, 129, 154, 180, 206, 231, 257, 283, 309, 334], crown: "royal", thickness: RING_THIN },
  // 12 Kensei: baja perak berujung merah ruby dan emas; lima lapis orbit
  { ring: "conic-gradient(#ffffff,#d6dde8,#8896ab,#ff4d5a,#ffe28a,#ffffff)", color: "235,240,255", glow: 3.6, pulse: true, prism: false, spin: 2.2, glint: 1.2, ripples: 2, rays: 1, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 8, seconds: 3 }, { count: 7, seconds: 5, reverse: true }, { count: 6, seconds: 7.5 }, { count: 5, seconds: 10.5, reverse: true }, { count: 4, seconds: 14 }], rise: 18, sparkles: [0, 23, 45, 68, 90, 113, 135, 158, 180, 203, 225, 248, 270, 293, 315, 338], crown: "royal", thickness: RING_THIN },
  // 13 Nihonjin: putih-emas berganti warna pelan, paling megah dari semuanya
  { ring: "conic-gradient(#ffffff,#ffd36a,#ff6ad5,#6ad7ff,#9cff9c,#ffe28a,#ffffff)", color: "255,225,150", glow: 4, pulse: true, prism: true, spin: 2, glint: 1.1, ripples: 2, rays: 1, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 9, seconds: 2.9 }, { count: 8, seconds: 4.8, reverse: true }, { count: 7, seconds: 7 }, { count: 6, seconds: 10, reverse: true }, { count: 5, seconds: 13.5 }], rise: 20, sparkles: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340], crown: "royal", thickness: RING_THIN },
];

/** Indeks tingkat tampilan (0 = paling sederhana) untuk sebuah level. */
export function getRankTier(level: number): number {
  const rank = getRankForLevel(level);
  const index = RANKS.findIndex((item) => item.name === rank.name);
  return Math.min(Math.max(index, 0), TIERS.length - 1);
}

/** Jumlah tingkat tampilan yang sudah dirancang. Rank di atasnya memakai gaya tertinggi. */
export const RANK_TIER_COUNT = TIERS.length;

// ---------------------------------------------------------------------------
// Varian "aura": cincin tipis + energi berpendar yang menyelimuti foto.
// ---------------------------------------------------------------------------
export type RankFrameVariant = "ring" | "aura";

type Aura = {
  /** Tiga warna "r,g,b" yang saling berputar di aura. */
  colors: [string, string, string];
  /** Kekuatan aura (terang dan lebar). */
  strength: number;
  /** Jumlah lidah energi yang naik. */
  wisps: number;
  /** Aura berkedip seperti api. */
  flicker: boolean;
  /** Detik per putaran lapisan aura. */
  swirl: number;
};

// Sejajar dengan TIERS (indeks yang sama). null = tanpa aura.
const AURAS: (Aura | null)[] = [
  null, // Minarai
  { colors: ["190,215,255", "235,245,255", "140,170,225"], strength: 0.55, wisps: 0, flicker: false, swirl: 14 }, // Kenshi: kabut perak
  { colors: ["255,190,120", "255,225,170", "210,120,60"], strength: 0.7, wisps: 2, flicker: false, swirl: 12 }, // Bushi: pendar perunggu
  { colors: ["255,70,80", "255,170,90", "200,30,50"], strength: 0.85, wisps: 5, flicker: true, swirl: 9 }, // Samurai: api merah
  { colors: ["160,110,255", "220,180,255", "255,205,110"], strength: 0.9, wisps: 6, flicker: false, swirl: 9 }, // Hatamoto: energi ungu
  { colors: ["50,230,160", "180,255,220", "255,215,110"], strength: 1, wisps: 7, flicker: false, swirl: 8 }, // Daimyo: zamrud
  { colors: ["255,205,80", "255,240,170", "255,150,40"], strength: 1.1, wisps: 9, flicker: true, swirl: 7 }, // Shogun: cahaya emas
  { colors: ["255,236,170", "255,255,255", "255,90,100"], strength: 1.2, wisps: 10, flicker: true, swirl: 6 }, // Tenkaichi: putih-emas dan ruby
  { colors: ["190,215,255", "235,225,255", "255,170,230"], strength: 1.3, wisps: 10, flicker: true, swirl: 5.5 }, // Hao: aurora
  { colors: ["80,255,190", "200,255,230", "255,225,120"], strength: 1.4, wisps: 10, flicker: true, swirl: 5 }, // Ryujin: giok
  { colors: ["255,255,255", "255,214,120", "255,120,220"], strength: 1.5, wisps: 12, flicker: true, swirl: 4.5 }, // Mugen: cahaya tak berbatas
  { colors: ["150,205,255", "235,240,255", "200,170,255"], strength: 1.55, wisps: 13, flicker: true, swirl: 4.2 }, // Tenjin: cahaya langit
  { colors: ["235,240,255", "255,90,100", "255,225,150"], strength: 1.65, wisps: 15, flicker: true, swirl: 3.9 }, // Kensei: kilat bilah perak dan ruby
  { colors: ["255,240,190", "255,255,255", "170,220,255"], strength: 1.8, wisps: 16, flicker: true, swirl: 3.5 }, // Nihonjin: cahaya ilahi
];

// Posisi awal lidah energi: [x %, bawah %] terhadap bingkai. Sebagian keluar dari sisi, sebagian dari atas.
const WISP_POSITIONS: [number, number][] = [
  [8, 30], [92, 30], [16, 52], [84, 52], [30, 72],
  [70, 72], [50, 78], [4, 10], [96, 10], [40, 76],
  [22, 40], [78, 40], [36, 88], [64, 88], [12, 74], [88, 74],
];

function AuraLayers({ aura, compact, tierIndex }: { aura: Aura; compact: boolean; tierIndex: number }) {
  const [c1, c2, c3] = aura.colors;
  // Aura membesar seiring rank: di dock ikut naik tipis, di profil naik jelas di rank tinggi.
  const grow = compact ? 1 + Math.min(tierIndex, 13) * 0.018 : 1 + Math.max(0, tierIndex - 4) * 0.05;
  const size = (compact ? 0.23 : 0.26) * (0.7 + aura.strength * 0.3) * grow;
  const blur = (compact ? 5 : 12) * (0.8 + aura.strength * 0.2);
  const edge = (0.5 / (0.5 + size)) * 100;
  const mask = `radial-gradient(circle closest-side, transparent ${edge - 6}%, #000 ${edge + 4}%, transparent 100%)`;
  const opacity = Math.min(1, 0.55 + aura.strength * 0.4);

  const swirlA = `conic-gradient(from 0deg, rgba(${c1},0.95), rgba(${c1},0) 22%, rgba(${c2},0.9) 38%, rgba(${c2},0) 58%, rgba(${c3},0.9) 76%, rgba(${c1},0.95))`;
  const swirlB = `conic-gradient(from 120deg, rgba(${c3},0.85), rgba(${c3},0) 25%, rgba(${c1},0.9) 45%, rgba(${c1},0) 65%, rgba(${c2},0.85) 85%, rgba(${c3},0.85))`;

  const wispCount = compact ? Math.min(aura.wisps, tierIndex >= 10 ? 8 : tierIndex >= 6 ? 7 : 6) : aura.wisps;
  const wispWidth = compact ? "15%" : "14%";
  const wispHeight = compact
    ? `${(36 + Math.min(tierIndex, 13) * 0.5).toFixed(1)}%`
    : `${(42 + Math.max(0, tierIndex - 4) * 2.4).toFixed(1)}%`;

  return (
    <>
      {/* Pendar inti yang bernapas */}
      <span
        className={"rf-breathe absolute rounded-full " + (aura.flicker ? "rf-flicker" : "")}
        style={{
          inset: `${-size * 60}%`,
          background: `radial-gradient(circle closest-side, rgba(${c1},${(0.6 * aura.strength).toFixed(2)}) 0 55%, rgba(${c2},${(0.3 * aura.strength).toFixed(2)}) 72%, transparent 100%)`,
          filter: `blur(${blur * 0.5}px)`,
        }}
      />

      {/* Dua lapis cahaya berputar berlawanan arah */}
      <span
        className="rf-a-spin absolute rounded-full"
        style={{
          inset: `${-size * 100}%`,
          background: swirlA,
          filter: `blur(${blur}px)`,
          WebkitMaskImage: mask,
          maskImage: mask,
          opacity,
          animationDuration: `${aura.swirl}s`,
        }}
      />
      <span
        className="rf-a-spin rf-a-rev absolute rounded-full"
        style={{
          inset: `${-size * 100}%`,
          background: swirlB,
          filter: `blur(${blur}px)`,
          WebkitMaskImage: mask,
          maskImage: mask,
          opacity,
          animationDuration: `${aura.swirl * 1.6}s`,
        }}
      />

      {/* Lidah energi yang naik seperti api */}
      {Array.from({ length: wispCount }, (_, index) => {
        const [x, bottom] = WISP_POSITIONS[index % WISP_POSITIONS.length];
        const color = index % 2 ? c2 : c1;
        return (
          <span
            key={index}
            className="rf-wisp"
            style={{
              left: `${x}%`,
              bottom: `${bottom}%`,
              width: wispWidth,
              height: wispHeight,
              background: `radial-gradient(ellipse at 50% 85%, rgba(${color},0.95) 0, rgba(${color},0) 72%)`,
              filter: `blur(${compact ? 3 : 5}px)`,
              animationDelay: `${(index * 0.37) % 2.4}s`,
              animationDuration: `${2.2 + (index % 4) * 0.4}s`,
            }}
          />
        );
      })}
    </>
  );
}

const RANK_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
@keyframes rf-pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
@keyframes rf-hue { to { filter: hue-rotate(360deg); } }
@keyframes rf-twinkle {
  0%, 100% { opacity: 0.15; transform: translate(-50%, -50%) scale(0.4); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
}
@keyframes rf-ripple {
  0% { transform: scale(1); opacity: 0.75; }
  100% { transform: scale(1.55); opacity: 0; }
}
@keyframes rf-burst {
  0% { transform: scale(0.92); opacity: 1; }
  100% { transform: scale(var(--rf-burst, 2.1)); opacity: 0; }
}
@keyframes rf-rise {
  0% { transform: translate(-50%, 0) scale(0.5); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translate(-50%, -72px) scale(1); opacity: 0; }
}
@keyframes rf-float {
  0%, 100% { transform: translate(-50%, 0); }
  50% { transform: translate(-50%, -2px); }
}
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-a-hue { animation: rf-hue 6s linear infinite; }
.rf-pulse { animation: rf-pulse 2.8s ease-in-out infinite; }
.rf-ripple {
  position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid rgb(var(--rf-c));
  opacity: 0;
  animation: rf-ripple 3.2s ease-out infinite;
}
.rf-burst {
  position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 3px solid rgb(var(--rf-c));
  box-shadow: 0 0 22px 2px rgba(var(--rf-c), 0.85), inset 0 0 14px rgba(var(--rf-c), 0.6);
  animation: rf-burst 1.15s ease-out forwards;
}
.rf-dot {
  position: absolute; transform: translate(-50%, -50%); border-radius: 9999px; pointer-events: none;
  background: radial-gradient(circle, #fff 0 26%, rgb(var(--rf-c)) 52%, transparent 76%);
}
.rf-spark {
  position: absolute;
  width: var(--rf-spark, 7px);
  height: var(--rf-spark, 7px);
  transform: translate(-50%, -50%);
  background: #fff6d6;
  clip-path: polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%);
  pointer-events: none;
  animation: rf-twinkle 2.4s ease-in-out infinite;
}
.rf-rise {
  position: absolute; border-radius: 9999px; pointer-events: none;
  width: 6px; height: 6px;
  background: radial-gradient(circle, #fff 0 30%, rgb(var(--rf-c)) 60%, transparent 80%);
  opacity: 0;
  animation: rf-rise 3.6s ease-out infinite;
}
.rf-crown { animation: rf-float 3s ease-in-out infinite; }
@keyframes rf-breathe {
  0%, 100% { transform: scale(0.94); opacity: 0.75; }
  50% { transform: scale(1.07); opacity: 1; }
}
@keyframes rf-flicker {
  0%, 100% { opacity: 0.85; }
  12% { opacity: 1; }
  27% { opacity: 0.7; }
  41% { opacity: 1; }
  63% { opacity: 0.78; }
  80% { opacity: 0.95; }
}
@keyframes rf-wisp {
  0% { transform: translate(-50%, 10%) scale(0.6); opacity: 0; }
  25% { opacity: 0.95; }
  100% { transform: translate(-50%, -85%) scale(1.1, 1.5); opacity: 0; }
}
.rf-breathe { animation: rf-breathe 3.4s ease-in-out infinite; }
.rf-flicker { animation: rf-breathe 3.4s ease-in-out infinite, rf-flicker 1.7s linear infinite; }
.rf-wisp {
  position: absolute; border-radius: 50% 50% 40% 40%; pointer-events: none;
  transform-origin: 50% 100%;
  opacity: 0;
  animation: rf-wisp 2.6s ease-out infinite;
}
@keyframes rf-void {
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(1.85); opacity: 0; }
}
.rf-void {
  position: absolute; inset: 0; border-radius: 9999px; pointer-events: none;
  border: 2px solid rgba(var(--rf-c), 0.7);
  box-shadow: 0 0 16px rgba(var(--rf-c), 0.4), inset 0 0 16px rgba(var(--rf-c), 0.22);
  animation: rf-void 3.6s ease-out infinite;
}
.rf-layer { will-change: transform; }
/* Bingkai "diam": semua gerakan dijeda (dipakai di daftar pilihan supaya ringan). */
.rf-still, .rf-still * { animation-play-state: paused !important; }
.rf-still .rf-burst { display: none; }
.rf-ember {
  position: absolute; border-radius: 9999px; pointer-events: none;
  width: 6px; height: 6px;
  background: radial-gradient(circle, #ffe0b0 0 22%, rgb(var(--rf-c)) 55%, transparent 80%);
  opacity: 0;
  animation: rf-rise 3.6s ease-out infinite;
}
/* ---- Sisi gelap: aura energi mengalir naik ---- */
@keyframes rf-d-rise {
  from { transform: translateY(0); }
  to { transform: translateY(-50%); }
}
@keyframes rf-d-waft {
  from { transform: translateX(-3%) scaleX(0.97); }
  to { transform: translateX(3%) scaleX(1.04); }
}
@keyframes rf-d-ember {
  0% { transform: translate(-50%, 0) scale(0.6); opacity: 0; }
  12% { opacity: 1; }
  100% { transform: translate(calc(-50% + var(--dx)), var(--dy)) scale(0.3); opacity: 0; }
}
@keyframes rf-d-bolt {
  0%, 84%, 100% { opacity: 0; }
  86% { opacity: 1; }
  88% { opacity: 0.1; }
  90% { opacity: 1; }
  94% { opacity: 0; }
}
.rf-d-rise {
  will-change: transform;
  animation-name: rf-d-rise; animation-timing-function: linear; animation-iteration-count: infinite;
}
.rf-d-waft {
  will-change: transform;
  animation-name: rf-d-waft; animation-timing-function: ease-in-out;
  animation-iteration-count: infinite; animation-direction: alternate;
}
.rf-d-ember {
  position: absolute; pointer-events: none; border-radius: 9999px; opacity: 0;
  animation-name: rf-d-ember; animation-timing-function: ease-out; animation-iteration-count: infinite;
}
.rf-d-bolt {
  position: absolute; pointer-events: none; opacity: 0; overflow: visible;
  animation-name: rf-d-bolt; animation-timing-function: linear; animation-iteration-count: infinite;
}
@keyframes rf-d-wing {
  0%, 100% { transform: rotate(-2.5deg) scaleY(1); }
  50% { transform: rotate(3.5deg) scaleY(0.95); }
}
.rf-d-wing { will-change: transform; animation: rf-d-wing 4.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, .rf-a-hue, .rf-pulse, .rf-spark, .rf-rise, .rf-crown, .rf-ripple, .rf-burst,
  .rf-breathe, .rf-flicker, .rf-wisp, .rf-void, .rf-ember,
  .rf-d-rise, .rf-d-waft, .rf-d-ember, .rf-d-bolt, .rf-d-wing,
  .rf-c-heart, .rf-c-bubble, .rf-c-twinkle, .rf-c-wing, .rf-c-bow, .rf-c-puff, .rf-c-sway, .rf-c-petal { animation: none !important; }
  .rf-d-ember, .rf-d-bolt, .rf-c-heart, .rf-c-bubble, .rf-c-petal { display: none; }
  .rf-ripple, .rf-burst, .rf-rise, .rf-wisp, .rf-void, .rf-ember { display: none; }
  .rf-spark { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
  .rf-feather { display: none; }
}
  /* ---- Tema terang (Akari): efek sisi Light dibuat lebih pekat agar terbaca di latar krem ---- */
:root[data-fude-theme="akari"] {
  --rf-l-dim: 0.66;   /* makin kecil = makin gelap */
  --rf-l-sat: 1.7;    /* makin besar = makin pekat warnanya */
}
@keyframes rf-hue-light {
  from { filter: brightness(var(--rf-l-dim)) saturate(var(--rf-l-sat)) hue-rotate(0deg); }
  to   { filter: brightness(var(--rf-l-dim)) saturate(var(--rf-l-sat)) hue-rotate(360deg); }
}
:root[data-fude-theme="akari"] .rf-fx {
  filter: brightness(var(--rf-l-dim)) saturate(var(--rf-l-sat));
}
:root[data-fude-theme="akari"] .rf-fx.rf-a-hue { animation-name: rf-hue-light; }
:root[data-fude-theme="akari"] .rf-ring {
  box-shadow: 0 0 0 1px rgba(92,62,22,0.45), 0 1px 4px rgba(92,62,22,0.25);
}
:root[data-fude-theme="akari"] .rf-spark { background: #e0a21f; }
:root[data-fude-theme="akari"] .rf-rise,
:root[data-fude-theme="akari"] .rf-burst {
  filter: brightness(var(--rf-l-dim)) saturate(var(--rf-l-sat));
}
  .rf-lstar { color: rgb(var(--rf-c)); filter: drop-shadow(0 0 4px rgba(var(--rf-c),0.85)); }
  .rf-lwing { filter: drop-shadow(0 0 5px rgba(var(--rf-c),0.55)); }
  .rf-lpillar { filter: blur(7px); }
  .rf-lrays {
    -webkit-mask-image: radial-gradient(circle closest-side, transparent 58%, #000 64%, #000 88%, transparent 100%);
    mask-image: radial-gradient(circle closest-side, transparent 58%, #000 64%, #000 88%, transparent 100%);
  }
  .rf-lhalo {
    position: absolute; left: 50%; width: 46%; height: 13%; pointer-events: none;
    border-radius: 9999px;
    border: 2px solid rgba(255,246,208,0.95);
    background: radial-gradient(ellipse at center, rgba(255,251,228,0.45), transparent 70%);
    box-shadow: 0 0 12px rgba(var(--rf-c),0.9), 0 0 28px rgba(var(--rf-c),0.5), inset 0 0 8px rgba(255,255,255,0.75);
  }
  @keyframes rf-feather-fall {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
    12% { opacity: 0.95; }
    85% { opacity: 0.8; }
    100% { transform: translate(var(--fx, 18px), var(--fy, 130px)) rotate(70deg); opacity: 0; }
  }
  .rf-feather {
    position: absolute; pointer-events: none; width: 10px; height: 19px; opacity: 0;
    border-radius: 90% 10% 90% 10%;
    background: radial-gradient(ellipse at 40% 35%, #fffef6 0%, #ffe9a8 58%, rgba(var(--rf-c),0.75) 100%);
    box-shadow: 0 0 7px rgba(var(--rf-c),0.7);
    animation: rf-feather-fall 6s linear infinite;
  }
  .rf-lring { filter: drop-shadow(0 0 3px rgba(var(--rf-c),0.9)); }
.rf-lring-t {
  fill: #fff6d6; font-family: serif; font-weight: 700;
  stroke: rgba(20,14,6,0.55); stroke-width: 0.9px; paint-order: stroke fill;
}
:root[data-fude-theme="akari"] .rf-lring { filter: brightness(var(--rf-l-dim)) saturate(var(--rf-l-sat)); }
:root[data-fude-theme="akari"] .rf-lring-t { fill: rgb(var(--rf-c)); stroke: rgba(255,255,255,0.8); }
/* ---- Sisi cute: pastel, hati melayang, gelembung, kelap-kelip, pita, sayap peri ---- */
@keyframes rf-c-heart-up {
  0% { transform: translate(-50%, 10%) scale(0.45) rotate(-10deg); opacity: 0; }
  18% { opacity: 0.95; }
  100% { transform: translate(-50%, calc(-1 * var(--rf-c-lift, 60px))) scale(1.05) rotate(10deg); opacity: 0; }
}
@keyframes rf-c-bubble-up {
  0% { transform: translateY(0) scale(0.6); opacity: 0; }
  30% { opacity: 0.75; }
  100% { transform: translateY(calc(-1 * var(--rf-c-lift, 60px))) scale(1.05); opacity: 0; }
}
@keyframes rf-c-twinkle {
  0%, 100% { transform: translate(-50%, -50%) scale(0.35) rotate(0deg); opacity: 0.3; }
  50% { transform: translate(-50%, -50%) scale(1.05) rotate(40deg); opacity: 1; }
}
@keyframes rf-c-wing {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}
@keyframes rf-c-bob {
  0%, 100% { transform: translate(-50%, 0) rotate(-3deg); }
  50% { transform: translate(-50%, -9%) rotate(3deg); }
}
.rf-c-heart {
  position: absolute; pointer-events: none; opacity: 0;
  animation: rf-c-heart-up 4s ease-out infinite;
}
.rf-c-bubble {
  position: absolute; pointer-events: none; border-radius: 9999px; opacity: 0;
  border: 1px solid rgba(255,255,255,0.9);
  background: radial-gradient(circle at 35% 30%, rgba(255,255,255,0.95), rgba(var(--rf-c),0.25) 58%, transparent 72%);
  animation: rf-c-bubble-up 5.4s ease-in infinite;
}
.rf-c-twinkle {
  position: absolute; pointer-events: none;
  transform: translate(-50%, -50%);
  animation: rf-c-twinkle 2.8s ease-in-out infinite;
}
.rf-c-wing { animation: rf-c-wing 2.4s ease-in-out infinite; }
.rf-c-bow {
  transform: translate(-50%, 0);
  animation: rf-c-bob 3.4s ease-in-out infinite;
}
@keyframes rf-c-drift {
  0%, 100% { transform: translate(0, 0) scale(1) rotate(var(--rot, 0deg)); opacity: 0.55; }
  50% { transform: translate(var(--dx, 6%), var(--dy, -8%)) scale(1.12) rotate(calc(var(--rot, 0deg) + 14deg)); opacity: 0.9; }
}
.rf-c-puff {
  pointer-events: none; opacity: 0.7; will-change: transform, opacity;
  animation: rf-c-drift 13s ease-in-out infinite;
}
@keyframes rf-c-sway {
  0%, 100% { transform: rotate(-3deg) translateY(0); }
  50% { transform: rotate(3deg) translateY(2%); }
}
.rf-c-sway { animation: rf-c-sway 4.6s ease-in-out infinite; transform-origin: 50% 0%; }
@keyframes rf-c-petal-fall {
  0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
  12% { opacity: 0.95; }
  85% { opacity: 0.85; }
  100% { transform: translate(var(--dx, 18px), var(--dy, 84px)) rotate(var(--spin, 220deg)); opacity: 0; }
}
.rf-c-petal {
  position: absolute; pointer-events: none; opacity: 0; will-change: transform, opacity;
  animation: rf-c-petal-fall 6s linear infinite;
}
.rf-c-deco { filter: saturate(1.4); }
:root[data-fude-theme="akari"] .rf-c-deco { filter: brightness(0.86) saturate(1.45); }
`;

function Crown({ kind }: { kind: "gold" | "royal" | "dark" }) {
  const fill =
    kind === "gold"
      ? "url(#rf-crown-gold)"
      : kind === "dark"
        ? "url(#rf-crown-dark)"
        : "url(#rf-crown-royal)";

  return (
    <svg
      viewBox="0 0 24 14"
      aria-hidden
      className="rf-crown pointer-events-none absolute left-1/2 z-10 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
      style={{ width: "34%", top: "-15%", transform: "translate(-50%, 0)" }}
    >
      <defs>
        <linearGradient id="rf-crown-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="55%" stopColor="#f4b73a" />
          <stop offset="100%" stopColor="#a8710f" />
        </linearGradient>
        <linearGradient id="rf-crown-royal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#ffe28a" />
          <stop offset="75%" stopColor="#f4b73a" />
          <stop offset="100%" stopColor="#c98a14" />
        </linearGradient>
        <linearGradient id="rf-crown-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a3a46" />
          <stop offset="100%" stopColor="#08080b" />
        </linearGradient>
      </defs>
      {kind === "dark" ? (
        <>
          <path d="M2 12.5 L2 2 L7 8 L12 0.4 L17 8 L22 2 L22 12.5 Z" fill={fill} stroke="rgba(255,70,90,0.85)" strokeWidth="0.6" strokeLinejoin="round" />
          <circle cx="12" cy="7.6" r="1.7" fill="#ff2d46" stroke="#ffd0d6" strokeWidth="0.35" />
          <circle cx="2" cy="2" r="0.9" fill="#ff2d46" />
          <circle cx="22" cy="2" r="0.9" fill="#ff2d46" />
        </>
      ) : (
        <>
          <path d="M2 12.5 L3 3 L8 8 L12 1 L16 8 L21 3 L22 12.5 Z" fill={fill} stroke="rgba(0,0,0,0.35)" strokeWidth="0.5" strokeLinejoin="round" />
          <circle cx="3" cy="3" r="1.2" fill="#fff" />
          <circle cx="12" cy="1.2" r="1.3" fill="#fff" />
          <circle cx="21" cy="3" r="1.2" fill="#fff" />
        </>
      )}
      {kind === "royal" && (
        <circle cx="12" cy="7.4" r="1.6" fill="#e63946" stroke="#fff" strokeWidth="0.35" />
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// SISI GELAP: aura energi yang mengalir naik. Bukan api berbentuk api, melainkan
// kabut energi bergelombang yang bergulir ke atas dari sekeliling foto, memudar
// makin tinggi, dengan asap hitam yang "memakan" cahayanya dan garis cahaya tipis
// yang terbang naik. Setiap rank punya warna, jumlah lapisan, kerapatan, dan
// kecepatan sendiri (urutan sama dengan RANKS).
//
// Cara kerja lapisan: gambar noise (SVG feTurbulence, sudah dibuat sambung-menyambung
// ke atas-bawah) digeser pelan ke atas tanpa henti di dalam selubung berbentuk kubah
// yang memudar di tepi dan di puncak. Yang bergerak hanya transform (ringan).
// Warna rank tetap (tidak mengikuti tema).
// ---------------------------------------------------------------------------
/**
 * Jumlah bintang untuk pemain yang sudah melewati level rank tertinggi: satu bintang tiap 5 level,
 * maksimal 12. Dengan begini bingkai tetap "tumbuh" walau levelnya terus naik.
 */
export function getBeyondStars(level: number): number {
  const last = RANKS[RANKS.length - 1];
  if (!last || level < last.from) return 0;
  return Math.min(12, Math.floor((level - last.from) / 5));
}

// Sudut (derajat) bintang di lengkung bawah, melebar ke kiri-kanan dan menghindari chip di tengah bawah.
const STAR_ANGLES = [240, 300, 225, 315, 210, 330, 195, 345, 180, 360, 165, 375];

function BeyondStars({ count, compact }: { count: number; compact: boolean }) {
  if (count <= 0) return null;
  const size = compact ? "5px" : "9px";

  return (
    <>
      {STAR_ANGLES.slice(0, Math.min(count, STAR_ANGLES.length)).map((angle, index) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <span
            key={angle}
            aria-hidden
            className="rf-spark"
            style={
              {
                left: `${50 + 54 * Math.cos(radians)}%`,
                top: `${50 - 54 * Math.sin(radians)}%`,
                "--rf-spark": size,
                animationDelay: `${index * 0.35}s`,
              } as CSSProperties
            }
          />
        );
      })}
    </>
  );
}

type Tone = "c" | "a" | "h" | "k";

type AuraLayer = {
  /** c = warna utama, a = aksen, h = paling terang, k = asap hitam. */
  tone: Tone;
  /** Frekuensi noise: fx besar = urat sempit, fy kecil = urat panjang vertikal. */
  fx: number;
  fy: number;
  seed: number;
  /** Detik untuk satu putaran gulir ke atas (kecil = cepat). */
  seconds: number;
  /** Kepekatan lapisan (0-1). */
  alpha: number;
  /** tight = rapat di foto, column = kolom tinggi, wide = melebar ke samping. */
  shape: "tight" | "column" | "wide";
};

type DarkLook = {
  /** Warna utama "r,g,b": aura, korona. */
  color: string;
  /** Warna kedua "r,g,b": aura aksen, kilau. */
  accent: string;
  /** Warna paling terang "r,g,b": urat cahaya, partikel, petir. */
  hot: string;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
  /** Kekuatan pendar warna di belakang (0 = tanpa). */
  glow: number;
  /** Lapisan aura yang bergulir naik. */
  layers: AuraLayer[];
  /** Garis cahaya tipis yang terbang naik (hanya tampilan penuh). */
  streaks: number;
  /** Titik bara yang terbang naik (hanya tampilan penuh). */
  embers: number;
  /** Jarak terbang partikel relatif (1 = normal). */
  reach: number;
  /** Jumlah petir yang menyambar sesekali (hanya tampilan penuh). */
  bolts: number;
  /** Kekuatan garis korona di tepi foto (0 = tanpa). */
  corona: number;
  /** Detik per putaran kilau cincin; null = tanpa. */
  glint: number | null;
  /** Jumlah orb bayangan yang mengorbit. */
  orbs: number;
  /** Jumlah lingkaran tipis di sekeliling (0-2). */
  rings: 0 | 1 | 2;
  /** Lingkar bertanda yang berputar pelan. */
  ticks: boolean;
  /** Gelombang cahaya yang melebar keluar. */
  pulse: boolean;
  /** Pendar berkedip tidak beraturan. */
  flicker: boolean;
  /** Serpihan kristal gelap yang mengorbit (di dock jumlahnya dibatasi dan lebih kecil). */
  shards: number;
  /** Jumlah sambaran listrik bercabang yang memancar dari cincin (hanya tampilan penuh). */
  arcs: number;
  /** Lingkaran sihir di belakang foto: bintang n titik, tiap titik loncat k (null = tanpa). Hanya tampilan penuh. */
  sigil: { n: number; k: number } | null;
  /** Jumlah aksara kanji yang berputar di pita lingkaran sihir (hanya tampilan penuh). */
  glyphs: number;
  /** Tanduk di kiri-kanan atas bingkai: 0 = tanpa, 1-4 = makin besar (hanya tampilan penuh). */
  horns: 0 | 1 | 2 | 3 | 4;
  /** Sayap bayangan: 0 = tanpa, 1 = kecil, 2 = besar, 3 = dua pasang, 4 = tiga pasang. */
  wings: 0 | 1 | 2 | 3 | 4;
  /** Duri bayangan yang memancar dari tepi bingkai: 0 = tanpa, 1-4 = makin banyak. */
  thorns: 0 | 1 | 2 | 3 | 4;
  /** Cincin gerhana miring yang mengorbit: 0 = tanpa, 1-4 = makin banyak. */
  halos: 0 | 1 | 2 | 3 | 4;
  /** Seluruh dekorasi dan cincin berganti warna pelan (pelangi). */
  prism: boolean;
  crown: "dark" | null;
};

const L = (
  tone: Tone,
  shape: AuraLayer["shape"],
  fx: number,
  fy: number,
  seed: number,
  seconds: number,
  alpha: number
): AuraLayer => ({ tone, shape, fx, fy, seed, seconds, alpha });

// Cincin obsidian: hitam pekat dengan dua busur cahaya yang berputar pelan.
const obsidian = (c: string, a: string) =>
  `conic-gradient(from 0deg, #07070a 0%, rgb(${c}) 13%, #07070a 32%, rgb(${a}) 56%, #07070a 76%, rgb(${c}) 91%, #07070a 100%)`;

const DARK_LOOKS: DarkLook[] = [
  // 0 Minarai: grafit polos
  { color: "120,112,140", accent: "170,160,200", hot: "210,205,230", thickness: [1.5, 3], glow: 0, layers: [], streaks: 0, embers: 0, reach: 1, bolts: 0, corona: 0, glint: null, orbs: 0, rings: 0, ticks: false, pulse: false, flicker: false, shards: 0, arcs: 0, sigil: null, glyphs: 0, horns: 0, wings: 0, thorns: 0, halos: 0, prism: false, crown: null },
  // 1 Kenshi (lv 3): kabut bulan perak-lavender, tipis dan lambat
  { color: "168,172,225", accent: "215,220,255", hot: "248,249,255", thickness: RING_THIN, glow: 0.5, layers: [L("c", "tight", 0.03, 0.007, 1, 15, 0.6), L("k", "tight", 0.03, 0.008, 2, 17, 0.4)], streaks: 0, embers: 0, reach: 0.8, bolts: 0, corona: 0.35, glint: 6, orbs: 0, rings: 0, ticks: false, pulse: false, flicker: false, shards: 0, arcs: 0, sigil: null, glyphs: 0, horns: 0, wings: 0, thorns: 0, halos: 0, prism: false, crown: null },
  // 2 Bushi (lv 6): hijau racun, dua serpihan kristal mulai mengorbit
  { color: "60,205,95", accent: "200,255,120", hot: "238,255,205", thickness: RING_THIN, glow: 0.7, layers: [L("c", "tight", 0.03, 0.008, 3, 11, 0.8), L("a", "tight", 0.05, 0.006, 5, 8, 0.4), L("k", "tight", 0.03, 0.008, 4, 12, 0.55)], streaks: 0, embers: 3, reach: 0.9, bolts: 0, corona: 0.5, glint: 5, orbs: 0, rings: 0, ticks: false, pulse: false, flicker: false, shards: 2, arcs: 0, sigil: null, glyphs: 0, horns: 0, wings: 0, thorns: 0, halos: 0, prism: false, crown: null },
  // 3 Samurai (lv 10): merah darah, lingkaran sihir segitiga muncul
  { color: "238,28,62", accent: "255,112,80", hot: "255,218,195", thickness: RING_THIN, glow: 0.9, layers: [L("c", "column", 0.032, 0.007, 6, 9, 0.9), L("a", "tight", 0.055, 0.006, 8, 6.5, 0.55), L("k", "column", 0.03, 0.008, 7, 10, 0.62)], streaks: 3, embers: 4, reach: 1, bolts: 1, corona: 0.7, glint: 4.2, orbs: 2, rings: 0, ticks: false, pulse: false, flicker: true, shards: 3, arcs: 2, sigil: { n: 3, k: 1 }, glyphs: 0, horns: 0, wings: 0, thorns: 0, halos: 1, prism: false, crown: null },
  // 4 Hatamoto (lv 15): ungu kerajaan, pentagram, pita aksara, petir
  { color: "140,78,255", accent: "224,120,255", hot: "246,228,255", thickness: RING_THIN, glow: 1.05, layers: [L("c", "column", 0.034, 0.007, 9, 8, 0.95), L("a", "tight", 0.06, 0.005, 11, 5.5, 0.65), L("k", "column", 0.03, 0.008, 10, 9, 0.66), L("h", "tight", 0.09, 0.004, 12, 4, 0.45)], streaks: 6, embers: 4, reach: 1.1, bolts: 3, corona: 0.85, glint: 3.8, orbs: 3, rings: 0, ticks: false, pulse: false, flicker: true, shards: 4, arcs: 4, sigil: { n: 5, k: 2 }, glyphs: 6, horns: 0, wings: 0, thorns: 0, halos: 1, prism: false, crown: null },
  // 5 Daimyo (lv 21): api jiwa biru azur, heksagram, tanduk kecil
  { color: "36,148,255", accent: "92,236,255", hot: "226,250,255", thickness: RING_THIN, glow: 1.2, layers: [L("c", "column", 0.036, 0.007, 13, 6.5, 1), L("a", "column", 0.05, 0.006, 15, 5, 0.75), L("k", "column", 0.032, 0.008, 14, 7, 0.68), L("h", "tight", 0.08, 0.004, 16, 3.6, 0.5)], streaks: 9, embers: 7, reach: 1.25, bolts: 3, corona: 1, glint: 3.4, orbs: 4, rings: 1, ticks: false, pulse: true, flicker: true, shards: 5, arcs: 5, sigil: { n: 6, k: 2 }, glyphs: 8, horns: 1, wings: 0, thorns: 1, halos: 2, prism: false, crown: null },
  // 6 Shogun (lv 28): emas lebur berujung api neraka, heptagram, tanduk, sayap bayangan, mahkota hitam
  { color: "255,178,28", accent: "255,62,32", hot: "255,246,200", thickness: RING_THIN, glow: 1.35, layers: [L("c", "column", 0.036, 0.007, 17, 6, 1), L("c", "wide", 0.022, 0.009, 18, 10, 0.55), L("a", "tight", 0.055, 0.005, 20, 4.6, 0.8), L("k", "column", 0.032, 0.008, 19, 6.5, 0.7), L("h", "tight", 0.085, 0.004, 21, 3.4, 0.55)], streaks: 12, embers: 8, reach: 1.35, bolts: 4, corona: 1.35, glint: 3, orbs: 5, rings: 1, ticks: true, pulse: true, flicker: true, shards: 6, arcs: 6, sigil: { n: 7, k: 3 }, glyphs: 10, horns: 2, wings: 1, thorns: 1, halos: 2, prism: false, crown: "dark" },
  // 7 Tenkaichi (lv 36): void prismatik (warna berganti pelan), oktagram ganda, tanduk besar, sayap penuh
  { color: "255,64,150", accent: "132,92,255", hot: "255,246,255", thickness: RING_THIN, glow: 1.55, layers: [L("c", "column", 0.038, 0.007, 22, 5.5, 1), L("a", "wide", 0.024, 0.009, 23, 9, 0.7), L("a", "tight", 0.06, 0.004, 25, 4.2, 0.85), L("k", "column", 0.033, 0.008, 24, 6, 0.75), L("k", "wide", 0.025, 0.009, 27, 8.5, 0.5), L("h", "tight", 0.09, 0.004, 26, 3, 0.65)], streaks: 16, embers: 10, reach: 1.5, bolts: 6, corona: 1.7, glint: 2.6, orbs: 6, rings: 2, ticks: true, pulse: true, flicker: true, shards: 8, arcs: 9, sigil: { n: 8, k: 3 }, glyphs: 12, horns: 3, wings: 2, thorns: 2, halos: 3, prism: true, crown: "dark" },
  // 8 Hao (lv 45): api neraka jingga-merah, nonagram, sayap dua pasang, tanduk besar
  { color: "255,106,20", accent: "255,38,24", hot: "255,236,176", thickness: RING_THIN, glow: 1.65, layers: [L("c", "column", 0.038, 0.007, 28, 5.2, 1), L("a", "wide", 0.024, 0.009, 29, 8.5, 0.75), L("a", "tight", 0.06, 0.004, 30, 4, 0.9), L("k", "column", 0.033, 0.008, 31, 5.6, 0.78), L("k", "wide", 0.025, 0.009, 32, 8, 0.55), L("h", "tight", 0.09, 0.004, 33, 2.8, 0.7), L("h", "column", 0.07, 0.005, 34, 3.6, 0.4)], streaks: 18, embers: 12, reach: 1.6, bolts: 6, corona: 1.9, glint: 2.4, orbs: 7, rings: 2, ticks: true, pulse: true, flicker: true, shards: 10, arcs: 11, sigil: { n: 9, k: 4 }, glyphs: 14, horns: 3, wings: 3, thorns: 2, halos: 3, prism: false, crown: "dark" },
  // 9 Ryujin (lv 55): teal beracun berujung hijau, dekagram, tanduk terbesar
  { color: "20,228,208", accent: "140,255,110", hot: "230,255,250", thickness: RING_THIN, glow: 1.75, layers: [L("c", "column", 0.038, 0.007, 35, 5, 1), L("a", "wide", 0.024, 0.009, 36, 8, 0.78), L("a", "tight", 0.06, 0.004, 37, 3.8, 0.92), L("k", "column", 0.033, 0.008, 38, 5.4, 0.8), L("k", "wide", 0.025, 0.009, 39, 7.6, 0.58), L("h", "tight", 0.09, 0.004, 40, 2.6, 0.72), L("h", "column", 0.07, 0.005, 41, 3.4, 0.45)], streaks: 20, embers: 13, reach: 1.7, bolts: 6, corona: 2.1, glint: 2.2, orbs: 8, rings: 2, ticks: true, pulse: true, flicker: true, shards: 12, arcs: 13, sigil: { n: 10, k: 3 }, glyphs: 16, horns: 4, wings: 3, thorns: 3, halos: 3, prism: false, crown: "dark" },
  // 10 Mugen (lv 66): paling padat, warna berganti pelan, oktagram ganda 12 titik
  { color: "255,70,110", accent: "120,120,255", hot: "255,255,255", thickness: RING_THIN, glow: 1.9, layers: [L("c", "column", 0.04, 0.007, 42, 4.8, 1), L("a", "wide", 0.026, 0.009, 43, 7.5, 0.8), L("a", "tight", 0.062, 0.004, 44, 3.6, 0.95), L("a", "column", 0.05, 0.006, 45, 4.4, 0.6), L("k", "column", 0.034, 0.008, 46, 5.2, 0.82), L("k", "wide", 0.026, 0.009, 47, 7.2, 0.6), L("h", "tight", 0.092, 0.004, 48, 2.4, 0.78), L("h", "column", 0.072, 0.005, 49, 3.2, 0.5)], streaks: 24, embers: 16, reach: 1.85, bolts: 6, corona: 2.4, glint: 2, orbs: 9, rings: 2, ticks: true, pulse: true, flicker: true, shards: 14, arcs: 16, sigil: { n: 12, k: 5 }, glyphs: 18, horns: 4, wings: 4, thorns: 3, halos: 4, prism: true, crown: "dark" },
  // 11 Tenjin: indigo-ungu dengan hujan bintang, sigil 14 titik
  { color: "96,120,255", accent: "176,128,255", hot: "238,242,255", thickness: RING_THIN, glow: 2.05, layers: [L("c", "column", 0.04, 0.007, 50, 4.6, 1), L("a", "wide", 0.026, 0.009, 51, 7.2, 0.82), L("a", "tight", 0.062, 0.004, 52, 3.4, 0.96), L("a", "column", 0.05, 0.006, 53, 4.2, 0.65), L("k", "column", 0.034, 0.008, 54, 5, 0.84), L("k", "wide", 0.026, 0.009, 55, 7, 0.62), L("h", "tight", 0.092, 0.004, 56, 2.3, 0.8), L("h", "column", 0.072, 0.005, 57, 3, 0.55)], streaks: 26, embers: 18, reach: 2, bolts: 6, corona: 2.6, glint: 1.8, orbs: 10, rings: 2, ticks: true, pulse: true, flicker: true, shards: 16, arcs: 18, sigil: { n: 14, k: 5 }, glyphs: 20, horns: 4, wings: 4, thorns: 4, halos: 4, prism: false, crown: "dark" },
  // 12 Kensei: merah darah dan baja dingin, sigil 16 titik
  { color: "236,24,52", accent: "206,212,228", hot: "255,240,240", thickness: RING_THIN, glow: 2.2, layers: [L("c", "column", 0.04, 0.007, 58, 4.4, 1), L("a", "wide", 0.026, 0.009, 59, 7, 0.84), L("a", "tight", 0.062, 0.004, 60, 3.2, 0.97), L("a", "column", 0.05, 0.006, 61, 4, 0.68), L("k", "column", 0.034, 0.008, 62, 4.8, 0.86), L("k", "wide", 0.026, 0.009, 63, 6.8, 0.64), L("h", "tight", 0.092, 0.004, 64, 2.2, 0.82), L("h", "column", 0.072, 0.005, 65, 2.9, 0.58)], streaks: 28, embers: 20, reach: 2.1, bolts: 6, corona: 2.8, glint: 1.6, orbs: 11, rings: 2, ticks: true, pulse: true, flicker: true, shards: 18, arcs: 20, sigil: { n: 16, k: 6 }, glyphs: 22, horns: 4, wings: 4, thorns: 4, halos: 4, prism: false, crown: "dark" },
  // 13 Nihonjin: gerhana putih-emas, warna berganti pelan, sigil 18 titik
  { color: "255,222,130", accent: "255,120,200", hot: "255,255,255", thickness: RING_THIN, glow: 2.4, layers: [L("c", "column", 0.042, 0.007, 66, 4.2, 1), L("a", "wide", 0.027, 0.009, 67, 6.8, 0.86), L("a", "tight", 0.064, 0.004, 68, 3, 0.98), L("a", "column", 0.052, 0.006, 69, 3.8, 0.7), L("k", "column", 0.035, 0.008, 70, 4.6, 0.88), L("k", "wide", 0.027, 0.009, 71, 6.6, 0.66), L("h", "tight", 0.094, 0.004, 72, 2.1, 0.84), L("h", "column", 0.074, 0.005, 73, 2.8, 0.6), L("h", "wide", 0.03, 0.008, 74, 5.5, 0.4)], streaks: 30, embers: 22, reach: 2.2, bolts: 6, corona: 3, glint: 1.4, orbs: 12, rings: 2, ticks: true, pulse: true, flicker: true, shards: 20, arcs: 22, sigil: { n: 18, k: 7 }, glyphs: 24, horns: 4, wings: 4, thorns: 4, halos: 4, prism: true, crown: "dark" },
];

const BOLT_PATH = "M14 0 L3 34 L11 34 L7 60 L21 22 L13 22 Z";
// Posisi petir: [x %, y %, putar derajat]
const BOLT_SPOTS: [number, number, number][] = [[-4, 14, -18], [94, 26, 16], [46, -26, 4], [-14, 52, -34], [100, 54, 30], [22, -22, -12]];

// Aksara kanji di pita lingkaran sihir: dipakai berurutan, makin tinggi rank makin banyak.
const GLYPHS = "闇影魔滅獄覇王天鬼冥龍神無限終極黒夜";

const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));

// Bintang n titik: tiap titik disambung ke titik ke-k berikutnya (5/2 = pentagram, 6/2 = heksagram).
function starPath(n: number, k: number, r: number) {
  const g = gcd(n, k);
  const steps = n / g;
  let d = "";
  for (let s = 0; s < g; s++) {
    for (let j = 0; j < steps; j++) {
      const index = (s + j * k) % n;
      const angle = ((-90 + (360 / n) * index) * Math.PI) / 180;
      d += `${j === 0 ? "M" : "L"}${(r * Math.cos(angle)).toFixed(2)} ${(r * Math.sin(angle)).toFixed(2)} `;
    }
    d += "Z ";
  }
  return d;
}

// Ujung bulu sayap kiri pada kotak 100x80; pangkal sayap di (100,46).
const WING_TIPS: [number, number][] = [[2, 8], [3, 24], [8, 40], [15, 55], [26, 68]];
const HORN_SCALE = [0, 0.8, 1, 1.25, 1.5];

// Satu pasang sayap (kiri dan kanan): bulu hitam bertepi cahaya, mengepak pelan. tilt memiringkan
// sayap ke atas (positif) atau ke bawah (negatif) dengan pangkal sayap sebagai poros.
function WingPair({
  c,
  a,
  hot,
  tips,
  width,
  top,
  tilt,
  scale = 1,
}: {
  c: string;
  a: string;
  hot: string;
  tips: [number, number][];
  width: number;
  top: string;
  tilt: number;
  scale?: number;
}) {
  const w = width * scale;
  const height = w * 0.8;
  const blade = ([tx, ty]: [number, number]) => {
    const mx = (100 + tx) / 2;
    const my = (46 + ty) / 2;
    return `M100 46 Q ${mx} ${my - 9} ${tx} ${ty} Q ${mx + 6} ${my + 7} 100 54 Z`;
  };
  const edge = tips[0];

  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${-(w - 10)}%` } : { left: `${-(w - 10)}%` }),
            top,
            width: `${w}%`,
            height: `${height}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <span className="absolute inset-0" style={{ transformOrigin: "100% 57%", transform: `rotate(${tilt}deg)` }}>
            <svg
              viewBox="0 0 100 80"
              className="rf-d-wing absolute inset-0 h-full w-full overflow-visible"
              style={{ transformOrigin: "100% 57%", filter: `drop-shadow(0 0 5px rgba(${c},0.75))` }}
            >
              <path
                d={tips.map(blade).join(" ")}
                fill="#08080c"
                fillOpacity="0.93"
                stroke={`rgba(${a},0.85)`}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              {tips.map(([tx, ty], i) => (
                <path key={i} d={`M100 48 L ${tx + 7} ${ty}`} stroke={`rgba(${c},0.55)`} strokeWidth="0.6" strokeLinecap="round" />
              ))}
              <path
                d={`M100 46 Q 68 ${edge[1] + 2} ${edge[0] + 18} ${edge[1] + 2}`}
                fill="none"
                stroke={`rgb(${hot})`}
                strokeOpacity="0.85"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </span>
      ))}
    </>
  );
}

// Sayap bayangan. Level 1 kecil, level 2 besar, level 3 dua pasang, level 4 tiga pasang.
function ShadowWings({ c, a, hot, level, compact }: { c: string; a: string; hot: string; level: 1 | 2 | 3 | 4; compact: boolean }) {
  const sc = compact ? 0.76 : 1;
  return (
    <>
      {level >= 4 && <WingPair c={c} a={a} hot={hot} tips={WING_TIPS.slice(0, 3)} width={26} top="20%" tilt={-48} scale={sc} />}
      {level >= 3 && <WingPair c={c} a={a} hot={hot} tips={WING_TIPS.slice(1, 4)} width={34} top="30%" tilt={-28} scale={sc} />}
      <WingPair
        c={c}
        a={a}
        hot={hot}
        tips={level === 1 ? WING_TIPS.slice(1, 5) : WING_TIPS}
        width={level === 1 ? 38 : 46}
        top="6%"
        tilt={0}
        scale={sc}
      />
    </>
  );
}

// Duri bayangan yang memancar dari tepi bingkai, makin banyak di rank tinggi.
function ShadowThorns({ c, a, hot, level }: { c: string; a: string; hot: string; level: 1 | 2 | 3 | 4 }) {
  const count = [0, 8, 12, 16, 20][level];
  return (
    <span className="rf-a-spin rf-a-rev absolute inset-0" style={{ animationDuration: "90s" }}>
      {Array.from({ length: count }, (_, i) => {
        const deg = (360 / count) * i;
        return (
          <span key={i} className="absolute inset-0" style={{ transform: `rotate(${deg}deg)` }}>
            <i
              style={{
                position: "absolute",
                left: "46.5%",
                top: "-8%",
                width: "7%",
                height: "19%",
                display: "block",
                clipPath: "polygon(50% 0%, 100% 100%, 58% 80%, 50% 92%, 42% 80%, 0% 100%)",
                background: `linear-gradient(to top, #08080c 0%, rgb(${a}) 62%, rgb(${hot}) 100%)`,
                filter: `drop-shadow(0 0 4px rgba(${c},0.85))`,
              }}
            />
          </span>
        );
      })}
    </span>
  );
}

// Cincin gerhana miring yang mengorbit pelan di belakang foto.
function ShadowHalos({ c, a, hot, level, compact }: { c: string; a: string; hot: string; level: 1 | 2 | 3 | 4; compact: boolean }) {
  const tilts = [-22, 24, 76, -68];
  const insets = compact
    ? ["-8% -20%", "-20% -8%", "-14% -28%", "-28% -14%"]
    : ["-10% -28%", "-28% -10%", "-18% -38%", "-38% -18%"];
  return (
    <>
      {Array.from({ length: level }, (_, i) => (
        <span key={i} className="absolute inset-0" style={{ transform: `rotate(${tilts[i]}deg)` }}>
          <span
            className={"rf-a-spin absolute rounded-full " + (i % 2 ? "rf-a-rev" : "")}
            style={{
              inset: insets[i],
              border: `1px ${i % 2 ? "dashed" : "solid"} rgba(${i % 2 ? a : c},0.5)`,
              animationDuration: `${22 + i * 8}s`,
            }}
          >
            <i
              style={{
                position: "absolute",
                left: "100%",
                top: "50%",
                width: compact ? 4 : 8,
                height: compact ? 4 : 8,
                transform: "translate(-50%, -50%)",
                borderRadius: 9999,
                background: `radial-gradient(circle, rgb(${hot}) 0 30%, rgb(${c}) 65%, transparent 100%)`,
                boxShadow: `0 0 9px 1px rgba(${c},0.95)`,
              }}
            />
          </span>
        </span>
      ))}
    </>
  );
}

// Sepasang tanduk melengkung di sisi atas bingkai; pangkalnya terselip di balik cincin.
function ShadowHorns({ c, a, hot, level, compact }: { c: string; a: string; hot: string; level: 1 | 2 | 3 | 4; compact: boolean }) {
  const scale = HORN_SCALE[level] * (compact ? 0.74 : 1);
  const w = 20 * scale;
  const h = 28 * scale;

  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${24 - w}%` } : { left: `${24 - w}%` }),
            top: `${18 - h}%`,
            width: `${w}%`,
            height: `${h}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <svg
            viewBox="0 0 30 42"
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ filter: `drop-shadow(0 0 4px rgba(${c},0.85))` }}
          >
            <path d="M30 42 C30 23 18 10 3 1 C10 13 14 25 19 42 Z" fill="#0a0a0f" stroke={`rgba(${a},0.9)`} strokeWidth="0.9" strokeLinejoin="round" />
            <path d="M26 40 C26 25 17 14 6 5" fill="none" stroke={`rgba(${hot},0.55)`} strokeWidth="0.8" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </>
  );
}

// Pengacak berbenih: hasil sama di server dan klien (tanpa hydration mismatch).
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Gambar noise satu warna yang menyambung di atas-bawah. Alpha berasal dari noise,
// dipertegas supaya hanya sebagian area yang terisi (urat-urat energi).
function noiseImage(rgb: string, fx: number, fy: number, seed: number) {
  const [r, g, b] = rgb.split(",").map((n) => (Number(n) / 255).toFixed(3));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="400" viewBox="0 0 200 400" preserveAspectRatio="none">` +
    `<filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="3" seed="${seed}" stitchTiles="stitch"/>` +
    `<feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 4.6 0 0 0 -1.95"/>` +
    `</filter><rect width="200" height="400" filter="url(#n)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Bentuk selubung tiap lapisan: [sisi, atas, bawah] dalam kali ukuran bingkai.
const SHAPES = {
  tight: { side: 0.3, top: 0.8, bottom: 0.2 },
  column: { side: 0.42, top: 0.95, bottom: 0.18 },
  wide: { side: 0.75, top: 0.62, bottom: 0.12 },
};
// Kubah yang naik dari tengah bawah: kuat di dekat foto, memudar ke samping dan ke puncak.
const DOME =
  "radial-gradient(ellipse 50% 100% at 50% 100%, #000 0%, rgba(0,0,0,0.82) 32%, rgba(0,0,0,0.36) 62%, rgba(0,0,0,0.08) 86%, transparent 100%)";

// Bagian bawah selubung memudar juga supaya tidak ada tepi lurus di sisi foto.
const DOME_MASK = `${DOME}, linear-gradient(to top, transparent 0%, #000 34%)`;

const TONE_ORDER: Record<Tone, number> = { c: 0, a: 0, k: 1, h: 2 };

type Particle = { x: number; y: number; size: number; long: number; dx: number; dy: number; dur: number; delay: number; streak: boolean };

function buildParticles(look: DarkLook, tierIndex: number, compact = false): Particle[] {
  const rand = seeded(tierIndex * 389 + 5);
  const make = (streak: boolean): Particle => {
    const dur = (streak ? 1.8 + rand() * 1.6 : 2.6 + rand() * 2.4) / Math.max(0.8, look.reach * 0.8) * (compact ? 1.1 : 1);
    return {
      x: -4 + rand() * 108,
      y: streak ? 30 + rand() * 40 : 38 + rand() * 38,
      size: (streak ? 1.6 + rand() * 1.4 : 3 + rand() * 3) * (compact ? 0.7 : 1),
      long: (streak ? 14 + rand() * 20 : 0) * (compact ? 0.72 : 1),
      dx: (rand() - 0.5) * (streak ? 14 : 46) * (compact ? 0.6 : 1),
      dy: -(streak ? 90 + rand() * 80 : 70 + rand() * 90) * look.reach * (compact ? 0.55 : 1),
      dur,
      delay: -rand() * dur,
      streak,
    };
  };
  return [
    ...Array.from({ length: compact ? Math.min(look.streaks, 4) : look.streaks }, () => make(true)),
    ...Array.from({ length: compact ? Math.min(look.embers, 5) : look.embers }, () => make(false)),
  ];
}

type Arc = { d: string; dur: number; delay: number };

// Sambaran listrik bercabang yang memancar keluar dari tepi cincin. Dibuat dari pengacak berbenih
// supaya sama di server dan klien. Koordinat dalam kotak -100..100 (tepi foto kira-kira di radius 62).
function buildArcs(count: number, tierIndex: number): Arc[] {
  const rand = seeded(tierIndex * 521 + 17);
  return Array.from({ length: count }, (_, i) => {
    const theta = (((360 / count) * i + rand() * 24 - 12) * Math.PI) / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const point = (r: number, off: number): [number, number] => [r * cos - off * sin, r * sin + off * cos];

    const length = 18 + rand() * 16;
    const steps = 5;
    const radii: number[] = [61];
    const offsets: number[] = [0];
    for (let s = 1; s <= steps; s++) {
      radii.push(radii[s - 1] + length / steps);
      offsets.push(Math.max(-9, Math.min(9, offsets[s - 1] + (rand() - 0.5) * 12)));
    }

    const points = radii.map((r, s) => point(r, offsets[s]));
    let d = "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

    // Satu cabang pendek dari titik ketiga.
    const side = rand() > 0.5 ? 1 : -1;
    const [bx0, by0] = points[2];
    const [bx1, by1] = point(radii[2] + length * 0.2, offsets[2] + side * 5);
    const [bx2, by2] = point(radii[2] + length * 0.4, offsets[2] + side * 12);
    d += ` M${bx0.toFixed(1)} ${by0.toFixed(1)} L${bx1.toFixed(1)} ${by1.toFixed(1)} L${bx2.toFixed(1)} ${by2.toFixed(1)}`;

    const dur = 2.4 + rand() * 2.6;
    return { d, dur, delay: -rand() * dur };
  });
}

// Pita tipis untuk lingkar bertanda.
const TICK_MASK = "radial-gradient(circle closest-side, transparent 90%, #000 91%, #000 100%)";

function DarkFrame({
  tierIndex,
  className,
  compact,
  innerBackground,
  overlay,
  stars,
  still,
  children,
}: {
  tierIndex: number;
  className: string;
  compact: boolean;
  innerBackground: string;
  overlay?: ReactNode;
  stars: number;
  still: boolean;
  children: ReactNode;
}) {
  const look = DARK_LOOKS[tierIndex];
  const c = look.color;
  const a = look.accent;
  const hot = look.hot;
  const g = look.glow;
  const k = look.corona;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const ringBase = tierIndex === 0 ? "linear-gradient(135deg,#4a4a55,#15151a)" : obsidian(c, a);
  const boltCount = compact ? (tierIndex >= 10 ? 2 : 0) : look.bolts;
  const shardCount = compact ? Math.min(look.shards, tierIndex >= 10 ? 6 : 4) : look.shards;

  const tones: Record<Tone, string> = { c, a, h: hot, k: "0,0,0" };

  // Lapisan: warna dulu, asap hitam di atasnya, urat cahaya paling atas. Dock ikut bertambah lapisan di rank tinggi.
  const layers = useMemo(() => {
    const compactCap = tierIndex >= 10 ? 5 : tierIndex >= 6 ? 4 : 3;
    const picked = compact ? look.layers.slice(0, compactCap) : look.layers;
    return picked
      .map((layer, index) => ({ layer, index }))
      .sort((p, q) => TONE_ORDER[p.layer.tone] - TONE_ORDER[q.layer.tone] || p.index - q.index)
      .map(({ layer }) => ({
        layer,
        image: noiseImage(layer.tone === "c" ? c : layer.tone === "a" ? a : layer.tone === "h" ? hot : "0,0,0", layer.fx, layer.fy, layer.seed),
      }));
  }, [look, compact, c, a, hot, tierIndex]);

  const particles = useMemo(() => buildParticles(look, tierIndex, compact), [look, tierIndex, compact]);
  const arcs = useMemo(() => buildArcs(look.arcs, tierIndex).slice(0, compact ? 3 : look.arcs), [look.arcs, tierIndex, compact]);

  const rootStyle = {
    "--rf-c": c,
    "--rf-a": a,
    "--rf-h": hot,
    "--rf-burst": compact ? 1.7 : 2.1,
  } as CSSProperties;

  return (
    <div
      className={"relative " + className + (still ? " rf-still" : "")}
      style={rootStyle}
      data-rank-tier={tierIndex}
      data-rank-side="dark"
    >
      <style>{RANK_FRAME_CSS}</style>

      <div aria-hidden className={"pointer-events-none absolute inset-0 " + (look.prism ? "rf-a-hue" : "")}>
        {/* Selubung aura: pendar lonjong yang memanjang ke atas */}
        {g > 0 && (
          <span
            className={"absolute rounded-full " + (look.flicker ? "rf-flicker" : "rf-breathe")}
            style={{
              left: "-30%",
              right: "-30%",
              top: compact ? `-${(74 + Math.min(tierIndex, 13) * 3).toFixed(0)}%` : `-${(100 + Math.min(tierIndex, 13) * 4).toFixed(0)}%`,
              bottom: "-6%",
              background: `radial-gradient(ellipse 50% 62% at 50% 62%, rgba(${c},${(0.55 * g).toFixed(2)}) 0%, rgba(${c},${(0.24 * g).toFixed(2)}) 50%, transparent 100%)`,
              filter: `blur(${compact ? 3 : 9}px)`,
            }}
          />
        )}

        {/* Pendar bulat di sekeliling foto: tempat siluet gelap bersandar */}
        {g > 0 && (
          <span
            className="rf-breathe absolute rounded-full"
            style={{
              inset: compact ? "-30%" : "-38%",
              background: `radial-gradient(circle closest-side, rgba(${c},${(0.4 * g).toFixed(2)}) 0 45%, rgba(${a},${(0.14 * g).toFixed(2)}) 68%, transparent 100%)`,
              filter: `blur(${compact ? 3 : 8}px)`,
            }}
          />
        )}

        {/* Lingkaran sihir di belakang foto: bintang berputar, dan cincin ganda yang berputar berlawanan */}
        {look.sigil && (
          <>
            <svg
              aria-hidden
              viewBox="-100 -100 200 200"
              className="rf-a-spin absolute overflow-visible"
              style={{
                left: compact ? "-14%" : "-22%",
                top: compact ? "-14%" : "-22%",
                width: compact ? "128%" : "144%",
                height: compact ? "128%" : "144%",
                opacity: compact ? 0.55 : 0.75,
                animationDuration: "90s",
                filter: `drop-shadow(0 0 4px rgba(${c},0.85))`,
              }}
            >
              <path d={starPath(look.sigil.n, look.sigil.k, 96)} fill="none" stroke={`rgba(${c},0.8)`} strokeWidth="0.9" strokeLinejoin="round" />
            </svg>
            <svg
              aria-hidden
              viewBox="-100 -100 200 200"
              className="rf-a-spin rf-a-rev absolute overflow-visible"
              style={{
                left: compact ? "-14%" : "-22%",
                top: compact ? "-14%" : "-22%",
                width: compact ? "128%" : "144%",
                height: compact ? "128%" : "144%",
                opacity: compact ? 0.62 : 0.8,
                animationDuration: "140s",
                filter: `drop-shadow(0 0 3px rgba(${a},0.8))`,
              }}
            >
              <circle r="100" fill="none" stroke={`rgba(${a},0.85)`} strokeWidth="1" />
              <circle r="87" fill="none" stroke={`rgba(${c},0.65)`} strokeWidth="0.8" strokeDasharray="2 5" />
              {look.sigil.n >= 8 && (
                <path d={starPath(look.sigil.n, look.sigil.k, 96)} fill="none" stroke={`rgba(${a},0.6)`} strokeWidth="0.7" strokeLinejoin="round" />
              )}
            </svg>
          </>
        )}

        {/* Pita aksara kanji yang berputar pelan di antara dua cincin sihir */}
        {!compact && look.glyphs > 0 && (
          <span className="rf-a-spin absolute" style={{ inset: "-17%", animationDuration: "120s" }}>
            {Array.from({ length: look.glyphs }, (_, i) => {
              const deg = (360 / look.glyphs) * i;
              const rad = (deg * Math.PI) / 180;
              return (
                <i
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${50 + 50 * Math.cos(rad)}%`,
                    top: `${50 - 50 * Math.sin(rad)}%`,
                    transform: `translate(-50%, -50%) rotate(${90 - deg}deg)`,
                    fontStyle: "normal",
                    fontFamily: "serif",
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: `rgb(${hot})`,
                    textShadow: `0 0 6px rgba(${c},1), 0 0 12px rgba(${c},0.6)`,
                  }}
                >
                  {GLYPHS[i % GLYPHS.length]}
                </i>
              );
            })}
          </span>
        )}

        {/* Umbra: piringan gelap tepat di sekeliling foto */}
        {g > 0 && (
          <span
            className="absolute rounded-full"
            style={{
              inset: compact ? "-9%" : "-12%",
              background:
                "radial-gradient(circle closest-side, rgba(0,0,0,0.96) 70%, rgba(0,0,0,0.55) 88%, rgba(0,0,0,0) 100%)",
              filter: `blur(${compact ? 1.5 : 4}px)`,
            }}
          />
        )}

        {/* Cincin gerhana miring di belakang aura */}
        {look.halos > 0 && <ShadowHalos c={c} a={a} hot={hot} level={look.halos as 1 | 2 | 3 | 4} compact={compact} />}

        {/* Sayap bayangan (rank atas) */}
        {look.wings > 0 && <ShadowWings c={c} a={a} hot={hot} level={look.wings as 1 | 2 | 3 | 4} compact={compact} />}

        {/* Lapisan aura yang bergulir naik */}
        {layers.map(({ layer, image }, i) => {
          const shape = SHAPES[layer.shape];
          // Aura membesar seiring rank, termasuk di dock.
          const reach = compact
            ? 0.98 + Math.min(tierIndex, 13) * 0.04
            : (look.reach > 1 ? 1 + (look.reach - 1) * 0.5 : look.reach) * (1 + Math.max(0, tierIndex - 7) * 0.05);
          const sideGrow = compact ? 1 : 1 + Math.max(0, tierIndex - 6) * 0.025;
          return (
            <span
              key={i}
              className="absolute"
              style={{
                left: `${-shape.side * sideGrow * 100}%`,
                right: `${-shape.side * sideGrow * 100}%`,
                top: `${-shape.top * reach * 100}%`,
                bottom: `${shape.bottom * 100}%`,
                WebkitMaskImage: DOME_MASK,
                maskImage: DOME_MASK,
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
                opacity: layer.alpha,
              }}
            >
              <span
                className="rf-d-waft absolute inset-0"
                style={{
                  animationDuration: `${(5 + (i % 3) * 1.7).toFixed(1)}s`,
                  animationDelay: `${(-i * 1.3).toFixed(1)}s`,
                }}
              >
                <span
                  className="rf-d-rise absolute left-0 right-0 top-0"
                  style={{
                    height: "200%",
                    backgroundImage: image,
                    backgroundSize: "100% 50%",
                    backgroundRepeat: "repeat-y",
                    animationDuration: `${layer.seconds}s`,
                  }}
                />
              </span>
            </span>
          );
        })}

        {/* Duri bayangan yang memancar dari tepi bingkai */}
        {look.thorns > 0 && <ShadowThorns c={c} a={a} hot={hot} level={look.thorns as 1 | 2 | 3 | 4} />}

        {/* Tanduk (rank atas) */}
        {look.horns > 0 && <ShadowHorns c={c} a={a} hot={hot} level={look.horns as 1 | 2 | 3 | 4} compact={compact} />}

        {/* Garis cahaya tipis dan bara yang terbang naik */}
        {particles.map((p, i) => (
          <span
            key={i}
            className="rf-d-ember"
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.streak ? p.long : p.size,
                background: p.streak
                  ? `linear-gradient(to top, rgba(${c},0), rgba(${i % 2 ? a : c},0.9) 55%, rgb(${hot}))`
                  : `radial-gradient(circle, rgb(${hot}) 0 28%, rgb(${i % 3 === 0 ? a : c}) 58%, transparent 80%)`,
                "--dx": `${p.dx.toFixed(0)}px`,
                "--dy": `${p.dy.toFixed(0)}px`,
                animationDuration: `${p.dur.toFixed(2)}s`,
                animationDelay: `${p.delay.toFixed(2)}s`,
              } as CSSProperties
            }
          />
        ))}

        {/* Korona: garis cahaya tipis di tepi foto */}
        {k > 0 && (
          <span
            className={"absolute inset-0 rounded-full " + (look.flicker ? "rf-flicker" : "rf-pulse")}
            style={{
              boxShadow: `0 0 ${(compact ? 4 : 9) * k}px ${(compact ? 0.5 : 1.5) * k}px rgba(${c},0.95), 0 0 ${(compact ? 12 : 30) * k}px ${(compact ? 1 : 3) * k}px rgba(${c},0.45), 0 0 ${(compact ? 24 : 64) * k}px rgba(${a},0.22)`,
            }}
          />
        )}

        {/* Serpihan kristal gelap yang mengorbit, ujung runcing menghadap keluar */}
        {shardCount > 0 && (
          <span
            className="rf-a-spin rf-a-rev absolute"
            style={{ inset: compact ? -6 : -16, animationDuration: "22s" }}
          >
            {Array.from({ length: shardCount }, (_, i) => {
              const deg = (360 / shardCount) * i + 20;
              const rad = (deg * Math.PI) / 180;
              return (
                <i
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${50 + 50 * Math.cos(rad)}%`,
                    top: `${50 - 50 * Math.sin(rad)}%`,
                    width: compact ? 3 : 7,
                    height: compact ? 8 : 19,
                    transform: `translate(-50%, -50%) rotate(${90 - deg}deg)`,
                    filter: `drop-shadow(0 0 ${compact ? 2 : 5}px rgba(${i % 2 ? a : c},0.95))`,
                  }}
                >
                  <b
                    style={{
                      display: "block",
                      width: "100%",
                      height: "100%",
                      clipPath: "polygon(50% 0%, 100% 40%, 64% 100%, 36% 100%, 0% 40%)",
                      background: `linear-gradient(135deg, rgb(${hot}) 0%, #1c1c27 32%, #050508 100%)`,
                    }}
                  />
                </i>
              );
            })}
          </span>
        )}

        {/* Orb bayangan yang mengorbit: bola hitam dengan tepi menyala */}
        {/* {look.orbs > 0 &&
          [0, 1].map((layer) => {
            const count = layer === 0 ? Math.ceil(look.orbs / 2) : Math.floor(look.orbs / 2);
            if (count === 0) return null;
            return (
              <span
                key={layer}
                className={"rf-a-spin absolute " + (layer ? "rf-a-rev" : "")}
                style={{
                  inset: compact ? -(4 + layer * 3) : -(12 + layer * 9),
                  animationDuration: `${layer ? 11 : 7.5}s`,
                }}
              >
                {Array.from({ length: count }, (_, i) => {
                  const rad = (((360 / count) * i + layer * 50) * Math.PI) / 180;
                  const size = (compact ? 5 : 11) - layer * (compact ? 1 : 2);
                  return (
                    <i
                      key={i}
                      style={{
                        position: "absolute",
                        left: `${50 + 50 * Math.cos(rad)}%`,
                        top: `${50 - 50 * Math.sin(rad)}%`,
                        width: size,
                        height: size,
                        transform: "translate(-50%, -50%)",
                        borderRadius: 9999,
                        background: "radial-gradient(circle at 35% 30%, #3b3b48 0, #050507 68%)",
                        boxShadow: `0 0 ${compact ? 3 : 7}px 1px rgba(${layer ? a : c},0.95), 0 0 ${compact ? 7 : 16}px rgba(${c},0.5)`,
                      }}
                    />
                  );
                })}
              </span>
            );
          })} */}

        {/* Lingkar bertanda yang berputar sangat pelan (rank atas) */}
        {look.ticks && (
          <span
            className="rf-a-spin absolute rounded-full"
            style={{
              inset: compact ? "-14%" : "-20%",
              background: `repeating-conic-gradient(rgba(${c},0.5) 0deg 0.7deg, transparent 0.7deg 6deg)`,
              WebkitMaskImage: TICK_MASK,
              maskImage: TICK_MASK,
              animationDuration: "90s",
            }}
          />
        )}

        {/* Lingkaran tipis yang berputar di rank atas */}
        {look.rings >= 1 && (
          <span
            className="rf-a-spin absolute rounded-full"
            style={{
              inset: compact ? "-22%" : "-30%",
              border: `${compact ? 1 : 1.5}px dashed rgba(${c},0.55)`,
              animationDuration: "60s",
            }}
          />
        )}
        {look.rings >= 2 && (
          <span
            className="rf-a-spin rf-a-rev absolute rounded-full"
            style={{
              inset: compact ? "-9%" : "-13%",
              border: `${compact ? 1 : 1.5}px dotted rgba(${a},0.75)`,
              animationDuration: "36s",
            }}
          />
        )}

        {/* Petir yang menyambar sesekali */}
        {Array.from({ length: boltCount }, (_, i) => {
          const [bx, by, rot] = BOLT_SPOTS[i % BOLT_SPOTS.length];
          return (
            <svg
              key={i}
              viewBox="0 0 24 60"
              className="rf-d-bolt"
              style={
                {
                  left: `${bx}%`,
                  top: `${by}%`,
                  width: "15%",
                  height: "38%",
                  transform: `rotate(${rot}deg)`,
                  filter: `drop-shadow(0 0 5px rgba(${c},0.95))`,
                  animationDuration: `${(3.4 + i * 1.3).toFixed(1)}s`,
                  animationDelay: `${(i * 0.9).toFixed(1)}s`,
                } as CSSProperties
              }
            >
              <path d={BOLT_PATH} fill={`rgb(${tones.h})`} />
            </svg>
          );
        })}

        {/* Kilat: cahaya yang menerangi sekitar sesaat, lalu sambaran listrik bercabang dari cincin */}
        {arcs.length > 0 && (
          <>
            {!compact && arcs.length >= 4 && (
              <span
                className="rf-d-bolt"
                style={
                  {
                    inset: "-35%",
                    borderRadius: 9999,
                    background: `radial-gradient(circle closest-side, rgba(${hot},0.34), rgba(${c},0.14) 55%, transparent 100%)`,
                    animationDuration: "5.3s",
                    animationDelay: "-1.2s",
                  } as CSSProperties
                }
              />
            )}
            <svg
              aria-hidden
              viewBox="-100 -100 200 200"
              className="absolute overflow-visible"
              style={{
                left: "-30%",
                top: "-30%",
                width: "160%",
                height: "160%",
                filter: `drop-shadow(0 0 4px rgba(${c},0.95))`,
              }}
            >
              {arcs.map((arc, i) => (
                <g
                  key={i}
                  className="rf-d-bolt"
                  style={{ animationDuration: `${arc.dur.toFixed(2)}s`, animationDelay: `${arc.delay.toFixed(2)}s` }}
                >
                  <path d={arc.d} fill="none" stroke={`rgba(${i % 2 ? a : c},0.85)`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={arc.d} fill="none" stroke={`rgb(${hot})`} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ))}
            </svg>
          </>
        )}

        {/* Gelombang cahaya yang melebar keluar */}
        {look.pulse && (
          <>
            <span className="rf-void" />
            <span className="rf-void" style={{ animationDelay: "1.8s" }} />
          </>
        )}
      </div>

      {/* Cincin obsidian */}
      <div aria-hidden className={"pointer-events-none absolute inset-0 " + (look.prism ? "rf-a-hue" : "")}>
      <span
        aria-hidden
        className={"pointer-events-none absolute inset-0 rounded-full " + (tierIndex > 0 ? "rf-a-spin" : "")}
        style={{ background: ringBase, animationDuration: `${Math.max(6, 16 - tierIndex)}s` }}
      />

      {/* Kilau cincin berlian: satu titik terang yang berjalan di tepi */}
      {look.glint && (
        <span
          aria-hidden
          className="rf-a-spin pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg 300deg, rgba(${a},0.5) 336deg, rgba(255,255,255,0.98) 354deg, transparent 360deg)`,
            animationDuration: `${look.glint}s`,
          }}
        />
      )}
      </div>

      {look.orbs > 0 && (
        <SpiritOrbs
          kind="dark"
          tierIndex={tierIndex}
          count={Math.min(look.orbs, compact ? 4 : 10)}
          color={c}
          accent={a}
          hot={hot}
          compact={compact}
          prism={look.prism}
        />
      )}

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: innerBackground }}
      >
        {children}
      </div>

      {look.crown && <Crown kind={look.crown} />}

      <BeyondStars count={stars} compact={compact} />

      {tierIndex > 0 && <span key={tierIndex} aria-hidden className="rf-burst" />}

      {overlay}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pratinjau rank lewat console (hanya mode development, tidak mengubah data).
//   fudeRankPreview(28)  -> semua bingkai tampil seperti level 28 (Shogun)
//   fudeRankPreview()    -> kembali ke level asli
// ---------------------------------------------------------------------------
const PREVIEW_EVENT = "fude-rank-preview";
const IS_DEV = process.env.NODE_ENV !== "production";

// Varian bawaan bila komponen tidak diberi prop `variant`: "ring" atau "aura".
const DEFAULT_VARIANT: RankFrameVariant = "ring";

type PreviewWindow = Window & {
  __fudeRankPreview?: number | null;
  fudeRankPreview?: (level?: number | null) => void;
  __fudeRankStyle?: RankFrameVariant | null;
  fudeRankStyle?: (style?: RankFrameVariant | null) => void;
  fudeRankSide?: (side?: RankSide | null) => void;
};

// ---------------------------------------------------------------------------
// Pilihan sisi (cahaya / gelap), disimpan di browser dan dibagi ke semua bingkai.
// ---------------------------------------------------------------------------
export type RankSide = "light" | "dark" | "cute";

const SIDE_KEY = "fude-rank-side";
const SIDE_EVENT = "fude-rank-side-change";

function readSide(): RankSide {
  try {
    const raw = window.localStorage.getItem(SIDE_KEY);
    return raw === "dark" || raw === "cute" ? raw : "light";
  } catch {
    return "light";
  }
}

export function setRankSide(side: RankSide) {
  try {
    window.localStorage.setItem(SIDE_KEY, side);
  } catch {
    // penyimpanan tidak tersedia: pilihan hanya berlaku sampai halaman dimuat ulang
  }
  window.dispatchEvent(new Event(SIDE_EVENT));
}

function subscribeSide(onChange: () => void) {
  window.addEventListener(SIDE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SIDE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerSide = (): RankSide => "light";

export function useRankSide(): RankSide {
  return useSyncExternalStore(subscribeSide, readSide, getServerSide);
}

// ---------------------------------------------------------------------------
// Pilihan aura dan gaya, disimpan di browser seperti pilihan sisi.
//   "auto"  = ikut rank tertinggi yang sudah terbuka
//   angka   = tingkat yang dipasang (tidak pernah melebihi rank yang sudah terbuka)
// Gaya ("ring" / "aura") hanya berlaku di sisi cahaya; sisi gelap hanya punya satu gaya.
// ---------------------------------------------------------------------------
export type RankTierChoice = "auto" | number;

const TIER_KEY = "fude-rank-tier";
const TIER_EVENT = "fude-rank-tier-change";
const VARIANT_KEY = "fude-rank-variant";
const VARIANT_EVENT = "fude-rank-variant-change";

function readTierChoice(): RankTierChoice {
  try {
    const raw = window.localStorage.getItem(TIER_KEY);
    if (raw === null || raw === "auto") return "auto";
    const value = Number(raw);
    return Number.isInteger(value) && value >= 0 ? value : "auto";
  } catch {
    return "auto";
  }
}

export function setRankTierChoice(choice: RankTierChoice) {
  try {
    if (choice === "auto") window.localStorage.removeItem(TIER_KEY);
    else window.localStorage.setItem(TIER_KEY, String(Math.max(0, Math.floor(choice))));
  } catch {
    // penyimpanan tidak tersedia: pilihan hanya berlaku sampai halaman dimuat ulang
  }
  window.dispatchEvent(new Event(TIER_EVENT));
}

function subscribeTier(onChange: () => void) {
  window.addEventListener(TIER_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(TIER_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerTier = (): RankTierChoice => "auto";

export function useRankTierChoice(): RankTierChoice {
  return useSyncExternalStore(subscribeTier, readTierChoice, getServerTier);
}

function readVariant(): RankFrameVariant {
  try {
    const raw = window.localStorage.getItem(VARIANT_KEY);
    return raw === "ring" || raw === "aura" ? raw : DEFAULT_VARIANT;
  } catch {
    return DEFAULT_VARIANT;
  }
}

export function setRankVariant(variant: RankFrameVariant) {
  try {
    window.localStorage.setItem(VARIANT_KEY, variant);
  } catch {
    // penyimpanan tidak tersedia: pilihan hanya berlaku sampai halaman dimuat ulang
  }
  window.dispatchEvent(new Event(VARIANT_EVENT));
}

function subscribeVariant(onChange: () => void) {
  window.addEventListener(VARIANT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(VARIANT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerVariant = (): RankFrameVariant => DEFAULT_VARIANT;
export function useRankVariant(): RankFrameVariant {
  return useSyncExternalStore(subscribeVariant, readVariant, getServerVariant);
}

// ---------------------------------------------------------------------------
// Detail bingkai di dock. "simple" = versi ringkas (bawaan), "full" = efek penuh
// seperti di halaman profil. Disimpan di browser seperti pilihan sisi dan gaya.
// ---------------------------------------------------------------------------
export type RankDockDetail = "simple" | "full";

const DOCK_DETAIL_KEY = "fude-rank-dock-detail";
const DOCK_DETAIL_EVENT = "fude-rank-dock-detail-change";
const DEFAULT_DOCK_DETAIL: RankDockDetail = "simple";

function readDockDetail(): RankDockDetail {
  try {
    return window.localStorage.getItem(DOCK_DETAIL_KEY) === "full" ? "full" : DEFAULT_DOCK_DETAIL;
  } catch {
    return DEFAULT_DOCK_DETAIL;
  }
}

export function setRankDockDetail(detail: RankDockDetail) {
  try {
    window.localStorage.setItem(DOCK_DETAIL_KEY, detail);
  } catch {
    // penyimpanan tidak tersedia: pilihan hanya berlaku sampai halaman dimuat ulang
  }
  window.dispatchEvent(new Event(DOCK_DETAIL_EVENT));
}

function subscribeDockDetail(onChange: () => void) {
  window.addEventListener(DOCK_DETAIL_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(DOCK_DETAIL_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerDockDetail = (): RankDockDetail => DEFAULT_DOCK_DETAIL;
export function useRankDockDetail(): RankDockDetail {
  return useSyncExternalStore(subscribeDockDetail, readDockDetail, getServerDockDetail);
}

/**
 * SEMENTARA: true = semua bingkai/aura bisa dipilih tanpa menunggu rank terbuka (untuk melihat semua tampilan).
 * Ubah ke false sebelum rilis. Mode "Otomatis" tetap mengikuti rank asli pemain.
 */
export const UNLOCK_ALL_FRAMES = true;

/** Tingkat tertinggi yang boleh dipasang pemain. */
export function getMaxUnlockedTier(level: number): number {
  return UNLOCK_ALL_FRAMES ? TIERS.length - 1 : getRankTier(level);
}

/** Tingkat yang benar-benar dipakai: pilihan pemain, tapi tidak pernah di atas yang sudah terbuka. */
function resolveTier(level: number, choice: RankTierChoice): number {
  const actual = getRankTier(level);
  return choice === "auto" ? actual : Math.min(choice, getMaxUnlockedTier(level));
}

function subscribePreview(onChange: () => void) {
  window.addEventListener(PREVIEW_EVENT, onChange);
  return () => window.removeEventListener(PREVIEW_EVENT, onChange);
}

const getPreview = () => (window as PreviewWindow).__fudeRankPreview ?? null;
const getServerPreview = () => null;
const getStyleOverride = () => (window as PreviewWindow).__fudeRankStyle ?? null;
const getServerStyle = (): RankFrameVariant | null => null;

function registerPreviewHelper() {
  const target = window as PreviewWindow;
  if (target.fudeRankSide) return;

  target.fudeRankSide = (side) => {
    const next = side === "dark" || side === "cute" ? side : "light";
    setRankSide(next);
    console.info(next === "dark" ? "Sisi gelap aktif." : next === "cute" ? "Sisi cute aktif." : "Sisi cahaya aktif.");
  };

  target.fudeRankStyle = (style) => {
    target.__fudeRankStyle = style === "ring" || style === "aura" ? style : null;
    window.dispatchEvent(new Event(PREVIEW_EVENT));
    console.info(
      target.__fudeRankStyle
        ? `Gaya bingkai: ${target.__fudeRankStyle}.`
        : "Gaya bingkai dikembalikan ke bawaan."
    );
  };

  target.fudeRankPreview = (value) => {
    const next =
      typeof value === "number" && Number.isFinite(value)
        ? Math.max(1, Math.floor(value))
        : null;
    target.__fudeRankPreview = next;
    window.dispatchEvent(new Event(PREVIEW_EVENT));
    console.info(
      next === null
        ? "Pratinjau rank dimatikan (memakai level asli)."
        : `Pratinjau rank: tampil seperti level ${next}.`
    );
  };

  console.info(
    "Simulasi rank aktif. Coba: fudeRankPreview(3), (6), (10), (15), (21), (28), (36), (45), (55), (66). " +
      "fudeRankPreview() untuk reset. Ganti gaya: fudeRankStyle('aura') atau fudeRankStyle('ring'), " +
      "fudeRankStyle() untuk reset. Ganti sisi: fudeRankSide('dark'), fudeRankSide('cute'), atau fudeRankSide('light'). Hanya mengubah tampilan, bukan data."
  );
}

type RankFrameProps = {
  /** Level pemain; menentukan rank dan tampilan bingkai. */
  level: number;
  /** Ukuran bingkai: beri lewat className (mis. "h-full w-full" atau "h-[164px] w-[164px]"). */
  className?: string;
  /** true untuk dock (cincin lebih tipis, efek lebih kecil, tanpa bara naik). */
  compact?: boolean;
  /** "ring" = cincin dengan orbit dan kilau, "aura" = energi berpendar. Bawaan: DEFAULT_VARIANT. */
  variant?: RankFrameVariant;
  /** Paksa sisi tertentu. Bawaan: pilihan pemain (useRankSide). */
  side?: RankSide;
  /** Paksa tingkat tertentu (indeks rank), mengabaikan level dan pilihan pemain. Untuk pratinjau di pemilih. */
  tier?: number;
  /** Jeda semua gerakan (untuk daftar pilihan). */
  still?: boolean;
  /** Warna latar di dalam bingkai agar putaran cincin tidak tembus ke avatar. */
  innerBackground?: string;
  /** Elemen di atas bingkai yang tidak ikut terpotong (mis. chip level). */
  overlay?: ReactNode;
  /** Avatar. Beri "h-full w-full" agar mengisi bagian dalam bingkai. */
  children: ReactNode;
};

// ---------------------------------------------------------------------------
// SISI LIGHT: pelengkap yang memberi "volume" di luar cincin (padanan sayap, lingkaran sihir,
// dan kabut energi di sisi gelap). Gayanya sengaja tenang: cahaya, bulu, dan emas.
// Hanya tampilan penuh (profil); mode ringkas (dock) tidak memakainya.
// ---------------------------------------------------------------------------
type LightExtra = {
  wings: 0 | 1 | 2 | 3 | 4;
  halo: boolean;
  pillar: number;
  motes: number;
  feathers: number;
  sigil: { n: number; k: number } | null;
  glyphs: number;
  rays: number;
  gems: number;
  rings: 0 | 1 | 2 | 3 | 4;
};

const LIGHT_NONE: LightExtra = { wings: 0, halo: false, pillar: 0, motes: 0, feathers: 0, sigil: null, glyphs: 0, rays: 0, gems: 0, rings: 0 };

// Sejajar dengan TIERS (indeks yang sama). Makin tinggi rank, makin banyak aksesoris dan auranya.
const LIGHT_EXTRAS: LightExtra[] = [
  LIGHT_NONE, // 0 Minarai
  LIGHT_NONE, // 1 Kenshi
  { ...LIGHT_NONE, motes: 3, rays: 0.2 }, // 2 Bushi
  { ...LIGHT_NONE, halo: true, pillar: 0.3, motes: 4, rays: 0.3 }, // 3 Samurai
  { ...LIGHT_NONE, halo: true, pillar: 0.4, motes: 5, sigil: { n: 6, k: 2 }, rays: 0.4, gems: 4, rings: 1 }, // 4 Hatamoto
  { ...LIGHT_NONE, halo: true, pillar: 0.5, sigil: { n: 6, k: 2 }, glyphs: 6, motes: 6, rays: 0.5, gems: 6, rings: 1 }, // 5 Daimyo
  { ...LIGHT_NONE, wings: 1, halo: true, pillar: 0.55, feathers: 3, sigil: { n: 7, k: 3 }, glyphs: 8, motes: 7, rays: 0.58, gems: 8, rings: 1 }, // 6 Shogun
  { ...LIGHT_NONE, wings: 2, halo: true, pillar: 0.6, feathers: 4, sigil: { n: 8, k: 3 }, glyphs: 10, motes: 8, rays: 0.68, gems: 10, rings: 2 }, // 7 Tenkaichi
  { ...LIGHT_NONE, wings: 3, halo: true, pillar: 0.65, feathers: 5, sigil: { n: 9, k: 4 }, glyphs: 12, motes: 9, rays: 0.76, gems: 12, rings: 2 }, // 8 Hao
  { ...LIGHT_NONE, wings: 3, halo: true, pillar: 0.72, feathers: 6, sigil: { n: 10, k: 3 }, glyphs: 14, motes: 10, rays: 0.84, gems: 14, rings: 2 }, // 9 Ryujin
  { ...LIGHT_NONE, wings: 4, halo: true, pillar: 0.8, feathers: 8, sigil: { n: 12, k: 5 }, glyphs: 16, motes: 12, rays: 0.92, gems: 16, rings: 3 }, // 10 Mugen
  { ...LIGHT_NONE, wings: 4, halo: true, pillar: 0.88, feathers: 9, sigil: { n: 14, k: 5 }, glyphs: 18, motes: 13, rays: 0.96, gems: 18, rings: 3 }, // 11 Tenjin
  { ...LIGHT_NONE, wings: 4, halo: true, pillar: 0.96, feathers: 11, sigil: { n: 16, k: 6 }, glyphs: 20, motes: 14, rays: 1, gems: 20, rings: 4 }, // 12 Kensei
  { ...LIGHT_NONE, wings: 4, halo: true, pillar: 1.05, feathers: 13, sigil: { n: 18, k: 6 }, glyphs: 22, motes: 16, rays: 1, gems: 24, rings: 4 }, // 13 Nihonjin
];

const LIGHT_GLYPHS = "光聖神天輝護祈福浄明陽徳慈恵清霊尊雅瑞祥煌麗";
// Posisi awal bulu: [x %, y %, geser samping px]
const FEATHER_SPOTS: [number, number, number][] = [
  [-8, 40, 16], [104, 34, -14], [-2, 62, 22], [98, 58, -20], [12, 22, 12], [88, 20, -10],
  [-12, 52, 18], [108, 48, -18], [20, 8, 10], [80, 6, -12], [4, 78, 20], [96, 76, -18],
];

// Sayap cahaya tiga lapis. Kotak sayap 100x100, pangkal sayap di (100, 64), bulu menyebar ke kiri-atas.
const WING_ROOT_X = 100;
const WING_ROOT_Y = 64;

function featherPath(angle: number, len: number, w: number) {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const nx = -dy;
  const ny = dx;
  const bend = len * 0.08; // melengkung sedikit ke atas
  const mx = WING_ROOT_X + dx * len * 0.52;
  const my = WING_ROOT_Y + dy * len * 0.52 - bend;
  const tx = WING_ROOT_X + dx * len;
  const ty = WING_ROOT_Y + dy * len;
  return `M${WING_ROOT_X} ${WING_ROOT_Y} Q${(mx + nx * w).toFixed(1)} ${(my + ny * w).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${(mx - nx * w * 0.7).toFixed(1)} ${(my - ny * w * 0.7).toFixed(1)} ${WING_ROOT_X} ${WING_ROOT_Y}Z`;
}

// Panjang bulu menurut posisi t (0 = paling atas, 1 = paling bawah): terpanjang di dekat bagian atas.
const featherLen = (t: number) => 98 * (0.7 + 0.3 * Math.cos((t - 0.28) * Math.PI * 0.85));
const featherAngle = (t: number) => 244 - t * 84;

function LightWingPair({
  uid,
  p,
  width,
  rootAt,
  tilt,
}: {
  uid: string;
  p: number;
  width: number;
  rootAt: number;
  tilt: number;
}) {
  const primary = Array.from({ length: p }, (_, i) => {
    const t = i / (p - 1);
    const len = featherLen(t);
    return { a: featherAngle(t), len, w: 7 + len * 0.04 };
  });
  const gaps = Array.from({ length: p - 1 }, (_, i) => {
    const t = (i + 0.5) / (p - 1);
    return { a: featherAngle(t), len: featherLen(t), t };
  });

  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${-(width - 10)}%` } : { left: `${-(width - 10)}%` }),
            top: `${rootAt - 0.64 * width}%`,
            width: `${width}%`,
            height: `${width}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <span className="absolute inset-0" style={{ transformOrigin: "100% 64%", transform: `rotate(${tilt}deg)` }}>
            <svg
              viewBox="0 0 100 100"
              className="rf-d-wing rf-lwing absolute inset-0 h-full w-full overflow-visible"
              style={{ transformOrigin: "100% 64%" }}
            >
              {/* Bulu panjang (belakang) */}
              {primary.map((f, i) => (
                <g key={`p${i}`}>
                  <path d={featherPath(f.a, f.len, f.w)} fill={`url(#${uid}-g1)`} stroke="rgb(214,160,40)" strokeWidth="0.6" strokeLinejoin="round" />
                  <path
                    d={`M${WING_ROOT_X} ${WING_ROOT_Y} L${(WING_ROOT_X + Math.cos((f.a * Math.PI) / 180) * f.len * 0.82).toFixed(1)} ${(WING_ROOT_Y + Math.sin((f.a * Math.PI) / 180) * f.len * 0.82).toFixed(1)}`}
                    stroke="rgba(214,160,40,0.4)"
                    strokeWidth="0.5"
                  />
                </g>
              ))}
              {/* Bulu sedang (tengah) */}
              {gaps.map((f, i) => (
                <path key={`s${i}`} d={featherPath(f.a, f.len * 0.72, 6 + f.len * 0.03)} fill={`url(#${uid}-g2)`} stroke="rgba(214,160,40,0.7)" strokeWidth="0.5" strokeLinejoin="round" />
              ))}
              {/* Bulu pendek di pangkal (depan) */}
              {gaps.map((f, i) => (
                <path key={`c${i}`} d={featherPath(f.a, f.len * 0.42, 5)} fill="#fffdf6" stroke="rgba(214,160,40,0.6)" strokeWidth="0.4" strokeLinejoin="round" />
              ))}
              {/* Titik cahaya di ujung bulu panjang */}
              {primary.map((f, i) => (
                <circle
                  key={`t${i}`}
                  cx={WING_ROOT_X + Math.cos((f.a * Math.PI) / 180) * f.len}
                  cy={WING_ROOT_Y + Math.sin((f.a * Math.PI) / 180) * f.len}
                  r="1.3"
                  fill="#fff"
                  stroke="rgba(214,160,40,0.7)"
                  strokeWidth="0.3"
                />
              ))}
            </svg>
          </span>
        </span>
      ))}
    </>
  );
}

// Permata cahaya yang mengorbit di sekitar bingkai.
function LightGems({ count, compact }: { count: number; compact: boolean }) {
  if (count <= 0) return null;
  const layers = [
    { inset: compact ? "-10%" : "-16%", size: compact ? 4 : 9, sec: 16 },
    { inset: compact ? "-21%" : "-30%", size: compact ? 3 : 7, sec: 26, rev: true },
  ];
  const counts = [Math.ceil(count / 2), Math.floor(count / 2)];
  return (
    <>
      {layers.map((layer, li) => {
        const n = counts[li];
        if (n <= 0) return null;
        return (
          <span
            key={li}
            className={"rf-a-spin absolute " + (layer.rev ? "rf-a-rev" : "")}
            style={{ inset: layer.inset, animationDuration: `${layer.sec}s` }}
          >
            {Array.from({ length: n }, (_, i) => {
              const rad = (((360 / n) * i + li * 24) * Math.PI) / 180;
              return (
                <i
                  key={i}
                  style={{
                    position: "absolute",
                    left: `${50 + 50 * Math.cos(rad)}%`,
                    top: `${50 - 50 * Math.sin(rad)}%`,
                    width: layer.size,
                    height: layer.size * 1.6,
                    transform: "translate(-50%, -50%) rotate(45deg)",
                    background: "linear-gradient(135deg, #ffffff 0%, rgb(var(--rf-c)) 58%, #fff6d6 100%)",
                    clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
                    filter: "drop-shadow(0 0 4px rgba(var(--rf-c),0.9))",
                  }}
                />
              );
            })}
          </span>
        );
      })}
    </>
  );
}

// Cincin cahaya miring yang mengorbit pelan di belakang foto.
function LightOrbitRings({ level, compact }: { level: 1 | 2 | 3 | 4; compact: boolean }) {
  const tilts = [-24, 26, 78, -70];
  const insets = compact
    ? ["-8% -22%", "-22% -8%", "-14% -30%", "-30% -14%"]
    : ["-10% -30%", "-30% -10%", "-18% -40%", "-40% -18%"];
  return (
    <>
      {Array.from({ length: level }, (_, i) => (
        <span key={i} className="absolute inset-0" style={{ transform: `rotate(${tilts[i]}deg)` }}>
          <span
            className={"rf-a-spin absolute rounded-full " + (i % 2 ? "rf-a-rev" : "")}
            style={{
              inset: insets[i],
              border: `${compact ? 1 : 1.2}px solid rgba(255,244,200,0.5)`,
              boxShadow: "0 0 8px rgba(var(--rf-c),0.35)",
              animationDuration: `${24 + i * 9}s`,
            }}
          >
            <i
              style={{
                position: "absolute",
                left: "100%",
                top: "50%",
                width: compact ? 4 : 7,
                height: compact ? 4 : 7,
                transform: "translate(-50%, -50%)",
                borderRadius: 9999,
                background: "radial-gradient(circle, #ffffff 0 35%, rgb(var(--rf-c)) 70%, transparent 100%)",
                boxShadow: "0 0 8px 1px rgba(var(--rf-c),0.95)",
              }}
            />
          </span>
        </span>
      ))}
    </>
  );
}

function LightExtras({ tierIndex, crown, compact }: { tierIndex: number; crown: boolean; compact: boolean }) {
  const uid = useId().replace(/:/g, "");
  const x = LIGHT_EXTRAS[tierIndex] ?? LIGHT_EXTRAS[LIGHT_EXTRAS.length - 1];
  if (!x.wings && !x.halo && !x.pillar && !x.motes && !x.feathers && !x.sigil && !x.glyphs && !x.rays && !x.gems && !x.rings) return null;

  const wingScale = compact ? 0.8 : 1;
  const wingW = (w: number) => w * wingScale;
  const moteCount = compact ? Math.min(x.motes, 6) : x.motes;
  const featherCount = compact ? Math.min(x.feathers, 5) : x.feathers;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Sinar matahari suci di belakang foto */}
      {x.rays > 0 && (
        <span
          className="rf-lrays rf-a-spin absolute rounded-full"
          style={{
            inset: compact ? "-34%" : "-48%",
            background: `repeating-conic-gradient(from 0deg, rgba(255,240,190,${(0.36 * x.rays).toFixed(2)}) 0deg 2.4deg, transparent 2.4deg 11deg)`,
            animationDuration: "46s",
          }}
        />
      )}

      {/* Cincin cahaya miring yang mengorbit */}
      {x.rings > 0 && <LightOrbitRings level={x.rings as 1 | 2 | 3 | 4} compact={compact} />}

      {/* Kabut cahaya yang naik di belakang foto */}
      {x.pillar > 0 && (
        <span
          className="rf-lpillar rf-breathe absolute rounded-full"
          style={{
            left: `${compact ? -14 : -18}%`,
            right: `${compact ? -14 : -18}%`,
            top: compact ? "-55%" : `${-(70 + Math.max(0, tierIndex - 6) * 4)}%`,
            bottom: "-4%",
            background: `radial-gradient(ellipse 50% 62% at 50% 64%, rgba(255,246,214,${(0.5 * x.pillar).toFixed(2)}) 0%, rgba(var(--rf-c),${(0.26 * x.pillar).toFixed(2)}) 48%, transparent 100%)`,
          }}
        />
      )}

      {/* Mandala suci: bintang berputar + cincin ganda yang berlawanan arah */}
      {x.sigil && (
        <>
          <svg
            viewBox="-100 -100 200 200"
            className="rf-a-spin rf-lstar absolute overflow-visible"
            style={{
              left: `${compact ? -14 : -22}%`,
              top: `${compact ? -14 : -22}%`,
              width: `${compact ? 128 : 144}%`,
              height: `${compact ? 128 : 144}%`,
              opacity: compact ? 0.55 : 0.6,
              animationDuration: "90s",
            }}
          >
            <path d={starPath(x.sigil.n, x.sigil.k, 96)} fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
          </svg>
          <svg
            viewBox="-100 -100 200 200"
            className="rf-a-spin rf-a-rev rf-lstar absolute overflow-visible"
            style={{
              left: `${compact ? -14 : -22}%`,
              top: `${compact ? -14 : -22}%`,
              width: `${compact ? 128 : 144}%`,
              height: `${compact ? 128 : 144}%`,
              opacity: compact ? 0.6 : 0.65,
              animationDuration: "140s",
            }}
          >
            <circle r="100" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle r="87" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 5" />
          </svg>
        </>
      )}

      {/* Pita aksara kanji yang melengkung mengikuti lingkaran */}
      {!compact && x.glyphs > 0 && (() => {
        const r = 89;
        const fs = 8.5;
        const chars = x.glyphs * 2; // huruf + titik pemisah
        const spacing = (2 * Math.PI * r - chars * fs) / chars;
        const text =
          Array.from({ length: x.glyphs }, (_, i) => LIGHT_GLYPHS[i % LIGHT_GLYPHS.length]).join("・") + "・";
        return (
          <svg
            viewBox="-100 -100 200 200"
            className="rf-a-spin rf-lring absolute overflow-visible"
            style={{ left: "-22%", top: "-22%", width: "144%", height: "144%", animationDuration: "120s" }}
          >
            <defs>
              <path id={`rf-lp-${uid}`} d={`M ${r} 0 A ${r} ${r} 0 1 1 ${-r} 0 A ${r} ${r} 0 1 1 ${r} 0`} fill="none" />
            </defs>
            <text className="rf-lring-t" fontSize={fs} letterSpacing={spacing}>
              <textPath href={`#rf-lp-${uid}`}>{text}</textPath>
            </text>
          </svg>
        );
      })()}

      {/* Sayap cahaya */}
      {x.wings > 0 && (
        <>
          <svg width="0" height="0" className="absolute" aria-hidden>
            <defs>
              <radialGradient id={`${uid}-g1`} cx={WING_ROOT_X} cy={WING_ROOT_Y} r="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fffdf4" stopOpacity="0.98" />
                <stop offset="55%" stopColor="#fff3cf" stopOpacity="0.97" />
                <stop offset="100%" stopColor="#f2c75a" stopOpacity="0.95" />
              </radialGradient>
              <radialGradient id={`${uid}-g2`} cx={WING_ROOT_X} cy={WING_ROOT_Y} r="75" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#fffaf0" />
                <stop offset="100%" stopColor="#ffe9ae" />
              </radialGradient>
            </defs>
          </svg>
          {x.wings >= 3 && <LightWingPair uid={uid} p={5} width={wingW(34)} rootAt={62} tilt={-28} />}
          {x.wings >= 4 && <LightWingPair uid={uid} p={4} width={wingW(24)} rootAt={73} tilt={-52} />}
          <LightWingPair
            uid={uid}
            p={[6, 8, 9, 10][Math.min(x.wings, 4) - 1]}
            width={wingW([44, 52, 58, 62][Math.min(x.wings, 4) - 1])}
            rootAt={44}
            tilt={0}
          />
        </>
      )}

      {/* Permata cahaya yang mengorbit */}
      {x.gems > 0 && <LightGems count={compact ? Math.min(x.gems, 10) : x.gems} compact={compact} />}

      {/* Debu cahaya naik */}
      {Array.from({ length: moteCount }, (_, i) => (
        <span
          key={`m${i}`}
          className="rf-rise"
          style={{
            left: `${RISE_POSITIONS[i % RISE_POSITIONS.length]}%`,
            top: compact ? "62%" : "58%",
            animationDelay: `${i * 0.55}s`,
            animationDuration: `${3.2 + (i % 3) * 0.5}s`,
          }}
        />
      ))}

      {/* Bulu yang jatuh pelan */}
      {FEATHER_SPOTS.slice(0, featherCount).map(([fx, fy, drift], i) => (
        <i
          key={`f${i}`}
          className="rf-feather"
          style={
            {
              left: `${fx}%`,
              top: `${fy}%`,
              width: compact ? 7 : 10,
              height: compact ? 13 : 19,
              animationDelay: `${i * 1.3}s`,
              animationDuration: `${5 + (i % 3) * 0.8}s`,
              "--fx": `${drift * (compact ? 0.6 : 1)}px`,
              "--fy": compact ? "44px" : "130px",
            } as CSSProperties
          }
        />
      ))}

      {/* Halo melayang (lebih tinggi bila ada mahkota) */}
      {x.halo && (
        <span
          className="rf-lhalo rf-crown"
          style={{
            top: compact ? (crown ? "-32%" : "-18%") : crown ? "-34%" : "-20%",
            width: compact ? "36%" : "46%",
            height: compact ? "10%" : "13%",
            transform: "translateX(-50%)",
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// SISI CUTE: bingkai pastel yang lembut dengan hati melayang, gelembung, kelap-kelip,
// pita di atas bingkai, dan sayap peri di rank atas.
// ---------------------------------------------------------------------------
type CuteLook = {
  /** Tiga warna pastel "r,g,b": utama, terang, aksen. */
  colors: [string, string, string];
  /** Kekuatan aura (makin tinggi rank makin terang). */
  strength: number;
  /**
   * Tahap aura: 0 = polos tanpa aura, 1 = kepulan kecil (merintis),
   * 2 = kabut mulai tumbuh, 3 = aura sedang, 4 = aura paling penuh.
   */
  stage: 0 | 1 | 2 | 3 | 4;
  /** Jumlah hati yang melayang naik (hanya tampilan penuh). */
  hearts: number;
  /** Jumlah kilau bintang kecil di tepi bingkai. */
  twinkles: number;
  /** Jumlah partikel yang mengorbit dan melintasi foto. */
  orbs: number;
  /** Sayap peri: 0 = tanpa, 1 = kecil, 2 = besar, 3 = dua pasang (hanya tampilan penuh). */
  wings: 0 | 1 | 2 | 3;
  /** Pita di puncak bingkai. */
  bow: boolean;
  /** Telinga kucing pastel di kiri-kanan atas bingkai. */
  ears: boolean;
  /** Tiara putri di puncak bingkai (menggantikan pita). */
  tiara: boolean;
  /** Renda kembang di sekeliling foto. */
  lace: boolean;
  /** Lingkaran bintang dan hati yang berputar: 0 = tanpa, 1 = dasar, 2 = penuh. */
  sigil: 0 | 1 | 2;
  /** Pita panjang menjuntai di sisi: 0 = tanpa, 1 = dua, 2 = empat. */
  ribbons: 0 | 1 | 2;
  /** Jumlah kelopak sakura yang jatuh (hanya tampilan penuh). */
  petals: number;
  /** Pelangi pastel di belakang puncak bingkai. */
  rainbow: boolean;
  /** Pita kecil di kiri-kanan bawah bingkai. */
  sideBows: boolean;
  /** Kalung mutiara di lengkung bawah bingkai. */
  pearls: boolean;
  /** Bintang dan hati gantung yang bergoyang di bawah bingkai: 0 = tanpa, 1 = dua, 2 = empat. */
  charms: 0 | 1 | 2;
  /** Bunga sakura kecil di sisi bingkai. */
  flowers: boolean;
  /** Sinar matahari pastel di belakang bingkai. */
  rays: boolean;
  /** Warna pastel berganti pelan (pelangi). */
  prism: boolean;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
};

// Sejajar dengan TIERS (indeks yang sama). Makin tinggi rank, makin penuh auranya
// dan makin banyak asesorisnya.
const CUTE_LOOKS: CuteLook[] = [
  // 0 Minarai: pink polos, belum ada aura
  { colors: ["255,170,205", "255,225,240", "220,195,255"], strength: 0.3, stage: 0, hearts: 0, twinkles: 0, orbs: 0, wings: 0, bow: false, ears: false, tiara: false, lace: false, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: [1.5, 3] },
  // 1 Kenshi: baru merintis, kepulan kecil dan satu partikel
  { colors: ["255,160,200", "255,230,242", "200,220,255"], strength: 0.5, stage: 1, hearts: 0, twinkles: 2, orbs: 1, wings: 0, bow: false, ears: false, tiara: false, lace: false, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: RING_THIN },
  // 2 Bushi: masih kecil, satu hati dan dua partikel
  { colors: ["255,150,190", "255,235,210", "255,200,230"], strength: 0.6, stage: 1, hearts: 1, twinkles: 3, orbs: 2, wings: 0, bow: false, ears: false, tiara: false, lace: false, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: RING_THIN },
  // 3 Samurai: kabut pertama mulai naik
  { colors: ["255,130,180", "255,245,220", "255,190,225"], strength: 0.7, stage: 2, hearts: 2, twinkles: 4, orbs: 3, wings: 0, bow: false, ears: false, tiara: false, lace: false, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: RING_THIN },
  // 4 Hatamoto: pita dan renda pertama muncul
  { colors: ["250,140,200", "235,215,255", "255,225,240"], strength: 0.8, stage: 2, hearts: 3, twinkles: 5, orbs: 4, wings: 0, bow: true, ears: false, tiara: false, lace: true, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: RING_THIN },
  // 5 Daimyo: aura sedang, pita, renda, empat hati
  { colors: ["255,140,190", "190,235,225", "255,235,170"], strength: 0.85, stage: 3, hearts: 4, twinkles: 5, orbs: 5, wings: 0, bow: true, ears: false, tiara: false, lace: true, sigil: 0, ribbons: 0, petals: 0, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: false, rays: false, prism: false, thickness: RING_THIN },
  // 6 Shogun: telinga kucing, sayap kecil, bunga dan kelopak sakura muncul
  { colors: ["255,150,200", "255,215,235", "200,225,255"], strength: 0.95, stage: 3, hearts: 4, twinkles: 6, orbs: 6, wings: 1, bow: true, ears: true, tiara: false, lace: true, sigil: 0, ribbons: 0, petals: 2, rainbow: false, sideBows: false, pearls: false, charms: 0, flowers: true, rays: false, prism: false, thickness: RING_THIN },
  // 7 Tenkaichi: pita panjang dan bintang gantung mulai muncul
  { colors: ["255,140,200", "225,205,255", "195,235,255"], strength: 1.05, stage: 3, hearts: 5, twinkles: 6, orbs: 7, wings: 1, bow: true, ears: true, tiara: false, lace: true, sigil: 0, ribbons: 1, petals: 3, rainbow: false, sideBows: false, pearls: false, charms: 1, flowers: true, rays: false, prism: false, thickness: RING_THIN },
  // 8 Hao: sayap besar, lingkaran bintang-hati, kalung mutiara
  { colors: ["255,160,200", "255,225,190", "210,240,225"], strength: 1.1, stage: 4, hearts: 6, twinkles: 7, orbs: 8, wings: 2, bow: true, ears: true, tiara: false, lace: true, sigil: 1, ribbons: 1, petals: 4, rainbow: false, sideBows: false, pearls: true, charms: 1, flowers: true, rays: false, prism: false, thickness: RING_THIN },
  // 9 Ryujin: sayap besar, enam hati, pita dan telinga
  { colors: ["255,150,195", "200,240,230", "255,230,180"], strength: 1.15, stage: 4, hearts: 6, twinkles: 8, orbs: 9, wings: 2, bow: true, ears: true, tiara: false, lace: true, sigil: 1, ribbons: 1, petals: 5, rainbow: false, sideBows: false, pearls: true, charms: 1, flowers: true, rays: false, prism: false, thickness: RING_THIN },
  // 10 Mugen: tiara, sinar pastel, pelangi, empat pita dan bintang gantung
  { colors: ["255,150,200", "200,230,255", "255,240,180"], strength: 1.2, stage: 4, hearts: 7, twinkles: 9, orbs: 10, wings: 2, bow: false, ears: true, tiara: true, lace: true, sigil: 1, ribbons: 2, petals: 5, rainbow: true, sideBows: true, pearls: true, charms: 2, flowers: true, rays: true, prism: true, thickness: RING_THIN },
  // 11 Tenjin: dua pasang sayap, lingkaran bintang-hati penuh
  { colors: ["255,160,210", "215,205,255", "190,235,245"], strength: 1.25, stage: 4, hearts: 7, twinkles: 10, orbs: 10, wings: 3, bow: false, ears: true, tiara: true, lace: true, sigil: 2, ribbons: 2, petals: 6, rainbow: true, sideBows: true, pearls: true, charms: 2, flowers: true, rays: true, prism: false, thickness: RING_THIN },
  // 12 Kensei: sakura dan lavender, delapan hati
  { colors: ["255,145,190", "235,220,255", "255,220,200"], strength: 1.3, stage: 4, hearts: 8, twinkles: 11, orbs: 11, wings: 3, bow: false, ears: true, tiara: true, lace: true, sigil: 2, ribbons: 2, petals: 7, rainbow: true, sideBows: true, pearls: true, charms: 2, flowers: true, rays: true, prism: false, thickness: RING_THIN },
  // 13 Nihonjin: putri pastel paling penuh, pelangi dan sembilan hati
  { colors: ["255,150,200", "255,235,190", "205,235,255"], strength: 1.4, stage: 4, hearts: 9, twinkles: 12, orbs: 12, wings: 3, bow: false, ears: true, tiara: true, lace: true, sigil: 2, ribbons: 2, petals: 8, rainbow: true, sideBows: true, pearls: true, charms: 2, flowers: true, rays: true, prism: true, thickness: RING_THIN },
];

// Posisi hati di luar lingkaran foto: [x %, jarak dari bawah %, ukuran px].
const CUTE_HEART_SPOTS: [number, number, number][] = [
  [104, 30, 15], [-4, 30, 14], [17, 4, 12], [83, 3, 13],
  [-4, 70, 13], [104, 70, 12], [17, 96, 11], [83, 96, 12], [40, 100, 10],
];
// Posisi kilau di tepi cincin: [x %, y %, ukuran px].
const CUTE_TWINKLE_SPOTS: [number, number, number][] = [
  [100, 21, 10], [0, 21, 9], [0, 79, 8], [100, 79, 8],
  [65, -5, 11], [35, 107, 8], [35, -6, 9], [65, 105, 10],
  [16, 9, 8], [84, 91, 9], [12, 88, 8], [88, 12, 8],
];
// Posisi gelembung di sisi bingkai: [x %, jarak dari bawah %].
const CUTE_BUBBLE_SPOTS: [number, number][] = [
  [1, 34], [99, 30], [3, 62], [97, 58],
];
// Posisi awal kelopak sakura yang jatuh: [x %, y %].
const CUTE_PETAL_SPOTS: [number, number][] = [
  [8, 6], [88, 2], [24, -8], [70, -6], [4, 32], [95, 28], [42, -12], [60, -10],
];
const CUTE_RAINBOW = ["255,150,200", "255,190,150", "255,235,150", "170,235,190", "160,210,255", "205,180,255"];

// Pita pastel di puncak bingkai (dipakai juga untuk pita kecil di samping bawah).
function CuteBow({ c, a, width = "44%", top = "-17%" }: { c: string; a: string; width?: string; top?: string }) {
  return (
    <svg
      viewBox="0 0 48 30"
      aria-hidden
      className="rf-c-bow pointer-events-none absolute left-1/2 z-10"
      style={{ width, top, filter: `drop-shadow(0 2px 3px rgba(${c},0.4))` }}
    >
      <path d="M24 11 C18 1 3 1 3 9 C3 17 18 17 24 11 Z" fill={`rgb(${a})`} stroke={`rgb(${c})`} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 11 C30 1 45 1 45 9 C45 17 30 17 24 11 Z" fill={`rgb(${a})`} stroke={`rgb(${c})`} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M22 14 C18 20 16 25 14 29 L20 27 L22 29 C23 23 24 18 24 14 Z" fill={`rgb(${c})`} opacity="0.9" />
      <path d="M26 14 C30 20 32 25 34 29 L28 27 L26 29 C25 23 24 18 24 14 Z" fill={`rgb(${c})`} opacity="0.9" />
      <circle cx="24" cy="11.5" r="4" fill="#ffffff" stroke={`rgb(${c})`} strokeWidth="1.3" />
    </svg>
  );
}

// Telinga kucing pastel di kiri-kanan atas bingkai.
function CuteEars({ c, a }: { c: string; a: string }) {
  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="pointer-events-none absolute"
          style={{
            ...(mirror ? { right: "14%" } : { left: "14%" }),
            top: "-20%",
            width: "25%",
            height: "25%",
            transform: `${mirror ? "scaleX(-1) " : ""}rotate(${mirror ? 10 : -10}deg)`,
          }}
        >
          <svg
            viewBox="0 0 44 46"
            className="h-full w-full overflow-visible"
            style={{ filter: `drop-shadow(0 1px 3px rgba(${c},0.45))` }}
          >
            <path d="M5 43 C2 25 10 8 23 2 C34 11 40 26 41 43 Z" fill={`rgb(${c})`} stroke="#ffffff" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M13 39 C12 27 16 17 23 11 C28 18 31 27 32 39 Z" fill={`rgb(${a})`} opacity="0.95" />
          </svg>
        </span>
      ))}
    </>
  );
}

// Tiara putri pastel-emas dengan permata hati di puncak bingkai.
function CuteTiara({ c, a }: { c: string; a: string }) {
  return (
    <svg
      viewBox="0 0 64 36"
      aria-hidden
      className="rf-c-bow pointer-events-none absolute left-1/2 z-10"
      style={{ width: "46%", top: "-25%", filter: `drop-shadow(0 2px 3px rgba(${c},0.45))` }}
    >
      <path d="M10 29 H54 V34 H10 Z" fill="#ffd66b" stroke="#c98f1e" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 29 L5 11 L18 20 L32 3 L46 20 L59 11 L55 29 Z" fill="#ffe08a" stroke="#c98f1e" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="5" cy="11" r="2.4" fill="#ffffff" stroke="#c98f1e" strokeWidth="0.8" />
      <circle cx="32" cy="3" r="2.8" fill="#ffffff" stroke="#c98f1e" strokeWidth="0.8" />
      <circle cx="59" cy="11" r="2.4" fill="#ffffff" stroke="#c98f1e" strokeWidth="0.8" />
      <path d="M32 22 C30.8 20.4 27 18 27 15.2 C27 13.8 28.1 12.8 29.4 12.8 C30.4 12.8 31.4 13.4 32 14.2 C32.6 13.4 33.6 12.8 34.6 12.8 C35.9 12.8 37 13.8 37 15.2 C37 18 33.2 20.4 32 22 Z" fill={`rgb(${c})`} stroke="#ffffff" strokeWidth="0.8" />
      <circle cx="19" cy="26" r="1.6" fill={`rgb(${a})`} />
      <circle cx="45" cy="26" r="1.6" fill={`rgb(${a})`} />
    </svg>
  );
}

// Sepasang sayap peri pastel.
function CuteWingPair({ c, a, width, top }: { c: string; a: string; width: number; top: string }) {
  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${-(width - 12)}%` } : { left: `${-(width - 12)}%` }),
            top,
            width: `${width}%`,
            height: `${width * 0.9}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <svg
            viewBox="0 0 100 90"
            className="rf-c-wing absolute inset-0 h-full w-full overflow-visible"
            style={{ transformOrigin: "100% 55%", filter: `drop-shadow(0 0 5px rgba(${c},0.45))` }}
          >
            <path d="M100 55 C84 14 42 2 10 12 C28 22 40 32 46 45 C28 40 12 46 5 59 C24 59 39 64 47 70 C33 72 23 80 20 88 C48 85 82 77 100 55 Z" fill={`rgba(${a},0.62)`} stroke={`rgba(${c},0.85)`} strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M97 54 C77 40 52 26 24 17" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </>
  );
}

// Sayap peri pastel: 1 = kecil, 2 = besar, 3 = dua pasang (utama besar + pasangan bawah).
function CuteWings({ c, a, level }: { c: string; a: string; level: 1 | 2 | 3 }) {
  if (level === 3) {
    return (
      <>
        <CuteWingPair c={c} a={a} width={34} top="42%" />
        <CuteWingPair c={c} a={a} width={54} top="12%" />
      </>
    );
  }
  return <CuteWingPair c={c} a={a} width={level === 2 ? 46 : 36} top={level === 2 ? "14%" : "22%"} />;
}

// Renda kembang putih-pastel yang berputar pelan di sekeliling foto.
function CuteLace({ c, a, rich }: { c: string; a: string; rich: boolean }) {
  const n = 28;
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const x0 = Math.cos(a0) * 86;
    const y0 = Math.sin(a0) * 86;
    const x1 = Math.cos(a1) * 86;
    const y1 = Math.sin(a1) * 86;
    const am = (a0 + a1) / 2;
    const mx = Math.cos(am) * 97;
    const my = Math.sin(am) * 97;
    d += `${i === 0 ? `M${x0.toFixed(1)} ${y0.toFixed(1)} ` : ""}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
  }
  d += "Z";
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className="rf-a-spin pointer-events-none absolute overflow-visible"
      style={{
        left: "-16%",
        top: "-16%",
        width: "132%",
        height: "132%",
        animationDuration: "70s",
        filter: `drop-shadow(0 0 4px rgba(${c},0.45))`,
      }}
    >
      <path d={d} fill={`rgba(${a},0.22)`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" strokeLinejoin="round" />
      <circle r="84" fill="none" stroke={`rgba(${c},0.55)`} strokeWidth="0.8" strokeDasharray="2 4" />
      {rich && (
        <>
          <circle r="78" fill="none" stroke={`rgba(${c},0.4)`} strokeWidth="0.6" />
          {Array.from({ length: n / 2 }, (_, i) => {
            const ang = (i / (n / 2)) * Math.PI * 2;
            return (
              <circle key={i} cx={Math.cos(ang) * 91} cy={Math.sin(ang) * 91} r="1.7" fill="#ffffff" opacity="0.95" />
            );
          })}
        </>
      )}
    </svg>
  );
}

// Lingkaran bintang dan hati pastel yang berputar di sekeliling foto.
function CuteSigil({ c, a, level }: { c: string; a: string; level: 1 | 2 }) {
  const count = level === 2 ? 14 : 10;
  const star = "M12 0 C13.2 8.2 15.8 10.8 24 12 C15.8 13.2 13.2 15.8 12 24 C10.8 15.8 8.2 13.2 0 12 C8.2 10.8 10.8 8.2 12 0 Z";
  const heart = "M12 21.2 C10.8 20 2.5 14.6 2.5 8.6 C2.5 5.5 4.9 3.2 7.8 3.2 C9.6 3.2 11.2 4.2 12 5.6 C12.8 4.2 14.4 3.2 16.2 3.2 C19.1 3.2 21.5 5.5 21.5 8.6 C21.5 14.6 13.2 20 12 21.2 Z";
  const pentagram =
    Array.from({ length: 5 }, (_, i) => {
      const ang = ((-90 + i * 144) * Math.PI) / 180;
      return `${i === 0 ? "M" : "L"}${(Math.cos(ang) * 70).toFixed(1)} ${(Math.sin(ang) * 70).toFixed(1)} `;
    }).join("") + "Z";

  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className="rf-a-spin pointer-events-none absolute overflow-visible"
      style={{
        left: "-24%",
        top: "-24%",
        width: "148%",
        height: "148%",
        animationDuration: "80s",
        opacity: 0.92,
        filter: `drop-shadow(0 0 4px rgba(${c},0.5))`,
      }}
    >
      <circle r="96" fill="none" stroke={`rgba(${c},0.6)`} strokeWidth="0.9" />
      <circle r="82" fill="none" stroke={`rgba(${a},0.65)`} strokeWidth="0.8" strokeDasharray="3 5" />
      {level === 2 && <path d={pentagram} fill="none" stroke={`rgba(${a},0.5)`} strokeWidth="0.7" strokeLinejoin="round" />}
      {Array.from({ length: count }, (_, i) => {
        const ang = (i / count) * Math.PI * 2;
        const x = Math.cos(ang) * 96;
        const y = Math.sin(ang) * 96;
        const deg = (ang * 180) / Math.PI + 90;
        const sc = i % 2 === 0 ? 0.34 : 0.28;
        return (
          <g
            key={i}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${sc.toFixed(2)}) translate(-12 -12)`}
          >
            <path d={i % 2 === 0 ? heart : star} fill={`rgb(${i % 3 === 0 ? a : c})`} stroke="#ffffff" strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
}

// Pita panjang pastel yang menjuntai dan bergoyang di sisi bingkai.
function CuteRibbons({ c, a, level }: { c: string; a: string; level: 1 | 2 }) {
  const strands: { left: number; top: number; w: number; h: number; color: string; flip: boolean }[] = [
    { left: -10, top: 34, w: 22, h: 66, color: c, flip: false },
    { left: 88, top: 34, w: 22, h: 66, color: c, flip: true },
    ...(level === 2
      ? [
          { left: 2, top: 58, w: 18, h: 55, color: a, flip: false },
          { left: 80, top: 58, w: 18, h: 55, color: a, flip: true },
        ]
      : []),
  ];
  return (
    <>
      {strands.map((s, i) => (
        <span
          key={i}
          className="pointer-events-none absolute"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.w}%`,
            height: `${s.h}%`,
            transform: s.flip ? "scaleX(-1)" : undefined,
          }}
        >
          <svg
            viewBox="0 0 40 120"
            className="rf-c-sway h-full w-full overflow-visible"
            style={{
              transformOrigin: "50% 0%",
              animationDelay: `${(-i * 1.1).toFixed(1)}s`,
              animationDuration: `${(4.2 + i * 0.4).toFixed(1)}s`,
              filter: `drop-shadow(0 1px 3px rgba(${s.color},0.4))`,
            }}
          >
            <path d="M19 0 C8 20 30 34 18 54 C8 72 28 88 16 112 C14 116 18 119 22 116 C30 100 18 86 28 68 C36 50 16 34 26 14 C27 8 24 2 19 0 Z" fill={`rgb(${s.color})`} fillOpacity="0.7" stroke="rgba(255,255,255,0.9)" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M21 3 C13 22 32 36 22 56 C13 74 30 88 19 108" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </>
  );
}

// Pelangi pastel yang melengkung di belakang puncak bingkai.
function CuteRainbow() {
  return (
    <svg
      viewBox="0 0 140 76"
      aria-hidden
      className="pointer-events-none absolute overflow-visible"
      style={{ left: "4%", top: "-32%", width: "92%", height: "auto", opacity: 0.78, filter: "drop-shadow(0 0 6px rgba(255,170,210,0.5))" }}
    >
      {CUTE_RAINBOW.map((col, i) => {
        const r = 60 - i * 5.5;
        return (
          <path
            key={col}
            d={`M${(70 - r).toFixed(1)} 72 A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(70 + r).toFixed(1)} 72`}
            fill="none"
            stroke={`rgb(${col})`}
            strokeWidth="5.4"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

// Kalung mutiara di lengkung bawah bingkai.
function CutePearls({ c, a }: { c: string; a: string }) {
  const pearls = Array.from({ length: 15 }, (_, i) => {
    const ang = ((22 + (i / 14) * 136) * Math.PI) / 180;
    const rad = 82 + Math.sin((i / 14) * Math.PI) * 4;
    return { x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, r: i % 2 ? 2.8 : 3.6, ring: i % 3 === 0 };
  });
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className="pointer-events-none absolute overflow-visible"
      style={{ left: "-14%", top: "-14%", width: "128%", height: "128%", filter: `drop-shadow(0 1px 2px rgba(${c},0.35))` }}
    >
      {pearls.map((p, i) => (
        <g key={i}>
          {p.ring && (
            <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={(p.r + 1.3).toFixed(1)} fill="none" stroke={`rgba(${a},0.7)`} strokeWidth="0.7" />
          )}
          <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={p.r} fill="#ffffff" stroke={`rgba(${c},0.8)`} strokeWidth="0.9" />
          <circle cx={(p.x - p.r * 0.3).toFixed(1)} cy={(p.y - p.r * 0.3).toFixed(1)} r={(p.r * 0.35).toFixed(1)} fill="#ffffff" />
        </g>
      ))}
    </svg>
  );
}

// Bunga sakura kecil.
function CuteFlower({ c, a }: { c: string; a: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className="h-full w-full overflow-visible">
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} cx="20" cy="9" rx="6.2" ry="8.6" transform={`rotate(${i * 72} 20 20)`} fill={`rgb(${a})`} stroke="#ffffff" strokeWidth="1.4" />
      ))}
      <circle cx="20" cy="20" r="4.2" fill={`rgb(${c})`} stroke="#ffffff" strokeWidth="1.2" />
      <circle cx="18.6" cy="18.6" r="1.2" fill="#ffffff" opacity="0.8" />
    </svg>
  );
}

// Bunga sakura kecil di sisi bingkai.
function CuteFlowers({ c, a }: { c: string; a: string }) {
  const spots = [
    { left: 4, top: 78, size: 15, rot: -12 },
    { left: 81, top: 78, size: 15, rot: 12 },
    { left: 41, top: -10, size: 11, rot: 6 },
  ];
  return (
    <>
      {spots.map((s, i) => (
        <span
          key={i}
          className="rf-c-sway pointer-events-none absolute"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.size}%`,
            height: `${s.size}%`,
            transform: `rotate(${s.rot}deg)`,
            animationDelay: `${(-i * 0.8).toFixed(1)}s`,
            animationDuration: `${(4 + i * 0.5).toFixed(1)}s`,
          }}
        >
          <CuteFlower c={c} a={a} />
        </span>
      ))}
    </>
  );
}

// Bintang / hati kecil yang digantung dengan tali dan bergoyang di bawah bingkai.
function CuteCharm({
  c,
  a,
  kind,
  left,
  bottom,
  delay,
}: {
  c: string;
  a: string;
  kind: "star" | "heart";
  left: number;
  bottom: number;
  delay: number;
}) {
  return (
    <span
      className="pointer-events-none absolute"
      style={{ left: `${left}%`, bottom: `${bottom}%`, width: "15%", height: "26%", marginLeft: "-7.5%" }}
    >
      <svg
        viewBox="0 0 30 60"
        className="rf-c-sway h-full w-full overflow-visible"
        style={{
          transformOrigin: "50% 0%",
          animationDelay: `${delay.toFixed(1)}s`,
          animationDuration: "4.8s",
          filter: `drop-shadow(0 1px 3px rgba(${c},0.45))`,
        }}
      >
        <path d="M15 1 C15 12 11 18 15 26" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="15" cy="4" r="2" fill="#ffffff" stroke={`rgb(${c})`} strokeWidth="0.8" />
        {kind === "star" ? (
          <path d="M15 24 C16 32 18.5 34 27 35 C18.5 36 16 38 15 46 C14 38 11.5 36 3 35 C11.5 34 14 32 15 24 Z" fill={`rgb(${a})`} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
        ) : (
          <path d="M15 45 C13.8 43.4 7 39.4 7 34.8 C7 32.2 9 30.4 11.2 30.4 C12.8 30.4 14.2 31.3 15 32.6 C15.8 31.3 17.2 30.4 18.8 30.4 C21 30.4 23 32.2 23 34.8 C23 39.4 16.2 43.4 15 45 Z" fill={`rgb(${a})`} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
        )}
        <circle cx="15" cy="50" r="2.4" fill={`rgb(${c})`} stroke="#ffffff" strokeWidth="0.8" />
      </svg>
    </span>
  );
}

function CuteCharms({ c, a, level }: { c: string; a: string; level: 1 | 2 }) {
  const spots: { left: number; bottom: number; kind: "star" | "heart" }[] =
    level === 2
      ? [
          { left: 16, bottom: -16, kind: "star" },
          { left: 84, bottom: -16, kind: "heart" },
          { left: 34, bottom: -7, kind: "heart" },
          { left: 66, bottom: -7, kind: "star" },
        ]
      : [
          { left: 18, bottom: -16, kind: "star" },
          { left: 82, bottom: -16, kind: "heart" },
        ];
  return (
    <>
      {spots.map((s, i) => (
        <CuteCharm key={i} c={c} a={a} kind={s.kind} left={s.left} bottom={s.bottom} delay={-i * 1.1} />
      ))}
    </>
  );
}

// Sinar matahari pastel yang berputar pelan di belakang bingkai.
function CuteRays({ c, a }: { c: string; a: string }) {
  return (
    <>
      <span
        className="rf-a-spin absolute rounded-full"
        style={{
          inset: "-34%",
          background: `repeating-conic-gradient(from 0deg, rgba(${c},0.5) 0deg 4deg, transparent 4deg 15deg)`,
          WebkitMaskImage: "radial-gradient(circle closest-side, transparent 44%, #000 54%, transparent 96%)",
          maskImage: "radial-gradient(circle closest-side, transparent 44%, #000 54%, transparent 96%)",
          animationDuration: "46s",
        }}
      />
      <span
        className="rf-a-spin rf-a-rev absolute rounded-full"
        style={{
          inset: "-26%",
          background: `repeating-conic-gradient(from 7deg, rgba(${a},0.55) 0deg 2deg, transparent 2deg 11deg)`,
          WebkitMaskImage: "radial-gradient(circle closest-side, transparent 48%, #000 58%, transparent 94%)",
          maskImage: "radial-gradient(circle closest-side, transparent 48%, #000 58%, transparent 94%)",
          animationDuration: "62s",
        }}
      />
    </>
  );
}

function CuteFrame({
  tierIndex,
  className,
  compact,
  innerBackground,
  overlay,
  stars,
  still,
  children,
}: {
  tierIndex: number;
  className: string;
  compact: boolean;
  innerBackground: string;
  overlay?: ReactNode;
  stars: number;
  still: boolean;
  children: ReactNode;
}) {
  const look = CUTE_LOOKS[tierIndex] ?? CUTE_LOOKS[CUTE_LOOKS.length - 1];
  const [c1, c2, c3] = look.colors;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#ffd9ea,#ffb0d2)"
      : `conic-gradient(from 0deg, #fffdfd, rgb(${c1}), rgb(${c2}), rgb(${c3}), #fffdfd)`;
  const twinkleCount = compact ? Math.min(look.twinkles, 6) : look.twinkles;
  const heartCount = compact ? Math.min(look.hearts, 5) : look.hearts;
  const bubbleCount = compact
    ? Math.min(2, Math.floor(look.hearts / 3) + (tierIndex >= 6 ? 1 : 0))
    : Math.min(4, Math.floor(look.hearts / 2) + (tierIndex >= 4 ? 1 : 0));
  // Partikel imut yang mengorbit dan melintasi foto: makin tinggi rank makin banyak.
  const orbCount = compact ? Math.min(look.orbs, 8) : look.orbs;
  const stage = look.stage;
  const rich = tierIndex >= 11;
  const auraPower = stage === 0 ? 0 : Math.min(1.35, [0, 0.42, 0.62, 0.84, 1.08][stage] * (0.8 + look.strength * 0.32));
  const puffCount =
    stage === 0
      ? 0
      : Math.min(
          compact ? [0, 2, 3, 4, 5][stage] + (stage === 4 ? 1 : 0) : [0, 2, 3, 4, 5][stage] + (stage === 4 ? 1 + Math.floor((tierIndex - 8) / 2) : 0),
          compact ? 6 : 8
        );
  // Aura terus membesar seiring rank, termasuk di dalam tahap yang sama.
  const puffScale = [0, 0.68, 0.86, 1.04, 1.26][stage] * (0.9 + tierIndex * 0.04);
  const mistCount = compact ? [0, 0, 1, 2, 4][stage] : Math.min(4, [0, 0, 1, 2, 3][stage] + (tierIndex >= 11 ? 1 : 0));
  const mistPower = [0, 0, 0.55, 0.78, 1][stage];
  const petalCount = compact ? Math.min(look.petals, 4) : look.petals;
  // Di dock (compact) semua ornamen tetap tampil, hanya ukuran dan jumlahnya dikecilkan sedikit.
  const dim = compact ? 0.66 : 1;
  // Kepulan awan pastel yang bergeser pelan: posisi dan ukurannya sengaja tidak simetris.
  const puffs = [
    { left: -26, top: 40, w: 58, h: 52, rot: -14, dur: 13, delay: 0, color: c1, alpha: 0.8 },
    { left: 68, top: 34, w: 56, h: 52, rot: 16, dur: 15, delay: -3, color: c2, alpha: 0.72 },
    { left: -20, top: -22, w: 56, h: 48, rot: 12, dur: 16, delay: -6, color: c3, alpha: 0.66 },
    { left: 66, top: -18, w: 58, h: 50, rot: -10, dur: 14, delay: -9, color: c1, alpha: 0.72 },
    { left: 24, top: -34, w: 52, h: 44, rot: 8, dur: 12, delay: -5, color: c2, alpha: 0.62 },
    { left: -14, top: -30, w: 50, h: 44, rot: -6, dur: 17, delay: -7, color: c3, alpha: 0.55 },
    { left: 64, top: 26, w: 52, h: 48, rot: 14, dur: 13.5, delay: -4, color: c2, alpha: 0.55 },
    { left: -30, top: 8, w: 62, h: 56, rot: -8, dur: 18, delay: -11, color: c1, alpha: 0.5 },
  ];
  // Kabut aura pastel yang bergulir naik seperti asap (teknik yang sama dengan sisi gelap).
  const mist = useMemo(() => {
    const defs = [
      { color: c1, shape: "column" as const, fx: 0.03, fy: 0.008, seed: tierIndex * 7 + 3, seconds: 13, alpha: 0.85 },
      { color: c3, shape: "wide" as const, fx: 0.024, fy: 0.009, seed: tierIndex * 7 + 5, seconds: 16, alpha: 0.62 },
      { color: c1, shape: "tight" as const, fx: 0.04, fy: 0.007, seed: tierIndex * 7 + 9, seconds: 10, alpha: 0.55 },
      { color: c2, shape: "wide" as const, fx: 0.02, fy: 0.009, seed: tierIndex * 7 + 13, seconds: 18, alpha: 0.5 },
    ];
    return defs.map((d) => ({
      ...d,
      image: noiseImage(d.color, d.fx, d.fy, d.seed),
    }));
  }, [c1, c2, c3, tierIndex]);

  const rootStyle = {
    "--rf-c": c1,
    "--rf-a": c2,
    "--rf-h": c3,
    "--rf-c-lift": compact ? "40px" : "64px",
  } as CSSProperties;

  return (
    <div
      className={"relative " + className + (still ? " rf-still" : "")}
      style={rootStyle}
      data-rank-tier={tierIndex}
      data-rank-side="cute"
    >
      <style>{RANK_FRAME_CSS}</style>

      <div
        aria-hidden
        className={"rf-c-deco pointer-events-none absolute inset-0 " + (look.prism ? "rf-a-hue" : "")}
      >
        {look.lace && <CuteLace c={c1} a={c2} rich={rich} />}
        {(look.sigil === 1 || look.sigil === 2) && <CuteSigil c={c1} a={c2} level={look.sigil} />}
        {look.rays && <CuteRays c={c1} a={c2} />}

        {puffs.slice(0, puffCount).map((p, i) => {
          const w = p.w * puffScale;
          const h = p.h * puffScale;
          return (
            <span
              key={"p" + i}
              className="rf-c-puff absolute"
              style={
                {
                  left: `${p.left + (p.w - w) / 2}%`,
                  top: `${p.top + (p.h - h) / 2}%`,
                  width: `${w}%`,
                  height: `${h}%`,
                  borderRadius: "48% 52% 55% 45% / 50% 46% 54% 50%",
                  background: `radial-gradient(closest-side, rgba(${p.color},${(p.alpha * auraPower).toFixed(2)}) 0%, rgba(${p.color},${(p.alpha * 0.5 * auraPower).toFixed(2)}) 48%, transparent 100%)`,
                  filter: `blur(${compact ? 3 : 7}px) saturate(1.35)`,
                  animationDuration: `${p.dur}s`,
                  animationDelay: `${p.delay}s`,
                  "--rot": `${p.rot}deg`,
                  "--dx": `${i % 2 ? 9 : -8}%`,
                  "--dy": `${i % 3 ? -9 : 7}%`,
                } as CSSProperties
              }
            />
          );
        })}

        {mistCount > 0 &&
          mist.slice(0, mistCount).map((layer, i) => {
            const shape = SHAPES[layer.shape];
            // Di dock aura naik lebih tinggi supaya aliran naiknya tetap terlihat di bulatan kecil.
            const lift = compact ? 1.12 : 0.95 + look.strength * 0.35 + (tierIndex >= 8 ? (tierIndex - 8) * 0.06 : 0);
            const side = compact ? shape.side : shape.side * (0.95 + tierIndex * 0.025);
            return (
              <span
                key={layer.seed}
                className="absolute"
                style={{
                  left: `${-side * 100}%`,
                  right: `${-side * 100}%`,
                  top: `${-shape.top * lift * 100}%`,
                  bottom: `${shape.bottom * (compact ? 80 : 76)}%`,
                  WebkitMaskImage: DOME_MASK,
                  maskImage: DOME_MASK,
                  WebkitMaskComposite: "source-in",
                  maskComposite: "intersect",
                  opacity: Math.min(1, layer.alpha * mistPower * (compact ? 1.2 : 1)),
                }}
              >
                <span
                  className="rf-d-waft absolute inset-0"
                  style={{
                    animationDuration: `${(5 + i * 1.7).toFixed(1)}s`,
                    animationDelay: `${(-i * 1.3).toFixed(1)}s`,
                  }}
                >
                  <span
                    className="rf-d-rise absolute left-0 right-0 top-0"
                    style={{
                      height: "200%",
                      backgroundImage: layer.image,
                      backgroundSize: "100% 50%",
                      backgroundRepeat: "repeat-y",
                      animationDuration: `${layer.seconds}s`,
                    }}
                  />
                </span>
              </span>
            );
          })}

        {look.pearls && <CutePearls c={c1} a={c2} />}
        {(look.charms === 1 || look.charms === 2) && <CuteCharms c={c1} a={c2} level={look.charms} />}
        {look.rainbow && <CuteRainbow />}
        {(look.ribbons === 1 || look.ribbons === 2) && <CuteRibbons c={c1} a={c2} level={look.ribbons} />}
        {look.flowers && <CuteFlowers c={c1} a={c2} />}
        {look.ears && <CuteEars c={c1} a={c2} />}

        {Array.from({ length: twinkleCount }, (_, i) => {
          const [x, y, size] = CUTE_TWINKLE_SPOTS[i % CUTE_TWINKLE_SPOTS.length];
          return (
            <span
              key={"tw" + i}
              className="rf-c-twinkle"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: size * (compact ? 0.82 : 1),
                height: size * (compact ? 0.82 : 1),
                animationDelay: `${(i * 0.6).toFixed(1)}s`,
              }}
            >
              <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
                <path
                  d="M12 0 C13.2 8.2 15.8 10.8 24 12 C15.8 13.2 13.2 15.8 12 24 C10.8 15.8 8.2 13.2 0 12 C8.2 10.8 10.8 8.2 12 0 Z"
                  fill={`rgb(${i % 2 ? c3 : c2})`}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              </svg>
            </span>
          );
        })}

        {look.wings !== 0 && <CuteWings c={c1} a={c2} level={look.wings} />}

        {Array.from({ length: heartCount }, (_, i) => {
          const [x, y, size] = CUTE_HEART_SPOTS[i % CUTE_HEART_SPOTS.length];
          return (
            <span
              key={"h" + i}
              className="rf-c-heart"
              style={{
                left: `${x}%`,
                bottom: `${y}%`,
                width: size * dim,
                height: size * dim,
                color: `rgb(${i % 2 ? c3 : c1})`,
                animationDelay: `${(i * 0.62).toFixed(1)}s`,
                animationDuration: `${(3.6 + (i % 3) * 0.5).toFixed(1)}s`,
              }}
            >
              <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
                <path
                  d="M12 21.2 C10.8 20 2.5 14.6 2.5 8.6 C2.5 5.5 4.9 3.2 7.8 3.2 C9.6 3.2 11.2 4.2 12 5.6 C12.8 4.2 14.4 3.2 16.2 3.2 C19.1 3.2 21.5 5.5 21.5 8.6 C21.5 14.6 13.2 20 12 21.2 Z"
                  fill="currentColor"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <ellipse cx="8" cy="8" rx="1.7" ry="1.2" fill="#ffffff" opacity="0.75" />
              </svg>
            </span>
          );
        })}

        {Array.from({ length: bubbleCount }, (_, i) => {
          const [x, y] = CUTE_BUBBLE_SPOTS[i % CUTE_BUBBLE_SPOTS.length];
          const size = (7 + (i % 3) * 3) * dim;
          return (
            <span
              key={"b" + i}
              className="rf-c-bubble"
              style={{
                left: `${x}%`,
                bottom: `${y}%`,
                width: size,
                height: size,
                animationDelay: `${(i * 0.9).toFixed(1)}s`,
                animationDuration: `${(5 + (i % 2) * 1.2).toFixed(1)}s`,
              }}
            />
          );
        })}

        {Array.from({ length: petalCount }, (_, i) => {
          const [x, y] = CUTE_PETAL_SPOTS[i % CUTE_PETAL_SPOTS.length];
          return (
            <span
              key={"pe" + i}
              className="rf-c-petal"
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: (10 + (i % 3) * 2) * (compact ? 0.8 : 1),
                  height: (13 + (i % 3) * 2) * (compact ? 0.8 : 1),
                  color: `rgb(${i % 2 ? c2 : c1})`,
                  animationDelay: `${(i * 0.85).toFixed(1)}s`,
                  animationDuration: `${(5.5 + (i % 3) * 1.1).toFixed(1)}s`,
                  "--dx": `${i % 2 ? (compact ? 10 : 20) : compact ? -8 : -16}px`,
                  "--dy": `${compact ? 30 + (i % 3) * 8 : 64 + (i % 3) * 14}px`,
                  "--spin": `${i % 2 ? 260 : -220}deg`,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 20 24" className="h-full w-full overflow-visible">
                <path d="M10 1 C16 6 18 13 12.5 22 C11.5 23 8.5 23 7.5 22 C2 13 4 6 10 1 Z" fill="currentColor" stroke="#ffffff" strokeWidth="1.2" />
              </svg>
            </span>
          );
        })}
      </div>

      {look.tiara ? <CuteTiara c={c1} a={c2} /> : look.bow && <CuteBow c={c1} a={c2} />}
      {look.sideBows && (
        <>
          <span className="pointer-events-none absolute z-10" style={{ left: "4%", top: "66%", width: "26%", transform: "rotate(-24deg)" }}>
            <CuteBow c={c1} a={c2} width="100%" top="0%" />
          </span>
          <span className="pointer-events-none absolute z-10" style={{ right: "4%", top: "66%", width: "26%", transform: "rotate(24deg)" }}>
            <CuteBow c={c1} a={c2} width="100%" top="0%" />
          </span>
        </>
      )}

      <span
        aria-hidden
        className="rf-ring rf-a-spin pointer-events-none absolute inset-0 rounded-full"
        style={{ background: ring, animationDuration: `${Math.max(4, 9 - tierIndex * 0.35)}s` }}
      />

      {orbCount > 0 && (
        <SpiritOrbs
          kind="cute"
          tierIndex={tierIndex}
          count={orbCount}
          color={c1}
          accent={c2}
          hot={c3}
          compact={compact}
          prism={look.prism}
        />
      )}

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: innerBackground }}>
        {children}
      </div>

      <BeyondStars count={stars} compact={compact} />
      {overlay}
    </div>
  );
}

const RISE_POSITIONS = [14, 30, 46, 62, 78, 90, 54];

export default function RankFrame({
  level,
  className = "",
  compact = false,
  variant,
  side,
  tier: forcedTier,
  still = false,
  innerBackground = "var(--fude-surface-nav, #151719)",
  overlay,
  children,
}: RankFrameProps) {
  const preview = useSyncExternalStore(subscribePreview, getPreview, getServerPreview);

  useEffect(() => {
    if (IS_DEV) registerPreviewHelper();
  }, []);

  const effectiveLevel = IS_DEV && preview !== null ? preview : level;
  const tierChoice = useRankTierChoice();
  const actualTier = getRankTier(effectiveLevel);
  const tierIndex =
    forcedTier !== undefined
      ? Math.min(Math.max(Math.floor(forcedTier), 0), TIERS.length - 1)
      : resolveTier(effectiveLevel, tierChoice);
  const tier = TIERS[tierIndex];
  // Bintang hanya tampil bila aura yang dipasang adalah rank tertinggi miliknya.
  const stars = forcedTier === undefined && tierIndex === actualTier ? getBeyondStars(effectiveLevel) : 0;

  const styleOverride = useSyncExternalStore(subscribePreview, getStyleOverride, getServerStyle);
  const storedVariant = useRankVariant();
  const activeVariant: RankFrameVariant =
    IS_DEV && styleOverride ? styleOverride : variant ?? storedVariant;
  const storedSide = useRankSide();
  const activeSide = side ?? storedSide;
  if (activeSide === "dark") {
    return (
      <DarkFrame
        tierIndex={tierIndex}
        className={className}
        compact={compact}
        innerBackground={innerBackground}
        overlay={overlay}
        stars={stars}
        still={still}
      >
        {children}
      </DarkFrame>
    );
  }

  if (activeSide === "cute") {
    return (
      <CuteFrame
        tierIndex={tierIndex}
        className={className}
        compact={compact}
        innerBackground={innerBackground}
        overlay={overlay}
        stars={stars}
        still={still}
      >
        {children}
      </CuteFrame>
    );
  }

  const aura = AURAS[tierIndex] ?? null;
  const isAura = activeVariant === "aura" && aura !== null;

  const baseThickness = compact ? tier.thickness[0] : tier.thickness[1];
  // Di varian aura, cincin dibuat lebih tipis agar auranya yang menonjol.
  const thickness = isAura ? Math.max(1.5, baseThickness * 0.6) : baseThickness;

  const glowBlur = (compact ? 9 : 22) * tier.glow;
  const glowSpread = (compact ? 1 : 3) * tier.glow;

  // Sinar menyebar: elemen lebih besar dari bingkai, hanya cincin pinggirnya yang terlihat.
  const rayInset = compact ? 0.3 : tierIndex >= 7 ? 0.55 : 0.42;
  const rayEdge = (0.5 / (0.5 + rayInset)) * 100;
  const rayMask = `radial-gradient(circle closest-side, transparent ${rayEdge - 3}%, #000 ${rayEdge + 3}%, transparent 100%)`;

  const orbitPad = compact ? 3 : 9;
  const orbitStep = compact ? 3 : 8;
  const dotSize = compact ? 4 : 8;

  const outerGap = compact ? 3 : 6;
  const outerWidth = compact ? 1.5 : 2.5;
  const outerMask = `radial-gradient(farthest-side, transparent calc(100% - ${outerWidth + 0.5}px), #000 calc(100% - ${outerWidth}px))`;

  const rootStyle = {
    "--rf-c": tier.color,
    "--rf-spark": compact ? "6px" : "11px",
    "--rf-burst": compact ? 1.7 : 2.1,
  } as CSSProperties;

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} style={rootStyle} data-rank-tier={tierIndex}>
      <style>{RANK_FRAME_CSS}</style>

      <LightExtras tierIndex={tierIndex} crown={tier.crown !== null} compact={compact} />

      {/* Dekorasi di belakang avatar (ikut berganti warna di Tenkaichi) */}
      <div
        aria-hidden
        className={"rf-fx pointer-events-none absolute inset-0 " + (tier.prism ? "rf-a-hue" : "")}      >
        {isAura && aura && <AuraLayers aura={aura} compact={compact} tierIndex={tierIndex} />}

        {tier.rays > 0 && (
          <span
            className="rf-a-spin absolute rounded-full"
            style={{
              inset: `${-rayInset * 100}%`,
              background: `repeating-conic-gradient(from 0deg, rgba(${tier.color},${tier.rays}) 0deg 3deg, transparent 3deg 12deg)`,
              WebkitMaskImage: rayMask,
              maskImage: rayMask,
              animationDuration: "36s",
            }}
          />
        )}

        {tier.raysDouble && (
          <span
            className="rf-a-spin rf-a-rev absolute rounded-full"
            style={{
              inset: `${-rayInset * 100}%`,
              background: "repeating-conic-gradient(from 6deg, rgba(255,255,255,0.6) 0deg 1.5deg, transparent 1.5deg 9deg)",
              WebkitMaskImage: rayMask,
              maskImage: rayMask,
              animationDuration: "52s",
            }}
          />
        )}

        {tier.circles && (
          <>
            <span
              className="rf-a-spin absolute rounded-full"
              style={{
                inset: compact ? "-15%" : "-24%",
                border: `${compact ? 1 : 1.5}px dashed rgba(${tier.color},0.7)`,
                animationDuration: "48s",
              }}
            />
            <span
              className="rf-a-spin rf-a-rev absolute rounded-full"
              style={{
                inset: compact ? "-8%" : "-13%",
                border: `${compact ? 1 : 1.5}px dotted rgba(255,255,255,0.7)`,
                animationDuration: "30s",
              }}
            />
          </>
        )}

        {!isAura && tier.glow > 0 && (
          <span
            className={"absolute inset-0 rounded-full " + (tier.pulse ? "rf-pulse" : "")}
            style={{
              boxShadow: `0 0 ${glowBlur}px ${glowSpread}px rgba(${tier.color},0.6), 0 0 ${glowBlur * 2.2}px ${glowSpread * 0.4}px rgba(${tier.color},0.28)`,
              opacity: tier.pulse ? undefined : 0.85,
            }}
          />
        )}

        {Array.from({ length: tier.ripples }, (_, index) => (
          <span key={index} className="rf-ripple" style={{ animationDelay: `${index * 1.6}s` }} />
        ))}

        {!isAura && tier.outerRing && (
          <span
            className="rf-a-spin rf-a-rev absolute rounded-full"
            style={{
              inset: -outerGap,
              background: tier.ring,
              WebkitMaskImage: outerMask,
              maskImage: outerMask,
              animationDuration: `${(tier.spin ?? 6) * 2}s`,
            }}
          />
        )}

        {/* {!isAura && tier.orbits.map((orbit, orbitIndex) => (
          <span
            key={orbitIndex}
            className={"rf-a-spin absolute " + (orbit.reverse ? "rf-a-rev" : "")}
            style={{
              inset: -(orbitPad + orbitIndex * orbitStep),
              animationDuration: `${orbit.seconds}s`,
            }}
          >
            {Array.from({ length: orbit.count }, (_, dotIndex) => {
              const radians = (((360 / orbit.count) * dotIndex + orbitIndex * 40) * Math.PI) / 180;
              return (
                <i
                  key={dotIndex}
                  className="rf-dot"
                  style={{
                    left: `${50 + 50 * Math.cos(radians)}%`,
                    top: `${50 - 50 * Math.sin(radians)}%`,
                    width: dotSize,
                    height: dotSize,
                  }}
                />
              );
            })}
          </span>
        ))} */}


      </div>

      {/* Cincin utama */}
      <span
        aria-hidden
        className={"rf-ring pointer-events-none absolute inset-0 rounded-full " + (tier.spin ? "rf-a-spin" : "")}        style={{ background: tier.ring, animationDuration: `${tier.spin ?? 6}s` }}
      />

      {/* Kilau yang berjalan mengelilingi cincin */}
      {!isAura && tier.glint && (
        <span
          aria-hidden
          className="rf-a-spin pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg 305deg, rgba(255,255,255,0.95) 348deg, transparent 360deg)",
            animationDuration: `${tier.glint}s`,
          }}
        />
      )}

            {!isAura && tier.orbits.length > 0 && (
        <SpiritOrbs
          kind="light"
          tierIndex={tierIndex}
          count={Math.min(tier.orbits.reduce((sum, orbit) => sum + orbit.count, 0), compact ? 4 : 8)}
          color={tier.color}
          accent="255,255,255"
          hot="255,255,255"
          compact={compact}
        />
      )}

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: innerBackground }}
      >
        {children}
      </div>

      {tier.sparkles.map((angle, index) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <span
            key={angle}
            aria-hidden
            className="rf-spark"
            style={{
              left: `${50 + 50 * Math.cos(radians)}%`,
              top: `${50 - 50 * Math.sin(radians)}%`,
              animationDelay: `${index * 0.6}s`,
            }}
          />
        );
      })}

      {/* Bara/percikan naik, hanya di tampilan penuh (profil) */}
      {!compact && !isAura &&
        Array.from({ length: tier.rise }, (_, index) => (
          <span
            key={index}
            aria-hidden
            className="rf-rise"
            style={{
              left: `${RISE_POSITIONS[index % RISE_POSITIONS.length]}%`,
              top: "58%",
              animationDelay: `${index * 0.55}s`,
              animationDuration: `${3.2 + (index % 3) * 0.5}s`,
            }}
          />
        ))}

      {tier.crown && <Crown kind={tier.crown} />}

      <BeyondStars count={stars} compact={compact} />

      {/* Ledakan cahaya saat rank berubah (dan sekali saat pertama tampil) */}
      {tierIndex > 0 && <span key={tierIndex} aria-hidden className="rf-burst" />}

      {overlay}
    </div>
  );
}

/** Untuk bagian halaman lain yang ikut berganti sesuai rank (ikut pratinjau saat development). */
export function useRankStyle(level: number) {
  const preview = useSyncExternalStore(subscribePreview, getPreview, getServerPreview);
  const side = useRankSide();
  const tierChoice = useRankTierChoice();
  const tierIndex = resolveTier(IS_DEV && preview !== null ? preview : level, tierChoice);
  const color =
    side === "dark" ? DARK_LOOKS[tierIndex].color : side === "cute" ? CUTE_LOOKS[tierIndex].colors[0] : TIERS[tierIndex].color;
  return {
    tierIndex,
    side,
    color,
    name: RANKS[tierIndex]?.name ?? "",
    kanji: RANKS[tierIndex]?.kanji ?? "",
  };
}