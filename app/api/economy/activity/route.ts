import "server-only";

import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import { readCachedDataJson } from "@/lib/server/cached-json";
import {
  grantReward,
  getSessionUserId,
  recordCompletion,
} from "@/lib/server/economy";
import {
  IRODORI_LESSON_COMPLETION_XP,
  PRACTICAL_CATEGORY_COMPLETION_XP,
  READING_STORY_COMPLETION_XP,
  VOCAB_PRACTICE_XP,
} from "@/lib/economy-rules";

const ACTIVITY_RULES = {
  irodori: {
    pattern: /^[a-zA-Z0-9_-]{2,60}$/,
    prefix: "irodori-lesson",
    xp: IRODORI_LESSON_COMPLETION_XP,
  },
  story: {
    pattern: /^[a-z0-9-]{1,100}$/i,
    prefix: "reading-story",
    xp: READING_STORY_COMPLETION_XP,
  },
  practical: {
    pattern: /^[a-z0-9-]{1,80}$/i,
    prefix: "practical-category",
    xp: PRACTICAL_CATEGORY_COMPLETION_XP,
  },
  vocab: {
    pattern: /^[^:\u0000-\u001f]{1,80}:[^:\u0000-\u001f]{1,80}$/,
    prefix: "vocab-practice",
    xp: VOCAB_PRACTICE_XP,
  },
} as const;

type ActivityKind = keyof typeof ACTIVITY_RULES;

function readJson<T>(file: string): Promise<T> {
  return readCachedDataJson<T>(file);
}

const allowedIdsCache = new Map<ActivityKind, Promise<Set<string>>>();

// Daftar ID sah dari data materi, supaya ID karangan tidak bisa dipakai
// untuk mencetak XP berulang kali.
function loadAllowedIds(kind: ActivityKind): Promise<Set<string>> {
  const cached = allowedIdsCache.get(kind);
  if (cached) return cached;

  const pending = buildAllowedIds(kind);
  allowedIdsCache.set(kind, pending);
  pending.catch(() => {
    if (allowedIdsCache.get(kind) === pending) allowedIdsCache.delete(kind);
  });
  return pending;
}

async function buildAllowedIds(kind: ActivityKind): Promise<Set<string>> {
  const allowed = new Set<string>();

  if (kind === "story") {
    const stories = await readJson<Array<{ id?: string }>>("story-index.json");
    for (const story of stories) {
      if (typeof story.id === "string") allowed.add(story.id);
    }
    return allowed;
  }

  if (kind === "practical") {
    const categories = await readJson<Array<{ id?: string }>>("practical-vocab.json");
    for (const category of categories) {
      if (typeof category.id === "string") allowed.add(category.id);
    }
    const sswFields = await readJson<Array<{ id?: string }>>("ssw-vocab.json");
    for (const field of sswFields) {
      if (typeof field.id === "string") {
        allowed.add(`ssw-${field.id}`);
        allowed.add(`ssw-test-${field.id}`);
      }
    }
    return allowed;
  }

  if (kind === "irodori") {
    const lessons = await readJson<Array<{ lessonId?: string }>>("irodori-vocab.json");
    for (const lesson of lessons) {
      if (typeof lesson.lessonId === "string") allowed.add(lesson.lessonId);
    }
    return allowed;
  }

  // vocab: gabungkan semua kata dari bank latihan kosakata.
  const chunkFiles = [
    "bab-chunk-1-to-10.json",
    "bab-chunk-11-to-20.json",
    "bab-chunk-21-to-30.json",
    "bab-chunk-31-to-40.json",
    "bab-chunk-41-to-50.json",
  ];
  type VocabEntry = { kanji?: unknown; kana?: unknown };
  type BabEntry = { vocab?: VocabEntry[] };

  for (const file of chunkFiles) {
    const babs = await readJson<BabEntry[]>(file);
    for (const bab of babs) {
      for (const entry of bab.vocab ?? []) {
        if (typeof entry.kanji === "string" && typeof entry.kana === "string") {
          allowed.add(`${entry.kanji}:${entry.kana}`);
        }
      }
    }
  }

  const n3 = await readJson<BabEntry[]>("n3-bunpou.json");
  for (const bab of n3) {
    for (const entry of bab.vocab ?? []) {
      if (typeof entry.kanji === "string" && typeof entry.kana === "string") {
        allowed.add(`${entry.kanji}:${entry.kana}`);
      }
    }
  }

  return allowed;
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-activity", {
    perMinute: 40,
    perHour: 400,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { kind?: unknown; id?: unknown };

  const kind = typeof body?.kind === "string" ? body.kind : "";
  const id = typeof body?.id === "string" ? body.id : "";

  if (!(kind in ACTIVITY_RULES)) {
    return jsonError(400, "INVALID_ACTIVITY_KIND");
  }

  // XP kosakata hanya diberikan oleh /api/quiz/vocab setelah jawaban benar.
  if (kind === "vocab") {
    return jsonError(400, "USE_VOCAB_QUIZ");
  }

  const rule = ACTIVITY_RULES[kind as ActivityKind];
  if (!rule.pattern.test(id)) {
    return jsonError(400, "INVALID_ACTIVITY_ID");
  }

  try {
    const allowedIds = await loadAllowedIds(kind as ActivityKind);
    if (!allowedIds.has(id)) {
      return jsonError(400, "UNKNOWN_ACTIVITY_ID");
    }

    await recordCompletion(userId, kind as ActivityKind, id);
    const result = await grantReward(
      userId,
      `${rule.prefix}:${id}`,
      rule.xp,
      0
    );

    return Response.json(
      {
        ok: true,
        granted: result.granted,
        rewards: result.rewards,
        economy: result.economy,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mencatat aktivitas ekonomi:", error);
    return jsonError(503, "ECONOMY_ACTIVITY_FAILED");
  }
}
