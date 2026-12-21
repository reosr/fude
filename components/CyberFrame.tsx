"use client";

import type { CSSProperties, ReactNode } from "react";
import TokyoAura from "@/components/TokyoAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// Tema tebasan neon. Visual utama ada di TokyoAura; tier 5 / 8 / 11 membuka lapisan baru.
export type CyberLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  prism: boolean;
  ticks: number;
  /** Jumlah papan neon vertikal di sisi frame (0-2). */
  signs: 0 | 1 | 2 | 3 | 4;
  lantern: boolean;
  hanko: boolean;
  kitsune: boolean;
  /** 0 polos, 1 rare, 2 epic, 3 mythic, 4 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4;
  /** Cincin putus-putus berputar di luar bingkai (epic+). */
  dash: boolean;
  /** Jumlah satelit kanji pada orbit dalam (mythic+). Legendary menambah orbit luar. */
  orbit: number;
  /** Mahkota 16 sinar matahari terbit (legendary). */
  crown: boolean;
  /** Halo besar berdenyut (legendary). */
  halo: boolean;
  /** Sayap hologram bersudut: 0 = tanpa, 1 = kecil, 2 = besar, 3 = dua pasang (legendary, hanya tampilan penuh). */
  wings: 0 | 1 | 2 | 3;
  /** Jumlah cincin gyro miring yang berputar di belakang foto (legendary, hanya tampilan penuh). */
  gyro: 0 | 1 | 2;
  /** Jumlah orb roh yang melintas depan-belakang foto (legendary; di dock dibatasi 3). */
  orbs: number;
};

export const CYBER_RARITY_NAMES = ["polos", "rare", "epic", "mythic", "legendary"] as const;

const L = (
  colors: [string, string, string],
  thickness: [number, number],
  aura: number,
  ticks: number,
  signs: 0 | 1 | 2 | 3 | 4,
  extra: Partial<Pick<CyberLook, "prism" | "lantern" | "hanko" | "kitsune" | "rarity" | "dash" | "orbit" | "crown" | "halo" | "wings" | "gyro" | "orbs">> = {},
): CyberLook => ({ colors, thickness, aura, ticks, signs, prism: false, lantern: false, hanko: false, kitsune: false, rarity: 0, dash: false, orbit: 0, crown: false, halo: false, wings: 0, gyro: 0, orbs: 0, ...extra });

export const CYBER_LOOKS: CyberLook[] = [
  // 0: polos (belum punya aura)
  L(["120,130,160", "170,180,210", "220,230,255"], [1.5, 3], 0, 0, 0),
  // 1-4 RARE: neon tipis, tenang. Hanya torii, skyline, hujan, satu cincin HUD.
  L(["0,225,255", "70,120,255", "220,250,255"], [2, 4], 0.3, 6, 0, { rarity: 1 }),
  L(["0,255,210", "0,170,255", "230,255,255"], [2, 4.5], 0.38, 8, 1, { rarity: 1, lantern: true }),
  L(["90,140,255", "255,60,210", "235,240,255"], [2, 5], 0.48, 10, 1, { rarity: 1, lantern: true }),
  L(["255,45,190", "0,225,255", "255,240,255"], [2.5, 5.5], 0.58, 12, 1, { rarity: 1, lantern: true }),
  // 5-7 EPIC: cincin teks, hujan katakana, petir, hanko, kitsune, cincin putus-putus.
  L(["0,240,200", "130,255,60", "230,255,245"], [3, 6.5], 0.88, 14, 2, { rarity: 2, lantern: true, hanko: true, dash: true }),
  L(["255,170,30", "255,70,40", "255,245,210"], [3, 6.5], 0.98, 16, 2, { rarity: 2, lantern: true, hanko: true, kitsune: true, dash: true }),
  L(["0,230,255", "150,80,255", "235,250,255"], [3, 7], 1.08, 18, 2, { rarity: 2, lantern: true, hanko: true, kitsune: true, dash: true }),
  // 8-10 MYTHIC: prisma, matahari bergaris, pilar cahaya, pusaran, cincin kanji kedua, satelit kanji.
  L(["255,60,120", "255,190,60", "255,245,235"], [3.5, 7.5], 1.2, 20, 2, { rarity: 3, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 4 }),
  L(["250,240,80", "0,210,255", "255,255,240"], [3.5, 7.5], 1.3, 22, 2, { rarity: 3, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 5 }),
  L(["0,240,255", "255,55,210", "255,255,255"], [3.5, 8], 1.4, 24, 2, { rarity: 3, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 6 }),
  // 11-13 LEGENDARY: naga neon, sinar matahari terbit, aurora, lambang kanji, MEGA BOOM, mahkota + halo + dua orbit,
  //   + sayap hologram (1 / 1 besar / 2 pasang), cincin gyro (0 / 1 / 2), orb roh (5 / 7 / 9).
  L(["120,90,255", "0,230,255", "255,225,140"], [4, 8.5], 1.65, 24, 3, { rarity: 4, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 6, crown: true, halo: true, wings: 1, gyro: 0, orbs: 5 }),
  L(["255,40,80", "255,150,30", "255,235,170"], [4, 9], 1.78, 28, 3, { rarity: 4, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 7, crown: true, halo: true, wings: 2, gyro: 1, orbs: 7 }),
  L(["0,225,255", "255,70,210", "255,215,110"], [4.5, 9.5], 1.9, 32, 4, { rarity: 4, lantern: true, hanko: true, kitsune: true, prism: true, dash: true, orbit: 8, crown: true, halo: true, wings: 3, gyro: 2, orbs: 9 }),
];

const CSS = `
@keyframes cp-spin { to { transform: rotate(360deg); } }
.cp-ring { animation: cp-spin 5s linear infinite; }
.rf-still .cp-ring { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .cp-ring { animation: none; } }
`;

export function CyberFrame({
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
  const look = CYBER_LOOKS[tierIndex] ?? CYBER_LOOKS[CYBER_LOOKS.length - 1];
  const [c1, c2, c3] = look.colors;
  const tag = getGachaFrameMeta("cyber", tierIndex)?.kanji ?? "";
  const inset = compact ? look.thickness[0] : look.thickness[1];

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} data-rank-tier={tierIndex} data-rank-side="cyber" data-cyber-rarity={CYBER_RARITY_NAMES[look.rarity]}>
      <style>{CSS}</style>
      <span
        aria-hidden="true"
        className="cp-ring pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(rgb(${c1}), #070a18 22%, rgb(${c2}) 48%, rgb(${c3}) 52%, #070a18 74%, rgb(${c1}))`,
          boxShadow: `0 0 calc(8px + var(--cp-surge, 0) * 14px) rgba(${c1},0.7)`,
        }}
      />
      <div className="absolute overflow-hidden rounded-full" style={{ inset, background: "#050716", boxShadow: "0 0 0 1px #050716" }}>
        {children}
        <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 8px rgba(${c1},0.6)` }} />
      </div>
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <TokyoAura colors={look.colors} strength={0.8 + look.aura * 0.4} speed={0.9 + look.aura * 0.15} grade={tierIndex / 13} prism={look.prism} compact={compact} />
        </div>
      )}
      {!compact && tag && look.rarity >= 2 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute select-none font-black"
          style={{
            right: "-10%",
            bottom: "-4%",
            writingMode: "vertical-rl",
            fontSize: "clamp(8px, 11%, 15px)",
            lineHeight: 1,
            padding: "0.35em 0.2em",
            color: "#fff",
            background: "#d91438",
            clipPath: "polygon(0 0, 100% 8%, 100% 100%, 0 92%)",
            textShadow: "0 0 4px #fff",
          }}
        >
          {tag.slice(0, 2)}
        </span>
      )}
      {overlay}
    </div>
  );
}

export default CyberFrame;