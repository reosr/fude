import "server-only";

import {
  getServerLearningBab,
  getSessionUserId,
  isEconomyAdmin,
} from "@/lib/server/economy";

export type ViewerState =
  | { kind: "guest" }
  | { kind: "admin"; userId: string }
  | { kind: "user"; userId: string; currentBab: number }
  | { kind: "unavailable" };

/**
 * Menentukan status penonton untuk gating konten N3:
 * - guest: belum login, gating N3 tetap lokal di klien (tanpa akun).
 * - admin: lolos semua kunci.
 * - user: currentBab diambil dari progres resmi server (trigger).
 * - unavailable: sesi ada tetapi progres gagal dibaca; N3 ditutup (fail closed).
 */
export async function resolveViewer(): Promise<ViewerState> {
  const userId = await getSessionUserId();
  if (!userId) return { kind: "guest" };

  // Cek admin dan progres bab paralel untuk menghemat satu round-trip.
  const [adminResult, babResult] = await Promise.allSettled([
    isEconomyAdmin(userId),
    getServerLearningBab(userId),
  ]);

  if (adminResult.status === "fulfilled" && adminResult.value) {
    return { kind: "admin", userId };
  }

  if (babResult.status === "fulfilled") {
    // Baris progres belum ada berarti belum ada bab yang terbuka (bab 1).
    return { kind: "user", userId, currentBab: babResult.value ?? 1 };
  }

  return { kind: "unavailable" };
}

export function isN3Locked(viewer: ViewerState): boolean {
  if (viewer.kind === "guest" || viewer.kind === "admin") return false;
  if (viewer.kind === "unavailable") return true;
  return viewer.currentBab < 51;
}
