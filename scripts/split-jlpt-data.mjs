#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(projectRoot, "data", "jlpt.json");
const outputDirectory = path.join(projectRoot, "data", "jlpt-sets");
const indexPath = path.join(projectRoot, "data", "jlpt-index.json");

const source = JSON.parse(await fs.readFile(sourcePath, "utf8"));
if (!Array.isArray(source)) {
  throw new Error("data/jlpt.json harus berupa array level JLPT.");
}

await fs.mkdir(outputDirectory, { recursive: true });

const index = [];
const expectedFiles = new Set();

for (const levelData of source) {
  if (!levelData || typeof levelData.level !== "string" || !Array.isArray(levelData.sets)) {
    throw new Error("Struktur level JLPT tidak valid.");
  }

  const levelSets = [];
  for (const set of levelData.sets) {
    if (!set || typeof set.id !== "string" || !/^n[1-5]-set-[a-z0-9-]+$/i.test(set.id)) {
      throw new Error(`ID set JLPT tidak valid: ${set?.id ?? "(kosong)"}`);
    }
    if (!set.sections || typeof set.sections !== "object" || Array.isArray(set.sections)) {
      throw new Error(`Bagian soal tidak valid untuk ${set.id}.`);
    }

    const fileName = `${set.id}.json`;
    expectedFiles.add(fileName);
    const sectionCounts = Object.fromEntries(
      Object.entries(set.sections).map(([section, questions]) => {
        if (!Array.isArray(questions)) {
          throw new Error(`Section ${section} pada ${set.id} bukan array.`);
        }
        return [section, questions.length];
      })
    );

    levelSets.push({
      id: set.id,
      title: set.title || set.id,
      sectionCounts,
    });

    await fs.writeFile(
      path.join(outputDirectory, fileName),
      JSON.stringify({ ...set, level: levelData.level }, null, 2) + "\n",
      "utf8"
    );
  }

  index.push({ level: levelData.level, sets: levelSets });
}

const existingFiles = await fs.readdir(outputDirectory);
for (const fileName of existingFiles) {
  if (fileName.endsWith(".json") && !expectedFiles.has(fileName)) {
    await fs.rm(path.join(outputDirectory, fileName), { force: true });
  }
}

await fs.writeFile(indexPath, JSON.stringify(index, null, 2) + "\n", "utf8");

console.log(
  `Indeks JLPT diperbarui: ${index.length} level, ${expectedFiles.size} set.`
);
