import { extractKanaFromRubyHtml } from "@/lib/japanese-text";
import type { SentenceExercise } from "@/lib/sentence-generator/n5-bab1";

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
    .replace(/<ruby\\b[^>]*>([\\s\\S]*?)<rt\\b[^>]*>[\\s\\S]*?<\\/rt>([\\s\\S]*?)<\\/ruby>/gi, "$1$2")
    .replace(/<br\\s*\\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\\s+/g, " ")
    .trim();
}

/**
 * Gunakan contoh terjemahan yang memang ditulis untuk pola grammar aktif.
 * Contoh berupa perubahan bentuk/morfologi atau dialog dua giliran tidak
 * dijadikan soal satu-kalimat agar prompt tidak meminta terjemahan yang rancu.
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
    if (/(?:→|⇒|⇢|↔)/u.test(html)) return [];
    if (/(?:<br\\b|—|A\\s*[:：]|B\\s*[:：])/iu.test(html)) return [];
    if (/[〜～]/u.test(html)) return [];

    const reading = extractKanaFromRubyHtml(html, true);
    if (!reading?.kana) return [];

    const answer = stripRubyAndHtml(html);
    const cleanPrompt = stripRubyAndHtml(prompt);
    if (answer.length < 3 || cleanPrompt.length < 3) return [];

    return [{
      id: `chapter-${level.toLowerCase()}-${bab}-g${grammarIndex + 1}-e${exampleIndex + 1}`,
      grammarIndex,
      prompt: cleanPrompt,
      answer,
      answerKana: reading.kana,
      answerHtml: html,
      acceptedAnswers: [answer],
      acceptedKanaAnswers: [reading.kana],
    }];
  });
}
