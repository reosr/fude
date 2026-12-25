#!/usr/bin/env node
// Shorten overly long internal pauses in generated N3 listening MP3s.
//
// Qwen3-TTS sometimes reads a comma (、) as a ~1.5-2s sentence break. This
// post-process detects silent stretches and trims each internal pause to a
// natural length, without touching speech or re-synthesizing.
//
// Usage:
//   node scripts/audio/compress_n3_pauses.mjs --dir audio-staging-n3 --sets n3-set-2
//   node scripts/audio/compress_n3_pauses.mjs --dir audio-staging-n3 --sets n3-set-2 --execute
//
// Default is dry-run. Originals are backed up under <dir>/_original-pauses/.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULTS = {
  minPause: 0.6, // compress pauses longer than this
  maxPause: 0.5, // target max length after compression
  noise: "-45dB",
  ffmpeg: "ffmpeg",
  ffprobe: "ffprobe",
};

// Direktori relatif (di dalam staging root) per level.
function levelRelDir(level) {
  const normalized = String(level || "n3").toLowerCase();
  if (normalized === "n3") return ["audio", "jlpt", "n3"];
  if (normalized === "n4" || normalized === "n5") return ["audio", "jlpt-rebuild", normalized];
  throw new Error(`Level tidak didukung: ${level}`);
}

function run(cmd, cmdArgs) {
  const res = spawnSync(cmd, cmdArgs, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw res.error;
  return res;
}

export function probeDuration(file, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const res = run(o.ffprobe, [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1",
    file,
  ]);
  if (res.status !== 0) throw new Error(`ffprobe failed: ${res.stderr}`);
  return Number(res.stdout.trim());
}

export function detectSilences(file, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const res = run(o.ffmpeg, [
    "-hide_banner", "-nostats",
    "-i", file,
    "-af", `silencedetect=noise=${o.noise}:d=${o.minPause}`,
    "-f", "null", "-",
  ]);
  const text = res.stderr || "";
  const silences = [];
  let pendingStart = null;
  for (const line of text.split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*(-?[\d.]+)/);
    if (startMatch) {
      pendingStart = Math.max(0, Number(startMatch[1]));
      continue;
    }
    const endMatch = line.match(/silence_end:\s*([\d.]+)/);
    if (endMatch && pendingStart !== null) {
      silences.push({ start: pendingStart, end: Number(endMatch[1]) });
      pendingStart = null;
    }
  }
  // Trailing silence has no silence_end line; ignore it (edge padding stays).
  return silences;
}

// Compress internal silences in `file`.
// opts.execute=false => dry run (temp output removed, file untouched).
// opts.backupDir => copy the original file there before overwriting (only if not already backed up).
export function compressFile(file, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const duration = probeDuration(file, o);
  const silences = detectSilences(file, o);
  const edge = 0.12;
  const internal = silences.filter(
    (s) => s.start > edge && s.end < duration - edge && s.end - s.start > o.minPause + 0.05
  );
  if (!internal.length) {
    return { changed: false, cuts: 0, duration, removed: 0 };
  }

  const cuts = internal
    .map((s) => ({
      // keep maxPause of silence, then jump to the end of the silence
      from: s.start + o.maxPause,
      to: s.end,
      removed: s.end - (s.start + o.maxPause),
    }))
    .filter((c) => c.to - c.from > 0.05);

  if (!cuts.length) return { changed: false, cuts: 0, duration, removed: 0 };

  const removed = cuts.reduce((a, c) => a + c.removed, 0);
  if (o.estimateOnly) return { changed: true, cuts: cuts.length, duration, removed };

  // Kept segments: [0, cut1.from], [cut1.to, cut2.from], ..., [last.to, duration]
  const segments = [];
  let cursor = 0;
  for (const c of cuts) {
    if (c.from > cursor + 0.01) segments.push({ start: cursor, end: c.from });
    cursor = c.to;
  }
  if (cursor < duration) segments.push({ start: cursor, end: duration });

  const filterParts = segments.map(
    (seg, i) =>
      `[0:a]atrim=start=${seg.start.toFixed(4)}:end=${seg.end.toFixed(4)},asetpts=PTS-STARTPTS[a${i}]`
  );
  const concatInputs = segments.map((_, i) => `[a${i}]`).join("");
  filterParts.push(`${concatInputs}concat=n=${segments.length}:v=0:a=1[out]`);
  const filter = filterParts.join(";");

  const tmpOut = file + ".paused.tmp.mp3";
  const encode = run(o.ffmpeg, [
    "-hide_banner", "-nostats", "-y",
    "-i", file,
    "-filter_complex", filter,
    "-map", "[out]",
    "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "24000", "-ac", "1",
    tmpOut,
  ]);
  if (encode.status !== 0) {
    try { fs.rmSync(tmpOut, { force: true }); } catch {}
    throw new Error(`ffmpeg encode failed for ${file}: ${encode.stderr}`);
  }

  if (o.execute) {
    if (o.backupDir) {
      const rel = path.relative(o.backupRoot || path.dirname(file), file);
      const backup = path.join(o.backupDir, rel);
      if (!fs.existsSync(backup)) {
        fs.mkdirSync(path.dirname(backup), { recursive: true });
        fs.copyFileSync(file, backup);
      }
    }
    fs.renameSync(tmpOut, file);
  } else {
    fs.rmSync(tmpOut, { force: true });
  }

  return { changed: true, cuts: cuts.length, duration, removed };
}

function parseCliArgs(argv) {
  const args = {
    dir: "audio-staging-n3",
    sets: "n3-set-2,n3-set-3,n3-set-4,n3-set-5",
    level: "n3",
    execute: false,
    minPause: DEFAULTS.minPause,
    maxPause: DEFAULTS.maxPause,
    noise: DEFAULTS.noise,
    ffmpeg: DEFAULTS.ffmpeg,
    ffprobe: DEFAULTS.ffprobe,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--execute") args.execute = true;
    else if (a === "--dir") args.dir = argv[++i];
    else if (a === "--sets") args.sets = argv[++i];
    else if (a === "--level") args.level = argv[++i];
    else if (a === "--min-pause") args.minPause = Number(argv[++i]);
    else if (a === "--max-pause") args.maxPause = Number(argv[++i]);
    else if (a === "--noise") args.noise = argv[++i];
    else if (a === "--ffmpeg") args.ffmpeg = argv[++i];
    else if (a === "--ffprobe") args.ffprobe = argv[++i];
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/audio/compress_n3_pauses.mjs [--dir audio-staging-n3] [--sets n3-set-2,n3-set-3] [--level n3|n4|n5] [--min-pause 0.6] [--max-pause 0.5] [--noise -45dB] [--execute]");
      process.exit(0);
    } else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function runCli() {
  const args = parseCliArgs(process.argv.slice(2));
  const DIR = args.dir;
  const SETS = String(args.sets).split(",").map((s) => s.trim()).filter(Boolean);
  const BACKUP_DIR = path.join(DIR, "_original-pauses");
  const opts = {
    execute: args.execute,
    minPause: args.minPause,
    maxPause: args.maxPause,
    noise: args.noise,
    ffmpeg: args.ffmpeg,
    ffprobe: args.ffprobe,
    backupDir: BACKUP_DIR,
    backupRoot: DIR,
  };

  let total = 0;
  let changed = 0;
  const relDir = levelRelDir(args.level);
  for (const setId of SETS) {
    const prefix = setId.replace(/^n[345]-/, "").replace(/-/g, "") + "-q";
    const dir = path.join(DIR, ...relDir);
    if (!fs.existsSync(dir)) {
      console.error(`Directory not found: ${dir}`);
      process.exitCode = 1;
      continue;
    }
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.startsWith(prefix) && f.endsWith(".mp3"))
      .sort();
    for (const name of files) {
      total++;
      const file = path.join(dir, name);
      try {
        const result = compressFile(file, opts);
        if (result.changed) {
          changed++;
          console.log(
            `${args.execute ? "compressed" : "dry-run"} ${name}: ${result.cuts} pause(s), -${result.removed.toFixed(2)}s (${result.duration.toFixed(2)}s -> ${(result.duration - result.removed).toFixed(2)}s)`
          );
        } else {
          console.log(`ok ${name}: no long pauses`);
        }
      } catch (err) {
        console.error(`ERROR ${name}: ${err.message}`);
        process.exitCode = 1;
      }
    }
  }
  console.log(`${args.execute ? "Done" : "Dry-run done"}: ${changed}/${total} file(s) ${args.execute ? "compressed" : "would change"}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
