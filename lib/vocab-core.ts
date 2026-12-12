import { getVocabIdentityKey, normalizeVocabIdentityPart } from "./vocab-identity";

export type VocabSource =
  | { type: "minna"; bab: number }
  | { type: "n3"; bab: number }
  | {
      type: "irodori";
      courseId: string;
      courseLabel: string;
      lessonId: string;
      lessonNumber: number;
      lessonTitle: string;
    }
  | {
      type: "practical";
      categoryId: string;
      categoryLabel: string;
    };

export type VocabItem = {
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  imageQuery?: string;
  imageUrl?: string;
  /** Generated Qwen audio URL for Irodori vocabulary. */
  audioUrl?: string;
  /** Disambiguated Qwen audio URL for Minna vocabulary with homophones. */
  minnaAudioUrl?: string;
  bab?: number;
  sources?: VocabSource[];
  /** Verb type calculated on the server to avoid shipping the full verb dictionary. */
  verbType?: string;
};

type MinnaVocabGroup = {
  bab: number;
  vocab: Omit<VocabItem, "bab" | "sources">[];
};

type N3VocabGroup = {
  bab: number;
  vocab: Omit<VocabItem, "bab" | "sources">[];
};

type IrodoriVocabLesson = {
  lessonId: string;
  courseId: string;
  courseLabel: string;
  lessonNumber: number;
  lessonTitle: string;
  vocab: Omit<VocabItem, "bab" | "sources">[];
};

type PracticalVocabCategory = {
  id: string;
  label: string;
  href: string;
  relatedStories: { id: string; title: string }[];
  vocab: {
    word: string;
    reading: string;
    romaji: string;
    meaning: string;
  }[];
};

const norm = normalizeVocabIdentityPart;

export const vocabKey = getVocabIdentityKey;


function normalizeMeaning(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("id")
    .replace(/\s+/g, " ")
    .replace(/[。.!?！？]+$/g, "");
}

function meaningParts(value: string): string[] {
  return value
    .split(/\s*[;；]\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}


// Kunci kedua menggabungkan variasi penulisan (kanji/kana) hanya jika
// bacaannya dan arti Indonesianya sama. Homofon dengan arti berbeda tetap terpisah.
function vocabularyMeaningKeys(vocab: { kana: string; meaning: string }): string[] {
  const reading = norm(vocab.kana);
  return meaningParts(vocab.meaning).map((part) => {
    const meaning = normalizeMeaning(part).replace(/[.,!?！？。]/g, "").trim();
    return `${reading}|${meaning}`;
  }).filter((key) => !key.endsWith("|"));
}
// Pertahankan arti tambahan dari bab/pelajaran lain saat kosakata yang sama
// digabung. Ejaan berbeda kapitalisasi tidak dihitung sebagai arti baru.
function mergeVocabularyMeanings(current: string, incoming: string): string {
  const merged: string[] = [];

  for (const candidate of [...meaningParts(current), ...meaningParts(incoming)]) {
    const candidateTokens = candidate
      .split(/\s*\/\s*/)
      .map(normalizeMeaning)
      .filter(Boolean);

    if (
      candidateTokens.length === 0 ||
      merged.some((existing) => {
        const existingTokens = existing
          .split(/\s*\/\s*/)
          .map(normalizeMeaning)
          .filter(Boolean);
        return candidateTokens.every((token) => existingTokens.includes(token));
      })
    ) {
      continue;
    }

    for (let index = merged.length - 1; index >= 0; index -= 1) {
      const existingTokens = merged[index]
        .split(/\s*\/\s*/)
        .map(normalizeMeaning)
        .filter(Boolean);

      if (existingTokens.every((token) => candidateTokens.includes(token))) {
        merged.splice(index, 1);
      }
    }

    merged.push(candidate);
  }

  return merged.join("; ");
}

function getSourceKey(source: VocabSource): string {
  if (source.type === "minna") return `minna:${source.bab}`;
  if (source.type === "n3") return `n3:${source.bab}`;
  if (source.type === "irodori") return `irodori:${source.courseId}:${source.lessonId}`;
  return `practical:${source.categoryId}`;
}

function addSource(item: VocabItem, source: VocabSource): void {
  const sources = item.sources ?? [];
  const sourceKey = getSourceKey(source);
  const alreadyAdded = sources.some((existing) => getSourceKey(existing) === sourceKey);

  if (!alreadyAdded) {
    item.sources = [...sources, source];
  }
}

export function getVocabSourceLabel(item: VocabItem): string {
  const sources = item.sources ?? (
    item.bab !== undefined
      ? [{ type: "minna" as const, bab: item.bab }]
      : []
  );

  return sources.map((source) => {
    if (source.type === "minna") return `Bab ${source.bab}`;
    if (source.type === "n3") return `N3 Bab ${source.bab}`;
    if (source.type === "practical") return `Ungkapan Praktis · ${source.categoryLabel}`;

    const shortCourse = source.courseId === "elementary1"
      ? "E1"
      : source.courseId === "elementary2"
        ? "E2"
        : source.courseId === "pre-intermediate"
          ? "Pre-Int"
          : "Starter";
    return `Irodori ${shortCourse} · L${source.lessonNumber}`;
  }).join(" + ");
}

// Memuat kosakata Minna dan Irodori sesuai progres masing-masing jalur.
// Kata yang sama hanya muncul sekali, tetapi semua sumber belajarnya dipertahankan.
export interface VocabBuildOptions {
  currentBab: number;
  n3Chapter: number;
  activeCourseId: string;
  completedLessons: string[];
  includeLocked?: boolean;
  practicalCategoryId?: string | null;
}

function normalizeCourseId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function isLessonUnlocked(courseId: string, lessonNumber: number, completedLessons: string[]): boolean {
  if (!Number.isInteger(lessonNumber) || lessonNumber < 1) return false;
  const prefix = normalizeCourseId(courseId);
  const currentId = `${prefix}-${String(lessonNumber).padStart(2, "0")}`;
  if (completedLessons.includes(currentId)) return true;
  if (lessonNumber === 1) return true;
  const previousId = `${prefix}-${String(lessonNumber - 1).padStart(2, "0")}`;
  return completedLessons.includes(previousId);
}

// Merge all sources server-side so cross-track duplicate and meaning handling,
// source labels and Irodori audio remain unchanged. The API filters after merging.
export function buildUnlockedVocab(
  allKosakata: MinnaVocabGroup[],
  allN3Vocab: N3VocabGroup[],
  allIrodoriVocab: IrodoriVocabLesson[],
  allPracticalVocab: PracticalVocabCategory[],
  options: VocabBuildOptions
): VocabItem[] {
  const result: VocabItem[] = [];
  const itemByKey = new Map<string, VocabItem>();
  const itemByMeaningKey = new Map<string, VocabItem>();

  const findExistingVocab = (vocab: { kanji: string; kana: string; meaning: string }) => {
    const exact = itemByKey.get(vocabKey(vocab));
    if (exact) return exact;
    for (const key of vocabularyMeaningKeys(vocab)) {
      const semantic = itemByMeaningKey.get(key);
      if (semantic) return semantic;
    }
    return undefined;
  };

  const registerVocab = (item: VocabItem) => {
    itemByKey.set(vocabKey(item), item);
    for (const key of vocabularyMeaningKeys(item)) itemByMeaningKey.set(key, item);
  };

  allKosakata
    .filter((group) => Number(group.bab) <= Number(options.currentBab))
    .sort((a, b) => Number(a.bab) - Number(b.bab))
    .forEach((group) => group.vocab.forEach((vocab) => {
      const existing = findExistingVocab(vocab);
      if (existing) {
        existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
        addSource(existing, { type: "minna", bab: Number(group.bab) });
        registerVocab(existing);
        return;
      }
      const item: VocabItem = { ...vocab, bab: Number(group.bab), sources: [{ type: "minna", bab: Number(group.bab) }] };
      registerVocab(item);
      result.push(item);
    }));

  const unlockedN3 = options.includeLocked ? Number.POSITIVE_INFINITY : Number(options.n3Chapter);
  allN3Vocab
    .filter((group) => Number(group.bab) <= unlockedN3)
    .sort((a, b) => Number(a.bab) - Number(b.bab))
    .forEach((group) => group.vocab.forEach((vocab) => {
      const source: VocabSource = { type: "n3", bab: Number(group.bab) };
      const existing = findExistingVocab(vocab);
      if (existing) {
        existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
        addSource(existing, source);
        registerVocab(existing);
        return;
      }
      const item: VocabItem = { ...vocab, sources: [source] };
      registerVocab(item);
      result.push(item);
    }));

  const activeCourse = normalizeCourseId(options.activeCourseId);
  allIrodoriVocab.forEach((lesson) => {
    if (normalizeCourseId(lesson.courseId) !== activeCourse) return;
    if (!options.includeLocked && !isLessonUnlocked(lesson.courseId, lesson.lessonNumber, options.completedLessons)) return;
    lesson.vocab.forEach((vocab) => {
      const source: VocabSource = {
        type: "irodori",
        courseId: lesson.courseId,
        courseLabel: lesson.courseLabel,
        lessonId: lesson.lessonId,
        lessonNumber: lesson.lessonNumber,
        lessonTitle: lesson.lessonTitle,
      };
      const existing = findExistingVocab(vocab);
      if (existing) {
        existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
        existing.audioUrl = existing.audioUrl ?? vocab.audioUrl;
        addSource(existing, source);
        registerVocab(existing);
        return;
      }
      const item: VocabItem = { ...vocab, sources: [source] };
      registerVocab(item);
      result.push(item);
    });
  });

  const practical = options.practicalCategoryId
    ? allPracticalVocab.filter((category) => category.id === options.practicalCategoryId)
    : [];
  practical.forEach((category) => {
    const source: VocabSource = { type: "practical", categoryId: category.id, categoryLabel: category.label };
    category.vocab.forEach((entry) => {
      const kanji = entry.word.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "").replace(/<[^>]*>/g, "").trim();
      const vocab = { kanji, kana: entry.reading, romaji: entry.romaji, meaning: entry.meaning };
      const existing = findExistingVocab(vocab);
      if (existing) {
        existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
        addSource(existing, source);
        registerVocab(existing);
        return;
      }
      const item: VocabItem = { ...vocab, sources: [source] };
      registerVocab(item);
      result.push(item);
    });
  });

  return result;
}
