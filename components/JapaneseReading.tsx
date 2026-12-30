"use client";

import { toHiragana } from "wanakana";
import { kanaToRomaji, resolveRomaji, romanizeJapaneseSource, type RomajiSource } from "@/lib/japanese-romaji";
import { cloneElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { addRubyFromParentheticalReadings, addRubyFromReadingIndex, extractKanaFromReactNode, extractKanaFromRubyHtml, segmentTextByReadingIndex } from "@/lib/japanese-text";
import { useIrodoriReadingMode } from "@/components/IrodoriReadingProvider";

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
  /** Otomatis memakai furigana dalam kurung pada teks kecil. */
  rubyDisplay?: "auto" | "over" | "inline";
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

/**
 * Beberapa materi lama menyimpan furigana sebagai string HTML,
 * bukan elemen JSX. Parse hanya tag ruby/rt/rp (dan br), lalu escape seluruh
 * tag lain agar string materi tidak bisa menyisipkan markup aktif.
 * Mendukung tag ruby/rt/rp yang tersimpan sebagai HTML entities, termasuk yang ter-escape dua kali.
 */
function normalizeJapaneseRubyMarkup(value: string): string | undefined {
  const decoded = decodeJapaneseRubyTagEntities(value);

  if (!/<\/?ruby\b|<\/?rt\b/i.test(decoded)) return undefined;

  const tokens = decoded.match(/<\/?ruby\b[^>]*>|<\/?rt\b[^>]*>|<\/?rp\b[^>]*>|<br\s*\/?\s*>|<[^>]*>|[^<]+|</gi) ?? [];
  let rubyDepth = 0;
  let rtDepth = 0;
  let rpDepth = 0;
  let normalized = "";

  for (const token of tokens) {
    if (/^<ruby\b/i.test(token)) {
      rubyDepth += 1;
      normalized += "<ruby>";
    } else if (/^<\/ruby\s*>/i.test(token)) {
      if (rubyDepth === 0 || rtDepth > 0 || rpDepth > 0) return undefined;
      rubyDepth -= 1;
      normalized += "</ruby>";
    } else if (/^<rt\b/i.test(token)) {
      if (rubyDepth === 0 || rtDepth > 0 || rpDepth > 0) return undefined;
      rtDepth += 1;
      normalized += "<rt>";
    } else if (/^<\/rt\s*>/i.test(token)) {
      if (rtDepth === 0) return undefined;
      rtDepth -= 1;
      normalized += "</rt>";
    } else if (/^<rp\b/i.test(token)) {
      if (rubyDepth === 0 || rtDepth > 0 || rpDepth > 0) return undefined;
      rpDepth += 1;
      normalized += "<rp>";
    } else if (/^<\/rp\s*>/i.test(token)) {
      if (rpDepth === 0) return undefined;
      rpDepth -= 1;
      normalized += "</rp>";
    } else if (/^<br\s*\/?\s*>$/i.test(token)) {
      normalized += "<br />";
    } else if (token.startsWith("<")) {
      normalized += escapeHtmlText(token);
    } else {
      normalized += token;
    }
  }

  if (rubyDepth !== 0 || rtDepth !== 0 || rpDepth !== 0) return undefined;
  return normalized;
}

/**
 * Tag ruby/rt pada HTML lama bisa disimpan sebagai HTML entities,
 * termasuk ketika markup tersebut ter-escape dua kali.
 */
function decodeJapaneseRubyTagEntities(value: string): string {
  const normalizeTag = (_match: string, closing: string, tag: string) =>
    closing ? "</" + tag.toLowerCase() + ">" : "<" + tag.toLowerCase() + ">";

  return value
    // Named entities: &lt;ruby&gt;, including values escaped more than once.
    .replace(
      /&(?:amp;)*lt;(\/?)\s*(ruby|rt|rp)\b[\s\S]*?&(?:amp;)*gt;/gi,
      normalizeTag
    )
    // Decimal/hex entities: &#60;ruby&#62; and &#x3C;ruby&#x3E;.
    .replace(
      /&(?:amp;)*#(?:0*60|x0*3c);(\/?)\s*(ruby|rt|rp)\b[\s\S]*?&(?:amp;)*#(?:0*62|x0*3e);/gi,
      normalizeTag
    );
}

/**
 * Sebagian data dialog menyimpan markup ruby sebagai teks di dalam Fragment
 * atau elemen JSX. Normalisasi text node yang berisi ruby tanpa mengubah
 * elemen ruby/rt yang memang sudah berupa JSX.
 */
function normalizeJapaneseRubyReactNode(
  node: ReactNode,
  keyPrefix = "japanese-ruby"
): ReactNode {
  if (typeof node === "string") {
    const normalized = normalizeJapaneseRubyMarkup(node);
    return normalized === undefined
      ? node
      : <span key={keyPrefix} dangerouslySetInnerHTML={{ __html: normalized }} />;
  }

  if (Array.isArray(node)) {
    return node.map((child, index) =>
      normalizeJapaneseRubyReactNode(child, keyPrefix + "-" + index)
    );
  }

  if (!isValidElement(node)) return node;

  const element = node as ReactElement<{
    children?: ReactNode;
    dangerouslySetInnerHTML?: unknown;
  }>;

  if (
    element.type === "ruby" ||
    element.type === "rt" ||
    element.type === "rp" ||
    element.props.dangerouslySetInnerHTML
  ) {
    return node;
  }

  return cloneElement(
    element,
    { key: element.key ?? keyPrefix },
    normalizeJapaneseRubyReactNode(
      element.props.children,
      keyPrefix + "-child"
    )
  );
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
// Sertakan tanda kurung agar bentuk 漢字（かんじ） tetap berada dalam satu segmen.
const JAPANESE_INLINE_SPLIT_PATTERN = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶー（）()]+)/gu;

function renderMixedJapaneseText(
  value: string,
  keyPrefix: string,
  allowIndexFallback: boolean
): ReactNode[] {
  return value.split(JAPANESE_INLINE_SPLIT_PATTERN).map((part, index) => {
    if (!JAPANESE_INLINE_PATTERN.test(part)) return part;

    // Bacaan eksplisit dari data tetap ditampilkan. Yang dibatasi oleh
    // allowIndexFallback hanya tebakan bacaan dari indeks otomatis.
    const parentheticalRuby = addRubyFromParentheticalReadings(
      escapeHtmlText(part)
    );
    if (/<span class="furigana-parenthetical-reading">/.test(parentheticalRuby)) {
      return (
        <span
          key={keyPrefix + "-" + index}
          className="irodori-mixed-japanese"
          lang="ja"
          dangerouslySetInnerHTML={{ __html: parentheticalRuby }}
        />
      );
    }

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

function renderJapaneseNodeWithRuby(
  node: ReactNode,
  keyPrefix = "reading",
  allowIndexFallback = true
): ReactNode {
  if (typeof node === "string") {
    const parentheticalRuby = addRubyFromParentheticalReadings(
      escapeHtmlText(node)
    );
    if (/<span class="furigana-parenthetical-reading">/.test(parentheticalRuby)) {
      return (
        <span
          key={keyPrefix}
          dangerouslySetInnerHTML={{ __html: parentheticalRuby }}
        />
      );
    }

    // Bacaan eksplisit tetap ditampilkan, tetapi indeks otomatis tidak boleh
    // membocorkan petunjuk pada soal yang memang menguji kanji.
    if (!allowIndexFallback) return node;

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
    return node.map((child, index) =>
      renderJapaneseNodeWithRuby(child, keyPrefix + "-" + index, allowIndexFallback)
    );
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
    renderJapaneseNodeWithRuby(element.props.children, keyPrefix, allowIndexFallback)
  );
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




export function IrodoriRubyText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const isIrodoriReading = useIrodoriReadingMode();
  const normalizedChildren = isIrodoriReading
    ? normalizeJapaneseRubyReactNode(children)
    : children;
  // Teks Irodori juga dapat menyimpan bacaan sebagai tanda kurung biasa.
  // Jalankan renderer yang sama dengan fallback bacaan aktif agar hasilnya
  // konsisten dengan JapaneseReading, termasuk pada teks campuran Indonesia-Jepang.
  const renderedChildren = isIrodoriReading
    ? renderMixedLanguageNode(normalizedChildren, true, "irodori-ruby-text")
    : normalizedChildren;

  return (
    <span className={[className, isIrodoriReading ? "furigana-inline" : ""].filter(Boolean).join(" ")}>
      {renderedChildren}
    </span>
  );
}

function isCompactJapaneseText(className: string): boolean {
  if (/(?:^|\s)inline(?:\s|$)/.test(className)) return true;
  if (/(?:^|\s)text-(?:xs|sm)(?:\s|$)/.test(className)) return true;

  return [...className.matchAll(/(?:^|\s)text-\[(\d+(?:\.\d+)?)(px|rem)\](?=\s|$)/g)]
    .some((match) => {
      const size = Number(match[1]);
      return match[2] === "px" ? size <= 14 : size <= 0.875;
    });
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
  rubyDisplay = "auto",
}: Props) {
  const shouldAllowAutomaticRomaji = allowAutomaticRomajiProp ?? true;
  // Sebagian data kosakata menyimpan "kana · romaji" pada satu string bacaan.
  // Pisahkan agar kana tidak ikut tampil di baris romaji.
  const mixedRomaji = (() => {
    const raw = explicitRomaji?.trim();
    if (!raw || explicitKana?.trim() || !/[·•]/.test(raw)) return null;
    const [first, ...rest] = raw.split(/\s*[·•]\s*/);
    const kanaPart = (first ?? "").trim();
    const romajiPart = rest.join(" · ").trim();
    if (!kanaPart || !romajiPart) return null;
    if (!/^[ぁ-ゖァ-ヺー〜～・（）()、。\s]+$/u.test(kanaPart)) return null;
    return { kana: kanaPart, romaji: romajiPart };
  })();
  const effectiveKana = explicitKana ?? mixedRomaji?.kana;
  const effectiveRomaji = mixedRomaji?.romaji ?? explicitRomaji;
  const useInlineFurigana =
    rubyDisplay === "inline" ||
    (rubyDisplay === "auto" && isCompactJapaneseText(contentClassName));
  const furiganaDisplayClassName = useInlineFurigana ? " furigana-inline" : "";
  // String biasa juga dapat diberi ruby, tetapi hanya saat fallback bacaan
  // diizinkan. Soal yang menguji bacaan/penulisan kanji tetap menampilkan target
  // tanpa petunjuk otomatis agar jawabannya tidak bocor.
  // Kosakata yang seluruh karakter utamanya berupa kanji dapat memakai
  // bacaan eksplisit dari data kosakata. Ini menjaga variasi kontekstual
  // seperti 何（なに／なん）agar furigana mengikuti entri yang sedang dibaca.
  const explicitWordHtml =
    html === undefined &&
    typeof children === "string" &&
    Boolean(effectiveKana?.trim()) &&
    /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ]/.test(children) &&
    !/[ぁ-ゖァ-ヺー]/.test(children)
      ? `<ruby>${escapeHtmlText(children)}<rt>${escapeHtmlText(effectiveKana!.trim())}</rt></ruby>`
      : undefined;

  // Markup furigana merupakan format data bersama, jadi normalisasi berlaku
  // di semua halaman yang memakai JapaneseReading, bukan hanya Irodori.
  const rubySafeHtml =
    html !== undefined
      ? decodeJapaneseRubyTagEntities(html)
      : undefined;
  const rubyMarkupHtml =
    typeof children === "string"
      ? normalizeJapaneseRubyMarkup(children)
      : undefined;
  const rubyNode =
    typeof children !== "string"
      ? normalizeJapaneseRubyReactNode(children)
      : children;
  const sourceHtml = html !== undefined
    ? rubySafeHtml ?? html
    : explicitWordHtml ??
      rubyMarkupHtml ??
      (allowIndexFallback && (typeof children === "string" || typeof children === "number")
        ? escapeHtmlText(String(children))
        : undefined);
  // Bacaan yang memang ditulis eksplisit dalam tanda kurung adalah bagian
  // dari data sumber, bukan tebakan fallback. Ubah ke ruby di semua halaman;
  // indeks bacaan otomatis tetap dibatasi oleh allowIndexFallback.
  const displayHtml = sourceHtml !== undefined
    ? allowIndexFallback
      ? addRubyFromReadingIndex(addRubyFromParentheticalReadings(sourceHtml))
      : addRubyFromParentheticalReadings(sourceHtml)
    : sourceHtml;
  const extractedReading = displayHtml !== undefined
    ? extractKanaFromRubyHtml(displayHtml, allowIndexFallback)
    : extractKanaFromReactNode(children, allowIndexFallback);

  const sourceTextForReadingCheck =
    html !== undefined
      ? html
      : getNodeText(children);
  const hasMixedLanguageProse = containsIndonesianProse(sourceTextForReadingCheck);

  const rawKana = effectiveKana?.trim() || extractedReading?.kana || "";
  const normalizedKana = rawKana ? toHiragana(rawKana) : "";

  // WanaKana membaca kana secara harfiah. Untuk romaji kalimat, sesuaikan
  // partikel は・へ・を yang dapat dikenali dari batas ruby dan pola umum.
  // Teks Jepang yang ditampilkan tidak diubah; penyesuaian hanya untuk romaji.
  const kanaForRomaji = (() => {
    if (effectiveKana?.trim()) return normalizedKana;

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
  // Romaji manual yang sudah dikurasi menjadi sumber utama;
  // hasil otomatis dari furigana menjadi fallback bila data manual kosong.
  const romanization = resolveRomaji(
    effectiveRomaji,
    automaticRomaji,
    shouldAllowAutomaticRomaji,
  );
  const consistentRomajiClassName = [
    ...romajiClassName.split(" ").filter((className) => !className.startsWith("text-[#")),
    "text-[#D9B66D]",
  ].join(" ");
  const showKanaLine = Boolean(
    showKana &&
    !hasMixedLanguageProse &&
    normalizedKana &&
    (effectiveKana?.trim() || extractedReading?.hasKanji || showKanaForKanaOnly)
  );
  const hasTranslation = translation !== undefined && translation !== null && translation !== "";
  const normalizedTranslation = normalizeJapaneseRubyReactNode(
    translation,
    "japanese-reading-translation"
  );

  return (
    <span className="block min-w-0">
      {showOriginal && (
        html !== undefined || displayHtml !== undefined ? (
          <span
            className={
              (hasMixedLanguageProse
                ? contentClassName + " irodori-mixed-prose"
                : contentClassName) + furiganaDisplayClassName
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
              (hasMixedLanguageProse
                ? contentClassName + " irodori-mixed-prose"
                : contentClassName) + furiganaDisplayClassName
            }
          >
            {hasMixedLanguageProse
              ? renderMixedLanguageNode(rubyNode, allowIndexFallback)
              : renderJapaneseNodeWithRuby(rubyNode, "reading", allowIndexFallback)}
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
        <span className={translationClassName + " block" + furiganaDisplayClassName}>{normalizedTranslation}</span>
      )}
    </span>
  );
}