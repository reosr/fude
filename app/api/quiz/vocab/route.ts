import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  getEconomyState,
  grantReward,
  recordCompletion,
  type EconomyState,
} from "@/lib/server/economy";
import { VOCAB_PRACTICE_XP } from "@/lib/economy-rules";
import { isN3Locked, resolveViewer } from "@/lib/server/n3-access";

type VocabEntry = {
  kanji?: string;
  kana?: string;
  romaji?: string;
  meaning?: string;
};

type BabEntry = { bab?: number; vocab?: VocabEntry[] };

type FullVocab = {
  key: string;
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
};

const CHUNK_FILES = [
  "bab-chunk-1-to-10.json",
  "bab-chunk-11-to-20.json",
  "bab-chunk-21-to-30.json",
  "bab-chunk-31-to-40.json",
  "bab-chunk-41-to-50.json",
];

async function readJson<T>(file: string): Promise<T> {
  const raw = await readFile(path.join(process.cwd(), "data", file), "utf8");
  return JSON.parse(raw) as T;
}

const KANJI_PATTERN = /[\u3400-\u9fff\uf900-\ufaff]/;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function toFullVocab(entry: VocabEntry): FullVocab | null {
  if (
    typeof entry.kanji !== "string" ||
    typeof entry.kana !== "string" ||
    typeof entry.meaning !== "string"
  ) {
    return null;
  }
  return {
    key: `${entry.kanji}:${entry.kana}`,
    kanji: entry.kanji,
    kana: entry.kana,
    romaji: typeof entry.romaji === "string" ? entry.romaji : "",
    meaning: entry.meaning,
  };
}

async function loadChunkBabs(): Promise<{ babs: BabEntry[]; n3: BabEntry[] }> {
  const babs: BabEntry[] = [];
  for (let i = 0; i < CHUNK_FILES.length; i++) {
    const chunk = await readJson<BabEntry[]>(CHUNK_FILES[i]);
    const offset = i * 10;
    for (const bab of chunk) {
      babs.push({ ...bab, bab: Number(bab.bab) || offset + 1 });
    }
  }
  const n3 = await readJson<BabEntry[]>("n3-bunpou.json");
  return { babs, n3 };
}

async function loadUnlockedVocab(
  progress: number,
  n3Progress: number
): Promise<FullVocab[]> {
  const { babs, n3 } = await loadChunkBabs();
  const unlockedBabs: BabEntry[] = [];

  for (const bab of babs) {
    const babNumber = Number(bab.bab) || 0;
    if (babNumber >= 1 && babNumber <= Math.min(progress, 50)) {
      unlockedBabs.push(bab);
    }
  }

  if (n3Progress >= 1) {
    n3.slice(0, Math.min(n3Progress, n3.length)).forEach((bab, index) => {
      unlockedBabs.push({ ...bab, bab: index + 51 });
    });
  }

  const seen = new Set<string>();
  const vocab: FullVocab[] = [];
  for (const bab of unlockedBabs) {
    for (const entry of bab.vocab ?? []) {
      const full = toFullVocab(entry);
      if (!full || seen.has(full.key)) continue;
      seen.add(full.key);
      vocab.push(full);
    }
  }
  return vocab;
}

async function findVocabByKey(
  key: string
): Promise<{ vocab: FullVocab; isN3: boolean; bab: number } | null> {
  const { babs, n3 } = await loadChunkBabs();
  const banks: Array<{ entries: BabEntry[]; isN3: boolean }> = [
    { entries: babs, isN3: false },
    { entries: n3, isN3: true },
  ];
  for (const bank of banks) {
    for (let index = 0; index < bank.entries.length; index += 1) {
      const bab = bank.entries[index];
      const babNumber = bank.isN3
        ? 51 + index
        : Number(bab.bab) || 0;
      for (const entry of bab.vocab ?? []) {
        const full = toFullVocab(entry);
        if (full && full.key === key) {
          return { vocab: full, isN3: bank.isN3, bab: babNumber };
        }
      }
    }
  }
  return null;
}

function parseProgress(value: unknown): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? Math.min(Math.max(parsed, 0), 87) : 0;
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "quiz-vocab", {
    perMinute: 40,
    perHour: 400,
  });
  if (limited) return limited;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as {
    action?: unknown;
    mode?: unknown;
    progress?: unknown;
    n3Progress?: unknown;
    key?: unknown;
    choice?: unknown;
  };

  const action = body?.action === "check" ? "check" : "start";

  try {
    if (action === "check") {
      if (typeof body?.key !== "string" || typeof body?.choice !== "string") {
        return jsonError(400, "INVALID_ANSWER");
      }

      const found = await findVocabByKey(body.key);
      if (!found) return jsonError(404, "VOCAB_NOT_FOUND");
      const { vocab, isN3, bab } = found;

      // Gating per bab di server:
      // - tamu: hanya kosakata bab 1 Minna (gratis).
      // - user login: bab <= progres resmi server; N3 hanya bila Minna selesai.
      // - admin: lolos semua kunci.
      const viewer = await resolveViewer();
      if (viewer.kind === "unavailable") {
        return jsonError(503, "VOCAB_ACCESS_UNAVAILABLE");
      }
      if (viewer.kind === "guest") {
        if (isN3 || bab < 1 || bab > 1) {
          return jsonError(403, isN3 ? "N3_LOCKED" : "VOCAB_LOCKED");
        }
      } else if (viewer.kind === "user") {
        if (isN3) {
          if (isN3Locked(viewer)) return jsonError(403, "N3_LOCKED");
        } else if (bab < 1 || bab > Math.min(viewer.currentBab, 50)) {
          return jsonError(403, "VOCAB_LOCKED");
        }
      }

      const correct = body.choice.trim() === vocab.meaning.trim();
      let economy: EconomyState | null = null;

      if (correct) {
        const userId =
          viewer.kind === "admin" || viewer.kind === "user"
            ? viewer.userId
            : null;

        if (userId) {
          await recordCompletion(userId, "vocab", vocab.key);
          const granted = await grantReward(
            userId,
            `vocab-practice:${vocab.key}`,
            VOCAB_PRACTICE_XP,
            0
          );
          economy = granted.economy ?? (await getEconomyState(userId));
        }
      }

      return Response.json(
        {
          ok: true,
          correct,
          meaning: vocab.meaning,
          economy,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const clientProgress = parseProgress(body?.progress);
    const clientN3Progress = parseProgress(body?.n3Progress);
    let progress = clientProgress;
    let n3Progress = clientN3Progress;

    // Untuk akun login, progres Minna dibatasi progres resmi server dan
    // progres N3 dinolkan sampai Minna selesai (current_bab >= 51).
    // Tamu hanya mendapat kosakata bab 1. Admin tetap memakai nilai klien.
    const viewer = await resolveViewer();
    if (viewer.kind === "user") {
      progress = Math.min(clientProgress, Math.min(viewer.currentBab, 50));
      if (viewer.currentBab < 51) n3Progress = 0;
    } else if (viewer.kind === "guest") {
      progress = Math.min(clientProgress, 1);
      n3Progress = 0;
    } else if (viewer.kind === "unavailable") {
      progress = Math.min(clientProgress, 1);
      n3Progress = 0;
    }

    const unlocked = await loadUnlockedVocab(progress, n3Progress);

    if (unlocked.length < 4) {
      return Response.json(
        { ok: true, vocab: [], questions: [] },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    // Mode Sulit hanya memakai kata yang benar-benar berkanji; bila pool
    // berkanji kurang dari 4, kembali ke seluruh kosakata yang terbuka.
    const kanjiPool =
      body?.mode === "sulit"
        ? unlocked.filter((entry) => KANJI_PATTERN.test(entry.kanji))
        : unlocked;
    const pool = kanjiPool.length >= 4 ? kanjiPool : unlocked;

    const meanings = pool.map((entry) => entry.meaning);
    const picked = shuffle(pool).slice(0, Math.min(20, pool.length));

    const questions = picked.map((entry) => {
      const wrong = Array.from(
        new Set(shuffle(meanings.filter((m) => m !== entry.meaning)))
      ).slice(0, 3);
      // Bank selalu punya >=4 kata; pastikan tetap ada 4 pilihan.
      while (wrong.length < 3) {
        wrong.push(`${entry.meaning} `);
      }
      const choices = shuffle([entry.meaning, ...wrong]);
      return {
        key: entry.key,
        vocab: {
          kanji: entry.kanji,
          kana: entry.kana,
          romaji: entry.romaji,
        },
        choices,
      };
    });

    return Response.json(
      {
        ok: true,
        vocab: pool.map((entry) => ({
          kanji: entry.kanji,
          kana: entry.kana,
        })),
        questions,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memproses latihan kosakata:", error);
    return jsonError(503, "VOCAB_QUIZ_FAILED");
  }
}
