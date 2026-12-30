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

function promptKey(item: SswWord): string {
  return `${item.word}\u0000${item.reading}`;
}

function uniqueByPrompt(list: readonly SswWord[]): SswWord[] {
  const seen = new Set<string>();
  const result: SswWord[] = [];
  for (const item of list) {
    const key = promptKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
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
  const candidates = uniqueByPrompt(pool);
  const picked = shuffle(candidates, rand).slice(0, Math.min(size, candidates.length));

  return picked.map((item) => {
    const wrongMeanings: string[] = [];
    const itemKey = promptKey(item);
    for (const candidate of shuffle(distractors, rand)) {
      if (promptKey(candidate) === itemKey) continue;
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

export const FIELD_TEST_WORK_PER_CHAPTER = 3;
export const FIELD_TEST_VOCAB_COUNT = 12;
export const FIELD_TEST_TERM_COUNT = 4;
export const FIELD_TEST_QUESTION_COUNT = 40;

export function buildFieldTestQuiz({
  fieldId,
  fieldVocab,
  material,
  round,
  workPerChapter = FIELD_TEST_WORK_PER_CHAPTER,
  wordCount = FIELD_TEST_VOCAB_COUNT,
  termCount = FIELD_TEST_TERM_COUNT,
}: {
  fieldId: string;
  fieldVocab: SswWord[];
  material: SswMaterial;
  round: number;
  workPerChapter?: number;
  wordCount?: number;
  termCount?: number;
}): SswQuizQuestion[] {
  const work: SswWorkQuestion[] = [];
  for (const chapter of material.chapters) {
    const chapterWork = workQuestionsFromChapter(chapter);
    const chapterRand = mulberry32(hashSeed(`${fieldId}:tes:${round}:work:${chapter.id}`));
    work.push(
      ...shuffle(chapterWork, chapterRand).slice(0, Math.min(workPerChapter, chapterWork.length))
    );
  }

  const pool = uniqueByPrompt([
    ...fieldVocab,
    ...material.chapters.flatMap((chapter) => [
      ...chapter.vocab,
      ...chapter.patterns.map(patternAsWord),
    ]),
  ]);
  const termPool = uniqueByPrompt(
    material.chapters.flatMap((chapter) =>
      (chapter.work?.terms ?? []).map((term) => ({
        word: term.word,
        reading: term.reading,
        romaji: term.romaji,
        meaning: term.meaning,
      }))
    )
  );

  const words = buildWordQuestions({
    seed: `${fieldId}:tes:${round}:words`,
    pool,
    distractors: pool,
    size: wordCount,
  });
  const usedPrompts = new Set(words.map((question) => promptKey(question.item)));
  const remainingTerms = termPool.filter((term) => !usedPrompts.has(promptKey(term)));
  const terms =
    remainingTerms.length > 0
      ? buildWordQuestions({
          seed: `${fieldId}:tes:${round}:terms`,
          pool: remainingTerms,
          distractors: [...pool, ...termPool],
          size: termCount,
        })
      : [];
  const rand = mulberry32(hashSeed(`${fieldId}:tes:${round}:mixed`));
  return shuffle([...work, ...words, ...terms], rand);
}
