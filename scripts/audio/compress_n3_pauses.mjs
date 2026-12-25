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

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const DIR = argValue("--dir", "audio-staging-n3");
const SETS = argValue("--sets", "n3-set-2,n3-set-3,n3-set-4,n3-set-5")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const EXECUTE = args.includes("--execute");
const MIN_PAUSE = Number(argValue("--min-pause", "0.6")); // compress pauses longer than this
const MAX_PAUSE = Number(argValue("--max-pause", "0.5")); // target max length after compression
const NOISE = argValue("--noise", "-45dB");
const BACKUP_DIR = path.join(DIR, "_original-pauses");
const FFMPEG = argValue("--ffmpeg", "ffmpeg");
const FFPROBE = argValue("--ffprobe", "ffprobe");

function run(cmd, cmdArgs) {
  const res = spawnSync(cmd, cmdArgs, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (res.error) throw res.error;
  return res;
}

function probeDuration(file) {
  const res = run(FFPROBE, [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1",
    file,
  ]);
  if (res.status !== 0) throw new Error(`ffprobe failed: ${res.stderr}`);
  return Number(res.stdout.trim());
}

function detectSilences(file) {
  const res = run(FFMPEG, [
    "-hide_banner", "-nostats",
    "-i", file,
    "-af", `silencedetect=noise=${NOISE}:d=${MIN_PAUSE}`,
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

function compressFile(file) {
  const duration = probeDuration(file);
  const silences = detectSilences(file);
  const edge = 0.12;
  const internal = silences.filter(
    (s) => s.start > edge && s.end < duration - edge && s.end - s.start > MIN_PAUSE + 0.05
  );
  if (!internal.length) {
    return { changed: false, cuts: 0, duration };
  }

  const cuts = internal.map((s) => ({
    // keep half of MAX_PAUSE before the cut, then resume with the existing speech tail
    from: s.start + MAX_PAUSE,
    to: s.end,
    removed: s.end - (s.start + MAX_PAUSE),
  })).filter((c) => c.to - c.from > 0.05);

  if (!cuts.length) return { changed: false, cuts: 0, duration };

  // Build kept segments: [0, cut1.from], [cut1.to, cut2.from], ..., [last.to, duration]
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
  const encode = run(FFMPEG, [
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

  if (EXECUTE) {
    const rel = path.relative(DIR, file);
    const backup = path.join(BACKUP_DIR, rel);
    if (!fs.existsSync(backup)) {
      fs.mkdirSync(path.dirname(backup), { recursive: true });
      fs.copyFileSync(file, backup);
    }
    fs.renameSync(tmpOut, file);
  } else {
    fs.rmSync(tmpOut, { force: true });
  }

  const removed = cuts.reduce((a, c) => a + c.removed, 0);
  return { changed: true, cuts: cuts.length, duration, removed };
}

let total = 0;
let changed = 0;
for (const setId of SETS) {
  const prefix = setId.replace(/^n3-/, "").replace(/-/g, "") + "-q";
  const dir = path.join(DIR, "audio", "jlpt", "n3");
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
      const result = compressFile(file);
      if (result.changed) {
        changed++;
        console.log(
          `${EXECUTE ? "compressed" : "dry-run"} ${name}: ${result.cuts} pause(s), -${result.removed.toFixed(2)}s (${result.duration.toFixed(2)}s -> ${(result.duration - result.removed).toFixed(2)}s)`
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
console.log(`${EXECUTE ? "Done" : "Dry-run done"}: ${changed}/${total} file(s) ${EXECUTE ? "compressed" : "would change"}.`);
