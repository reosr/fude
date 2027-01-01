import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError, readJsonBody, MAX_AI_BODY_BYTES } from "@/lib/api-security";
import {
  GUEST_MIGRATION_MAX_REWARD_IDS,
  computeGuestMigrationRewards,
  type GuestMigrationContent,
} from "@/lib/economy-rules";
import {
  createEconomyServiceClient,
  getSessionUserId,
  recordCompletion,
} from "@/lib/server/economy";

const MAX_MIGRATE_BODY_BYTES = MAX_AI_BODY_BYTES * 8;
const CLAIM_INSERT_BATCH = 500;

async function readJson<T>(file: string): Promise<T> {
  const raw = await readFile(path.join(process.cwd(), "data", file), "utf8");
  return JSON.parse(raw) as T;
}

type VocabEntry = { kanji?: string; kana?: string };
type VocabGroup = { bab?: number; vocab?: VocabEntry[] };

// Kumpulan ID konten GRATIS yang bisa diakses tamu. Reward ID di luar daftar
// ini (Bab 2+, N3, JLPT Set 2+, Irodori Pelajaran 2+, Oni, gacha) tidak
// dihitung saat migrasi tamu -> akun karena memang wajib login.
// - JLPT: hanya N5 Set 1
// - Irodori: hanya Pelajaran 1 tiap jalur (4 lesson)
// - Kosakata: hanya Bab 1 Minna (chunk 1, grup bab 1)
// - Cerita (/baca) & Ungkapan Praktis: semuanya gratis untuk tamu
let migrationContentCache: Promise<GuestMigrationContent> | null = null;

function loadMigrationContent(): Promise<GuestMigrationContent> {
  if (!migrationContentCache) {
    const pending = loadMigrationContentUncached();
    migrationContentCache = pending;
    pending.catch(() => {
      if (migrationContentCache === pending) migrationContentCache = null;
    });
  }
  return migrationContentCache;
}

async function loadMigrationContentUncached(): Promise<GuestMigrationContent> {
  const [jlptIndex, stories, practical, ssw, irodori, chunkFirst] = await Promise.all([
    readJson<Array<{ level?: string; sets?: Array<{ id?: string }> }>>("jlpt-index.json"),
    readJson<Array<{ id?: string }>>("story-index.json"),
    readJson<Array<{ id?: string }>>("practical-vocab.json"),
    readJson<Array<{ id?: string }>>("ssw-vocab.json"),
    readJson<Array<{ lessonId?: string; lessonNumber?: number }>>("irodori-vocab.json"),
    readJson<VocabGroup[]>("bab-chunk-1-to-10.json"),
  ]);

  const jlptSetIds = new Set<string>();
  const n5 = jlptIndex.find((level) => level.level === "N5");
  const firstN5Set = n5?.sets?.[0]?.id;
  if (typeof firstN5Set === "string") jlptSetIds.add(firstN5Set);

  const storyIds = new Set<string>();
  for (const story of stories) {
    if (typeof story.id === "string") storyIds.add(story.id);
  }

  const practicalIds = new Set<string>();
  for (const category of practical) {
    if (typeof category.id === "string") practicalIds.add(category.id);
  }
  for (const field of ssw) {
    if (typeof field.id === "string") {
      practicalIds.add(`ssw-${field.id}`);
      practicalIds.add(`ssw-test-${field.id}`);
    }
  }

  const irodoriLessonIds = new Set<string>();
  for (const lesson of irodori) {
    if (lesson.lessonNumber === 1 && typeof lesson.lessonId === "string") {
      irodoriLessonIds.add(lesson.lessonId);
    }
  }

  const vocabKeys = new Set<string>();
  for (const group of chunkFirst) {
    if (group.bab !== 1) continue;
    for (const entry of group.vocab ?? []) {
      if (typeof entry.kanji === "string" && typeof entry.kana === "string") {
        vocabKeys.add(`${entry.kanji}:${entry.kana}`);
      }
    }
  }

  return {
    jlptSetIds,
    irodoriLessonIds,
    storyIds,
    practicalIds,
    vocabKeys,
  };
}

export async function POST(request: Request) {
  // Rate limit, cek sesi, dan baca body berjalan paralel.
  const [limited, userId, parsed] = await Promise.all([
    enforceApiRateLimit(request, "economy-migrate", {
      perMinute: 5,
      perHour: 20,
    }),
    getSessionUserId(),
    readJsonBody(request, MAX_MIGRATE_BODY_BYTES),
  ]);
  if (limited) return limited;
  if (!userId) return jsonError(401, "AUTH_REQUIRED");
  if (!parsed.ok) return parsed.response;
  const body =
    parsed.body && typeof parsed.body === "object" && !Array.isArray(parsed.body)
      ? (parsed.body as Record<string, unknown>)
      : {};

  let migration;
  try {
    const content = await loadMigrationContent();
    migration = computeGuestMigrationRewards({
      xpRewards: body.xpRewards,
      tokenRewards: body.tokenRewards,
      content,
      clientTotalXp: body.totalXp,
      clientTokenBalance: body.tokenBalance,
    });
  } catch (error) {
    console.error("Gagal memvalidasi hadiah migrasi tamu:", error);
    return jsonError(503, "MIGRATE_VALIDATION_FAILED");
  }

  const {
    xp: grantXp,
    tokens: grantTokens,
    completedChapters,
    rewardIds,
  } = migration;

  const service = createEconomyServiceClient();

  try {
    // Cek apakah ekonomi server sudah memiliki data (akun lama / sudah migrasi).
    // Kedua query independen, jalankan paralel untuk menghemat satu round-trip.
    const [claimResult, economyResult] = await Promise.all([
      service
        .from("fude_reward_claims")
        .select("reward_id")
        .eq("user_id", userId)
        .limit(1),
      service
        .from("fude_economy")
        .select("total_xp")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    const { data: claimRows, error: claimError } = claimResult;
    if (claimError) {
      return jsonError(500, "MIGRATE_CLAIM_CHECK_FAILED");
    }

    const economyRow = economyResult.data;
    const serverTotalXp = Number(economyRow?.total_xp ?? 0);
    const hasServerData =
      (claimRows?.length ?? 0) > 0 || serverTotalXp > 0;

    if (hasServerData) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    if (grantXp === 0 && grantTokens === 0 && completedChapters.length === 0) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Pastikan tidak ada klaim guest-migration sebelumnya.
    const { data: existingMigration } = await service
      .from("fude_reward_claims")
      .select("reward_id")
      .eq("user_id", userId)
      .eq("reward_id", "guest-migration:0")
      .maybeSingle();

    if (existingMigration) {
      return Response.json(
        { ok: true, migrated: false },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Catat bab Minna yang terbukti selesai dari hadiahnya (berurutan) supaya
    // progres tamu yang sah tetap terbuka tanpa mempercayai current_bab klien.
    for (const bab of completedChapters) {
      await recordCompletion(userId, "chapter", String(bab));
    }

    // Hibahkan EXP/token hasil hitungan ulang server (chunk untuk batas RPC).
    let remainingXp = grantXp;
    let remainingTokens = grantTokens;
    let chunkIndex = 0;
    while (remainingXp > 0 || remainingTokens > 0) {
      const xpChunk = Math.min(remainingXp, 100000);
      const tokenChunk = Math.min(remainingTokens, 10000);
      if (xpChunk === 0 && tokenChunk === 0) break;

      const { error: grantError } = await service.rpc("fude_economy_grant", {
        p_user_id: userId,
        p_reward_id: `guest-migration:${chunkIndex}`,
        p_xp: xpChunk,
        p_tokens: tokenChunk,
      });

      if (grantError) {
        console.error("Migrasi guest gagal:", grantError.message);
        return jsonError(500, "MIGRATE_GRANT_FAILED");
      }

      remainingXp -= xpChunk;
      remainingTokens -= tokenChunk;
      chunkIndex += 1;
    }

    // Daftarkan reward ID guest yang dikenal server sebagai sudah diklaim
    // (0/0) agar penyelesaian ulang tidak menggandakan hadiah.
    const allRewardIds = rewardIds.slice(0, GUEST_MIGRATION_MAX_REWARD_IDS);
    for (
      let offset = 0;
      offset < allRewardIds.length;
      offset += CLAIM_INSERT_BATCH
    ) {
      const batch = allRewardIds
        .slice(offset, offset + CLAIM_INSERT_BATCH)
        .map((rewardId) => ({
          user_id: userId,
          reward_id: rewardId,
          xp: 0,
          tokens: 0,
        }));
      const { error: claimInsertError } = await service
        .from("fude_reward_claims")
        .upsert(batch, {
          onConflict: "user_id,reward_id",
          ignoreDuplicates: true,
        });
      if (claimInsertError) {
        // Saldo sudah dikreditkan; kegagalan penanda klaim cukup dicatat agar
        // hadiah bisa dicoba ulang tanpa menggandakan migrasi utama.
        console.error(
          "Gagal mendaftarkan klaim hasil migrasi:",
          claimInsertError.message
        );
        break;
      }
    }

    // Ambil state terbaru (sudah termirror ke cloud).
    const { data: economy } = await service.rpc("fude_economy_state", {
      p_user_id: userId,
    });

    return Response.json(
      { ok: true, migrated: true, economy },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Migrasi ekonomi guest gagal:", error);
    return jsonError(500, "MIGRATE_FAILED");
  }
}
