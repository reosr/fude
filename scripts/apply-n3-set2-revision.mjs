#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const draftPath = path.join(root, 'data', 'revision-drafts', 'n3-set2-revision-draft.json');
const sourcePath = path.join(root, 'data', 'jlpt.json');
const splitPath = path.join(root, 'data', 'jlpt-sets', 'n3-set-2.json');
const indexPath = path.join(root, 'data', 'jlpt-index.json');
const quizPath = path.join(root, 'components', 'JLPTQuiz.tsx');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const expected = { vocab: 41, grammar: 35, reading: 10, listening: 28 };

function validate(sections) {
  for (const [name, count] of Object.entries(expected)) {
    const items = sections?.[name];
    if (!Array.isArray(items) || items.length !== count) throw new Error(`${name}: expected ${count}, got ${items?.length ?? 'missing'}`);
    const prompts = new Set();
    items.forEach((q, index) => {
      const number = index + 1;
      const isAudioOnly = name === 'listening' && number >= 16 && number <= 28;
      const optionCount = isAudioOnly ? 3 : 4;
      if (!q.question?.trim() || !q.explanation?.trim()) throw new Error(`${name} Q${number}: missing question/explanation`);
      if (!Array.isArray(q.options) || q.options.length !== optionCount || new Set(q.options).size !== optionCount) throw new Error(`${name} Q${number}: invalid/duplicate options`);
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= optionCount) throw new Error(`${name} Q${number}: answer index out of range`);
      if (prompts.has(q.question)) throw new Error(`${name} Q${number}: repeated prompt`);
      prompts.add(q.question);
      if (name === 'listening' && number <= 15) {
        if (!Array.isArray(q.dialogue) || q.dialogue.length < 2 || !q.listeningPart) throw new Error(`Listening Q${number}: dialogue/part missing`);
      }
      if (isAudioOnly) {
        const expectedPart = number <= 19 ? 4 : 5;
        if (q.listeningPart !== expectedPart || q.responseMode !== 'audio-only-options') throw new Error(`Listening Q${number}: wrong audio-only metadata`);
        if (!q.spokenQuestion || !Array.isArray(q.spokenOptions) || q.spokenOptions.length !== 3 || new Set(q.spokenOptions).size !== 3) throw new Error(`Listening Q${number}: spoken content invalid`);
        if (q.audioUrl) throw new Error(`Listening Q${number}: stale audioUrl must be removed`);
      }
    });
  }
}

function patchQuiz(input) {
  const audioPattern = /const requiresN3ListeningAudio = Boolean\\([\\s\\S]*?\\n\\s*\\);/;
  const textPattern = /const isTextBasedN3VerbalPrompt = Boolean\\([\\s\\S]*?\\n\\s*\\);/;
  if (!audioPattern.test(input) || !textPattern.test(input)) throw new Error('JLPTQuiz.tsx: audio-gating blocks not found; no changes applied.');
  const audioBlock = `const requiresN3ListeningAudio = Boolean(
    currentLevel === "N3" &&
    activeSection === "listening" &&
    currentQ?.listeningPart &&
    (currentQ.listeningPart !== 4 ||
      currentQ.responseMode === "illustration-audio-options" ||
      currentQ.responseMode === "audio-only-options")
  );`;
  const textBlock = `const isTextBasedN3VerbalPrompt = Boolean(
    isTimedExam &&
    currentLevel === "N3" &&
    activeSection === "listening" &&
    currentQ?.listeningPart === 4 &&
    currentQ?.itemType === "verbal" &&
    currentQ?.responseMode !== "illustration-audio-options" &&
    currentQ?.responseMode !== "audio-only-options"
  );`;
  let output = input.replace(audioPattern, audioBlock).replace(textPattern, textBlock);
  if (!output.includes('currentQ?.responseMode === "audio-only-options"')) throw new Error('JLPTQuiz.tsx patch verification failed.');
  if (!output.includes('currentQ?.responseMode !== "audio-only-options"')) throw new Error('JLPTQuiz.tsx text-visibility patch verification failed.');
  if (!output.includes('currentQ?.responseMode === "audio-only-options"') || !output.includes('currentQ?.responseMode === "illustration-audio-options"')) throw new Error('JLPTQuiz.tsx numbered listening option support missing.');
  return output;
}

for (const file of [draftPath, sourcePath, splitPath, indexPath, quizPath]) {
  if (!fs.existsSync(file)) throw new Error(`Required file not found: ${path.relative(root, file)}`);
}
const draft = readJson(draftPath);
validate(draft.sections);
const source = readJson(sourcePath);
const n3 = source.find(x => String(x.level).toUpperCase() === 'N3');
const target = n3?.sets?.find(x => x.id === 'n3-set-2');
if (!target) throw new Error('N3 Set 2 not found in data/jlpt.json');
const currentSplit = readJson(splitPath);
if (!same(target.sections, currentSplit.sections)) throw new Error('Canonical Set 2 and split file differ. Resolve this before applying; no files changed.');
for (const [name, count] of Object.entries(expected)) if (target.sections?.[name]?.length !== count) throw new Error(`Current Set 2 ${name} count mismatch. No files changed.`);
const index = readJson(indexPath);
const indexSet = index.find(x => String(x.level).toUpperCase() === 'N3')?.sets?.find(x => x.id === 'n3-set-2');
if (!indexSet || !same(indexSet.sectionCounts, expected)) throw new Error('N3 Set 2 index counts are unexpected. No files changed.');
const currentQuiz = fs.readFileSync(quizPath, 'utf8');
const nextQuiz = patchQuiz(currentQuiz);

const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const backupDir = path.join(root, 'audio-production-logs', `n3-set2-revision-${stamp}`);
fs.mkdirSync(backupDir, { recursive: true });
fs.copyFileSync(sourcePath, path.join(backupDir, 'data-jlpt-before.json'));
fs.copyFileSync(splitPath, path.join(backupDir, 'n3-set-2-before.json'));
fs.copyFileSync(indexPath, path.join(backupDir, 'jlpt-index-before.json'));
fs.copyFileSync(quizPath, path.join(backupDir, 'JLPTQuiz-before.tsx'));

try {
  target.sections = structuredClone(draft.sections);
  fs.writeFileSync(sourcePath, JSON.stringify(source, null, 2) + '\\n', 'utf8');
  fs.writeFileSync(splitPath, JSON.stringify({ ...target, level: n3.level }, null, 2) + '\\n', 'utf8');
  fs.writeFileSync(quizPath, nextQuiz, 'utf8');

  const generated = readJson(splitPath);
  if (!same(generated.sections, draft.sections)) throw new Error('Set 2 split does not match the approved draft.');
  const finalSource = readJson(sourcePath);
  const finalSet = finalSource.find(x => String(x.level).toUpperCase() === 'N3')?.sets?.find(x => x.id === 'n3-set-2');
  if (!same(finalSet?.sections, generated.sections)) throw new Error('Canonical Set 2 and split parity check failed.');
  console.log('N3 Set 2 has been replaced successfully.');
  console.log('Counts: vocabulary 41, grammar 35, reading 10, listening 28 (114 total).');
  console.log('Backup:', path.relative(root, backupDir));
  console.log('Old Set 2 listening audio URLs removed; new audio still needs generation.');
  console.log('Set 1 and Sets 3–5 were not modified by this script.');
} catch (error) {
  fs.copyFileSync(path.join(backupDir, 'data-jlpt-before.json'), sourcePath);
  fs.copyFileSync(path.join(backupDir, 'n3-set-2-before.json'), splitPath);
  fs.copyFileSync(path.join(backupDir, 'jlpt-index-before.json'), indexPath);
  fs.copyFileSync(path.join(backupDir, 'JLPTQuiz-before.tsx'), quizPath);
  throw new Error(`Apply failed; files restored from backup. ${error.message}`);
}
