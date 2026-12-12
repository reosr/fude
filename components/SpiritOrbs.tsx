"use client";

import { useMemo, type CSSProperties } from "react";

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
 * kind "light" : mutiara dan titik cahaya putih-emas.
 *
 * Taruh komponen ini DI ANTARA lapisan cincin dan kotak avatar (sebelum <div> avatar) supaya orb
 * yang berada di sisi belakang tertutup foto dan yang di sisi depan melintas di atasnya.
 * Semua gerakan mati otomatis untuk pengguna yang memilih "kurangi gerakan".
 */

/**
 * true  = sebagian orb melintas di depan/belakang foto (lintasan acak, bisa menggerombol).
 * false = orb berbaris rapi di dua cincin di luar foto, searah dan berlawanan arah
 *         (foto tidak pernah tertutup, orb tersebar merata).
 */
const ORBS_CROSS_PHOTO = false;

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
.rf-o-flick { animation: rf-o-flick 1.3s ease-in-out infinite; }
.rf-o-hue { animation: rf-o-hue 6s linear infinite; }
.rf-still .rf-o, .rf-still .rf-o * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .rf-o, .rf-o-r, .rf-o-x, .rf-o-y, .rf-o-flick, .rf-o-hue { animation: none !important; }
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

    if (!ORBS_CROSS_PHOTO) {
      // Dua cincin di luar foto: dalam = api roh, luar = bola hampa yang berputar berlawanan arah.
      // Orb di satu cincin berbagi kecepatan dan diberi jarak fase yang sama, jadi tidak menggerombol.
      const inner = Math.ceil(count / 2);
      const outer = count - inner;
      return Array.from({ length: count }, (_, i) => {
        const isInner = i % 2 === 0;
        const k = Math.floor(i / 2);
        const n = isInner ? inner : outer;
        const half = (isInner ? 3.4 : 5.2) * speed;
        const radius = (isInner ? 59 : 68) + (k % 2) * 2;
        return {
          cx: 0,
          rx: radius,
          ry: radius,
          dx: half,
          dy: half,
          reverse: !isInner,
          phase: (k / n) * half * 2 + (isInner ? 0 : half * 0.5),
          radialSeconds: 8 + rand() * 5,
          radialPhase: rand() * 10,
          flame: isInner,
          accent: k % 2 === 1,
        };
      });
    }

    return Array.from({ length: count }, (_, i) => {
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
  }, [count, tierIndex, kind]);

  const ring = !ORBS_CROSS_PHOTO;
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
          // Mode cincin: arah putar dibalik lewat tanda selisih fase sumbu y.
          const ySign = ring && orb.reverse ? -1 : 1;
          const delayY = -(orb.phase + (ySign * orb.dy) / 2) + shift;
          const size = headSize * (orb.flame ? 1 : 1.15) * (1 - t * 0.2);

          let look: CSSProperties;
          if (orb.flame) {
            look = {
              background: `radial-gradient(circle, rgb(${hot}) 0 22%, rgb(${col}) 46%, rgba(${col},0) 74%)`,
              boxShadow: `0 0 ${(size * 0.9).toFixed(1)}px rgba(${col},0.95)`,
            };
          } else if (kind === "dark") {
            look =
              t === 0
                ? {
                    background: "radial-gradient(circle at 35% 30%, #3b3b48 0, #050507 68%)",
                    boxShadow: `0 0 ${(size * 0.6).toFixed(1)}px 1px rgba(${col},0.95), 0 0 ${(size * 1.5).toFixed(1)}px rgba(${color},0.5)`,
                  }
                : { background: `radial-gradient(circle, rgba(${col},0.7) 0, rgba(${col},0) 72%)` };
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
              className={"rf-o " + (ring ? "rf-o-flat" : "")}
              style={{ animationDuration: `${(orb.dy * 2).toFixed(2)}s`, animationDelay: `${delayY.toFixed(2)}s` }}
            >
              <span
                className={"rf-o-r " + (ring ? "rf-o-r-calm" : "")}
                style={{
                  left: `${orb.cx}%`,
                  right: `${-orb.cx}%`,
                  animationDuration: `${orb.radialSeconds.toFixed(2)}s`,
                  animationDelay: `${(-orb.radialPhase + shift).toFixed(2)}s`,
                }}
              >
                <span
                  className={"rf-o-x " + (!ring && orb.reverse ? "rf-o-x-rev" : "")}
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
                      />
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