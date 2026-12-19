"use client";

import { useId } from "react";

export type XpScrollSize = "small" | "medium" | "large";

/**
 * XP Scroll bergaya makimono (gulungan kertas Jepang).
 *  small  : gulungan kayu sederhana, tali merah.
 *  medium : gagang emas, tali merah-emas, dua kilau.
 *  large  : gagang giok dengan ornamen emas, kertas lebih lebar, aura emas dan banyak kilau.
 */

interface Spec {
  xp: number;
  halfW: number;
  rollH: number;
  wood: [string, string, string];
  cap: string;
  band: boolean;
  jade: boolean;
  paper: [string, string];
  cord: string;
  cordAccent: string;
  glow: number;
  sparkles: number;
}

const SPEC: Record<XpScrollSize, Spec> = {
  small: {
    xp: 100,
    halfW: 62,
    rollH: 104,
    wood: ["#5e3a20", "#b98350", "#4a2e19"],
    cap: "#3b2412",
    band: false,
    jade: false,
    paper: ["#f3e6c6", "#dcc693"],
    cord: "#9a3128",
    cordAccent: "#9a3128",
    glow: 0,
    sparkles: 0,
  },
  medium: {
    xp: 300,
    halfW: 72,
    rollH: 116,
    wood: ["#8a5f1c", "#f4d77f", "#74501a"],
    cap: "#5d3f12",
    band: true,
    jade: false,
    paper: ["#f8edd2", "#e6d29c"],
    cord: "#b42d2d",
    cordAccent: "#f0c560",
    glow: 0.5,
    sparkles: 2,
  },
  large: {
    xp: 1000,
    halfW: 86,
    rollH: 128,
    wood: ["#1f7a66", "#86f0d2", "#166050"],
    cap: "#e2b653",
    band: true,
    jade: true,
    paper: ["#fff5d9", "#efd89c"],
    cord: "#c4282f",
    cordAccent: "#ffd978",
    glow: 1,
    sparkles: 5,
  },
};

const MINCHO = '"Noto Serif JP","Yu Mincho","Hiragino Mincho ProN",serif';

const SPARKLE_POS = [
  { x: 44, y: 40, s: 1, d: 0 },
  { x: 214, y: 54, s: 0.8, d: 0.6 },
  { x: 36, y: 168, s: 0.7, d: 1.1 },
  { x: 222, y: 172, s: 1, d: 0.3 },
  { x: 130, y: 22, s: 0.9, d: 0.9 },
];

interface Props {
  size: XpScrollSize;
  /** Jumlah XP yang dicetak di kertas. Default mengikuti ukuran. */
  xp?: number;
  className?: string;
}

export default function XpScrollArt({ size, xp, className = "" }: Props) {
  const s = SPEC[size];
  const amount = xp ?? s.xp;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `${n}${uid}`;

  const cx = 130;
  const cy = 108;
  const rollW = 22;
  const paperL = cx - s.halfW;
  const paperR = cx + s.halfW;
  const rollTop = cy - s.rollH / 2;
  const rollBot = cy + s.rollH / 2;
  const paperTop = rollTop + 9;
  const paperBot = rollBot - 9;
  const leftRollX = paperL - rollW + 5;
  const rightRollX = paperR - 5;
  const numSize = size === "small" ? 32 : size === "medium" ? 36 : 40;

  // Tepi atas/bawah kertas sedikit bergelombang supaya terasa seperti washi.
  const paperPath = [
    `M ${paperL} ${paperTop}`,
    `Q ${cx - s.halfW / 2} ${paperTop - 3} ${cx} ${paperTop + 1}`,
    `T ${paperR} ${paperTop}`,
    `L ${paperR} ${paperBot}`,
    `Q ${cx + s.halfW / 2} ${paperBot + 3} ${cx} ${paperBot - 1}`,
    `T ${paperL} ${paperBot}`,
    "Z",
  ].join(" ");

  const cordX = rightRollX + rollW + 7;
  const cordPath = `M ${rightRollX + rollW / 2} ${rollTop - 3} C ${cordX + 6} ${rollTop - 6}, ${cordX + 10} ${cy - 20}, ${cordX} ${cy + 18}`;

  return (
    <>
      <style>{`
        @keyframes gx-float { 0%,100% { transform: translateY(0) rotate(-.6deg); } 50% { transform: translateY(-6px) rotate(.6deg); } }
        @keyframes gx-twinkle { 0%,100% { opacity: .15; transform: scale(.6) rotate(0); } 50% { opacity: 1; transform: scale(1.15) rotate(45deg); } }
        .gx-scroll-float { animation: gx-float 4.2s ease-in-out infinite; transform-origin: 50% 60%; }
        .gx-scroll-twinkle { animation: gx-twinkle 2.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .gx-scroll-float, .gx-scroll-twinkle { animation: none; } }
      `}</style>
      <svg
        viewBox="0 0 260 220"
        role="img"
        aria-label={`XP Scroll ${size}, ${amount} XP`}
        className={"gx-scroll-float h-full w-full overflow-visible " + className}
      >
        <defs>
          <linearGradient id={id("wood")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={s.wood[2]} />
            <stop offset="0.35" stopColor={s.wood[1]} />
            <stop offset="0.62" stopColor={s.wood[0]} />
            <stop offset="1" stopColor={s.wood[2]} />
          </linearGradient>
          <linearGradient id={id("paper")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.paper[0]} />
            <stop offset="1" stopColor={s.paper[1]} />
          </linearGradient>
          <linearGradient id={id("shade")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a2410" stopOpacity="0.42" />
            <stop offset="0.14" stopColor="#3a2410" stopOpacity="0" />
            <stop offset="0.86" stopColor="#3a2410" stopOpacity="0" />
            <stop offset="1" stopColor="#3a2410" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id={id("gold")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff0b8" />
            <stop offset="0.5" stopColor="#e2b653" />
            <stop offset="1" stopColor="#9a6c1d" />
          </linearGradient>
          <linearGradient id={id("ink")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a3a1b" />
            <stop offset="1" stopColor="#2d1b0b" />
          </linearGradient>
          <radialGradient id={id("glow")} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe29a" stopOpacity="0.75" />
            <stop offset="0.55" stopColor="#f0b84f" stopOpacity="0.22" />
            <stop offset="1" stopColor="#f0b84f" stopOpacity="0" />
          </radialGradient>
          <filter id={id("drop")} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000" floodOpacity="0.55" />
          </filter>
        </defs>

        {s.glow > 0 && (
          <circle cx={cx} cy={cy} r={s.halfW + 54} fill={`url(#${id("glow")})`} opacity={s.glow} />
        )}

        <ellipse cx={cx} cy={rollBot + 16} rx={s.halfW + 20} ry="7" fill="#000" opacity="0.32" />

        <g filter={`url(#${id("drop")})`}>
          {/* Kertas */}
          <path d={paperPath} fill={`url(#${id("paper")})`} />
          <path d={paperPath} fill={`url(#${id("shade")})`} />
          {/* Pita hias atas & bawah */}
          <rect x={paperL + 10} y={paperTop + 7} width={s.halfW * 2 - 20} height="2" fill="#a8792f" opacity="0.7" />
          <rect x={paperL + 10} y={paperTop + 11} width={s.halfW * 2 - 20} height="0.8" fill="#a8792f" opacity="0.5" />
          <rect x={paperL + 10} y={paperBot - 9} width={s.halfW * 2 - 20} height="2" fill="#a8792f" opacity="0.7" />
          <rect x={paperL + 10} y={paperBot - 12.5} width={s.halfW * 2 - 20} height="0.8" fill="#a8792f" opacity="0.5" />

          {/* Tulisan */}
          <text
            x={cx}
            y={cy - 14}
            textAnchor="middle"
            fontFamily={MINCHO}
            fontSize="15"
            fontWeight="700"
            letterSpacing="7"
            fill="#6b4a22"
          >
            経験値
          </text>
          <text
            x={cx}
            y={cy + 25}
            textAnchor="middle"
            fontFamily={MINCHO}
            fontSize={numSize}
            fontWeight="900"
            fill={`url(#${id("ink")})`}
          >
            +{amount}
            <tspan fontSize="15" dx="5" fontWeight="800" fill="#8a5a1e">
              XP
            </tspan>
          </text>

          {/* Hanko (stempel merah) */}
          <g transform={`translate(${paperR - 22} ${paperBot - 24}) rotate(-7)`}>
            <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#b3302a" />
            <rect x="-6.8" y="-6.8" width="13.6" height="13.6" rx="1.8" fill="none" stroke="#f3d9c9" strokeWidth="0.9" opacity="0.7" />
            <text x="0" y="4.6" textAnchor="middle" fontFamily={MINCHO} fontSize="12" fontWeight="900" fill="#f8e6d6">
              経
            </text>
          </g>

          {/* Gagang kiri & kanan */}
          {[leftRollX, rightRollX].map((x, i) => (
            <g key={i}>
              <rect x={x} y={rollTop} width={rollW} height={s.rollH} rx={rollW / 2} fill={`url(#${id("wood")})`} />
              <rect
                x={x + 4}
                y={rollTop + 6}
                width="2.5"
                height={s.rollH - 12}
                rx="1.2"
                fill="#fff"
                opacity="0.28"
              />
              {s.band && (
                <>
                  <rect x={x - 1} y={rollTop + 17} width={rollW + 2} height="7" rx="3" fill={`url(#${id("gold")})`} />
                  <rect x={x - 1} y={rollBot - 24} width={rollW + 2} height="7" rx="3" fill={`url(#${id("gold")})`} />
                </>
              )}
              {/* Tutup ujung */}
              <rect x={x - 3} y={rollTop - 5} width={rollW + 6} height="11" rx="5.5" fill={s.cap} />
              <rect x={x - 3} y={rollBot - 6} width={rollW + 6} height="11" rx="5.5" fill={s.cap} />
              {s.jade && (
                <>
                  <circle cx={x + rollW / 2} cy={rollTop + 0.5} r="3.6" fill="#7cf0c8" stroke="#1d6b5a" strokeWidth="0.8" />
                  <circle cx={x + rollW / 2} cy={rollBot - 0.5} r="3.6" fill="#7cf0c8" stroke="#1d6b5a" strokeWidth="0.8" />
                </>
              )}
            </g>
          ))}

          {/* Tali & rumbai */}
          <path d={cordPath} fill="none" stroke={s.cord} strokeWidth="3.2" strokeLinecap="round" />
          {size !== "small" && (
            <path d={cordPath} fill="none" stroke={s.cordAccent} strokeWidth="1" strokeDasharray="3 4" strokeLinecap="round" opacity="0.9" />
          )}
          <circle cx={cordX} cy={cy + 20} r="4.2" fill={s.cordAccent} stroke={s.cord} strokeWidth="1" />
          {[-4, -1.3, 1.3, 4].map((dx) => (
            <path
              key={dx}
              d={`M ${cordX + dx * 0.5} ${cy + 24} L ${cordX + dx} ${cy + 40}`}
              stroke={s.cord}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Kilau */}
        {SPARKLE_POS.slice(0, s.sparkles).map((sp, i) => (
          <path
            key={i}
            className="gx-scroll-twinkle"
            style={{ animationDelay: `${sp.d}s` }}
            transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`}
            d="M0 -9 C1 -3 3 -1 9 0 C3 1 1 3 0 9 C-1 3 -3 1 -9 0 C-3 -1 -1 -3 0 -9 Z"
            fill="#fff3c4"
          />
        ))}
      </svg>
    </>
  );
}
