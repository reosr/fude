#!/usr/bin/env node
// Recompress already-uploaded listening audio in Supabase Storage: shortens
// overly long internal pauses with the same settings as compress_n3_pauses.mjs.
//
// Usage:
//   node scripts/audio/recompress_storage_pauses.mjs --scope jlpt            # dry-run report
//   node scripts/audio/recompress_storage_pauses.mjs --scope jlpt --execute  # download, compress, re-upload changed files
//
// Originals are kept in audio-recompress-cache/_original/. Only files whose
// pause length actually changes are re-uploaded (same storage path, so no
// data/audioUrl edits are needed).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compressFile } from "./compress_n3_pauses.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BUCKET = "fude-assets";

const SCOPES = {
  jlpt: /^audio\/(jlpt|jlpt-rebuild)\//,
  "jlpt-n3": /^audio\/jlpt\/n3\//,
  "jlpt-n4": /^audio\/(jlpt|jlpt-rebuild)\/n4\//,
  "jlpt-n5": /^audio\/(jlpt|jlpt-rebuild)\/n5\//,
  irodori: /^audio\/irodori-vocab\//,
  stories: /^audio\/[^/]+\.(wav|mp3)$/,
};

function parseArgs(argv) {
  const args = {
    scope: "jlpt",
    execute: false,
    limit: 0,
    match: "",
    dir: "audio-recompress-cache",
    minPause: 0.6,
    maxPause: 0.5,
    noise: "-45dB",
    concurrency: 4,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--execute") args.execute = true;
    else if (a === "--scope") args.scope = argv[++i];
    else if (a === "--limit") args.limit = Number(argv[++i]);
    else if (a === "--match") args.match = argv[++i];
    else if (a === "--dir") args.dir = argv[++i];
    else if (a === "--min-pause") args.minPause = Number(argv[++i]);
    else if (a === "--max-pause") args.maxPause = Number(argv[++i]);
    else if (a === "--noise") args.noise = argv[++i];
    else if (a === "--concurrency") args.concurrency = Number(argv[++i]);
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/audio/recompress_storage_pauses.mjs [--scope jlpt|jlpt-n3|jlpt-n4|jlpt-n5] [--match substr] [--limit N] [--min-pause 0.6] [--max-pause 0.5] [--noise -45dB] [--execute]");
      process.exit(0);
    } else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function readEnvLocal() {
  const file = path.join(root, ".env.local");
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line.includes("=") || line.trim().startsWith("#")) continue;
    const i = line.indexOf("=");
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, "");
  }
  return env;
}

// Only canonical data files are scanned: data/jlpt.json, data/irodori-vocab.json,
// and data/stories/*.json. Per-set splits/drafts duplicate the same audioUrls.
function canonicalDataFiles() {
  const files = [];
  for (const rel of ["data/jlpt.json", "data/irodori-vocab.json"]) {
    const p = path.join(root, rel);
    if (fs.existsSync(p)) files.push(p);
  }
  const stories = path.join(root, "data", "stories");
  if (fs.existsSync(stories)) {
    for (const f of fs.readdirSync(stories)) {
      if (f.endsWith(".json")) files.push(path.join(stories, f));
    }
  }
  return files;
}

function collectAudioPaths(scopeRe) {
  const urls = new Set();
  for (const file of canonicalDataFiles()) {
    let json;
    try { json = JSON.parse(fs.readFileSync(file, "utf8")); } catch { continue; }
    (function scan(o) {
      if (!o || typeof o !== "object") return;
      if (typeof o.audioUrl === "string") urls.add(o.audioUrl);
      for (const k of Object.keys(o)) scan(o[k]);
    })(json);
  }
  const rels = [];
  for (const url of urls) {
    // Normalize to storage object key: strip public URL prefix and /audio/ root.
    const m = /^(?:https?:\/\/[^/]+)?(?:\/storage\/v1\/object\/(?:public|sign)\/fude-assets)?\/(.+)$/.exec(url);
    if (!m) continue;
    let rel = decodeURIComponent(m[1]);
    if (rel.startsWith("audio/") || rel.match(/^n5-\d+-\d+\.wav$/)) {
      if (!rel.startsWith("audio/")) rel = "audio/" + rel;
      if (scopeRe.test(rel)) rels.push(rel);
    }
  }
  return [...new Set(rels)].sort();
}

async function download(supabaseUrl, rel, local) {
  if (fs.existsSync(local)) return;
  const url = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${rel.split("/").map(encodeURIComponent).join("/")}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${rel}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(local), { recursive: true });
  fs.writeFileSync(local, buf);
}

async function upload(supabaseUrl, secretKey, rel, local) {
  const body = fs.readFileSync(local);
  const key = rel.split("/").map(encodeURIComponent).join("/");
  const res = await fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}/${key}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      apikey: secretKey,
      "Content-Type": "audio/mpeg",
      "x-upsert": "true",
    },
    body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`upload failed ${rel}: HTTP ${res.status} ${text.slice(0, 200)}`);
  }
  const pub = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${key}`;
  const check = await fetch(pub, { method: "HEAD" });
  if (!check.ok) throw new Error(`public verify failed ${rel}: HTTP ${check.status}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scopeRe = SCOPES[args.scope];
  if (!scopeRe) throw new Error(`Unknown scope: ${args.scope}. Available: ${Object.keys(SCOPES).join(", ")}`);
  const env = readEnvLocal();
  const supabaseUrl = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const secretKey = env.SUPABASE_SECRET_KEY || "";
  if (!supabaseUrl || !secretKey) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY missing in .env.local");

  const cacheRoot = path.isAbsolute(args.dir) ? args.dir : path.join(root, args.dir);
  let rels = collectAudioPaths(scopeRe);
  if (args.match) rels = rels.filter((r) => r.includes(args.match));
  if (args.limit > 0) rels = rels.slice(0, args.limit);

  console.log(`${args.execute ? "EXECUTE" : "DRY RUN"}: ${rels.length} file(s) in scope "${args.scope}" (minPause=${args.minPause}, maxPause=${args.maxPause}, noise=${args.noise})`);

  const stats = { total: 0, changed: 0, failed: 0, removed: 0, uploaded: 0, before: 0, after: 0 };
  const queue = [...rels];

  async function worker() {
    while (queue.length) {
      const rel = queue.shift();
      const local = path.join(cacheRoot, rel);
      stats.total++;
      try {
        await download(supabaseUrl, rel, local);
        const result = compressFile(local, {
          execute: args.execute,
          estimateOnly: !args.execute,
          minPause: args.minPause,
          maxPause: args.maxPause,
          noise: args.noise,
          backupDir: path.join(cacheRoot, "_original"),
          backupRoot: cacheRoot,
        });
        if (result.changed) {
          stats.changed++;
          stats.removed += result.removed;
          stats.before += result.duration;
          stats.after += result.duration - result.removed;
          if (args.execute) {
            await upload(supabaseUrl, secretKey, rel, local);
            stats.uploaded++;
          }
          console.log(`${args.execute ? "uploaded" : "dry-run"} ${rel}: ${result.cuts} pause(s), -${result.removed.toFixed(2)}s (${result.duration.toFixed(2)}s -> ${(result.duration - result.removed).toFixed(2)}s)`);
        }
      } catch (err) {
        stats.failed++;
        console.error(`ERROR ${rel}: ${err.message}`);
      }
      if (stats.total % 25 === 0) {
        console.log(`... progress ${stats.total}/${rels.length} (changed=${stats.changed}, failed=${stats.failed})`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, args.concurrency) }, () => worker()));

  console.log(
    `${args.execute ? "Done" : "Dry-run done"}: total=${stats.total}, changed=${stats.changed}, failed=${stats.failed}, removed=${stats.removed.toFixed(1)}s, duration ${stats.before.toFixed(1)}s -> ${stats.after.toFixed(1)}s${args.execute ? `, uploaded=${stats.uploaded}` : ""}`
  );
  if (stats.failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
