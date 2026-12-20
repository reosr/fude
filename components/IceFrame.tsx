"use client";

import type { CSSProperties, ReactNode } from "react";
import IceAura from "@/components/IceAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

export type IceLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  ticks: number;
  /** 0 polos, 1 rare, 2 epic, 3 mythic, 4 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4;
  snow: number;
  crystals: number;
  dash: boolean;
  mandala: 0 | 1 | 2 | 3;
  aurora: boolean;
  orbit: number;
  crown: boolean;
  halo: boolean;
  wings: 0 | 1 | 2 | 3;
  gyro: 0 | 1 | 2;
  orbs: number;
  prism: boolean;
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
  I(["154,186,208", "198,226,242", "236,248,255"], [1.5, 2.8], 0, 0, 0, 0),
  I(["168,208,236", "216,238,252", "250,253,255"], [1.8, 3.2], 0.3, 10, 6, 2, { rarity: 1 }),
  I(["120,198,242", "202,238,255", "255,255,255"], [2, 3.6], 0.38, 12, 8, 2, { rarity: 1 }),
  I(["92,180,247", "162,230,255", "238,251,255"], [2.1, 4], 0.46, 14, 10, 4, { rarity: 1 }),
  I(["66,170,248", "128,224,255", "230,249,255"], [2.2, 4.3], 0.54, 16, 12, 4, { rarity: 1 }),
  I(["54,206,242", "156,246,255", "246,255,255"], [2.6, 5], 0.72, 18, 14, 4, { rarity: 2, dash: true, mandala: 1, aurora: true }),
  I(["86,224,224", "176,252,244", "250,255,255"], [2.8, 5.4], 0.82, 20, 16, 6, { rarity: 2, dash: true, mandala: 1, aurora: true, glare: true }),
  I(["112,170,255", "148,234,255", "240,249,255"], [3, 5.8], 0.92, 22, 18, 6, { rarity: 2, dash: true, mandala: 1, aurora: true, glare: true }),
  I(["134,154,255", "130,230,255", "248,250,255"], [3.4, 6.6], 1.05, 24, 20, 6, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 4, prism: true, glare: true }),
  I(["88,194,255", "184,156,255", "246,251,255"], [3.5, 7], 1.15, 26, 22, 8, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 5, prism: true, glare: true }),
  I(["94,238,234", "202,158,255", "250,255,255"], [3.6, 7.4], 1.24, 28, 24, 8, { rarity: 3, dash: true, mandala: 2, aurora: true, orbit: 6, prism: true, glare: true }),
  I(["126,206,255", "194,164,255", "234,250,255"], [3.8, 8], 1.34, 30, 26, 8, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 6, crown: true, halo: true, wings: 1, gyro: 0, orbs: 5, prism: true, glare: true }),
  I(["152,226,255", "255,172,228", "238,251,255"], [4, 8.4], 1.44, 32, 28, 10, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 7, crown: true, halo: true, wings: 2, gyro: 1, orbs: 7, prism: true, glare: true }),
  I(["142,228,255", "206,172,255", "180,255,240"], [4.2, 8.8], 1.52, 34, 30, 10, { rarity: 4, dash: true, mandala: 3, aurora: true, orbit: 8, crown: true, halo: true, wings: 3, gyro: 2, orbs: 9, prism: true, glare: true }),
];

/** Bingkai es: seluruh visual (kristal, cincin kaca, aurora, salju) digambar oleh shader WebGL2 di IceAura. */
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
  const tag = getGachaFrameMeta("ice", tierIndex)?.kanji ?? "";
  const auraPower = look.rarity >= 4 ? 1.2 + (look.aura - 1.34) * 0.6 : 0.45 + look.aura * 0.8;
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
      {look.aura > 0 ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <IceAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.75 + look.aura * 0.3}
            grade={tierIndex / (ICE_LOOKS.length - 1)}
            rarity={look.rarity}
            variant={tierIndex}
            prism={look.prism}
            compact={compact}
          />
        </div>
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ background: "linear-gradient(135deg,#8aa6c0,#d6e7f5)" }}
        />
      )}

      <div
        className="absolute overflow-hidden rounded-full"
        style={{ inset: look.aura > 0 ? 0 : look.thickness[compact ? 0 : 1], background: "radial-gradient(circle at 50% 32%, #183a56 0%, #0b2036 48%, #06121f 82%)" }}
      >
        {children}
      </div>

      {overlay}
    </div>
  );
}

export default IceFrame;