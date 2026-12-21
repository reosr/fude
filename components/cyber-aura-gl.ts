/** API lama renderCyberAuraGL, sekarang diteruskan ke mesin NEO-TOKYO. */
import { renderAura } from "@/components/tokyo-engine";

export type CyberFrame = {
  /** Tiga warna neon "rgb" 0..1: utama, aksen, panas. */
  rgb: number[][];
  t: number;
  power: number;
  grade: number;
  /** 0..5 = common, uncommon, rare, epic, mythic, legendary. */
  rarity: number;
  prism: boolean;
  particles: number;
};

const RARITY_TIER = [1, 2, 4, 6, 9, 12];

/**
 * Hasil berada di pojok kiri-atas kanvas bersama berukuran size x size. null = WebGL2 tidak tersedia.
 * Koordinat sama seperti dulu: q = v * 2.6 + (0, 0.4).
 */
export function renderCyberAuraGL(size: number, f: CyberFrame): HTMLCanvasElement | null {
  return renderAura(
    size,
    {
      tier: RARITY_TIER[Math.min(5, Math.max(0, Math.round(f.rarity)))],
      colors: f.rgb,
      time: f.t,
      power: f.power,
      compact: f.particles <= 0,
      inner: 0,
      span: 2.6,
      lift: 0.4,
      hollow: true,
    },
    "back",
  );
}