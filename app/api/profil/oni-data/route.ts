import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError } from "@/lib/api-security";

type BabVocabJson = { bab: number; vocab?: { kanji?: string; kana?: string }[] };
type BabIndexEntry = { bab: number; title?: string };

async function readJson<T>(file: string): Promise<T> {
  const raw = await readFile(path.join(process.cwd(), "data", file), "utf8");
  return JSON.parse(raw) as T;
}

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "profil-oni-data", {
    perMinute: 1000,
    perHour: 10000,
  });
  if (limited) return limited;

  try {
    const [vocabIndex, babIndex] = await Promise.all([
      readJson<BabVocabJson[]>("vocab-index.json"),
      readJson<BabIndexEntry[]>("bab-index.json"),
    ]);

    return Response.json(
      { ok: true, vocabIndex, babIndex },
      { headers: { "Cache-Control": "private, max-age=300" } }
    );
  } catch (error) {
    console.error("Gagal memuat data Oni:", error);
    return jsonError(503, "ONI_DATA_LOAD_FAILED");
  }
}