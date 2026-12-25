#!/usr/bin/env node
// Build a Qwen TTS manifest for N4/N5 listening items that use `audioScript`.
// Reads data/jlpt.json and writes a manifest compatible with
// scripts/audio/generate_audio_qwen_conversation_qc_v2.py.
//
// Usage:
//   node scripts/audio/build_n4n5_listening_manifest.mjs
//   node scripts/audio/build_n4n5_listening_manifest.mjs --sets n4-set-3 --output audio-production-logs/n4n5-listening-manifest.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEFAULT_SETS = ["n4-set-3", "n4-set-4", "n4-set-5", "n5-set-4", "n5-set-5"];

function parseArgs(argv) {
  const args = {
    sets: null,
    output: "audio-production-logs/n4n5-listening-manifest.json",
    description: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--sets") args.sets = String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--output") args.output = argv[++i];
    else if (a === "--description") args.description = argv[++i];
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/audio/build_n4n5_listening_manifest.mjs [--sets n4-set-3,n5-set-4] [--output path]");
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/<rt>[\s\S]*?<\/rt>/gi, "")
    .replace(/<\/?ruby>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function mapSegment(segment) {
  const speaker = String(segment.speaker || "").toLowerCase();
  if (speaker === "narrator") {
    return { speaker: "narrator", voice_role: "narrator", voice_role_source: "jlpt-narrator-fixed" };
  }
  if (speaker === "male") {
    return { speaker: "男性", voice_role: "adult_male", voice_role_source: "jlpt-character-rotation" };
  }
  if (speaker === "female") {
    return { speaker: "女性", voice_role: "adult_female", voice_role_source: "jlpt-character-rotation" };
  }
  throw new Error(`Unknown audioScript speaker: ${segment.speaker}`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const jlpt = JSON.parse(fs.readFileSync(path.join(root, "data/jlpt.json"), "utf8"));
  const targetSets = args.sets || DEFAULT_SETS;
  const items = [];
  const warnings = [];

  for (const setId of targetSets) {
    const m = /^(n[345])-set-([a-z0-9-]+)$/i.exec(setId);
    if (!m) throw new Error(`Unsupported set id: ${setId}`);
    const level = m[1].toLowerCase();
    const setNum = m[2];
    const levelData = jlpt.find((l) => String(l.level).toUpperCase() === m[1].toUpperCase());
    if (!levelData) throw new Error(`Level not found: ${m[1]}`);
    const set = levelData.sets.find((s) => s.id === setId);
    if (!set) throw new Error(`Set not found: ${setId}`);
    const listening = set.sections?.listening || [];

    listening.forEach((question, index) => {
      const n = index + 1;
      const output = `audio/jlpt-rebuild/${level}/set${setNum}-q${String(n).padStart(2, "0")}.mp3`;
      const script = Array.isArray(question.audioScript) ? question.audioScript : [];
      if (!script.length) {
        warnings.push(`${setId} Q${n}: audioScript missing`);
        return;
      }
      const segments = [];
      for (const segment of script) {
        const text = cleanText(segment.jp);
        if (!text) continue;
        if (/[\[\]<>]/.test(text)) warnings.push(`${setId} Q${n}: markup left in segment text: ${text}`);
        const mapped = mapSegment(segment);
        segments.push({
          text,
          speaker: mapped.speaker,
          voice_role: mapped.voice_role,
          voice_role_source: mapped.voice_role_source,
          pause_after_ms: Number.isInteger(segment.pauseAfterMs) ? segment.pauseAfterMs : 600,
        });
      }
      if (!segments.length) {
        warnings.push(`${setId} Q${n}: no speech segments found`);
        return;
      }
      items.push({
        id: `jlpt-listening:${output}`,
        category: "jlpt-listening",
        source: `data/jlpt-sets/${setId}.json`,
        output,
        text: null,
        segments,
      });
    });
  }

  const manifest = {
    schema_version: 1,
    project: "Fude",
    description: args.description || `N4/N5 listening audio generation (${targetSets.join(", ")})`,
    audio_root: "public",
    default_voice_role: "adult_female",
    items_count: items.length,
    category_counts: { "jlpt-listening": items.length },
    warnings_count: warnings.length,
    warnings,
    items,
  };

  const outputPath = path.isAbsolute(args.output) ? args.output : path.join(root, args.output);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const perSet = {};
  for (const item of items) {
    const parts = item.output.split("/");
    const key = `${parts[2]}/${parts[3].replace(/-q\d+\.mp3$/, "")}`;
    perSet[key] = (perSet[key] || 0) + 1;
  }
  console.log(`Manifest written: ${path.relative(root, outputPath)}`);
  console.log(`Items: ${items.length}`, JSON.stringify(perSet));
  if (warnings.length) {
    console.log("Warnings:");
    for (const w of warnings) console.log(" -", w);
  }
  console.log("Preview first item segments:");
  for (const seg of items[0]?.segments || []) {
    console.log(` [${seg.speaker}/${seg.voice_role}] ${seg.text} (${seg.pause_after_ms}ms)`);
  }
}

main();
