import {
  GRAMMAR_ROLE_COLORS,
  type GrammarColorSegment,
  type GrammarRole,
} from "@/components/GrammarPatternDisplay";

type RawPracticeItem = { jp: string; id: string; distractors?: string[] };

export type PracticeSentence = {
  segments: GrammarColorSegment[];
  translation: string;
  distractors?: string[];
};

type PracticeBank = Record<string, RawPracticeItem[]>;

const bankCache = new Map<number, PracticeBank>();

function parseSegments(raw: string): GrammarColorSegment[] {
  return raw
    .split("|")
    .map((part): GrammarColorSegment => {
      const colon = part.indexOf(":");
      const maybeRole = colon > 0 ? part.slice(0, colon) : "";
      if (maybeRole && Object.prototype.hasOwnProperty.call(GRAMMAR_ROLE_COLORS, maybeRole)) {
        return { text: part.slice(colon + 1), role: maybeRole as GrammarRole };
      }
      return { text: part };
    })
    .filter((segment) => segment.text.length > 0);
}

function parseBank(bank: PracticeBank): Record<string, PracticeSentence[]> {
  const result: Record<string, PracticeSentence[]> = {};
  for (const [key, items] of Object.entries(bank)) {
    result[key] = items.map((item) => ({
      segments: parseSegments(item.jp),
      translation: item.id,
      ...(item.distractors?.length ? { distractors: item.distractors } : {}),
    }));
  }
  return result;
}

const parsedCache = new Map<number, Record<string, PracticeSentence[]>>();

export async function loadPracticeBank(bab: number): Promise<Record<string, PracticeSentence[]>> {
  const cached = parsedCache.get(bab);
  if (cached) return cached;

  const response = await fetch(`/api/belajar/sentence-practice?bab=${bab}`, { cache: "no-store" });
  if (!response.ok) throw new Error("load failed");
  const payload = (await response.json()) as { items: PracticeBank };
  const parsed = parseBank(payload.items ?? {});
  parsedCache.set(bab, parsed);
  bankCache.set(bab, payload.items ?? {});
  return parsed;
}

export function getCachedPracticeBank(bab: number): Record<string, PracticeSentence[]> | null {
  return parsedCache.get(bab) ?? null;
}

export function getPracticeSentencesFromBank(
  bank: Record<string, PracticeSentence[]> | null,
  bab: number,
  patternIndex: number,
): PracticeSentence[] | undefined {
  return bank?.[`${bab}:${patternIndex}`];
}

// Kompatibilitas lama: tetap async, memuat bank bila belum ada.
export async function getPracticeSentences(
  bab: number,
  patternIndex: number,
): Promise<PracticeSentence[] | undefined> {
  const bank = await loadPracticeBank(bab);
  return bank[`${bab}:${patternIndex}`];
}