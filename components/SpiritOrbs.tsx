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
 * kind "dark"  : campuran api roh bercahaya dan bara merah tua dalam asap biru-hitam.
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

/**
 * Khusus orb gelap (bara merah dalam asap, bukan api roh):
 * false = mengorbit melingkar di luar foto, berjarak sama, tidak pernah melintasi foto.
 * true  = ikut lintasan acak yang melintasi foto seperti orb api.
 */
const DARK_ORBS_CROSS_PHOTO = false;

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
@keyframes rf-o-puff {
  0%, 100% { translate: 0 0; scale: 1; opacity: 0.85; }
  33% { translate: 7% -9%; scale: 1.15; opacity: 1; }
  66% { translate: -8% 6%; scale: 0.9; opacity: 0.72; }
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
.rf-o-puff { animation: rf-o-puff 3.4s ease-in-out infinite; }
.rf-o-flick { animation: rf-o-flick 1.3s ease-in-out infinite; }
.rf-o-hue { animation: rf-o-hue 6s linear infinite; }
.rf-still .rf-o, .rf-still .rf-o * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  .rf-o, .rf-o-r, .rf-o-x, .rf-o-y, .rf-o-flick, .rf-o-hue, .rf-o-puff { animation: none !important; }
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
};

// Gumpalan asap biru-hitam di sekeliling bara. Bentuknya sengaja tidak bulat sempurna.
const SMOKE_PUFFS = [
  { x: -30, y: -32, w: 165, h: 140, r: "58% 42% 50% 50% / 45% 55% 45% 55%", rot: 20, delay: 0, dur: 3.4 },
  { x: -42, y: -22, w: 150, h: 150, r: "45% 55% 60% 40% / 55% 45% 55% 45%", rot: -35, delay: -1.2, dur: 4.1 },
  { x: -22, y: -42, w: 140, h: 160, r: "55% 45% 40% 60% / 40% 60% 50% 50%", rot: 55, delay: -2.3, dur: 3.8 },
];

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

    // Orb gelap (bukan api): berbaris melingkar di luar foto, berjarak sama, searah, satu
    // kecepatan (jaraknya tidak berubah, tidak menggerombol). Orb api tidak diubah sama sekali.
    if (kind !== "dark" || DARK_ORBS_CROSS_PHOTO) return specs;
    const darkTotal = specs.filter((orb) => !orb.flame).length;
    let darkIndex = 0;
    return specs.map((orb) => {
      if (orb.flame) return orb;
      const k = darkIndex++;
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
        phase: (k / darkTotal) * half * 2,
        ring: true,
      };
    });
  }, [count, tierIndex, kind]);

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
          const isDark = kind === "dark" && !orb.flame;
          const darkHead = isDark && t === 0;
          const size = headSize * (orb.flame ? 1 : isDark ? 1.6 : 1.15) * (1 - t * 0.2);
          // Jejak orb gelap berupa kepulan asap, dibuat lebih besar dari kepalanya.
          const box = isDark && t > 0 ? size * 1.5 : size;

          let look: CSSProperties;
          if (orb.flame) {
            look = {
              background: `radial-gradient(circle, rgb(${hot}) 0 22%, rgb(${col}) 46%, rgba(${col},0) 74%)`,
              boxShadow: `0 0 ${(size * 0.9).toFixed(1)}px rgba(${col},0.95)`,
            };
          } else if (kind === "dark") {
            // Kepala digambar terpisah (bara merah dalam asap). Jejak = asap biru-hitam berinti merah tua.
            look =
              t === 0
                ? {}
                : {
                    background:
                      "radial-gradient(circle, rgba(120,10,30,0.5) 0, rgba(10,14,40,0.65) 40%, rgba(8,12,34,0) 75%)",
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
                      className={prism && !isDark ? "rf-o-hue" : undefined}
                      style={{ position: "absolute", left: "50%", top: "50%" }}
                    >
                      <i
                        className={t === 0 ? "rf-o-flick" : undefined}
                        style={{
                          position: "absolute",
                          width: box,
                          height: box,
                          transform: "translate(-50%, -50%)",
                          borderRadius: 9999,
                          opacity: 1 - t * 0.27,
                          ...look,
                        }}
                      >
                        {darkHead && (
                          <>
                            {/* selubung biru tua yang samar */}
                            <span
                              style={{
                                position: "absolute",
                                inset: "-85%",
                                borderRadius: "50%",
                                background:
                                  "radial-gradient(circle, rgba(40,70,190,0.3) 0, rgba(30,50,150,0.1) 45%, rgba(30,50,150,0) 70%)",
                              }}
                            />
                            {/* asap biru-hitam yang melayang, bentuknya tidak bulat */}
                            {SMOKE_PUFFS.map((puff, n) => (
                              <span
                                key={n}
                                className="rf-o-puff"
                                style={{
                                  position: "absolute",
                                  left: `${puff.x}%`,
                                  top: `${puff.y}%`,
                                  width: `${puff.w}%`,
                                  height: `${puff.h}%`,
                                  borderRadius: puff.r,
                                  transform: `rotate(${puff.rot}deg)`,
                                  background:
                                    "radial-gradient(ellipse at 50% 50%, rgba(14,20,60,0.95) 0, rgba(8,12,38,0.75) 40%, rgba(6,10,30,0) 72%)",
                                  filter: `blur(${(size * 0.06).toFixed(1)}px)`,
                                  animationDelay: `${puff.delay}s`,
                                  animationDuration: `${puff.dur}s`,
                                }}
                              />
                            ))}
                            {/* bara merah tua di dalam asap */}
                            <span
                              style={{
                                position: "absolute",
                                inset: "24%",
                                borderRadius: "50%",
                                background:
                                  "radial-gradient(circle, rgb(205,28,50) 0, rgb(130,10,30) 50%, rgba(100,6,24,0) 82%)",
                                boxShadow: `0 0 ${(size * 0.55).toFixed(1)}px rgba(160,14,36,0.9)`,
                              }}
                            />
                          </>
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