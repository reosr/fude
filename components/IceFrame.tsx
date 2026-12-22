"use client";

import type { CSSProperties, ReactNode } from "react";
import IceAura from "@/components/IceAura";
import WindSlash from "@/components/WindSlash";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";
import { useAuraPause } from "@/lib/use-aura-pause";

// ---------------------------------------------------------------------------
// SISI ANGIN — PUSARAN ANGIN. (Kunci internal tetap "ice" agar data lama tetap cocok.)
// Semua bentuk utama digambar WebGL2 (lihat ice-aura-gl.ts) sebagai pusaran angin
// yang berputar mengelilingi bingkai; tiap rarity menambah lapisan:
//   common (1)       : lengan spiral 3 arah + komet angin
//   uncommon (2-3)   : + lengan spiral balik, angin kencang, medan kilau bintang
//   rare (4-6)       : + pita luar 8 arah, konstelasi berlian es, komet bertambah
//   epic (7-9)       : + aurora angin, berlian dan komet bertambah
//   mythic (10-11)   : + 8 berlian, cincin gelombang kejut kedua
//   legendary (12-13): + cangkang badai luar, petir melingkar, kandang rasi berlian,
//                      dua komet raksasa, tiga lapis gelombang kejut,
//                      dan sabetan angin kanvas (WindSlash) yang tajam melintasi foto profil
// ---------------------------------------------------------------------------
export type IceLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  /** 0 polos, 1 common, 2 uncommon, 3 rare, 4 epic, 5 mythic, 6 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Kilau hue aurora pelan (mythic+). */
  prism: boolean;
};

export const ICE_RARITY_NAMES = ["polos", "common", "uncommon", "rare", "epic", "mythic", "legendary"] as const;

const I = (
  colors: [string, string, string],
  thickness: [number, number],
  aura: number,
  rarity: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 0,
  prism = false,
): IceLook => ({ colors, thickness, aura, rarity, prism });

export const ICE_LOOKS: IceLook[] = [
  // 0: polos (belum punya aura)
  I(["154,186,208", "198,226,242", "236,248,255"], [1.5, 2.8], 0),
  // 1 COMMON: halo kristal kecil.
  I(["168,208,236", "216,238,252", "250,253,255"], [1.8, 3.2], 0.3, 1),
  // 2-3 UNCOMMON: kepingan salju kristal.
  I(["120,198,242", "202,238,255", "255,255,255"], [2, 3.6], 0.38, 2),
  I(["92,180,247", "162,230,255", "238,251,255"], [2.1, 4], 0.46, 2),
  // 4-6 RARE: kepingan salju kristal penuh.
  I(["66,170,248", "128,224,255", "230,249,255"], [2.2, 4.3], 0.54, 3),
  I(["54,206,242", "156,246,255", "246,255,255"], [2.6, 5], 0.72, 3),
  I(["86,224,224", "176,252,244", "250,255,255"], [2.8, 5.4], 0.82, 3),
  // 7-9 EPIC: teratai es.
  I(["112,170,255", "148,234,255", "240,249,255"], [3, 5.8], 0.92, 4),
  I(["134,154,255", "130,230,255", "248,250,255"], [3.4, 6.6], 1.05, 4, true),
  I(["88,194,255", "184,156,255", "246,251,255"], [3.5, 7], 1.15, 4, true),
  // 10-11 MYTHIC: phoenix es.
  I(["94,238,234", "202,158,255", "250,255,255"], [3.6, 7.4], 1.24, 5, true),
  I(["126,206,255", "194,164,255", "234,250,255"], [3.8, 8], 1.34, 5, true),
  // 12-13 LEGENDARY: badai angin + sabetan angin melintasi foto.
  I(["152,226,255", "255,172,228", "238,251,255"], [4, 8.4], 1.44, 6, true),
  I(["142,228,255", "206,172,255", "180,255,240"], [4.2, 8.8], 1.52, 6, true),
];

const ICE_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-still .rf-a-spin { animation-play-state: paused !important; }
.rf-paused, .rf-paused * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { .rf-a-spin { animation: none !important; } }
`;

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
  const hi = look.rarity >= 6 ? "#eff8ff" : "#ffffff";
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#8aa6c0,#d6e7f5)"
      : look.rarity >= 6
        ? `conic-gradient(from 0deg, ${hi}, rgb(${c3}), rgb(${c1}), ${hi}, rgb(${c2}), rgb(${c3}), rgb(${c1}), rgb(${c3}), ${hi})`
        : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const tag = getGachaFrameMeta("ice", tierIndex)?.kanji ?? "";
  const backgroundGlow = (look.rarity >= 6 ? 0.08 : 0.035 + look.aura * 0.05).toFixed(2);
  const auraPower = look.rarity >= 6 ? 1.15 + (look.aura - 1.44) * 0.55 : 0.55 + look.aura * 0.85;
  const ringSeconds = Math.max(5, 9.5 - tierIndex * 0.35);
  const glowBlur = 4 + look.aura * 4;
  const glowBlur2 = 8 + look.aura * 7;
  const rootStyle = { "--rf-c": c1, "--ice-c1": c1, "--ice-c2": c2, "--ice-c3": c3 } as CSSProperties;
  const rootRef = useAuraPause<HTMLDivElement>();

  return (
    <div
      ref={rootRef}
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
        style={{ inset: "-20%", background: `radial-gradient(circle, rgba(${c1},${backgroundGlow}) 0%, rgba(${c2},0.04) 45%, transparent 70%)` }}
      />

      {/* Aura angin WebGL2: pusaran angin dengan lapisan berbeda tiap rarity. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <IceAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.92 : 1)}
            speed={0.75 + look.aura * 0.28}
            grade={tierIndex / (ICE_LOOKS.length - 1)}
            rarity={look.rarity}
            variant={tierIndex}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      {/* Cincin es berputar. */}
      <span
        aria-hidden="true"
        className="rf-ring rf-a-spin pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: ring,
          animationDuration: `${ringSeconds}s`,
          boxShadow: `0 0 calc(${glowBlur.toFixed(1)}px + var(--ice-surge, 0) * ${compact ? 6 : 16}px) rgba(${c1},0.6), 0 0 calc(${glowBlur2.toFixed(1)}px + var(--ice-surge, 0) * ${compact ? 10 : 28}px) rgba(${c2},0.30), inset 0 0 3px rgba(${c3},0.4)`,
        }}
      />

      {/* Cincin angin putus-putus yang berputar berlawanan arah. */}
      {look.rarity >= 2 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="rf-ring-orbit rf-a-spin rf-a-rev pointer-events-none absolute"
          style={{ left: "-12%", top: "-12%", width: "124%", height: "124%", animationDuration: `${Math.max(7, 16 - look.rarity * 1.4)}s` }}
        >
          <circle cx="50" cy="50" r="44.6" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.8" strokeDasharray={look.rarity >= 5 ? "5 2.6 1.2 2.6" : "7 4 1.6 4"} strokeLinecap="round" opacity="0.9" />
        </svg>
      )}
      {look.rarity >= 4 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="rf-ring-orbit rf-a-spin pointer-events-none absolute"
          style={{ left: "-22%", top: "-22%", width: "144%", height: "144%", animationDuration: `${Math.max(9, 20 - look.rarity * 1.5)}s` }}
        >
          <circle cx="50" cy="50" r="47" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.55" strokeDasharray="1.4 5" strokeLinecap="round" opacity="0.8" />
        </svg>
      )}

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: thickness, background: "radial-gradient(circle at 50% 32%, #183a56 0%, #0b2036 48%, #06121f 82%)" }}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 15% 14%, rgba(255,255,255,0.12), transparent 22%), radial-gradient(circle at 86% 85%, rgba(${c2},0.15), transparent 26%), linear-gradient(180deg, rgba(255,255,255,0.05), transparent 34%)`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.55), inset 0 0 14px rgba(${c2},0.18)` }}
        />
      </div>

      {/* Sabetan angin khas legendary: kanvas WebGL di atas foto, seperti SpiritOrbs. */}
      {look.rarity >= 6 && <WindSlash tierIndex={tierIndex} colors={look.colors} compact={compact} />}

      {overlay}
    </div>
  );
}

export default IceFrame;
