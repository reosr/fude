// Deteksi perangkat lemah agar resolusi render bisa diturunkan otomatis.
// Heuristik sederhana: mobile dengan RAM/CPU rendah atau dpr tinggi.
export function isLowEndDevice(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;

  const mobile = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);
  if (!mobile) return false;

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 4;
  const dpr = window.devicePixelRatio || 1;

  // RAM < 4GB, CPU <= 4 core, atau dpr tinggi = potensi lemah.
  if (memory !== undefined && memory < 4) return true;
  if (cores <= 4) return true;
  if (dpr > 2.5) return true;
  return false;
}

// Pengali resolusi render: 1.0 untuk normal, 0.6 untuk perangkat lemah.
export function getRenderScale(): number {
  return isLowEndDevice() ? 0.6 : 1.0;
}
