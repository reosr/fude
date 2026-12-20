// Deteksi dukungan WebGL di browser (sinkron, aman di SSR).

let cachedWebGLAny: boolean | null = null;
let cachedWebGL2: boolean | null = null;

export function supportsWebGL(minVersion: 1 | 2 = 1): boolean {
  if (typeof document === "undefined") return false;
  try {
    if (minVersion === 2) {
      if (cachedWebGL2 === null) {
        cachedWebGL2 = !!document.createElement("canvas").getContext("webgl2");
      }
      return cachedWebGL2;
    }
    if (cachedWebGLAny === null) {
      const canvas = document.createElement("canvas");
      cachedWebGLAny = !!canvas.getContext("webgl2") || !!canvas.getContext("webgl");
    }
    return cachedWebGLAny;
  } catch {
    return false;
  }
}

export function resetWebGLSupportCache(): void {
  cachedWebGLAny = null;
  cachedWebGL2 = null;
}
