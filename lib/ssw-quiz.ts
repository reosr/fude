import type { SswChapter, SswWord } from "./ssw-materials";

export type SswQuizQuestion = {
  answer: string;
  options: string[];
  item: SswWord;
};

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

export function buildSswQuiz({
  seed,
  pool,
  distractors,
  size,
}: {
  seed: string;
  pool: SswWord[];
  distractors: SswWord[];
  size: number;
}): SswQuizQuestion[] {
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
      item,
      answer: item.meaning,
      options: shuffle([item.meaning, ...wrongMeanings], rand),
    };
  });
}