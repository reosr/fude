"use client";

import type { CSSProperties, ReactNode } from "react";
import TokyoAura from "@/components/TokyoAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// SISI CYBER: satu rarity = satu bentuk + satu warna. Bentuk tetap tampil di dock (compact).
// Torii/skyline/naga (TokyoAura) hanya untuk legendary, dan dipotong melingkar supaya tidak menimpa kartu lain.
// CYBER_LOOKS dipertahankan karena mungkin dipakai file lain; tampilan sekarang ditentukan STYLE di bawah.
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

// 0 kosong, 1 common, 2 uncommon, 3 rare, 4 epic, 5 mythic, 6 legendary (sesuai label gacha).
const TIER_RARITY = [0, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6];
const STYLE = ["130,140,165", "150,170,200", "60,230,160", "0,215,255", "255,45,200", "255,50,70", "255,196,60"];

const CSS = `
.cy-open { animation: cy-open 4.8s cubic-bezier(.7,0,.2,1) infinite; }
@keyframes cy-open { 0%,35%,100% { transform: translate(0,0); } 50%,75% { transform: translate(0,-6px); } }
.cy-turn { transform-origin: 50px 50px; animation: cy-turn 24s linear infinite; }
@keyframes cy-turn { to { transform: rotate(360deg); } }
.cy-glitch { animation: cy-glitch 3.2s steps(1) infinite; }
@keyframes cy-glitch { 0%,90%,100% { transform: none; } 92% { transform: translateX(3px); } 95% { transform: translateX(-2px); } }
.cy-eye { animation: cy-eye 2.2s ease-in-out infinite; }
@keyframes cy-eye { 50% { opacity: .35; } }
.rf-still [class*="cy-"] { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { [class*="cy-"] { animation: none !important; } }
`;

const octagon = (r: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

/** Papan kanji kecil yang menempel di rangka. */
function Sign({ x, y, text, c }: { x: number; y: number; text: string; c: string }) {
  return (
    <g>
      <rect x={x} y={y} width="13" height={text.length * 10 + 5} fill="#070a16" stroke={c} strokeWidth="1.2" />
      {[...text].map((ch, i) => (
        <text key={i} x={x + 6.5} y={y + 11 + i * 10} textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">{ch}</text>
      ))}
    </g>
  );
}

function Shape({ level, rgb, tag, compact }: { level: number; rgb: string; tag: string; compact: boolean }) {
  const c = `rgb(${rgb})`;
  const dark = "#070a16";
  const label = !compact && tag ? tag.slice(0, 2) : "";
  return (
    <svg aria-hidden="true" viewBox="-18 -18 136 136" className="pointer-events-none absolute overflow-visible" style={{ inset: "-18%", width: "136%", height: "136%", filter: `drop-shadow(0 0 2px rgba(${rgb},0.7))` }}>
      {(level === 1 || level === 2) && <polygon points={octagon(56)} fill="none" stroke={c} strokeWidth="1.6" />}

      {level === 2 && (
        <g fill={c}>
          {[0, 90, 180, 270].map((d) => (
            <path key={d} transform={`rotate(${d} 50 50)`} d="M-7 14 L14 -7 L28 -7 L24 -1 L17 -1 L-1 17 L-1 24 L-7 28 Z" />
          ))}
          {label && <Sign x={96} y={60} text={label} c={c} />}
        </g>
      )}

      {(level === 3 || level === 4) && (
        <g className={level === 4 ? "cy-glitch" : undefined}>
          {/* pelat HUD asimetris: berat di kiri atas, penyeimbang di kanan bawah */}
          <path d="M-13 62 L-13 10 L10 -13 L64 -13 L57 -3 L23 -3 L-3 23 L-3 54 Z" fill={dark} stroke={c} strokeWidth="1.8" />
          <path d="M111 56 L111 88 L88 111 L46 111 L52 103 L81 103 L103 81 L103 62 Z" fill={c} />
          <path d="M70 -9 H92 L109 8 V30" fill="none" stroke={c} strokeWidth="1.4" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={15 + i * 8} y={-10} width="5" height="4" fill={c} />)}
          {level === 4 && label && (
            <>
              <Sign x={-18} y={64} text={label} c={c} />
              <Sign x={103} y={6} text="電脳" c={c} />
              <path d="M-5 74 H6 M94 18 H103" stroke={c} strokeWidth="2" />
            </>
          )}
        </g>
      )}

      {level === 5 && (
        <g fill={dark} stroke={c} strokeWidth="1.8" strokeLinejoin="miter">
          {[false, true].map((flip) => (
            <g key={String(flip)} transform={flip ? "matrix(-1 0 0 1 100 0)" : undefined}>
              <path d="M10 14 L-8 -18 L34 -3 Z" />
              <path d="M7 6 L-1 -9 L20 -1 Z" fill={c} />
              <path d="M2 30 L-17 44 L-9 66 L10 86 L4 58 Z" />
              <path d="M-11 49 L1 53" stroke="#fff" />
              <path d="M14 92 L50 115 L50 104 L28 90 Z" />
              <path className="cy-eye" d="M13 -1 L34 5 L30 10 Z" fill="#fff" stroke="none" />
            </g>
          ))}
          <path d="M50 -15 L57 -4 L50 7 L43 -4 Z" fill="#fff" />
        </g>
      )}

      {level === 6 && (
        <>
          <g fill={dark} stroke={c} strokeWidth="1.6">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <g key={d} transform={`rotate(${d} 50 50)`}>
                <g className="cy-open" style={{ animationDelay: `${(d / 45) % 2 ? 0.25 : 0}s` }}>
                  <path d="M33 -4 L37 -13 L63 -13 L67 -4 L60 -2 L40 -2 Z" />
                  <path d="M42 -9 H58" strokeWidth="2.4" />
                </g>
              </g>
            ))}
          </g>
          <circle className="cy-turn" cx="50" cy="50" r="55" fill="none" stroke={c} strokeWidth="1" strokeDasharray="14 5 3 5" />
          {label && <Sign x={43.5} y={96} text={label.slice(0, 1)} c={c} />}
        </>
      )}
    </svg>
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
  const tier = CYBER_LOOKS[tierIndex] ? tierIndex : CYBER_LOOKS.length - 1;
  const look = CYBER_LOOKS[tier];
  const level = TIER_RARITY[tier];
  const rgb = STYLE[level];
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const tag = getGachaFrameMeta("cyber", tier)?.kanji ?? "";
  const fade = "radial-gradient(closest-side, #000 72%, transparent 100%)";

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} data-rank-tier={tier} data-rank-side="cyber">
      <style>{CSS}</style>

      {level === 6 && !compact && (
        <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "-30%", maskImage: fade, WebkitMaskImage: fade }}>
          <div className="absolute" style={{ inset: "18.75%" }}>
            <TokyoAura colors={look.colors} strength={0.9} speed={1} grade={tier / (CYBER_LOOKS.length - 1)} />
          </div>
        </div>
      )}

      <Shape level={level} rgb={rgb} tag={tag} compact={compact} />

      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full" style={{ background: `rgb(${rgb})`, boxShadow: `0 0 ${compact ? 4 : 8}px rgba(${rgb},0.6)` }} />

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "#070a16" }}>
        {children}
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;