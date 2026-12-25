#!/usr/bin/env node
// Build a Qwen TTS manifest for N3 listening items that still need audio.
// Reads data/jlpt.json and writes a manifest compatible with
// scripts/audio/generate_audio_qwen_conversation_qc_v2.py.
//
// Usage:
//   node scripts/audio/build_n3_missing_manifest.mjs
//   node scripts/audio/build_n3_missing_manifest.mjs --sets n3-set-2 --output audio-production-logs/n3-set-2-manifest.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function parseArgs(argv) {
  const args = { sets: null, output: "audio-production-logs/n3-missing-audio-manifest.json", description: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--sets") args.sets = String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--output") args.output = argv[++i];
    else if (a === "--description") args.description = argv[++i];
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/audio/build_n3_missing_manifest.mjs [--sets n3-set-2,n3-set-3] [--output path]");
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

const NUM_KANJI = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "二十一", "二十二", "二十三", "二十四", "二十五", "二十六", "二十七", "二十八", "二十九", "三十"];

function kanjiNumber(n) {
  if (n >= 1 && n < NUM_KANJI.length) return NUM_KANJI[n];
  return String(n);
}

function cleanText(value) {
  return String(value ?? "")
    .replace(/<rt>[\s\S]*?<\/rt>/gi, "")
    .replace(/<\/?ruby>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function partIntro(number, part) {
  if (part >= 4) return `問題${kanjiNumber(number)}です。質問を聞いて、答えを一つ選んでください。`;
  return `問題${kanjiNumber(number)}です。まず、質問を聞いてください。それから話を聞いて、答えを一つ選んでください。`;
}

function speakerRole(label) {
  return /男|male|otoko|pria/i.test(label) ? "adult_male" : "adult_female";
}

function normalizeSpeaker(label) {
  const s = String(label || "").trim();
  if (/男/.test(s)) return "男性";
  if (/女/.test(s)) return "女性";
  return s || "女性";
}

function inferPart(questionNumber) {
  if (questionNumber <= 15) return questionNumber <= 6 ? 1 : questionNumber <= 12 ? 2 : 3;
  if (questionNumber <= 19) return 4;
  return 5;
}

// Parse the legacy explanation format used by N3 sets 3-5, e.g.
//   "男: ... 女の: ... → 最終決定: ..."
//   "状況: ... 男: ... → 自然な返答: ..."
function parseLegacyScript(explanation) {
  const body = String(explanation || "").split("→")[0].trim();
  const lines = [];
  let situation = "";
  // Speaker labels appear after start, whitespace, or sentence punctuation.
  const pattern = /(?:^|(?<=[。？!?\s]))(男|女|女の|男性|女性)\s*[:：]\s*/g;
  const firstMatch = pattern.exec(body);
  pattern.lastIndex = 0;
  let dialogueBody = body;
  if (firstMatch && firstMatch.index > 0) {
    const prefix = body.slice(0, firstMatch.index).trim();
    if (/^状況\s*[:：]/.test(prefix)) situation = prefix.replace(/^状況\s*[:：]\s*/, "").trim();
    dialogueBody = body.slice(firstMatch.index).trim();
  }
  const matches = [...dialogueBody.matchAll(pattern)];
  for (let i = 0; i < matches.length; i++) {
    const label = matches[i][1];
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : dialogueBody.length;
    const text = cleanText(dialogueBody.slice(start, end));
    if (text) lines.push({ speaker: label === "女の" ? "女性" : label, text });
  }
  return { situation, lines };
}

function buildSegments(question, questionNumber, part) {
  const segments = [];
  const responseMode = question.responseMode;
  const spokenOptions = Array.isArray(question.spokenOptions) ? question.spokenOptions.map(cleanText).filter(Boolean) : [];
  const dialogue = Array.isArray(question.dialogue) ? question.dialogue : [];

  if (spokenOptions.length > 0) {
    // Audio-only options (Part 4/5): spoken prompt + numbered spoken options.
    segments.push({
      text: partIntro(questionNumber, part),
      speaker: "narrator",
      voice_role: "narrator",
      voice_role_source: "jlpt-narrator-fixed",
      pause_after_ms: 900,
    });
    const prompt = cleanText(question.spokenQuestion || question.question);
    segments.push({
      text: prompt,
      speaker: "prompt",
      voice_role: question.itemType === "verbal" ? "adult_male" : "adult_male",
      voice_role_source: "jlpt-character-rotation",
      pause_after_ms: 700,
    });
    const labels = ["一番", "二番", "三番", "四番", "五番"];
    spokenOptions.forEach((option, index) => {
      segments.push({
        text: `${labels[index] || `${index + 1}番`}。${option}`,
        speaker: "response",
        voice_role: "adult_female",
        voice_role_source: "jlpt-character-rotation",
        pause_after_ms: 800,
      });
    });
    return segments;
  }

  const questionText = cleanText(question.spokenQuestion || question.question);
  segments.push({
    text: partIntro(questionNumber, part),
    speaker: "narrator",
    voice_role: "narrator",
    voice_role_source: "jlpt-narrator-fixed",
    pause_after_ms: responseMode === "printed-options" || dialogue.length ? 1000 : 900,
  });
  segments.push({
    text: questionText,
    speaker: "narrator",
    voice_role: "narrator",
    voice_role_source: "jlpt-narrator-fixed",
    pause_after_ms: 850,
  });

  let lines = [];
  if (dialogue.length > 0) {
    lines = dialogue
      .map((line) => ({ speaker: normalizeSpeaker(line.speaker), text: cleanText(line.jp || line.text) }))
      .filter((line) => line.text);
  } else {
    const legacy = parseLegacyScript(question.explanation);
    if (legacy.situation) {
      segments.push({
        text: cleanText(legacy.situation),
        speaker: "narrator",
        voice_role: "narrator",
        voice_role_source: "jlpt-narrator-fixed",
        pause_after_ms: 850,
      });
    }
    lines = legacy.lines.map((line) => ({ speaker: normalizeSpeaker(line.speaker), text: line.text }));
  }

  for (const line of lines) {
    segments.push({
      text: line.text,
      speaker: line.speaker,
      voice_role: speakerRole(line.speaker),
      voice_role_source: "jlpt-character-rotation",
      pause_after_ms: 560,
    });
  }

  segments.push({
    text: questionText,
    speaker: "narrator",
    voice_role: "narrator",
    voice_role_source: "jlpt-narrator-fixed",
    pause_after_ms: 1200,
  });
  return segments;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const jlpt = JSON.parse(fs.readFileSync(path.join(root, "data/jlpt.json"), "utf8"));
  const n3 = jlpt.find((level) => String(level.level).toUpperCase() === "N3");
  if (!n3) throw new Error("Level N3 not found in data/jlpt.json");

  const targetSets = args.sets || ["n3-set-2", "n3-set-3", "n3-set-4", "n3-set-5"];
  const items = [];
  const warnings = [];

  for (const setId of targetSets) {
    const set = n3.sets.find((s) => s.id === setId);
    if (!set) throw new Error(`Set not found: ${setId}`);
    const setNum = setId.split("-set-")[1];
    const listening = set.sections?.listening || [];
    listening.forEach((question, index) => {
      const n = index + 1;
      const output = `audio/jlpt/n3/set${setNum}-q${String(n).padStart(2, "0")}.mp3`;
      const part = Number.isInteger(question.listeningPart) ? question.listeningPart : inferPart(n);
      const segments = buildSegments(question, n, part);
      if (segments.length < 2) {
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
    description: args.description || `N3 listening audio generation (${targetSets.join(", ")})`,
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
    const m = /set\d+/.exec(item.output);
    const key = m ? m[0] : "unknown";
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
    console.log(` [${seg.speaker}/${seg.voice_role}] ${seg.text}`);
  }
}

main();
