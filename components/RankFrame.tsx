"use client";

import {
  useEffect,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { RANKS, getRankForLevel } from "@/lib/gamification";

/**
 * Bingkai avatar yang makin mewah seiring rank naik.
 * Urutan tingkat = urutan di RANKS (lib/gamification.ts). Jika RANKS lebih panjang
 * dari daftar tampilan di bawah, rank di atasnya memakai gaya tertinggi.
 *
 * Warna rank sengaja tetap (tidak mengikuti tema) supaya identitas rank konsisten.
 * Cincin progres EXP di dalamnya tetap memakai warna tema.
 */

type Tier = {
  /** Latar cincin (linear/conic gradient). */
  ring: string;
  /** Warna cahaya di luar cincin; null = tanpa cahaya. */
  glow: string | null;
  /** Detik per putaran penuh; null = cincin diam. */
  spin: number | null;
  /** Cahaya berdenyut pelan. */
  pulse: boolean;
  /** Cahaya berganti warna pelan (pelangi). */
  prism: boolean;
  /** Sudut (derajat) tiap percikan di sekeliling cincin. */
  sparkles: number[];
  /** Mahkota kecil di atas bingkai. */
  crown: "gold" | "prism" | null;
  /** Tebal cincin (px): [ringkas untuk dock, penuh untuk profil]. */
  thickness: [number, number];
};

const TIERS: Tier[] = [
  // 0 Minarai: sederhana
  { ring: "linear-gradient(135deg,#8b9098,#555a62)", glow: null, spin: null, pulse: false, prism: false, sparkles: [], crown: null, thickness: [1, 2] },
  // 1 Kenshi: baja perak
  { ring: "linear-gradient(135deg,#e4ecf7,#7f93ad 50%,#e4ecf7)", glow: "rgba(150,180,220,0.45)", spin: null, pulse: false, prism: false, sparkles: [], crown: null, thickness: [1.5, 3] },
  // 2 Bushi: perunggu
  { ring: "linear-gradient(135deg,#f3c894,#a2622f 50%,#e8ac70)", glow: "rgba(230,150,80,0.45)", spin: null, pulse: false, prism: false, sparkles: [], crown: null, thickness: [2, 3] },
  // 3 Samurai: merah tua dan emas, cahaya berdenyut
  { ring: "linear-gradient(135deg,#ff7a7a,#b3202a 50%,#f4c86a)", glow: "rgba(230,60,70,0.6)", spin: null, pulse: true, prism: false, sparkles: [], crown: null, thickness: [2, 4] },
  // 4 Hatamoto: ungu dan emas, kilau berputar pelan
  { ring: "conic-gradient(#7c5cff,#d9b3ff,#f4c86a,#7c5cff)", glow: "rgba(150,110,255,0.6)", spin: 8, pulse: true, prism: false, sparkles: [], crown: null, thickness: [2.5, 4] },
  // 5 Daimyo: zamrud dan emas, putar + percikan
  { ring: "conic-gradient(#10b981,#b9f5dc,#f4c86a,#10b981)", glow: "rgba(40,200,150,0.6)", spin: 6, pulse: true, prism: false, sparkles: [45, 225], crown: null, thickness: [2.5, 5] },
  // 6 Shogun: emas logam, mahkota, percikan
  { ring: "conic-gradient(#fff3b0,#f4b73a,#a8710f,#ffe08a,#fff3b0)", glow: "rgba(255,200,80,0.7)", spin: 4.5, pulse: true, prism: false, sparkles: [30, 150, 270], crown: "gold", thickness: [3, 5] },
  // 7 Tenkaichi: prisma pelangi, aura berganti warna, mahkota, percikan
  { ring: "conic-gradient(#ff5f6d,#ffc371,#fff56d,#6dffb0,#6dc7ff,#b07cff,#ff5f6d)", glow: "rgba(255,95,154,0.75)", spin: 3.5, pulse: true, prism: true, sparkles: [20, 110, 200, 290], crown: "prism", thickness: [3, 6] },
];

/** Indeks tingkat tampilan (0 = paling sederhana) untuk sebuah level. */
export function getRankTier(level: number): number {
  const rank = getRankForLevel(level);
  const index = RANKS.findIndex((item) => item.name === rank.name);
  return Math.min(Math.max(index, 0), TIERS.length - 1);
}

const RANK_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
@keyframes rf-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
@keyframes rf-hue { to { filter: hue-rotate(360deg); } }
@keyframes rf-twinkle {
  0%, 100% { opacity: 0.15; transform: translate(-50%, -50%) scale(0.4); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.15); }
}
.rf-spin { animation: rf-spin var(--rf-spin, 6s) linear infinite; }
.rf-pulse { animation: rf-pulse 2.8s ease-in-out infinite; }
.rf-pulse-prism { animation: rf-pulse 2.8s ease-in-out infinite, rf-hue 6s linear infinite; }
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
@media (prefers-reduced-motion: reduce) {
  .rf-spin, .rf-pulse, .rf-pulse-prism, .rf-spark { animation: none !important; }
  .rf-spark { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
}
`;

function Crown({ kind }: { kind: "gold" | "prism" }) {
  const fill =
    kind === "gold"
      ? "url(#rf-crown-gold)"
      : "url(#rf-crown-prism)";

  return (
    <svg
      viewBox="0 0 24 14"
      aria-hidden
      className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
      style={{ width: "34%", top: "-15%" }}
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
  /** true untuk dock (cincin lebih tipis, percikan lebih kecil). */
  compact?: boolean;
  /** Warna latar di dalam bingkai agar putaran cincin tidak tembus ke avatar. */
  innerBackground?: string;
  /** Elemen di atas bingkai yang tidak ikut terpotong (mis. chip level). */
  overlay?: ReactNode;
  /** Avatar. Beri "h-full w-full" agar mengisi bagian dalam bingkai. */
  children: ReactNode;
};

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
  const glowBlur = compact ? 10 : 24;
  const glowSpread = compact ? 1 : 3;

  const rootStyle = {
    "--rf-spark": compact ? "6px" : "11px",
    "--rf-spin": `${tier.spin ?? 6}s`,
  } as CSSProperties;

  return (
    <div className={"relative " + className} style={rootStyle} data-rank-tier={tierIndex}>
      <style>{RANK_FRAME_CSS}</style>

      {tier.glow && (
        <span
          aria-hidden
          className={
            "pointer-events-none absolute inset-0 rounded-full " +
            (tier.prism ? "rf-pulse-prism" : tier.pulse ? "rf-pulse" : "")
          }
          style={{
            boxShadow: `0 0 ${glowBlur}px ${glowSpread}px ${tier.glow}`,
            opacity: tier.pulse ? undefined : 0.8,
          }}
        />
      )}

      <span
        aria-hidden
        className={"pointer-events-none absolute inset-0 rounded-full " + (tier.spin ? "rf-spin" : "")}
        style={{ background: tier.ring }}
      />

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

      {tier.crown && <Crown kind={tier.crown} />}

      {overlay}
    </div>
  );
}