"use client";

import type { CSSProperties, ReactNode } from "react";
import TokyoAura from "@/components/TokyoAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — NEO-TOKYO.
// Semua visual besar digambar di WebGL2 (tokyo-engine.ts) dalam dua lapisan: di belakang dan di depan foto.
// DOM hanya menyimpan cincin cadangan, scanline foto, dan pelat kanji.
//   RARE      (1-4)   雨 hujan neon: enso kuas, payung janome, sakura
//   EPIC      (5-7)   刃 pedang: torii, tebasan iai, dua katana
//   MYTHIC    (8-10)  狐 rubah: bulan, ekor kitsune (5/7/9), topeng, api rubah
//   LEGENDARY (11-13) 龍 naga: matahari terbit, naga 3D yang melilit foto (13: dua naga)
// ---------------------------------------------------------------------------
export type CyberLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  prism: boolean;
  /** 0 polos, 1 rare, 2 epic, 3 mythic, 4 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4;
};

export const CYBER_RARITY_NAMES = ["polos", "rare", "epic", "mythic", "legendary"] as const;

const L = (colors: CyberLook["colors"], thickness: [number, number], aura: number, rarity: CyberLook["rarity"], prism = false): CyberLook => ({ colors, thickness, aura, rarity, prism });

export const CYBER_LOOKS: CyberLook[] = [
  L(["120,130,160", "170,180,210", "220,230,255"], [1.5, 3], 0, 0),
  // RARE
  L(["0,229,255", "60,110,255", "220,250,255"], [2.5, 4.5], 0.3, 1),
  L(["0,255,190", "0,160,255", "225,255,245"], [2.5, 5], 0.4, 1),
  L(["110,120,255", "255,60,200", "170,240,255"], [3, 5.5], 0.5, 1),
  L(["255,70,160", "70,220,255", "255,225,240"], [3, 6], 0.6, 1),
  // EPIC
  L(["30,240,200", "255,40,120", "240,255,160"], [3.5, 6.5], 0.85, 2),
  L(["255,150,20", "255,35,70", "255,225,130"], [3.5, 7], 0.95, 2),
  L(["30,190,255", "165,60,255", "200,250,255"], [3.5, 7], 1.05, 2),
  // MYTHIC
  L(["255,45,85", "255,140,40", "255,225,170"], [4, 7.5], 1.2, 3),
  L(["255,185,30", "255,45,120", "255,245,190"], [4, 8], 1.3, 3, true),
  L(["40,200,255", "150,70,255", "225,245,255"], [4, 8], 1.4, 3, true),
  // LEGENDARY
  L(["30,255,200", "140,70,255", "255,220,130"], [4.5, 9], 1.6, 4, true),
  L(["255,40,70", "255,160,20", "255,230,150"], [4.5, 9.5], 1.75, 4),
  L(["0,230,255", "255,35,180", "255,215,110"], [5, 10], 1.9, 4, true),
];

const CYBER_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-still .rf-a-spin, .rf-still [class*="cp-"] { animation-play-state: paused !important; }
@keyframes cp-scan { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(600%); opacity: 0; } }
.cp-scan { animation: cp-scan 4.2s linear infinite; }
.cp-react { filter: brightness(calc(1 + var(--cp-surge, 0) * 0.55)) saturate(calc(1 + var(--cp-surge, 0) * 0.3)); }
@media (prefers-reduced-motion: reduce) { .rf-a-spin, [class*="cp-"] { animation: none !important; } }
`;

/** Pelat kanji pangkat di bawah bingkai, sudutnya dipotong ala HUD. */
function CyberPlate({ text, c1, c2, low }: { text: string; c1: string; c2: string; low: boolean }) {
  const cut = "polygon(14% 0, 100% 0, 100% 62%, 86% 100%, 0 100%, 0 38%)";
  return (
    <span
      aria-hidden="true"
      className="cp-react pointer-events-none absolute left-1/2 -translate-x-1/2 select-none whitespace-nowrap"
      style={{ bottom: low ? "-22%" : "-9%", padding: 1, clipPath: cut, background: `linear-gradient(100deg, rgb(${c1}), rgb(${c2}))`, fontSize: "clamp(8px, 9%, 15px)" }}
    >
      <span
        className="block font-bold"
        style={{ clipPath: cut, background: "#070a18", color: "#fff", padding: "0.12em 0.9em 0.18em", letterSpacing: "0.22em", lineHeight: 1.35, textShadow: `0 0 6px rgb(${c1})` }}
      >
        {text}
      </span>
    </span>
  );
}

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
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const tag = getGachaFrameMeta("cyber", tierIndex)?.kanji ?? "";
  const rootStyle = { "--rf-c": c1, "--cp-c": c1, "--cp-a": c2, "--cp-h": c3 } as CSSProperties;
  const aura = {
    colors: look.colors,
    grade: tierIndex / (CYBER_LOOKS.length - 1),
    strength: look.rarity >= 4 ? 1.15 : 0.9 + look.aura * 0.2,
    speed: 0.9 + look.aura * 0.12,
    prism: look.prism,
    compact,
    still,
  };

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} style={rootStyle} data-rank-tier={tierIndex} data-rank-side="cyber" data-cyber-rarity={CYBER_RARITY_NAMES[look.rarity]}>
      <style>{CYBER_FRAME_CSS}</style>

      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <TokyoAura {...aura} layer="back" />
        </div>
      )}

      {/* Cincin dasar: tetap terlihat bila WebGL2 tidak tersedia. */}
      <span
        aria-hidden="true"
        className="rf-ring cp-react pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: tierIndex === 0 ? "linear-gradient(135deg,#7d86a8,#c7d0f0)" : `conic-gradient(from 210deg, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}))`,
          boxShadow: tierIndex === 0 ? undefined : `0 0 ${compact ? 6 : 12}px rgba(${c1},0.55)`,
        }}
      />

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "radial-gradient(circle at 50% 35%, #16203a, #04060f 78%)" }}>
        {children}
        {tierIndex > 0 && (
          <div
            className="cp-scan pointer-events-none absolute inset-x-0"
            style={{ height: "22%", top: "-22%", background: `linear-gradient(180deg, transparent, rgba(${c1},0.16), transparent)` }}
          />
        )}
        <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.5), inset 0 0 ${compact ? 5 : 12}px rgba(${c2},0.35)` }} />
      </div>

      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <TokyoAura {...aura} layer="front" thickness={thickness} />
        </div>
      )}

      {!compact && tag && look.rarity >= 2 && <CyberPlate text={tag} c1={c1} c2={c2} low={look.rarity >= 4} />}

      {overlay}
    </div>
  );
}

export default CyberFrame;