#!/usr/bin/env node
// Upload generated N3 listening MP3s to Supabase Storage (bucket fude-assets)
// and optionally wire audioUrl back into data/jlpt.json.
//
// Usage:
//   node scripts/audio/upload_n3_audio.mjs --execute --sets n3-set-2 --apply-data
//   node scripts/audio/upload_n3_audio.mjs --execute --apply-data

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BUCKET = "fude-assets";

function parseArgs(argv) {
  const args = {
    execute: false,
    applyData: false,
    allowPartial: false,
    dir: "audio-staging-n3",
    sets: ["n3-set-2", "n3-set-3", "n3-set-4", "n3-set-5"],
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--execute") args.execute = true;
    else if (a === "--apply-data") args.applyData = true;
    else if (a === "--allow-partial") args.allowPartial = true;
    else if (a === "--dir") args.dir = argv[++i];
    else if (a === "--sets") args.sets = String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/audio/upload_n3_audio.mjs [--execute] [--apply-data] [--allow-partial] [--dir audio-staging-n3] [--sets n3-set-2,n3-set-3]");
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

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const env = readEnvLocal();
  const supabaseUrl = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
  const secretKey = env.SUPABASE_SECRET_KEY || "";
  if (!supabaseUrl || !secretKey) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY missing in .env.local");

  const stagingRoot = path.isAbsolute(args.dir) ? args.dir : path.join(root, args.dir);
  const filesToUpload = [];
  for (const setId of args.sets) {
    const m = /^n3-set-(\d+)$/.exec(setId);
    if (!m) throw new Error(`Unsupported set id: ${setId}`);
    const setNum = m[1];
    const found = [];
    for (let n = 1; n <= 28; n++) {
      const rel = `audio/jlpt/n3/set${setNum}-q${String(n).padStart(2, "0")}.mp3`;
      const local = path.join(stagingRoot, rel);
      if (fs.existsSync(local)) found.push({ setId, n, rel, local });
    }
    if (found.length !== 28 && !args.allowPartial) {
      throw new Error(`${setId}: only ${found.length}/28 files in ${path.relative(root, stagingRoot)} (use --allow-partial to upload what exists)`);
    }
    filesToUpload.push(...found);
  }
  if (filesToUpload.length === 0) throw new Error("No MP3 files found to upload.");

  console.log(`${args.execute ? "UPLOAD" : "DRY RUN"}: ${filesToUpload.length} files -> ${BUCKET}/audio/jlpt/n3/`);
  if (!args.execute) {
    console.log("First:", filesToUpload[0].rel);
    console.log("Last :", filesToUpload[filesToUpload.length - 1].rel);
    console.log("Add --execute to upload. Add --apply-data to write audioUrl into data/jlpt.json.");
    return;
  }

  let uploaded = 0;
  for (const item of filesToUpload) {
    const body = fs.readFileSync(item.local);
    const key = encodeURI(item.rel);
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
      throw new Error(`Upload failed for ${item.rel}: HTTP ${res.status} ${text.slice(0, 200)}`);
    }
    uploaded++;
    if (uploaded % 10 === 0 || uploaded === filesToUpload.length) {
      console.log(`Uploaded ${uploaded}/${filesToUpload.length}`);
    }
  }

  // Verify public URLs respond.
  let verified = 0;
  for (const item of filesToUpload) {
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${encodeURI(item.rel)}`;
    const res = await fetch(publicUrl, { method: "HEAD" });
    if (!res.ok) throw new Error(`Public verify failed for ${item.rel}: HTTP ${res.status}`);
    verified++;
  }
  console.log(`Verified public URLs: ${verified}/${filesToUpload.length}`);

  if (args.applyData) {
    const jlptPath = path.join(root, "data/jlpt.json");
    const jlpt = JSON.parse(fs.readFileSync(jlptPath, "utf8"));
    const n3 = jlpt.find((l) => String(l.level).toUpperCase() === "N3");
    let changed = 0;
    for (const setId of args.sets) {
      const set = n3.sets.find((s) => s.id === setId);
      if (!set) throw new Error(`Set not found in data/jlpt.json: ${setId}`);
      const setNum = setId.split("-set-")[1];
      set.sections.listening.forEach((q, index) => {
        const url = `/audio/jlpt/n3/set${setNum}-q${String(index + 1).padStart(2, "0")}.mp3`;
        if (q.audioUrl !== url) {
          q.audioUrl = url;
          changed++;
        }
      });
    }
    fs.writeFileSync(jlptPath, JSON.stringify(jlpt, null, 2) + "\n", "utf8");
    console.log(`Updated audioUrl on ${changed} listening items in data/jlpt.json`);
    execSync("node scripts/split-jlpt-data.mjs", { cwd: root, stdio: "inherit" });
  }
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
