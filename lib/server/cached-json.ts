import "server-only";

import { readFile, stat } from "node:fs/promises";
import path from "node:path";

// Cache parsed JSON statis per instance server. Entri dicek mtime+size supaya
// perubahan file data (mis. hasil generator bank) langsung terpakai tanpa
// restart. Kesalahan baca/parse tidak disimpan agar request berikutnya bisa
// mencoba lagi.
type CachedJsonEntry = {
  mtimeMs: number;
  size: number;
  data: Promise<unknown>;
};

const jsonCache = new Map<string, CachedJsonEntry>();

export async function readCachedDataJson<T>(file: string): Promise<T> {
  const fullPath = path.join(process.cwd(), "data", file);
  const info = await stat(fullPath);
  const cached = jsonCache.get(file);
  if (
    cached &&
    cached.mtimeMs === info.mtimeMs &&
    cached.size === info.size
  ) {
    return cached.data as Promise<T>;
  }

  const pending = readFile(fullPath, "utf8").then(
    (raw) => JSON.parse(raw) as T
  );
  jsonCache.set(file, {
    mtimeMs: info.mtimeMs,
    size: info.size,
    data: pending,
  });
  pending.catch(() => {
    if (jsonCache.get(file)?.data === pending) jsonCache.delete(file);
  });
  return pending;
}