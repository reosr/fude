"use client";

import type { CSSProperties, ReactNode } from "react";
import KiramekiAura from "@/components/KiramekiAura";
import SpiritOrbs from "@/components/SpiritOrbs";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — KIRAMEKI // 煌: cyberpunk Jepang modern yang megah & mewah.
// Avatar adalah pusat panggung di tengah megacity malam: skyline Tokyo futuristik
// berjendela neon, menara lattice bercahaya, jalur cahaya shinkansen, spotlight
// panggung bervolume, hujan glyph katakana/kanji, cincin kanji holo berputar,
// iris aperture kamera, kintsugi emas, lembaran emas (kinpaku), drone pengintai,
// stempel keluarga (mon), sayap sirkuit emas, mahkota antena, dan orb roh.
//
// Lapisan WebGL2 di KiramekiAura menghidupkan dunia yang sama: langit kabut neon,
// bokeh kota, 2 lapis skyline + menara lattice, light trails, spotlight megah,
// glyph rain, cincin kanji 2 lapis, watermark kanji raksasa per tier, iris 18 bilah,
// HUD arcs + ticks, kintsugi ring emas, kinpaku, petir plasma, shockwave emas-neon,
// partikel (debu emas, hujan neon, laju cahaya, percikan BOOM), bloom HDR 2 tingkat,
// streak anamorfik, lensa holo, zoom-blur, refraksi shockwave, glitch slice, film grain.
// KiramekiAura mengirim --cp-surge (0..1) ke root frame tiap OVERDRIVE BOOM; semua ".ki-react" ikut menyala.
//
// RARITY (indeks tier 0-13; T_EPIC=5 / T_MYTHIC=8 / T_LEG=11 di KiramekiAura):
//   rare   (1-4)  : skyline 1 lapis, jalur cahaya, rim neon, ticks, cincin tipis. Elegan & tenang.
//   epic   (5-7)  : + spotlight 2, iris aperture, cincin kanji 12, drone, telemetry, kintsugi halus, watermark kanji.
//   mythic (8-10) : + spotlight 4, kanji 16 emas, kintsugi ring, stempel mon, teks vertikal, shard kinpaku, prism.
//   legend (11-13): + spotlight 6, mahkota antena, sayap sirkuit emas, busur holo, orb roh, MEGA BOOM tiap siklus genap.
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
  /** Jumlah berkas spotlight panggung (0..6). */
  beams: number;
  /** Skyline kota (0..2). */
  city: 0 | 1 | 2;
  /** Jalur cahaya shinkansen (0..2). */
  trails: 0 | 1 | 2;
  /** Kurung HUD + label koordinat (epic+). */
  telemetry: boolean;
  /** Teks kanji vertikal (mythic+). */
  vertical: boolean;
  /** Retakan emas kintsugi di sudut (mythic+). */
  kintsugi: boolean;
  /** Stempel mon oktagon dengan simbol tier (mythic+). */
  crest: boolean;
  /** Drone pengintai melayang (epic+). */
  drone: boolean;
  /** Sayap sirkuit emas: 0..3 (legendary). */
  fins: 0 | 1 | 2 | 3;
  /** Mahkota antena: 0..2 (legendary). */
  crown: 0 | 1 | 2;
  /** Busur holo besar di belakang (mythic/legendary). */
  arcs: 0 | 1 | 2;
  /** Orb roh (legendary). */
  orbs: number;
  /** Lembaran emas / shard yang mengorbit (mythic/legendary). */
  shards: number;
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
  beams: 0,
  city: 0,
  trails: 0,
  telemetry: false,
  vertical: false,
  kintsugi: false,
  crest: false,
  drone: false,
  fins: 0,
  crown: 0,
  arcs: 0,
  orbs: 0,
  shards: 0,
  ...extra,
});

export const CYBER_LOOKS: CyberLook[] = [
  // 0: polos (belum punya aura)
  L(["125,135,170", "170,180,215", "225,232,255"], [1.5, 3], 0, 0),
  // 1-4 RARE: skyline tipis, jalur cahaya, rim neon, cincin tipis.
  L(["0,225,255", "70,110,255", "220,250,255"], [2, 4], 0.32, 6, { rarity: 1, city: 1, trails: 1, iris: 0 }),
  L(["165,80,255", "255,60,190", "240,225,255"], [2, 4.5], 0.4, 8, { rarity: 1, city: 1, trails: 1, iris: 1 }),
  L(["0,255,205", "0,150,255", "225,255,250"], [2, 5], 0.5, 10, { rarity: 1, city: 1, trails: 1, iris: 1 }),
  L(["255,45,110", "255,90,200", "255,235,245"], [2.5, 5.5], 0.62, 12, { rarity: 1, city: 2, trails: 2, iris: 1 }),
  // 5-7 EPIC: spotlight, iris, cincin kanji, drone, telemetry, kintsugi halus, watermark.
  L(["255,190,60", "255,90,40", "255,250,225"], [3, 6.5], 0.9, 14, { rarity: 2, city: 2, trails: 2, iris: 1, beams: 2, kanji: 12, telemetry: true, drone: true, kintsugi: true }),
  L(["0,235,190", "190,255,90", "245,255,235"], [3, 6.5], 1.0, 16, { rarity: 2, city: 2, trails: 2, iris: 1, beams: 2, kanji: 12, telemetry: true, drone: true, kintsugi: true }),
  L(["110,80,255", "0,210,255", "255,230,170"], [3, 7], 1.12, 18, { rarity: 2, city: 2, trails: 2, iris: 2, beams: 2, kanji: 12, telemetry: true, drone: true, kintsugi: true }),
  // 8-10 MYTHIC: kanji emas, kintsugi ring, stempel mon, vertikal, shard, prism, arcs.
  L(["255,60,90", "255,185,50", "255,245,220"], [3.5, 7.5], 1.24, 20, { rarity: 3, city: 2, trails: 2, iris: 2, beams: 4, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, shards: 2, arcs: 1 }),
  L(["255,215,80", "0,215,255", "255,255,240"], [3.5, 7.5], 1.34, 22, { rarity: 3, city: 2, trails: 2, iris: 2, beams: 4, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, shards: 3, arcs: 1, prism: true }),
  L(["255,50,200", "0,235,255", "255,240,200"], [3.5, 8], 1.44, 24, { rarity: 3, city: 2, trails: 2, iris: 2, beams: 4, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, shards: 4, arcs: 2, prism: true }),
  // 11-13 LEGENDARY: spotlight 6, mahkota antena, sayap sirkuit emas, orb roh, shard, MEGA BOOM.
  L(["140,90,255", "255,200,80", "255,245,220"], [4, 8.5], 1.68, 26, { rarity: 4, city: 2, trails: 2, iris: 2, beams: 6, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, fins: 1, crown: 1, arcs: 2, shards: 4, orbs: 5, prism: true }),
  L(["255,50,80", "255,170,40", "255,240,190"], [4, 9], 1.8, 28, { rarity: 4, city: 2, trails: 2, iris: 2, beams: 6, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, fins: 2, crown: 1, arcs: 2, shards: 6, orbs: 7, prism: true }),
  L(["0,235,255", "255,60,190", "255,215,100"], [4.5, 9.5], 1.92, 32, { rarity: 4, city: 2, trails: 2, iris: 2, beams: 6, kanji: 16, telemetry: true, vertical: true, kintsugi: true, crest: true, drone: true, fins: 3, crown: 2, arcs: 2, shards: 8, orbs: 9, prism: true }),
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
@keyframes ki-beam { 0%, 100% { transform: rotate(calc(var(--a) - 6deg)) scaleY(0.96); } 50% { transform: rotate(calc(var(--a) + 6deg)) scaleY(1.05); } }
@keyframes ki-pulse { 0%, 100% { opacity: 0.68; } 50% { opacity: 1; } }
@keyframes ki-flick { 0%, 100% { opacity: 1; } 42% { opacity: 1; } 43% { opacity: 0.35; } 45% { opacity: 1; } 47% { opacity: 0.6; } 49% { opacity: 1; } 81% { opacity: 1; } 83% { opacity: 0.4; } 85% { opacity: 1; } }
@keyframes ki-blink { 0%, 46%, 100% { opacity: 1; } 50%, 92% { opacity: 0.15; } }
@keyframes ki-float { 0%, 100% { transform: translateY(-6%); } 50% { transform: translateY(7%); } }
@keyframes ki-sway { 0%, 100% { transform: rotate(calc(var(--a) - 2.6deg)); } 50% { transform: rotate(calc(var(--a) + 2.6deg)); } }
@keyframes ki-hue { to { filter: hue-rotate(360deg); } }
@keyframes ki-scan { 0% { transform: translateY(-130%); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateY(420%); opacity: 0; } }
@keyframes ki-sweep { to { transform: rotate(360deg); } }
@keyframes ki-dash { to { stroke-dashoffset: -240; } }
@keyframes ki-twinkle { 0%, 100% { opacity: 0.25; transform: translate(-50%, -50%) scale(0.82); } 50% { opacity: 0.98; transform: translate(-50%, -50%) scale(1.08); } }
@keyframes ki-drift { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(7deg); } }
@keyframes ki-crown { 0%, 100% { opacity: 0.68; filter: brightness(0.95); } 50% { opacity: 1; filter: brightness(1.25); } }
@keyframes ki-sigil { 0%, 100% { transform: rotate(-6deg) scale(1); } 50% { transform: rotate(-6deg) scale(1.07); } }
@keyframes ki-sheen { from { background-position: -160% 0; } to { background-position: 260% 0; } }
@keyframes ki-rain { from { background-position: 0 0, 0 0; } to { background-position: 0 140px, 0 210px; } }
@keyframes ki-iris-sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
.ki-spin { animation: ki-spin linear infinite; }
.ki-rev { animation-direction: reverse; }
.ki-beam { animation: ki-beam 5.2s ease-in-out infinite; transform-origin: 50% 100%; }
.ki-pulse { animation: ki-pulse 2.8s ease-in-out infinite; }
.ki-flick { animation: ki-flick 5s linear infinite; }
.ki-blink { animation: ki-blink 2.2s linear infinite; }
.ki-float { animation: ki-float 5.4s ease-in-out infinite; }
.ki-hue { animation: ki-hue 10s linear infinite; }
.ki-scan { animation: ki-scan 4.6s linear infinite; }
.ki-sweep { animation: ki-sweep 7.5s linear infinite; }
.ki-dash { animation: ki-dash 3.2s linear infinite; }
.ki-twinkle { animation: ki-twinkle 2.8s ease-in-out infinite; }
.ki-drift { animation: ki-drift 9s ease-in-out infinite; }
.ki-crown { animation: ki-crown 2.4s ease-in-out infinite; }
.ki-sigil { animation: ki-sigil 3.8s ease-in-out infinite; }
.ki-sail { transform-origin: 6% 50%; animation: ki-sway 6s ease-in-out infinite; }
.ki-rain { animation: ki-rain 1.8s linear infinite; }
.ki-react { filter: brightness(calc(1 + var(--cp-surge, 0) * 0.9)) saturate(calc(1 + var(--cp-surge, 0) * 0.38)); }
@media (prefers-reduced-motion: reduce) { .rf-a-spin, [class*="ki-"] { animation: none !important; } }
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
    <svg viewBox="0 0 100 100" className="ki-spin ki-rev ki-react pointer-events-none absolute inset-[-14%] h-[128%] w-[128%]" style={{ animationDuration: "88s" }} aria-hidden="true">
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
    return <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgba(${i % 3 === 0 ? c3 : c1},0.62)`} strokeWidth="0.4" strokeLinecap="round" />;
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-[-13%] h-[126%] w-[126%]">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible ki-react" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.55))` }}>
        <g className="ki-spin ki-rev" style={{ animationDuration: "34s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r="48" fill="none" stroke={`rgba(${c2},0.55)`} strokeWidth="0.55" strokeDasharray="2 3.2" />
          <circle cx="50" cy="50" r="45.2" fill="none" stroke={`rgba(${c1},0.55)`} strokeWidth="0.5" strokeDasharray="14 6 2.5 6" />
          {level >= 2 && <circle cx="50" cy="50" r="50.4" fill="none" stroke={`rgba(${c3},0.65)`} strokeWidth="1.1" strokeDasharray="20 26 3 18" style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />}
        </g>
        <g className="ki-spin" style={{ animationDuration: "72s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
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

/** Skyline megacity: gedung berjendela neon, menara lattice, jalur cahaya shinkansen. */
function KiSkyline({ c1, c2, c3, level, trails }: { c1: string; c2: string; c3: string; level: 1 | 2; trails: 0 | 1 | 2 }) {
  const buildings = Array.from({ length: level >= 2 ? 16 : 10 }, (_, i) => {
    const w = 4.6 + hsh(i + 1) * 3.2;
    const x = i * 6.6 - 3 + hsh(i + 2) * 1.6;
    const h = 8 + hsh(i + 5) * (level >= 2 ? 17 : 12);
    const base = 40;
    const top = base - h;
    const cols = Math.max(2, Math.round(w / 1.6));
    const rows = Math.max(2, Math.round(h / 2.2));
    const wins: ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      for (let cc = 0; cc < cols; cc++) {
        const hv = hsh(i * 31 + r * 7 + cc * 13);
        if (hv < 0.42) continue;
        const col = hv > 0.9 ? c2 : hv > 0.72 ? c3 : c1;
        wins.push(<rect key={`${r}-${cc}`} x={(x + 0.7 + cc * ((w - 1.4) / Math.max(cols - 1, 1))).toFixed(2)} y={(top + 1.6 + r * ((h - 2.6) / rows)).toFixed(2)} width="0.62" height="0.8" fill={`rgb(${col})`} opacity={0.35 + hsh(i + r + cc) * 0.55} />);
      }
    }
    return (
      <g key={i}>
        <rect x={x.toFixed(2)} y={top.toFixed(2)} width={w.toFixed(2)} height={h.toFixed(2)} fill="#04070f" fillOpacity="0.92" stroke={`rgba(${c2},0.32)`} strokeWidth="0.14" />
        <rect x={x.toFixed(2)} y={top.toFixed(2)} width={w.toFixed(2)} height="0.42" fill={`rgb(${c1})`} opacity="0.7" />
        {hsh(i + 9) > 0.55 && (
          <>
            <line x1={(x + w / 2).toFixed(2)} y1={top.toFixed(2)} x2={(x + w / 2).toFixed(2)} y2={(top - 3.2 - hsh(i + 3) * 3).toFixed(2)} stroke={`rgba(${c3},0.7)`} strokeWidth="0.24" />
            <circle cx={(x + w / 2).toFixed(2)} cy={(top - 3.4 - hsh(i + 3) * 3).toFixed(2)} r="0.44" fill={`rgb(${c3})`} className="ki-blink" style={{ animationDelay: `${(hsh(i) * 2).toFixed(2)}s` }} />
          </>
        )}
        <rect x={(x + w * 0.15).toFixed(2)} y={(top + h * 0.32).toFixed(2)} width={(w * 0.7).toFixed(2)} height="0.26" fill={`rgb(${c2})`} opacity="0.55" />
        {wins}
      </g>
    );
  });
  // Menara lattice kiri (ikon kota)
  const tx = 12;
  const tower = (
    <g style={{ filter: `drop-shadow(0 0 2px rgba(${c3},0.7))` }}>
      <path d={Array.from({ length: 9 }, (_, i) => {
        const y1 = 39 - i * 3.1;
        const y2 = y1 - 3.1;
        const w1 = 5.6 - i * 0.58;
        const w2 = 5.6 - (i + 1) * 0.58;
        return `M${tx - w1} ${y1} L${tx - w2} ${y2} L${tx + w2} ${y2} L${tx + w1} ${y1} Z M${tx - w1} ${y1} L${tx + w2} ${y2} M${tx + w1} ${y1} L${tx - w2} ${y2}`;
      }).join(" ")} fill="none" stroke={`rgb(${c3})`} strokeWidth="0.32" opacity="0.86" />
      <line x1={tx} y1="39" x2={tx} y2="2.6" stroke={`rgb(${c3})`} strokeWidth="0.34" opacity="0.8" />
      <circle cx={tx} cy="2.6" r="0.62" fill={`rgb(${c3})`} className="ki-blink" />
    </g>
  );
  const tx2 = 86;
  const tower2 = (
    <g style={{ filter: `drop-shadow(0 0 2px rgba(${c2},0.65))`, opacity: 0.85 }} transform={`translate(${tx2} 0)`}>
      <path d={Array.from({ length: 7 }, (_, i) => {
        const y1 = 39 - i * 3.3;
        const y2 = y1 - 3.3;
        const w1 = 3.8 - i * 0.5;
        const w2 = 3.8 - (i + 1) * 0.5;
        return `M${-w1} ${y1} L${-w2} ${y2} L${w2} ${y2} L${w1} ${y1} Z M${-w1} ${y1} L${w2} ${y2} M${w1} ${y1} L${-w2} ${y2}`;
      }).join(" ")} fill="none" stroke={`rgb(${c2})`} strokeWidth="0.32" opacity="0.85" />
      <line x1="0" y1="39" x2="0" y2="9" stroke={`rgb(${c2})`} strokeWidth="0.3" />
      <circle cx="0" cy="9" r="0.55" fill={`rgb(${c3})`} className="ki-blink" style={{ animationDelay: "0.7s" }} />
    </g>
  );
  const trailLines = [
    { y: 30.5, col: c1, dur: "3.4s", dash: "14 86", delay: "0s" },
    { y: 33.2, col: c3, dur: "4.6s", dash: "22 120", delay: "-1.3s" },
    { y: 36.4, col: c2, dur: "3.9s", dash: "10 74", delay: "-2.2s" },
  ].slice(0, trails === 2 ? 3 : 2);
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute" style={{ left: "-16%", right: "-16%", bottom: "-6%", height: "46%" }}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 4px rgba(${c1},0.28))` }}>
        <g opacity={level >= 2 ? 1 : 0.84}>{buildings}</g>
        {tower}
        {tower2}
        {/* elevated maglev line */}
        <path d="M0 31 Q50 26 100 31" fill="none" stroke={`rgba(${c1},0.4)`} strokeWidth="0.34" />
        <path d="M0 32.4 Q50 27.4 100 32.4" fill="none" stroke={`rgba(${c3},0.35)`} strokeWidth="0.22" strokeDasharray="2 3" />
        {trailLines.map((t, i) => (
          <line key={i} x1="0" y1={t.y} x2="100" y2={t.y} stroke={`rgb(${t.col})`} strokeWidth="0.6" strokeLinecap="round" strokeDasharray={t.dash} className="ki-dash" style={{ animationDuration: t.dur, animationDelay: t.delay, filter: `drop-shadow(0 0 2px rgb(${t.col}))` }} />
        ))}
      </svg>
    </div>
  );
}

/** Spotlight panggung megah bervolume: kipas berkas cahaya yang bergoyang. */
function KiBeams({ c1, c2, c3, count }: { c1: string; c2: string; c3: string; count: number }) {
  if (count <= 0) return null;
  const angles = count <= 2 ? [-54, 54] : count <= 4 ? [-72, -25, 25, 72] : [-80, -50, -18, 18, 50, 80];
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute inset-0" style={{ mixBlendMode: "screen" }}>
      {angles.map((deg, i) => {
        const col = i % 3 === 0 ? c3 : i % 3 === 1 ? c1 : c2;
        return (
          <span
            key={i}
            className="ki-beam absolute"
            style={{
              left: "50%",
              bottom: "48%",
              width: "15%",
              height: "88%",
              marginLeft: "-7.5%",
              ["--a" as string]: `${deg}deg`,
              animationDelay: `${-(i * 1.37) % 5}s`,
              animationDuration: `${4.6 + (i % 3) * 0.9}s`,
              background: `linear-gradient(to top, rgba(${col},0.34) 0%, rgba(${col},0.16) 38%, rgba(${col},0.04) 72%, transparent 100%)`,
              clipPath: "polygon(40% 100%, 60% 100%, 100% 0%, 0% 0%)",
              opacity: 0.72,
              filter: `blur(0.6px) drop-shadow(0 0 4px rgba(${col},0.55))`,
            }}
          />
        );
      })}
    </div>
  );
}

/** Drone pengintai melayang dengan sorot pemindai. */
function KiDrone({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  return (
    <div aria-hidden="true" className="ki-float ki-react pointer-events-none absolute" style={{ right: "-13%", top: "-13%", width: "23%", height: "36%" }}>
      <svg viewBox="0 0 70 100" className="h-full w-full overflow-visible">
        <polygon points="26,44 44,44 52,92 18,92" fill={`rgba(${c1},0.16)`} />
        <polygon points="31,46 39,46 42,90 28,90" fill={`rgba(${c3},0.1)`} />
        <line x1="35" y1="46" x2="35" y2="90" stroke={`rgba(${c3},0.7)`} strokeWidth="0.6" strokeDasharray="1.4 2.6" className="ki-pulse" />
        <ellipse cx="35" cy="22" rx="25" ry="8" fill="none" stroke={`rgba(${c2},0.65)`} strokeWidth="0.8" strokeDasharray="5 3" className="ki-pulse" />
        {/* bodi drone */}
        <g className="ki-flick" style={{ filter: `drop-shadow(0 0 4px rgba(${c1},0.9))` }}>
          <polygon points="35,4 47,15 49,32 35,44 21,32 23,15" fill="#040812" stroke={`rgb(${c1})`} strokeWidth="1.3" />
          <polygon points="35,10 42,18 43,30 35,37 27,30 28,18" fill={`rgba(${c2},0.14)`} stroke={`rgb(${c2})`} strokeWidth="0.6" />
          <circle cx="35" cy="24" r="5.6" fill="#02040a" stroke={`rgb(${c3})`} strokeWidth="0.9" />
          <circle cx="35" cy="24" r="3.2" fill={`rgb(${c1})`} opacity="0.9" />
          <circle cx="35" cy="24" r="1.5" fill="#fff" />
          <line x1="35" y1="4" x2="35" y2="1" stroke={`rgb(${c3})`} strokeWidth="0.8" />
          <circle cx="35" cy="1" r="1" fill={`rgb(${c3})`} className="ki-blink" />
          <rect x="14" y="19" width="7" height="4" rx="1" fill={`rgba(${c2},0.75)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
          <rect x="49" y="19" width="7" height="4" rx="1" fill={`rgba(${c2},0.75)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
          <rect x="13" y="34" width="6" height="9" rx="1.2" fill={`rgba(${c2},0.35)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
          <rect x="51" y="34" width="6" height="9" rx="1.2" fill={`rgba(${c2},0.35)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
        </g>
        <text x="35" y="52" textAnchor="middle" fontSize="4" fontWeight="700" letterSpacing="0.8" fill={`rgb(${c3})`} fontFamily={MONO} opacity="0.9">KRM-07</text>
      </svg>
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

/** Kurung sudut HUD + label koordinat Tokyo (epic+). */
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
      <span className="absolute select-none font-bold" style={{ left: "-15%", top: "-8.2%", fontSize: "clamp(4.5px, 5.5%, 8px)", letterSpacing: "0.12em", color: `rgb(${c1})`, fontFamily: MONO, textShadow: `0 0 5px rgb(${c1})`, whiteSpace: "nowrap" }}>
        {`${code} // 東京 ${clock}`}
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
      <span aria-hidden="true" className="ki-flick pointer-events-none absolute select-none" style={{ ...styleBase, left: "-18%", top: "9%", color: `rgb(${c1})`, textShadow: `0 0 7px rgb(${c1}), 0 0 2px #fff` }}>
        電脳都市
      </span>
      <span aria-hidden="true" className="ki-flick pointer-events-none absolute select-none" style={{ ...styleBase, right: "-18%", bottom: "8%", color: `rgb(${c3})`, textShadow: `0 0 7px rgb(${c3}), 0 0 2px #fff`, animationDelay: "1.3s" }}>
        不夜城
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

/** Sayap sirkuit emas (legendary): bilah PCB bercahaya yang mengepak pelan. */
function KiFinPair({ c1, c2, c3, compact, level, lower }: { c1: string; c2: string; c3: string; compact: boolean; level: 1 | 2 | 3; lower?: boolean }) {
  const width = lower ? 34 : level === 1 ? 38 : level === 2 ? 50 : 58;
  const height = lower ? 26 : level === 1 ? 34 : 48;
  const top = lower ? "58%" : level === 1 ? "34%" : "24%";
  const wing = (
    <svg viewBox="0 0 120 100" preserveAspectRatio="none" className="ki-sail ki-react absolute inset-0 h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.5))` }}>
      <defs>
        <linearGradient id={`kf-${level}-${lower ? "b" : "t"}-${c1.replace(/[^0-9]/g, "")}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#050914" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#060a18" stopOpacity="0.86" />
          <stop offset="1" stopColor={`rgb(${c2})`} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {/* bilah utama */}
      <polygon points="6,44 62,16 116,22 118,27 66,24 8,54" fill={`url(#kf-${level}-${lower ? "b" : "t"}-${c1.replace(/[^0-9]/g, "")})`} stroke={`rgb(${c2})`} strokeWidth="0.9" strokeLinejoin="miter" />
      {/* bilah tengah */}
      <polygon points="8,50 82,38 120,50 118,56 84,46 10,58" fill="#050a16" fillOpacity="0.9" stroke={`rgb(${c1})`} strokeWidth="0.75" />
      {/* bilah bawah */}
      <polygon points="10,57 60,68 102,86 100,90 58,73 12,63" fill="#040812" fillOpacity="0.88" stroke={`rgb(${c3})`} strokeWidth="0.7" />
      {/* jalur sirkuit emas */}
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
            animation: `ki-sway ${5.8 + level * 0.5}s ease-in-out infinite`,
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
        {/* permata tengah */}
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

/** Lembaran emas / shard mengorbit di zona luar (mythic+). */
function KiShards({ c1, c2, c3, count, seed }: { c1: string; c2: string; c3: string; count: number; seed: number }) {
  if (count <= 0) return null;
  const items = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + seed * 0.37;
    const [x, y] = polar(53 + (i % 3) * 2.6, a);
    const col = i % 3 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
    const rot = 12 + ((i * 37 + seed * 13) % 52);
    const s = 0.72 + ((i * 19) % 5) * 0.08;
    return (
      <span key={i} className="ki-twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${5.2 * s}%`, height: `${9 * s}%`, transform: "translate(-50%,-50%)", animationDelay: `${(i * 0.43) % 2.6}s` }}>
        <span style={{ display: "block", width: "100%", height: "100%", transform: `rotate(${rot}deg)` }}>
          <svg viewBox="0 0 14 24" className="h-full w-full overflow-visible">
            <polygon points="7,0 14,12 7,24 0,12" fill={`rgba(${col},0.24)`} stroke={`rgb(${col})`} strokeWidth="1.1" style={{ filter: `drop-shadow(0 0 2.5px rgb(${col}))` }} />
            <line x1="7" y1="2" x2="7" y2="22" stroke={`rgba(255,248,220,0.85)`} strokeWidth="0.65" />
            <line x1="2" y1="12" x2="12" y2="12" stroke="rgba(255,255,255,0.5)" strokeWidth="0.45" />
          </svg>
        </span>
      </span>
    );
  });
  return (
    <div aria-hidden="true" className="ki-drift ki-react pointer-events-none absolute inset-[-12%]">
      {items}
    </div>
  );
}

/** Busur holo besar di belakang bingkai (mythic/legendary). */
function KiArcs({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  return (
    <div aria-hidden="true" className="ki-react pointer-events-none absolute" style={{ inset: "-22%" }}>
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <g className="ki-spin" style={{ animationDuration: "58s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
          <circle cx="50" cy="50" r="46" fill="none" stroke={`rgba(${c2},0.5)`} strokeWidth="0.7" strokeDasharray="26 12 4 12" />
          <circle cx="50" cy="50" r="42" fill="none" stroke={`rgba(${c1},0.28)`} strokeWidth="0.35" strokeDasharray="1.5 5" />
          {level >= 2 && <circle cx="50" cy="50" r="49" fill="none" stroke={`rgba(${c3},0.45)`} strokeWidth="0.45" strokeDasharray="3 7" />}
        </g>
        <g className="ki-spin ki-rev" style={{ animationDuration: "80s", transformOrigin: "50px 50px", transformBox: "view-box" }}>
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

/** Ornamen kota kecil di dalam lingkaran avatar (di atas foto, lembut). */
function KiInnerCity({ c1, c2, c3, tierIndex }: { c1: string; c2: string; c3: string; tierIndex: number }) {
  const blocks = Array.from({ length: 12 }, (_, i) => {
    const w = 6 + hsh(i + 41) * 5;
    const x = i * 8.4 - 2;
    const h = 5 + hsh(i + 47) * 13;
    const y = 40 - h;
    return { x, y, w, h, i };
  });
  return (
    <>
      {/* langit malam + grid perspektif + hujan */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(1.2px 1.2px at 22% 26%, rgba(${c3},0.72), transparent 100%), radial-gradient(1px 1px at 74% 18%, rgba(${c1},0.8), transparent 100%), radial-gradient(1px 1px at 38% 72%, rgba(${c3},0.55), transparent 100%), radial-gradient(1px 1px at 84% 64%, rgba(${c2},0.7), transparent 100%), linear-gradient(rgba(${c1},0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(${c2},0.09) 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 100% 100%, 18px 18px, 18px 18px",
          backgroundPosition: "0 0, 0 0, 0 0, 0 0, center 70%, center 70%",
          WebkitMaskImage: "radial-gradient(circle, transparent 34%, #000 86%)",
          maskImage: "radial-gradient(circle, transparent 34%, #000 86%)",
          opacity: 0.9,
        }}
      />
      {/* skyline mini di tepi bawah */}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] w-full" style={{ WebkitMaskImage: "linear-gradient(to top, #000 30%, transparent 100%)", maskImage: "linear-gradient(to top, #000 30%, transparent 100%)" }} aria-hidden="true">
        <g opacity="0.92">
          {blocks.map((b) => (
            <g key={b.i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#04070f" fillOpacity="0.9" />
              <rect x={b.x} y={b.y} width={b.w} height="0.5" fill={`rgb(${b.i % 3 === 0 ? c3 : c1})`} opacity="0.75" />
              {Array.from({ length: 4 }, (_, r) => (hsh(b.i * 7 + r) > 0.45 ? <rect key={r} x={b.x + 0.8 + (r % 2) * (b.w * 0.45)} y={b.y + 1.6 + r * 2.1} width="1.1" height="1.1" fill={`rgb(${r % 2 ? c1 : c3})`} opacity="0.6" /> : null))}
            </g>
          ))}
        </g>
        <path d="M0 34 Q50 29 100 34" fill="none" stroke={`rgba(${c1},0.55)`} strokeWidth="0.5" />
        <line x1="0" y1="35.4" x2="100" y2="35.4" stroke={`rgb(${c3})`} strokeWidth="0.45" strokeDasharray="8 50" className="ki-dash" style={{ animationDuration: "2.8s", filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />
      </svg>
      {/* kanji vertikal watermark */}
      <span className="pointer-events-none absolute select-none" style={{ writingMode: "vertical-rl", right: "7%", top: "12%", fontFamily: JP_FONT, fontWeight: 800, fontSize: "clamp(10px, 13%, 20px)", letterSpacing: "0.16em", color: `rgb(${c3})`, opacity: 0.18, textShadow: `0 0 8px rgb(${c3})` }}>
        東京{["零", "灯", "夢", "紅", "星", "金", "光", "神", "極", "雷", "上", "煌"][Math.max(0, tierIndex - 1) % 12]}
      </span>
      {/* hujan neon tipis */}
      <div className="ki-rain pointer-events-none absolute inset-0" style={{ backgroundImage: `repeating-linear-gradient(100deg, transparent 0 13px, rgba(${c1},0.12) 13px 13.6px, transparent 13.6px 29px), repeating-linear-gradient(100deg, transparent 0 22px, rgba(${c3},0.09) 22px 22.6px, transparent 22.6px 47px)`, backgroundSize: "100% 140px, 100% 210px", opacity: tierIndex > 0 ? 0.7 : 0.3 }} />
      {tierIndex > 0 && (
        <div className="ki-sweep pointer-events-none absolute inset-[-20%]" style={{ background: `conic-gradient(from 0deg, transparent 0 77%, rgba(${c3},0.09) 90%, rgba(${c1},0.13) 96%, transparent 100%)`, mixBlendMode: "screen", opacity: 0.7 }} />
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

      {/* Aura KIRAMEKI (WebGL2): megacity neon, kanji holo, spotlight, kintsugi, kinpaku, BOOM. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <KiramekiAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.8 + look.aura * 0.3}
            grade={tierIndex / (CYBER_LOOKS.length - 1)}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      {/* Spotlight panggung di belakang segalanya */}
      {!compact && <KiBeams c1={c1} c2={c2} c3={c3} count={look.beams} />}

      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "ki-hue" : "")}>
        {look.arcs > 0 && !compact && <KiArcs c1={c1} c2={c2} c3={c3} level={look.arcs as 1 | 2} />}
        {look.city > 0 && <KiSkyline c1={c1} c2={c2} c3={c3} level={look.city as 1 | 2} trails={look.trails} />}
        {look.fins > 0 && !compact && (
          <>
            {look.fins === 3 && <KiFinPair c1={c1} c2={c2} c3={c3} compact={compact} level={look.fins} lower />}
            <KiFinPair c1={c1} c2={c2} c3={c3} compact={compact} level={look.fins as 1 | 2 | 3} />
          </>
        )}
        {look.iris > 0 && <KiIris c1={c1} c2={c2} c3={c3} level={look.iris as 1 | 2} />}
        <KiTicks c1={c1} c2={c2} count={look.ticks} />
        {look.kanji > 0 && !compact && (
          <>
            <KiKanjiRing c1={c1} c2={c2} c3={c3} count={Math.min(look.kanji, 12)} pad={14} seconds={64} reverse={false} gold={false} compact={compact} />
            {look.rarity >= 3 && <KiKanjiRing c1={c2} c2={c1} c3={c3} count={16} pad={22} seconds={92} reverse gold compact={compact} />}
          </>
        )}
        {look.kintsugi && <KiKintsugi c3={c3} c2={c2} />}
        {look.shards > 0 && !compact && <KiShards c1={c1} c2={c2} c3={c3} count={look.shards} seed={tierIndex} />}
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

      {look.drone && !compact && <KiDrone c1={c1} c2={c2} c3={c3} />}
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
        <KiInnerCity c1={c1} c2={c2} c3={c3} tierIndex={tierIndex} />
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;
