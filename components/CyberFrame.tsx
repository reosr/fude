"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import KiramekiAura from "@/components/KiramekiAura";
import SpiritOrbs from "@/components/SpiritOrbs";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — KIRAMEKI // 煌: cyberpunk Jepang modern yang megah & mewah.
// Tanpa kota: panggung digital bergaya upacara kuil masa depan —
// mandala krisan emas (kiku) berlapis yang mekar & berputar, naga holo (Ryujin)
// yang melingkari avatar dengan sisik sirkuit, tanduk, kumis, dan mata menyala,
// sinar surgawi (halo) berputar, kelopak sakura holo, kinpaku (lembaran emas),
// cincin kanji holo, iris aperture mecha, kintsugi emas, magatama mengorbit,
// stempel keluarga (mon), sayap/kabuto sirkuit emas, mahkota antena, orb roh.
//
// Lapisan WebGL2 di KiramekiAura menghidupkan dunia yang sama: latar pernis
// malam + asanoha, halo sinar, kiku mandala 3 lapis, Ryujin (2 ekor di legendary),
// kelopak sakura + kinpaku, kanji holo, watermark kanji, iris 18 bilah, kintsugi,
// partikel (bara emas, kelopak, kilau orbit, percikan BOOM), ledakan kanji,
// star flare, shockwave, garis fokus, bloom HDR 2 tingkat, streak anamorfik,
// lensa holo, zoom-blur, refraksi shockwave, glitch slice, film grain.
// KiramekiAura mengirim --cp-surge (0..1) ke root frame tiap OVERDRIVE BOOM;
// semua ".ki-react" menyala dan ".ki-zoom" membesar mengikuti ledakan.
//
// RARITY (indeks tier 0-13; T_EPIC=5 / T_MYTHIC=8 / T_LEG=11 di KiramekiAura):
//   rare   (1-4)  : halo sinar 1 lapis, kiku luar, rim neon, ticks, cincin tipis.
//   epic   (5-7)  : + kiku penuh, naga holo (Ryujin), iris aperture, cincin kanji 12,
//                   kelopak sakura, telemetry, kintsugi, watermark kanji.
//   mythic (8-10) : + kanji emas 16, kintsugi ring, stempel mon, magatama mengorbit,
//                   tategaki, kelopak lebih banyak, prism, busur holo.
//   legend (11-13): + naga kembar (双龍), mahkota antena, sayap sirkuit emas, orb roh,
//                   MEGA BOOM tiap siklus genap.
// ---------------------------------------------------------------------------
export type CyberLook = {
  colors: [string, string, string];
  thickness: [number, number];
  aura: number;
  prism: boolean;
  /** Jumlah gerigi telemetri di luar bingkai. */
  ticks: number;
  /** 0 polos, 1 rare, 2 epic, 3 mythic, 4 legendary. */
  rarity: 0 | 1 | 2 | 3 | 4;
  /** Jumlah kanji pada cincin holo DOM (0, 12, 16). */
  kanji: number;
  /** Level iris aperture (0..2). */
  iris: 0 | 1 | 2;
  /** Level halo sinar surgawi / kiku DOM (0..2). */
  bloom: 0 | 1 | 2;
  /** Level naga holo: 0 tidak ada, 1 satu ekor, 2 satu ekor besar, 3 naga kembar. */
  dragon: 0 | 1 | 2 | 3;
  /** Kurung HUD + label koordinat (epic+). */
  telemetry: boolean;
  /** Teks kanji vertikal (mythic+). */
  vertical: boolean;
  /** Retakan emas kintsugi di sudut (mythic+). */
  kintsugi: boolean;
  /** Stempel mon oktagon dengan simbol tier (mythic+). */
  crest: boolean;
  /** Magatama holo mengorbit (mythic+). */
  magatama: boolean;
  /** Sayap sirkuit emas: 0..3 (legendary). */
  fins: 0 | 1 | 2 | 3;
  /** Mahkota antena: 0..2 (legendary). */
  crown: 0 | 1 | 2;
  /** Busur holo besar di belakang (mythic/legendary). */
  arcs: 0 | 1 | 2;
  /** Orb roh (legendary). */
  orbs: number;
  /** Kelopak sakura holo yang mengorbit (epic+). */
  petals: number;
};

export const CYBER_RARITY_NAMES = ["polos", "rare", "epic", "mythic", "legendary"] as const;

const L = (
  colors: [string, string, string],
  thickness: [number, number],
  aura: number,
  ticks: number,
  extra: Partial<Omit<CyberLook, "colors" | "thickness" | "aura" | "ticks">> = {},
): CyberLook => ({
  colors,
  thickness,
  aura,
  ticks,
  prism: false,
  rarity: 0,
  kanji: 0,
  iris: 0,
  bloom: 0,
  dragon: 0,
  telemetry: false,
  vertical: false,
  kintsugi: false,
  crest: false,
  magatama: false,
  fins: 0,
  crown: 0,
  arcs: 0,
  orbs: 0,
  petals: 0,
  ...extra,
});

export const CYBER_LOOKS: CyberLook[] = [
  // 0: polos (belum punya aura)
  L(["125,135,170", "170,180,215", "225,232,255"], [1.5, 3], 0, 0),
  // 1-4 RARE: halo sinar tipis, kiku luar, rim neon, cincin tipis.
  L(["0,225,255", "70,110,255", "220,250,255"], [2, 4], 0.32, 6, { rarity: 1, bloom: 1, petals: 0 }),
  L(["165,80,255", "255,60,190", "240,225,255"], [2, 4.5], 0.4, 8, { rarity: 1, bloom: 1, iris: 1, petals: 0 }),
  L(["0,255,205", "0,150,255", "225,255,250"], [2, 5], 0.5, 10, { rarity: 1, bloom: 2, iris: 1, petals: 1 }),
  L(["255,45,110", "255,90,200", "255,235,245"], [2.5, 5.5], 0.62, 12, { rarity: 1, bloom: 2, iris: 1, petals: 1 }),
  // 5-7 EPIC: kiku penuh, Ryujin melingkar, iris, kanji ring, sakura, telemetry, kintsugi.
  L(["255,190,60", "255,90,40", "255,250,225"], [3, 6.5], 0.9, 14, { rarity: 2, bloom: 2, dragon: 1, iris: 1, kanji: 12, petals: 2, telemetry: true, kintsugi: true }),
  L(["0,235,190", "190,255,90", "245,255,235"], [3, 6.5], 1.0, 16, { rarity: 2, bloom: 2, dragon: 1, iris: 1, kanji: 12, petals: 2, telemetry: true, kintsugi: true }),
  L(["110,80,255", "0,210,255", "255,230,170"], [3, 7], 1.12, 18, { rarity: 2, bloom: 2, dragon: 1, iris: 2, kanji: 12, petals: 3, telemetry: true, kintsugi: true }),
  // 8-10 MYTHIC: kanji emas, kintsugi ring, mon, magatama, tategaki, sakura banyak, prism, arcs.
  L(["255,60,90", "255,185,50", "255,245,220"], [3.5, 7.5], 1.24, 20, { rarity: 3, bloom: 2, dragon: 2, iris: 2, kanji: 16, petals: 4, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, arcs: 1 }),
  L(["255,215,80", "0,215,255", "255,255,240"], [3.5, 7.5], 1.34, 22, { rarity: 3, bloom: 2, dragon: 2, iris: 2, kanji: 16, petals: 5, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, arcs: 1, prism: true }),
  L(["255,50,200", "0,235,255", "255,240,200"], [3.5, 8], 1.44, 24, { rarity: 3, bloom: 2, dragon: 2, iris: 2, kanji: 16, petals: 6, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, arcs: 2, prism: true }),
  // 11-13 LEGENDARY: naga kembar, mahkota antena, sayap sirkuit emas, orb roh, MEGA BOOM.
  L(["140,90,255", "255,200,80", "255,245,220"], [4, 8.5], 1.68, 26, { rarity: 4, bloom: 2, dragon: 3, iris: 2, kanji: 16, petals: 6, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, fins: 1, crown: 1, arcs: 2, orbs: 5, prism: true }),
  L(["255,50,80", "255,170,40", "255,240,190"], [4, 9], 1.8, 28, { rarity: 4, bloom: 2, dragon: 3, iris: 2, kanji: 16, petals: 7, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, fins: 2, crown: 1, arcs: 2, orbs: 7, prism: true }),
  L(["0,235,255", "255,60,190", "255,215,100"], [4.5, 9.5], 1.92, 32, { rarity: 4, bloom: 2, dragon: 3, iris: 2, kanji: 16, petals: 8, telemetry: true, vertical: true, kintsugi: true, crest: true, magatama: true, fins: 3, crown: 2, arcs: 2, orbs: 9, prism: true }),
];

const KANJI_RING = ["電", "脳", "都", "市", "東", "京", "未", "来", "光", "夢", "輝", "龍", "神", "夜", "無", "限"];
const KANJI_GOLD = ["煌", "金", "銀", "紅", "蒼", "月", "花", "風", "雷", "水", "火", "天", "翔", "絆", "魂", "零"];
const JP_FONT = "'Yu Gothic', 'Yu Gothic UI', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Meiryo', sans-serif";
const MONO = "ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, monospace";

const CYBER_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-still .rf-a-spin, .rf-still [class*="ki-"] { animation-play-state: paused !important; }
@keyframes ki-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes ki-revspin { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
@keyframes ki-pulse { 0%, 100% { opacity: 0.68; } 50% { opacity: 1; } }
@keyframes ki-flick { 0%, 100% { opacity: 1; } 42% { opacity: 1; } 43% { opacity: 0.35; } 45% { opacity: 1; } 47% { opacity: 0.6; } 49% { opacity: 1; } 81% { opacity: 1; } 83% { opacity: 0.4; } 85% { opacity: 1; } }
@keyframes ki-blink { 0%, 46%, 100% { opacity: 1; } 50%, 92% { opacity: 0.15; } }
@keyframes ki-float { 0%, 100% { transform: translateY(-6%); } 50% { transform: translateY(7%); } }
@keyframes ki-sway { 0%, 100% { transform: rotate(calc(var(--a) - 2.6deg)); } 50% { transform: rotate(calc(var(--a) + 2.6deg)); } }
@keyframes ki-coil { 0%, 100% { transform: rotate(-6deg) scale(0.98); } 50% { transform: rotate(6deg) scale(1.025); } }
@keyframes ki-hue { to { filter: hue-rotate(360deg); } }
@keyframes ki-scan { 0% { transform: translateY(-130%); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateY(420%); opacity: 0; } }
@keyframes ki-sweep { to { transform: rotate(360deg); } }
@keyframes ki-dash { to { stroke-dashoffset: -240; } }
@keyframes ki-dash2 { to { stroke-dashoffset: -60; } }
@keyframes ki-twinkle { 0%, 100% { opacity: 0.25; transform: translate(-50%, -50%) scale(0.82); } 50% { opacity: 0.98; transform: translate(-50%, -50%) scale(1.08); } }
@keyframes ki-breathe { 0%, 100% { transform: scale(0.94) rotate(-1.2deg); opacity: 0.78; } 50% { transform: scale(1.065) rotate(1.2deg); opacity: 1; } }
@keyframes ki-petal { 0%, 100% { transform: translate(-50%, -50%) translateY(-6%) rotate(var(--r)); opacity: 0.5; } 50% { transform: translate(-50%, -50%) translateY(7%) rotate(calc(var(--r) + 34deg)); opacity: 1; } }
@keyframes ki-fall { from { background-position: 0 -170px, 0 -230px, 0 -200px; } to { background-position: 28px 170px, -22px 230px, 10px 200px; } }
@keyframes ki-rain { from { background-position: 0 0; } to { background-position: 0 220px; } }
@keyframes ki-sigil { 0%, 100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(-6deg) scale(1.07); } }
@keyframes ki-crown { 0%, 100% { opacity: 0.68; filter: brightness(0.95); } 50% { opacity: 1; filter: brightness(1.25); } }
.ki-spin { animation: ki-spin linear infinite; }
.ki-rev { animation-direction: reverse; }
.ki-pulse { animation: ki-pulse 1.9s ease-in-out infinite; }
.ki-flick { animation: ki-flick 4.2s linear infinite; }
.ki-blink { animation: ki-blink 1.8s linear infinite; }
.ki-float { animation: ki-float 4.2s ease-in-out infinite; }
.ki-coil { animation: ki-coil 7.5s ease-in-out infinite; }
.ki-hue { animation: ki-hue 9s linear infinite; }
.ki-scan { animation: ki-scan 3.6s linear infinite; }
.ki-sweep { animation: ki-sweep 5.4s linear infinite; }
.ki-dash { animation: ki-dash 2.2s linear infinite; }
.ki-dash2 { animation: ki-dash2 1.5s linear infinite; }
.ki-twinkle { animation: ki-twinkle 2.2s ease-in-out infinite; }
.ki-breathe { animation: ki-breathe 4.6s ease-in-out infinite; }
.ki-petal { animation: ki-petal 4.6s ease-in-out infinite; }
.ki-fall { animation: ki-fall 4.4s linear infinite; }
.ki-rain { animation: ki-rain 1.8s linear infinite; }
.ki-sigil { animation: ki-sigil 3.2s ease-in-out infinite; }
.ki-crown { animation: ki-crown 1.9s ease-in-out infinite; }
.ki-sail { transform-origin: 6% 50%; animation: ki-sway 4.8s ease-in-out infinite; }
.ki-react { filter: brightness(calc(1 + var(--cp-surge, 0) * 1.35)) saturate(calc(1 + var(--cp-surge, 0) * 0.55)); }
.ki-zoom { transform: scale(calc(1 + var(--cp-surge, 0) * 0.085)) rotate(calc(var(--cp-surge, 0) * 3deg)); }
/* Ledakan OVERDRIVE: cincin, nyala conic, dan kilau yang mengikuti --cp-surge. */
.ki-burst {
  position: absolute; inset: -22%; border-radius: 9999px; pointer-events: none;
  opacity: calc(var(--cp-surge, 0) * 1.25);
  transform: scale(calc(1 + var(--cp-surge, 0) * 0.46));
  background:
    radial-gradient(circle, transparent 48%, rgba(255, 246, 214, 0.95) 52%, rgba(255, 210, 110, 0.35) 56%, transparent 69%),
    conic-gradient(from 0deg, transparent 0 6%, rgba(255, 255, 255, 0.5) 7% 8.5%, transparent 9% 18%, rgba(255, 238, 190, 0.4) 19% 20.5%, transparent 21% 33%, rgba(255, 255, 255, 0.45) 34% 35.5%, transparent 36% 50%, rgba(255, 232, 170, 0.4) 51% 52.5%, transparent 53% 70%, rgba(255, 255, 255, 0.45) 71% 72.5%, transparent 73% 100%);
  mix-blend-mode: screen;
  filter: blur(0.3px);
  -webkit-mask-image: radial-gradient(circle, transparent 44%, #000 52%, #000 74%, transparent 88%);
  mask-image: radial-gradient(circle, transparent 44%, #000 52%, #000 74%, transparent 88%);
}
.ki-burst-ring {
  position: absolute; inset: -28%; border-radius: 9999px; pointer-events: none;
  opacity: calc(var(--cp-surge, 0) * 1.1);
  transform: scale(calc(0.9 + var(--cp-surge, 0) * 0.36));
  border: 2px solid rgba(255, 240, 200, 0.9);
  box-shadow: 0 0 18px 4px rgba(var(--cp-h, 255, 220, 130), 0.85), inset 0 0 14px rgba(var(--cp-c, 255, 255, 255), 0.55);
}
@media (prefers-reduced-motion: reduce) { .rf-a-spin, [class*="ki-"] { animation: none !important; } .ki-burst, .ki-burst-ring { display: none; } }
`;

function polar(r: number, a: number) {
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
}

function hsh(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function regPoly(n: number, r: number, cx = 50, cy = 50, offset = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = offset + (i / n) * Math.PI * 2;
    return `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");
}

/** Gerigi telemetri di luar bingkai. */
function KiTicks({ c1, c2, count }: { c1: string; c2: string; count: number }) {
  if (count <= 0) return null;
  const lines = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 4 === 0;
    const [x1, y1] = polar(long ? 44.6 : 46, a);
    const [x2, y2] = polar(49, a);
    return <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgb(${long ? c1 : c2})`} strokeWidth={long ? 0.95 : 0.45} opacity={long ? 0.95 : 0.62} />;
  });
  return (
    <svg viewBox="0 0 100 100" className="ki-spin ki-rev ki-react pointer-events-none absolute inset-[-14%] h-[128%] w-[128%]" style={{ animationDuration: "42s" }} aria-hidden="true">
      {lines}
    </svg>
  );
}

/** Iris aperture kamera + busur holo berputar di sekeliling bingkai. */
function KiIris({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const blades = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const [x1, y1] = polar(44.4, a);
    const [x2, y2] = polar(48.6, a + 0.26);
    return <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgba(${i % 3 === 0 ? c3 : c1},0.66)`} strokeWidth="0.42" strokeLinecap="round" />;
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-[-13%] h-[126%] w-[126%]">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible ki-react" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.55))` }}>
        <g className="ki-spin ki-rev" style={{ animationDuration: "20s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r="48" fill="none" stroke={`rgba(${c2},0.55)`} strokeWidth="0.55" strokeDasharray="2 3.2" />
          <circle cx="50" cy="50" r="45.2" fill="none" stroke={`rgba(${c1},0.55)`} strokeWidth="0.5" strokeDasharray="14 6 2.5 6" />
          {level >= 2 && <circle cx="50" cy="50" r="50.4" fill="none" stroke={`rgba(${c3},0.65)`} strokeWidth="1.1" strokeDasharray="20 26 3 18" style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />}
        </g>
        <g className="ki-spin" style={{ animationDuration: "32s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          {blades}
          <circle cx="50" cy="50" r="43.8" fill="none" stroke={`rgba(${c3},0.48)`} strokeWidth="0.45" />
        </g>
        {level >= 2 &&
          [0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <path d="M50 1.8 L52.2 4.4 L50 7 L47.8 4.4 Z" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />
            </g>
          ))}
      </svg>
    </div>
  );
}

/** Cincin kanji holo berputar (DOM). Ring B lebih luar & emas. */
function KiKanjiRing({ c1, c2, c3, count, pad, seconds, reverse, gold, compact }: { c1: string; c2: string; c3: string; count: number; pad: number; seconds: number; reverse: boolean; gold: boolean; compact: boolean }) {
  if (count <= 0) return null;
  const chars = gold ? KANJI_GOLD : KANJI_RING;
  const R = gold ? 44.6 : 45.2;
  const fs = gold ? 4.4 : 5.2;
  const cls = "ki-spin " + (reverse ? "ki-rev " : "") + "ki-react";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: `-${pad}%`, width: `${100 + pad * 2}%`, height: `${100 + pad * 2}%` }}>
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <g className={cls} style={{ animationDuration: `${seconds}s`, transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r={R} fill="none" stroke={`rgba(${gold ? c3 : c1},0.16)`} strokeWidth={gold ? 5.4 : 6.2} />
          {Array.from({ length: count }, (_, i) => {
            const a = (i / count) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(a) * R;
            const y = 50 + Math.sin(a) * R;
            const deg = (a * 180) / Math.PI + 90;
            const ch = chars[i % chars.length];
            const col = gold ? (i % 4 === 0 ? c3 : c2) : i % 4 === 0 ? c3 : c1;
            return (
              <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(1)})`}>
                <text textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight="800" fill={`rgb(${col})`} fontFamily={JP_FONT} style={{ filter: `drop-shadow(0 0 1.6px rgb(${col}))`, opacity: gold ? 0.86 : 0.94 }}>
                  {ch}
                </text>
              </g>
            );
          })}
        </g>
        {!compact && (
          <g fill="none">
            <circle cx="50" cy="50" r={gold ? 48.4 : 49.2} stroke={`rgba(${gold ? c3 : c2},0.35)`} strokeWidth="0.4" strokeDasharray="1.2 4" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Halo sinar surgawi: berkas cahaya radial yang berputar & bernapas di belakang bingkai. */
function KiRays({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  if (level <= 0) return null;
  const mask = "radial-gradient(circle, transparent 45%, #000 54%, rgba(0,0,0,0.65) 76%, transparent 97%)";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "-42%", mixBlendMode: "screen" }}>
      <div
        className="ki-spin ki-react absolute inset-0"
        style={{
          animationDuration: "26s",
          background: `repeating-conic-gradient(from 0deg, rgba(${c3},0.17) 0deg 1.5deg, transparent 1.8deg 10deg, rgba(${c1},0.13) 11.5deg 12.8deg, transparent 13.2deg 22deg)`,
          WebkitMaskImage: mask,
          maskImage: mask,
          filter: "blur(0.4px)",
          opacity: 0.95,
        }}
      />
      {level >= 2 && (
        <div
          className="ki-spin ki-rev ki-react absolute inset-0"
          style={{
            animationDuration: "38s",
            background: `repeating-conic-gradient(from 8deg, rgba(${c2},0.16) 0deg 1deg, transparent 1.3deg 8deg, rgba(${c3},0.14) 9deg 10deg, transparent 10.4deg 18deg)`,
            WebkitMaskImage: mask,
            maskImage: mask,
            filter: "blur(0.5px)",
            opacity: 0.85,
          }}
        />
      )}
    </div>
  );
}

/** Mandala krisan emas (kiku): 3 lapis kelopak berurat sirkuit yang mekar & berputar. */
function KiKiku({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const uid = useId().replace(/:/g, "");
  const petal = "M0 -29.5 C5.4 -34 6.3 -43 0 -48.8 C-6.3 -43 -5.4 -34 0 -29.5 Z";
  const petalMid = "M0 -28.5 C4.6 -32 5.2 -40 0 -44.8 C-5.2 -40 -4.6 -32 0 -28.5 Z";
  const vein = (y0: number, y1: number, col: string, sub: string) => (
    <>
      <path d={`M0 ${y0} L0 ${y1}`} stroke={col} strokeWidth="0.42" opacity="0.8" />
      <path d={`M0 ${(y0 + y1) / 2} L2.9 ${(y0 + y1) / 2 - 3.2} M0 ${(y0 + y1) / 2} L-2.9 ${(y0 + y1) / 2 - 3.2}`} stroke={sub} strokeWidth="0.3" opacity="0.72" />
      <path d={`M0 ${y1 - 2.6} L2.1 ${y1 - 5.4} M0 ${y1 - 2.6} L-2.1 ${y1 - 5.4}`} stroke={sub} strokeWidth="0.26" opacity="0.6" />
    </>
  );
  const outer = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const mid = Array.from({ length: 16 }, (_, i) => i * 22.5 + 11.25);
  const inner = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "-40%" }}>
      <div className="ki-breathe ki-react absolute inset-0">
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 2.4px rgba(${c3},0.45))` }}>
          <defs>
            {/* Emas di atas pernis gelap: ujung kelopak keemasan, pangkal tembus pandang. */}
            <linearGradient id={`kg-${uid}-a`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#050812" stopOpacity="0.5" />
              <stop offset="0.34" stopColor={`rgb(${c2})`} stopOpacity="0.22" />
              <stop offset="0.68" stopColor={`rgb(${c3})`} stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffe7a8" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id={`kg-${uid}-b`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#050812" stopOpacity="0.42" />
              <stop offset="0.4" stopColor={`rgb(${c1})`} stopOpacity="0.2" />
              <stop offset="0.8" stopColor={`rgb(${c2})`} stopOpacity="0.5" />
              <stop offset="1" stopColor={`rgb(${c3})`} stopOpacity="0.82" />
            </linearGradient>
            <radialGradient id={`kg-${uid}-c`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff4d6" stopOpacity="0.9" />
              <stop offset="0.45" stopColor={`rgb(${c3})`} stopOpacity="0.5" />
              <stop offset="1" stopColor={`rgb(${c1})`} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="26" fill={`url(#kg-${uid}-c)`} opacity="0.55" />
          {/* Lapis luar: 16 kelopak emas berurat sirkuit */}
          <g className="ki-spin" style={{ animationDuration: "46s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
            {outer.map((deg) => (
              <g key={deg} transform={`translate(50 50) rotate(${deg})`}>
                <path d={petal} fill="#04070f" opacity="0.45" />
                <path d={petal} fill={`url(#kg-${uid}-a)`} stroke={`rgb(${c3})`} strokeWidth="0.62" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 1.1px rgba(${c3},0.65))` }} />
                <path d={petal} fill="none" stroke="#fff0c8" strokeWidth="0.16" opacity="0.42" />
                {vein(-30.5, -47.8, `rgb(${c1})`, `rgb(${c3})`)}
                <circle cx="0" cy="-47.2" r="0.8" fill="#fff2cc" opacity="0.95" />
              </g>
            ))}
            <circle cx="50" cy="50" r="48.2" fill="none" stroke={`rgba(${c3},0.5)`} strokeWidth="0.35" strokeDasharray="1.4 3.2" />
            <circle cx="50" cy="50" r="43.2" fill="none" stroke={`rgba(${c1},0.36)`} strokeWidth="0.28" strokeDasharray="6 2.4 1 2.4" />
          </g>
          {level >= 2 && (
            <>
              {/* Lapis tengah: 16 kelopak neon, putar balik */}
              <g className="ki-spin ki-rev" style={{ animationDuration: "31s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
                {mid.map((deg) => (
                  <g key={deg} transform={`translate(50 50) rotate(${deg})`}>
                    <path d={petalMid} fill="#04070f" opacity="0.4" />
                    <path d={petalMid} fill={`url(#kg-${uid}-b)`} stroke={`rgb(${c1})`} strokeWidth="0.55" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 1.2px rgba(${c1},0.7))` }} />
                    {vein(-29.5, -43.8, `rgb(${c3})`, `rgb(${c2})`)}
                    <circle cx="0" cy="-43.4" r="0.72" fill={`rgb(${c3})`} opacity="0.9" />
                  </g>
                ))}
                <circle cx="50" cy="50" r="45.2" fill="none" stroke={`rgba(${c1},0.42)`} strokeWidth="0.35" />
              </g>
              {/* Lapis dalam: 8 kelopak emas kecil */}
              <g className="ki-spin" style={{ animationDuration: "21s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
                {inner.map((deg) => (
                  <g key={deg} transform={`translate(50 50) rotate(${deg})`}>
                    <path d="M0 -27.5 C4.2 -31 4.8 -36.4 0 -40 C-4.8 -36.4 -4.2 -31 0 -27.5 Z" fill={`url(#kg-${uid}-a)`} stroke={`rgb(${c3})`} strokeWidth="0.5" strokeLinejoin="round" />
                    <path d="M0 -28.8 L0 -38.6 M0 -33 L1.8 -35.4 M0 -33 L-1.8 -35.4" fill="none" stroke="#fff8e2" strokeWidth="0.3" opacity="0.8" />
                  </g>
                ))}
                <circle cx="50" cy="50" r="26.8" fill="none" stroke={`rgba(${c3},0.55)`} strokeWidth="0.32" strokeDasharray="0.6 2.2" />
              </g>
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
  }
  const l = pts[pts.length - 1];
  d += ` L ${l[0].toFixed(2)} ${l[1].toFixed(2)}`;
  return d;
}

function dragonPts(startDeg: number, spanDeg: number, dir: number, rBase: number, amp: number) {
  const pts: [number, number][] = [];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const a = ((startDeg + dir * spanDeg * u) * Math.PI) / 180;
    const R = rBase + amp * Math.sin(u * Math.PI * 2.3 + 0.5) * (1 - 0.2 * u) + 2.2 * Math.exp(-u * 4);
    pts.push([50 + Math.cos(a) * R, 50 + Math.sin(a) * R]);
  }
  return pts;
}

/** Ryujin (DOM): naga holo sirkuit melingkar — badan bertingkat, sirip, tanduk, kumis, mata menyala. */
function KiDragon({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 | 3 }) {
  const uid = useId().replace(/:/g, "");
  if (level <= 0) return null;
  const configs =
    level === 3
      ? [
          { start: 232, span: 168, dir: 1, rBase: 39.5, amp: 2.4, seed: 1 },
          { start: 308, span: 168, dir: -1, rBase: 38.5, amp: 2.2, seed: 2 },
        ]
      : [{ start: 232, span: 206, dir: 1, rBase: 39.5, amp: 2.6, seed: 1 }];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: "-34%" }}>
      <div className="ki-coil ki-react absolute inset-0" style={{ animationDuration: level === 3 ? "6s" : "8.5s" }}>
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.5))` }}>
          <defs>
            <linearGradient id={`dg-${uid}`} x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor={`rgb(${c2})`} />
              <stop offset="0.5" stopColor={`rgb(${c1})`} />
              <stop offset="1" stopColor={`rgb(${c3})`} />
            </linearGradient>
          </defs>
          {configs.map((cfg) => {
            const pts = dragonPts(cfg.start, cfg.span, cfg.dir, cfg.rBase, cfg.amp);
            const body = smoothPath(pts);
            const segA = smoothPath(pts.slice(0, 12));
            const segB = smoothPath(pts.slice(10, 22));
            const segC = smoothPath(pts.slice(20));
            const head = pts[0];
            const nxt = pts[1];
            const headDeg = (Math.atan2(head[1] - nxt[1], head[0] - nxt[0]) * 180) / Math.PI;
            const fins = pts
              .map((p, i) => {
                if (i < 2 || i > pts.length - 3 || i % 2 !== 0) return null;
                const prev = pts[i - 1];
                const next = pts[i + 1];
                const tx = next[0] - prev[0];
                const ty = next[1] - prev[1];
                const tl = Math.hypot(tx, ty) || 1;
                const ux = tx / tl;
                const uy = ty / tl;
                const ox = (p[0] - 50) / 50;
                const oy = (p[1] - 50) / 50;
                const ol = Math.hypot(ox, oy) || 1;
                const len = 2.6 + 1.5 * hsh(i + cfg.start);
                const x1 = p[0] - ux * 1.3;
                const y1 = p[1] - uy * 1.3;
                const x2 = p[0] + ux * 1.3;
                const y2 = p[1] + uy * 1.3;
                const x3 = p[0] + (ox / ol) * len;
                const y3 = p[1] + (oy / ol) * len;
                return <polygon key={`${cfg.seed}-${i}`} points={`${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${x3.toFixed(2)},${y3.toFixed(2)}`} fill={`rgba(${c3},0.4)`} stroke={`rgb(${c3})`} strokeWidth="0.3" />;
              })
              .filter(Boolean);
            return (
              <g key={cfg.seed}>
                {fins}
                <path d={body} fill="none" stroke="#04070f" strokeWidth="4.6" strokeLinecap="round" opacity="0.62" />
                <path d={body} fill="none" stroke={`rgba(${c1},0.35)`} strokeWidth="4.2" strokeLinecap="round" strokeDasharray="0.6 3.2" className="ki-dash" />
                <path d={segA} fill="none" stroke={`url(#dg-${uid})`} strokeWidth="3.6" strokeLinecap="round" />
                <path d={segB} fill="none" stroke={`url(#dg-${uid})`} strokeWidth="2.5" strokeLinecap="round" />
                <path d={segC} fill="none" stroke={`rgb(${c2})`} strokeWidth="1.4" strokeLinecap="round" />
                <path d={segA} fill="none" stroke="#fff3cc" strokeWidth="0.5" opacity="0.72" strokeDasharray="1.1 2.1" />
                <path d={body} fill="none" stroke={`rgb(${c3})`} strokeWidth="0.8" strokeDasharray="1.4 2.4" className="ki-dash2" />
                {/* Kepala naga */}
                <g transform={`translate(${head[0].toFixed(2)} ${head[1].toFixed(2)}) rotate(${headDeg.toFixed(1)}) scale(1.18)`} style={{ filter: `drop-shadow(0 0 2px rgb(${c1}))` }}>
                  {/* tanduk bercabang */}
                  <path d="M-2.4 -2.6 C-4.6 -5.4 -7.2 -6.2 -9.6 -7 M-5.4 -5.6 C-5.8 -7.2 -6.6 -8.2 -7.6 -9" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.7" strokeLinecap="round" />
                  <path d="M-2.4 2.6 C-4.6 5.4 -7.2 6.2 -9.6 7 M-5.4 5.6 C-5.8 7.2 -6.6 8.2 -7.6 9" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.7" strokeLinecap="round" />
                  {/* kumis panjang */}
                  <path d="M5.4 -1.3 C10.4 -4 13.4 -1.4 17.8 -3.2" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.55" strokeLinecap="round" className="ki-pulse" />
                  <path d="M5.4 1.3 C10.4 4 13.4 1.4 17.8 3.2" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.55" strokeLinecap="round" className="ki-pulse" />
                  {/* kepala */}
                  <path d="M-4.2 -3.3 C-1 -4.8 3.6 -3.9 7.4 0 C3.6 3.9 -1 4.8 -4.2 3.3 C-2.2 1.5 -2.2 -1.5 -4.2 -3.3 Z" fill="#050812" stroke={`rgb(${c2})`} strokeWidth="0.75" />
                  <path d="M-2.8 -2.3 C0 -3.3 2.8 -2.2 5.2 -0.4" fill="none" stroke={`rgba(${c1},0.8)`} strokeWidth="0.4" />
                  {/* mata & rahang menyala */}
                  <circle cx="2.2" cy="-1.8" r="1.05" fill={`rgb(${c3})`} className="ki-flick" style={{ filter: `drop-shadow(0 0 1.8px rgb(${c3}))` }} />
                  <circle cx="2.2" cy="-1.8" r="0.42" fill="#fff" />
                  <ellipse cx="6.7" cy="0" rx="2" ry="1.35" fill={`rgb(${c3})`} className="ki-pulse" opacity="0.9" />
                  <circle cx="4.2" cy="1.8" r="0.55" fill={`rgb(${c1})`} />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/** Magatama holo (permata koma) yang mengorbit bingkai. */
function KiMagatama({ c1, c2, c3, count }: { c1: string; c2: string; c3: string; count: number }) {
  if (count <= 0) return null;
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute inset-[-12%]">
      {Array.from({ length: count }, (_, i) => {
        const dur = 5.5 + (i % 3) * 1.7 + i * 0.55;
        const rev = i % 2 === 1;
        const col = i % 3 === 0 ? c3 : i % 3 === 1 ? c1 : c2;
        return (
          <span key={i} className={"ki-spin absolute inset-0" + (rev ? " ki-rev" : "")} style={{ animationDuration: `${dur.toFixed(1)}s`, animationDelay: `${-((i * 1.7) % dur).toFixed(2)}s` }}>
            <svg viewBox="0 0 24 24" className="absolute" style={{ left: "50%", top: "1.5%", width: "6.2%", height: "6.2%", transform: "translate(-50%,-50%)", filter: `drop-shadow(0 0 3px rgb(${col}))` }}>
              <path d="M16 5 C10 3 5 8 7 14 C9 19 16 18 17 13 C17.5 10.2 15.4 8.6 13.4 9.6 C14.4 12 12.4 14 10.4 12.8 C12.2 11 14.6 9.4 16 5 Z" fill={`rgba(${col},0.55)`} stroke="#fff4d6" strokeWidth="0.6" />
              <circle cx="12" cy="12" r="3.4" fill="none" stroke={`rgba(${col},0.6)`} strokeWidth="0.6" strokeDasharray="1 1.6" />
            </svg>
          </span>
        );
      })}
    </div>
  );
}

/** Kelopak sakura holo yang melayang mengorbit bingkai. */
function KiPetals({ c1, c2, c3, count, seed }: { c1: string; c2: string; c3: string; count: number; seed: number }) {
  if (count <= 0) return null;
  const items = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + seed * 0.37;
    const [x, y] = polar(52 + (i % 3) * 3.2, a);
    const col = i % 3 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
    const rot = 8 + ((i * 37 + seed * 13) % 60);
    const s = 0.72 + ((i * 19) % 5) * 0.08;
    return (
      <span key={i} className="ki-petal absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${5.4 * s}%`, height: `${8.2 * s}%`, animationDelay: `${-((i * 0.77) % 6.5).toFixed(2)}s`, ["--r" as string]: `${rot}deg` }}>
        <svg viewBox="0 0 16 24" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 2px rgb(${col}))` }}>
          <path d="M8 1 C2.5 6.5 1.7 14.5 4.5 21.2 L8 18.6 L11.5 21.2 C14.3 14.5 13.5 6.5 8 1 Z" fill={`rgba(${col},0.34)`} stroke={`rgb(${col})`} strokeWidth="1" />
          <path d="M8 4 L8 17 M8 9 L5 7.2 M8 9 L11 7.2" fill="none" stroke="rgba(255,248,220,0.8)" strokeWidth="0.55" />
        </svg>
      </span>
    );
  });
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute inset-[-12%]">
      {items}
    </div>
  );
}

/** Stempel keluarga (mon) oktagon dengan simbol tier (mythic+). */
function KiCrest({ symbol, c1, c2, c3 }: { symbol: string; c1: string; c2: string; c3: string }) {
  return (
    <div aria-hidden="true" className="ki-sigil ki-react pointer-events-none absolute flex select-none items-center justify-center" style={{ left: "-9%", bottom: "-9%", width: "27%", aspectRatio: "1" }}>
      <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
        <polygon points={regPoly(8, 29, 32, 32, 0.3927)} fill="#040812" fillOpacity="0.95" stroke={`rgb(${c3})`} strokeWidth="2" style={{ filter: `drop-shadow(0 0 5px rgba(${c3},0.85))` }} />
        <polygon points={regPoly(8, 24, 32, 32, 0.3927)} fill={`rgba(${c2},0.12)`} stroke={`rgb(${c1})`} strokeWidth="0.8" strokeDasharray="1.8 1.6" />
        <circle cx="32" cy="32" r="15.4" fill={`rgba(${c1},0.1)`} stroke={`rgba(${c3},0.75)`} strokeWidth="0.8" />
        <circle cx="32" cy="32" r="18.6" fill="none" stroke={`rgba(${c2},0.5)`} strokeWidth="0.4" />
        <text x="32" y="39.8" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily={JP_FONT} style={{ filter: `drop-shadow(0 0 4px rgb(${c3}))` }}>
          {symbol || "煌"}
        </text>
        {[0, 90, 180, 270].map((deg) => (
          <circle key={deg} cx="32" cy="2.4" r="1.15" fill={`rgb(${c3})`} transform={`rotate(${deg} 32 32)`} />
        ))}
      </svg>
    </div>
  );
}

/** Kurung sudut HUD + label koordinat Ryujin (epic+). */
function KiTelemetry({ c1, c2, c3, name, tag, tierIndex }: { c1: string; c2: string; c3: string; name: string; tag: string; tierIndex: number }) {
  const corners: { pos: CSSProperties; edges: CSSProperties; color: string }[] = [
    { pos: { left: "-14%", top: "-13%" }, edges: { borderLeftWidth: 2, borderTopWidth: 2 }, color: c3 },
    { pos: { right: "-14%", top: "-13%" }, edges: { borderRightWidth: 2, borderTopWidth: 2 }, color: c2 },
    { pos: { left: "-14%", bottom: "-11%" }, edges: { borderLeftWidth: 2, borderBottomWidth: 2 }, color: c2 },
    { pos: { right: "-14%", bottom: "-11%" }, edges: { borderRightWidth: 2, borderBottomWidth: 2 }, color: c3 },
  ];
  const code = `KRM-${String(tierIndex).padStart(2, "0")}`;
  const clock = `0${2 + (tierIndex % 4)}:${["17", "42", "08", "53"][tierIndex % 4]} JST`;
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute inset-0">
      {corners.map((c, i) => (
        <span key={i} className="absolute" style={{ width: "9%", height: "9%", borderStyle: "solid", borderColor: `rgb(${c.color})`, opacity: 0.85, filter: `drop-shadow(0 0 3px rgb(${c.color}))`, ...c.pos, ...c.edges }} />
      ))}
      <span className="absolute select-none font-bold" style={{ left: "-15%", top: "-8.2%", fontSize: "clamp(4.5px, 5.2%, 8px)", letterSpacing: "0.1em", color: `rgb(${c1})`, fontFamily: MONO, textShadow: `0 0 5px rgb(${c1})`, whiteSpace: "nowrap" }}>
        {`${code} // 龍神 RYUJIN ${clock}`}
      </span>
      <span className="absolute select-none font-bold" style={{ right: "-16%", bottom: "-8.5%", fontSize: "clamp(5px, 6%, 8px)", letterSpacing: "0.12em", color: `rgb(${c3})`, fontFamily: MONO, textShadow: `0 0 5px rgb(${c3})`, whiteSpace: "nowrap" }}>
        {`${name.toUpperCase()} // ${tag || "煌"}`}
      </span>
    </div>
  );
}

/** Teks kanji vertikal (tategaki) bercahaya di sisi bingkai. */
function KiVertical({ c1, c2, c3, compact }: { c1: string; c2: string; c3: string; compact: boolean }) {
  const styleBase: CSSProperties = {
    writingMode: "vertical-rl",
    fontFamily: JP_FONT,
    fontWeight: 800,
    fontSize: compact ? "7px" : "clamp(9px, 4.4%, 14px)",
    letterSpacing: "0.28em",
    lineHeight: 1,
    whiteSpace: "nowrap",
  };
  return (
    <>
      <span aria-hidden="true" className="ki-flick pointer-events-none absolute select-none" style={{ ...styleBase, left: "-18%", top: "20%", color: `rgb(${c1})`, textShadow: `0 0 7px rgb(${c1}), 0 0 2px #fff` }}>
        龍神降臨
      </span>
      <span aria-hidden="true" className="ki-flick pointer-events-none absolute select-none" style={{ ...styleBase, right: "-18%", bottom: "19%", color: `rgb(${c3})`, textShadow: `0 0 7px rgb(${c3}), 0 0 2px #fff`, animationDelay: "1.3s" }}>
        金碧輝煌
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute select-none" style={{ ...styleBase, right: "-12.5%", top: "52%", fontSize: compact ? "4px" : "6px", color: `rgb(${c2})`, opacity: 0.75 }}>
        煌
      </span>
    </>
  );
}

/** Retakan emas kintsugi di sudut bingkai (mythic+). */
function KiKintsugi({ c3, c2 }: { c3: string; c2: string }) {
  const cracks = [
    "M1 10 L7 8 L10 13 L16 6 L21 10 L25 5",
    "M7 8 L9 2 M16 6 L19 1 M10 13 L5 17",
    "M99 90 L93 92 L90 87 L84 94 L79 90 L75 95",
    "M93 92 L91 98 M84 94 L81 99 M90 87 L95 83",
  ];
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute" style={{ inset: "-6%" }}>
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        {cracks.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke={`rgb(${c3})`} strokeWidth={i < 2 ? 0.9 : 0.8} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px rgb(${c3}))` }} />
            <path d={d} fill="none" stroke="#fff8dc" strokeWidth="0.28" strokeLinejoin="round" strokeLinecap="round" opacity="0.8" />
          </g>
        ))}
        <circle cx="16" cy="6" r="0.8" fill={`rgb(${c3})`} className="ki-twinkle" style={{ transform: "none", animationDelay: "0.3s" }} />
        <circle cx="84" cy="94" r="0.8" fill={`rgb(${c3})`} className="ki-twinkle" style={{ transform: "none", animationDelay: "1.1s" }} />
        <circle cx="7" cy="8" r="0.5" fill={`rgb(${c2})`} />
      </svg>
    </div>
  );
}

/** Sayap sirkuit emas / kabuto mecha (legendary): bilah PCB bercahaya yang mengepak pelan. */
function KiFinPair({ c1, c2, c3, level, lower }: { c1: string; c2: string; c3: string; level: 1 | 2 | 3; lower?: boolean }) {
  const width = lower ? 34 : level === 1 ? 38 : level === 2 ? 50 : 58;
  const height = lower ? 26 : level === 1 ? 34 : 48;
  const top = lower ? "58%" : level === 1 ? "34%" : "24%";
  const gid = `kf-${level}-${lower ? "b" : "t"}-${c1.replace(/[^0-9]/g, "")}`;
  const wing = (
    <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="ki-sail ki-react absolute inset-0 h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.5))` }}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#050914" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#060a18" stopOpacity="0.86" />
          <stop offset="1" stopColor={`rgb(${c2})`} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <polygon points="6,44 62,16 116,22 118,27 66,24 8,54" fill={`url(#${gid})`} stroke={`rgb(${c2})`} strokeWidth="0.9" strokeLinejoin="miter" />
      <polygon points="8,50 82,38 120,50 118,56 84,46 10,58" fill="#050a16" fillOpacity="0.9" stroke={`rgb(${c1})`} strokeWidth="0.75" />
      <polygon points="10,57 60,68 102,86 100,90 58,73 12,63" fill="#040812" fillOpacity="0.88" stroke={`rgb(${c3})`} strokeWidth="0.7" />
      <polyline points="8,47 36,31 56,31 61,23 98,25 104,22 114,24" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.8" strokeLinecap="square" style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />
      <polyline points="12,53 44,46 68,47 74,42 96,43" fill="none" stroke={`rgb(${c3})`} strokeWidth="0.55" strokeDasharray="2 1.6" />
      <polyline points="14,60 38,66 54,75 78,84" fill="none" stroke={`rgba(${c2},0.9)`} strokeWidth="0.55" />
      {[[36, 31], [61, 23], [98, 25], [74, 42], [54, 75]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="1.5" fill="#03060e" stroke={`rgb(${c3})`} strokeWidth="0.55" />
          <circle cx={x} cy={y} r="0.55" fill={`rgb(${i % 2 ? c2 : c3})`} />
        </g>
      ))}
      <circle cx="112" cy="94" r="0.7" fill={`rgb(${c3})`} className="ki-twinkle" style={{ transform: "none" }} />
    </svg>
  );
  return (
    <>
      {[false, true].map((mirror) => (
        <span
          key={String(mirror)}
          className="ki-react pointer-events-none absolute"
          style={{
            ...(mirror ? { right: `${-(width - 8)}%` } : { left: `${-(width - 8)}%` }),
            top,
            width: `${width}%`,
            height: `${height}%`,
            transform: mirror ? "scaleX(-1)" : undefined,
            ["--a" as string]: mirror ? "1.6deg" : "-1.6deg",
            animation: `ki-sway ${4.4 + level * 0.4}s ease-in-out infinite`,
          }}
        >
          {wing}
        </span>
      ))}
    </>
  );
}

/** Mahkota antena & permata neon di puncak bingkai (legendary). */
function KiCrown({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const spikes = Array.from({ length: level >= 2 ? 13 : 9 }, (_, i) => {
    const n = level >= 2 ? 12 : 8;
    const u = i / n;
    const x = 16 + u * 108;
    const baseY = 42 - Math.sin(u * Math.PI) * 9;
    const h = 5 + Math.sin(u * Math.PI) * 11 + (i % 2 === 0 ? 3.2 : 0) + (i === Math.round(n / 2) ? 6 : 0);
    return { x, baseY, h, tip: baseY - h, gold: i % 2 === 0 };
  });
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute" style={{ left: "-12%", right: "-12%", top: "-21%", height: "30%" }}>
      <svg viewBox="0 0 140 50" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c3},0.65))` }}>
        <g className="ki-crown" style={{ animationDelay: "0.2s" }}>
          {spikes.map((s, i) => (
            <g key={i}>
              <polygon points={`${(s.x - 1.5).toFixed(2)},${s.baseY.toFixed(2)} ${s.x.toFixed(2)},${s.tip.toFixed(2)} ${(s.x + 1.5).toFixed(2)},${s.baseY.toFixed(2)}`} fill={`rgba(${s.gold ? c3 : c1},0.45)`} stroke={`rgb(${s.gold ? c3 : c2})`} strokeWidth="0.34" />
              <circle cx={s.x.toFixed(2)} cy={s.tip.toFixed(2)} r={s.gold ? 0.95 : 0.65} fill={`rgb(${s.gold ? c3 : c1})`} style={{ filter: `drop-shadow(0 0 1.6px rgb(${s.gold ? c3 : c1}))` }} />
            </g>
          ))}
          <path d="M8 44 Q70 8 132 44" fill="none" stroke={`rgba(${c2},0.75)`} strokeWidth="0.7" strokeDasharray="4 3" />
          {level >= 2 && <path d="M2 40 Q70 -2 138 40" fill="none" stroke={`rgba(${c1},0.55)`} strokeWidth="0.55" />}
        </g>
        <g className="ki-flick" style={{ filter: `drop-shadow(0 0 4px rgb(${c3}))` }}>
          <polygon points="70,3 75,10 70,17 65,10" fill={`rgb(${c3})`} stroke="#fff8e0" strokeWidth="0.4" />
          <circle cx="70" cy="10" r="1.4" fill="#fff" />
        </g>
        {[26, 114].map((x, i) => (
          <g key={i} className="ki-blink" style={{ animationDelay: `${i * 0.5}s` }}>
            <circle cx={x} cy={34} r="1.3" fill={`rgb(${c2})`} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Busur holo besar di belakang bingkai (mythic/legendary). */
function KiArcs({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute" style={{ inset: "-22%" }}>
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <g className="ki-spin" style={{ animationDuration: "30s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r="46" fill="none" stroke={`rgba(${c2},0.5)`} strokeWidth="0.7" strokeDasharray="26 12 4 12" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={`rgba(${c1},0.28)`} strokeWidth="0.35" strokeDasharray="1.5 5" />
          {level >= 2 && <circle cx="50" cy="50" r="49" fill="none" stroke={`rgba(${c3},0.45)`} strokeWidth="0.45" strokeDasharray="3 7" />}
        </g>
        <g className="ki-spin ki-rev" style={{ animationDuration: "42s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r="39.5" fill="none" stroke={`rgba(${c3},0.42)`} strokeWidth="0.5" strokeDasharray="10 18 2 18" style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <circle cx="50" cy="3.4" r="1.2" fill={`rgb(${c3})`} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/** Ornamen dalam lingkaran avatar: asanoha, mandala krisan tipis, kelopak jatuh, scanline (tanpa kota). */
function KiInnerMandala({ c1, c2, c3, tierIndex }: { c1: string; c2: string; c3: string; tierIndex: number }) {
  const tierKanji = ["零", "灯", "炎", "夢", "紅", "星", "光", "金", "害", "極", "輝", "雷", "上", "煌"][Math.max(0, Math.min(13, tierIndex))];
  const maskC = "radial-gradient(circle, transparent 30%, #000 74%)";
  return (
    <>
      {/* asanoha heksagonal + bintang */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0 14px, rgba(${c1},0.2) 14px 15px), repeating-linear-gradient(60deg, transparent 0 14px, rgba(${c2},0.18) 14px 15px), repeating-linear-gradient(-60deg, transparent 0 14px, rgba(${c3},0.16) 14px 15px)`,
          WebkitMaskImage: maskC,
          maskImage: maskC,
          opacity: 0.8,
        }}
      />
      {/* mandala krisan garis tipis berputar */}
      <svg viewBox="0 0 100 100" className="ki-spin pointer-events-none absolute inset-0 h-full w-full" style={{ animationDuration: "110s", WebkitMaskImage: maskC, maskImage: maskC, opacity: 0.55 }} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`translate(50 50) rotate(${i * 30})`}>
            <path d="M0 -30 C5 -35 5 -43 0 -48 C-5 -43 -5 -35 0 -30 Z" fill="none" stroke={`rgb(${i % 2 ? c1 : c3})`} strokeWidth="0.42" opacity="0.75" />
            <path d="M0 -31 L0 -46" stroke={`rgb(${c3})`} strokeWidth="0.25" opacity="0.5" />
          </g>
        ))}
        <circle cx="50" cy="50" r="42" fill="none" stroke={`rgba(${c2},0.45)`} strokeWidth="0.3" strokeDasharray="2 4" />
      </svg>
      {/* kanji vertikal watermark */}
      <span className="pointer-events-none absolute select-none" style={{ writingMode: "vertical-rl", right: "7%", top: "12%", fontFamily: JP_FONT, fontWeight: 800, fontSize: "clamp(10px, 13%, 20px)", letterSpacing: "0.16em", color: `rgb(${c3})`, opacity: 0.2, textShadow: `0 0 8px rgb(${c3})` }}>
        龍神{tierKanji}
      </span>
      {/* kelopak jatuh */}
      <div
        className="ki-fall pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(3px 5px at 22% 20%, rgba(${c3},0.55), transparent 72%), radial-gradient(2px 4px at 68% 55%, rgba(${c1},0.55), transparent 72%), radial-gradient(2.5px 4.5px at 44% 85%, rgba(${c2},0.5), transparent 72%)`,
          backgroundSize: "100% 170px, 100% 230px, 100% 200px",
          opacity: tierIndex > 0 ? 0.75 : 0.3,
          maskImage: "radial-gradient(circle, transparent 30%, #000 72%)",
          WebkitMaskImage: "radial-gradient(circle, transparent 30%, #000 72%)",
        }}
      />
      {tierIndex > 0 && (
        <div className="ki-sweep pointer-events-none absolute inset-[-20%]" style={{ background: `conic-gradient(from 0deg, transparent 0 76%, rgba(${c3},0.1) 89%, rgba(${c1},0.14) 95%, transparent 100%)`, mixBlendMode: "screen", opacity: 0.75 }} />
      )}
      <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 4px)" }} />
      {tierIndex > 0 && (
        <div className="ki-scan pointer-events-none absolute inset-x-0" style={{ height: "25%", top: "-25%", background: `linear-gradient(180deg, transparent, rgba(${c1},${tierIndex >= 8 ? 0.2 : tierIndex >= 5 ? 0.24 : 0.18}), transparent)` }} />
      )}
      <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.45), inset 0 0 18px rgba(${c2},0.14)` }} />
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
  const meta = getGachaFrameMeta("cyber", tierIndex);
  const tag = meta?.kanji ?? "煌";
  const name = meta?.name ?? "Kirameki";
  const hi = look.rarity >= 4 ? "#fff3d6" : "#ffffff";
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#7d86a8,#c7d0f0)"
      : look.rarity >= 4
        ? `conic-gradient(from 0deg, ${hi}, rgb(${c3}), rgb(${c1}), ${hi}, rgb(${c2}), rgb(${c3}), rgb(${c1}), rgb(${c3}), ${hi})`
        : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const backgroundGlow = (look.rarity >= 4 ? 0.1 : 0.05 + look.aura * 0.07).toFixed(2);
  // Kekuatan aura WebGL. Legendary sengaja di bawah mythic supaya siluet avatar tetap terbaca.
  const LEGEND_POWER_BASE = 1.28;
  const auraPower = look.rarity >= 4 ? LEGEND_POWER_BASE + (look.aura - 1.68) * 0.6 : 0.5 + look.aura * 0.8;
  const rootStyle = { "--rf-c": c1, "--cp-c": c1, "--cp-a": c2, "--cp-h": c3 } as CSSProperties;

  return (
    <div className={"relative " + className + (still ? " rf-still" : "")} style={rootStyle} data-rank-tier={tierIndex} data-rank-side="cyber" data-cyber-rarity={CYBER_RARITY_NAMES[look.rarity]}>
      <style>{CYBER_FRAME_CSS}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{ inset: "-18%", background: `radial-gradient(circle, rgba(${c1},${backgroundGlow}) 0%, rgba(${c2},0.04) 44%, transparent 68%)` }}
      />

      {/* Aura KIRAMEKI (WebGL2): kiku mandala, Ryujin, halo sinar, sakura, kanji burst, BOOM. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <KiramekiAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.82 + look.aura * 0.3}
            grade={tierIndex / (CYBER_LOOKS.length - 1)}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      {/* Ledakan OVERDRIVE di atas aura WebGL, mengikuti --cp-surge */}
      {look.aura > 0 && !compact && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="ki-burst" />
          <span className="ki-burst-ring" />
        </div>
      )}

      {/* Halo sinar surgawi di belakang segalanya */}
      {!compact && look.bloom > 0 && <KiRays c1={c1} c2={c2} c3={c3} level={look.bloom as 1 | 2} />}

      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "ki-hue" : "")}>
        <div className="ki-zoom absolute inset-0">
          {look.arcs > 0 && !compact && <KiArcs c1={c1} c2={c2} c3={c3} level={look.arcs as 1 | 2} />}
          {look.bloom > 0 && <KiKiku c1={c1} c2={c2} c3={c3} level={look.bloom as 1 | 2} />}
          {look.dragon > 0 && !compact && <KiDragon c1={c1} c2={c2} c3={c3} level={look.dragon as 1 | 2 | 3} />}
          {look.fins > 0 && !compact && (
            <>
              {look.fins === 3 && <KiFinPair c1={c1} c2={c2} c3={c3} level={look.fins} lower />}
              <KiFinPair c1={c1} c2={c2} c3={c3} level={look.fins as 1 | 2 | 3} />
            </>
          )}
          {look.iris > 0 && <KiIris c1={c1} c2={c2} c3={c3} level={look.iris as 1 | 2} />}
          <KiTicks c1={c1} c2={c2} count={look.ticks} />
          {look.kanji > 0 && !compact && (
            <>
              <KiKanjiRing c1={c1} c2={c2} c3={c3} count={Math.min(look.kanji, 12)} pad={14} seconds={30} reverse={false} gold={false} compact={compact} />
              {look.rarity >= 3 && <KiKanjiRing c1={c2} c2={c1} c3={c3} count={16} pad={22} seconds={44} reverse gold compact={compact} />}
            </>
          )}
          {look.kintsugi && <KiKintsugi c3={c3} c2={c2} />}
          {look.petals > 0 && !compact && <KiPetals c1={c1} c2={c2} c3={c3} count={look.petals} seed={tierIndex} />}
          {look.magatama && !compact && <KiMagatama c1={c1} c2={c2} c3={c3} count={look.rarity >= 4 ? 7 : 4} />}
          {look.crest && !compact && <KiCrest symbol={tag} c1={c1} c2={c2} c3={c3} />}
          {look.telemetry && !compact && <KiTelemetry c1={c1} c2={c2} c3={c3} name={name} tag={tag} tierIndex={tierIndex} />}
          {look.vertical && !compact && <KiVertical c1={c1} c2={c2} c3={c3} compact={compact} />}
          {tierIndex > 0 && (
            <div
              className="rf-a-spin absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(from 0deg, transparent 0 10%, rgba(${c1},0.85) 22% 24%, transparent 24% 48%, rgba(${c3},0.8) 48% 50%, transparent 50% 100%)`,
                WebkitMaskImage: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))",
                maskImage: "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))",
                opacity: 0.9,
                animationDuration: "11s",
              }}
            />
          )}
        </div>
      </div>

      {look.crown > 0 && !compact && <KiCrown c1={c1} c2={c2} c3={c3} level={look.crown as 1 | 2} />}

      <span
        aria-hidden="true"
        className="rf-ring rf-a-spin ki-react pointer-events-none absolute inset-0 rounded-full"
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

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "radial-gradient(circle at 50% 35%, #0a1024, #02040c 78%)" }}>
        {children}
        <KiInnerMandala c1={c1} c2={c2} c3={c3} tierIndex={tierIndex} />
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;
