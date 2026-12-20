"use client";

import type { CSSProperties, ReactNode } from "react";
import TokyoAura from "@/components/TokyoAura";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — TOKYO MALAM.
// Neon di tengah hujan: torii menyala, matahari terbit bergaris, skyline dengan papan kanji
// vertikal, lampion chochin, stempel hanko, topeng kitsune hologram, kelopak sakura neon.
// Lapisan WebGL ada di TokyoAura (terowongan torii, skyline, cincin katakana, jejak lampu, siklus OVERDRIVE);
// di sini hanya cincin, papan, lampion, hanko, dan topeng (DOM/SVG).
// TokyoAura mengirim --cp-surge (0..1) ke root frame tiap BOOM, dan semua elemen ".cp-react" ikut menyala.
// Hanya didapat dari Gacha. Tiap tier naik dari neon tipis sampai "dewa kota" penuh.
// ---------------------------------------------------------------------------
export type CyberLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  prism: boolean;
  ticks: number;
  /** Jumlah papan neon vertikal di sisi frame (0-2). */
  signs: 0 | 1 | 2;
  lantern: boolean;
  hanko: boolean;
  kitsune: boolean;
};

const L = (
  colors: [string, string, string],
  thickness: [number, number],
  aura: number,
  ticks: number,
  signs: 0 | 1 | 2,
  extra: Partial<Pick<CyberLook, "prism" | "lantern" | "hanko" | "kitsune">> = {},
): CyberLook => ({ colors, thickness, aura, ticks, signs, prism: false, lantern: false, hanko: false, kitsune: false, ...extra });

export const CYBER_LOOKS: CyberLook[] = [
  // 0: polos (belum punya aura)
  L(["120,130,160", "170,180,210", "220,230,255"], [1.5, 3], 0, 0, 0),
  // 1-4 rare
  L(["0,225,255", "70,120,255", "220,250,255"], [2, 4], 0.35, 6, 0),
  L(["0,255,210", "0,170,255", "230,255,255"], [2, 4.5], 0.45, 8, 1, { lantern: true }),
  L(["90,140,255", "255,60,210", "235,240,255"], [2, 5], 0.55, 10, 1, { lantern: true }),
  L(["255,45,190", "0,225,255", "255,240,255"], [2.5, 5.5], 0.7, 12, 2, { lantern: true }),
  // 5-7 epic
  L(["0,240,200", "130,255,60", "230,255,245"], [2.5, 6], 0.82, 14, 2, { lantern: true, hanko: true }),
  L(["255,170,30", "255,70,40", "255,245,210"], [2.5, 6], 0.92, 16, 2, { lantern: true, hanko: true, kitsune: true }),
  L(["0,230,255", "150,80,255", "235,250,255"], [3, 6.5], 1.02, 18, 2, { lantern: true, hanko: true, kitsune: true }),
  // 8-10 mythic
  L(["255,60,120", "255,190,60", "255,245,235"], [3, 7], 1.1, 20, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
  L(["250,240,80", "0,210,255", "255,255,240"], [3, 7], 1.16, 22, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
  L(["0,240,255", "255,55,210", "255,255,255"], [3, 7.5], 1.22, 24, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
  // 11-13 legendary
  L(["120,90,255", "0,230,255", "245,240,255"], [3, 7.5], 1.26, 24, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
  L(["255,40,80", "255,150,30", "255,245,230"], [3, 8], 1.3, 28, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
  L(["0,225,255", "255,70,210", "255,230,150"], [3, 8.5], 1.35, 32, 2, { lantern: true, hanko: true, kitsune: true, prism: true }),
];

const SIGN_TEXT = ["電脳", "夜街", "新宿", "渋谷", "電光", "魂"];

const CYBER_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-still .rf-a-spin, .rf-still [class*="cp-"] { animation-play-state: paused !important; }
@keyframes cp-scan { 0% { transform: translateY(0); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateY(560%); opacity: 0; } }
@keyframes cp-hue { to { filter: hue-rotate(360deg); } }
@keyframes cp-flicker { 0%, 100% { opacity: 1; } 41% { opacity: 1; } 42% { opacity: 0.35; } 44% { opacity: 1; } 47% { opacity: 0.5; } 49% { opacity: 1; } 83% { opacity: 0.9; } 85% { opacity: 0.3; } 87% { opacity: 1; } }
@keyframes cp-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes cp-glow { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
@keyframes cp-hanko { 0%, 100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(-6deg) scale(1.06); } }
@keyframes cp-mask { 0%, 100% { opacity: 0.55; transform: translateY(0); } 50% { opacity: 0.9; transform: translateY(-2%); } }
.cp-scan { animation: cp-scan 3.8s linear infinite; }
.cp-hue { animation: cp-hue 9s linear infinite; }
.cp-flicker { animation: cp-flicker 3.6s linear infinite; }
.cp-sway { animation: cp-sway 4.2s ease-in-out infinite; transform-origin: 50% 0%; }
.cp-glow { animation: cp-glow 2.4s ease-in-out infinite; }
.cp-hanko { animation: cp-hanko 3.4s ease-in-out infinite; }
.cp-mask { animation: cp-mask 5s ease-in-out infinite; }
.cp-react { filter: brightness(calc(1 + var(--cp-surge, 0) * 0.9)) saturate(calc(1 + var(--cp-surge, 0) * 0.4)); }
@media (prefers-reduced-motion: reduce) { .rf-a-spin, [class*="cp-"] { animation: none !important; } }
`;

function polar(r: number, a: number) {
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
}

/** Gerigi + cincin segmen tipis di luar bingkai (nuansa HUD). */
function CyberTicks({ c1, c2, count }: { c1: string; c2: string; count: number }) {
  if (count <= 0) return null;
  const lines = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 4 === 0;
    const [x1, y1] = polar(long ? 43 : 44.5, a);
    const [x2, y2] = polar(47, a);
    return (
      <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgb(${long ? c1 : c2})`} strokeWidth={long ? 0.9 : 0.5} opacity={long ? 0.95 : 0.7} />
    );
  });
  return (
    <svg viewBox="0 0 100 100" className="rf-a-spin rf-a-rev pointer-events-none absolute inset-[-8%] h-[116%] w-[116%]" style={{ animationDuration: "60s" }} aria-hidden="true">
      {lines}
    </svg>
  );
}

/** Papan neon vertikal bertulisan kanji, berkedip seperti papan toko di Shinjuku. */
function CyberSigns({ c1, c2, tierIndex, tag, count }: { c1: string; c2: string; tierIndex: number; tag: string; count: number }) {
  if (count <= 0) return null;
  const items = [
    { side: "left", text: tag || SIGN_TEXT[tierIndex % SIGN_TEXT.length], color: c1, delay: "0s", top: "12%" },
    { side: "right", text: SIGN_TEXT[(tierIndex + 2) % SIGN_TEXT.length], color: c2, delay: "1.3s", top: "44%" },
  ].slice(0, count);
  return (
    <>
      {items.map((s) => (
        <span
          key={s.side}
          aria-hidden="true"
          className="cp-flicker cp-react pointer-events-none absolute select-none font-bold"
          style={{
            [s.side]: "-17%",
            top: s.top,
            writingMode: "vertical-rl",
            fontSize: "clamp(8px, 11%, 15px)",
            lineHeight: 1.05,
            letterSpacing: "0.06em",
            padding: "0.25em 0.18em",
            color: "#fff",
            border: `1px solid rgb(${s.color})`,
            borderRadius: 2,
            background: `rgba(${s.color},0.14)`,
            textShadow: `0 0 3px rgb(${s.color}), 0 0 8px rgb(${s.color}), 0 0 14px rgba(${s.color},0.8)`,
            boxShadow: `0 0 6px rgba(${s.color},0.7), inset 0 0 5px rgba(${s.color},0.4)`,
            animationDelay: s.delay,
          } as CSSProperties}
        >
          {s.text}
        </span>
      ))}
    </>
  );
}

/** Lampion chochin: bergoyang, menyala hangat dengan garis rusuk. */
function CyberLantern({ c1, c2 }: { c1: string; c2: string }) {
  return (
    <div aria-hidden="true" className="cp-sway cp-react pointer-events-none absolute" style={{ right: "-10%", top: "-14%", width: "20%", height: "30%" }}>
      <svg viewBox="0 0 40 60" className="h-full w-full overflow-visible">
        <line x1="20" y1="0" x2="20" y2="9" stroke={`rgb(${c2})`} strokeWidth="1.2" />
        <rect x="13" y="8" width="14" height="4" rx="1" fill="#14192e" stroke={`rgb(${c1})`} strokeWidth="1" />
        <ellipse cx="20" cy="31" rx="15" ry="19" className="cp-glow" fill={`rgba(${c2},0.28)`} stroke={`rgb(${c2})`} strokeWidth="1.4" style={{ filter: `drop-shadow(0 0 5px rgb(${c2}))` }} />
        {[-8, -3, 3, 8].map((dy) => (
          <path key={dy} d={`M${20 - 15 * Math.sqrt(1 - (dy / 19) ** 2) * 1} ${31 + dy} Q20 ${31 + dy + 3} ${20 + 15 * Math.sqrt(1 - (dy / 19) ** 2)} ${31 + dy}`} fill="none" stroke={`rgb(${c1})`} strokeWidth="0.8" opacity="0.9" />
        ))}
        <rect x="13" y="49" width="14" height="4" rx="1" fill="#14192e" stroke={`rgb(${c1})`} strokeWidth="1" />
        <line x1="20" y1="53" x2="20" y2="59" stroke={`rgb(${c2})`} strokeWidth="1.2" />
        <text x="20" y="35" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" style={{ filter: `drop-shadow(0 0 3px rgb(${c1}))` }}>夜</text>
      </svg>
    </div>
  );
}

/** Stempel hanko merah dengan kanji pangkat. */
function CyberHanko({ text, c3 }: { text: string; c3: string }) {
  return (
    <span
      aria-hidden="true"
      className="cp-hanko cp-react pointer-events-none absolute flex select-none items-center justify-center font-bold"
      style={{
        left: "-6%",
        bottom: "-6%",
        width: "26%",
        aspectRatio: "1",
        fontSize: "clamp(7px, 12%, 15px)",
        color: "#fff2f0",
        background: "linear-gradient(135deg, #ff2a4a, #c3102e)",
        border: "1.5px solid rgba(255,235,230,0.8)",
        borderRadius: 3,
        boxShadow: `0 0 8px rgba(255,40,80,0.8), 0 0 14px rgba(${c3},0.35), inset 0 0 4px rgba(0,0,0,0.35)`,
        textShadow: "0 0 3px rgba(255,255,255,0.7)",
        writingMode: "vertical-rl",
        lineHeight: 1,
      }}
    >
      {text}
    </span>
  );
}

/** Topeng kitsune hologram samar di belakang avatar (menggantikan oni lama). */
function CyberKitsune({ c1, c2 }: { c1: string; c2: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="cp-mask cp-react pointer-events-none absolute left-1/2 top-[-34%] h-[46%] w-[46%] -translate-x-1/2 overflow-visible">
      <g fill="none" stroke={`rgb(${c2})`} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px rgb(${c2}))` }}>
        <path d="M18 8 L30 36 L50 30 L70 36 L82 8 L86 46 Q86 70 66 84 L50 96 L34 84 Q14 70 14 46 Z" />
        <path d="M32 50 Q40 44 46 54" stroke={`rgb(${c1})`} />
        <path d="M68 50 Q60 44 54 54" stroke={`rgb(${c1})`} />
        <path d="M50 58 L50 80" />
        <path d="M30 70 Q40 78 50 80 Q60 78 70 70" stroke={`rgb(${c1})`} />
        <path d="M22 60 L30 58 M22 66 L31 64 M78 60 L70 58 M78 66 L69 64" opacity="0.8" />
      </g>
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
  const look = CYBER_LOOKS[tierIndex] ?? CYBER_LOOKS[CYBER_LOOKS.length - 1];
  const [c1, c2, c3] = look.colors;
  const thickness = compact ? look.thickness[0] : look.thickness[1];
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#7d86a8,#c7d0f0)"
      : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const tag = getGachaFrameMeta("cyber", tierIndex)?.kanji ?? "";
  const backgroundGlow = (0.06 + look.aura * 0.05).toFixed(2);
  const rootStyle = { "--rf-c": c1, "--cp-c": c1, "--cp-a": c2, "--cp-h": c3 } as CSSProperties;

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} style={rootStyle} data-rank-tier={tierIndex} data-rank-side="cyber">
      <style>{CYBER_FRAME_CSS}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{ inset: "-18%", background: `radial-gradient(circle, rgba(${c1},${backgroundGlow}) 0%, rgba(${c2},0.04) 44%, transparent 68%)` }}
      />

      {/* Aura Tokyo malam (WebGL2): torii, matahari, skyline, hujan, huruf, sakura, HUD, glitch. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <TokyoAura
            colors={look.colors}
            strength={(0.5 + look.aura * 0.85) * (compact ? 0.88 : 1)}
            speed={0.85 + look.aura * 0.28}
            grade={tierIndex / (CYBER_LOOKS.length - 1)}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "cp-hue" : "")}>
        {look.kitsune && !compact && <CyberKitsune c1={c1} c2={c2} />}
        <CyberTicks c1={c1} c2={c2} count={look.ticks} />
        {tierIndex > 0 && (
          <div
            className="rf-a-spin absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(from 0deg, transparent 0 10%, rgba(${c1},0.85) 22% 24%, transparent 24% 48%, rgba(${c2},0.8) 48% 50%, transparent 50% 100%)`,
              WebkitMaskImage: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))",
              maskImage: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))",
              opacity: 0.9,
              animationDuration: "11s",
            }}
          />
        )}
      </div>

      {!compact && <CyberSigns c1={c1} c2={c2} tierIndex={tierIndex} tag={tag} count={look.signs} />}
      {look.lantern && !compact && <CyberLantern c1={c1} c2={c2} />}
      {look.hanko && !compact && tag && <CyberHanko text={tag.slice(0, 2)} c3={c3} />}

      <span
        aria-hidden="true"
        className="rf-ring rf-a-spin cp-react pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: ring,
          animationDuration: `${Math.max(5, 10 - tierIndex * 0.35)}s`,
          boxShadow: `0 0 calc(${compact ? 4 : 7}px + var(--cp-surge, 0) * ${compact ? 8 : 16}px) rgba(${c1},calc(0.5 + var(--cp-surge, 0) * 0.45)), 0 0 calc(${compact ? 9 : 15}px + var(--cp-surge, 0) * ${compact ? 14 : 30}px) rgba(${c2},calc(0.18 + var(--cp-surge, 0) * 0.35))`,
        }}
      />

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "radial-gradient(circle at 50% 35%, #16203a, #04060f 78%)" }}>
        {children}
        <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 4px)" }} />
        {tierIndex > 0 && (
          <div
            className="cp-scan pointer-events-none absolute inset-x-0"
            style={{ height: "30%", top: "-30%", background: `linear-gradient(180deg, transparent, rgba(${c1},${tierIndex >= 5 ? 0.26 : 0.18}), transparent)` }}
          />
        )}
        <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.45)` }} />
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;