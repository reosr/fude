"use client";

import type { CSSProperties, ReactNode } from "react";
import TokyoAura from "@/components/TokyoAura";
import SpiritOrbs from "@/components/SpiritOrbs";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — NEO-TOKYO // 電脳都市.
// Cyberpunk Jepang modern: papan kanji neon Shinjuku/Shibuya/Akihabara, mesin minuman neon,
// holo-kitsune, kurung sudut HUD, sayap data, dan cincin HUD. Lapisan WebGL2 di TokyoAura
// menghidupkan kota yang sama: skyline padat, Shinkansen maglev, holo-koi raksasa, torii digital,
// naga neon, hujan data, kelopak sakura, partikel instanced, bloom HDR + streak anamorfik, dan
// siklus OVERDRIVE dengan refraksi shockwave serta glitch slice.
// TokyoAura mengirim --cp-surge (0..1) ke root frame tiap BOOM, dan semua elemen ".cp-react" ikut menyala.
// Hanya didapat dari Gacha. Tiap RARITY punya identitas visual sendiri (bukan sekadar lebih terang):
//   rare (1-4)   : neon tipis, papan 0-1, mesin minuman neon
//   epic (5-7)   : + cincin putus-putus, kurung HUD, hanko, topeng kitsune, 2 papan, holo-koi & kereta maglev
//   mythic (8-10): + satelit kanji mengorbit, prisma pelangi, bingkai lebih tebal, grid holografik & busur HUD
//   legend (11-13): + mahkota sinar matahari terbit, halo HUD, dua orbit satelit, 3-4 papan, naga WebGL,
//                   sayap data bersudut (gelap, bertepi neon), cincin gyro miring, orb roh (SpiritOrbs).
//                   Cahayanya sengaja diredam supaya siluet dan detail terbaca; kelangkaan datang dari bentuk.
// Indeks tier 5 / 8 / 11 sebagai awal rarity juga dipakai TokyoAura (T_EPIC / T_MYTHIC / T_LEG).
// ---------------------------------------------------------------------------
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

const SIGN_TEXT = ["電脳", "新宿", "渋谷", "秋葉原", "ネオン", "カラオケ", "ラーメン", "夜行", "東京", "未来"];
const SIGN_TAGS = ["NEO", "24H", "LIVE", "OPEN"];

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
@keyframes cp-halo { 0%, 100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.035); } }
@keyframes cp-crown { 0%, 100% { opacity: 0.65; } 50% { opacity: 1; } }
@keyframes cp-wing { 0%, 100% { transform: rotate(-2.5deg) scaleY(1); } 50% { transform: rotate(3.5deg) scaleY(0.96); } }
@keyframes cp-mask { 0%, 100% { opacity: 0.55; transform: translateY(0); } 50% { opacity: 0.9; transform: translateY(-2%); } }
.cp-scan { animation: cp-scan 3.8s linear infinite; }
.cp-hue { animation: cp-hue 9s linear infinite; }
.cp-flicker { animation: cp-flicker 3.6s linear infinite; }
.cp-sway { animation: cp-sway 4.2s ease-in-out infinite; transform-origin: 50% 0%; }
.cp-glow { animation: cp-glow 2.4s ease-in-out infinite; }
.cp-hanko { animation: cp-hanko 3.4s ease-in-out infinite; }
.cp-mask { animation: cp-mask 5s ease-in-out infinite; }
.cp-halo { animation: cp-halo 2.6s ease-in-out infinite; }
.cp-wing { transform-origin: 100% 57%; animation: cp-wing 4.6s ease-in-out infinite; }
.cp-crown { animation: cp-crown 1.8s ease-in-out infinite; }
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

/** Papan neon vertikal bertulisan kanji, berkedip seperti papan toko di Shinjuku/Shibuya. */
function CyberSigns({ c1, c2, tierIndex, tag, count }: { c1: string; c2: string; tierIndex: number; tag: string; count: number }) {
  if (count <= 0) return null;
  const items = ([
    { side: "left", text: tag || SIGN_TEXT[tierIndex % SIGN_TEXT.length], color: c1, delay: "0s", top: "10%" },
    { side: "right", text: SIGN_TEXT[(tierIndex + 1) % SIGN_TEXT.length], color: c2, delay: "1.3s", top: "42%" },
    { side: "left", text: SIGN_TEXT[(tierIndex + 3) % SIGN_TEXT.length], color: c2, delay: "0.7s", top: "57%" },
    { side: "right", text: SIGN_TEXT[(tierIndex + 5) % SIGN_TEXT.length], color: c1, delay: "2.1s", top: "5%" },
  ] as { side: "left" | "right"; text: string; color: string; delay: string; top: string }[]).slice(0, count);
  return (
    <>
      {items.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="cp-flicker cp-react pointer-events-none absolute flex select-none flex-col items-center gap-[0.22em]"
          style={{ [s.side]: "-19.5%", top: s.top, animationDelay: s.delay } as CSSProperties}
        >
          <span
            style={{
              fontSize: "clamp(5px, 6%, 9px)",
              letterSpacing: "0.14em",
              fontWeight: 700,
              fontFamily: "ui-monospace, monospace",
              color: `rgb(${s.color})`,
              textShadow: `0 0 4px rgb(${s.color})`,
              whiteSpace: "nowrap",
            }}
          >
            {SIGN_TAGS[i % SIGN_TAGS.length]}
          </span>
          <span
            className="font-bold"
            style={{
              writingMode: "vertical-rl",
              fontSize: "clamp(10px, 11%, 18px)",
              lineHeight: 1,
              letterSpacing: "0.08em",
              padding: "0.34em 0.22em",
              color: "#fff",
              border: `1px solid rgb(${s.color})`,
              borderRadius: 2,
              background: `linear-gradient(180deg, rgba(5,9,24,0.94), rgba(${s.color},0.22))`,
              textShadow: `0 0 3px rgb(${s.color}), 0 0 9px rgb(${s.color})`,
              boxShadow: `0 0 0 1px rgba(0,0,0,0.55), 0 0 8px rgba(${s.color},0.7), inset 0 0 7px rgba(${s.color},0.38)`,
            }}
          >
            {s.text}
          </span>
          <span style={{ width: "4px", height: "4px", borderRadius: 99, background: `rgb(${s.color})`, boxShadow: `0 0 6px rgb(${s.color})` }} />
        </span>
      ))}
    </>
  );
}

/** Mesin minuman neon (jidosha hanbaiki) di sudut kanan atas: ikon jalanan Tokyo modern. */
function CyberVending({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  const cans = [c1, c2, c3];
  return (
    <div aria-hidden="true" className="cp-sway cp-react pointer-events-none absolute" style={{ right: "-11%", top: "-10%", width: "22%", height: "36%" }}>
      <svg viewBox="0 0 46 74" className="h-full w-full overflow-visible">
        <line x1="23" y1="0" x2="23" y2="7" stroke={`rgb(${c2})`} strokeWidth="1.1" />
        <circle cx="23" cy="7" r="1.7" fill={`rgb(${c2})`} className="cp-glow" style={{ filter: `drop-shadow(0 0 3px rgb(${c2}))` }} />
        <rect x="5" y="10" width="36" height="60" rx="3.5" fill="#050916" fillOpacity="0.96" stroke={`rgb(${c1})`} strokeWidth="1.5" style={{ filter: `drop-shadow(0 0 5px rgba(${c1},0.8))` }} />
        <rect x="9" y="14" width="28" height="7" rx="1.2" fill={`rgba(${c2},0.25)`} stroke={`rgb(${c2})`} strokeWidth="0.8" />
        <text x="23" y="19.6" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="#fff" letterSpacing="0.6" style={{ filter: `drop-shadow(0 0 2px rgb(${c2}))` }}>DRINK</text>
        <rect x="9" y="24" width="28" height="27" rx="1.5" fill={`rgba(${c1},0.1)`} stroke={`rgba(${c3},0.55)`} strokeWidth="0.7" />
        {[0, 1, 2].map((row) => (
          <g key={row}>
            {[0, 1, 2, 3].map((col) => {
              const cc = cans[(row + col) % 3];
              return <rect key={col} x={11.2 + col * 6.4} y={26.5 + row * 8.2} width="3.9" height="5.6" rx="1" fill={`rgba(${cc},0.84)`} className="cp-glow" style={{ filter: `drop-shadow(0 0 2px rgb(${cc}))`, animationDelay: `${(row + col) * 0.35}s` }} />;
            })}
          </g>
        ))}
        <rect x="9" y="53.5" width="28" height="6" rx="1" fill={`rgba(${c3},0.16)`} stroke={`rgba(${c3},0.7)`} strokeWidth="0.6" />
        <text x="23" y="58" textAnchor="middle" fontSize="4" fontWeight="700" fill={`rgb(${c3})`}>100円</text>
        <rect x="12" y="62" width="22" height="3.4" rx="1.2" fill="#02040b" stroke={`rgba(${c1},0.7)`} strokeWidth="0.6" />
        <circle cx="30.5" cy="63.7" r="0.9" fill={`rgb(${c1})`} className="cp-glow" />
        <line x1="5" y1="70" x2="41" y2="70" stroke={`rgba(${c2},0.7)`} strokeWidth="0.8" />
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

/** Topeng kitsune hologram dengan sirkuit HUD di belakang avatar. */
function CyberKitsune({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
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
      <g fill="none" stroke={`rgba(${c1},0.72)`} strokeWidth="0.9" strokeLinecap="square">
        <path d="M15 42 L5 36 L5 25 L9 21" />
        <path d="M85 42 L95 36 L95 25 L91 21" />
        <path d="M23 65 L13 71 L13 86" />
        <path d="M77 65 L87 71 L87 86" />
      </g>
      <g fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }}>
        <circle cx="9" cy="21" r="1.3" />
        <circle cx="91" cy="21" r="1.3" />
        <circle cx="13" cy="86" r="1.3" />
        <circle cx="87" cy="86" r="1.3" />
      </g>
      <text x="50" y="13.5" textAnchor="middle" fontSize="4.4" fontWeight="700" letterSpacing="1.3" fill={`rgb(${c3})`} fontFamily="ui-monospace, monospace" opacity="0.9">HOLO-04</text>
    </svg>
  );
}

/** Cincin putus-putus berputar di luar gerigi (epic+). */
function CyberDash({ c2, c3, strong }: { c2: string; c3: string; strong: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="rf-a-spin cp-react pointer-events-none absolute inset-[-14%] h-[128%] w-[128%]" style={{ animationDuration: "26s" }} aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" stroke={`rgb(${c2})`} strokeWidth="0.7" strokeDasharray="6 3 1.5 3" opacity="0.85" style={{ filter: `drop-shadow(0 0 2px rgb(${c2}))` }} />
      {strong && <circle cx="50" cy="50" r="45.6" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.35" strokeDasharray="1 4" opacity="0.8" />}
    </svg>
  );
}

const ORBIT_GLYPHS = ["電", "脳", "夜", "街", "光", "魂", "鬼", "狐", "龍", "刃", "零", "神", "影", "闇", "雷", "武", "力", "新"];

/** Satelit kanji: belah ketupat neon yang mengorbit; glyph dilawan putarannya supaya tetap tegak. */
function CyberOrbit({ c1, c2, count, pad, seconds, reverse, seed }: { c1: string; c2: string; count: number; pad: number; seconds: number; reverse: boolean; seed: number }) {
  if (count <= 0) return null;
  const nodes = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const [x, y] = polar(50, a);
    const col = i % 2 === 0 ? c1 : c2;
    return (
      <svg
        key={i}
        viewBox="0 0 20 20"
        className="absolute overflow-visible"
        style={{ left: `${x}%`, top: `${y}%`, width: "13%", height: "13%", transform: "translate(-50%,-50%)" }}
      >
        <g className={"rf-a-spin " + (reverse ? "" : "rf-a-rev")} style={{ animationDuration: `${seconds}s`, transformBox: "fill-box", transformOrigin: "center" }}>
          <path d="M10 1 L19 10 L10 19 L1 10 Z" fill={`rgba(${col},0.18)`} stroke={`rgb(${col})`} strokeWidth="1.1" style={{ filter: `drop-shadow(0 0 2.5px rgb(${col}))` }} />
          <text x="10" y="14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" style={{ filter: `drop-shadow(0 0 2px rgb(${col}))` }}>
            {ORBIT_GLYPHS[(i * 5 + seed) % ORBIT_GLYPHS.length]}
          </text>
        </g>
      </svg>
    );
  });
  return (
    <div aria-hidden="true" className={"rf-a-spin cp-react pointer-events-none absolute " + (reverse ? "rf-a-rev" : "")} style={{ inset: `-${pad}%`, animationDuration: `${seconds}s` }}>
      {nodes}
    </div>
  );
}

/** Mahkota 16 sinar matahari terbit (legendary): berputar pelan, berdenyut, menyala saat BOOM. */
function CyberCrown({ c1, c3 }: { c1: string; c3: string }) {
  const count = 16;
  const rays = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 2 === 0;
    const half = (Math.PI / count) * (long ? 0.42 : 0.3);
    const [bx1, by1] = polar(38, a - half);
    const [bx2, by2] = polar(38, a + half);
    const [tx, ty] = polar(long ? 47 : 42, a);
    return <polygon key={i} points={`${bx1.toFixed(2)},${by1.toFixed(2)} ${tx.toFixed(2)},${ty.toFixed(2)} ${bx2.toFixed(2)},${by2.toFixed(2)}`} fill={`rgba(${long ? c3 : c1},${long ? 0.4 : 0.28})`} stroke={`rgb(${long ? c3 : c1})`} strokeWidth="0.25" />;
  });
  return (
    <svg viewBox="0 0 100 100" className="rf-a-spin cp-react pointer-events-none absolute inset-[-20%] h-[140%] w-[140%]" style={{ animationDuration: "48s" }} aria-hidden="true">
      <g className="cp-crown" style={{ filter: `drop-shadow(0 0 3px rgb(${c3}))` }}>{rays}</g>
    </svg>
  );
}

/** Halo HUD berdenyut di belakang bingkai (legendary): cincin tersegmen + penanda arah + label Tokyo. */
function CyberHalo({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  return (
    <div aria-hidden="true" className="cp-halo cp-react pointer-events-none absolute" style={{ inset: "-14%" }}>
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <g fill="none" transform="rotate(-90 60 60)">
          <circle cx="60" cy="60" r="54" stroke={`rgba(${c3},0.55)`} strokeWidth="0.8" strokeDasharray="44 8 4 8" />
          <circle cx="60" cy="60" r="50" stroke={`rgba(${c1},0.68)`} strokeWidth="1.4" strokeDasharray="14 6" style={{ filter: `drop-shadow(0 0 3px rgb(${c1}))` }} />
          <circle cx="60" cy="60" r="46.5" stroke={`rgba(${c2},0.48)`} strokeWidth="0.5" strokeDasharray="1.5 4" />
        </g>
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <path d="M60 6 L64 11 L60 16 L56 11 Z" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 3px rgb(${c3}))` }} />
          </g>
        ))}
        <text x="60" y="59" textAnchor="middle" fontSize="3.4" fontWeight="700" letterSpacing="1.5" fill={`rgba(${c3},0.85)`} fontFamily="ui-monospace, monospace">NEO // TOKYO</text>
      </svg>
    </div>
  );
}

/** Kurung sudut HUD + label koordinat ala overlay kamera Tokyo (epic+). */
function CyberCorners({ c2, c3, label }: { c2: string; c3: string; label: string }) {
  const corners: { pos: CSSProperties; edges: CSSProperties; color: string }[] = [
    { pos: { left: "-13%", top: "-12%" }, edges: { borderLeftWidth: 2, borderTopWidth: 2 }, color: c3 },
    { pos: { right: "-13%", top: "-12%" }, edges: { borderRightWidth: 2, borderTopWidth: 2 }, color: c2 },
    { pos: { left: "-13%", bottom: "-10%" }, edges: { borderLeftWidth: 2, borderBottomWidth: 2 }, color: c2 },
    { pos: { right: "-13%", bottom: "-10%" }, edges: { borderRightWidth: 2, borderBottomWidth: 2 }, color: c3 },
  ];
  return (
    <div aria-hidden="true" className="cp-react pointer-events-none absolute inset-0">
      {corners.map((c, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            width: "9%",
            height: "9%",
            borderStyle: "solid",
            borderColor: `rgb(${c.color})`,
            opacity: 0.85,
            filter: `drop-shadow(0 0 3px rgb(${c.color}))`,
            ...c.pos,
            ...c.edges,
          }}
        />
      ))}
      <span
        className="absolute select-none font-bold"
        style={{
          right: "-15%",
          bottom: "-7.5%",
          fontSize: "clamp(5px, 6%, 8px)",
          letterSpacing: "0.12em",
          color: `rgb(${c3})`,
          fontFamily: "ui-monospace, monospace",
          textShadow: `0 0 5px rgb(${c3})`,
          whiteSpace: "nowrap",
        }}
      >
        {label ? `${label} // NEO-TOKYO` : "NEO-TOKYO // 09"}
      </span>
    </div>
  );
}

// Ujung bilah sayap kiri pada kotak 100x80; pangkal sayap di (100,46).
const CYBER_WING_TIPS: [number, number][] = [[2, 6], [1, 22], [6, 38], [14, 53], [26, 66]];

/** Sepasang sayap hologram bersudut: bilah gelap pekat bertepi neon dan urat putus-putus, mengepak pelan. */
function CyberWingPair({ c1, c2, c3, tips, width, top, tilt }: { c1: string; c2: string; c3: string; tips: [number, number][]; width: number; top: string; tilt: number }) {
  const f = (n: number) => n.toFixed(1);
  const blade = ([tx, ty]: [number, number]) => {
    const dx = tx - 100;
    const dy = ty - 46;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const bx = 100 + dx * 0.42;
    const by = 46 + dy * 0.42;
    const w = 2.6 + len * 0.05;
    return `M100 46 L${f(bx + nx * w)} ${f(by + ny * w)} L${f(tx)} ${f(ty)} L${f(bx - nx * w * 0.6)} ${f(by - ny * w * 0.6)} Z`;
  };
  const lead = tips[0];
  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="absolute"
          style={{
            ...(mirror ? { right: `${-(width - 10)}%` } : { left: `${-(width - 10)}%` }),
            top,
            width: `${width}%`,
            height: `${width * 0.8}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
          }}
        >
          <span className="absolute inset-0" style={{ transformOrigin: "100% 57%", transform: `rotate(${tilt}deg)` }}>
            <svg viewBox="0 0 100 80" className="cp-wing absolute inset-0 h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c2},0.5))` }}>
              {tips.map((tip, i) => (
                <path key={i} d={blade(tip)} fill="#060a1a" fillOpacity="0.94" stroke={`rgba(${i % 2 ? c1 : c2},0.9)`} strokeWidth="0.9" strokeLinejoin="miter" />
              ))}
              {tips.map(([tx, ty], i) => (
                <path key={`v${i}`} d={`M100 47 L${f(tx + 6)} ${f(ty)}`} stroke={`rgba(${c1},0.55)`} strokeWidth="0.6" strokeDasharray="2 2" strokeLinecap="round" />
              ))}
              {/* tulang depan sayap dengan dua sendi menyala */}
              <path d={`M100 46 L${lead[0] + 4} ${lead[1] + 2}`} stroke={`rgb(${c3})`} strokeOpacity="0.85" strokeWidth="1" strokeLinecap="round" />
              {[0.35, 0.7].map((k) => (
                <circle key={k} cx={f(100 + (lead[0] - 100) * k)} cy={f(46 + (lead[1] - 46) * k)} r="1.5" fill={`rgb(${c3})`} />
              ))}
            </svg>
          </span>
        </span>
      ))}
    </>
  );
}

/** Sayap hologram. level 1 kecil, 2 besar, 3 menambah sepasang sayap bawah yang lebih kecil. */
function CyberWings({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 | 3 }) {
  return (
    <div aria-hidden="true" className="cp-react pointer-events-none absolute inset-0">
      {level === 3 && <CyberWingPair c1={c1} c2={c2} c3={c3} tips={CYBER_WING_TIPS.slice(1, 4)} width={34} top="30%" tilt={-28} />}
      <CyberWingPair
        c1={c1}
        c2={c2}
        c3={c3}
        tips={level === 1 ? CYBER_WING_TIPS.slice(1, 5) : CYBER_WING_TIPS}
        width={level === 1 ? 38 : 46}
        top="6%"
        tilt={0}
      />
    </div>
  );
}

/** Cincin gyro: elips miring yang berputar pelan di belakang foto, dua cincin saling berlawanan arah. */
function CyberGyro({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const rings = [
    { ry: 34, color: c2, seconds: 52, reverse: false, start: -24, nodes: 3 },
    { ry: 46, color: c1, seconds: 70, reverse: true, start: 32, nodes: 4 },
  ].slice(0, level);
  return (
    <>
      {rings.map((r, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={"rf-a-spin cp-react pointer-events-none absolute " + (r.reverse ? "rf-a-rev" : "")}
          style={{ inset: "-24%", animationDuration: `${r.seconds}s` }}
        >
          <svg viewBox="-100 -100 200 200" className="h-full w-full overflow-visible" style={{ transform: `rotate(${r.start}deg)`, filter: `drop-shadow(0 0 2.5px rgba(${r.color},0.55))` }}>
            <ellipse rx="96" ry={r.ry} fill="none" stroke={`rgba(${r.color},0.8)`} strokeWidth="0.9" />
            <ellipse rx="91" ry={r.ry - 5} fill="none" stroke={`rgba(${c3},0.5)`} strokeWidth="0.6" strokeDasharray="1.5 5" />
            {Array.from({ length: r.nodes }, (_, n) => {
              const a = (n / r.nodes) * Math.PI * 2 + 0.6;
              const x = Math.cos(a) * 96;
              const y = Math.sin(a) * r.ry;
              return <path key={n} d={`M${x.toFixed(1)} ${(y - 4.2).toFixed(1)} L${(x + 3.4).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + 4.2).toFixed(1)} L${(x - 3.4).toFixed(1)} ${y.toFixed(1)} Z`} fill={`rgb(${c3})`} stroke={`rgb(${r.color})`} strokeWidth="0.7" />;
            })}
          </svg>
        </div>
      ))}
    </>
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
  // Legendary: putih murni di cincin diganti putih kebiruan yang lebih lembut supaya cincin tidak jadi titik silau.
  const hi = look.rarity >= 4 ? "#dfe8ff" : "#ffffff";
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#7d86a8,#c7d0f0)"
      : look.rarity >= 4
        ? `conic-gradient(from 0deg, ${hi}, rgb(${c3}), rgb(${c1}), ${hi}, rgb(${c2}), rgb(${c3}), rgb(${c1}), rgb(${c3}), ${hi})`
        : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const tag = getGachaFrameMeta("cyber", tierIndex)?.kanji ?? "";
  const backgroundGlow = (look.rarity >= 4 ? 0.1 : 0.05 + look.aura * 0.07).toFixed(2);
  // Kekuatan aura WebGL. Legendary sengaja di bawah mythic (dulu ~2.0, sekarang ~1.25-1.4): ubah LEGEND_POWER_BASE bila ingin lebih terang/redup.
  const LEGEND_POWER_BASE = 1.25;
  const auraPower = look.rarity >= 4 ? LEGEND_POWER_BASE + (look.aura - 1.65) * 0.6 : 0.5 + look.aura * 0.8;
  const rootStyle = { "--rf-c": c1, "--cp-c": c1, "--cp-a": c2, "--cp-h": c3 } as CSSProperties;

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} style={rootStyle} data-rank-tier={tierIndex} data-rank-side="cyber" data-cyber-rarity={CYBER_RARITY_NAMES[look.rarity]}>
      <style>{CYBER_FRAME_CSS}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{ inset: "-18%", background: `radial-gradient(circle, rgba(${c1},${backgroundGlow}) 0%, rgba(${c2},0.04) 44%, transparent 68%)` }}
      />

      {/* Aura Neo-Tokyo (WebGL2): skyline, Shinkansen, holo-koi, torii digital, naga, partikel, bloom HDR, glitch. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <TokyoAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.8 + look.aura * 0.32}
            grade={tierIndex / (CYBER_LOOKS.length - 1)}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "cp-hue" : "")}>
        {look.wings > 0 && !compact && <CyberWings c1={c1} c2={c2} c3={c3} level={look.wings as 1 | 2 | 3} />}
        {look.gyro > 0 && !compact && <CyberGyro c1={c1} c2={c2} c3={c3} level={look.gyro as 1 | 2} />}
        {look.kitsune && !compact && <CyberKitsune c1={c1} c2={c2} c3={c3} />}
        <CyberTicks c1={c1} c2={c2} count={look.ticks} />
        {look.dash && <CyberDash c2={c2} c3={c3} strong={look.rarity >= 3} />}
        {look.dash && !compact && <CyberCorners c2={c2} c3={c3} label={tag} />}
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

      {look.halo && !compact && <CyberHalo c1={c1} c2={c2} c3={c3} />}
      {look.crown && !compact && <CyberCrown c1={c1} c3={c3} />}
      {look.orbit > 0 && !compact && (
        <>
          <CyberOrbit c1={c1} c2={c2} count={Math.min(look.orbit, 6)} pad={10} seconds={22} reverse={false} seed={tierIndex} />
          {look.crown && <CyberOrbit c1={c3} c2={c2} count={look.orbit - 2} pad={20} seconds={34} reverse seed={tierIndex + 7} />}
        </>
      )}

      {!compact && <CyberSigns c1={c1} c2={c2} tierIndex={tierIndex} tag={tag} count={look.signs} />}
      {look.lantern && !compact && <CyberVending c1={c1} c2={c2} c3={c3} />}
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

      {look.orbs > 0 && (
        <SpiritOrbs
          kind="light"
          tierIndex={tierIndex}
          count={compact ? Math.min(look.orbs, 3) : look.orbs}
          color={c1}
          accent={c2}
          hot={c3}
          compact={compact}
          prism={look.prism}
          ribbons={0}
        />
      )}

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "radial-gradient(circle at 50% 35%, #121c3c, #03060f 78%)" }}>
        {children}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(${c1},0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(${c2},0.055) 1px, transparent 1px)`,
            backgroundSize: "22px 22px",
            WebkitMaskImage: "radial-gradient(circle, transparent 32%, #000 82%)",
            maskImage: "radial-gradient(circle, transparent 32%, #000 82%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 4px)" }} />
        {tierIndex > 0 && (
          <div
            className="cp-scan pointer-events-none absolute inset-x-0"
            style={{ height: "30%", top: "-30%", background: `linear-gradient(180deg, transparent, rgba(${c1},${look.rarity >= 4 ? 0.14 : tierIndex >= 5 ? 0.26 : 0.18}), transparent)` }}
          />
        )}
        <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.45)` }} />
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;