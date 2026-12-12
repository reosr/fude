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
  /** Cincin tipis kedua yang berputar berlawanan arah. */
  outerRing: boolean;
  /** Lapisan partikel yang mengorbit foto. */
  orbits: Orbit[];
  /** Jumlah bara/percikan yang naik (hanya tampilan penuh, bukan dock). */
  rise: number;
  /** Sudut (derajat) tiap bintang berkelip di tepi cincin. */
  sparkles: number[];
  /** Mahkota kecil di atas bingkai. */
  crown: "gold" | "prism" | null;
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
  // 7 Tenkaichi: prisma pelangi, semua efek maksimal
  { ring: "conic-gradient(#ff5f6d,#ffc371,#fff56d,#6dffb0,#6dc7ff,#b07cff,#ff5f6d)", color: "255,110,200", glow: 1.9, pulse: true, prism: true, spin: 3.5, glint: 2, ripples: 2, rays: 0.65, outerRing: true, orbits: [{ count: 4, seconds: 4 }, { count: 3, seconds: 7, reverse: true }], rise: 7, sparkles: [20, 110, 200, 290], crown: "prism", thickness: [3.5, 7] },
];

/** Indeks tingkat tampilan (0 = paling sederhana) untuk sebuah level. */
export function getRankTier(level: number): number {
  const rank = getRankForLevel(level);
  const index = RANKS.findIndex((item) => item.name === rank.name);
  return Math.min(Math.max(index, 0), TIERS.length - 1);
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
@media (prefers-reduced-motion: reduce) {
  .rf-a-spin, .rf-a-hue, .rf-pulse, .rf-spark, .rf-rise, .rf-crown, .rf-ripple, .rf-burst { animation: none !important; }
  .rf-ripple, .rf-burst, .rf-rise { display: none; }
  .rf-spark { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
}
`;

function Crown({ kind }: { kind: "gold" | "prism" }) {
  const fill = kind === "gold" ? "url(#rf-crown-gold)" : "url(#rf-crown-prism)";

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
        <linearGradient id="rf-crown-prism" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff5f6d" />
          <stop offset="25%" stopColor="#ffd36d" />
          <stop offset="50%" stopColor="#6dffb0" />
          <stop offset="75%" stopColor="#6dc7ff" />
          <stop offset="100%" stopColor="#b07cff" />
        </linearGradient>
      </defs>
      <path d="M2 12.5 L3 3 L8 8 L12 1 L16 8 L21 3 L22 12.5 Z" fill={fill} stroke="rgba(0,0,0,0.35)" strokeWidth="0.5" strokeLinejoin="round" />
      <circle cx="3" cy="3" r="1.2" fill="#fff" />
      <circle cx="12" cy="1.2" r="1.3" fill="#fff" />
      <circle cx="21" cy="3" r="1.2" fill="#fff" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Pratinjau rank lewat console (hanya mode development, tidak mengubah data).
//   fudeRankPreview(28)  -> semua bingkai tampil seperti level 28 (Shogun)
//   fudeRankPreview()    -> kembali ke level asli
// ---------------------------------------------------------------------------
const PREVIEW_EVENT = "fude-rank-preview";
const IS_DEV = process.env.NODE_ENV !== "production";

type PreviewWindow = Window & {
  __fudeRankPreview?: number | null;
  fudeRankPreview?: (level?: number | null) => void;
};

function subscribePreview(onChange: () => void) {
  window.addEventListener(PREVIEW_EVENT, onChange);
  return () => window.removeEventListener(PREVIEW_EVENT, onChange);
}

const getPreview = () => (window as PreviewWindow).__fudeRankPreview ?? null;
const getServerPreview = () => null;

function registerPreviewHelper() {
  const target = window as PreviewWindow;
  if (target.fudeRankPreview) return;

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
      "fudeRankPreview() untuk reset. Hanya mengubah tampilan, bukan data."
  );
}

type RankFrameProps = {
  /** Level pemain; menentukan rank dan tampilan bingkai. */
  level: number;
  /** Ukuran bingkai: beri lewat className (mis. "h-full w-full" atau "h-[164px] w-[164px]"). */
  className?: string;
  /** true untuk dock (cincin lebih tipis, efek lebih kecil, tanpa bara naik). */
  compact?: boolean;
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
  const thickness = compact ? tier.thickness[0] : tier.thickness[1];

  const glowBlur = (compact ? 9 : 22) * tier.glow;
  const glowSpread = (compact ? 1 : 3) * tier.glow;

  // Sinar menyebar: elemen lebih besar dari bingkai, hanya cincin pinggirnya yang terlihat.
  const rayInset = compact ? 0.3 : 0.42;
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

        {tier.glow > 0 && (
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

        {tier.outerRing && (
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

        {tier.orbits.map((orbit, orbitIndex) => (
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
      {tier.glint && (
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
      {!compact &&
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