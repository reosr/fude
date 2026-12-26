// Deteksi kualitas perangkat (HP/desktop) dan dukungan WebGL secara otomatis.
// Semua fungsi sinkron dan aman dipanggil saat SSR.

export type WebGLTier = "webgl2" | "webgl1" | "none";
export type DeviceTier = "low" | "mid" | "high";

export type DeviceProfile = {
  tier: DeviceTier;
  mobile: boolean;
  /** RAM perkiraan dari navigator.deviceMemory (GB). 0 = browser tidak memberi tahu. */
  memoryGB: number;
  /** Jumlah core CPU. 0 = browser tidak memberi tahu. */
  cores: number;
  dpr: number;
  /** Sisi layar terpendek (px CSS). */
  shortSide: number;
  /** Nama GPU dari WebGL, kalau browser mengizinkan. */
  gpu: string;
};

let cachedWebGL: WebGLTier | null = null;
let cachedGpu = "";
let cachedProfile: DeviceProfile | null = null;

function readGpu(ctx: WebGLRenderingContext | WebGL2RenderingContext): string {
  try {
    const ext = ctx.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return "";
    const name = ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    return typeof name === "string" ? name : "";
  } catch {
    return "";
  }
}

// Coba WebGL2 dulu, lalu WebGL1. Hasil di-cache supaya tidak membuat konteks baru terus-menerus.
export function detectWebGL(): WebGLTier {
  if (typeof document === "undefined") return "none";
  if (cachedWebGL !== null) return cachedWebGL;

  let tier: WebGLTier = "none";
  try {
    const canvas2 = document.createElement("canvas");
    const gl2 = canvas2.getContext("webgl2");
    if (gl2) {
      tier = "webgl2";
      cachedGpu = readGpu(gl2);
    } else {
      const canvas1 = document.createElement("canvas");
      const gl1 = canvas1.getContext("webgl") || canvas1.getContext("experimental-webgl");
      if (gl1) {
        tier = "webgl1";
        cachedGpu = readGpu(gl1 as WebGLRenderingContext);
      }
    }
  } catch {
    tier = "none";
  }

  cachedWebGL = tier;
  return tier;
}

function isMobileDevice(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (nav.userAgentData?.mobile === true) return true;
  if (/Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(nav.userAgent || "")) return true;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  return coarse && Math.min(window.innerWidth, window.innerHeight) < 900;
}

function classify(profile: Omit<DeviceProfile, "tier">): DeviceTier {
  const gpu = profile.gpu.toLowerCase();
  const lowGpu = /swiftshader|llvmpipe|software|mali-4|mali-t[0-9]|adreno [23]|powervr sgx|videocore/.test(gpu);
  const highGpu = /apple gpu|apple m[0-9]|adreno (7|8)[0-9]{2}|mali-g[7-9]|immortalis/.test(gpu);
  const cores = profile.cores;
  const mem = profile.memoryGB;

  // Desktop: batas lebih longgar karena biasanya tidak panas/baterai.
  if (!profile.mobile) {
    if (lowGpu) return "low";
    if (cores > 0 && cores <= 2) return "low";
    if (mem > 0 && mem <= 2) return "low";
    return "high";
  }

  // HP: sinyal paling kuat adalah RAM, core, dan nama GPU.
  if (lowGpu) return "low";
  if (mem > 0 && mem <= 2) return "low";
  if (cores > 0 && cores <= 2) return "low";
  // Android kelas menengah-bawah (mis. RAM 4-6 GB terbaca 4 GB di Chrome) lebih aman
  // diperlakukan low: animasi orb/backdrop-filter/WebGL dimatikan atau diturunkan.
  if (mem > 0 && mem <= 4 && !highGpu) return "low";
  if (highGpu && (cores === 0 || cores >= 6)) return "high";
  if (mem >= 8 && cores >= 8) return "high";
  if (mem >= 6 && cores >= 6) return "high";
  // Browser HP (mis. Safari iOS) sering menyembunyikan RAM/core: anggap menengah.
  if (mem === 0 && cores === 0) return "mid";
  if (mem >= 6 && (cores === 0 || cores >= 6)) return "high";
  return "mid";
}

// Profil perangkat otomatis. Dipakai untuk menurunkan resolusi dan efek di HP lemah.
export function getDeviceProfile(): DeviceProfile {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return { tier: "high", mobile: false, memoryGB: 0, cores: 0, dpr: 1, shortSide: 0, gpu: "" };
  }
  if (cachedProfile) return cachedProfile;

  const nav = navigator as Navigator & { deviceMemory?: number };
  const memoryGB = typeof nav.deviceMemory === "number" ? nav.deviceMemory : 0;
  const cores = nav.hardwareConcurrency || 0;
  const dpr = window.devicePixelRatio || 1;
  const screenMin = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
  const mobile = isMobileDevice();
  if (!cachedGpu) detectWebGL();

  const base = {
    mobile,
    memoryGB,
    cores,
    dpr,
    shortSide: screenMin || Math.min(window.innerWidth, window.innerHeight),
    gpu: cachedGpu,
  };
  cachedProfile = { ...base, tier: classify(base) };
  return cachedProfile;
}

export function getDeviceTier(): DeviceTier {
  return getDeviceProfile().tier;
}

// Deteksi perangkat lemah (dipakai untuk menurunkan kualitas efek).
export function isLowEndDevice(): boolean {
  return getDeviceTier() === "low";
}

// Pengali resolusi render:
// 0    = tidak ada WebGL (pakai cadangan CSS/2D),
// 0.6  = perangkat lemah atau hanya WebGL1,
// 0.8  = perangkat menengah,
// 1.0  = normal.
export function getRenderScale(): number {
  const tier = detectWebGL();
  if (tier === "none") return 0;
  const device = getDeviceTier();
  if (device === "low") return 0.6;
  if (device === "mid") return tier === "webgl1" ? 0.6 : 0.8;
  return tier === "webgl1" ? 0.6 : 1.0;
}

// Pengali kualitas efek (partikel/FX): 0.5 lemah, 0.8 menengah, 1 normal.
export function getFxQualityScale(): number {
  const device = getDeviceTier();
  if (device === "low") return 0.5;
  if (device === "mid") return 0.8;
  return 1;
}

export type PerfBudget = {
  tier: DeviceTier;
  mobile: boolean;
  /** Kartu Gacha (GachaCardFx): resolusi maksimum sisi terpanjang, FPS, dan shader ringan. */
  gacha: { maxEdge: number; fps: number; lite: boolean };
  /** Latar tematik (KosakataBackdrop): skala render, batas DPR, FPS, dan shader ringan. */
  backdrop: { scale: number; dprCap: number; fps: number; lite: boolean };
  /**
   * Aura bingkai (WebGL): skala resolusi dan FPS.
   * Kualitas gambar dijaga setinggi mungkin; penghematan diambil dari FPS karena
   * gerak aura lambat sehingga 30-45 fps tetap terlihat mulus.
   */
  aura: { scale: number; fps: number };
};

// Anggaran performa otomatis: HP lemah -> low, HP kuat/desktop -> high.
export function getPerfBudget(): PerfBudget {
  const profile = getDeviceProfile();
  const { tier, mobile } = profile;

  if (tier === "low") {
    return {
      tier,
      mobile,
      gacha: { maxEdge: 340, fps: 18, lite: true },
      backdrop: { scale: 0.34, dprCap: 1, fps: 15, lite: true },
      aura: { scale: 0.85, fps: 30 },
    };
  }
  if (tier === "mid") {
    return {
      tier,
      mobile,
      gacha: { maxEdge: mobile ? 460 : 540, fps: mobile ? 26 : 30, lite: true },
      backdrop: {
        scale: mobile ? 0.45 : 0.55,
        dprCap: mobile ? 1 : 1.25,
        fps: mobile ? 24 : 30,
        lite: mobile,
      },
      aura: { scale: 0.95, fps: mobile ? 40 : 45 },
    };
  }
  return {
    tier,
    mobile,
    gacha: { maxEdge: mobile ? 560 : 760, fps: mobile ? 40 : 60, lite: false },
    backdrop: {
      scale: mobile ? 0.55 : 0.65,
      dprCap: mobile ? 1 : 1.5,
      fps: mobile ? 30 : 60,
      lite: false,
    },
    aura: { scale: 1, fps: mobile ? 45 : 60 },
  };
}

// Nilai aura di-cache supaya loop animasi tidak membuat objek budget tiap frame.
let cachedAuraScale: number | null = null;
let cachedAuraFps: number | null = null;
let cachedAuraInterval: number | null = null;

/** Skala resolusi kanvas aura bingkai. Tidak pernah 0, termasuk saat WebGL tidak tersedia (fallback 2D). */
export function getAuraRenderScale(): number {
  if (cachedAuraScale === null) {
    const aura = getPerfBudget().aura;
    // WebGL1 tetap diturunkan sedikit agar aman di perangkat lama.
    const webglCap = detectWebGL() === "webgl1" ? 0.85 : 1;
    cachedAuraScale = Math.min(aura.scale, webglCap);
  }
  return cachedAuraScale;
}

type ConnectionLike = { saveData?: boolean };

function isDataSaver(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { connection?: ConnectionLike };
  return nav.connection?.saveData === true;
}

function isBatterySaver(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.fudeBattery === "saver";
}

/** FPS maksimum aura saat ini, termasuk batas hemat data/baterai (kualitas gambar tetap). */
export function getAuraFps(): number {
  const base = getPerfBudget().aura.fps;
  if (isDataSaver() || isBatterySaver()) return Math.min(base, 30);
  return base;
}

/** Jeda minimum antar-frame aura (ms) untuk menghemat GPU tanpa mengubah detail gambar. */
export function getAuraFrameInterval(): number {
  const fps = getAuraFps();
  if (cachedAuraInterval === null || cachedAuraFps !== fps) {
    cachedAuraFps = fps;
    cachedAuraInterval = Math.max(16, 1000 / fps - 2);
  }
  return cachedAuraInterval;
}

// Deteksi cepat dukungan WebGL (sinkron, aman di SSR).
export function supportsWebGLRendering(): boolean {
  return detectWebGL() !== "none";
}

// Aura frame sekarang memakai WebGL2 saja.
export function supportsWebGL2(): boolean {
  return detectWebGL() === "webgl2";
}
