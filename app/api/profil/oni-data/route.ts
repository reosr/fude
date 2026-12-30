import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError } from "@/lib/api-security";

type BabVocabJson = { bab: number; vocab?: { kanji?: string; kana?: string }[] };
type BabIndexEntry = { bab: number; title?: string };

type OniDataPayload = {
  vocabIndex: BabVocabJson[];
  babIndex: BabIndexEntry[];
};

// Data statis: baca + parse sekali per instance function, lalu pakai ulang.
let oniDataCache: Promise<OniDataPayload> | null = null;

async function readJson<T>(file: string): Promise<T> {
  const raw = await readFile(path.join(process.cwd(), "data", file), "utf8");
  return JSON.parse(raw) as T;
}

function loadOniData(): Promise<OniDataPayload> {
  if (oniDataCache) return oniDataCache;

  const pending = Promise.all([
    readJson<BabVocabJson[]>("vocab-index.json"),
    readJson<BabIndexEntry[]>("bab-index.json"),
  ]).then(([vocabIndex, babIndex]) => ({ vocabIndex, babIndex }));
  oniDataCache = pending;
  pending.catch(() => {
    if (oniDataCache === pending) oniDataCache = null;
  });
  return pending;
}

export async function GET(request: Request) {
  const limitedPromise = enforceApiRateLimit(request, "profil-oni-data", {
    perMinute: 1000,
    perHour: 10000,
  });
  const dataPromise = loadOniData();
  dataPromise.catch(() => undefined);

  const limited = await limitedPromise;
  if (limited) return limited;

  try {
    const data = await dataPromise;
    return Response.json(
      { ok: true, vocabIndex: data.vocabIndex, babIndex: data.babIndex },
      { headers: { "Cache-Control": "private, max-age=300" } }
    );
  } catch (error) {
    console.error("Gagal memuat data Oni:", error);
    return jsonError(503, "ONI_DATA_LOAD_FAILED");
  }
}