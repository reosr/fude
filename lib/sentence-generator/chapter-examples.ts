import { extractKanaFromRubyHtml } from "@/lib/japanese-text";
import {
  inferSentenceType,
  type SentenceExercise,
  type SentenceType,
} from "@/lib/sentence-generator/n5-bab1";

export interface ChapterGrammarExample {
  kanji?: string;
  id?: string;
}

export interface ChapterGrammarPattern {
  pattern?: string;
  meaning?: string;
  examples?: ChapterGrammarExample[];
}

function stripRubyAndHtml(value: string): string {
  return value
    .replace(/<ruby\b[^>]*>([\s\S]*?)<rt\b[^>]*>[\s\S]*?<\/rt>([\s\S]*?)<\/ruby>/gi, "$1$2")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function splitDialogueSegments(value: string): string[] {
  return value
    .split(/<br\s*\/?>|[\r\n]+|\s*[—–―]\s*|(?=[AB]\s*[:：])/iu)
    .map((segment) =>
      segment
        .replace(/^\s*[AB]\s*[:：]\s*/iu, "")
        .trim(),
    )
    .filter(Boolean);
}

/**
 * Beberapa terjemahan contoh memiliki catatan tata bahasa di dalam tanda kurung.
 * Catatan itu berguna sebagai anotasi materi, tetapi menjadi bocoran ketika contoh
 * yang sama dipakai sebagai soal terjemahan. Hapus anotasi tata bahasa saja dan
 * pertahankan keterangan makna yang memang dibutuhkan, seperti "(malam)" atau
 * "(secara harfiah: ...)".
 */
function isExerciseGrammarHint(note: string): boolean {
  const normalized = note.normalize("NFKC").trim();

  if (!normalized || /^secara harfiah\\s*:/iu.test(normalized)) {
    return false;
  }

  if (normalized.includes(":") || /[→⇒⇢↔]/u.test(normalized)) {
    return true;
  }

  return /(?:\\b(?:v|n)\\s*(?:ます|ません|ました|ませんでした|て|た|ない|形|辞書形|[がのをにでへは])|kata\\s+(?:kerja|benda|sifat)|verba|adjektiva|kelompok\\s*(?:i|ii|iii|1|2|3)|(?:non)?lampau|positif|negatif|bentuk\\s+(?:kamus|negatif|positif|biasa|hormat|sopan|potensial|lampau|て)|sangat\\s+sopan|rendah\\s+hati|kutipan\\s+(?:langsung|tidak\\s+langsung)|pengingat|keadaan\\s+hasil|tujuan\\s+berupa\\s+kata\\s+benda|jawaban\\s+(?:dengan|penjelasan)|nada\\s+akrab|pertanyaan|tidak\\s+menyebut\\s+pelaku|arti\\s+berbeda|kesempatan\\/kemampuan|kemungkinan\\/ketersediaan|penerima\\s+memakai|menghormati\\s+pemberi|urutan\\s+waktu|saran(?:\\s+(?:positif|negatif|yang\\s+dilembutkan))?|meminta\\s+penjelasan|setuju|percakapan|keputusan\\s+pembicara|ungkapan\\s+kondisi\\s+waktu|variasi\\s+tertulis|perjalanan\\s+datang|durasi\\s*\\+\\s*前に|menandai\\s+sumber\\s+bantuan|benda\\s+(?:umum|datar|panjang)|orang|kendaraan\\/mesin|hewan\\s+kecil|buku\\/jilid)/iu.test(normalized);
}

function stripExercisePromptHints(prompt: string): string {
  return prompt
    .replace(/\\s*\\(([^()]*)\\)/gu, (parenthetical, note: string) =>
      isExerciseGrammarHint(note) ? "" : parenthetical,
    )
    .replace(/\\s{2,}/gu, " ")
    .trim();
}

function makeExercise(
  grammarIndex: number,
  id: string,
  prompt: string,
  answerHtml: string,
  sentenceType?: SentenceType,
  allowExactJapaneseOnly = false,
): SentenceExercise | null {
  const reading = extractKanaFromRubyHtml(answerHtml, true);

  const answer = stripRubyAndHtml(answerHtml);
  const cleanPrompt = stripExercisePromptHints(stripRubyAndHtml(prompt));
  if ((!reading?.kana && !allowExactJapaneseOnly) || answer.length < 2 || cleanPrompt.length < 2) return null;

  return {
    id,
    grammarIndex,
    prompt: cleanPrompt,
    answer,
    answerKana: reading?.kana ?? "",
    answerHtml,
    sentenceType: sentenceType ?? inferSentenceType(reading?.kana ?? answer),
    acceptedAnswers: [answer],
    acceptedKanaAnswers: reading?.kana ? [reading.kana] : [],
  };
}

/**
 * Buat latihan dari contoh resmi pada pola grammar aktif. Dialog dipecah
 * menjadi giliran A/B agar setiap prompt tetap singkat dan dapat dijawab.
 * Contoh perubahan bentuk dengan panah menjadi latihan konjugasi khusus.
 */
export function buildChapterExampleExercisePool(
  grammarIndex: number,
  grammar: ChapterGrammarPattern,
  level: string,
  bab: number,
): SentenceExercise[] {
  const examples = Array.isArray(grammar.examples) ? grammar.examples : [];

  return examples.flatMap((example, exampleIndex) => {
    const html = example.kanji?.trim() ?? "";
    const prompt = example.id?.trim() ?? "";

    if (!html || !prompt) return [];

    if (/(?:→|⇒|⇢|↔)/u.test(html)) {
      const steps = html
        .split(/\s*(?:→|⇒|⇢|↔)\s*/u)
        .map((step) => step.trim())
        .filter(Boolean);
      if (steps.length < 2 || !/て形|bentuk て/u.test(grammar.pattern ?? "")) {
        return [];
      }

      const source = stripRubyAndHtml(steps[0]);
      const answer = makeExercise(
        grammarIndex,
        `chapter-${level.toLowerCase()}-${bab}-g${grammarIndex + 1}-e${exampleIndex + 1}`,
        `Ubah 「${source}」 menjadi bentuk て.`,
        steps[steps.length - 1],
        "transformation",
        level === "N3",
      );
      return answer ? [answer] : [];
    }

    const japaneseSegments = splitDialogueSegments(html);
    const indonesianSegments = splitDialogueSegments(prompt);

    if (
      japaneseSegments.length > 1 &&
      japaneseSegments.length === indonesianSegments.length
    ) {
      return japaneseSegments.flatMap((segment, segmentIndex) => {
        const exercise = makeExercise(
          grammarIndex,
          `chapter-${level.toLowerCase()}-${bab}-g${grammarIndex + 1}-e${exampleIndex + 1}-t${segmentIndex + 1}`,
          indonesianSegments[segmentIndex],
          segment,
          undefined,
          level === "N3",
        );
        return exercise ? [exercise] : [];
      });
    }

    const exercise = makeExercise(
      grammarIndex,
      `chapter-${level.toLowerCase()}-${bab}-g${grammarIndex + 1}-e${exampleIndex + 1}`,
      prompt,
      html,
      undefined,
      level === "N3",
    );
    return exercise ? [exercise] : [];
  });
}
