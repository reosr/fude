"use client";

import { toHiragana, toRomaji } from "wanakana";
import { useIrodoriReadingMode } from "@/components/IrodoriReadingProvider";
import { cloneElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { addRubyFromParentheticalReadings, addRubyFromReadingIndex, extractKanaFromReactNode, extractKanaFromRubyHtml, segmentTextByReadingIndex } from "@/lib/japanese-text";

interface Props {
  html?: string;
  children?: ReactNode;
  /** Bacaan hiragana eksplisit dari data kosakata atau materi. */
  kana?: string;
  /** Romaji eksplisit; jika tidak diberikan, dibuat dari teks Jepang. */
  romaji?: string;
  /** Arti atau terjemahan bahasa Indonesia. */
  translation?: ReactNode;
  contentClassName?: string;
  kanaClassName?: string;
  romajiClassName?: string;
  translationClassName?: string;
  showOriginal?: boolean;
  showKana?: boolean;
  showRomaji?: boolean;
  showTranslation?: boolean;
  showKanaForKanaOnly?: boolean;
  allowIndexFallback?: boolean;
  allowAutomaticRomaji?: boolean;
}

function escapeHtmlText(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (char) => entities[char] ?? char);
}

function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join(" ");
  if (!isValidElement(node)) return "";

  const element = node as ReactElement<{ children?: ReactNode }>;
  return getNodeText(element.props.children);
}

interface KanaReadingChunk {
  kana: string;
  fromRuby: boolean;
}

function collectKanaReadingChunks(
  node: ReactNode,
  allowIndexFallback: boolean
): KanaReadingChunk[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];

  if (typeof node === "string" || typeof node === "number") {
    const source = String(node);
    const reading = extractKanaFromReactNode(source, allowIndexFallback);
    return [{ kana: reading?.kana ?? source, fromRuby: false }];
  }

  if (Array.isArray(node)) {
    return node.flatMap((child) => collectKanaReadingChunks(child, allowIndexFallback));
  }

  if (!isValidElement(node)) return [];

  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === "ruby") {
    const reading = extractKanaFromReactNode(node, allowIndexFallback);
    return [{ kana: reading?.kana ?? getNodeText(node), fromRuby: true }];
  }
  if (element.type === "rt") return [];

  return collectKanaReadingChunks(element.props.children, allowIndexFallback);
}

function normalizeKanaForRomaji(source: string): string {
  return source
    .replace(/こんにちは/g, "こんにちわ")
    .replace(/こんばんは/g, "こんばんわ")
    .replace(
      /(これ|それ|あれ|どれ|ここ|そこ|あそこ|どこ|わたし|わたしたち|わたくし|ぼく|ぼくたち|かれ|かれら|かのじょ|みんな|みなさん|あなた|おまえ|なに|きょう|あした|きのう)は/g,
      "$1わ"
    )
    .replace(/(ここ|そこ|あそこ|どこ)へ/g, "$1え")
    .replace(/を/g, "お");
}

function getKanaForRomajiFromNode(node: ReactNode, allowIndexFallback: boolean): string {
  const readingNode = allowIndexFallback ? renderJapaneseNodeWithRuby(node) : node;
  const chunks = collectKanaReadingChunks(readingNode, allowIndexFallback);
  let result = "";
  let previousWasRuby = false;

  for (let index = 0; index < chunks.length; index++) {
    const chunk = chunks[index];
    if (chunk.fromRuby) {
      result += chunk.kana;
      previousWasRuby = true;
      continue;
    }

    let kana = chunk.kana;
    if (previousWasRuby) {
      const nextChunk = chunks[index + 1];
      const nextRubyStartsWithLexicalHa = Boolean(
        nextChunk?.fromRuby && nextChunk.kana.startsWith("は")
      );

      if (!nextRubyStartsWithLexicalHa) {
        // は／へ yang berdiri setelah kata ber-furigana adalah partikel arah/topik.
        kana = kana.replace(
          /^(\s*(?:(?:さん|ちゃん|くん|さま))?)(は|へ)/,
          (_match, prefix: string, particle: string) => prefix + (particle === "は" ? "わ" : "え")
        );
        // Partikel majemuk seperti ではありません dan にはいます tetap dikenali.
        kana = kana.replace(
          /^(\s*(?:で|に|と|から|まで|より|の|だけ|しか|さえ|て))は/,
          (_match, prefix: string) => prefix + "わ"
        );
      }
    }

    result += normalizeKanaForRomaji(kana);
    if (kana.trim()) previousWasRuby = false;
  }

  return result;
}

function containsIndonesianProse(source: string): boolean {
  const plainText = source
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, " ");
  const latinLetters = (plainText.match(/[A-Za-z]/g) ?? []).length;
  const japaneseCharacters = (plainText.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/g) ?? []).length;

  // Teks penjelasan berbahasa Indonesia dapat menyisipkan contoh Jepang.
  // Jangan mengubah seluruh paragraf tersebut menjadi kana/romaji; furigana
  // pada bagian Jepang tetap ditangani oleh indeks bacaan.
  const isLongIndonesianExplanation =
    latinLetters >= 20 && latinLetters > japaneseCharacters * 1.1;
  const isShortMixedNotation =
    latinLetters >= 5 &&
    japaneseCharacters > 0 &&
    latinLetters / (latinLetters + japaneseCharacters) >= 0.35;

  // Notasi pendek seperti "V-ます → buang ます + たいです" juga merupakan
  // teks campuran. Baris kana/romaji untuk teks semacam ini akan menyesatkan.
  return isLongIndonesianExplanation || isShortMixedNotation;
}

const JAPANESE_INLINE_PATTERN = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶー]+/u;
const JAPANESE_INLINE_SPLIT_PATTERN = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶー]+)/gu;

function renderMixedJapaneseText(
  value: string,
  keyPrefix: string,
  allowIndexFallback: boolean
): ReactNode[] {
  return value.split(JAPANESE_INLINE_SPLIT_PATTERN).map((part, index) => {
    if (!JAPANESE_INLINE_PATTERN.test(part)) return part;

    const segments = allowIndexFallback
      ? segmentTextByReadingIndex(part)
      : [{ text: part }];

    if (
      allowIndexFallback &&
      segments.some((segment) => Boolean(segment.reading))
    ) {
      return segments.map((segment, segmentIndex) =>
        segment.reading ? (
          <ruby
            key={keyPrefix + "-" + index + "-" + segmentIndex}
            className="irodori-mixed-japanese"
            lang="ja"
          >
            {segment.text}
            <rt>{segment.reading}</rt>
          </ruby>
        ) : JAPANESE_INLINE_PATTERN.test(segment.text) ? (
          <span
            key={keyPrefix + "-" + index + "-" + segmentIndex}
            className="irodori-mixed-japanese"
            lang="ja"
          >
            {segment.text}
          </span>
        ) : (
          segment.text
        )
      );
    }

    return (
      <span
        key={keyPrefix + "-" + index}
        className="irodori-mixed-japanese"
        lang="ja"
      >
        {part}
      </span>
    );
  });
}

function renderMixedLanguageNode(
  node: ReactNode,
  allowIndexFallback: boolean,
  keyPrefix = "irodori-mixed"
): ReactNode {
  if (node === null || node === undefined || typeof node === "boolean") {
    return node;
  }

  if (typeof node === "string" || typeof node === "number") {
    return renderMixedJapaneseText(
      String(node),
      keyPrefix,
      allowIndexFallback
    );
  }

  if (Array.isArray(node)) {
    return node.map((child, index) =>
      renderMixedLanguageNode(
        child,
        allowIndexFallback,
        keyPrefix + "-" + index
      )
    );
  }

  if (!isValidElement(node)) return node;

  const element = node as ReactElement<{
    children?: ReactNode;
    className?: string;
    lang?: string;
    dangerouslySetInnerHTML?: unknown;
  }>;

  if (element.type === "rt") return node;

  const elementKey = element.key ?? keyPrefix;
  const originalClassName = element.props.className ?? "";
  const isRuby = element.type === "ruby";

  if (element.props.dangerouslySetInnerHTML) {
    return element.key === null
      ? cloneElement(element, { key: elementKey })
      : node;
  }

  if (isRuby) {
    return cloneElement(element, {
      key: elementKey,
      className: (originalClassName + " irodori-mixed-japanese").trim(),
      lang: "ja",
    });
  }

  return cloneElement(
    element,
    { key: elementKey },
    renderMixedLanguageNode(
      element.props.children,
      allowIndexFallback,
      keyPrefix + "-child"
    )
  );
}

function decorateMixedJapaneseHtml(html: string): string {
  let insideRubyText = false;
  const tokens = html.match(/<\/?rt\b[^>]*>|<[^>]+>|[^<]+/gi) ?? [];

  return tokens
    .map((token) => {
      if (/^<rt\b/i.test(token)) {
        insideRubyText = true;
        return token;
      }
      if (/^<\/rt\b/i.test(token)) {
        insideRubyText = false;
        return token;
      }
      if (token.startsWith("<") || insideRubyText) return token;

      return token.replace(
        JAPANESE_INLINE_SPLIT_PATTERN,
        '<span class="irodori-mixed-japanese" lang="ja">$1</span>'
      );
    })
    .join("");
}

function renderJapaneseNodeWithRuby(node: ReactNode, keyPrefix = "reading"): ReactNode {
  if (typeof node === "string") {
    const segments = segmentTextByReadingIndex(node);
    if (!segments.some((segment) => segment.reading)) return node;

    return segments.map((segment, index) =>
      segment.reading ? (
        <ruby key={keyPrefix + "-" + index}>
          {segment.text}
          <rt>{segment.reading}</rt>
        </ruby>
      ) : segment.text
    );
  }

  if (Array.isArray(node)) {
    return node.map((child, index) => renderJapaneseNodeWithRuby(child, keyPrefix + "-" + index));
  }

  if (!isValidElement(node)) return node;

  const element = node as ReactElement<{
    children?: ReactNode;
    dangerouslySetInnerHTML?: unknown;
  }>;

  // Elemen yang berasal dari array anak perlu key stabil. Array tersebut
  // bisa berasal dari fragment JSX seperti contoh tata bahasa dengan <br />.
  const elementKey = element.key ?? keyPrefix;

  // Jangan mengubah isi ruby/rt atau HTML yang dikelola langsung pemanggil,
  // tetapi tetap berikan key jika elemen ini merupakan anggota sebuah array.
  if (
    element.type === "ruby" ||
    element.type === "rt" ||
    element.props.dangerouslySetInnerHTML
  ) {
    return element.key === null
      ? cloneElement(element, { key: elementKey })
      : node;
  }

  return cloneElement(
    element,
    { key: elementKey },
    renderJapaneseNodeWithRuby(element.props.children, keyPrefix)
  );
}


interface RomajiRubySpan {
  start: number;
  end: number;
  reading: string;
}

interface RomajiSource {
  surface: string;
  rubySpans: RomajiRubySpan[];
}

function decodeRomajiHtmlText(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function appendRomajiPlainText(
  source: RomajiSource,
  value: string,
  allowIndexFallback: boolean
): void {
  const plain = decodeRomajiHtmlText(value);
  if (!plain) return;

  const segments: Array<{ text: string; reading?: string }> = allowIndexFallback
    ? segmentTextByReadingIndex(plain)
    : [{ text: plain }];

  for (const segment of segments) {
    const start = source.surface.length;
    source.surface += segment.text;

    if (segment.reading) {
      source.rubySpans.push({
        start,
        end: source.surface.length,
        reading: segment.reading,
      });
    }
  }
}

function appendRomajiRuby(
  source: RomajiSource,
  base: string,
  reading: string
): void {
  if (!base) return;

  const start = source.surface.length;
  source.surface += base;

  if (reading) {
    source.rubySpans.push({
      start,
      end: source.surface.length,
      reading,
    });
  }
}

function createRomajiSourceFromHtml(
  html: string,
  allowIndexFallback: boolean
): RomajiSource {
  const source: RomajiSource = { surface: "", rubySpans: [] };
  const rubyPattern = /<ruby\b[^>]*>([\s\S]*?)<\/ruby>/gi;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = rubyPattern.exec(html)) !== null) {
    appendRomajiPlainText(
      source,
      html.slice(cursor, match.index),
      allowIndexFallback
    );

    const body = match[1];
    const rtMatch = /<rt\b[^>]*>([\s\S]*?)<\/rt>/i.exec(body);

    if (rtMatch) {
      const baseHtml =
        body.slice(0, rtMatch.index) +
        body.slice(rtMatch.index + rtMatch[0].length);
      appendRomajiRuby(
        source,
        decodeRomajiHtmlText(baseHtml),
        decodeRomajiHtmlText(rtMatch[1])
      );
    } else {
      appendRomajiPlainText(source, body, allowIndexFallback);
    }

    cursor = rubyPattern.lastIndex;
  }

  appendRomajiPlainText(source, html.slice(cursor), allowIndexFallback);
  return source;
}

function getVisibleRomajiNodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getVisibleRomajiNodeText).join("");
  if (!isValidElement(node)) return "";

  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === "rt") return "";
  return getVisibleRomajiNodeText(element.props.children);
}

function appendRomajiReactNode(
  source: RomajiSource,
  node: ReactNode,
  allowIndexFallback: boolean
): void {
  if (node === null || node === undefined || typeof node === "boolean") return;

  if (typeof node === "string" || typeof node === "number") {
    appendRomajiPlainText(source, String(node), allowIndexFallback);
    return;
  }

  if (Array.isArray(node)) {
    node.forEach((child) =>
      appendRomajiReactNode(source, child, allowIndexFallback)
    );
    return;
  }

  if (!isValidElement(node)) return;

  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === "rt") return;

  if (element.type === "ruby") {
    const children = Array.isArray(element.props.children)
      ? element.props.children
      : [element.props.children];
    const rtNodes = children.filter(
      (child) => isValidElement(child) && child.type === "rt"
    );
    const baseNodes = children.filter(
      (child) => !(isValidElement(child) && child.type === "rt")
    );

    if (rtNodes.length > 0) {
      const base = baseNodes.map(getVisibleRomajiNodeText).join("");
      const reading = rtNodes
        .map((child) => {
          if (!isValidElement(child)) return "";
          const rt = child as ReactElement<{ children?: ReactNode }>;
          return getVisibleRomajiNodeText(rt.props.children);
        })
        .join("");

      appendRomajiRuby(source, base, reading);
    } else {
      baseNodes.forEach((child) =>
        appendRomajiReactNode(source, child, allowIndexFallback)
      );
    }
    return;
  }

  appendRomajiReactNode(
    source,
    element.props.children,
    allowIndexFallback
  );
}

interface JapaneseIntlSegmenter {
  segment(input: string): Iterable<{ segment: string; index: number }>;
}

interface JapaneseIntlWithSegmenter {
  Segmenter: new (
    locale: string,
    options: { granularity: "word" }
  ) => JapaneseIntlSegmenter;
}

interface RomajiToken {
  surface: string;
  kana: string;
  start: number;
  end: number;
  punctuation: boolean;
  fromRuby: boolean;
}

const ROMAJI_PARTICLES = new Set([
  "は", "が", "を", "に", "で", "と", "へ", "も", "の", "か", "や", "ね", "よ", "な",
  "から", "まで", "より", "しか", "だけ", "など", "って", "ので", "とか",
]);

const ROMAJI_HONORIFICS = new Set(["さん", "ちゃん", "くん", "さま"]);

interface RubyRomajiPart {
  surface: string;
  reading: string;
}

const ROMAJI_FIXED_RUBY_PHRASES: Record<string, RubyRomajiPart[]> = {
  "おやすみなさい": [
    { surface: "おやすみ", reading: "おやすみ" },
    { surface: "なさい", reading: "なさい" },
  ],
  "おはようございます": [
    { surface: "おはよう", reading: "おはよう" },
    { surface: "ございます", reading: "ございます" },
  ],
  "ありがとうございます": [
    { surface: "ありがとう", reading: "ありがとう" },
    { surface: "ございます", reading: "ございます" },
  ],
  "お願いします": [
    { surface: "お願い", reading: "おねがい" },
    { surface: "します", reading: "します" },
  ],
  "よろしくお願いします": [
    { surface: "よろしく", reading: "よろしく" },
    { surface: "お願い", reading: "おねがい" },
    { surface: "します", reading: "します" },
  ],
  "どうぞよろしくお願いします": [
    { surface: "どうぞ", reading: "どうぞ" },
    { surface: "よろしく", reading: "よろしく" },
    { surface: "お願い", reading: "おねがい" },
    { surface: "します", reading: "します" },
  ],
  "お疲れさまでした": [
    { surface: "お疲れさま", reading: "おつかれさま" },
    { surface: "でした", reading: "でした" },
  ],
  "お先に失礼します": [
    { surface: "お先に", reading: "おさきに" },
    { surface: "失礼", reading: "しつれい" },
    { surface: "します", reading: "します" },
  ],
};

function getRomajiPartsForRubySpan(
  surface: string,
  reading: string,
  segmenter: JapaneseIntlSegmenter
): RubyRomajiPart[] | null {
  const fixedParts = ROMAJI_FIXED_RUBY_PHRASES[surface];
  if (fixedParts) return fixedParts;

  const surfaceParts = Array.from(segmenter.segment(surface))
    .filter((part) => /\S/u.test(part.segment))
    .map((part) => part.segment);
  if (surfaceParts.length <= 1) return null;

  const readingParts = Array.from(segmenter.segment(toHiragana(reading)))
    .filter((part) => /\S/u.test(part.segment))
    .map((part) => part.segment);

  if (surfaceParts.length === readingParts.length) {
    const aligned = surfaceParts.map((part, index) => ({
      surface: part,
      reading: readingParts[index],
    }));
    const combinedReading = aligned.map((part) => part.reading).join("");
    if (toHiragana(combinedReading) === toHiragana(reading)) return aligned;
  }

  const indexedParts: RubyRomajiPart[] = [];
  for (const part of surfaceParts) {
    const readings = segmentTextByReadingIndex(part);
    if (readings.some((item) => /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/u.test(item.text) && !item.reading)) {
      return null;
    }
    indexedParts.push({
      surface: part,
      reading: readings.map((item) => item.reading ?? item.text).join(""),
    });
  }

  const indexedReading = indexedParts.map((part) => part.reading).join("");
  return toHiragana(indexedReading) === toHiragana(reading)
    ? indexedParts
    : null;
}

// Romanisasi satu potongan kana. Katakana digeser ke hiragana secara manual
// dan ー diganti vokal sebelumnya, supaya コーヒー → "koohii", げーむ → "geemu",
// serta huruf Latin (mis. "CD") tidak ikut diubah menjadi kana.
function kanaToRomaji(source: string): string {
  let hiragana = "";
  for (const char of source) {
    if (char === "ー" && hiragana) {
      const vowel = toRomaji(hiragana.slice(-2)).slice(-1);
      const long: Record<string, string> = { a: "あ", i: "い", u: "う", e: "え", o: "お" };
      hiragana += long[vowel] ?? char;
    } else if (/[ァ-ヶ]/.test(char)) {
      hiragana += String.fromCharCode(char.charCodeAt(0) - 0x60);
    } else {
      hiragana += char;
    }
  }
  return toRomaji(hiragana);
}

function isRomajiPunctuation(value: string): boolean {
  return /^[\s。、！？!?.,／/「」『』（）()「」・]+$/u.test(value);
}

function getRomajiReadingForRange(
  source: RomajiSource,
  start: number,
  end: number
): string | null {
  let cursor = start;
  let reading = "";

  while (cursor < end) {
    const span = source.rubySpans.find(
      (candidate) => candidate.start <= cursor && cursor < candidate.end
    );

    if (span) {
      if (span.start < cursor || span.end > end) return null;
      reading += span.reading;
      cursor = span.end;
      continue;
    }

    const character = source.surface.slice(cursor, cursor + 1);
    if (/[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/u.test(character)) {
      return null;
    }

    reading += character;
    cursor += 1;
  }

  return reading;
}

function romanizeJapaneseSource(source: RomajiSource): string | null {
  if (!source.surface.trim()) return "";
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return null;

  const Segmenter = (Intl as unknown as JapaneseIntlWithSegmenter).Segmenter;
  const segmenter = new Segmenter("ja", { granularity: "word" });
  const tokens: RomajiToken[] = [];

  const pushToken = (
    surface: string,
    start: number,
    end: number,
    fromRuby = false,
    knownReading?: string
  ): void => {
    if (!surface || /^\s+$/u.test(surface)) return;
    const reading = knownReading ?? getRomajiReadingForRange(source, start, end);
    if (reading === null) {
      throw new Error("Missing furigana for romaji segment");
    }
    tokens.push({
      surface,
      kana: reading,
      start,
      end,
      punctuation: isRomajiPunctuation(surface),
      fromRuby,
    });
  };

  const pushGap = (start: number, end: number): boolean => {
    if (end <= start) return true;
    const gap = source.surface.slice(start, end);
    const raw = Array.from(segmenter.segment(gap));

    for (let index = 0; index < raw.length; index++) {
      const part = raw[index];
      const surface = part.segment;
      if (/^\s+$/u.test(surface)) continue;

      const tokenStart = start + part.index;
      const tokenEnd = tokenStart + surface.length;

      // Ungkapan sopan ini merupakan dua kata, meskipun Segmenter
      // kadang mengembalikannya sebagai satu rangkaian.
      if (surface === "おやすみなさい") {
        pushToken("おやすみ", tokenStart, tokenStart + 4);
        pushToken("なさい", tokenStart + 4, tokenEnd);
        continue;
      }

      // ご + ざ + い + ます adalah satu kata bantu: gozaimasu.
      if (
        surface === "ご" &&
        raw[index + 1]?.segment === "ざ" &&
        raw[index + 2]?.segment === "い" &&
        raw[index + 3]?.segment === "ます"
      ) {
        const last = raw[index + 3];
        const gozaimasuEnd = start + last.index + last.segment.length;
        pushToken("ございます", tokenStart, gozaimasuEnd);
        index += 3;
        continue;
      }

      // Segmenter memisahkan でした menjadi で + した dalam ungkapan
      // seperti お疲れさまでした／ごちそうさまでした.
      if (surface === "で" && raw[index + 1]?.segment === "した") {
        const next = raw[index + 1];
        const deshitaEnd = start + next.index + next.segment.length;
        pushToken("でした", tokenStart, deshitaEnd);
        index += 1;
        continue;
      }

      // "本はない" bisa terbaca sebagai satu kata "はない".
      const particleNegative = /^(は|が|も)(ない|なかった)$/u.exec(surface);
      if (particleNegative) {
        pushToken(particleNegative[1], tokenStart, tokenStart + 1);
        pushToken(particleNegative[2], tokenStart + 1, tokenEnd);
        continue;
      }

      // Segmenter dapat menyatukan "で／に／と + は".
      // Pecah kembali agar partikel は dibaca "wa" dan memiliki jarak sendiri.
      const compoundParticle = /^(から|まで|より|で|に|と)は$/u.exec(surface);
      if (compoundParticle) {
        const first = compoundParticle[1];
        pushToken(first, tokenStart, tokenStart + first.length);
        pushToken("は", tokenStart + first.length, tokenEnd);
        continue;
      }

      // ですが terdiri dari bentuk です + partikel penghubung が.
      if (surface === "ですが") {
        pushToken("です", tokenStart, tokenStart + 2);
        pushToken("が", tokenStart + 2, tokenEnd);
        continue;
      }

      // "ことに／ことが／ものを／ように" dan pola serupa merupakan
      // frasa + partikel, bukan satu kata panjang.
      const nominalParticle = /^(こと|もの|ため|とき|ところ|よう|はず|わけ)(から|まで|より|は|が|を|に|で|と|へ|も|か)$/u.exec(surface);
      if (nominalParticle) {
        const noun = nominalParticle[1];
        pushToken(noun, tokenStart, tokenStart + noun.length);
        pushToken(
          nominalParticle[2],
          tokenStart + noun.length,
          tokenEnd
        );
        continue;
      }

      // Pisahkan たん／だん dari ん ketika menjadi bentuk penjelas んです.
      if (
        (surface === "たん" || surface === "だん") &&
        /^(?:です|ですが|ですよ|ですか)$/.test(raw[index + 1]?.segment ?? "")
      ) {
        pushToken(surface.slice(0, 1), tokenStart, tokenStart + 1);
        pushToken("ん", tokenStart + 1, tokenEnd);
        continue;
      }

      // ています／でいます／っています／んでいます menjadi
      // bentuk て／で + います, bukan satu rentang yang menempel.
      const progressive = /^(て|で|って|んで)(います|いました|いません|いる|いた|いない|いなかった)$/u.exec(surface);
      if (progressive) {
        const first = progressive[1];
        pushToken(first, tokenStart, tokenStart + first.length);
        pushToken(
          progressive[2],
          tokenStart + first.length,
          tokenEnd
        );
        continue;
      }

      // Segmenter umumnya memecah てい + ます; satukan い + ます
      // menjadi "います" agar hasil akhirnya "mite imasu".
      if (
        (surface === "てい" || surface === "でい" || surface === "ってい" || surface === "んでい") &&
        raw[index + 1]?.segment === "ます"
      ) {
        const first = surface.slice(0, -1);
        pushToken(first, tokenStart, tokenEnd - 1);
        const next = raw[index + 1];
        const nextStart = start + next.index;
        pushToken("います", tokenEnd - 1, nextStart + next.segment.length);
        index += 1;
        continue;
      }

      pushToken(surface, tokenStart, tokenEnd);
    }

    return true;
  };

  try {
    const spans = source.rubySpans
      .filter((span) => span.start >= 0 && span.end <= source.surface.length && span.end > span.start)
      .sort((a, b) => a.start - b.start);
    let cursor = 0;

    for (const span of spans) {
      if (span.start < cursor) continue;

      // Segmentasikan hanya teks di antara rentang ruby. Rentang furigana
      // selalu masuk sebagai satu token, walaupun Segmenter ingin memecahnya.
      if (!pushGap(cursor, span.start)) return null;

      const spanSurface = source.surface.slice(span.start, span.end);
      const phraseParts = getRomajiPartsForRubySpan(
        spanSurface,
        span.reading,
        segmenter
      );

      if (phraseParts && phraseParts.length > 1) {
        let partStart = span.start;
        for (const part of phraseParts) {
          const partEnd = partStart + part.surface.length;
          const compoundParticle = /^(から|まで|より|で|に|と)は$/u.exec(part.surface);
          const nominalParticle = /^(こと|もの|ため|とき|ところ|よう|はず|わけ)(から|まで|より|は|が|を|に|で|と|へ|も|か)$/u.exec(part.surface);

          if (compoundParticle) {
            const first = compoundParticle[1];
            pushToken(first, partStart, partStart + first.length, true, first);
            pushToken("は", partStart + first.length, partEnd, true, "は");
          } else if (part.surface === "ですが") {
            pushToken("です", partStart, partStart + 2, true, "です");
            pushToken("が", partStart + 2, partEnd, true, "が");
          } else if (nominalParticle) {
            const noun = nominalParticle[1];
            const particle = part.surface.slice(noun.length);
            pushToken(noun, partStart, partStart + noun.length, true, noun);
            pushToken(particle, partStart + noun.length, partEnd, true, particle);
          } else {
            pushToken(part.surface, partStart, partEnd, true, part.reading);
          }
          partStart = partEnd;
        }
      } else {
        pushToken(spanSurface, span.start, span.end, true, span.reading);
      }
      cursor = span.end;
    }

    if (!pushGap(cursor, source.surface.length)) return null;
  } catch {
    return null;
  }

  const merged: RomajiToken[] = [];

  const mergeIntoPrevious = (previous: RomajiToken, current: RomajiToken) => {
    previous.surface += current.surface;
    previous.kana += current.kana;
    previous.end = current.end;
    previous.punctuation = false;
  };

  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    const previous = merged[merged.length - 1];
    const next = tokens[index + 1];
    const adjacent = Boolean(previous && previous.end === token.start);
    const previousIsParticle = previous
      ? ROMAJI_PARTICLES.has(previous.surface)
      : false;
    const currentIsKana = /^[ぁ-ゖァ-ヺー]+$/u.test(token.surface);

    if (token.punctuation) {
      merged.push(token);
      continue;
    }

    // っ di ujung potongan harus menyatu dengan suku kata berikutnya,
    // kalau tidak konsonan gandanya hilang: い + っ + た → itta.
    if (
      adjacent &&
      previous &&
      !previous.punctuation &&
      (/[っッ]$/u.test(previous.surface) || /^[っッ]/u.test(token.surface))
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // Awalan sopan お／ご melekat pada kata berikutnya: お名前 → onamae.
    if (
      adjacent &&
      previous &&
      ["お", "ご"].includes(previous.surface)
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = token.fromRuby;
      continue;
    }

    // Okurigana setelah ruby menempel ke kata dasarnya, kecuali partikel
    // dan honorifik yang harus tetap menjadi unit terpisah.
    if (
      adjacent &&
      previous?.fromRuby &&
      currentIsKana &&
      !ROMAJI_PARTICLES.has(token.surface) &&
      !ROMAJI_HONORIFICS.has(token.surface) &&
      !(token.surface === "なさい" && /(?:おやすみ|お休み)$/u.test(previous.surface)) &&
      // し setelah satu kanji adalah okurigana (話し); setelah gabungan
      // kanji biasanya bagian dari する (勉強して).
      !(token.surface === "し" && previous.surface.length > 1) &&
      !/^(じゃ|だ|だっ|だった|だろう|なら)/u.test(token.surface) &&
      !["です", "でした", "ます", "ました", "ません", "ましょう", "でしょう", "ください"].includes(token.surface)
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // Gabungkan rangkaian kewajiban 「なければ」 yang sering dipecah
    // Intl.Segmenter menjadi な・け・れ・ば. Jika tidak digabung, romaji
    // menjadi "no ma na ke re ba..." alih-alih "nomanakereba...".
    if (
      adjacent &&
      previous &&
      token.surface === "な" &&
      next?.surface === "け" &&
      tokens[index + 2]?.surface === "れ" &&
      tokens[index + 3]?.surface === "ば" &&
      token.end === next.start &&
      next.end === tokens[index + 2]?.start &&
      tokens[index + 2]?.end === tokens[index + 3]?.start &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      mergeIntoPrevious(previous, tokens[index + 2]);
      mergeIntoPrevious(previous, tokens[index + 3]);
      previous.fromRuby = false;
      index += 3;
      continue;
    }

    // Bentuk て setelah okurigana, misalnya 遅れ + て → okurete.
    if (
      adjacent &&
      previous &&
      token.surface === "て" &&
      /[ぁ-ゖァ-ヺー]$/u.test(previous.surface) &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Bentuk sambung する: 勉強 + し + て → benkyou shite.
    if (
      adjacent &&
      previous &&
      previous.surface === "し" &&
      (token.surface === "て" || token.surface === "てい")
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Bentuk しまった／しました: satukan し + まっ + た.
    if (
      adjacent &&
      previous &&
      previous.surface === "し" &&
      (token.surface === "まっ" || token.surface === "ま")
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      (token.surface === "たい" ||
        token.surface === "た" ||
        token.surface === "ない" ||
        token.surface === "なかった" ||
        token.surface === "たら" ||
        (token.surface === "い" &&
          /(?:した|べた|けた|めた|った|いた|みた|びた|りた|きた|えた)$/u.test(previous.surface)))
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Akhiran sopan melekat pada pangkal kata kerja: し + ます → shimasu.
    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      (token.surface === "ます" ||
        token.surface === "ました" ||
        token.surface === "ません" ||
        token.surface === "ましょう" ||
        (token.surface === "ま" &&
          ["した", "せん", "しょう"].includes(next?.surface ?? "")) ||
        (["した", "せん", "しょう"].includes(token.surface) &&
          /ま$/u.test(previous.surface)))
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // ください kadang dibagi oleh Segmenter menjadi くだ + さい.
    if (
      adjacent &&
      previous &&
      previous.surface === "くだ" &&
      token.surface === "さい"
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Bentuk sambung setelah bunyi ん: 読ん + で → yonde.
    if (
      adjacent &&
      previous &&
      ((token.surface === "で" &&
        /ん$/u.test(previous.surface) &&
        next?.surface !== "は") ||
        // 読んだ: ん langsung setelah kanji adalah okurigana kata kerja.
        (token.surface === "だ" && /[\u3400-\u9fff]ん$/u.test(previous.surface)))
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Partikel は／へ／を ditulis sesuai cara bacanya dalam kalimat.
    merged.push({ ...token });
  }

  const output: string[] = [];

  for (const token of merged) {
    if (token.punctuation) {
      const punctuation = token.surface
        .replace(/。/g, ".")
        .replace(/、/g, ",")
        .replace(/！/g, "!")
        .replace(/？/g, "?")
        .replace(/／/g, "/")
        .replace(/[「『]/g, '"')
        .replace(/[」』]/g, '"');

      if (punctuation === "/") {
        output.push("/");
      } else if (punctuation) {
        if (/^[.,!?)]$/u.test(punctuation) && output.length > 0) {
          output[output.length - 1] += punctuation;
        } else {
          output.push(punctuation);
        }
      }
      continue;
    }

    let romanized: string;
    if (token.surface === "こんにちは") {
      romanized = "konnichiwa";
    } else if (token.surface === "こんばんは") {
      romanized = "konbanwa";
    } else if (token.surface === "は") {
      romanized = "wa";
    } else if (token.surface === "へ") {
      romanized = "e";
    } else if (token.surface === "を") {
      romanized = "o";
    } else {
      romanized = kanaToRomaji(token.kana);
    }

    if (romanized) output.push(romanized);
  }

  return output
    .join(" ")
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/\s*\/\s*/g, " / ")
    .replace(/"\s+/g, '"')
    .replace(/\s+"/g, '"')
    .trim();
}


export default function JapaneseReading({
  html,
  children,
  kana: explicitKana,
  romaji: explicitRomaji,
  translation,
  contentClassName = "font-mincho text-lg leading-[2.2] text-[#F1EBDD]",
  kanaClassName = "mt-2 font-mincho text-lg leading-relaxed text-[#D6AD4F]",
  romajiClassName = "mt-1 text-base italic leading-relaxed text-[#A9A398]",
  translationClassName = "mt-3 text-base leading-7 text-[#A3A099]",
  showOriginal = true,
  showKana = true,
  showRomaji = true,
  showTranslation = true,
  showKanaForKanaOnly = false,
  allowIndexFallback = false,
  allowAutomaticRomaji: allowAutomaticRomajiProp,
}: Props) {
  const isIrodoriReadingMode = useIrodoriReadingMode();
  const shouldAllowAutomaticRomaji = allowAutomaticRomajiProp ?? !isIrodoriReadingMode;
  // String biasa juga dapat diberi ruby, tetapi hanya saat fallback bacaan
  // diizinkan. Soal yang menguji bacaan/penulisan kanji tetap menampilkan target
  // tanpa petunjuk otomatis agar jawabannya tidak bocor.
  // Kosakata yang seluruh karakter utamanya berupa kanji dapat memakai
  // bacaan eksplisit dari data kosakata. Ini menjaga variasi kontekstual
  // seperti 何（なに／なん）agar furigana mengikuti entri yang sedang dibaca.
  const explicitWordHtml =
    html === undefined &&
    typeof children === "string" &&
    Boolean(explicitKana?.trim()) &&
    /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/.test(children) &&
    !/[ぁ-ゖァ-ヺー]/.test(children)
      ? `<ruby>${escapeHtmlText(children)}<rt>${escapeHtmlText(explicitKana!.trim())}</rt></ruby>`
      : undefined;

  const sourceHtml = html !== undefined
    ? html
    : explicitWordHtml ??
      (allowIndexFallback && (typeof children === "string" || typeof children === "number")
        ? escapeHtmlText(String(children))
        : undefined);
  const displayHtml = sourceHtml !== undefined && allowIndexFallback
    ? addRubyFromReadingIndex(addRubyFromParentheticalReadings(sourceHtml))
    : sourceHtml;
  const extractedReading = displayHtml !== undefined
    ? extractKanaFromRubyHtml(displayHtml, allowIndexFallback)
    : extractKanaFromReactNode(children, allowIndexFallback);

  const sourceTextForReadingCheck =
    html !== undefined
      ? html
      : getNodeText(children);
  const hasMixedLanguageProse = containsIndonesianProse(sourceTextForReadingCheck);

  const rawKana = explicitKana?.trim() || extractedReading?.kana || "";
  const normalizedKana = rawKana ? toHiragana(rawKana) : "";

  // WanaKana membaca kana secara harfiah. Untuk romaji kalimat, sesuaikan
  // partikel は・へ・を yang dapat dikenali dari batas ruby dan pola umum.
  // Teks Jepang yang ditampilkan tidak diubah; penyesuaian hanya untuk romaji.
  const kanaForRomaji = (() => {
    if (explicitKana?.trim()) return normalizedKana;

    if (displayHtml !== undefined) {
      const particleAwareHtml = displayHtml
        .replace(/<\/ruby>(\s*)は/g, "</ruby>$1わ")
        .replace(/<\/ruby>(\s*)へ/g, "</ruby>$1え")
        .replace(/こんにちは/g, "こんにちわ")
        .replace(/こんばんは/g, "こんばんわ")
        .replace(/を/g, "お");

      return extractKanaFromRubyHtml(particleAwareHtml, allowIndexFallback)?.kana ||
        normalizedKana;
    }

    return getKanaForRomajiFromNode(children, allowIndexFallback) || normalizedKana;
  })();
  const romajiSource =
    displayHtml !== undefined
      ? createRomajiSourceFromHtml(displayHtml, allowIndexFallback)
      : (() => {
          const source: RomajiSource = { surface: "", rubySpans: [] };
          appendRomajiReactNode(
            source,
            allowIndexFallback
              ? renderJapaneseNodeWithRuby(children)
              : children,
            allowIndexFallback
          );
          return source;
        })();
  const segmentedRomaji = romanizeJapaneseSource(romajiSource);
  const fallbackRomaji = kanaForRomaji ? kanaToRomaji(kanaForRomaji) : "";
  // Jika masih ada kanji tanpa bacaan, hasilnya tidak layak ditampilkan;
  // biarkan romaji eksplisit yang dipakai.
  const automaticRomaji =
    segmentedRomaji ??
    (/[\u3400-\u4dbf\u4e00-\u9fff々]/u.test(fallbackRomaji) ? "" : fallbackRomaji);
  // Di luar materi Irodori, hasil otomatis yang memakai ruby/bacaan sumber
  // menjadi sumber utama. Romaji eksplisit hanya menjadi fallback jika
  // pembentukan otomatis tidak menghasilkan teks; Irodori tetap memakai
  // ejaan manual yang telah disiapkan untuk dialog dan materi pelajarannya.
  const romanization = shouldAllowAutomaticRomaji
    ? automaticRomaji || explicitRomaji?.trim() || ""
    : explicitRomaji?.trim() || automaticRomaji;
  const consistentRomajiClassName = [
    ...romajiClassName.split(" ").filter((className) => !className.startsWith("text-[#")),
    "text-[#D9B66D]",
  ].join(" ");
  const showKanaLine = Boolean(
    showKana &&
    !hasMixedLanguageProse &&
    normalizedKana &&
    (explicitKana?.trim() || extractedReading?.hasKanji || showKanaForKanaOnly)
  );
  const hasTranslation = translation !== undefined && translation !== null && translation !== "";

  return (
    <span className="block min-w-0">
      {showOriginal && (
        html !== undefined || displayHtml !== undefined ? (
          <span
            className={
              hasMixedLanguageProse
                ? contentClassName + " irodori-mixed-prose"
                : contentClassName
            }
            dangerouslySetInnerHTML={{
              __html: hasMixedLanguageProse
                ? decorateMixedJapaneseHtml(displayHtml ?? html ?? "")
                : displayHtml ?? html ?? "",
            }}
          />
        ) : (
          <span
            className={
              hasMixedLanguageProse
                ? contentClassName + " irodori-mixed-prose"
                : contentClassName
            }
          >
            {hasMixedLanguageProse
              ? renderMixedLanguageNode(children, allowIndexFallback)
              : allowIndexFallback
                ? renderJapaneseNodeWithRuby(children)
                : children}
          </span>
        )
      )}
      {showKanaLine && (
        <span className={kanaClassName + " block"}>（{normalizedKana}）</span>
      )}
      {showRomaji && !hasMixedLanguageProse && romanization && (
        <span className={consistentRomajiClassName + " block irodori-romaji"}>{romanization}</span>
      )}
      {showTranslation && hasTranslation && (
        <span className={translationClassName + " block"}>{translation}</span>
      )}
    </span>
  );
}