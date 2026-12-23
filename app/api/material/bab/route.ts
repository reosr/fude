import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError } from "@/lib/api-security";

type LearningBab = { bab?: number };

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

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "material-bab", {
    perMinute: 1000,
    perHour: 10000,
  });
  if (limited) return limited;

  const url = new URL(request.url);
  const bab = Number(url.searchParams.get("bab"));
  if (!Number.isInteger(bab) || bab < 1 || bab > 91) {
    return jsonError(400, "INVALID_BAB");
  }

  try {
    let result: LearningBab | undefined;

    if (bab >= 51) {
      const chapters = await readJson<LearningBab[]>("n3-bunpou.json");
      const index = bab - 51;
      const chapter = chapters[index];
      if (chapter) {
        result = { ...chapter, bab, chapterNumber: index + 1 } as LearningBab;
      }
    } else {
      const chunkIndex = Math.floor((bab - 1) / 10);
      const chunk = await readJson<LearningBab[]>(CHUNK_FILES[chunkIndex]);
      result = chunk.find((item) => Number(item.bab) === bab);
    }

    if (!result) return jsonError(404, "BAB_NOT_FOUND");

    return Response.json(
      { ok: true, bab: result },
      { headers: { "Cache-Control": "private, max-age=300" } }
    );
  } catch (error) {
    console.error("Gagal memuat materi bab:", error);
    return jsonError(503, "MATERIAL_LOAD_FAILED");
  }
}
