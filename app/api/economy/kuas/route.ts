import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import { getSessionUserId, grantReward } from "@/lib/server/economy";
import { VOCAB_PRACTICE_XP } from "@/lib/economy-rules";

type KanjiEntry = { k?: unknown };

let allowedKanjiPromise: Promise<Set<string>> | null = null;

function loadAllowedKanji(): Promise<Set<string>> {
  if (!allowedKanjiPromise) {
    allowedKanjiPromise = readFile(
      path.join(process.cwd(), "app", "latihan-kuas", "kanji-vocab.json"),
      "utf8"
    )
      .then((raw) => {
        const entries = JSON.parse(raw) as KanjiEntry[];
        const set = new Set<string>();
        for (const entry of entries) {
          if (typeof entry.k === "string" && entry.k) set.add(entry.k);
        }
        return set;
      })
      .catch((error) => {
        allowedKanjiPromise = null;
        throw error;
      });
  }
  return allowedKanjiPromise;
}

// Tanggal hadiah harian mengikuti WIB agar konsisten untuk semua pengguna.
function todayJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "economy-kuas", {
    perMinute: 40,
    perHour: 400,
  });
  if (limited) return limited;

  const userId = await getSessionUserId();
  if (!userId) return jsonError(401, "AUTH_REQUIRED");

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { kanji?: unknown };
  const kanji = typeof body?.kanji === "string" ? body.kanji : "";
  if (!kanji || kanji.length > 8) {
    return jsonError(400, "INVALID_KANJI");
  }

  try {
    const allowed = await loadAllowedKanji();
    if (!allowed.has(kanji)) return jsonError(400, "UNKNOWN_KANJI");

    const rewardId = `kuas:${todayJakarta()}:${kanji}`;
    const result = await grantReward(userId, rewardId, VOCAB_PRACTICE_XP, 0);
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
    console.error("Gagal mencatat hadiah Latihan kuas:", error);
    return jsonError(503, "KUAS_REWARD_FAILED");
  }
}
