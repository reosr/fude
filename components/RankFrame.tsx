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
.rf-ember {
  position: absolute; border-radius: 9999px; pointer-events: none;
  width: 6px; height: 6px;
  background: radial-gradient(circle, #ffe0b0 0 22%, rgb(var(--rf-c)) 55%, transparent 80%);
  opacity: 0;
  animation: rf-rise 3.6s ease-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, .rf-a-hue, .rf-pulse, .rf-spark, .rf-rise, .rf-crown, .rf-ripple, .rf-burst,
  .rf-breathe, .rf-flicker, .rf-wisp, .rf-void, .rf-ember { animation: none !important; }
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
// SISI GELAP: konsep "gerhana". Bingkai berupa piringan gelap yang dikelilingi
// korona dan kabut tinta bercahaya. Kegelapan di atas latar gelap tidak akan
// terlihat sendirian, jadi setiap bayangan selalu berdampingan dengan cahaya
// berwarna yang membuat siluetnya terbaca: kabut warna di belakang, tinta hitam
// di depannya, lalu garis korona tipis di tepi foto.
// Urutan sama dengan RANKS. Warna rank tetap (tidak mengikuti tema).
// ---------------------------------------------------------------------------
type DarkLook = {
  /** Warna utama "r,g,b": korona, kabut, bara. */
  color: string;
  /** Warna kedua "r,g,b": kilau, ujung api, bara. */
  accent: string;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
  /** Kekuatan kabut berwarna di belakang tinta (0 = tanpa). */
  mist: number;
  /** Jumlah lobus tinta hitam yang berputar (0 = tanpa). */
  ink: number;
  /** Kekuatan korona di tepi foto (0 = tanpa). */
  corona: number;
  /** Detik per putaran kilau cincin berlian; null = tanpa. */
  glint: number | null;
  /** Jumlah lidah api/energi yang naik. */
  tongues: number;
  /** Jumlah bara yang naik (hanya tampilan penuh). */
  embers: number;
  /** Korona dan kabut berkedip seperti api. */
  flicker: boolean;
  /** Gelombang cahaya yang melebar keluar. */
  pulse: boolean;
  /** Jumlah lingkaran tipis di sekeliling (0-2). */
  rings: 0 | 1 | 2;
  /** Jumlah bilah hitam bertepi cahaya yang memancar (kebalikan sinar terang); 0 = tanpa. */
  blades: number;
  /** Kekuatan garis cahaya tipis yang memancar jauh (0 = tanpa). */
  flare: number;
  /** Jumlah orb bayangan yang mengorbit. */
  orbs: number;
  crown: "dark" | null;
};

// Cincin obsidian: hitam pekat dengan dua busur cahaya yang berputar pelan.
const obsidian = (c: string, a: string) =>
  `conic-gradient(from 0deg, #07070a 0%, rgb(${c}) 13%, #07070a 32%, rgb(${a}) 56%, #07070a 76%, rgb(${c}) 91%, #07070a 100%)`;

const DARK_LOOKS: DarkLook[] = [
  // 0 Minarai: grafit polos
  { color: "120,112,140", accent: "170,160,200", thickness: [1.5, 3], mist: 0, ink: 0, corona: 0, glint: null, tongues: 0, embers: 0, flicker: false, pulse: false, rings: 0, blades: 0, flare: 0, orbs: 0, crown: null },
  // 1 Kenshi (lv 3): kabut bulan dingin
  { color: "126,146,232", accent: "196,210,255", thickness: [2, 4], mist: 0.5, ink: 3, corona: 0.35, glint: 6, tongues: 0, embers: 0, flicker: false, pulse: false, rings: 0, blades: 0, flare: 0, orbs: 0, crown: null },
  // 2 Bushi (lv 6): bara merah mulai menyala
  { color: "205,45,60", accent: "255,140,90", thickness: [2.5, 4.5], mist: 0.62, ink: 4, corona: 0.5, glint: 5, tongues: 2, embers: 2, flicker: false, pulse: false, rings: 0, blades: 0, flare: 0.2, orbs: 0, crown: null },
  // 3 Samurai (lv 10): merah darah, korona berkedip
  { color: "255,50,75", accent: "255,160,90", thickness: [3, 5], mist: 0.76, ink: 5, corona: 0.65, glint: 4.2, tongues: 4, embers: 4, flicker: true, pulse: false, rings: 0, blades: 0, flare: 0.35, orbs: 2, crown: null },
  // 4 Hatamoto (lv 15): ungu dan magenta
  { color: "170,70,235", accent: "255,80,170", thickness: [3, 5.5], mist: 0.88, ink: 6, corona: 0.8, glint: 3.8, tongues: 5, embers: 6, flicker: true, pulse: false, rings: 0, blades: 10, flare: 0.45, orbs: 3, crown: null },
  // 5 Daimyo (lv 21): api neraka
  { color: "255,105,30", accent: "255,205,95", thickness: [3.5, 6], mist: 0.98, ink: 6, corona: 0.95, glint: 3.4, tongues: 7, embers: 8, flicker: true, pulse: false, rings: 0, blades: 12, flare: 0.55, orbs: 4, crown: null },
  // 6 Shogun (lv 28): gerhana emas-merah, mahkota hitam berduri
  { color: "255,62,50", accent: "255,190,60", thickness: [4, 7], mist: 1.12, ink: 7, corona: 1.4, glint: 3, tongues: 8, embers: 10, flicker: true, pulse: true, rings: 1, blades: 12, flare: 0.75, orbs: 5, crown: "dark" },
  // 7 Tenkaichi (lv 36): gerhana void, ungu dan merah muda
  { color: "190,70,255", accent: "255,50,120", thickness: [4.5, 8], mist: 1.3, ink: 8, corona: 1.8, glint: 2.6, tongues: 10, embers: 12, flicker: true, pulse: true, rings: 2, blades: 16, flare: 0.95, orbs: 6, crown: "dark" },
];

// Lobus lembut berbentuk gumpalan: lebar tiap lobus sedikit berbeda supaya tidak terlihat teratur.
function lobeGradient(lobes: number, offset: number, rgb: string, alpha: number) {
  const step = 360 / lobes;
  const stops: string[] = [`rgba(${rgb},0) 0deg`];
  for (let j = 0; j < lobes; j++) {
    const center = step * (j + 0.5);
    const half = step * (0.34 + ((j * 7 + offset) % 5) * 0.05);
    stops.push(
      `rgba(${rgb},0) ${(center - half).toFixed(1)}deg`,
      `rgba(${rgb},${alpha}) ${center.toFixed(1)}deg`,
      `rgba(${rgb},0) ${(center + half).toFixed(1)}deg`
    );
  }
  stops.push(`rgba(${rgb},0) 360deg`);
  return `conic-gradient(from ${offset}deg, ${stops.join(", ")})`;
}

// Pita lebar di sekeliling foto; bagian dalam (di bawah foto) dan tepi luar memudar.
const MIST_MASK =
  "radial-gradient(circle closest-side, transparent 50%, #000 63%, #000 70%, transparent 100%)";

// Bilah: baji hitam sempit yang melebar ke luar; maskernya membuat ujungnya memudar jadi duri.
function bladeGradient(count: number, offset: number, width = 0.3) {
  const step = 360 / count;
  return `repeating-conic-gradient(from ${offset}deg, #000 0deg ${(step * width).toFixed(2)}deg, transparent ${(step * width).toFixed(2)}deg ${step.toFixed(2)}deg)`;
}
const BLADE_MASK =
  "radial-gradient(circle closest-side, transparent 44%, #000 50%, #000 58%, transparent 100%)";
const BLADE_MASK_SHORT =
  "radial-gradient(circle closest-side, transparent 44%, #000 50%, #000 54%, transparent 80%)";

// Dua filter turbulensi yang membuat tepi kabut bergerigi seperti asap sungguhan.
// "lg" untuk profil, "sm" untuk dock. Gerak datang dari putaran lapisan, bukan dari filternya.
function DarkFilters() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
      <defs>
        <filter id="rf-dk-lg" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.02" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="42" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="rf-dk-sm" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.07" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const EMBER_POSITIONS = [14, 30, 46, 62, 78, 90, 54, 22, 70, 38, 6, 84];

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
  const m = look.mist;
  const inkCount = compact ? Math.min(look.ink, 4) : look.ink;
  const tongueCount = compact ? Math.min(look.tongues, 4) : look.tongues;
  const turbulence = `url(#${compact ? "rf-dk-sm" : "rf-dk-lg"})`;
  const reach = compact ? "-28%" : "-30%";
  const bladeInset = compact ? "-44%" : "-62%";
  const swirlBlur = compact ? 0.6 : 1.5;
  const ringBase = tierIndex === 0 ? "linear-gradient(135deg,#4a4a55,#15151a)" : obsidian(c, a);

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
      <DarkFilters />

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Pendar warna lebar di belakang: tempat siluet gelap bersandar */}
        {m > 0 && (
          <span
            className={"absolute rounded-full " + (look.flicker ? "rf-flicker" : "rf-breathe")}
            style={{
              inset: compact ? "-34%" : "-44%",
              background: `radial-gradient(circle closest-side, rgba(${c},${(0.42 * m).toFixed(2)}) 0 42%, rgba(${c},${(0.16 * m).toFixed(2)}) 66%, transparent 100%)`,
              filter: `blur(${compact ? 3 : 8}px)`,
            }}
          />
        )}

        {/* Umbra: piringan gelap tepat di sekeliling foto */}
        {m > 0 && (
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

        {/* Bilah hitam bertepi cahaya: kebalikan sinar terang, siluetnya tegas di latar gelap */}
        {look.flare > 0 && (
          <span
            className="rf-a-spin rf-layer absolute rounded-full"
            style={{
              inset: bladeInset,
              background: `repeating-conic-gradient(from 2deg, rgba(${c},0.9) 0deg 1.1deg, transparent 1.1deg 6deg)`,
              WebkitMaskImage: BLADE_MASK,
              maskImage: BLADE_MASK,
              opacity: Math.min(1, look.flare),
              filter: "blur(0.5px)",
              animationDuration: "70s",
            }}
          />
        )}
        {look.blades > 0 && (
          <>
            <span
              className="rf-a-spin rf-layer absolute"
              style={{
                inset: bladeInset,
                filter: `drop-shadow(0 0 ${compact ? 2 : 5}px rgba(${c},0.95)) drop-shadow(0 0 ${compact ? 5 : 14}px rgba(${a},0.45))`,
                animationDuration: "44s",
              }}
            >
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: bladeGradient(look.blades, 0),
                  WebkitMaskImage: BLADE_MASK,
                  maskImage: BLADE_MASK,
                }}
              />
            </span>
            {look.blades >= 16 && (
              <span
                className="rf-a-spin rf-a-rev rf-layer absolute"
                style={{
                  inset: bladeInset,
                  filter: `drop-shadow(0 0 ${compact ? 2 : 4}px rgba(${a},0.9))`,
                  animationDuration: "64s",
                }}
              >
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: bladeGradient(look.blades / 2, 11, 0.16),
                    WebkitMaskImage: BLADE_MASK_SHORT,
                    maskImage: BLADE_MASK_SHORT,
                  }}
                />
              </span>
            )}
          </>
        )}

        {/* Kabut berwarna, dua lapis berputar berlawanan arah */}
        {m > 0 && (
          <>
            <span
              className="rf-a-spin rf-layer absolute rounded-full"
              style={{
                inset: reach,
                background: lobeGradient(Math.max(3, inkCount + 1), 20, c, Math.min(1, 0.85 * m)),
                WebkitMaskImage: MIST_MASK,
                maskImage: MIST_MASK,
                filter: `${turbulence} blur(${swirlBlur}px)`,
                animationDuration: "34s",
              }}
            />
            <span
              className="rf-a-spin rf-a-rev rf-layer absolute rounded-full"
              style={{
                inset: reach,
                background: lobeGradient(Math.max(3, inkCount), 55, a, Math.min(1, 0.6 * m)),
                WebkitMaskImage: MIST_MASK,
                maskImage: MIST_MASK,
                filter: `${turbulence} blur(${swirlBlur}px)`,
                animationDuration: "46s",
              }}
            />
          </>
        )}

        {/* Tinta hitam di depan kabut: siluetnya terbaca karena kabut menyala di belakangnya */}
        {inkCount > 0 && (
          <>
            <span
              className="rf-a-spin rf-layer absolute rounded-full"
              style={{
                inset: reach,
                background: lobeGradient(inkCount, 0, "0,0,0", 0.97),
                WebkitMaskImage: MIST_MASK,
                maskImage: MIST_MASK,
                filter: `${turbulence} blur(${swirlBlur}px)`,
                animationDuration: "28s",
              }}
            />
            <span
              className="rf-a-spin rf-a-rev rf-layer absolute rounded-full"
              style={{
                inset: reach,
                background: lobeGradient(inkCount, 70, "0,0,0", 0.92),
                WebkitMaskImage: MIST_MASK,
                maskImage: MIST_MASK,
                filter: `${turbulence} blur(${swirlBlur}px)`,
                animationDuration: "40s",
              }}
            />
          </>
        )}

        {/* Lidah api/energi yang naik, ujungnya warna kedua */}
        {Array.from({ length: tongueCount }, (_, i) => {
          const [x, bottom] = WISP_POSITIONS[i % WISP_POSITIONS.length];
          const color = i % 2 ? a : c;
          return (
            <span
              key={i}
              className="rf-wisp"
              style={{
                left: `${x}%`,
                bottom: `${bottom}%`,
                width: compact ? "16%" : "13%",
                height: compact ? "32%" : "40%",
                background: `radial-gradient(ellipse at 50% 88%, rgba(${color},0.9) 0, rgba(${color},0) 70%)`,
                filter: `blur(${compact ? 2.5 : 5}px)`,
                animationDelay: `${(i * 0.41) % 2.6}s`,
                animationDuration: `${2.3 + (i % 4) * 0.45}s`,
              }}
            />
          );
        })}

        {/* Korona gerhana: garis cahaya tipis di tepi foto */}
        {k > 0 && (
          <span
            className={"absolute inset-0 rounded-full " + (look.flicker ? "rf-flicker" : "rf-pulse")}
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

        {/* Lingkaran tipis yang berputar di rank atas */}
        {look.rings >= 1 && (
          <span
            className="rf-a-spin absolute rounded-full"
            style={{
              inset: compact ? "-16%" : "-22%",
              border: `${compact ? 1 : 1.5}px dashed rgba(${c},0.6)`,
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

      {/* Kilau cincin berlian: satu titik terang yang berjalan di tepi gerhana */}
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

      {/* Bara naik, hanya di tampilan penuh (profil) */}
      {!compact &&
        Array.from({ length: look.embers }, (_, index) => (
          <span
            key={index}
            aria-hidden
            className="rf-ember"
            style={{
              left: `${EMBER_POSITIONS[index % EMBER_POSITIONS.length]}%`,
              top: "62%",
              animationDelay: `${index * 0.5}s`,
              animationDuration: `${3 + (index % 3) * 0.5}s`,
            }}
          />
        ))}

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