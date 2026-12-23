import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { isAllowedBrowserRequest, jsonError } from "@/lib/api-security";

type BabIndexEntry = { bab: number; title?: string; level?: string };

let cache: BabIndexEntry[] | null = null;

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  try {
    if (!cache) {
      const raw = await readFile(path.join(process.cwd(), "data", "bab-index.json"), "utf8");
      cache = JSON.parse(raw) as BabIndexEntry[];
    }
    return Response.json(
      { ok: true, items: cache },
      { headers: { "Cache-Control": "private, max-age=300" } }
    );
  } catch (error) {
    console.error("Gagal memuat bab-index:", error);
    return jsonError(503, "BAB_INDEX_LOAD_FAILED");
  }
}