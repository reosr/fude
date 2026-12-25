import "server-only";

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError } from "@/lib/api-security";

type RawPracticeItem = { jp: string; id: string; distractors?: string[] };

let bankCache: { mtimeMs: number; promise: Promise<Record<string, RawPracticeItem[]>> } | null = null;

async function readBank(): Promise<Record<string, RawPracticeItem[]>> {
  const file = path.join(process.cwd(), "data", "sentence-practice.json");
  const info = await stat(file);
  // Muat ulang bila berkas bank berubah, supaya hasil edit data langsung terpakai.
  if (!bankCache || bankCache.mtimeMs !== info.mtimeMs) {
    bankCache = {
      mtimeMs: info.mtimeMs,
      promise: readFile(file, "utf8").then(
        (raw) => JSON.parse(raw) as Record<string, RawPracticeItem[]>,
      ),
    };
  }
  return bankCache.promise;
}

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "belajar-sentence-practice", {
    perMinute: 1000,
    perHour: 10000,
  });
  if (limited) return limited;

  const url = new URL(request.url);
  const rawBab = url.searchParams.get("bab");
  if (!rawBab || !/^\d+$/.test(rawBab)) {
    return jsonError(400, "BAB_INVALID");
  }
  const bab = Number(rawBab);
  // Bank kalimat latihan berisi bab 1–50; bab N3 (51–91) memakai bank kosong
  // dan latihannya dibangun dari contoh materi di sisi klien.
  if (!Number.isSafeInteger(bab) || bab < 1 || bab > 91) {
    return jsonError(400, "BAB_INVALID");
  }

  try {
    const bank = await readBank();
    const prefix = `${bab}:`;
    const items: Record<string, RawPracticeItem[]> = {};
    for (const [key, value] of Object.entries(bank)) {
      if (key.startsWith(prefix)) items[key] = value;
    }

    return Response.json(
      { ok: true, bab, items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Gagal memuat sentence-practice:", error);
    return jsonError(503, "SENTENCE_PRACTICE_LOAD_FAILED");
  }
}