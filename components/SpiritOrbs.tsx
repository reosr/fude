"use client";

import { useId, useMemo, type CSSProperties } from "react";

/**
 * Orb roh / cahaya yang bergerak dinamis di sekeliling avatar (pengganti orbit lingkaran biasa).
 *
 * Yang membuatnya hidup:
 * - Lintasan berbeda-beda: elips mendatar, lingkar tegak di sisi foto, angka delapan, dan elips lebar.
 * - Melintas di DEPAN dan di BELAKANG foto (kedalaman 3D), bukan hanya mengitari di tepi.
 * - Jejak komet: setiap orb meninggalkan ekor yang memudar.
 * - Napas dan terjun: jari-jari lintasan menguncup dan melebar, sesekali orb menukik mendekat lalu kembali.
 * - Berkedip seperti api; kecepatan, fase, dan arah tiap orb berbeda.
 *
 * kind "dark"  : campuran api roh bercahaya dan bola hampa hitam bertepi menyala.
 *                 Api roh bergerak acak dan melintasi foto (kesan 3D); bola hampa hitam hanya
 *                 mengorbit melingkar di luar foto dan tidak pernah melintasinya. Rupanya selang-seling:
 *                 pusaran hampa (lubang hitam dengan lengkung cahaya berputar) dan api hitam.
 * kind "light" : mutiara dan titik cahaya putih-emas.
 *
 * Taruh komponen ini DI ANTARA lapisan cincin dan kotak avatar (sebelum <div> avatar) supaya orb
 * yang berada di sisi belakang tertutup foto dan yang di sisi depan melintas di atasnya.
 * Semua gerakan mati otomatis untuk pengguna yang memilih "kurangi gerakan".
 */

/**
 * true  = sebagian orb melintas di depan/belakang foto (efek 3D, lebih keren).
 * false = semua orb tetap di luar foto (foto tidak pernah tertutup).
 */
const ORBS_CROSS_PHOTO = true;

const ORB_CSS = `
@keyframes rf-o-x {
  from { transform: translateX(calc(var(--rx) * -1)); }
  to { transform: translateX(var(--rx)); }
}
@keyframes rf-o-y {
  from { transform: translateY(calc(var(--ry) * -1)); }
  to { transform: translateY(var(--ry)); }
}
@keyframes rf-o-z {
  0%, 25% { z-index: 0; }
  25.01%, 75% { z-index: 6; }
  75.01%, 100% { z-index: 0; }
}
@keyframes rf-o-r {
  0%, 100% { transform: scale(1); }
  22% { transform: scale(1.12); }
  46% { transform: scale(0.97); }
  66% { transform: scale(1.06); }
  78% { transform: scale(0.8); }
  87% { transform: scale(1.14); }
}
@keyframes rf-o-flick {
  0%, 100% { opacity: 1; scale: 1; }
  30% { opacity: 0.82; scale: 0.88; }
  55% { opacity: 1; scale: 1.14; }
  80% { opacity: 0.88; scale: 0.94; }
}
@keyframes rf-o-calm {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.05); }
  50% { transform: scale(0.985); }
  75% { transform: scale(1.07); }
}
@keyframes rf-o-swirl { to { transform: rotate(360deg); } }
@keyframes rf-o-sway {
  0%, 100% { transform: skewX(-8deg) scaleY(0.9); }
  50% { transform: skewX(8deg) scaleY(1.1); }
}
@keyframes rf-o-hue { to { filter: hue-rotate(360deg); } }
.rf-o {
  position: absolute; inset: 0; pointer-events: none;
  animation-name: rf-o-z; animation-iteration-count: infinite; animation-timing-function: linear;
}
.rf-o-r {
  position: absolute; inset: 0;
  animation-name: rf-o-r; animation-iteration-count: infinite; animation-timing-function: ease-in-out;
}
.rf-o-x, .rf-o-y {
  position: absolute; inset: 0;
  animation-iteration-count: infinite; animation-direction: alternate;
  animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1);
}
.rf-o-x { animation-name: rf-o-x; }
.rf-o-x-rev { animation-direction: alternate-reverse; }
.rf-o-y { animation-name: rf-o-y; }
.rf-o-r-calm { animation-name: rf-o-calm; }
.rf-o-flat { animation: none !important; z-index: 0; }
.rf-o-swirl { animation: rf-o-swirl 1.8s linear infinite; }
.rf-o-sway { transform-origin: 50% 100%; animation: rf-o-sway 1.5s ease-in-out infinite; }
.rf-o-flick { animation: rf-o-flick 1.3s ease-in-out infinite; }
.rf-o-hue { animation: rf-o-hue 6s linear infinite; }
.rf-still .rf-o, .rf-still .rf-o * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .rf-o, .rf-o-r, .rf-o-x, .rf-o-y, .rf-o-flick, .rf-o-hue, .rf-o-swirl, .rf-o-sway { animation: none !important; }
  .rf-o { display: none; }
}
`;

// Pengacak berbenih: hasil sama di server dan klien (tanpa hydration mismatch).
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type OrbSpec = {
  /** Pusat lintasan digeser ke samping (% lebar bingkai). */
  cx: number;
  /** Jari-jari lintasan mendatar dan tegak (% lebar bingkai). */
  rx: number;
  ry: number;
  /** Setengah periode tiap sumbu (detik). Angka delapan: dy = dx / 2. */
  dx: number;
  dy: number;
  /** Arah putaran dibalik. */
  reverse: boolean;
  /** Fase awal (detik) agar orb tidak berbaris. */
  phase: number;
  radialSeconds: number;
  radialPhase: number;
  /** true = api roh / titik cahaya, false = bola hampa / mutiara. */
  flame: boolean;
  /** Pakai warna aksen, bukan warna utama. */
  accent: boolean;
  /** true = mengorbit melingkar di luar foto (tidak pernah melintasi foto). */
  ring?: boolean;
  /** Rupa bola hitam: pusaran hampa (lubang hitam) atau api hitam. */
  voidKind?: "vortex" | "flame";
};

type SpiritOrbsProps = {
  kind: "dark" | "light";
  /** Indeks tingkat rank; menentukan kecepatan dan benih acak. */
  tierIndex: number;
  /** Jumlah orb. */
  count: number;
  /** Warna "r,g,b". */
  color: string;
  accent: string;
  hot: string;
  compact: boolean;
  /** Warna berganti pelan (pelangi). */
  prism?: boolean;
};

export default function SpiritOrbs({
  kind,
  tierIndex,
  count,
  color,
  accent,
  hot,
  compact,
  prism = false,
}: SpiritOrbsProps) {
  const orbs = useMemo<OrbSpec[]>(() => {
    const rand = seeded(tierIndex * 733 + (kind === "dark" ? 11 : 29));
    // Rank makin tinggi, gerakan makin cepat.
    const speed = Math.max(0.55, 1 - tierIndex * 0.035);
    // Bila tidak boleh melintas di foto, semua lintasan dibuat melebihi tepi foto.
    const outside = (value: number) => (ORBS_CROSS_PHOTO ? value : Math.max(value, 54));

    const specs: OrbSpec[] = Array.from({ length: count }, (_, i) => {
      const shape = i % 4;
      const half = (2.2 + rand() * 2.2) * speed;
      const side = rand() > 0.5 ? 1 : -1;
      const base = [
        { cx: 0, rx: 60, ry: outside(22) }, // elips mendatar: melintas depan dan belakang foto
        { cx: 58 * side, rx: 16, ry: 52 }, // lingkar tegak yang menempel di sisi foto
        { cx: 0, rx: 58, ry: outside(24) }, // angka delapan
        { cx: 0, rx: 74, ry: outside(32) }, // elips lebar
      ][shape];

      return {
        ...base,
        rx: base.rx + rand() * 5,
        dx: half,
        dy: shape === 2 ? half / 2 : half,
        reverse: rand() > 0.5,
        phase: rand() * half * 2,
        radialSeconds: 7 + rand() * 6,
        radialPhase: rand() * 10,
        flame: i % 2 === 0,
        accent: i % 3 === 1,
      };
    });

    // Bola hitam (bukan api): mengorbit melingkar di luar foto, berjarak sama, searah, satu
    // kecepatan (jadi jaraknya tidak berubah dan tidak menggerombol). Orb api tidak diubah.
    const blackTotal = specs.filter((orb) => !orb.flame).length;
    let blackIndex = 0;
    return specs.map((orb) => {
      if (orb.flame || kind !== "dark") return orb;
      const k = blackIndex++;
      const half = 4.8 * speed;
      const radius = 62 + (k % 2) * 6;
      return {
        ...orb,
        cx: 0,
        rx: radius,
        ry: radius,
        dx: half,
        dy: half,
        reverse: false,
        phase: (k / blackTotal) * half * 2,
        ring: true,
        voidKind: k % 2 === 0 ? "vortex" : "flame",
      };
    });
  }, [count, tierIndex, kind]);

  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const trails = compact ? 2 : count >= 8 ? 2 : 3;
  const headSize = compact ? 6 : 12;
  const lag = 0.09;

  return (
    <>
      <style>{ORB_CSS}</style>

      {orbs.map((orb, i) => {
        const col = orb.accent ? accent : color;

        return Array.from({ length: trails + 1 }, (_, t) => {
          // Jejak = salinan orb yang tertinggal sedikit di belakang.
          const shift = t * orb.dx * lag;
          const delayX = -orb.phase + shift;
          const delayY = -(orb.phase + orb.dy / 2) + shift;
          const isVoid = orb.voidKind !== undefined;
          const voidHead = isVoid && t === 0;
          const size = headSize * (orb.flame ? 1 : isVoid ? 1.5 : 1.15) * (1 - t * 0.2);

          let look: CSSProperties;
          if (orb.flame) {
            look = {
              background: `radial-gradient(circle, rgb(${hot}) 0 22%, rgb(${col}) 46%, rgba(${col},0) 74%)`,
              boxShadow: `0 0 ${(size * 0.9).toFixed(1)}px rgba(${col},0.95)`,
            };
          } else if (kind === "dark") {
            // Kepala orb digambar terpisah (pusaran / api hitam); jejaknya berupa asap gelap.
            look =
              t === 0
                ? {}
                : {
                    background: "radial-gradient(circle, rgba(6,0,10,0.8) 0, rgba(6,0,10,0.35) 45%, rgba(6,0,10,0) 75%)",
                  };
          } else {
            look = {
              background: `radial-gradient(circle at 35% 30%, #fff 0, rgb(${col}) 62%, rgba(${col},0.35) 100%)`,
              boxShadow: `0 0 ${(size * 0.8).toFixed(1)}px rgba(${col},0.8)`,
            };
          }

          return (
            <span
              key={`${i}-${t}`}
              aria-hidden
              className={"rf-o " + (orb.ring ? "rf-o-flat" : "")}
              style={{ animationDuration: `${(orb.dy * 2).toFixed(2)}s`, animationDelay: `${delayY.toFixed(2)}s` }}
            >
              <span
                className={"rf-o-r " + (orb.ring ? "rf-o-r-calm" : "")}
                style={{
                  left: `${orb.cx}%`,
                  right: `${-orb.cx}%`,
                  animationDuration: `${orb.radialSeconds.toFixed(2)}s`,
                  animationDelay: `${(-orb.radialPhase + shift).toFixed(2)}s`,
                }}
              >
                <span
                  className={"rf-o-x " + (orb.reverse ? "rf-o-x-rev" : "")}
                  style={
                    {
                      "--rx": `${orb.rx.toFixed(1)}%`,
                      animationDuration: `${orb.dx.toFixed(2)}s`,
                      animationDelay: `${delayX.toFixed(2)}s`,
                    } as CSSProperties
                  }
                >
                  <span
                    className="rf-o-y"
                    style={
                      {
                        "--ry": `${orb.ry.toFixed(1)}%`,
                        animationDuration: `${orb.dy.toFixed(2)}s`,
                        animationDelay: `${delayY.toFixed(2)}s`,
                      } as CSSProperties
                    }
                  >
                    <span
                      className={prism ? "rf-o-hue" : undefined}
                      style={{ position: "absolute", left: "50%", top: "50%" }}
                    >
                      <i
                        className={t === 0 ? "rf-o-flick" : undefined}
                        style={{
                          position: "absolute",
                          width: size,
                          height: size,
                          transform: "translate(-50%, -50%)",
                          borderRadius: 9999,
                          opacity: 1 - t * 0.27,
                          ...look,
                        }}
                      >
                        {voidHead && orb.voidKind === "vortex" && (
                          <>
                            <span
                              style={{
                                position: "absolute",
                                inset: "-70%",
                                borderRadius: "50%",
                                background: `radial-gradient(circle, rgba(${col},0.5) 0, rgba(${col},0.12) 42%, rgba(${col},0) 70%)`,
                              }}
                            />
                            <span
                              className="rf-o-swirl"
                              style={{
                                position: "absolute",
                                inset: "-26%",
                                borderRadius: "50%",
                                background: `conic-gradient(from 0deg, rgba(${col},0), rgba(${hot},0.95) 16%, rgba(${col},0.6) 30%, rgba(${col},0) 44%, rgba(${hot},0.8) 62%, rgba(${col},0) 80%)`,
                                WebkitMaskImage: "radial-gradient(circle closest-side, transparent 62%, #000 66%)",
                                maskImage: "radial-gradient(circle closest-side, transparent 62%, #000 66%)",
                                filter: `blur(${(size * 0.04).toFixed(2)}px)`,
                              }}
                            />
                            <span
                              style={{
                                position: "absolute",
                                inset: 0,
                                borderRadius: "50%",
                                background: "#000",
                                boxShadow: `0 0 0 ${Math.max(1, size * 0.05).toFixed(1)}px rgba(${hot},0.75), 0 0 ${(size * 0.3).toFixed(1)}px rgba(${col},0.8), inset 0 0 ${(size * 0.2).toFixed(1)}px rgba(${col},0.65)`,
                              }}
                            />
                          </>
                        )}
                        {voidHead && orb.voidKind === "flame" && (
                          <svg
                            viewBox="-30 -105 60 110"
                            className="rf-o-sway"
                            style={{
                              position: "absolute",
                              left: 0,
                              top: -size * 0.25,
                              width: size,
                              height: size * 1.5,
                              overflow: "visible",
                              filter: `drop-shadow(0 0 ${(size * 0.25).toFixed(1)}px rgba(${col},0.95))`,
                            }}
                          >
                            <defs>
                              <linearGradient id={`${uid}-${i}`} x1="0" y1="1" x2="0" y2="0">
                                <stop offset="0" stopColor={`rgb(${col})`} stopOpacity="0.9" />
                                <stop offset="0.5" stopColor="#14001c" />
                                <stop offset="1" stopColor="#000" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M0 0 C-24 -6 -26 -34 -14 -54 C-11 -44 -5 -42 -3 -52 C-1 -72 -9 -86 2 -104 C16 -82 28 -60 22 -32 C19 -15 11 -4 0 0 Z"
                              fill={`url(#${uid}-${i})`}
                              stroke={`rgba(${hot},0.9)`}
                              strokeWidth="2"
                            />
                          </svg>
                        )}
                      </i>
                    </span>
                  </span>
                </span>
              </span>
            </span>
          );
        });
      })}
    </>
  );
}