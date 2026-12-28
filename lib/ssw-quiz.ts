import type { SswChapter, SswMaterial, SswWord } from "./ssw-materials";

export type SswWordQuestion = {
  kind: "word";
  answer: string;
  options: string[];
  item: SswWord;
};

export type SswWorkQuestion = {
  kind: "work";
  prompt: string;
  answer: string;
  options: string[];
  explanation: string;
};

export type SswQuizQuestion = SswWordQuestion | SswWorkQuestion;

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function patternAsWord(pattern: SswChapter["patterns"][number]): SswWord {
  return {
    word: pattern.pattern,
    reading: pattern.reading,
    romaji: pattern.romaji,
    meaning: pattern.meaning,
  };
}

export function buildWordQuestions({
  seed,
  pool,
  distractors,
  size,
}: {
  seed: string;
  pool: SswWord[];
  distractors: SswWord[];
  size: number;
}): SswWordQuestion[] {
  const rand = mulberry32(hashSeed(seed));
  const picked = shuffle(pool, rand).slice(0, Math.min(size, pool.length));

  return picked.map((item) => {
    const wrongMeanings: string[] = [];
    for (const candidate of shuffle(distractors, rand)) {
      if (candidate.meaning === item.meaning) continue;
      if (wrongMeanings.includes(candidate.meaning)) continue;
      wrongMeanings.push(candidate.meaning);
      if (wrongMeanings.length === 3) break;
    }
    return {
      kind: "word" as const,
      item,
      answer: item.meaning,
      options: shuffle([item.meaning, ...wrongMeanings], rand),
    };
  });
}

export function workQuestionsFromChapter(chapter: SswChapter): SswWorkQuestion[] {
  return (chapter.work?.quiz ?? []).map((item) => ({
    kind: "work" as const,
    prompt: item.q,
    options: item.options,
    answer: item.options[item.answer] ?? "",
    explanation: item.exp,
  }));
}

function fieldDistractorPool(
  fieldVocab: SswWord[],
  material: SswMaterial
): SswWord[] {
  return [
    ...fieldVocab,
    ...material.chapters.flatMap((chapter) => chapter.patterns.map(patternAsWord)),
  ];
}

export function buildChapterQuiz({
  fieldId,
  fieldVocab,
  material,
  chapter,
  round,
  wordCount = 6,
}: {
  fieldId: string;
  fieldVocab: SswWord[];
  material: SswMaterial;
  chapter: SswChapter;
  round: number;
  wordCount?: number;
}): SswQuizQuestion[] {
  const work = workQuestionsFromChapter(chapter);
  const chapterItems: SswWord[] = [
    ...chapter.vocab,
    ...chapter.patterns.map(patternAsWord),
  ];
  const words = buildWordQuestions({
    seed: `${fieldId}:${chapter.id}:${round}:words`,
    pool: chapterItems,
    distractors: fieldDistractorPool(fieldVocab, material),
    size: wordCount,
  });
  const rand = mulberry32(hashSeed(`${fieldId}:${chapter.id}:${round}:mixed`));
  return shuffle([...work, ...words], rand);
}

export function buildFieldTestQuiz({
  fieldId,
  fieldVocab,
  material,
  round,
  workCount = 10,
  wordCount = 10,
}: {
  fieldId: string;
  fieldVocab: SswWord[];
  material: SswMaterial;
  round: number;
  workCount?: number;
  wordCount?: number;
}): SswQuizQuestion[] {
  const allWork = material.chapters.flatMap(workQuestionsFromChapter);
  const workRand = mulberry32(hashSeed(`${fieldId}:tes:${round}:work`));
  const work = shuffle(allWork, workRand).slice(0, Math.min(workCount, allWork.length));

  const pool: SswWord[] = [];
  const seen = new Set<string>();
  for (const item of [
    ...fieldVocab,
    ...material.chapters.flatMap((chapter) => [
      ...chapter.vocab,
      ...chapter.patterns.map(patternAsWord),
    ]),
  ]) {
    const key = `${item.reading}:${item.meaning}`;
    if (seen.has(key)) continue;
    seen.add(key);
    pool.push(item);
  }
  const words = buildWordQuestions({
    seed: `${fieldId}:tes:${round}:words`,
    pool,
    distractors: pool,
    size: wordCount,
  });
  const rand = mulberry32(hashSeed(`${fieldId}:tes:${round}:mixed`));
  return shuffle([...work, ...words], rand);
}
