import fs from "node:fs";
import path from "node:path";
import Module from "node:module";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT = process.cwd();
const sourceDir = path.join(ROOT, "data", "story-sources");
const allStoriesPath = path.join(ROOT, "data", "all-stories.json");
const indexPath = path.join(ROOT, "data", "story-index.json");
const detailDir = path.join(ROOT, "data", "story-details");
const loaderPath = path.join(ROOT, "data", "story-loaders.ts");

function loadTs(relativePath, customRequire) {
  const filename = path.join(ROOT, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });
  const errors = (compiled.diagnostics ?? []).filter(
    (item) => item.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length) {
    throw new Error(errors.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"));
  }
  const loaded = new Module(filename);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (specifier) => {
    const result = customRequire?.(specifier);
    if (result?.found) return result.value;
    return originalRequire(specifier);
  };
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const readingIndex = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data", "japanese-reading-index.json"), "utf8"),
);
const japaneseText = loadTs("lib/japanese-text.ts", (specifier) =>
  specifier === "@/data/japanese-reading-index.json"
    ? { found: true, value: readingIndex }
    : { found: false },
);
const { romanizeJapaneseSource } = loadTs("lib/japanese-romaji.ts");

function createSource(surface) {
  const segments = japaneseText.segmentTextByReadingIndex(surface);
  const rubySpans = [];
  let cursor = 0;
  for (const segment of segments) {
    const start = cursor;
    cursor += segment.text.length;
    if (segment.reading) {
      rubySpans.push({ start, end: cursor, reading: segment.reading });
    }
  }
  return { surface, rubySpans };
}

function stripTags(value) {
  return String(value ?? "")
    .replace(/<ruby>([\s\S]*?)<rt>[\s\S]*?<\/rt><\/ruby>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Daftar pola per level+bab dari materi app.
const grammarByBab = {};
const vocabBabs = {};
for (const file of fs.readdirSync(path.join(ROOT, "data")).filter((name) => name.startsWith("bab-chunk-"))) {
  const babs = JSON.parse(fs.readFileSync(path.join(ROOT, "data", file), "utf8"));
  for (const bab of babs) {
    const level = bab.level || "N5";
    const key = level + ":" + bab.bab;
    grammarByBab[key] = (bab.grammar || []).map((item) => stripTags(item.pattern));
  }
}
const n3 = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "n3-bunpou.json"), "utf8"));
for (const bab of n3) {
  const key = "N3:" + bab.bab;
  const grammar = (bab.grammar || []).map((item) => stripTags(item.pattern));
  grammarByBab[key] = grammar;
  if (grammar.length === 0) vocabBabs[key] = true;
}

const SOURCE_FILES = ["n5.json", "n4.json", "n3-grammar.json", "n3-vocab.json"];
const sourceFiles = fs.existsSync(sourceDir)
  ? [
      ...SOURCE_FILES.filter((name) => fs.existsSync(path.join(sourceDir, name))),
      ...fs.readdirSync(sourceDir)
        .filter((name) => name.endsWith(".json") && !SOURCE_FILES.includes(name))
        .sort(),
    ]
  : [];

const sourceStories = [];
for (const file of sourceFiles) {
  const items = JSON.parse(fs.readFileSync(path.join(sourceDir, file), "utf8"));
  if (!Array.isArray(items)) throw new Error("Sumber cerita tidak valid: " + file);
  sourceStories.push(...items);
}

function resolvePatterns(source) {
  const level = source.level || "N5";
  const babs = Array.isArray(source.babs) ? source.babs : [];
  const selection = source.patternSelection || {};
  const patterns = [];
  const seen = new Set();
  const missing = [];

  for (const bab of babs) {
    const entries = grammarByBab[level + ":" + bab] || [];
    const ranges = selection[String(bab)] || [[1, entries.length]];
    for (const [from, to] of ranges) {
      for (let index = from; index <= to; index += 1) {
        const label = entries[index - 1];
        if (label === undefined) {
          missing.push(level + " bab " + bab + " #" + index);
          continue;
        }
        const key = level + ":" + bab + ":" + index;
        if (seen.has(key)) continue;
        seen.add(key);
        patterns.push(label);
      }
    }
  }

  if (missing.length > 0) {
    throw new Error("Pola tidak ditemukan untuk " + (source.id || "?") + ": " + missing.join(", "));
  }
  return patterns;
}

function buildStory(source) {
  if (!source.id || !/^[a-z0-9-]+$/i.test(source.id) || !source.title || !Array.isArray(source.sentences) || source.sentences.length === 0) {
    throw new Error("Struktur cerita tidak valid: " + (source.id || "tanpa ID"));
  }
  const sentences = source.sentences.map((sentence, index) => {
    const plain = sentence.jp;
    const jp = japaneseText.addRubyFromReadingIndex(plain);
    let romaji = "";
    try {
      romaji = romanizeJapaneseSource(createSource(plain)) || "";
    } catch (error) {
      throw new Error(
        "Gagal membuat romaji untuk " + source.id + " kalimat " + (index + 1) + ": " + error.message + " || " + plain,
      );
    }
    if (!romaji) {
      throw new Error(
        "Romaji kosong untuk " + source.id + " kalimat " + (index + 1) + ": " + plain,
      );
    }
    return { speaker: sentence.speaker || "Narator", jp, romaji, id: sentence.id };
  });

  const story = {
    id: source.id,
    level: source.level || "N5",
    title: source.title,
    speakers: source.speakers || { Narator: "default" },
    isNatural: Boolean(source.isNatural),
  };
  if (source.series) story.series = source.series;
  if (Array.isArray(source.babs)) story.babs = source.babs;
  const patterns = resolvePatterns(source);
  if (patterns.length > 0) story.patterns = patterns;
  story.sentences = sentences;
  return story;
}

const newStories = sourceStories.map(buildStory);
const newIds = new Set(newStories.map((story) => story.id));
const previous = JSON.parse(fs.readFileSync(allStoriesPath, "utf8"));
const legacyStories = previous.filter((story) => !newIds.has(story.id));
const stories = [...newStories, ...legacyStories];

const ids = new Set();
for (const story of stories) {
  if (!story.id || !/^[a-z0-9-]+$/i.test(story.id) || !story.title || !Array.isArray(story.sentences) || story.sentences.length === 0 || ids.has(story.id)) {
    throw new Error("Struktur cerita tidak valid: " + (story.id || "tanpa ID"));
  }
  ids.add(story.id);
}

const index = stories.map((story) => {
  const entry = {
    id: story.id,
    level: story.level,
    title: story.title,
    speakers: story.speakers,
    isNatural: story.isNatural,
    previewJP: story.sentences[0].jp,
    sentenceCount: story.sentences.length,
    previewId: story.sentences[0].id,
  };
  if (story.babs) entry.babs = story.babs;
  if (story.patterns) entry.patternCount = story.patterns.length;
  if (story.series) entry.series = story.series;
  return entry;
});

fs.mkdirSync(detailDir, { recursive: true });
for (const story of stories) {
  fs.writeFileSync(path.join(detailDir, story.id + ".json"), JSON.stringify(story), "utf8");
}

const loaderEntries = stories.map((story) =>
  "  " + JSON.stringify(story.id) + ": () => import(\"./story-details/" + story.id + ".json\"),"
).join("\n");

const loaderSource = `// File ini dibuat otomatis. Jangan diedit manual.

import type { StoryDetail } from "./story-types";

type StoryModule = { default: StoryDetail };

const storyLoaders: Record<string, () => Promise<StoryModule>> = {
${loaderEntries}
};

export async function loadStory(id: string): Promise<StoryDetail> {
  const loader = storyLoaders[id];

  if (!loader) {
    throw new Error(\`Cerita tidak ditemukan: \${id}\`);
  }

  const storyModule = await loader();
  return storyModule.default;
}
`;

fs.writeFileSync(allStoriesPath, JSON.stringify(stories), "utf8");
fs.writeFileSync(indexPath, JSON.stringify(index), "utf8");
fs.writeFileSync(loaderPath, loaderSource, "utf8");

console.log("=== GENERATOR CERITA BERHASIL ===");
console.log("Jumlah cerita:", stories.length, "(baru:", newStories.length + ", lama:", legacyStories.length + ")");
console.log("Total pola tercakup:", newStories.reduce((sum, story) => sum + (story.patterns ? story.patterns.length : 0), 0));
