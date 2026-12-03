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

let dictionaryPromise: Promise<FudeTranslationEntry[]> | null = null;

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

async function loadFudeDictionary(): Promise<FudeTranslationEntry[]> {
  if (!dictionaryPromise) {
    dictionaryPromise = Promise.all([
      import("@/data/kosakata.json"),
      import("@/data/irodori-vocab.json"),
      import("@/data/practical-vocab.json"),
    ])
      .then(([minnaModule, irodoriModule, practicalModule]) => {
        const entries = new Map<string, FudeTranslationEntry>();
        const add = (entry: VocabularyItem) => {
          const word = stripMarkup(entry.kanji ?? entry.word ?? "");
          const reading = stripMarkup(entry.kana ?? entry.reading ?? "");
          const romaji = (entry.romaji ?? "").trim();
          const meaning = (entry.meaning ?? "").trim();
          if (!word || !reading || !romaji || !meaning) return;

          const normalized = { word, reading, romaji, meaning };
          const key = [
            normalizeLookup(word),
            normalizeLookup(reading),
            normalizeLookup(meaning),
          ].join("|");
          if (!entries.has(key)) entries.set(key, normalized);
        };

        const addGroups = (groups: VocabularyGroup[]) => {
          for (const group of groups) {
            for (const entry of group.vocab ?? []) add(entry);
          }
        };

        addGroups(minnaModule.default as VocabularyGroup[]);
        addGroups(irodoriModule.default as VocabularyGroup[]);
        addGroups(practicalModule.default as VocabularyGroup[]);

        return [...entries.values()];
      })
      .catch((error) => {
        dictionaryPromise = null;
        throw error;
      });
  }

  return dictionaryPromise;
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

  const entries = await loadFudeDictionary();
  const matches = entries.filter((entry) => {
    if (direction === "ja-id") {
      return (
        normalizedInput === normalizeLookup(entry.word) ||
        normalizedInput === normalizeLookup(entry.reading)
      );
    }

    return meaningVariants(entry.meaning).includes(normalizedInput);
  });

  return matches.slice(0, 6);
}
