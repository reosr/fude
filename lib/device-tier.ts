<<<<<<< HEAD
import { supportsWebGL } from "@/lib/gpu-capability";
=======
// Tingkat dukungan WebGL: "webgl2" > "webgl1" > "none".
export type WebGLTier = "webgl2" | "webgl1" | "none";

let cachedTier: WebGLTier | null = null;

// Deteksi dukungan WebGL (sinkron, aman di SSR). Coba WebGL2 dulu, lalu WebGL1.
export function detectWebGL(): WebGLTier {
  if (typeof document === "undefined") return "none";
  if (cachedTier !== null) return cachedTier;

  let tier: WebGLTier = "none";
  try {
    const canvas = document.createElement("canvas");
    if (canvas.getContext("webgl2")) {
      tier = "webgl2";
    } else if (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) {
      tier = "webgl1";
    }
  } catch {
    tier = "none";
  }

  cachedTier = tier;
  return tier;
}
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad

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

<<<<<<< HEAD
// Pengali resolusi render: 0 jika WebGL tidak didukung, 1.0 normal, 0.6 perangkat lemah.
export function getRenderScale(): number {
  if (!supportsWebGL()) return 0;
=======
// Pengali resolusi render:
// 0    = tidak ada WebGL (pakai cadangan CSS/2D),
// 0.6  = perangkat lemah atau hanya WebGL1,
// 1.0  = normal.
export function getRenderScale(): number {
  const tier = detectWebGL();
  if (tier === "none") return 0;
  if (tier === "webgl1") return 0.6;
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
  return isLowEndDevice() ? 0.6 : 1.0;
}

// Deteksi cepat dukungan WebGL (sinkron, aman di SSR).
export function supportsWebGLRendering(): boolean {
<<<<<<< HEAD
  return supportsWebGL();
}

// Faktor intensitas efek visual: 1.0 normal, 0.5 perangkat lemah.
export function getFxIntensityScale(): number {
  return isLowEndDevice() ? 0.5 : 1.0;
=======
  return detectWebGL() !== "none";
>>>>>>> d514b30913b81251da43afbb7978676e47dba2ad
}
