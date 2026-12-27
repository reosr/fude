/**
 * Penanda global "perangkat sedang berat" (`<html data-fude-slow="true">`).
 * Beberapa sumber (governor aura, sampler FPS global) bisa mengaktifkan/menonaktifkan
 * secara independen tanpa saling menimpa.
 */
const sources = new Set<string>();

export function setPerfSlow(source: string, slow: boolean): void {
  if (slow) sources.add(source);
  else sources.delete(source);
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (sources.size) root.dataset.fudeSlow = "true";
  else delete root.dataset.fudeSlow;
}
