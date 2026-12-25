import { inspectCloudFudeState } from "./cloud-state";
import {
  getLocalFudeSnapshot,
  saveGachaSyncBaseline,
} from "./sync";

type MigrationResult =
  | { status: "migrated"; jlpt_sets: number }
  | { status: "already_has_data" };

export async function migrateLocalFudeData(): Promise<MigrationResult> {
  // Pastikan database akun ini masih kosong.
  const cloudState = await inspectCloudFudeState();

  if (cloudState.hasAnyData) {
    return { status: "already_has_data" };
  }

  // Ambil salinan data lokal Fude.
  const snapshot = getLocalFudeSnapshot();

  // Foto profil disimpan terpisah di Storage, bukan di dokumen profil.
  const { photoDataUrl: _photoDataUrl, ...profileWithoutPhoto } =
    snapshot.profile;

  // Migrasi dijalankan server (service role): RPC Supabase tidak lagi bisa
  // dipanggil langsung oleh klien dan nilai ekonomi/progres dihitung server.
  const response = await fetch("/api/sync/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      snapshot: {
        profile: profileWithoutPhoto,
        memorizedKanji: snapshot.memorizedKanji,
        jlptResults: snapshot.jlptResults,
        irodoriProgress: {
          completedLessons: snapshot.irodoriProgress.completedLessons,
          selfEvaluations: snapshot.irodoriProgress.selfEvaluations,
        },
        studyProgress: {
          completedPracticalCategories:
            snapshot.studyProgress.completedPracticalCategories,
          completedStories: snapshot.studyProgress.completedStories,
        },
      },
    }),
  });

  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; status?: unknown; jlpt_sets?: unknown; error?: unknown }
    | null;

  if (!response.ok || !payload?.ok) {
    if (response.status === 401) {
      throw new Error("Belum login ke akun Fude.");
    }
    if (payload?.error === "SYNC_MIGRATE_UNAVAILABLE") {
      throw new Error(
        "Migrasi data lokal ke cloud belum tersedia di server. Pastikan migrasi Supabase terbaru sudah diterapkan."
      );
    }
    throw new Error(
      "Migrasi Fude gagal: " +
        (typeof payload?.error === "string" ? payload.error : `HTTP ${response.status}`)
    );
  }

  if (payload.status === "already_has_data") {
    return { status: "already_has_data" };
  }

  if (payload.status === "migrated") {
    saveGachaSyncBaseline(snapshot.gachaData);
    return {
      status: "migrated",
      jlpt_sets:
        typeof payload.jlpt_sets === "number" ? payload.jlpt_sets : 0,
    };
  }

  throw new Error("Status migrasi tidak dikenali.");
}
