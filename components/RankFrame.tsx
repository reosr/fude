"use client";

import {
  useEffect,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { RANKS, getRankForLevel } from "@/lib/gamification";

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

const TIERS: Tier[] = [
  // 0 Minarai: sederhana
  { ring: "linear-gradient(135deg,#8b9098,#555a62)", color: "150,155,165", glow: 0, pulse: false, prism: false, spin: null, glint: null, ripples: 0, rays: 0, outerRing: false, orbits: [], rise: 0, sparkles: [], crown: null, thickness: [1.5, 3] },
  // 1 Kenshi: baja perak, kilau lewat
  { ring: "linear-gradient(135deg,#eef4fc,#7f93ad 50%,#eef4fc)", color: "170,200,240", glow: 0.6, pulse: false, prism: false, spin: null, glint: 4, ripples: 0, rays: 0, outerRing: false, orbits: [], rise: 0, sparkles: [], crown: null, thickness: [2, 4] },
  // 2 Bushi: perunggu, kilau, satu bara mengorbit
  { ring: "linear-gradient(135deg,#f6cf9c,#a2622f 50%,#ecb277)", color: "240,160,90", glow: 0.8, pulse: false, prism: false, spin: null, glint: 3.4, ripples: 0, rays: 0, outerRing: false, orbits: [{ count: 1, seconds: 7 }], rise: 0, sparkles: [], crown: null, thickness: [2, 4] },
  // 3 Samurai: merah tua dan emas, aura berdenyut, gelombang
  { ring: "linear-gradient(135deg,#ff8a8a,#b3202a 50%,#f4c86a)", color: "255,80,90", glow: 1, pulse: true, prism: false, spin: null, glint: 3, ripples: 1, rays: 0, outerRing: false, orbits: [{ count: 2, seconds: 6 }], rise: 0, sparkles: [], crown: null, thickness: [2.5, 5] },
  // 4 Hatamoto: ungu dan emas, cincin berputar, orbit
  { ring: "conic-gradient(#7c5cff,#d9b3ff,#f4c86a,#7c5cff)", color: "170,130,255", glow: 1.2, pulse: true, prism: false, spin: 8, glint: 3, ripples: 1, rays: 0, outerRing: false, orbits: [{ count: 2, seconds: 5.5 }], rise: 0, sparkles: [60, 240], crown: null, thickness: [3, 5] },
  // 5 Daimyo: zamrud dan emas, sinar lembut, dua orbit, bara naik
  { ring: "conic-gradient(#10b981,#b9f5dc,#f4c86a,#10b981)", color: "70,230,170", glow: 1.3, pulse: true, prism: false, spin: 6, glint: 2.8, ripples: 1, rays: 0.28, outerRing: false, orbits: [{ count: 3, seconds: 5 }, { count: 2, seconds: 9, reverse: true }], rise: 3, sparkles: [45, 225], crown: null, thickness: [3, 6] },
  // 6 Shogun: emas logam, sinar penuh, cincin kedua, mahkota
  { ring: "conic-gradient(#fff3b0,#f4b73a,#a8710f,#ffe08a,#fff3b0)", color: "255,205,90", glow: 1.6, pulse: true, prism: false, spin: 4.5, glint: 2.4, ripples: 2, rays: 0.5, outerRing: true, orbits: [{ count: 3, seconds: 4.5 }, { count: 3, seconds: 8, reverse: true }], rise: 5, sparkles: [30, 150, 270], crown: "gold", thickness: [3.5, 6] },
  // 7 Tenkaichi: putih-emas kerajaan + ruby, sinar ganda, lingkaran sihir, mahkota berpermata
  { ring: "conic-gradient(#ffffff,#ffe28a,#f4b73a,#ff4d5a,#ffe28a,#ffffff)", color: "255,232,160", glow: 2.4, pulse: true, prism: false, spin: 3.5, glint: 1.8, ripples: 2, rays: 0.7, raysDouble: true, circles: true, outerRing: true, orbits: [{ count: 5, seconds: 4 }, { count: 4, seconds: 7, reverse: true }], rise: 9, sparkles: [20, 80, 140, 200, 260, 320], crown: "royal", thickness: [3.5, 7] },
];

/** Indeks tingkat tampilan (0 = paling sederhana) untuk sebuah level. */
export function getRankTier(level: number): number {
  const rank = getRankForLevel(level);
  const index = RANKS.findIndex((item) => item.name === rank.name);
  return Math.min(Math.max(index, 0), TIERS.length - 1);
}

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
];

// Posisi awal lidah energi: [x %, bawah %] terhadap bingkai. Sebagian keluar dari sisi, sebagian dari atas.
const WISP_POSITIONS: [number, number][] = [
  [8, 30], [92, 30], [16, 52], [84, 52], [30, 72],
  [70, 72], [50, 78], [4, 10], [96, 10], [40, 76],
];

function AuraLayers({ aura, compact }: { aura: Aura; compact: boolean }) {
  const [c1, c2, c3] = aura.colors;
  const size = (compact ? 0.22 : 0.26) * (0.7 + aura.strength * 0.3);
  const blur = (compact ? 5 : 12) * (0.8 + aura.strength * 0.2);
  const edge = (0.5 / (0.5 + size)) * 100;
  const mask = `radial-gradient(circle closest-side, transparent ${edge - 6}%, #000 ${edge + 4}%, transparent 100%)`;
  const opacity = Math.min(1, 0.55 + aura.strength * 0.4);

  const swirlA = `conic-gradient(from 0deg, rgba(${c1},0.95), rgba(${c1},0) 22%, rgba(${c2},0.9) 38%, rgba(${c2},0) 58%, rgba(${c3},0.9) 76%, rgba(${c1},0.95))`;
  const swirlB = `conic-gradient(from 120deg, rgba(${c3},0.85), rgba(${c3},0) 25%, rgba(${c1},0.9) 45%, rgba(${c1},0) 65%, rgba(${c2},0.85) 85%, rgba(${c3},0.85))`;

  const wispCount = compact ? Math.min(aura.wisps, 6) : aura.wisps;
  const wispWidth = compact ? "17%" : "14%";
  const wispHeight = compact ? "34%" : "42%";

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
@keyframes rf-ember-up {
  0% { transform: translate(-50%, 0) scale(0.5); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translate(calc(-50% + var(--rf-dx, 0px)), var(--rf-rise, -110px)) scale(0.8); opacity: 0; }
}
.rf-ember {
  position: absolute; border-radius: 9999px; pointer-events: none;
  width: 5px; height: 5px;
  background: radial-gradient(circle, #fff 0 24%, rgb(var(--rf-c)) 58%, transparent 80%);
  opacity: 0;
  animation: rf-ember-up 3.6s ease-out infinite;
}
@keyframes rf-flame {
  0%, 100% { transform: scale(1, 0.86) skewX(-4deg); opacity: 0.82; }
  30% { transform: scale(0.94, 1.1) skewX(5deg); opacity: 1; }
  60% { transform: scale(1.05, 0.95) skewX(-2deg); opacity: 0.92; }
}
.rf-flame {
  transform-box: fill-box; transform-origin: 50% 100%;
  animation: rf-flame 1.6s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, .rf-a-hue, .rf-pulse, .rf-spark, .rf-rise, .rf-crown, .rf-ripple, .rf-burst,
  .rf-breathe, .rf-flicker, .rf-wisp, .rf-void, .rf-ember, .rf-flame { animation: none !important; }
  .rf-ripple, .rf-burst, .rf-rise, .rf-wisp, .rf-void, .rf-ember { display: none; }
  .rf-spark { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
}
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
// SISI GELAP: api yang naik ke atas, bukan cahaya yang dihitamkan.
// Lidah api berlapis memancar dari tepi foto (paling tinggi di atas, pendek di
// samping, tidak ada di bawah tempat chip). Rank atas punya api hitam bertepi
// menyala (kuro-honoo), hitodama (api arwah) yang mengorbit, dan ornamen kepala
// khas kegelapan: tanduk kuwagata ala kabuto untuk Shogun, tanduk oni dan
// lingkaran retak untuk Tenkaichi. Urutan sama dengan RANKS.
// Warna rank tetap (tidak mengikuti tema).
// ---------------------------------------------------------------------------
type DarkLook = {
  /** Warna utama "r,g,b": api, korona, bara. */
  color: string;
  /** Warna kedua "r,g,b": inti api, kilau, hitodama. */
  accent: string;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
  /** Kekuatan pendar api di belakang (0 = tanpa). */
  glow: number;
  /** Jumlah lidah api di lapisan belakang (0 = tanpa api). */
  flames: number;
  /** Tinggi api tertinggi sebagai pecahan ukuran bingkai. */
  height: number;
  /** Lapisan api hitam bertepi menyala di depan. */
  blackFlames: boolean;
  /** Kekuatan garis korona di tepi foto (0 = tanpa). */
  corona: number;
  /** Detik per putaran kilau di cincin; null = tanpa. */
  glint: number | null;
  /** Jumlah hitodama (api arwah) yang mengorbit. */
  souls: number;
  /** Jumlah bara yang naik (hanya tampilan penuh). */
  embers: number;
  /** Pendar berkedip seperti api. */
  flicker: boolean;
  /** Gelombang cahaya yang melebar keluar. */
  pulse: boolean;
  /** Ornamen kepala. */
  crown: "kuwagata" | "oni" | null;
};

// Cincin obsidian: hitam pekat dengan dua busur cahaya yang berputar pelan.
const obsidian = (c: string, a: string) =>
  `conic-gradient(from 0deg, #07070a 0%, rgb(${c}) 13%, #07070a 32%, rgb(${a}) 56%, #07070a 76%, rgb(${c}) 91%, #07070a 100%)`;

const DARK_LOOKS: DarkLook[] = [
  // 0 Minarai: grafit polos
  { color: "120,112,140", accent: "170,160,200", thickness: [1.5, 3], glow: 0, flames: 0, height: 0, blackFlames: false, corona: 0, glint: null, souls: 0, embers: 0, flicker: false, pulse: false, crown: null },
  // 1 Kenshi (lv 3): api dingin pucat, seperti kitsunebi
  { color: "126,146,232", accent: "206,218,255", thickness: [2, 4], glow: 0.5, flames: 7, height: 0.26, blackFlames: false, corona: 0.35, glint: 6, souls: 0, embers: 0, flicker: false, pulse: false, crown: null },
  // 2 Bushi (lv 6): bara merah mulai menjilat
  { color: "205,45,60", accent: "255,150,90", thickness: [2.5, 4.5], glow: 0.62, flames: 9, height: 0.34, blackFlames: false, corona: 0.5, glint: 5, souls: 0, embers: 3, flicker: false, pulse: false, crown: null },
  // 3 Samurai (lv 10): api merah darah, mulai ada hitodama
  { color: "255,50,75", accent: "255,175,95", thickness: [3, 5], glow: 0.76, flames: 11, height: 0.42, blackFlames: false, corona: 0.65, glint: 4.2, souls: 2, embers: 5, flicker: true, pulse: false, crown: null },
  // 4 Hatamoto (lv 15): api ungu dan magenta
  { color: "170,70,235", accent: "255,100,185", thickness: [3, 5.5], glow: 0.88, flames: 13, height: 0.5, blackFlames: false, corona: 0.8, glint: 3.8, souls: 3, embers: 7, flicker: true, pulse: false, crown: null },
  // 5 Daimyo (lv 21): api neraka, api hitam mulai muncul di depan
  { color: "255,105,30", accent: "255,215,105", thickness: [3.5, 6], glow: 0.98, flames: 15, height: 0.6, blackFlames: true, corona: 0.95, glint: 3.4, souls: 4, embers: 9, flicker: true, pulse: false, crown: null },
  // 6 Shogun (lv 28): kobaran merah-emas, tanduk kuwagata ala kabuto
  { color: "255,62,50", accent: "255,195,70", thickness: [4, 7], glow: 1.1, flames: 17, height: 0.7, blackFlames: true, corona: 1.3, glint: 3, souls: 5, embers: 11, flicker: true, pulse: true, crown: "kuwagata" },
  // 7 Tenkaichi (lv 36): api void ungu-merah muda, tanduk oni dan lingkaran retak
  { color: "190,70,255", accent: "255,60,130", thickness: [4.5, 8], glow: 1.3, flames: 21, height: 0.85, blackFlames: true, corona: 1.7, glint: 2.6, souls: 6, embers: 13, flicker: true, pulse: true, crown: "oni" },
];

const EMBER_POSITIONS = [14, 30, 46, 62, 78, 90, 54, 22, 70, 38, 6, 84];

type Flame = { theta: number; len: number; w: number; delay: number; dur: number };

/**
 * Susunan lidah api melingkar. theta 0 = tepat di atas; api paling tinggi di atas,
 * makin pendek ke samping, dan tidak ada di bagian bawah (tempat chip).
 */
function flameSet(
  count: number,
  height: number,
  widthScale: number,
  lenScale: number,
  seed: number,
  spread = 125,
  shift = 0
): Flame[] {
  const spacing = ((spread * 2) / Math.max(count - 1, 1)) * (Math.PI / 180) * 44;
  return Array.from({ length: count }, (_, i) => {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const theta = -spread + spread * 2 * u + shift;
    const t = Math.min(1, Math.abs(theta) / 125);
    const jitter = 0.84 + (((i * 37 + seed * 11) % 10) / 10) * 0.32;
    return {
      theta,
      len: height * 100 * lenScale * (1 - 0.72 * Math.pow(t, 1.4)) * jitter,
      w: Math.min(30, Math.max(9, spacing * 1.9 * widthScale)),
      delay: (i * 0.37 + seed * 0.21) % 1.8,
      dur: 1.2 + ((i * 7 + seed) % 5) * 0.18,
    };
  });
}

// Satu lidah api: pangkal di y=0, ujung di y=-h, sedikit bergelombang di sisinya.
function flamePath(w: number, h: number) {
  const hw = w / 2;
  return `M ${-hw} 0 C ${-hw} ${-h * 0.3}, ${-hw * 0.84} ${-h * 0.5}, ${-hw * 0.3} ${-h * 0.68} C ${-hw * 0.1} ${-h * 0.8}, ${-hw * 0.24} ${-h * 0.92}, 0 ${-h} C ${hw * 0.2} ${-h * 0.82}, ${hw * 0.72} ${-h * 0.72}, ${hw * 0.76} ${-h * 0.46} C ${hw} ${-h * 0.3}, ${hw} ${-h * 0.14}, ${hw} 0 Z`;
}

function FlameRing({ flames, fill, filter }: { flames: Flame[]; fill: string; filter: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className="absolute inset-0"
      style={{ width: "100%", height: "100%", overflow: "visible", filter }}
    >
      {flames.map((f, i) => (
        <g key={i} transform={`rotate(${f.theta.toFixed(1)} 50 50)`}>
          <g transform={`translate(50 5) rotate(${(-f.theta * 0.38).toFixed(1)})`}>
            <path
              className="rf-flame"
              d={flamePath(f.w, f.len)}
              fill={fill}
              style={{ animationDelay: `-${f.delay}s`, animationDuration: `${f.dur}s` }}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

// Gradien api per rank: pangkal panas, tengah berwarna, ujung memudar.
function DarkDefs({ tier, c, a }: { tier: number; c: string; a: string }) {
  const grad = (id: string, stops: [number, string, number][]) => (
    <linearGradient id={`${id}-${tier}`} x1="0" y1="1" x2="0" y2="0">
      {stops.map(([o, rgb, op], i) => (
        <stop key={i} offset={`${o}%`} stopColor={`rgb(${rgb})`} stopOpacity={op} />
      ))}
    </linearGradient>
  );
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        {grad("rf-fb", [[0, a, 0.95], [38, c, 0.85], [100, c, 0]])}
        {grad("rf-fm", [[0, "255,244,222", 0.95], [30, a, 0.9], [100, a, 0]])}
        {grad("rf-ff", [[0, "6,6,9", 0.98], [62, "6,6,9", 0.9], [100, "6,6,9", 0]])}
        <linearGradient id={`rf-hito-${tier}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={`rgb(${c})`} stopOpacity="0.95" />
          <stop offset="55%" stopColor={`rgb(${a})`} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// Hitodama: api arwah berbentuk tetesan yang melayang, selalu tegak walau orbitnya berputar.
function Hitodama({ tier, width, glow }: { tier: number; width: number; glow: string }) {
  return (
    <svg
      viewBox="0 0 10 16"
      aria-hidden
      style={{ width, height: width * 1.6, display: "block", overflow: "visible", filter: glow }}
    >
      <path
        d="M5 0 C5.8 3.6 9 5.6 9 10.4 C9 13.6 7.2 15.6 5 15.6 C2.8 15.6 1 13.6 1 10.4 C1 7.6 3.4 6.4 3.9 3.4 C4.4 2 4.8 1 5 0 Z"
        fill={`url(#rf-hito-${tier})`}
      />
    </svg>
  );
}

// Ornamen kepala gelap: kuwagata (tanduk kabuto) dan tanduk oni.
function DarkCrown({ kind, c, a }: { kind: "kuwagata" | "oni"; c: string; a: string }) {
  const glow = `drop-shadow(0 0 3px rgba(${c},0.95)) drop-shadow(0 0 9px rgba(${c},0.5))`;
  const edge = `rgba(${c},0.95)`;
  const body = "url(#rf-horn-body)";
  const defs = (
    <defs>
      <linearGradient id="rf-horn-body" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#050507" />
        <stop offset="65%" stopColor="#17171f" />
        <stop offset="100%" stopColor="#3d3d4c" />
      </linearGradient>
    </defs>
  );

  if (kind === "kuwagata") {
    // Dua tanduk panjang melengkung seperti penjepit kumbang + bilah tengah (maedate)
    const horn = "M19 25 C11.5 24.2 5.5 18.5 3.8 9 C3.3 6 3.6 3.6 4.6 1 C6.2 7.5 11 12.8 17.6 15.6 Z";
    return (
      <svg
        viewBox="0 0 40 26"
        aria-hidden
        className="rf-crown pointer-events-none absolute left-1/2 z-10"
        style={{ width: "64%", top: "-37%", transform: "translate(-50%, 0)", filter: glow }}
      >
        {defs}
        <path d={horn} fill={body} stroke={edge} strokeWidth="0.5" strokeLinejoin="round" />
        <path d={horn} fill={body} stroke={edge} strokeWidth="0.5" strokeLinejoin="round" transform="translate(40 0) scale(-1 1)" />
        <path d="M20 0.8 L22.2 15 L20 25 L17.8 15 Z" fill={body} stroke={edge} strokeWidth="0.5" strokeLinejoin="round" />
        <circle cx="20" cy="17" r="1.6" fill={`rgb(${a})`} stroke="#fff" strokeWidth="0.3" />
      </svg>
    );
  }

  // Tanduk oni: dua tanduk ramping melengkung keluar, lingkaran retak di antaranya
  const horn = "M25 35 C15.5 33.5 9.5 27 8 18.5 C7 12.5 8 6.5 11.5 1.5 C12.2 8.5 15.2 13.5 19.2 18.5 C22 22 24.2 26 24.8 31 Z";
  return (
    <svg
      viewBox="0 0 60 36"
      aria-hidden
      className="rf-crown pointer-events-none absolute left-1/2 z-10"
      style={{ width: "82%", top: "-47%", transform: "translate(-50%, 0)", filter: glow }}
    >
      {defs}
      <path d={horn} fill={body} stroke={edge} strokeWidth="0.55" strokeLinejoin="round" />
      <path d="M10.2 17 Q14 18.5 17.2 17.8 M9.4 11 Q12.6 12.5 15 11.8" fill="none" stroke={edge} strokeWidth="0.45" strokeLinecap="round" />
      <g transform="translate(60 0) scale(-1 1)">
        <path d={horn} fill={body} stroke={edge} strokeWidth="0.55" strokeLinejoin="round" />
        <path d="M10.2 17 Q14 18.5 17.2 17.8 M9.4 11 Q12.6 12.5 15 11.8" fill="none" stroke={edge} strokeWidth="0.45" strokeLinecap="round" />
      </g>
      <ellipse cx="30" cy="14" rx="9" ry="2.6" fill="none" stroke={`rgb(${a})`} strokeWidth="0.8" strokeDasharray="12 3 5 3 8 4" />
      <circle cx="30" cy="31.5" r="2.3" fill={`rgb(${a})`} stroke="#fff" strokeWidth="0.35" />
    </svg>
  );
}

function DarkFrame({
  tierIndex,
  className,
  compact,
  innerBackground,
  overlay,
  children,
}: {
  tierIndex: number;
  className: string;
  compact: boolean;
  innerBackground: string;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  const look = DARK_LOOKS[tierIndex];
  const c = look.color;
  const a = look.accent;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const k = look.corona;
  const g = look.glow;
  const ringBase = tierIndex === 0 ? "linear-gradient(135deg,#4a4a55,#15151a)" : obsidian(c, a);

  const flameCount = compact ? Math.min(look.flames, 9) : look.flames;
  const height = look.height * (compact ? 0.85 : 1);
  const back = look.flames > 0 ? flameSet(flameCount, height, 1, 1, 1) : [];
  const mid = look.flames > 0 ? flameSet(Math.max(3, flameCount - 1), height, 0.72, 0.66, 2, 118, 0) : [];
  const front = look.blackFlames ? flameSet(Math.max(3, flameCount - 2), height, 0.8, 0.46, 3, 112, 4) : [];
  // Api menjulang tambahan di tengah untuk Tenkaichi
  const tall = tierIndex >= 7 && !compact ? flameSet(5, height, 1.1, 1.02, 5, 60, 0) : [];

  const emberRise = compact ? 0 : 1;

  const rootStyle = {
    "--rf-c": c,
    "--rf-burst": compact ? 1.7 : 2.1,
  } as CSSProperties;

  return (
    <div
      className={"relative " + className}
      style={rootStyle}
      data-rank-tier={tierIndex}
      data-rank-side="dark"
    >
      <style>{RANK_FRAME_CSS}</style>
      <DarkDefs tier={tierIndex} c={c} a={a} />

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Pendar panas: condong ke atas, tempat api bersandar */}
        {g > 0 && (
          <span
            className={"absolute " + (look.flicker ? "rf-flicker" : "rf-breathe")}
            style={{
              top: `${-(look.height * 62 + 14)}%`,
              left: "-46%",
              right: "-46%",
              bottom: "-26%",
              borderRadius: "50%",
              background: `radial-gradient(ellipse at 50% ${compact ? 66 : 64}%, rgba(${c},${(0.5 * g).toFixed(2)}) 0 24%, rgba(${c},${(0.2 * g).toFixed(2)}) 50%, transparent 74%)`,
              filter: `blur(${compact ? 4 : 10}px)`,
            }}
          />
        )}

        {/* Umbra: piringan gelap tepat di sekeliling foto supaya pangkal api terlihat menyala dari baliknya */}
        {g > 0 && (
          <span
            className="absolute rounded-full"
            style={{
              inset: compact ? "-6%" : "-8%",
              background:
                "radial-gradient(circle closest-side, rgba(0,0,0,0.95) 72%, rgba(0,0,0,0.5) 90%, rgba(0,0,0,0) 100%)",
              filter: `blur(${compact ? 1.5 : 3.5}px)`,
            }}
          />
        )}

        {/* Api: belakang (lebar, berwarna) → menjulang → tengah (inti panas) → depan (hitam bertepi menyala) */}
        {tall.length > 0 && (
          <FlameRing flames={tall} fill={`url(#rf-fb-${tierIndex})`} filter={`blur(${compact ? 0.6 : 1.6}px)`} />
        )}
        {back.length > 0 && (
          <FlameRing flames={back} fill={`url(#rf-fb-${tierIndex})`} filter={`blur(${compact ? 0.5 : 1.2}px)`} />
        )}
        {mid.length > 0 && (
          <FlameRing flames={mid} fill={`url(#rf-fm-${tierIndex})`} filter={`blur(${compact ? 0.3 : 0.6}px)`} />
        )}
        {front.length > 0 && (
          <FlameRing
            flames={front}
            fill={`url(#rf-ff-${tierIndex})`}
            filter={`drop-shadow(0 0 ${compact ? 1.5 : 4}px rgba(${c},0.95)) drop-shadow(0 0 ${compact ? 3 : 9}px rgba(${a},0.5))`}
          />
        )}

        {/* Korona: garis cahaya tipis di tepi foto */}
        {k > 0 && (
          <span
            className={"absolute inset-0 rounded-full " + (look.flicker ? "rf-flicker" : "rf-pulse")}
            style={{
              boxShadow: `0 0 ${(compact ? 4 : 9) * k}px ${(compact ? 0.5 : 1.5) * k}px rgba(${c},0.95), 0 0 ${(compact ? 12 : 30) * k}px ${(compact ? 1 : 3) * k}px rgba(${c},0.4)`,
            }}
          />
        )}

        {/* Hitodama mengorbit */}
        {look.souls > 0 &&
          [0, 1].map((layer) => {
            const count = layer === 0 ? Math.ceil(look.souls / 2) : Math.floor(look.souls / 2);
            if (count === 0) return null;
            const duration = layer ? 13 : 9;
            const width = (compact ? 4.5 : 10) - layer * (compact ? 0.8 : 2);
            return (
              <span
                key={layer}
                className={"rf-a-spin absolute " + (layer ? "rf-a-rev" : "")}
                style={{
                  inset: compact ? -(5 + layer * 3) : -(14 + layer * 10),
                  animationDuration: `${duration}s`,
                }}
              >
                {Array.from({ length: count }, (_, i) => {
                  const rad = (((360 / count) * i + layer * 55) * Math.PI) / 180;
                  return (
                    <span
                      key={i}
                      className="absolute"
                      style={{
                        left: `${50 + 50 * Math.cos(rad)}%`,
                        top: `${50 - 50 * Math.sin(rad)}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {/* putar berlawanan dengan orbit supaya api tetap tegak */}
                      <span
                        className={"rf-a-spin block " + (layer ? "" : "rf-a-rev")}
                        style={{ animationDuration: `${duration}s` }}
                      >
                        <Hitodama
                          tier={tierIndex}
                          width={width}
                          glow={`drop-shadow(0 0 ${compact ? 2 : 5}px rgba(${c},0.95))`}
                        />
                      </span>
                    </span>
                  );
                })}
              </span>
            );
          })}

        {/* Gelombang cahaya yang melebar keluar */}
        {look.pulse && (
          <>
            <span className="rf-void" />
            <span className="rf-void" style={{ animationDelay: "1.8s" }} />
          </>
        )}
      </div>

      {/* Cincin obsidian */}
      <span
        aria-hidden
        className={"pointer-events-none absolute inset-0 rounded-full " + (tierIndex > 0 ? "rf-a-spin" : "")}
        style={{ background: ringBase, animationDuration: `${Math.max(6, 16 - tierIndex)}s` }}
      />

      {/* Kilau cincin: satu titik terang yang berjalan di tepi */}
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

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: innerBackground }}
      >
        {children}
      </div>

      {/* Bara terbang dari api ke atas, hanya di tampilan penuh (profil) */}
      {emberRise > 0 &&
        Array.from({ length: look.embers }, (_, index) => {
          const x = 22 + ((EMBER_POSITIONS[index % EMBER_POSITIONS.length] * 0.6) | 0);
          return (
            <span
              key={index}
              aria-hidden
              className="rf-ember"
              style={
                {
                  left: `${x}%`,
                  top: "6%",
                  animationDelay: `${index * 0.45}s`,
                  animationDuration: `${2.8 + (index % 4) * 0.5}s`,
                  "--rf-dx": `${((index * 13) % 29) - 14}px`,
                  "--rf-rise": `${-(70 + look.height * 90 + (index % 4) * 22)}px`,
                } as CSSProperties
              }
            />
          );
        })}

      {look.crown && <DarkCrown kind={look.crown} c={c} a={a} />}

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
export type RankSide = "light" | "dark";

const SIDE_KEY = "fude-rank-side";
const SIDE_EVENT = "fude-rank-side-change";

function readSide(): RankSide {
  try {
    return window.localStorage.getItem(SIDE_KEY) === "dark" ? "dark" : "light";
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
    setRankSide(side === "dark" ? "dark" : "light");
    console.info(side === "dark" ? "Sisi gelap aktif." : "Sisi cahaya aktif.");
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
    "Simulasi rank aktif. Coba: fudeRankPreview(3), (6), (10), (15), (21), (28), (36). " +
      "fudeRankPreview() untuk reset. Ganti gaya: fudeRankStyle('aura') atau fudeRankStyle('ring'), " +
      "fudeRankStyle() untuk reset. Ganti sisi: fudeRankSide('dark') atau fudeRankSide('light'). Hanya mengubah tampilan, bukan data."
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
  /** Warna latar di dalam bingkai agar putaran cincin tidak tembus ke avatar. */
  innerBackground?: string;
  /** Elemen di atas bingkai yang tidak ikut terpotong (mis. chip level). */
  overlay?: ReactNode;
  /** Avatar. Beri "h-full w-full" agar mengisi bagian dalam bingkai. */
  children: ReactNode;
};

const RISE_POSITIONS = [14, 30, 46, 62, 78, 90, 54];

export default function RankFrame({
  level,
  className = "",
  compact = false,
  variant,
  side,
  innerBackground = "var(--fude-surface-nav, #151719)",
  overlay,
  children,
}: RankFrameProps) {
  const preview = useSyncExternalStore(subscribePreview, getPreview, getServerPreview);

  useEffect(() => {
    if (IS_DEV) registerPreviewHelper();
  }, []);

  const tierIndex = getRankTier(IS_DEV && preview !== null ? preview : level);
  const tier = TIERS[tierIndex];

  const styleOverride = useSyncExternalStore(subscribePreview, getStyleOverride, getServerStyle);
  const activeVariant: RankFrameVariant =
    IS_DEV && styleOverride ? styleOverride : variant ?? DEFAULT_VARIANT;
  const storedSide = useRankSide();
  if ((side ?? storedSide) === "dark") {
    return (
      <DarkFrame
        tierIndex={tierIndex}
        className={className}
        compact={compact}
        innerBackground={innerBackground}
        overlay={overlay}
      >
        {children}
      </DarkFrame>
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
    <div className={"relative " + className} style={rootStyle} data-rank-tier={tierIndex}>
      <style>{RANK_FRAME_CSS}</style>

      {/* Dekorasi di belakang avatar (ikut berganti warna di Tenkaichi) */}
      <div
        aria-hidden
        className={"pointer-events-none absolute inset-0 " + (tier.prism ? "rf-a-hue" : "")}
      >
        {isAura && aura && <AuraLayers aura={aura} compact={compact} />}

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

        {!isAura && tier.orbits.map((orbit, orbitIndex) => (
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
        ))}
      </div>

      {/* Cincin utama */}
      <span
        aria-hidden
        className={"pointer-events-none absolute inset-0 rounded-full " + (tier.spin ? "rf-a-spin" : "")}
        style={{ background: tier.ring, animationDuration: `${tier.spin ?? 6}s` }}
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
  const tierIndex = getRankTier(IS_DEV && preview !== null ? preview : level);
  const color = side === "dark" ? DARK_LOOKS[tierIndex].color : TIERS[tierIndex].color;
  return {
    tierIndex,
    side,
    color,
    name: RANKS[tierIndex]?.name ?? "",
    kanji: RANKS[tierIndex]?.kanji ?? "",
  };
}