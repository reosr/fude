// Sinkronkan daftar kosakata Minna dari data/kosakata.json ke bab-chunk dan vocab-index.
// Jalankan: node scripts/sync-vocab-data.mjs
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const kosakata = JSON.parse(fs.readFileSync(path.join(root, "data/kosakata.json"), "utf8"));

const vocabByBab = new Map();
for (const group of kosakata) {
  const bab = Number(group.bab);
  const vocab = (group.vocab ?? []).map((item) => ({
    kanji: item.kanji,
    kana: item.kana,
    romaji: item.romaji,
    meaning: item.meaning,
  }));
  vocabByBab.set(bab, vocab);
}

const chunkFiles = [
  "bab-chunk-1-to-10.json",
  "bab-chunk-11-to-20.json",
  "bab-chunk-21-to-30.json",
  "bab-chunk-31-to-40.json",
  "bab-chunk-41-to-50.json",
];

let changedChunks = 0;
for (const file of chunkFiles) {
  const fullPath = path.join(root, "data", file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const chunks = JSON.parse(raw);
  let changed = false;
  for (const chapter of chunks) {
    const vocab = vocabByBab.get(Number(chapter.bab));
    if (!vocab) continue;
    const current = JSON.stringify(chapter.vocab ?? []);
    const next = JSON.stringify(vocab);
    if (current !== next) {
      chapter.vocab = vocab;
      changed = true;
    }
  }
  if (changed) {
    const out = JSON.stringify(chunks, null, 2).replace(/\n/g, eol) + eol;
    fs.writeFileSync(fullPath, out, "utf8");
    changedChunks += 1;
    console.log("diperbarui:", file);
  }
}

const index = kosakata.map((group) => ({
  bab: Number(group.bab),
  vocab: (group.vocab ?? []).map((item) => ({ kanji: item.kanji, kana: item.kana })),
}));
const indexPath = path.join(root, "data/vocab-index.json");
const currentIndex = fs.readFileSync(indexPath, "utf8");
const nextIndex = JSON.stringify(index);
if (currentIndex !== nextIndex) {
  fs.writeFileSync(indexPath, nextIndex, "utf8");
  console.log("diperbarui: data/vocab-index.json");
}

console.log("selesai, chunk berubah:", changedChunks);
