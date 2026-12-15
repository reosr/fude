import bank from "@/data/sentence-practice.json";
import {
  GRAMMAR_ROLE_COLORS,
  type GrammarColorSegment,
  type GrammarRole,
} from "@/components/GrammarPatternDisplay";

type RawPracticeItem = { jp: string; id: string; distractors?: string[] };

const PRACTICE_BANK = bank as Record<string, RawPracticeItem[]>;

// "topic:これは|predicate:本|predicate:です。" -> segmen berwarna.
// Bagian tanpa peran yang dikenal dibiarkan sebagai teks biasa.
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

/** Bank soal manual per pola ("bab:indeks", sama dengan kunci MINNA_GRAMMAR_VISUALS). */
export function getPracticeSentences(
  bab: number,
  patternIndex: number,
): { segments: GrammarColorSegment[]; translation: string; distractors?: string[] }[] | undefined {
  const items = PRACTICE_BANK[`${bab}:${patternIndex}`];
  if (!items?.length) return undefined;
  return items.map((item) => ({
    segments: parseSegments(item.jp),
    translation: item.id,
    ...(item.distractors?.length ? { distractors: item.distractors } : {}),
  }));
}
