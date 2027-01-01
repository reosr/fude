export type FudeTranslationEntry = {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
};

type VocabularyItem = {
  kanji?: string;
  kana?: string;
  romaji?: string;
  meaning?: string;
  word?: string;
  reading?: string;
};

type VocabularyGroup = {
  vocab?: VocabularyItem[];
};

type TranslationIndex = {
  ja: Map<string, FudeTranslationEntry[]>;
  id: Map<string, FudeTranslationEntry[]>;
};

let indexPromise: Promise<TranslationIndex> | null = null;

function addToIndex(
  map: Map<string, FudeTranslationEntry[]>,
  key: string,
  entry: FudeTranslationEntry
) {
  if (!key) return;
  const list = map.get(key);
  if (list) {
    if (!list.includes(entry)) list.push(entry);
  } else {
    map.set(key, [entry]);
  }
}

function normalizeLookup(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("id");
}

function stripMarkup(value: string): string {
  return value
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}

function meaningVariants(value: string): string[] {
  return value
    .split(/[;/／；]/)
    .map(normalizeLookup)
    .filter(Boolean);
}

async function loadFudeDictionaryIndex(): Promise<TranslationIndex> {
  if (!indexPromise) {
    indexPromise = Promise.all([
      import("@/data/kosakata.json"),
      import("@/data/irodori-vocab.json"),
      import("@/data/practical-vocab.json"),
    ])
      .then(([minnaModule, irodoriModule, practicalModule]) => {
        const entries = new Map<string, FudeTranslationEntry>();
        const index: TranslationIndex = { ja: new Map(), id: new Map() };
        const add = (entry: VocabularyItem) => {
          const word = stripMarkup(entry.kanji ?? entry.word ?? "");
          const reading = stripMarkup(entry.kana ?? entry.reading ?? "");
          const romaji = (entry.romaji ?? "").trim();
          const meaning = (entry.meaning ?? "").trim();
          if (!word || !reading || !romaji || !meaning) return;

          const normalized = { word, reading, romaji, meaning };
          const wordKey = normalizeLookup(word);
          const readingKey = normalizeLookup(reading);
          const key = [wordKey, readingKey, normalizeLookup(meaning)].join("|");
          if (entries.has(key)) return;
          entries.set(key, normalized);

          addToIndex(index.ja, wordKey, normalized);
          if (readingKey !== wordKey) addToIndex(index.ja, readingKey, normalized);
          for (const variant of meaningVariants(meaning)) {
            addToIndex(index.id, variant, normalized);
          }
        };

        const addGroups = (groups: VocabularyGroup[]) => {
          for (const group of groups) {
            for (const entry of group.vocab ?? []) add(entry);
          }
        };

        addGroups(minnaModule.default as VocabularyGroup[]);
        addGroups(irodoriModule.default as VocabularyGroup[]);
        addGroups(practicalModule.default as VocabularyGroup[]);

        return index;
      })
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }

  return indexPromise;
}

/** Mulai memuat kamus lebih awal supaya pencarian pertama tidak menunggu chunk. */
export function preloadFudeDictionary(): void {
  void loadFudeDictionaryIndex().catch(() => undefined);
}

/**
 * Pencarian kamus lokal hanya memakai kecocokan persis agar tidak
 * menggantikan kata pengguna dengan terjemahan yang sekadar mirip.
 */
export async function findFudeTranslationEntries(
  input: string,
  direction: "ja-id" | "id-ja"
): Promise<FudeTranslationEntry[]> {
  const normalizedInput = normalizeLookup(input);
  if (!normalizedInput) return [];

  const index = await loadFudeDictionaryIndex();
  const matches = (direction === "ja-id" ? index.ja : index.id).get(
    normalizedInput
  );
  return matches ? matches.slice(0, 6) : [];
}
