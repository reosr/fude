import { getCompletedIrodoriLessons, isIrodoriLessonUnlocked } from "./irodori-progress";
import { getActiveIrodoriCourseId, normalizeIrodoriCourseId } from "./vocab-preferences";
import { getVocabIdentityKey, normalizeVocabIdentityPart } from "./vocab-identity";
import { getN3Progress } from "./progress";

let kosakataPromise: Promise<MinnaVocabGroup[]> | null = null;
let n3VocabPromise: Promise<N3VocabGroup[]> | null = null;
let irodoriVocabPromise: Promise<IrodoriVocabLesson[]> | null = null;
let practicalVocabPromise: Promise<PracticalVocabCategory[]> | null = null;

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

async function loadKosakata(): Promise<MinnaVocabGroup[]> {
  if (!kosakataPromise) {
    kosakataPromise = import("../data/kosakata.json")
      .then((module) => module.default as MinnaVocabGroup[])
      .catch((error) => {
        kosakataPromise = null;
        throw error;
      });
  }

  return kosakataPromise;
}

async function loadN3Vocab(): Promise<N3VocabGroup[]> {
  if (!n3VocabPromise) {
    n3VocabPromise = import("../data/n3-bunpou.json")
      .then((module) => module.default as N3VocabGroup[])
      .catch((error) => {
        n3VocabPromise = null;
        throw error;
      });
  }

  return n3VocabPromise;
}

async function loadIrodoriVocab(): Promise<IrodoriVocabLesson[]> {
  if (!irodoriVocabPromise) {
    irodoriVocabPromise = import("../data/irodori-vocab.json")
      .then((module) => module.default as IrodoriVocabLesson[])
      .catch((error) => {
        irodoriVocabPromise = null;
        throw error;
      });
  }

  return irodoriVocabPromise;
}

async function loadPracticalVocab(): Promise<PracticalVocabCategory[]> {
  if (!practicalVocabPromise) {
    practicalVocabPromise = import("../data/practical-vocab.json")
      .then((module) => module.default as PracticalVocabCategory[])
      .catch((error) => {
        practicalVocabPromise = null;
        throw error;
      });
  }

  return practicalVocabPromise;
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
export async function getUnlockedVocab(
  currentBab: number,
  options: { practicalCategoryId?: string | null; includeLocked?: boolean } = {}
): Promise<VocabItem[]> {
  const [allKosakata, allN3Vocab, allIrodoriVocab, allPracticalVocab] = await Promise.all([
    loadKosakata(),
    loadN3Vocab(),
    loadIrodoriVocab(),
    loadPracticalVocab(),
  ]);

  const result: VocabItem[] = [];
  const itemByKey = new Map<string, VocabItem>();
  const itemByMeaningKey = new Map<string, VocabItem>();

  const findExistingVocab = (vocab: { kanji: string; kana: string; meaning: string }) => {
    const exactMatch = itemByKey.get(vocabKey(vocab));
    if (exactMatch) return exactMatch;

    for (const meaningKey of vocabularyMeaningKeys(vocab)) {
      const semanticMatch = itemByMeaningKey.get(meaningKey);
      if (semanticMatch) return semanticMatch;
    }

    return undefined;
  };

  const registerVocab = (item: VocabItem) => {
    itemByKey.set(vocabKey(item), item);
    for (const meaningKey of vocabularyMeaningKeys(item)) {
      itemByMeaningKey.set(meaningKey, item);
    }
  };

  allKosakata
    .filter((group) => Number(group.bab) <= Number(currentBab))
    .sort((a, b) => Number(a.bab) - Number(b.bab))
    .forEach((group) => {
      group.vocab.forEach((vocab) => {
        const existing = findExistingVocab(vocab);

        if (existing) {
          existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
          addSource(existing, { type: "minna", bab: Number(group.bab) });
          registerVocab(existing);
          return;
        }

        const item: VocabItem = {
          ...vocab,
          bab: Number(group.bab),
          sources: [{ type: "minna", bab: Number(group.bab) }],
        };
        registerVocab(item);
        result.push(item);
      });
    });

  // N3 memakai progres terpisah dari Minna. Bab yang sedang terbuka langsung
  // masuk ke daftar kosakata; bab yang belum terbuka tidak ikut ditampilkan.
  const unlockedN3Chapter = options.includeLocked ? Number.POSITIVE_INFINITY : getN3Progress();
  allN3Vocab
    .filter((group) => Number(group.bab) <= unlockedN3Chapter)
    .sort((a, b) => Number(a.bab) - Number(b.bab))
    .forEach((group) => {
      group.vocab.forEach((vocab) => {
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
      });
    });

  const completedLessons = new Set(getCompletedIrodoriLessons());
  const activeCourseKey = normalizeIrodoriCourseId(getActiveIrodoriCourseId());

  allIrodoriVocab.forEach((lesson) => {
    if (normalizeIrodoriCourseId(lesson.courseId) !== activeCourseKey) return;
    if (!options.includeLocked && !isIrodoriLessonUnlocked(lesson.courseId, lesson.lessonNumber, [...completedLessons])) return;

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
        // Keep the generated Irodori MP3 even when this word merges with a Minna entry.
        existing.audioUrl = existing.audioUrl ?? vocab.audioUrl;
        addSource(existing, source);
        registerVocab(existing);
        return;
      }

      const item: VocabItem = {
        ...vocab,
        sources: [source],
      };
      registerVocab(item);
      result.push(item);
    });
  });

  // Ungkapan Praktis hanya dimasukkan ketika pengguna membuka kategori
  // tertentu. Kategori lain tidak ikut menumpuk di daftar kosakata umum.
  const practicalCategories = options.practicalCategoryId
    ? allPracticalVocab.filter((category) => category.id === options.practicalCategoryId)
    : [];

  practicalCategories.forEach((category) => {
    const source: VocabSource = {
      type: "practical",
      categoryId: category.id,
      categoryLabel: category.label,
    };

    category.vocab.forEach((entry) => {
      const kanji = entry.word
        .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
        .replace(/<[^>]*>/g, "")
        .trim();
      const vocab = {
        kanji,
        kana: entry.reading,
        romaji: entry.romaji,
        meaning: entry.meaning,
      };
      const existing = findExistingVocab(vocab);

      if (existing) {
        existing.meaning = mergeVocabularyMeanings(existing.meaning, vocab.meaning);
        addSource(existing, source);
        registerVocab(existing);
        return;
      }

      const item: VocabItem = {
        ...vocab,
        sources: [source],
      };
      registerVocab(item);
      result.push(item);
    });
  });

  return result;
}
