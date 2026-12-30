import "server-only";

import { createHash } from "node:crypto";
import {
  enforceApiRateLimit,
  jsonError,
} from "@/lib/api-security";
import { createEconomyServiceClient, getSessionUserId } from "@/lib/server/economy";
import { levelForXp } from "@/lib/economy-rules";
import {
  normalizeRankFrameSide,
  normalizeRankFrameVariant,
  parseRankTierChoice,
  resolveRankFrameTier,
} from "@/lib/rank-frame-mini";
import {
  ONI_RATING_MAX,
  type OniLeaderboard,
  type OniLeaderboardEntry,
} from "@/lib/oni-rating";

const headers = { "Cache-Control": "private, no-store" };
const LEADERBOARD_LIMIT = 10;
const PHOTO_BUCKET = "profile-photos";
const PHOTO_URL_TTL_SECONDS = 60 * 60 * 6;
// URL bertanda tangan berlaku 6 jam; simpan di memori dan perbarui lebih awal
// supaya papan peringkat tidak perlu meminta ulang ke storage tiap request.
const PHOTO_URL_CACHE_TTL_MS = (PHOTO_URL_TTL_SECONDS - 300) * 1000;
const photoUrlCache = new Map<string, { url: string; expiresAt: number }>();
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RawEntry = {
  userId: string | null;
  entry: OniLeaderboardEntry;
};

function playerKey(userId: string | null, rank: number): string {
  if (!userId) return `anon-${rank}`;
  return createHash("sha256").update(userId).digest("hex").slice(0, 12);
}

function toInt(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

function mapEntry(raw: unknown): RawEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const rank = toInt(row.rank);
  if (rank < 1) return null;
  const answered = toInt(row.answered);
  const correct = Math.min(answered, toInt(row.correct));
  const name =
    typeof row.name === "string" && row.name.trim()
      ? Array.from(row.name.trim()).slice(0, 24).join("")
      : "Pelajar";
  const avatar =
    typeof row.avatar === "string" && row.avatar.trim()
      ? Array.from(row.avatar.trim()).slice(0, 4).join("")
      : "筆";
  const userId =
    typeof row.user_id === "string" && UUID_PATTERN.test(row.user_id)
      ? row.user_id
      : null;
  const frameSide = normalizeRankFrameSide(row.frame_side);
  const frameVariant = normalizeRankFrameVariant(row.frame_variant);
  const ownedFrames = Array.isArray(row.frame_owned)
    ? row.frame_owned.filter((id): id is string => typeof id === "string")
    : [];
  const choice = parseRankTierChoice(
    row[`frame_choice_${frameSide}`],
    row.frame_choice_global
  );
  const frameTier = resolveRankFrameTier(
    frameSide,
    choice,
    ownedFrames,
    toInt(row.gacha_xp)
  );
  return {
    userId,
    entry: {
      id: playerKey(userId, rank),
      rank,
      name,
      avatar,
      photoUrl: null,
      frameSide,
      frameVariant,
      frameTier,
      learningLevel: levelForXp(toInt(row.learning_xp)),
      oniLevel: Math.max(1, toInt(row.oni_level, 1)),
      rating: Math.max(0, Math.min(ONI_RATING_MAX, toInt(row.rating))),
      answered,
      correct,
    },
  };
}

async function createPhotoUrlMap(
  service: ReturnType<typeof createEconomyServiceClient>,
  rows: RawEntry[]
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const userIds = Array.from(
    new Set(
      rows
        .map((row) => row.userId)
        .filter((id): id is string => typeof id === "string")
    )
  );
  if (userIds.length === 0) return map;

  const now = Date.now();
  const missing: string[] = [];
  for (const id of userIds) {
    const cached = photoUrlCache.get(id);
    if (cached && cached.expiresAt > now) {
      map.set(id, cached.url);
    } else {
      missing.push(id);
    }
  }
  if (missing.length === 0) return map;

  try {
    const paths = missing.map((id) => `${id}/profile-photo`);
    const { data, error } = await service.storage
      .from(PHOTO_BUCKET)
      .createSignedUrls(paths, PHOTO_URL_TTL_SECONDS);
    if (error) {
      console.warn("Gagal membuat URL foto peringkat Oni:", error.message);
      return map;
    }
    const expiresAt = now + PHOTO_URL_CACHE_TTL_MS;
    for (const item of data ?? []) {
      if (!item || item.error || !item.signedUrl || !item.path) continue;
      const userId = item.path.split("/")[0];
      if (!UUID_PATTERN.test(userId)) continue;
      map.set(userId, item.signedUrl);
      photoUrlCache.set(userId, { url: item.signedUrl, expiresAt });
    }
  } catch (error) {
    console.warn("Gagal membuat URL foto peringkat Oni:", error);
  }
  return map;
}

export async function GET(request: Request) {
  // Rate limit dan cek sesi berjalan paralel.
  const [limited, userId] = await Promise.all([
    enforceApiRateLimit(request, "oni-leaderboard", {
      perMinute: 60,
      perHour: 600,
    }),
    getSessionUserId(),
  ]);
  if (limited) return limited;
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  try {
    const service = createEconomyServiceClient();
    const { data, error } = await service.rpc("fude_oni_leaderboard", {
      p_user_id: userId,
      p_limit: LEADERBOARD_LIMIT,
    });

    if (error || !data || typeof data !== "object") {
      console.error(
        "Gagal memuat peringkat Oni (pastikan migrasi fude_oni_leaderboard sudah diterapkan):",
        error?.message
      );
      return jsonError(503, "ONI_LEADERBOARD_UNAVAILABLE");
    }

    const raw = data as Record<string, unknown>;
    const rawEntries = Array.isArray(raw.entries)
      ? raw.entries
          .map(mapEntry)
          .filter((item): item is RawEntry => item !== null)
      : [];
    const rawMe = mapEntry(raw.me);
    const photoUrls = await createPhotoUrlMap(
      service,
      rawMe ? [...rawEntries, rawMe] : rawEntries
    );
    const finalize = (item: RawEntry): OniLeaderboardEntry => ({
      ...item.entry,
      photoUrl: item.userId ? photoUrls.get(item.userId) ?? null : null,
    });
    const leaderboard: OniLeaderboard = {
      entries: rawEntries.map(finalize),
      total: toInt(raw.total),
      me: rawMe ? finalize(rawMe) : null,
    };
    return Response.json({ ok: true, leaderboard }, { headers });
  } catch (error) {
    console.error("Gagal memproses peringkat Oni:", error);
    return jsonError(503, "ONI_LEADERBOARD_UNAVAILABLE");
  }
}
