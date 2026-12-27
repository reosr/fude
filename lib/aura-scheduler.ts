import { getAuraFps } from "./device-tier";

/**
 * Satu penjadwal requestAnimationFrame untuk semua aura/efek bingkai.
 * - FPS mengikuti anggaran perangkat, bukan refresh rate layar.
 * - Resolusi tidak diturunkan saat FPS dikurangi.
 * - Jika frame drop bertahan lama, FPS diturunkan bertahap (60 -> 45 -> 30);
 *   setelah kembali lancar, FPS dinaikkan lagi perlahan.
 */
type Runner = (seconds: number) => void;

const runners = new Set<Runner>();
let raf = 0;
let lastDraw = 0;
let lastRaf = 0;
let ema = 16.7;
let windowStart = 0;
let slowWindows = 0;
let fastWindows = 0;
// 0 = penuh, 1 = 75%, 2 = 55% dari FPS anggaran perangkat.
let level = 0;

function currentFps(): number {
  const base = getAuraFps();
  const factor = level === 0 ? 1 : level === 1 ? 0.75 : 0.55;
  return Math.max(24, Math.round(base * factor));
}

function applySlowFlag() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (level >= 2) root.dataset.fudeSlow = "true";
  else delete root.dataset.fudeSlow;
}

function resetGovernor() {
  lastDraw = 0;
  lastRaf = 0;
  ema = 16.7;
  windowStart = 0;
  slowWindows = 0;
  fastWindows = 0;
  level = 0;
  applySlowFlag();
}

function loop(now: number) {
  if (lastRaf > 0) {
    const dt = now - lastRaf;
    // Abaikan lompatan waktu saat tab kembali aktif.
    if (dt > 0 && dt < 100) ema += (dt - ema) * 0.08;
  }
  lastRaf = now;

  if (!runners.size) {
    raf = 0;
    lastRaf = 0;
    level = 0;
    applySlowFlag();
    return;
  }

  if (windowStart === 0) windowStart = now;
  if (now - windowStart >= 1400) {
    windowStart = now;
    if (ema > 23) {
      slowWindows += 1;
      fastWindows = 0;
      if (slowWindows >= 2 && level < 2) {
        level += 1;
        slowWindows = 0;
        applySlowFlag();
      }
    } else if (ema < 18.5) {
      slowWindows = 0;
      fastWindows += 1;
      // Hysteresis panjang supaya tidak bolak-balik turun-naik.
      if (fastWindows >= 10 && level > 0) {
        level -= 1;
        fastWindows = 0;
        applySlowFlag();
      }
    } else {
      slowWindows = 0;
    }
  }

  const interval = Math.max(16, 1000 / currentFps() - 2);
  if (now - lastDraw >= interval) {
    lastDraw = now;
    const seconds = now / 1000;
    runners.forEach((run) => run(seconds));
  }

  raf = requestAnimationFrame(loop);
}

export function registerAuraRunner(run: Runner): () => void {
  if (!runners.size) resetGovernor();
  runners.add(run);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    runners.delete(run);
  };
}
