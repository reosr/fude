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
.rf-ember {
  position: absolute; border-radius: 9999px; pointer-events: none;
  width: 6px; height: 6px;
  background: radial-gradient(circle, #ffe0b0 0 22%, rgb(var(--rf-c)) 55%, transparent 80%);
  opacity: 0;
  animation: rf-rise 3.6s ease-out infinite;
}
/* ---- Sisi gelap: api bayangan ---- */
@keyframes rf-d-lick {
  0% { transform: translate(-50%, -100%) rotate(var(--lean)) scale(0.5, 0.25); opacity: 0; }
  15% { opacity: 1; }
  50% { transform: translate(-50%, -100%) rotate(calc(var(--lean) * 1.3)) scale(1, 1); opacity: 1; }
  100% { transform: translate(-50%, -100%) rotate(calc(var(--lean) * 0.6)) scale(0.45, 1.15); opacity: 0; }
}
@keyframes rf-d-sway {
  from { transform: skewX(-8deg) scaleY(0.93); }
  to { transform: skewX(9deg) scaleY(1.07); }
}
@keyframes rf-d-plume {
  0% { transform: translate(-50%, -30%) scale(0.6); opacity: 0; }
  25% { opacity: 0.9; }
  100% { transform: translate(calc(-50% + var(--dx)), -190%) scale(1.5); opacity: 0; }
}
@keyframes rf-d-ember {
  0% { transform: translate(-50%, 0) scale(0.6); opacity: 0; }
  12% { opacity: 1; }
  100% { transform: translate(calc(-50% + var(--dx)), var(--dy)) scale(0.2); opacity: 0; }
}
@keyframes rf-d-bolt {
  0%, 84%, 100% { opacity: 0; }
  86% { opacity: 1; }
  88% { opacity: 0.1; }
  90% { opacity: 1; }
  94% { opacity: 0; }
}
.rf-d-flame {
  position: absolute; pointer-events: none; opacity: 0;
  transform-origin: 50% 100%;
  will-change: transform, opacity;
  animation-name: rf-d-lick; animation-timing-function: ease-in-out; animation-iteration-count: infinite;
}
.rf-d-sway {
  display: block; width: 100%; height: 100%; transform-origin: 50% 100%;
  animation-name: rf-d-sway; animation-timing-function: ease-in-out;
  animation-iteration-count: infinite; animation-direction: alternate;
}
.rf-d-plume {
  position: absolute; pointer-events: none; border-radius: 9999px; opacity: 0;
  background: radial-gradient(circle closest-side, rgba(0,0,0,0.92) 30%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0) 100%);
  will-change: transform, opacity;
  animation-name: rf-d-plume; animation-timing-function: ease-out; animation-iteration-count: infinite;
}
.rf-d-ember {
  position: absolute; pointer-events: none; border-radius: 9999px; opacity: 0;
  animation-name: rf-d-ember; animation-timing-function: ease-out; animation-iteration-count: infinite;
}
.rf-d-bolt {
  position: absolute; pointer-events: none; opacity: 0; overflow: visible;
  animation-name: rf-d-bolt; animation-timing-function: linear; animation-iteration-count: infinite;
}
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, .rf-a-hue, .rf-pulse, .rf-spark, .rf-rise, .rf-crown, .rf-ripple, .rf-burst,
  .rf-breathe, .rf-flicker, .rf-wisp, .rf-void, .rf-ember,
  .rf-d-flame, .rf-d-sway, .rf-d-plume, .rf-d-ember, .rf-d-bolt { animation: none !important; }
  .rf-d-flame { opacity: 0.85 !important; transform: translate(-50%, -100%) rotate(var(--lean)) !important; }
  .rf-d-plume, .rf-d-ember, .rf-d-bolt { display: none; }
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
// SISI GELAP: konsep "api bayangan". Aura berupa lidah api hitam bertepi cahaya
// yang naik ke atas dengan gerak acak, dengan asap hitam, bara, dan pendar warna
// di belakangnya. Kegelapan di atas latar gelap tidak terbaca sendirian, jadi
// tiap lidah api hitam selalu punya tepi berwarna, dan di belakangnya ada lapisan
// api berwarna + pendar yang membuat siluetnya menonjol.
//
// Tiap rank punya palet dan bentuk sendiri (urutan sama dengan RANKS):
//   Minarai   grafit polos
//   Kenshi    kabut bulan biru es, nyala tipis dan lambat
//   Bushi     bara merah tua mulai menyala
//   Samurai   api merah darah, berkedip
//   Hatamoto  api biru-indigo + petir
//   Daimyo    api neraka jingga-kuning, tinggi dan cepat
//   Shogun    api emas berujung merah + sayap api + lingkar bertanda + mahkota
//   Tenkaichi api void magenta + sayap + petir + dua lingkar + mahkota
// Warna rank tetap (tidak mengikuti tema).
// ---------------------------------------------------------------------------
type DarkLook = {
  /** Warna utama "r,g,b": tepi nyala, pendar, korona. */
  color: string;
  /** Warna kedua "r,g,b": ujung nyala, api belakang, bara. */
  accent: string;
  /** Warna paling terang "r,g,b": inti bara dan petir. */
  hot: string;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
  /** Kekuatan pendar warna di belakang (0 = tanpa). */
  glow: number;
  /** Jumlah lidah api (tampilan penuh; dock dibatasi). */
  flames: number;
  /** Tinggi nyala relatif (1 = normal). */
  height: number;
  /** Kecepatan gerak (1 = normal; makin besar makin liar). */
  speed: number;
  /** Keburaman seluruh nyala (1 = penuh). Kecil untuk kesan kabut. */
  soft: number;
  /** Jumlah gumpalan asap hitam yang naik. */
  smoke: number;
  /** Jumlah bara yang naik (hanya tampilan penuh). */
  embers: number;
  /** Jumlah lidah api besar per sisi yang menyebar seperti sayap. */
  wings: number;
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
  /** Lingkar bertanda (seperti jam) yang berputar pelan. */
  ticks: boolean;
  /** Gelombang cahaya yang melebar keluar. */
  pulse: boolean;
  crown: "dark" | null;
};

// Cincin obsidian: hitam pekat dengan dua busur cahaya yang berputar pelan.
const obsidian = (c: string, a: string) =>
  `conic-gradient(from 0deg, #07070a 0%, rgb(${c}) 13%, #07070a 32%, rgb(${a}) 56%, #07070a 76%, rgb(${c}) 91%, #07070a 100%)`;

const DARK_LOOKS: DarkLook[] = [
  // 0 Minarai: grafit polos
  { color: "120,112,140", accent: "170,160,200", hot: "210,205,230", thickness: [1.5, 3], glow: 0, flames: 0, height: 0, speed: 1, soft: 1, smoke: 0, embers: 0, wings: 0, bolts: 0, corona: 0, glint: null, orbs: 0, rings: 0, ticks: false, pulse: false, crown: null },
  // 1 Kenshi (lv 3): kabut bulan biru es
  { color: "110,140,235", accent: "190,212,255", hot: "240,246,255", thickness: [2, 4], glow: 0.5, flames: 6, height: 0.6, speed: 0.6, soft: 0.6, smoke: 2, embers: 0, wings: 0, bolts: 0, corona: 0.35, glint: 6, orbs: 0, rings: 0, ticks: false, pulse: false, crown: null },
  // 2 Bushi (lv 6): bara merah tua mulai menyala
  { color: "190,55,38", accent: "255,150,70", hot: "255,225,160", thickness: [2.5, 4.5], glow: 0.65, flames: 8, height: 0.72, speed: 0.85, soft: 1, smoke: 3, embers: 3, wings: 0, bolts: 0, corona: 0.5, glint: 5, orbs: 0, rings: 0, ticks: false, pulse: false, crown: null },
  // 3 Samurai (lv 10): merah darah
  { color: "255,40,70", accent: "255,140,85", hot: "255,225,175", thickness: [3, 5], glow: 0.85, flames: 10, height: 0.88, speed: 1, soft: 1, smoke: 4, embers: 6, wings: 0, bolts: 0, corona: 0.7, glint: 4.2, orbs: 2, rings: 0, ticks: false, pulse: false, crown: null },
  // 4 Hatamoto (lv 15): biru-indigo dan petir
  { color: "88,108,255", accent: "175,120,255", hot: "225,235,255", thickness: [3, 5.5], glow: 1, flames: 11, height: 1, speed: 1.1, soft: 1, smoke: 5, embers: 8, wings: 0, bolts: 2, corona: 0.85, glint: 3.8, orbs: 3, rings: 0, ticks: false, pulse: false, crown: null },
  // 5 Daimyo (lv 21): api neraka jingga-kuning
  { color: "255,98,22", accent: "255,208,70", hot: "255,246,205", thickness: [3.5, 6], glow: 1.15, flames: 13, height: 1.1, speed: 1.25, soft: 1, smoke: 5, embers: 12, wings: 0, bolts: 0, corona: 1, glint: 3.4, orbs: 4, rings: 0, ticks: false, pulse: true, crown: null },
  // 6 Shogun (lv 28): api emas berujung merah, sayap api, mahkota hitam
  { color: "255,176,30", accent: "255,66,40", hot: "255,244,196", thickness: [4, 7], glow: 1.3, flames: 13, height: 1.15, speed: 1.2, soft: 1, smoke: 6, embers: 14, wings: 3, bolts: 0, corona: 1.35, glint: 3, orbs: 5, rings: 1, ticks: true, pulse: true, crown: "dark" },
  // 7 Tenkaichi (lv 36): api void magenta, sayap, petir, dua lingkar
  { color: "200,62,255", accent: "255,60,140", hot: "250,226,255", thickness: [4.5, 8], glow: 1.5, flames: 15, height: 1.2, speed: 1.35, soft: 1, smoke: 7, embers: 16, wings: 4, bolts: 3, corona: 1.7, glint: 2.6, orbs: 6, rings: 2, ticks: true, pulse: true, crown: "dark" },
];

// Bentuk lidah api (viewBox 0 0 40 100, ujung di atas). Tiga variasi supaya tidak seragam.
const FLAME_PATHS = [
  "M20 100 C6 100 1 82 4 66 C6 54 14 48 13 36 C12 24 19 12 21 0 C23 14 29 20 31 33 C33 44 28 50 33 60 C39 74 35 100 20 100 Z",
  "M20 100 C5 100 0 80 6 64 C10 52 8 40 15 28 C20 19 18 8 27 0 C26 14 32 22 34 36 C36 48 30 54 35 66 C39 82 33 100 20 100 Z",
  "M20 100 C4 100 1 78 7 62 C11 50 9 34 14 18 C16 24 19 28 20 34 C21 22 24 10 29 0 C28 18 34 30 35 46 C36 60 32 66 36 76 C38 90 31 100 20 100 Z",
];
const BOLT_PATH = "M14 0 L3 34 L11 34 L7 60 L21 22 L13 22 Z";
// Posisi petir: [x %, y %, putar derajat]
const BOLT_SPOTS: [number, number, number][] = [[-4, 14, -18], [94, 26, 16], [46, -26, 4]];

// Pengacak berbenih: hasil sama di server dan klien (tanpa hydration mismatch).
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return (((r ^ (r >>> 14)) >>> 0) / 4294967296);
  };
}

type Flame = {
  x: number;
  y: number;
  w: number;
  h: number;
  lean: number;
  dur: number;
  delay: number;
  sway: number;
  swayDelay: number;
  shape: number;
  far: boolean;
};

// Lidah api: yang di tengah tumbuh dari atas kepala, yang di tepi naik menyusuri sisi foto.
function buildFlames(look: DarkLook, tierIndex: number, compact: boolean): Flame[] {
  const rand = seeded(tierIndex * 977 + (compact ? 31 : 7));
  const count = compact ? Math.min(look.flames, 6) : look.flames;
  const spread = compact ? 10 : 16;
  const flames: Flame[] = [];

  for (let i = 0; i < count; i++) {
    const u = (i + 0.15 + rand() * 0.7) / count;
    const x = -spread + u * (100 + spread * 2);
    const dx = (x - 50) / 50;
    const inside = Math.abs(dx) < 0.92;
    const y = inside ? 50 - Math.sqrt(Math.max(0, 2500 - (x - 50) * (x - 50))) + 6 : 52 + rand() * 26;
    const centerBoost = 1 + (1 - Math.min(1, Math.abs(dx))) * 0.22;
    const h = (32 + rand() * 24) * look.height * centerBoost * (inside ? 1 : 0.9);
    const dur = (2.4 + rand() * 2.4) / look.speed;
    flames.push({
      x,
      y,
      w: 15 + rand() * 12,
      h,
      lean: dx * 7 + (rand() - 0.5) * 16,
      dur,
      delay: -rand() * dur,
      sway: 1.2 + rand() * 1.4,
      swayDelay: -rand() * 2,
      shape: Math.floor(rand() * 3),
      far: i % 2 === 0,
    });
  }

  // Api sisi: naik menyusuri samping foto, condong sedikit ke luar.
  if (look.flames > 0) {
    const sideCount = compact ? 2 : Math.max(2, Math.round(look.flames / 3));
    for (let i = 0; i < sideCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dur = (2.6 + rand() * 2.2) / look.speed;
      flames.push({
        x: 50 + side * (47 + rand() * 12),
        y: 56 + rand() * 30,
        w: 16 + rand() * 10,
        h: (30 + rand() * 26) * look.height,
        lean: side * (4 + rand() * 16),
        dur,
        delay: -rand() * dur,
        sway: 1.2 + rand() * 1.4,
        swayDelay: -rand() * 2,
        shape: Math.floor(rand() * 3),
        far: i % 3 !== 0,
      });
    }
  }

  // Sayap: lidah api besar yang menyebar ke samping (rank atas).
  if (!compact) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < look.wings; k++) {
        const dur = (3.2 + rand() * 1.6) / look.speed;
        flames.push({
          x: 50 + side * (43 + k * 4),
          y: 68 - k * 8,
          w: 14 + k * 2,
          h: (40 + k * 7 + rand() * 6) * look.height * 0.55,
          lean: side * (5 + k * 4 + rand() * 4),
          dur,
          delay: -rand() * dur,
          sway: 1.6 + rand() * 1.4,
          swayDelay: -rand() * 2,
          shape: (k + (side > 0 ? 1 : 0)) % 3,
          far: k % 2 === 1,
        });
      }
    }
  }

  // Yang berwarna (belakang) digambar dulu, yang hitam (depan) menyusul.
  return flames.sort((p, q) => Number(q.far) - Number(p.far));
}

type Plume = { x: number; y: number; w: number; dx: number; dur: number; delay: number };

function buildPlumes(look: DarkLook, tierIndex: number, compact: boolean): Plume[] {
  const rand = seeded(tierIndex * 613 + 11);
  const count = compact ? Math.min(look.smoke, 2) : look.smoke;
  return Array.from({ length: count }, () => {
    const dur = (5.5 + rand() * 3.5) / look.speed;
    return { x: -4 + rand() * 108, y: 40 + rand() * 34, w: 30 + rand() * 18, dx: (rand() - 0.5) * 30, dur, delay: -rand() * dur };
  });
}

type Ember = { x: number; y: number; size: number; dx: number; dy: number; dur: number; delay: number };

function buildEmbers(look: DarkLook, tierIndex: number): Ember[] {
  const rand = seeded(tierIndex * 389 + 5);
  return Array.from({ length: look.embers }, () => {
    const dur = (2.6 + rand() * 2.4) / Math.max(0.8, look.speed * 0.9);
    return {
      x: -6 + rand() * 112,
      y: 38 + rand() * 38,
      size: 3 + rand() * 3.5,
      dx: (rand() - 0.5) * 46,
      dy: -(70 + rand() * 90) * (0.7 + look.height * 0.3),
      dur,
      delay: -rand() * dur,
    };
  });
}

// Wadah api dibuat lebih besar dari bingkai (ruang di atas dan di kanan-kiri) agar ujung nyala
// memudar halus lewat mask, bukan terpotong keras. Koordinat nyala (persen bingkai) dipetakan ke wadah ini.
const HEAD = 0.5; // ruang tambahan di atas, kali tinggi bingkai
const SIDE = 0.4; // ruang tambahan di tiap sisi, kali lebar bingkai
const mapX = (x: number) => (x + SIDE * 100) / (1 + SIDE * 2);
const mapW = (w: number) => w / (1 + SIDE * 2);
const mapY = (y: number) => (y + HEAD * 100) / (1 + HEAD);
const mapH = (h: number) => h / (1 + HEAD);
const FADE_TOP = "linear-gradient(to bottom, transparent 0%, #000 17%)";

// Pita tipis untuk lingkar bertanda.
const TICK_MASK = "radial-gradient(circle closest-side, transparent 90%, #000 91%, #000 100%)";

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
  const hot = look.hot;
  const g = look.glow;
  const k = look.corona;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const ringBase = tierIndex === 0 ? "linear-gradient(135deg,#4a4a55,#15151a)" : obsidian(c, a);
  const lively = look.speed >= 1;

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gNear = `rf${uid}n`;
  const gFar = `rf${uid}f`;
  const gInk = `rf${uid}k`;

  const flames = useMemo(() => buildFlames(look, tierIndex, compact), [look, tierIndex, compact]);
  const plumes = useMemo(() => buildPlumes(look, tierIndex, compact), [look, tierIndex, compact]);
  const embers = useMemo(() => (compact ? [] : buildEmbers(look, tierIndex)), [look, tierIndex, compact]);
  const boltCount = compact ? 0 : look.bolts;

  const rootStyle = {
    "--rf-c": c,
    "--rf-a": a,
    "--rf-h": hot,
    "--rf-burst": compact ? 1.7 : 2.1,
  } as CSSProperties;

  const renderFlame = (f: Flame, index: number) => (
    <span
      key={index}
      className="rf-d-flame"
      style={
        {
          left: `${mapX(f.x)}%`,
          top: `${mapY(f.y)}%`,
          width: `${mapW(f.w)}%`,
          height: `${mapH(f.h)}%`,
          "--lean": `${f.lean.toFixed(1)}deg`,
          animationDuration: `${f.dur.toFixed(2)}s`,
          animationDelay: `${f.delay.toFixed(2)}s`,
        } as CSSProperties
      }
    >
      <span
        className="rf-d-sway"
        style={{ animationDuration: `${f.sway.toFixed(2)}s`, animationDelay: `${f.swayDelay.toFixed(2)}s` }}
      >
        <svg viewBox="0 0 40 100" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
          <path d={FLAME_PATHS[f.shape]} fill={`url(#${f.far ? gFar : gNear})`} />
          {!f.far && (
            <path
              d={FLAME_PATHS[f.shape]}
              transform="translate(20 100) scale(0.6 0.88) translate(-20 -100)"
              fill={`url(#${gInk})`}
            />
          )}
        </svg>
      </span>
    </span>
  );

  return (
    <div
      className={"relative " + className}
      style={rootStyle}
      data-rank-tier={tierIndex}
      data-rank-side="dark"
    >
      <style>{RANK_FRAME_CSS}</style>

      {/* Gradasi bersama untuk semua lidah api: warna utama di pangkal, ujung memudar */}
      <svg aria-hidden width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
        <defs>
          <linearGradient id={gNear} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" style={{ stopColor: "rgb(var(--rf-c))", stopOpacity: 0.95 }} />
            <stop offset="0.6" style={{ stopColor: "rgb(var(--rf-c))", stopOpacity: 0.85 }} />
            <stop offset="1" style={{ stopColor: "rgb(var(--rf-a))", stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id={gFar} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" style={{ stopColor: "rgb(var(--rf-a))", stopOpacity: 0.7 }} />
            <stop offset="0.55" style={{ stopColor: "rgb(var(--rf-c))", stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: "rgb(var(--rf-c))", stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id={gInk} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="1" />
            <stop offset="0.65" stopColor="#050309" stopOpacity="0.96" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Selubung aura: pendar lonjong yang memanjang ke atas */}
        {g > 0 && (
          <span
            className={"absolute rounded-full " + (lively ? "rf-flicker" : "rf-breathe")}
            style={{
              left: "-28%",
              right: "-28%",
              top: compact ? "-70%" : "-95%",
              bottom: "-6%",
              background: `radial-gradient(ellipse 50% 62% at 50% 62%, rgba(${c},${(0.62 * g).toFixed(2)}) 0%, rgba(${c},${(0.26 * g).toFixed(2)}) 50%, transparent 100%)`,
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

        {/* Api belakang (berwarna), asap hitam, lalu api depan (hitam bertepi cahaya) */}
        {flames.length > 0 && (
          <div
            className="absolute"
            style={{
              top: `${-HEAD * 100}%`,
              bottom: 0,
              left: `${-SIDE * 100}%`,
              right: `${-SIDE * 100}%`,
              opacity: look.soft,
              WebkitMaskImage: FADE_TOP,
              maskImage: FADE_TOP,
            }}
          >
            {flames.filter((f) => f.far).map(renderFlame)}
            {plumes.map((p, i) => (
              <span
                key={i}
                className="rf-d-plume"
                style={
                  {
                    left: `${mapX(p.x)}%`,
                    top: `${mapY(p.y)}%`,
                    width: `${mapW(p.w)}%`,
                    height: `${mapH(p.w)}%`,
                    filter: `blur(${compact ? 2 : 6}px)`,
                    "--dx": `${p.dx.toFixed(0)}px`,
                    animationDuration: `${p.dur.toFixed(2)}s`,
                    animationDelay: `${p.delay.toFixed(2)}s`,
                  } as CSSProperties
                }
              />
            ))}
            {flames.filter((f) => !f.far).map(renderFlame)}
          </div>
        )}

        {/* Bara yang terbang naik dengan arah sedikit acak */}
        {embers.map((e, i) => (
          <span
            key={i}
            className="rf-d-ember"
            style={
              {
                left: `${e.x}%`,
                top: `${e.y}%`,
                width: e.size,
                height: e.size,
                background: `radial-gradient(circle, rgb(${hot}) 0 28%, rgb(${i % 3 === 0 ? a : c}) 58%, transparent 80%)`,
                "--dx": `${e.dx.toFixed(0)}px`,
                "--dy": `${e.dy.toFixed(0)}px`,
                animationDuration: `${e.dur.toFixed(2)}s`,
                animationDelay: `${e.delay.toFixed(2)}s`,
              } as CSSProperties
            }
          />
        ))}

        {/* Korona: garis cahaya tipis di tepi foto */}
        {k > 0 && (
          <span
            className={"absolute inset-0 rounded-full " + (lively ? "rf-flicker" : "rf-pulse")}
            style={{
              boxShadow: `0 0 ${(compact ? 4 : 9) * k}px ${(compact ? 0.5 : 1.5) * k}px rgba(${c},0.95), 0 0 ${(compact ? 12 : 30) * k}px ${(compact ? 1 : 3) * k}px rgba(${c},0.45), 0 0 ${(compact ? 24 : 64) * k}px rgba(${a},0.22)`,
            }}
          />
        )}

        {/* Orb bayangan yang mengorbit: bola hitam dengan tepi menyala */}
        {look.orbs > 0 &&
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
          })}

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
              <path d={BOLT_PATH} fill={`rgb(${hot})`} />
            </svg>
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

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: innerBackground }}
      >
        {children}
      </div>

      {look.crown && <Crown kind={look.crown} />}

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