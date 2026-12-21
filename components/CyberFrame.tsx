"use client";

import type { CSSProperties, ReactNode } from "react";
import SingularityAura from "@/components/SingularityAura";
import SpiritOrbs from "@/components/SpiritOrbs";
import { getGachaFrameMeta } from "@/lib/gacha-rewards";

// ---------------------------------------------------------------------------
// SISI CYBER — SINGULARITY // HORIZON PERISTIWA KUANTUM.
// Tema kosmik-reaktor: avatar sebagai inti singularitas, dikelilingi cakram akresi,
// gerbang heksagon (stargate), cincin rune Yunani/matematika, astrolabe armiler,
// layar foton, mahkota kuasar, sigil heksagon, dan probe plasma.
// Lapisan WebGL2 di SingularityAura menghidupkan alam semesta yang sama: nebula, bintang,
// cakram akresi Doppler, gerbang hex warp, cincin rune, jet pulsar, web pusaran ruang-waktu,
// sigil heksagram, heliks kuantum, kristal shard, partikel instanced, bloom HDR 2 tingkat,
// streak anamorfik, lensa gravitasi, zoom-blur, refraksi shockwave, dan glitch slice.
// SingularityAura mengirim --cp-surge (0..1) ke root frame tiap OVERDRIVE BOOM; semua ".sg-react" ikut menyala.
// Hanya didapat dari Gacha. Tiap RARITY punya identitas visual sendiri:
//   rare (1-4)   : gerbang hex tipis, telemetri, gerbang bintang, aura tenang
//   epic (5-7)   : + cincin rune, lattice foton, probe plasma, jet pulsar, kurung HUD, sigil mini
//   mythic (8-10): + prisma pelangi, astrolabe, sigil hex, lebih banyak rune, halo bintang, pulsar kuat
//   legend (11-13): + mahkota kuasar, halo singularitas, layar foton (1/2/3), cincin atom (0/1/2),
//                    kristal shard, orb roh, dua cincin rune, MEGA BOOM tiap siklus genap.
// Indeks tier 5 / 8 / 11 sebagai awal rarity juga dipakai SingularityAura (T_EPIC / T_MYTHIC / T_LEG).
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
  /** Jumlah satelit simbol (Yunani/matematika) pada orbit dalam. */
  runes: number;
  /** Kurung sudut HUD + label koordinat (epic+). */
  telemetry: boolean;
  /** Gerbang heksagon (stargate) di belakang frame (rare+). */
  gate: boolean;
  /** Lattice foton segi delapan (epic+). */
  lattice: boolean;
  /** Jet pulsar vertikal (epic+; lebih kuat di mythic/legendary). */
  pulsar: boolean;
  /** Astrolabe armiler: jumlah cincin miring (mythic+). */
  astrolabe: number;
  /** Mahkota kuasar 24 sinar (legendary). */
  crown: boolean;
  /** Halo besar berdenyut (legendary). */
  halo: boolean;
  /** Layar foton: 0 = tanpa, 1 = kecil, 2 = besar, 3 = dua pasang (legendary, tampilan penuh). */
  sails: 0 | 1 | 2 | 3;
  /** Jumlah cincin atom miring di belakang foto (legendary, tampilan penuh). */
  gyro: 0 | 1 | 2;
  /** Jumlah orb roh yang melintas (legendary; di dock dibatasi 3). */
  orbs: number;
  /** Probe plasma yang melayang (epic+). */
  beacon: boolean;
  /** Sigil heksagon bersimbol (mythic+). */
  sigil: boolean;
  /** Jumlah kristal shard yang melayang di orbit luar (mythic/legendary). */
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
  runes: 0,
  telemetry: false,
  gate: false,
  lattice: false,
  pulsar: false,
  astrolabe: 0,
  crown: false,
  halo: false,
  sails: 0,
  gyro: 0,
  orbs: 0,
  beacon: false,
  sigil: false,
  shards: 0,
  ...extra,
});

export const CYBER_LOOKS: CyberLook[] = [
  // 0: polos (belum punya aura)
  L(["125,135,170", "170,180,215", "225,232,255"], [1.5, 3], 0, 0),
  // 1-4 RARE: gerbang hex tipis, telemetri redup, aura tenang.
  L(["0,210,255", "90,100,255", "220,245,255"], [2, 4], 0.32, 6, { rarity: 1, gate: true }),
  L(["150,90,255", "0,180,255", "235,225,255"], [2, 4.5], 0.4, 8, { rarity: 1, gate: true, runes: 3 }),
  L(["0,255,190", "40,140,255", "230,255,250"], [2, 5], 0.5, 10, { rarity: 1, gate: true, runes: 4 }),
  L(["255,60,190", "90,90,255", "255,240,255"], [2.5, 5.5], 0.6, 12, { rarity: 1, gate: true, runes: 5 }),
  // 5-7 EPIC: cincin rune, lattice foton, probe plasma, jet pulsar, kurung HUD, sigil mini.
  L(["255,180,40", "255,80,60", "255,248,215"], [3, 6.5], 0.9, 14, { rarity: 2, gate: true, runes: 6, telemetry: true, lattice: true, pulsar: true, beacon: true }),
  L(["0,235,220", "150,255,70", "235,255,245"], [3, 6.5], 1.0, 16, { rarity: 2, gate: true, runes: 7, telemetry: true, lattice: true, pulsar: true, beacon: true }),
  L(["120,90,255", "255,70,200", "240,235,255"], [3, 7], 1.1, 18, { rarity: 2, gate: true, runes: 8, telemetry: true, lattice: true, pulsar: true, beacon: true }),
  // 8-10 MYTHIC: prisma, astrolabe armiler, sigil hex, bintang mengorbit, shard kristal.
  L(["255,70,100", "255,190,60", "255,246,235"], [3.5, 7.5], 1.22, 20, { rarity: 3, gate: true, runes: 9, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 1, shards: 2 }),
  L(["255,225,80", "0,210,255", "255,255,240"], [3.5, 7.5], 1.32, 22, { rarity: 3, gate: true, runes: 10, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 1, shards: 3, prism: true }),
  L(["0,235,255", "255,55,210", "255,255,255"], [3.5, 8], 1.42, 24, { rarity: 3, gate: true, runes: 11, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 2, shards: 4, prism: true }),
  // 11-13 LEGENDARY: mahkota kuasar, halo singularitas, layar foton, cincin atom, orb roh, shard, MEGA BOOM.
  L(["120,90,255", "0,230,255", "255,225,140"], [4, 8.5], 1.65, 26, { rarity: 4, gate: true, runes: 12, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 2, crown: true, halo: true, sails: 1, gyro: 0, orbs: 5, shards: 4, prism: true }),
  L(["255,50,80", "255,150,30", "255,235,170"], [4, 9], 1.78, 28, { rarity: 4, gate: true, runes: 14, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 2, crown: true, halo: true, sails: 2, gyro: 1, orbs: 7, shards: 6, prism: true }),
  L(["0,225,255", "255,70,210", "255,215,110"], [4.5, 9.5], 1.9, 32, { rarity: 4, gate: true, runes: 16, telemetry: true, lattice: true, pulsar: true, beacon: true, sigil: true, astrolabe: 2, crown: true, halo: true, sails: 3, gyro: 2, orbs: 9, shards: 8, prism: true }),
];

const SYMBOLS = ["α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "λ", "μ", "π", "Σ", "Ω", "Δ", "∞", "∑", "Φ", "Ψ", "Ξ", "∂", "∇", "√", "≈", "≠"];

const CYBER_FRAME_CSS = `
@keyframes rf-spin { to { transform: rotate(360deg); } }
.rf-a-spin { animation-name: rf-spin; animation-timing-function: linear; animation-iteration-count: infinite; }
.rf-a-rev { animation-direction: reverse; }
.rf-still .rf-a-spin, .rf-still [class*="sg-"] { animation-play-state: paused !important; }
@keyframes sg-spin-kf { to { transform: rotate(360deg); } }
@keyframes sg-pulse { 0%, 100% { opacity: 0.72; } 50% { opacity: 1; } }
@keyframes sg-float { 0%, 100% { transform: translateY(-5%); } 50% { transform: translateY(5%); } }
@keyframes sg-flicker { 0%, 100% { opacity: 1; } 41% { opacity: 1; } 42% { opacity: 0.35; } 44% { opacity: 1; } 46% { opacity: 0.55; } 48% { opacity: 1; } 82% { opacity: 1; } 84% { opacity: 0.4; } 86% { opacity: 1; } }
@keyframes sg-hue { to { filter: hue-rotate(360deg); } }
@keyframes sg-scan { 0% { transform: translateY(-30%); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateY(430%); opacity: 0; } }
@keyframes sg-beam { 0%, 100% { opacity: 0.55; transform: scaleY(0.9); } 50% { opacity: 1; transform: scaleY(1.08); } }
@keyframes sg-crown { 0%, 100% { opacity: 0.62; } 50% { opacity: 1; } }
@keyframes sg-sigil { 0%, 100% { transform: rotate(-7deg) scale(1); } 50% { transform: rotate(-7deg) scale(1.07); } }
@keyframes sg-sail { 0%, 100% { transform: rotate(-2.4deg) skewY(0deg); } 50% { transform: rotate(3deg) skewY(1.4deg); } }
@keyframes sg-halo { 0%, 100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.03); } }
@keyframes sg-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.95; } }
@keyframes sg-drift { 0%, 100% { transform: translate(0, 0) rotate(0deg); } 50% { transform: translate(8%, -10%) rotate(10deg); } }
@keyframes sg-sweep { to { transform: rotate(360deg); } }
.sg-spin { animation: sg-spin-kf 32s linear infinite; }
.sg-rev { animation-direction: reverse; }
.sg-flicker { animation: sg-flicker 4.4s linear infinite; }
.sg-float { animation: sg-float 4.8s ease-in-out infinite; }
.sg-pulse { animation: sg-pulse 2.6s ease-in-out infinite; }
.sg-hue { animation: sg-hue 9s linear infinite; }
.sg-scan { animation: sg-scan 4.2s linear infinite; }
.sg-beam { animation: sg-beam 2.8s ease-in-out infinite; }
.sg-crown { animation: sg-crown 2.2s ease-in-out infinite; }
.sg-sigil { animation: sg-sigil 3.6s ease-in-out infinite; }
.sg-sail { transform-origin: 100% 58%; animation: sg-sail 5.2s ease-in-out infinite; }
.sg-halo { animation: sg-halo 2.8s ease-in-out infinite; }
.sg-twinkle { animation: sg-twinkle 2.8s ease-in-out infinite; }
.sg-drift { animation: sg-drift 9s ease-in-out infinite; }
.sg-sweep { animation: sg-sweep 6.5s linear infinite; }
.sg-react { filter: brightness(calc(1 + var(--cp-surge, 0) * 0.85)) saturate(calc(1 + var(--cp-surge, 0) * 0.35)); }
@media (prefers-reduced-motion: reduce) { .rf-a-spin, [class*="sg-"] { animation: none !important; } }
`;

function polar(r: number, a: number) {
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
}

function hexPoints(r: number, offset = 0) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = offset + (i / 6) * Math.PI * 2;
    const [x, y] = polar(r, a);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

function starPolygon(n: number, step: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((i * step) / n) * Math.PI * 2;
    const [x, y] = polar(r, a);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(" ");
}

/** Gerigi telemetri di luar bingkai (nuansa instrumen observatorium). */
function SingTicks({ c1, c2, count }: { c1: string; c2: string; count: number }) {
  if (count <= 0) return null;
  const lines = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 5 === 0;
    const [x1, y1] = polar(long ? 43 : 44.2, a);
    const [x2, y2] = polar(47, a);
    return <line key={i} x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} stroke={`rgb(${long ? c1 : c2})`} strokeWidth={long ? 0.9 : 0.45} opacity={long ? 0.95 : 0.65} />;
  });
  return (
    <svg viewBox="0 0 100 100" className="sg-spin sg-rev sg-react pointer-events-none absolute inset-[-8%] h-[116%] w-[116%]" style={{ animationDuration: "72s" }} aria-hidden="true">
      {lines}
    </svg>
  );
}

/** Gerbang heksagon (stargate) di belakang frame: dua lapis berputar berlawanan. */
function SingGate({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: number }) {
  const g1 = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <div aria-hidden="true" className="sg-react pointer-events-none absolute inset-[-12%]">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c1},0.55))` }}>
        <g className="sg-spin" style={{ animationDuration: "58s", ...g1 }}>
          <polygon points={hexPoints(46)} fill="none" stroke={`rgba(${c1},${0.55 + level * 0.1})`} strokeWidth="0.8" />
          <polygon points={hexPoints(42.5, 0.3)} fill="none" stroke={`rgba(${c2},0.5)`} strokeWidth="0.5" strokeDasharray="3 2 0.8 2" />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            const [x, y] = polar(46, a);
            return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={i % 2 === 0 ? 0.9 : 0.6} fill={`rgb(${i % 2 === 0 ? c3 : c2})`} />;
          })}
        </g>
        <g className="sg-spin sg-rev" style={{ animationDuration: "84s", ...g1 }}>
          <polygon points={hexPoints(39, Math.PI / 6)} fill="none" stroke={`rgba(${c2},${0.4 + level * 0.08})`} strokeWidth="0.6" />
          <polygon points={hexPoints(34.5)} fill="none" stroke={`rgba(${c3},0.32)`} strokeWidth="0.4" strokeDasharray="1 3" />
        </g>
      </svg>
    </div>
  );
}

/** Lattice foton segi delapan (epic+): garis bintang {8/3} berputar pelan. */
function SingLattice({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const [x, y] = polar(45, (i / 8) * Math.PI * 2);
    return { x, y };
  });
  return (
    <div aria-hidden="true" className="sg-react pointer-events-none absolute inset-[-9%]">
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <g className="sg-spin" style={{ animationDuration: "110s", transformBox: "fill-box", transformOrigin: "center" }}>
          <polygon points={starPolygon(8, 3, 44)} fill="none" stroke={`rgba(${c1},0.42)`} strokeWidth="0.45" />
          <polygon points={starPolygon(8, 1, 40)} fill="none" stroke={`rgba(${c3},0.3)`} strokeWidth="0.35" strokeDasharray="1.5 3" />
          {nodes.map((n, i) => (
            <g key={i}>
              <circle cx={n.x.toFixed(2)} cy={n.y.toFixed(2)} r="1" fill={`rgb(${i % 2 ? c2 : c3})`} style={{ filter: `drop-shadow(0 0 2px rgb(${i % 2 ? c2 : c3}))` }} />
              <circle cx={n.x.toFixed(2)} cy={n.y.toFixed(2)} r="2.2" fill="none" stroke={`rgba(${c1},0.5)`} strokeWidth="0.35" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

/** Armillary astrolabe: cincin-cincin miring berputar pelan di belakang foto. */
function SingAstrolabe({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: number }) {
  const rings = [
    { ry: 30, color: c2, seconds: 64, reverse: false, start: -22, nodes: 3 },
    { ry: 53, color: c1, seconds: 88, reverse: true, start: 31, nodes: 4 },
  ].slice(0, level);
  return (
    <>
      {rings.map((r, i) => (
        <div key={i} aria-hidden="true" className={"sg-spin sg-react pointer-events-none absolute " + (r.reverse ? "sg-rev" : "")} style={{ inset: "-25%", animationDuration: `${r.seconds}s` }}>
          <svg viewBox="-100 -100 200 200" className="h-full w-full overflow-visible" style={{ transform: `rotate(${r.start}deg)`, filter: `drop-shadow(0 0 2.5px rgba(${r.color},0.55))` }}>
            <ellipse rx="96" ry={r.ry} fill="none" stroke={`rgba(${r.color},0.78)`} strokeWidth="0.85" />
            <ellipse rx="91" ry={r.ry - 4.5} fill="none" stroke={`rgba(${c3},0.48)`} strokeWidth="0.55" strokeDasharray="1.5 4.5" />
            <ellipse rx="78" ry={r.ry * 0.8} fill="none" stroke={`rgba(${c1},0.28)`} strokeWidth="0.4" />
            {Array.from({ length: r.nodes }, (_, n) => {
              const a = (n / r.nodes) * Math.PI * 2 + 0.55;
              const x = Math.cos(a) * 96;
              const y = Math.sin(a) * r.ry;
              return (
                <g key={n}>
                  <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.6" fill="#040816" stroke={`rgb(${r.color})`} strokeWidth="0.8" />
                  <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.6" fill={`rgb(${c3})`} />
                </g>
              );
            })}
          </svg>
        </div>
      ))}
    </>
  );
}

/** Kurung sudut HUD + label koordinat kosmik (epic+). */
function SingTelemetry({ c1, c2, c3, label, tierIndex }: { c1: string; c2: string; c3: string; label: string; tierIndex: number }) {
  const corners: { pos: CSSProperties; edges: CSSProperties; color: string }[] = [
    { pos: { left: "-13%", top: "-12%" }, edges: { borderLeftWidth: 2, borderTopWidth: 2 }, color: c3 },
    { pos: { right: "-13%", top: "-12%" }, edges: { borderRightWidth: 2, borderTopWidth: 2 }, color: c2 },
    { pos: { left: "-13%", bottom: "-10%" }, edges: { borderLeftWidth: 2, borderBottomWidth: 2 }, color: c2 },
    { pos: { right: "-13%", bottom: "-10%" }, edges: { borderRightWidth: 2, borderBottomWidth: 2 }, color: c3 },
  ];
  const code = `SGL-${String(tierIndex).padStart(2, "0")}`;
  return (
    <div aria-hidden="true" className="sg-react pointer-events-none absolute inset-0">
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
          left: "-14%",
          top: "-7.2%",
          fontSize: "clamp(4.5px, 5.5%, 8px)",
          letterSpacing: "0.12em",
          color: `rgb(${c1})`,
          fontFamily: "ui-monospace, monospace",
          textShadow: `0 0 5px rgb(${c1})`,
          whiteSpace: "nowrap",
        }}
      >
        {`${code} // Δλ 0.0${Math.max(1, tierIndex)}`}
      </span>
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
        {label ? `${label} // SINGULARITY` : "EVENT HORIZON // ∞"}
      </span>
    </div>
  );
}

/** Satelit simbol: heksagon kecil berisi huruf Yunani/matematika mengorbit; simbol dilawan putar supaya tegak. */
function SingRunes({ c1, c2, c3, count, pad, seconds, reverse, seed }: { c1: string; c2: string; c3: string; count: number; pad: number; seconds: number; reverse: boolean; seed: number }) {
  if (count <= 0) return null;
  const nodes = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const [x, y] = polar(50, a);
    const col = i % 2 === 0 ? c1 : c2;
    const sym = SYMBOLS[(i * 5 + seed) % SYMBOLS.length];
    return (
      <svg key={i} viewBox="0 0 20 20" className="absolute overflow-visible" style={{ left: `${x}%`, top: `${y}%`, width: "12.5%", height: "12.5%", transform: "translate(-50%,-50%)" }}>
        <g className={"sg-spin " + (reverse ? "" : "sg-rev")} style={{ animationDuration: `${seconds}s`, transformBox: "fill-box", transformOrigin: "center" }}>
          <polygon points="10,0.8 18,5.4 18,14.6 10,19.2 2,14.6 2,5.4" fill={`rgba(${c3},0.1)`} stroke={`rgb(${col})`} strokeWidth="1" style={{ filter: `drop-shadow(0 0 2.5px rgb(${col}))` }} />
          <circle cx="10" cy="10" r="5.4" fill={`rgba(${col},0.16)`} stroke={`rgba(${c3},0.55)`} strokeWidth="0.4" />
          <text x="10" y="13" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#fff" fontFamily="'Segoe UI',sans-serif" style={{ filter: `drop-shadow(0 0 2px rgb(${col}))` }}>
            {sym}
          </text>
        </g>
      </svg>
    );
  });
  return (
    <div aria-hidden="true" className={"sg-spin sg-react pointer-events-none absolute " + (reverse ? "sg-rev" : "")} style={{ inset: `-${pad}%`, animationDuration: `${seconds}s` }}>
      {nodes}
    </div>
  );
}

/** Jet pulsar vertikal di atas & bawah bingkai (epic+). */
function SingPulsar({ c1, c2, c3, strong }: { c1: string; c2: string; c3: string; strong: boolean }) {
  const beam = (flip: boolean) => (
    <span
      className="sg-beam sg-react pointer-events-none absolute"
      style={{
        left: "50%",
        [flip ? "top" : "bottom"]: "-38%",
        width: strong ? "10%" : "7%",
        height: "36%",
        transform: `translateX(-50%)${flip ? " rotate(180deg)" : ""}`,
        transformOrigin: flip ? "50% 0%" : "50% 100%",
        background: `linear-gradient(to top, rgba(${c3},0.9), rgba(${c1},0.55) 35%, rgba(${c2},0) 100%)`,
        clipPath: "polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)",
        filter: `blur(0.4px) drop-shadow(0 0 4px rgba(${c1},0.8))`,
        opacity: strong ? 0.9 : 0.7,
      } as CSSProperties}
    >
      <span style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, rgba(255,255,255,0.75), transparent 70%)`, clipPath: "polygon(46% 0%, 54% 0%, 72% 100%, 28% 100%)" }} />
    </span>
  );
  return (
    <>
      {beam(true)}
      {beam(false)}
    </>
  );
}

/** Probe plasma yang melayang di sudut kanan atas dengan berkas pemindai. */
function SingBeacon({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  return (
    <div aria-hidden="true" className="sg-float sg-react pointer-events-none absolute" style={{ right: "-12%", top: "-13%", width: "21%", height: "34%" }}>
      <svg viewBox="0 0 60 90" className="h-full w-full overflow-visible">
        {/* berkas pemindai ke bawah */}
        <polygon points="22,36 38,36 46,88 14,88" fill={`rgba(${c1},0.14)`} stroke="none" />
        <line x1="30" y1="38" x2="30" y2="86" stroke={`rgba(${c3},0.65)`} strokeWidth="0.6" strokeDasharray="1.2 2.4" className="sg-pulse" />
        {/* cincin orbit kecil */}
        <ellipse cx="30" cy="28" rx="21" ry="7" fill="none" stroke={`rgba(${c2},0.65)`} strokeWidth="0.7" transform="rotate(-18 30 28)" className="sg-pulse" />
        {/* badan probe: oktahedron / berlian hex */}
        <g className="sg-flicker" style={{ filter: `drop-shadow(0 0 4px rgba(${c1},0.9))` }}>
          <polygon points="30,4 42,16 42,34 30,46 18,34 18,16" fill="#040916" fillOpacity="0.94" stroke={`rgb(${c1})`} strokeWidth="1.4" />
          <polygon points="30,10 37,18 37,31 30,39 23,31 23,18" fill={`rgba(${c2},0.14)`} stroke={`rgb(${c2})`} strokeWidth="0.6" />
          <line x1="30" y1="4" x2="30" y2="46" stroke={`rgba(${c3},0.4)`} strokeWidth="0.5" />
          <line x1="18" y1="16" x2="42" y2="34" stroke={`rgba(${c3},0.4)`} strokeWidth="0.5" />
          <line x1="42" y1="16" x2="18" y2="34" stroke={`rgba(${c3},0.4)`} strokeWidth="0.5" />
          <circle cx="30" cy="25" r="3.6" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 4px rgb(${c3}))` }} />
          <circle cx="30" cy="25" r="1.6" fill="#fff" />
        </g>
        <rect x="11" y="17" width="5" height="9" rx="1" fill={`rgba(${c2},0.7)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
        <rect x="44" y="17" width="5" height="9" rx="1" fill={`rgba(${c2},0.7)`} stroke={`rgb(${c1})`} strokeWidth="0.5" />
        <text x="30" y="54" textAnchor="middle" fontSize="4.2" fontWeight="700" letterSpacing="0.9" fill={`rgb(${c3})`} fontFamily="ui-monospace, monospace" opacity="0.9">PROBE-07</text>
      </svg>
    </div>
  );
}

/** Sigil heksagon dengan simbol tier (mythic+). */
function SingSigil({ symbol, c1, c2, c3 }: { symbol: string; c1: string; c2: string; c3: string }) {
  const hex = (r: number, off = 0) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = off + (i / 6) * Math.PI * 2;
      return `${(32 + Math.cos(a) * r).toFixed(2)},${(32 + Math.sin(a) * r).toFixed(2)}`;
    }).join(" ");
  return (
    <div aria-hidden="true" className="sg-sigil sg-react pointer-events-none absolute flex select-none items-center justify-center" style={{ left: "-8%", bottom: "-8%", width: "25%", aspectRatio: "1" }}>
      <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
        <polygon points={hex(28)} fill="#050a1a" fillOpacity="0.95" stroke={`rgb(${c1})`} strokeWidth="2" style={{ filter: `drop-shadow(0 0 5px rgba(${c1},0.9))` }} />
        <polygon points={hex(22.5, 0.2)} fill={`rgba(${c2},0.14)`} stroke={`rgb(${c3})`} strokeWidth="0.9" strokeDasharray="2.5 2" />
        <circle cx="32" cy="32" r="14" fill={`rgba(${c1},0.1)`} stroke={`rgba(${c2},0.7)`} strokeWidth="0.7" />
        <text x="32" y="39.6" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" fontFamily="'Segoe UI',sans-serif" style={{ filter: `drop-shadow(0 0 4px rgb(${c3}))` }}>
          {symbol || "∞"}
        </text>
        <circle cx="32" cy="4" r="1.4" fill={`rgb(${c3})`} />
        <circle cx="32" cy="60" r="1.4" fill={`rgb(${c3})`} />
        <circle cx="4" cy="32" r="1.2" fill={`rgb(${c2})`} />
        <circle cx="60" cy="32" r="1.2" fill={`rgb(${c2})`} />
      </svg>
    </div>
  );
}

/** Mahkota kuasar: 24 sinar foton bergantian panjang-pendek (legendary). */
function SingCrown({ c1, c3 }: { c1: string; c3: string }) {
  const count = 24;
  const rays = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const long = i % 3 === 0;
    const half = (Math.PI / count) * (long ? 0.5 : 0.34);
    const [bx1, by1] = polar(38, a - half);
    const [bx2, by2] = polar(38, a + half);
    const [tx, ty] = polar(long ? 48.5 : 43.5, a);
    return <polygon key={i} points={`${bx1.toFixed(2)},${by1.toFixed(2)} ${tx.toFixed(2)},${ty.toFixed(2)} ${bx2.toFixed(2)},${by2.toFixed(2)}`} fill={`rgba(${long ? c3 : c1},${long ? 0.42 : 0.25})`} stroke={`rgb(${long ? c3 : c1})`} strokeWidth="0.22" />;
  });
  const diamonds = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    const [x, y] = polar(49.2, a);
    return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="0.85" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />;
  });
  return (
    <svg viewBox="0 0 100 100" className="sg-spin sg-react pointer-events-none absolute inset-[-20%] h-[140%] w-[140%]" style={{ animationDuration: "64s" }} aria-hidden="true">
      <g className="sg-crown" style={{ filter: `drop-shadow(0 0 3px rgb(${c3}))` }}>{rays}</g>
      {diamonds}
    </svg>
  );
}

/** Halo singularitas di belakang bingkai (legendary): cincin tersegmen + penanda + label. */
function SingHalo({ c1, c2, c3 }: { c1: string; c2: string; c3: string }) {
  return (
    <div aria-hidden="true" className="sg-halo sg-react pointer-events-none absolute" style={{ inset: "-14%" }}>
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <g fill="none" transform="rotate(-90 60 60)">
          <circle cx="60" cy="60" r="55" stroke={`rgba(${c3},0.55)`} strokeWidth="0.8" strokeDasharray="46 8 4 8" />
          <circle cx="60" cy="60" r="51" stroke={`rgba(${c1},0.68)`} strokeWidth="1.4" strokeDasharray="14 6" style={{ filter: `drop-shadow(0 0 3px rgb(${c1}))` }} />
          <circle cx="60" cy="60" r="47" stroke={`rgba(${c2},0.48)`} strokeWidth="0.5" strokeDasharray="1.5 4" />
        </g>
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <path d="M60 4.5 L64 10 L60 15.5 L56 10 Z" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 3px rgb(${c3}))` }} />
            <circle cx="60" cy="10" r="1.2" fill="#fff" />
          </g>
        ))}
        <text x="60" y="59" textAnchor="middle" fontSize="3.2" fontWeight="700" letterSpacing="1.5" fill={`rgba(${c3},0.88)`} fontFamily="ui-monospace, monospace">SINGULARITY // ∞</text>
      </svg>
    </div>
  );
}

// Ujung layar foton kiri pada kotak 100x80; pangkal di (100,46).
const SAIL_TIPS: [number, number][] = [[2, 8], [1, 24], [6, 40], [15, 55], [28, 68]];

/** Sepasang layar foton: bilah gelap bertepi neon dengan rusuk cahaya, mengepak pelan. */
function SingSailPair({ c1, c2, c3, tips, width, top, tilt }: { c1: string; c2: string; c3: string; tips: [number, number][]; width: number; top: string; tilt: number }) {
  const f = (n: number) => n.toFixed(1);
  const blade = ([tx, ty]: [number, number], i: number) => {
    const dx = tx - 100;
    const dy = ty - 46;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const mx = 100 + dx * 0.56;
    const my = 46 + dy * 0.56;
    const w = 2.4 + len * 0.045;
    return {
      d: `M100 46 L${f(mx + nx * w)} ${f(my + ny * w)} L${f(tx)} ${f(ty)} L${f(mx - nx * w * 0.55)} ${f(my - ny * w * 0.55)} Z`,
      rib: `M100 46 L${f(tx + dx * 0.03)} ${f(ty + dy * 0.03)}`,
      i,
    };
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
            <svg viewBox="0 0 100 80" className="sg-sail absolute inset-0 h-full w-full overflow-visible" style={{ filter: `drop-shadow(0 0 3px rgba(${c2},0.55))` }}>
              {tips.map((tip, i) => {
                const b = blade(tip, i);
                return <path key={i} d={b.d} fill="#040817" fillOpacity="0.92" stroke={`rgba(${i % 2 ? c1 : c2},0.92)`} strokeWidth="0.85" strokeLinejoin="miter" />;
              })}
              {tips.map((tip, i) => {
                const b = blade(tip, i);
                return <path key={`r${i}`} d={b.rib} stroke={`rgba(${c3},0.5)`} strokeWidth="0.55" strokeDasharray="2 2.4" strokeLinecap="round" />;
              })}
              {/* tulang depan layar dengan sendi menyala */}
              <path d={`M100 46 L${lead[0] + 4} ${lead[1] + 2}`} stroke={`rgb(${c3})`} strokeOpacity="0.9" strokeWidth="0.95" strokeLinecap="round" />
              {[0.35, 0.7].map((k) => (
                <circle key={k} cx={f(100 + (lead[0] - 100) * k)} cy={f(46 + (lead[1] - 46) * k)} r="1.4" fill={`rgb(${c3})`} style={{ filter: `drop-shadow(0 0 2px rgb(${c3}))` }} />
              ))}
              <circle cx={f(100 + (lead[0] - 100) * 0.55)} cy={f(46 + (lead[1] - 46) * 0.55)} r="2.4" fill="none" stroke={`rgba(${c1},0.75)`} strokeWidth="0.5" />
            </svg>
          </span>
        </span>
      ))}
    </>
  );
}

/** Layar foton. level 1 kecil, 2 besar, 3 menambah sepasang layar bawah yang lebih kecil. */
function SingSails({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 | 3 }) {
  return (
    <div aria-hidden="true" className="sg-react pointer-events-none absolute inset-0">
      {level === 3 && <SingSailPair c1={c1} c2={c2} c3={c3} tips={SAIL_TIPS.slice(1, 4)} width={34} top="30%" tilt={-28} />}
      <SingSailPair c1={c1} c2={c2} c3={c3} tips={level === 1 ? SAIL_TIPS.slice(1, 5) : SAIL_TIPS} width={level === 1 ? 38 : 46} top="6%" tilt={0} />
    </div>
  );
}

/** Cincin atom: elips miring yang berputar pelan di belakang foto, dua cincin berlawanan arah. */
function SingGyro({ c1, c2, c3, level }: { c1: string; c2: string; c3: string; level: 1 | 2 }) {
  const rings = [
    { ry: 32, color: c2, seconds: 56, reverse: false, start: -26, nodes: 3 },
    { ry: 47, color: c1, seconds: 74, reverse: true, start: 34, nodes: 4 },
  ].slice(0, level);
  return (
    <>
      {rings.map((r, i) => (
        <div key={i} aria-hidden="true" className={"sg-spin sg-react pointer-events-none absolute " + (r.reverse ? "sg-rev" : "")} style={{ inset: "-24%", animationDuration: `${r.seconds}s` }}>
          <svg viewBox="-100 -100 200 200" className="h-full w-full overflow-visible" style={{ transform: `rotate(${r.start}deg)`, filter: `drop-shadow(0 0 2.5px rgba(${r.color},0.55))` }}>
            <ellipse rx="97" ry={r.ry} fill="none" stroke={`rgba(${r.color},0.82)`} strokeWidth="0.9" />
            <ellipse rx="92" ry={r.ry - 5} fill="none" stroke={`rgba(${c3},0.52)`} strokeWidth="0.6" strokeDasharray="1.5 5" />
            {Array.from({ length: r.nodes }, (_, n) => {
              const a = (n / r.nodes) * Math.PI * 2 + 0.6;
              const x = Math.cos(a) * 97;
              const y = Math.sin(a) * r.ry;
              return (
                <g key={n}>
                  <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="3.4" fill="#050a1a" stroke={`rgb(${r.color})`} strokeWidth="0.8" />
                  <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.2" fill={`rgb(${c3})`} />
                </g>
              );
            })}
          </svg>
        </div>
      ))}
    </>
  );
}

/** Kristal shard kecil mengambang di orbit luar (mythic/legendary). */
function SingShards({ c1, c2, c3, count, seed }: { c1: string; c2: string; c3: string; count: number; seed: number }) {
  if (count <= 0) return null;
  const items = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + seed * 0.37;
    const [x, y] = polar(52 + (i % 3) * 2.2, a);
    const col = i % 2 === 0 ? c1 : c2;
    const rot = 15 + ((i * 37 + seed * 13) % 50);
    const s = 0.72 + ((i * 19) % 5) * 0.07;
    return (
      <span key={i} className="sg-twinkle absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${5.4 * s}%`, height: `${9.4 * s}%`, transform: `translate(-50%,-50%) rotate(${rot}deg)`, animationDelay: `${(i * 0.43) % 2.4}s` }}>
        <svg viewBox="0 0 14 24" className="h-full w-full overflow-visible">
          <polygon points="7,0 14,12 7,24 0,12" fill={`rgba(${col},0.22)`} stroke={`rgb(${col})`} strokeWidth="1.1" style={{ filter: `drop-shadow(0 0 2.5px rgb(${col}))` }} />
          <line x1="7" y1="2" x2="7" y2="22" stroke={`rgba(${c3},0.85)`} strokeWidth="0.7" />
          <line x1="2" y1="12" x2="12" y2="12" stroke={`rgba(255,255,255,0.5)`} strokeWidth="0.5" />
        </svg>
      </span>
    );
  });
  return (
    <div aria-hidden="true" className="sg-drift sg-react pointer-events-none absolute inset-[-10%]">
      {items}
    </div>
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
  const hi = look.rarity >= 4 ? "#dfe8ff" : "#ffffff";
  const ring =
    tierIndex === 0
      ? "linear-gradient(135deg,#7d86a8,#c7d0f0)"
      : look.rarity >= 4
        ? `conic-gradient(from 0deg, ${hi}, rgb(${c3}), rgb(${c1}), ${hi}, rgb(${c2}), rgb(${c3}), rgb(${c1}), rgb(${c3}), ${hi})`
        : `conic-gradient(from 0deg, #ffffff, rgb(${c1}), rgb(${c2}), rgb(${c3}), rgb(${c1}), #ffffff)`;
  const tag = getGachaFrameMeta("cyber", tierIndex)?.kanji ?? "";
  const backgroundGlow = (look.rarity >= 4 ? 0.1 : 0.05 + look.aura * 0.07).toFixed(2);
  // Kekuatan aura WebGL. Legendary sengaja di bawah mythic supaya siluet avatar tetap terbaca.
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

      {/* Aura Singularity (WebGL2): nebula, cakram akresi, stargate hex, rune, pulsar, sigil, shockwave, bloom HDR. */}
      {look.aura > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <SingularityAura
            colors={look.colors}
            strength={auraPower * (compact ? 0.88 : 1)}
            speed={0.8 + look.aura * 0.32}
            grade={tierIndex / (CYBER_LOOKS.length - 1)}
            prism={look.prism}
            compact={compact}
          />
        </div>
      )}

      <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + (look.prism ? "sg-hue" : "")}>
        {look.sails > 0 && !compact && <SingSails c1={c1} c2={c2} c3={c3} level={look.sails as 1 | 2 | 3} />}
        {look.gyro > 0 && !compact && <SingGyro c1={c1} c2={c2} c3={c3} level={look.gyro as 1 | 2} />}
        {look.astrolabe > 0 && !compact && <SingAstrolabe c1={c1} c2={c2} c3={c3} level={Math.min(2, look.astrolabe)} />}
        {look.gate && <SingGate c1={c1} c2={c2} c3={c3} level={look.rarity} />}
        {look.lattice && !compact && <SingLattice c1={c1} c2={c2} c3={c3} />}
        {look.beacon && !compact && <SingBeacon c1={c1} c2={c2} c3={c3} />}
        <SingTicks c1={c1} c2={c2} count={look.ticks} />
        {look.telemetry && !compact && <SingTelemetry c1={c1} c2={c2} c3={c3} label={tag} tierIndex={tierIndex} />}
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

      {look.pulsar && !compact && <SingPulsar c1={c1} c2={c2} c3={c3} strong={look.rarity >= 3} />}
      {look.halo && !compact && <SingHalo c1={c1} c2={c2} c3={c3} />}
      {look.crown && !compact && <SingCrown c1={c1} c3={c3} />}
      {look.runes > 0 && !compact && (
        <>
          <SingRunes c1={c1} c2={c2} c3={c3} count={Math.min(look.runes, 12)} pad={11} seconds={24} reverse={false} seed={tierIndex} />
          {look.rarity >= 3 && <SingRunes c1={c1} c2={c3} c3={c2} count={Math.max(3, look.runes - 5)} pad={21} seconds={38} reverse seed={tierIndex + 7} />}
        </>
      )}
      {look.shards > 0 && !compact && <SingShards c1={c1} c2={c2} c3={c3} count={look.shards} seed={tierIndex} />}
      {look.sigil && !compact && tag && <SingSigil symbol={tag} c1={c1} c2={c2} c3={c3} />}

      <span
        aria-hidden="true"
        className="rf-ring rf-a-spin sg-react pointer-events-none absolute inset-0 rounded-full"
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

      <div className="absolute overflow-hidden rounded-full" style={{ inset: thickness, background: "radial-gradient(circle at 50% 35%, #0b1230, #02040d 78%)" }}>
        {children}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(1.4px 1.4px at 22% 28%, rgba(${c3},0.75), transparent 100%), radial-gradient(1px 1px at 72% 18%, rgba(${c1},0.8), transparent 100%), radial-gradient(1px 1px at 38% 74%, rgba(${c3},0.6), transparent 100%), radial-gradient(1.2px 1.2px at 82% 66%, rgba(${c2},0.75), transparent 100%), radial-gradient(1px 1px at 14% 58%, rgba(${c2},0.6), transparent 100%), linear-gradient(rgba(${c1},0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(${c2},0.05) 1px, transparent 1px)`,
            backgroundSize: "100% 100%, 100% 100%, 100% 100%, 100% 100%, 100% 100%, 34px 34px, 34px 34px",
            WebkitMaskImage: "radial-gradient(circle, transparent 30%, #000 82%)",
            maskImage: "radial-gradient(circle, transparent 30%, #000 82%)",
          }}
        />
        {tierIndex > 0 && (
          <div
            className="sg-sweep pointer-events-none absolute inset-[-20%]"
            style={{
              background: `conic-gradient(from 0deg, transparent 0 78%, rgba(${c1},${look.rarity >= 4 ? 0.1 : 0.16}) 94%, transparent 100%)`,
              mixBlendMode: "screen",
              opacity: 0.65,
            }}
          />
        )}
        <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 4px)" }} />
        {tierIndex > 0 && (
          <div
            className="sg-scan pointer-events-none absolute inset-x-0"
            style={{ height: "26%", top: "-26%", background: `linear-gradient(180deg, transparent, rgba(${c1},${look.rarity >= 4 ? 0.13 : tierIndex >= 5 ? 0.22 : 0.16}), transparent)` }}
          />
        )}
        <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1px rgba(${c1},0.45)` }} />
      </div>

      {overlay}
    </div>
  );
}

export default CyberFrame;
