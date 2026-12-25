import "server-only";

import {
  enforceApiRateLimit,
  jsonError,
  readJsonBody,
  MAX_AI_BODY_BYTES,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
} from "@/lib/server/economy";

// Snapshot lokal (hasil belajar tamu) bisa memuat sebagian besar koleksi,
// jadi beri ruang lebih besar dari body AI biasa.
const MAX_SYNC_MIGRATE_BODY_BYTES = MAX_AI_BODY_BYTES * 16;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(
    value && typeof value === "object" && !Array.isArray(value)
  );
}

function cleanStringList(value: unknown, maxItems: number, maxLength = 200): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    if (item.length === 0 || item.length > maxLength) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    result.push(item);
    if (result.length >= maxItems) break;
  }
  return result;
}

function cleanPlainObject(
  value: unknown,
  maxKeys: number
): Record<string, unknown> {
  if (!isPlainObject(value)) return {};
  const result: Record<string, unknown> = {};
  const keys = Object.keys(value).slice(0, maxKeys);
  for (const key of keys) {
    if (key.length > 200) continue;
    const item = value[key];
    if (
      item === null ||
      typeof item === "string" ||
      typeof item === "number" ||
      typeof item === "boolean"
    ) {
      if (typeof item === "string" && item.length > 2000) continue;
      result[key] = item;
    }
  }
  return result;
}

function sanitizeJlptResults(value: unknown): Array<{
  setId: string;
  result: Record<string, unknown>;
}> {
  if (!Array.isArray(value)) return [];
  const results: Array<{ setId: string; result: Record<string, unknown> }> = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!isPlainObject(item)) continue;
    const setId = item.setId;
    if (
      typeof setId !== "string" ||
      !/^n[1-5]-set-[a-z0-9-]{1,60}$/.test(setId) ||
      seen.has(setId)
    ) {
      continue;
    }
    if (!isPlainObject(item.result)) continue;
    let serialized: string;
    try {
      serialized = JSON.stringify(item.result);
    } catch {
      continue;
    }
    if (serialized.length > 20000) continue;
    seen.add(setId);
    results.push({ setId, result: item.result });
    if (results.length >= 100) break;
  }
  return results;
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "sync-migrate", {
    perMinute: 5,
    perHour: 20,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_SYNC_MIGRATE_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = isPlainObject(parsed.body) ? parsed.body : {};
  const snapshot = isPlainObject(body.snapshot) ? body.snapshot : null;
  if (!snapshot) return jsonError(400, "INVALID_MIGRATION_DATA");

  const rawProfile = isPlainObject(snapshot.profile) ? snapshot.profile : {};
  const profile: Record<string, unknown> = { ...rawProfile };
  delete profile.photoDataUrl;
  // Frame dimiliki server (fude_owned_frames), bukan dari profil kiriman klien.
  profile.ownedGachaFrames = [];
  profile.equippedFrameId = null;

  const memorizedKanji = cleanStringList(snapshot.memorizedKanji, 5000, 20);
  const jlptResults = sanitizeJlptResults(snapshot.jlptResults);

  const rawIrodori = isPlainObject(snapshot.irodoriProgress)
    ? snapshot.irodoriProgress
    : {};
  const irodoriProgress = {
    completed_lessons: cleanStringList(rawIrodori.completedLessons, 500, 80),
    self_evaluations: cleanPlainObject(rawIrodori.selfEvaluations, 500),
  };

  const rawStudy = isPlainObject(snapshot.studyProgress)
    ? snapshot.studyProgress
    : {};
  const studyProgress = {
    completed_practical_categories: cleanStringList(
      rawStudy.completedPracticalCategories,
      500,
      80
    ),
    completed_stories: cleanStringList(rawStudy.completedStories, 500, 100),
  };

  const service = createEconomyServiceClient();

  try {
    // Data ekonomi (EXP/token) dan progres bab tidak diambil dari snapshot:
    // keduanya milik server. Snapshot lama dipetakan oleh /api/economy/migrate
    // lewat reward ID yang tervalidasi.
    const { data, error } = await service.rpc("fude_migrate_local_data_v2_server", {
      p_user_id: userId,
      p_profile: profile,
      p_current_bab: 1,
      p_total_xp: 0,
      p_xp_base: 0,
      p_xp_events: [],
      p_xp_rewards: [],
      p_memorized_kanji: memorizedKanji,
      p_jlpt_results: jlptResults,
      p_irodori_progress: irodoriProgress,
      p_study_progress: studyProgress,
      // Inventori badge Gacha lama tidak lagi dipakai; selalu kosong.
      p_gacha_data: {
        inventory: {
          version: 2,
          badges: {},
          newBadgeIds: [],
          updatedAt: 0,
        },
        history: [],
      },
    });

    if (error) {
      const code = (error as { code?: string }).code ?? "";
      const message = error.message ?? "";
      // Migrasi SQL pengunci RPC belum diterapkan atau service role belum
      // diberi izin: gagal tertutup daripada membuka jalan pintas klien.
      if (
        code === "PGRST202" ||
        code === "42883" ||
        code === "42501" ||
        /permission denied|schema cache/i.test(message)
      ) {
        console.error("Migrasi data lokal belum siap di server:", message);
        return jsonError(503, "SYNC_MIGRATE_UNAVAILABLE");
      }
      console.error("Migrasi data lokal gagal:", message);
      return jsonError(500, "SYNC_MIGRATE_FAILED");
    }

    const result = isPlainObject(data) ? data : {};
    return Response.json(
      { ok: true, ...result },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Migrasi data lokal gagal:", error);
    return jsonError(500, "SYNC_MIGRATE_FAILED");
  }
}
