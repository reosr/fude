import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

// Cache parsed JSON statis per instance server. Kesalahan baca/parse tidak
// disimpan supaya request berikutnya bisa mencoba lagi.
const jsonCache = new Map<string, Promise<unknown>>();

export function readCachedDataJson<T>(file: string): Promise<T> {
  const cached = jsonCache.get(file);
  if (cached) return cached as Promise<T>;

  const pending = readFile(path.join(process.cwd(), "data", file), "utf8").then(
    (raw) => JSON.parse(raw) as T
  );
  jsonCache.set(file, pending);
  pending.catch(() => {
    if (jsonCache.get(file) === pending) jsonCache.delete(file);
  });
  return pending;
}
