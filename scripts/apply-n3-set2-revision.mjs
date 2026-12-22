#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = process.cwd();
const draftPath = path.join(root, 'n3-set2-revision-draft.json');
const sourcePath = path.join(root, 'data', 'jlpt.json');
const splitPath = path.join(root, 'data', 'jlpt-sets', 'n3-set-2.json');
const indexPath = path.join(root, 'data', 'jlpt-index.json');
const splitterPath = path.join(root, 'scripts', 'split-jlpt-data.mjs');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function validateSections(sections) {
  const expected = { vocab: 41, grammar: 35, reading: 10, listening: 28 };
  for (const [name, count] of Object.entries(expected)) {
    const items = sections?.[name];
    if (!Array.isArray(items) || items.length !== count) {
      throw new Error(`${name}: expected ${count} questions, got ${items?.length ?? 'missing'}`);
    }
    items.forEach((q, index) => {
      const n = index + 1;
      const verbal = name === 'listening' && n >= 16 && n <= 19;
      const optionCount = verbal ? 3 : 4;
      if (!Array.isArray(q.options) || q.options.length !== optionCount) {
        throw new Error(`${name} Q${n}: expected ${optionCount} options`);
      }
      if (new Set(q.options).size !== optionCount) {
        throw new Error(`${name} Q${n}: duplicate options found`);
      }
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= optionCount) {
        throw new Error(`${name} Q${n}: invalid answer index`);
      }
      if (typeof q.explanation !== 'string' || !q.explanation.trim()) {
        throw new Error(`${name} Q${n}: missing explanation`);
      }
      if (verbal) {
        if (q.responseMode !== 'audio-only-options' || q.listeningPart !== 4) {
          throw new Error(`Listening Q${n}: expected audio-only Part 4 mode`);
        }
        if (!Array.isArray(q.spokenOptions) || q.spokenOptions.length !== 3 || new Set(q.spokenOptions).size !== 3) {
          throw new Error(`Listening Q${n}: spokenOptions must contain 3 distinct entries`);
        }
        if (q.audioUrl) throw new Error(`Listening Q${n}: draft must not retain old audioUrl`);
      }
    });
  }
}

function sameJson(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

if (!fs.existsSync(draftPath)) throw new Error(`Draft not found: ${draftPath}`);
if (!fs.existsSync(sourcePath)) throw new Error(`Canonical source not found: ${sourcePath}`);
if (!fs.existsSync(splitPath)) throw new Error(`Generated set file not found: ${splitPath}`);
if (!fs.existsSync(indexPath)) throw new Error(`JLPT index not found: ${indexPath}`);
if (!fs.existsSync(splitterPath)) throw new Error(`Splitter not found: ${splitterPath}`);

const draft = readJson(draftPath);
validateSections(draft.sections);

const source = readJson(sourcePath);
const n3 = source.find(level => String(level.level).toUpperCase() === 'N3');
const target = n3?.sets?.find(set => set.id === 'n3-set-2');
if (!target) throw new Error('N3 Set 2 was not found in data/jlpt.json');

const currentSplit = readJson(splitPath);
if (!sameJson(currentSplit.sections, target.sections)) {
  throw new Error('Canonical Set 2 and generated split are not identical. Resolve this mismatch before applying the draft. No files changed.');
}

const originalCounts = {
  vocab: target.sections?.vocab?.length,
  grammar: target.sections?.grammar?.length,
  reading: target.sections?.reading?.length,
  listening: target.sections?.listening?.length,
};
const expectedOriginal = { vocab: 41, grammar: 35, reading: 10, listening: 28 };
if (!sameJson(originalCounts, expectedOriginal)) {
  throw new Error(`Local Set 2 counts differ from the audited version. Found: ${JSON.stringify(originalCounts)}. No files changed.`);
}

const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const backupDir = path.join(root, 'audio-production-logs', `n3-set2-revision-${stamp}`);
fs.mkdirSync(backupDir, { recursive: true });
fs.copyFileSync(sourcePath, path.join(backupDir, 'data-jlpt-before.json'));
fs.copyFileSync(splitPath, path.join(backupDir, 'n3-set-2-before.json'));
fs.copyFileSync(indexPath, path.join(backupDir, 'jlpt-index-before.json'));

try {
  target.sections = structuredClone(draft.sections);
  fs.writeFileSync(sourcePath, `${JSON.stringify(source, null, 2)}\n`, 'utf8');

  const split = spawnSync(process.execPath, [splitterPath], { cwd: root, stdio: 'inherit' });
  if (split.error) throw split.error;
  if (split.status !== 0) throw new Error(`split-jlpt-data.mjs exited with status ${split.status}`);

  const generated = readJson(splitPath);
  if (!sameJson(generated.sections, draft.sections)) {
    throw new Error('Generated N3 Set 2 does not match the approved draft.');
  }
  console.log('\nN3 Set 2 revision applied and split data validated.');
  console.log(`Backup: ${path.relative(root, backupDir)}`);
  console.log('No MP3 files were generated or overwritten.');
} catch (error) {
  fs.copyFileSync(path.join(backupDir, 'data-jlpt-before.json'), sourcePath);
  fs.copyFileSync(path.join(backupDir, 'n3-set-2-before.json'), splitPath);
  fs.copyFileSync(path.join(backupDir, 'jlpt-index-before.json'), indexPath);
  throw new Error(`Apply failed; source, Set 2 split and index restored from backup. ${error.message}`);
}