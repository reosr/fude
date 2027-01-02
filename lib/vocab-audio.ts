const normVocabAudioPart = (value: string) =>
  (value || "").normalize("NFKC").replace(/[\s\u3000]/g, "").replace(/[～〜]/g, "~");

type VocabAudioLookup = {
  exact: Record<string, string>;
  normalized: Record<string, string | null>;
};

let vocabAudioLookupPromise: Promise<VocabAudioLookup> | null = null;

// Indeks audio kosakata (Minna, N3, dan tambahan N3) dimuat saat pertama kali
// dibutuhkan agar tidak membebani muatan awal halaman.
function loadVocabAudioLookup(): Promise<VocabAudioLookup> {
  if (!vocabAudioLookupPromise) {
    vocabAudioLookupPromise = import("@/data/minna-vocab-audio-index.json")
      .then((mod) => {
        const exact = (mod.default ?? {}) as Record<string, string>;
        const normalized: Record<string, string | null> = {};
        for (const [key, url] of Object.entries(exact)) {
          try {
            const [kanji, kana] = JSON.parse(key) as [string, string];
            const normKey = JSON.stringify([
              normVocabAudioPart(kanji),
              normVocabAudioPart(kana),
            ]);
            if (normKey in normalized) {
              // Bentrokan setelah normalisasi: jangan pilih tebakan.
              if (normalized[normKey] !== url) normalized[normKey] = null;
            } else {
              normalized[normKey] = url;
            }
          } catch {
            // Lewati kunci yang tidak valid.
          }
        }
        return { exact, normalized };
      })
      .catch(() => ({ exact: {}, normalized: {} }));
  }
  return vocabAudioLookupPromise;
}

export async function findIndexedVocabAudioUrl(
  kanji: string | undefined,
  kana: string | undefined
): Promise<string | undefined> {
  if (!kanji && !kana) return undefined;
  const lookup = await loadVocabAudioLookup();
  const word = kanji ?? "";
  const reading = kana ?? "";
  const bareWord = word.replace(/[～〜~]/g, "");
  const bareReading = reading.replace(/[～〜~]/g, "");
  const candidates: Array<[string, string]> = [
    [word, reading],
    [`～${bareWord}`, `～${bareReading}`],
    [`～${bareWord}`, reading],
    [word, `～${bareReading}`],
  ];
  for (const [candidateWord, candidateReading] of candidates) {
    const found = lookup.exact[JSON.stringify([candidateWord, candidateReading])];
    if (found) return found;
  }
  const normalized = lookup.normalized[
    JSON.stringify([normVocabAudioPart(word), normVocabAudioPart(reading)])
  ];
  return normalized ?? undefined;
}

// Urutan: URL pilihan (mis. audioUrl Irodori / minnaAudioUrl), lalu indeks
// audio berdasarkan kanji+kana, terakhir file per kana.
export async function resolveVocabAudioUrl(options: {
  kanji?: string;
  kana?: string;
  preferredUrl?: string;
  useIndex?: boolean;
}): Promise<string | undefined> {
  if (options.preferredUrl) return options.preferredUrl;
  if (options.useIndex !== false && (options.kanji || options.kana)) {
    const indexed = await findIndexedVocabAudioUrl(options.kanji, options.kana);
    if (indexed) return indexed;
  }
  const kana = options.kana?.trim();
  return kana ? `/audio/vocab/${encodeURIComponent(kana)}.mp3` : undefined;
}
