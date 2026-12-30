import "server-only";

import { randomInt } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
  grantGachaXp,
  grantReward,
} from "@/lib/server/economy";
import {
  ONI_ARC_SCROLL_XP,
  ONI_ARC_SIZE,
  ONI_ARC_TOKEN_MAX,
  ONI_ARC_TOKEN_MIN,
  ONI_LUCKY_TOKEN_CHANCE,
  ONI_WORDS_PER_LEVEL,
  isOniDifficulty,
  oniRewardScale,
} from "@/lib/economy-rules";

type BabVocabJson = {
  bab?: number;
  vocab?: { kanji?: string; kana?: string }[];
};

// Aturan filter kosakata yang sama dengan ProfileScreen, supaya level yang
// diklaim tidak bisa melebihi jumlah level yang benar-benar ada.
const KANJI_RE = /[\u4e00-\u9fff]/;
const BAD_VOCAB_RE = /[～\s（）()・、。]/;

function jakartaDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

// Data statis: hitung sekali per instance function, lalu pakai ulang.
let maxOniLevelCache: Promise<number> | null = null;

function maxOniLevel(): Promise<number> {
  if (maxOniLevelCache) return maxOniLevelCache;

  const pending = readFile(
    path.join(process.cwd(), "data", "vocab-index.json"),
    "utf8"
  )
    .then((raw) => {
      const babs = JSON.parse(raw) as BabVocabJson[];
      const seen = new Set<string>();
      for (const entry of babs) {
        for (const item of entry.vocab ?? []) {
          const kanji = item.kanji?.trim();
          const kana = item.kana?.trim();
          if (!kanji || !kana || !KANJI_RE.test(kanji) || kanji === kana) continue;
          if (BAD_VOCAB_RE.test(kanji) || BAD_VOCAB_RE.test(kana)) continue;
          if (kanji.length > 6 || kana.length > 10) continue;
          const key = `${kanji}|${kana}`;
          if (seen.has(key)) continue;
          seen.add(key);
        }
      }
      return Math.max(1, Math.ceil(seen.size / ONI_WORDS_PER_LEVEL));
    });
  maxOniLevelCache = pending;
  pending.catch(() => {
    if (maxOniLevelCache === pending) maxOniLevelCache = null;
  });
  return pending;
}

export async function POST(request: Request) {
  // Rate limit, cek sesi, dan baca body berjalan paralel.
  const [limited, userId, parsed] = await Promise.all([
    enforceApiRateLimit(request, "economy-oni", {
      perMinute: 20,
      perHour: 160,
    }),
    getSessionUserId(),
    readJsonBody(request, MAX_AI_BODY_BYTES),
  ]);
  if (limited) return limited;
  if (!userId) return jsonError(401, "AUTH_REQUIRED");
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as { level?: unknown; difficulty?: unknown };

  const level =
    typeof body?.level === "number" && Number.isInteger(body.level)
      ? body.level
      : NaN;
  if (!Number.isInteger(level) || level < 1) {
    return jsonError(400, "INVALID_ONI_LEVEL");
  }

  // Klien mengirim tingkat kesulitan yang dipakai saat bertarung; kalau tidak
  // ada anggap Sedang. Nilai asing ditolak supaya pengali tidak bisa diakali.
  if (body?.difficulty !== undefined && !isOniDifficulty(body.difficulty)) {
    return jsonError(400, "INVALID_ONI_DIFFICULTY");
  }
  const scale = oniRewardScale(body?.difficulty);
  const scaledTokens = (base: number) => Math.max(1, Math.round(base * scale));
  const scaledScrollXp = Math.max(1, Math.round(ONI_ARC_SCROLL_XP * scale));
  const scaledLuckyChance = Math.min(1, ONI_LUCKY_TOKEN_CHANCE * scale);
  const scaledLuckyTokens = Math.max(1, Math.round(scale));

  const headers = { "Cache-Control": "private, no-store" };

  try {
    const maxLevel = await maxOniLevel();
    if (level > maxLevel) return jsonError(400, "INVALID_ONI_LEVEL");

    // Progres duel disimpan di server: level hanya boleh diklaim berurutan
    // (level yang sudah tercapai untuk ulang, atau tepat satu level berikutnya).
    // Klaim ditolak (fail closed) bila fungsi progres belum diterapkan.
    const service = createEconomyServiceClient();
    const { data: progressData, error: progressError } = await service.rpc(
      "fude_oni_progress_claim",
      { p_user_id: userId, p_level: level }
    );
    if (progressError || !progressData || typeof progressData !== "object") {
      console.error(
        "Gagal memeriksa progres Oni (pastikan migrasi fude_oni_progress sudah diterapkan):",
        progressError?.message
      );
      return jsonError(503, "ONI_PROGRESS_UNAVAILABLE");
    }
    if ((progressData as { allowed?: unknown }).allowed !== true) {
      return jsonError(409, "ONI_LEVEL_LOCKED");
    }

    if (level % ONI_ARC_SIZE === 0) {
      const arc = level / ONI_ARC_SIZE;
      const roll = randomInt(ONI_ARC_TOKEN_MIN, ONI_ARC_TOKEN_MAX + 1);
      // Tingkat kesulitan lebih tinggi memperbesar token dan XP Scroll arc.
      const rewardTokens = scaledTokens(roll);
      // XP Scroll Sedang memakai id klaim sendiri, jadi token dan scroll
      // masing-masing idempoten (mengulang level/arc tidak memberi dobel).
      // Keduanya dijalankan paralel supaya klaim arc tidak menumpuk round-trip.
      const tokenPromise = grantReward(
        userId,
        `oni-arc:${arc}`,
        0,
        rewardTokens
      );
      const scrollPromise = grantGachaXp(
        userId,
        `oni-arc-scroll:${arc}`,
        scaledScrollXp
      ).then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error })
      );
      const tokenResult = await tokenPromise;
      const tokens = tokenResult.granted ? rewardTokens : 0;
      let economy = tokenResult.economy;
      let scrollXp = 0;

      const scrollOutcome = await scrollPromise;
      if (scrollOutcome.ok) {
        economy = scrollOutcome.value.economy;
        if (scrollOutcome.value.granted) scrollXp = scaledScrollXp;
      } else {
        // RPC fude_gacha_xp_grant belum diterapkan: token tetap masuk,
        // scroll tidak diklaim supaya bisa diberikan saat arc berikutnya.
        console.error(
          "Gagal memberi EXP Hadiah arc Oni:",
          scrollOutcome.error
        );
      }

      return Response.json(
        {
          ok: true,
          granted: tokens > 0 || scrollXp > 0,
          arcEnd: true,
          tokens,
          scrollXp,
          economy,
        },
        { headers }
      );
    }

    // Level biasa: peluang sangat kecil dapat token hoki, sekali per level per
    // hari (tanggal WIB). Kesulitan lebih tinggi memperbesar peluang & jumlahnya.
    if (Math.random() < scaledLuckyChance) {
      const day = jakartaDateKey(new Date());
      const luckyResult = await grantReward(
        userId,
        `oni-lucky:${day}:${level}`,
        0,
        scaledLuckyTokens
      );
      const tokens = luckyResult.granted ? scaledLuckyTokens : 0;
      return Response.json(
        {
          ok: true,
          granted: tokens > 0,
          arcEnd: false,
          tokens,
          scrollXp: 0,
          economy: luckyResult.economy,
        },
        { headers }
      );
    }

    return Response.json(
      {
        ok: true,
        granted: false,
        arcEnd: false,
        tokens: 0,
        scrollXp: 0,
      },
      { headers }
    );
  } catch (error) {
    console.error("Gagal memproses hadiah Oni:", error);
    return jsonError(503, "ECONOMY_ONI_FAILED");
  }
}
