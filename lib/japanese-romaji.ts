import { toHiragana, toRomaji } from "wanakana";

export interface RomajiRubySpan {
  start: number;
  end: number;
  reading: string;
}

export interface RomajiSource {
  surface: string;
  rubySpans: RomajiRubySpan[];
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
  "から", "まで", "より", "しか", "だけ", "ほど", "くらい", "ぐらい", "ばかり", "さえ", "ずつ", "など", "として", "って", "ので", "とか", "こそ", "でも",
]);

// Nomina/frasa yang sering mengikuti verba tetapi bukan okurigana.
// Jangan tempelkan こと／たび／べき ke kata kerja sebelumnya.
// Compound postpositions that begin with に must keep に as its own romaji unit:
// 日本語について -> nihongo ni tsuite; 先生に対して -> sensei ni taishite.
const ROMAJI_NI_COMPOUND_PARTICLES = new Set([
  "ついて", "とって", "よって", "よる", "対して", "対する", "関して", "関する",
  "おいて", "おける", "つれて", "わたって", "わたる",
  // Batas partikel に harus tetap terlihat sebelum ungkapan tata bahasa:
  // に際して → ni saishite; にあたって → ni atatte.
  "際して", "際し", "あたって", "あたり", "応じて", "応じた",
  "基づいて", "基づき", "伴って", "伴い", "向けて", "沿って",
  "比べて", "加えて",
]);

const ROMAJI_NON_OKURIGANA_TOKENS = new Set([
  "こと", "もの", "ため", "とき", "ところ", "よう", "はず", "わけ",
  "たび", "べき", "ございます", "ございません",
]);

const ROMAJI_OKURIGANA_K_VERB_ROOTS = new Set([
  "書", "働", "行", "聞", "動", "開", "分", "泣", "描",
]);
const ROMAJI_OKURIGANA_G_VERB_ROOT_READINGS: Record<string, Set<string>> = {
  "急": new Set(["いそ"]),
  "泳": new Set(["およ"]),
  "下": new Set(["さ"]),
  "曲": new Set(["ま"]),
  "騒": new Set(["さわ"]),
  "上": new Set(["あ"]),
  "広": new Set(["ひろ"]),
};
const ROMAJI_OKURIGANA_KA_ADJECTIVE_ROOT_READINGS: Record<string, Set<string>> = {
  "静": new Set(["しず"]),
};
const ROMAJI_INDEFINITE_KA_NOUNS = new Set(["何", "誰"]);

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

  // A ruby span without explicit spaces normally represents one lexical
  // word. Do not split compounds such as 誕生日 into artificial fragments.
  if (!/\s/u.test(surface)) return null;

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

  // Jika jumlah potongan tulisan dan bacaan tidak sejajar, pertahankan
  // seluruh ruby sebagai satu unit leksikal. Ini lebih aman daripada menebak
  // pembagian bacaan kanji tanpa kecocokan posisi yang pasti.
  return null;
}

/** Pilih transkripsi manual yang sudah dikurasi; otomatis menjadi fallback. */
export function resolveRomaji(
  explicitRomaji: string | undefined,
  automaticRomaji: string | null | undefined,
  allowAutomaticRomaji = true,
): string {
  const explicit = explicitRomaji?.trim();
  const automatic = automaticRomaji?.trim();

  // Transkripsi manual yang sudah dikurasi menjadi sumber utama.
  // Hasil otomatis hanya dipakai saat romaji manual kosong dan fallback diizinkan.
  if (explicit) return explicit;
  if (allowAutomaticRomaji && automatic) return automatic;
  return "";
}

// Romanisasi satu potongan kana. Katakana digeser ke hiragana secara manual
// dan ー diganti vokal sebelumnya, supaya コーヒー → "koohii", げーむ → "geemu",
// serta huruf Latin (mis. "CD") tidak ikut diubah menjadi kana.
const ROMAJI_FOREIGN_KANA_DIGRAPHS: Record<string, string> = {
  "うぃ": "wi", "うぇ": "we", "うぉ": "wo",
  "いぇ": "ye",
  "くぁ": "kwa", "くぃ": "kwi", "くぇ": "kwe", "くぉ": "kwo",
  "ぐぁ": "gwa", "ぐぃ": "gwi", "ぐぇ": "gwe", "ぐぉ": "gwo",
  "しぇ": "she", "じぇ": "je", "ちぇ": "che",
  "つぁ": "tsa", "つぃ": "tsi", "つぇ": "tse", "つぉ": "tso",
  "てぃ": "ti", "でぃ": "di", "とぅ": "tu", "どぅ": "du",
  "ふぁ": "fa", "ふぃ": "fi", "ふぇ": "fe", "ふぉ": "fo", "ふゅ": "fyu",
};

export function kanaToRomaji(source: string): string {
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

  // WanaKana's basic transliteration can spell foreign small-kana pairs
  // literally (てぃ → tei). Handle those pairs with their conventional
  // loanword romanization (ティー → tii) without changing ordinary てい.
  let result = "";
  let kanaChunk = "";
  for (let index = 0; index < hiragana.length; index += 1) {
    const pair = hiragana.slice(index, index + 2);
    const foreignSpelling = ROMAJI_FOREIGN_KANA_DIGRAPHS[pair];
    if (foreignSpelling) {
      result += toRomaji(kanaChunk) + foreignSpelling;
      kanaChunk = "";
      index += 1;
    } else {
      kanaChunk += hiragana[index];
    }
  }

  return (result + toRomaji(kanaChunk)).replace(/shutchou/gu, "shucchou");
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

type ProcessedRomajiRubySpan = RomajiRubySpan & { atomic: boolean };

// UniDic/Intl.Segmenter can split some established Fude vocabulary across
// adjacent word segments even though the full reading is one lexical unit.
const ROMAJI_FORCED_COMPOUND_SURFACES = [
  // 来るは不規則動詞。漢字の語幹と送り仮名を一つの活用語として扱う。
  "来させられる",
  "来ませんでした",
  "来なかった",
  "来なければ",
  "来られます",
  "来られる",
  "来させる",
  "来ません",
  "来ました",
  "来ます",
  "来ない",
  "来よう",
  "来れば",
  "来て",
  "来た",
  "来い",
  "来る",
  "何階",
  "何曜日",
  "今日中",
  "十歳",
  "誕生日",
  "間に合",
  "間に 合",
  "読みやすかった",
  "書きやすかった",
  "読み方",
  "使い方",
  "書き方",
  "行き方",
  "作り方",
  "仕方",
  "基づいて",
  "明るさ",
  "基づいた",
  "基づき",
  "基づかない",
  "基づかず",
  "基づけば",
  "飛び出",
  "飛び出した",
  "一回",
  "会社員",
  "旅行会社",
  "普通形",
  // 分かる harus diperlakukan sebagai satu akar verba sebelum akhiran ません／ます.
  "分かり",
  "分かりやすい",
  "分かりやすく",
  "分かりやすくない",
  "分かりにくい",
  "分かりにくく",
  "分かりにくかった",
  "開きます",
  "市場",
  "非常口",
  "降ります",
  "富士山",
  "学生証",
  "駐車場",
  "自動販売機",
  "ブラジル人",
  "インドネシア人",
  "アメリカ人",
];

function groupRubySpansByLexicalWord(
  source: RomajiSource,
  segmenter: JapaneseIntlSegmenter
): ProcessedRomajiRubySpan[] {
  const originalSpans = source.rubySpans
    .filter(
      (span) =>
        span.start >= 0 &&
        span.end <= source.surface.length &&
        span.end > span.start
    )
    .sort((a, b) => a.start - b.start);

  const ranges = Array.from(segmenter.segment(source.surface))
    .filter((part) => /\S/u.test(part.segment))
    .map((part) => ({
      start: part.index,
      end: part.index + part.segment.length,
    }));

  for (const compound of ROMAJI_FORCED_COMPOUND_SURFACES) {
    let searchFrom = 0;
    while (searchFrom < source.surface.length) {
      const start = source.surface.indexOf(compound, searchFrom);
      if (start < 0) break;
      ranges.push({ start, end: start + compound.length });
      searchFrom = start + compound.length;
    }
  }

  // Prefer a longer Fude lexical compound over smaller Segmenter fragments
  // beginning at the same position.
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);

  const consumed = new Set<number>();
  const grouped: ProcessedRomajiRubySpan[] = [];

  for (const range of ranges) {
    const rangeSurface = source.surface.slice(range.start, range.end);
    // Biarkan に + compound postposition diproses sebagai dua unit romaji.
    // Ini juga mencegah ruby pada 対／関 menyerap に ke dalam satu token.
    if (
      rangeSurface.startsWith("に") &&
      ROMAJI_NI_COMPOUND_PARTICLES.has(rangeSurface.slice(1))
    ) {
      continue;
    }
    // Jangan satukan partikel dengan kata/frasa sesudahnya menjadi satu ruby
    // atomik. Contoh: を通して harus tetap "o tooshite", bukan "wotooshite".
    if (/^(?:を|に|で|と|へ|も|は|が)(?:通して|通じて|よって|には|なければ)/u.test(rangeSurface)) {
      continue;
    }

    const overlappingRuby = originalSpans.filter(
      (span) => span.start < range.end && span.end > range.start
    );
    const lastRuby = overlappingRuby[overlappingRuby.length - 1];
    const trailingKana = lastRuby
      ? source.surface.slice(lastRuby.end, range.end)
      : "";
    // Ruby + partikel yang terbaca satu token oleh Intl.Segmenter tetap
    // harus dipisah: 先に → saki ni, 私は → watashi wa, 静か → shizuka.
    if (
      overlappingRuby.length > 0 &&
      trailingKana &&
      ROMAJI_PARTICLES.has(trailingKana)
    ) {
      continue;
    }

    const overlaps = originalSpans
      .map((span, index) => ({ span, index }))
      .filter(
        ({ span }) =>
          span.start < range.end && span.end > range.start
      );

    if (
      overlaps.length === 0 ||
      overlaps.some(
        ({ span, index }) =>
          consumed.has(index) ||
          span.start < range.start ||
          span.end > range.end
      )
    ) {
      continue;
    }

    const reading = getRomajiReadingForRange(
      source,
      range.start,
      range.end
    );
    if (reading === null) continue;

    // 国名カタカナ + 人 selalu dibaca じん (アメリカ人 → amerikajin),
    // bukan mengikuti bacaan umum 人 (ひと).
    const nationalityReading = /^[ァ-ヶー]+人$/u.test(rangeSurface)
      ? toHiragana(rangeSurface.slice(0, -1)) + "じん"
      : null;

    const lexicalReading = nationalityReading ??
      (ROMAJI_FORCED_COMPOUND_SURFACES.includes(rangeSurface)
        ? reading.replace(/\s+/gu, "")
        : reading);

    overlaps.forEach(({ index }) => consumed.add(index));
    grouped.push({
      start: range.start,
      end: range.end,
      reading: lexicalReading,
      atomic: true,
    });
  }

  for (const [index, span] of originalSpans.entries()) {
    if (!consumed.has(index)) {
      grouped.push({ ...span, atomic: false });
    }
  }

  return grouped.sort((a, b) => a.start - b.start || b.end - a.end);
}

export function romanizeJapaneseSource(source: RomajiSource): string | null {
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

      // Pola 〜ずにはいられない／〜ずにはいられません:
      // Segmenter dapat memecahnya menjadi はい・ら・れ・ま・せん・でした.
      // Setelah partikel に, pisahkan は dan satukan いられ... sebagai verba.
      const previousToken = tokens[tokens.length - 1];
      if (
        previousToken?.surface === "に" &&
        previousToken.end === tokenStart
      ) {
        const rawTail = raw.slice(index).map((item) => item.segment).join("");
        const forms = [
          { suffix: "ませんでした", verb: "いられません", tail: "でした" },
          { suffix: "ません", verb: "いられません", tail: "" },
          { suffix: "なかった", verb: "いられなかった", tail: "" },
          { suffix: "ない", verb: "いられない", tail: "" },
          { suffix: "ました", verb: "いられました", tail: "" },
          { suffix: "ます", verb: "いられます", tail: "" },
          { suffix: "る", verb: "いられる", tail: "" },
        ];
        const matchedForm = forms.find((form) =>
          rawTail.startsWith("はいられ" + form.suffix)
        );

        if (matchedForm) {
          const wholeSurface = "は" + matchedForm.verb + matchedForm.tail;
          const wholeEnd = tokenStart + wholeSurface.length;
          pushToken("は", tokenStart, tokenStart + 1);
          const verbEnd = tokenStart + 1 + matchedForm.verb.length;
          pushToken(matchedForm.verb, tokenStart + 1, verbEnd);
          if (matchedForm.tail) {
            pushToken(matchedForm.tail, verbEnd, wholeEnd);
          }

          let consumedLength = 0;
          let consumedSegments = 0;
          while (index + consumedSegments < raw.length && consumedLength < wholeSurface.length) {
            consumedLength += raw[index + consumedSegments].segment.length;
            consumedSegments += 1;
          }
          if (consumedLength === wholeSurface.length) {
            index += consumedSegments - 1;
            continue;
          }
        }
      }

      // Segmenter membaca 〜てはいけない sebagai はい・け・ない.
      // Pisahkan は sebagai partikel "wa", lalu gabungkan sisa いけない.
      if (
        surface === "はい" &&
        raw[index + 1]?.segment === "け" &&
        raw[index + 2]?.segment === "ない"
      ) {
        const last = raw[index + 2];
        pushToken("は", tokenStart, tokenStart + 1);
        pushToken("いけない", tokenStart + 1, start + last.index + last.segment.length);
        index += 2;
        continue;
      }
      if (
        surface === "はい" &&
        raw[index + 1]?.segment === "け" &&
        raw[index + 2]?.segment === "ま" &&
        raw[index + 3]?.segment === "せん"
      ) {
        const last = raw[index + 3];
        pushToken("は", tokenStart, tokenStart + 1);
        pushToken("いけません", tokenStart + 1, start + last.index + last.segment.length);
        index += 3;
        continue;
      }

      // N + すると terdiri dari nomina/verba suru + partikel kutipan と.
      // Contoh: 出張すると → shucchou suru to, bukan shucchousuruto.
      if (
        surface === "すると" &&
        tokens[tokens.length - 1]?.end === tokenStart
      ) {
        pushToken("する", tokenStart, tokenStart + 2);
        pushToken("と", tokenStart + 2, tokenEnd);
        continue;
      }

      // にかかわらず: Intl.Segmenter dapat memecah akhiran menjadi
      // に・か・かわら・ず. Pertahankan pola sebagai "ni kakawarazu".
      if (
        surface === "に" &&
        raw[index + 1]?.segment === "か" &&
        raw[index + 2]?.segment === "かわら" &&
        raw[index + 3]?.segment === "ず"
      ) {
        const firstSuffix = raw[index + 1];
        const lastSuffix = raw[index + 3];
        pushToken("に", tokenStart, tokenEnd);
        pushToken(
          "かかわらず",
          start + firstSuffix.index,
          start + lastSuffix.index + lastSuffix.segment.length
        );
        index += 3;
        continue;
      }

      // 「だからこそ」は一語として結合せず、だから／こそを分ける。
      if (surface === "だからこそ") {
        pushToken("だから", tokenStart, tokenStart + 3);
        pushToken("こそ", tokenStart + 3, tokenEnd);
        continue;
      }

      // 「にもかかわらず」は に／も／かかわらず の境界を保つ。
      if (surface === "にもかかわらず") {
        pushToken("に", tokenStart, tokenStart + 1);
        pushToken("も", tokenStart + 1, tokenStart + 2);
        pushToken("かかわらず", tokenStart + 2, tokenEnd);
        continue;
      }

      // 「にし + て／ます／といて」は に + し。ようにしています／にしては／Mにします などに対応。
      if (
        surface === "にし" &&
        [
          "て", "ては", "ます", "ました", "ません", "ましょう", "た", "たら", "ない", "なく",
          "とい", "といて", "とく", "といた",
        ].includes(raw[index + 1]?.segment ?? "")
      ) {
        pushToken("に", tokenStart, tokenStart + 1);
        pushToken("し", tokenStart + 1, tokenEnd);
        continue;
      }

      // 「とい + って／えば」は と + いって／いえば。
      if (surface === "とい" && ["って", "えば", "った"].includes(raw[index + 1]?.segment ?? "")) {
        pushToken("と", tokenStart, tokenStart + 1);
        pushToken("い", tokenStart + 1, tokenEnd);
        continue;
      }

      // 「とともに」は と／とも／に の3単位を保つ。
      if (surface === "とともに") {
        pushToken("と", tokenStart, tokenStart + 1);
        pushToken("とも", tokenStart + 1, tokenStart + 3);
        pushToken("に", tokenStart + 3, tokenEnd);
        continue;
      }

      // Pisahkan に dari compound postposition yang kadang dianggap satu token.
      // Contoh: 日本語について -> nihongo ni tsuite; 私にとって -> watashi ni totte.
      const niCompoundSuffix = surface.startsWith("に")
        ? surface.slice(1)
        : "";
      if (ROMAJI_NI_COMPOUND_PARTICLES.has(niCompoundSuffix)) {
        pushToken("に", tokenStart, tokenStart + 1);
        pushToken(niCompoundSuffix, tokenStart + 1, tokenEnd);
        continue;
      }

      // Kana-only vocabulary and endings that Intl.Segmenter splits into
      // particle-shaped mora: ひ・ら・が・な, よ・か・っ・た, と・たん.
      if (
        surface === "ひ" &&
        raw[index + 1]?.segment === "ら" &&
        raw[index + 2]?.segment === "が" &&
        raw[index + 3]?.segment === "な"
      ) {
        const last = raw[index + 3];
        pushToken("ひらがな", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }
      if (
        surface === "よ" &&
        raw[index + 1]?.segment === "か" &&
        raw[index + 2]?.segment === "っ" &&
        raw[index + 3]?.segment === "た"
      ) {
        const last = raw[index + 3];
        pushToken("よかった", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }
      if (
        surface === "か" &&
        raw[index + 1]?.segment === "っ" &&
        raw[index + 2]?.segment === "た" &&
        source.rubySpans.some((span) => span.end === tokenStart)
      ) {
        const last = raw[index + 2];
        pushToken("かった", tokenStart, start + last.index + last.segment.length);
        index += 2;
        continue;
      }
      if (
        surface === "しか" &&
        raw[index + 1]?.segment === "っ" &&
        raw[index + 2]?.segment === "た" &&
        source.rubySpans.some((span) => span.end === tokenStart)
      ) {
        const last = raw[index + 2];
        pushToken("しかった", tokenStart, start + last.index + last.segment.length);
        index += 2;
        continue;
      }
      // 読みやすかった／書きやすかった: in the source, ruby may cover
      // only 読／書 while the okurigana み／き is a separate kana token.
      if (
        /^[ぁ-ゖ]$/u.test(surface) &&
        raw[index + 1]?.segment === "や" &&
        raw[index + 2]?.segment === "すか" &&
        raw[index + 3]?.segment === "っ" &&
        raw[index + 4]?.segment === "た" &&
        source.rubySpans.some((span) =>
          span.end === tokenStart &&
          /^(?:よ|か|つか|かき)$/u.test(toHiragana(span.reading))
        )
      ) {
        const last = raw[index + 4];
        pushToken(surface + "やすかった", tokenStart, start + last.index + last.segment.length);
        index += 4;
        continue;
      }

      // Also support the form where ruby already includes the ます-stem.
      if (
        surface === "や" &&
        raw[index + 1]?.segment === "すか" &&
        raw[index + 2]?.segment === "っ" &&
        raw[index + 3]?.segment === "た" &&
        source.rubySpans.some((span) => span.end === tokenStart)
      ) {
        const last = raw[index + 3];
        pushToken("やすかった", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }
      if (surface === "と" && raw[index + 1]?.segment === "たん") {
        const next = raw[index + 1];
        pushToken("とたん", tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }
      if (
        surface === "な" &&
        raw[index + 1]?.segment === "れ" &&
        raw[index + 2]?.segment === "ば"
      ) {
        const last = raw[index + 2];
        pushToken("なれば", tokenStart, start + last.index + last.segment.length);
        index += 2;
        continue;
      }
      if (
        surface === "よ" &&
        raw[index + 1]?.segment === "け" &&
        raw[index + 2]?.segment === "れ" &&
        raw[index + 3]?.segment === "ば"
      ) {
        const last = raw[index + 3];
        pushToken("よければ", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }
      if (
        surface === "い" &&
        raw[index + 1]?.segment === "た" &&
        raw[index + 2]?.segment === "だけ" &&
        raw[index + 3]?.segment === "ま" &&
        raw[index + 4]?.segment === "せん"
      ) {
        const last = raw[index + 4];
        pushToken("いただけません", tokenStart, start + last.index + last.segment.length);
        index += 4;
        continue;
      }
      if (
        surface === "や" &&
        raw[index + 1]?.segment === "り" &&
        ["ます", "ま", "る"].includes(raw[index + 2]?.segment ?? "")
      ) {
        const next = raw[index + 1];
        pushToken("やり", tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // Segmenter kadang menempelkan partikel は ke kata tanya berikutnya:
      // には・はだれ → に・は・だれ. Pisahkan agar は terbaca wa.
      const haParticleWord = /^は(だれ|どなた|どこ|どれ|どちら|いつ|なに|なん|どう|どんな|どの|いくら|どうして|なんで|だれか|なにか)$/u.exec(surface);
      if (
        haParticleWord &&
        tokens.length > 0 &&
        tokens[tokens.length - 1].end === tokenStart
      ) {
        pushToken("は", tokenStart, tokenStart + 1);
        pushToken(haParticleWord[1], tokenStart + 1, tokenEnd);
        continue;
      }

      // おいしそうです: Segmenter memecah おい + しそう.
      if (
        surface === "おい" &&
        raw[index + 1] &&
        /^し(?:そう|すぎ|さ|かった|く|い)/u.test(raw[index + 1].segment)
      ) {
        const next = raw[index + 1];
        pushToken(surface + next.segment, tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // はし／はしれ di awal klausa adalah kata leksikal (hashi/hashire),
      // bukan partikel topik wa + kata berikutnya. Tanda kutip/tanda kurung
      // penutup bukan awal klausa: 「禁煙」はたばこ → wa tabako.
      const precedingToken = tokens[tokens.length - 1];
      const precedingIsClosingMark =
        precedingToken?.punctuation === true &&
        /^[」』）)"”’\]]+$/u.test(precedingToken.surface);
      if (
        surface === "は" &&
        (!precedingToken || (precedingToken.punctuation && !precedingIsClosingMark)) &&
        raw[index + 1] &&
        /^[ぁ-ゖァ-ヺー]+$/u.test(raw[index + 1].segment) &&
        tokenEnd === start + raw[index + 1].index
      ) {
        const next = raw[index + 1];
        pushToken("は" + next.segment, tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // もらう／もらいます／もらいました: も adalah awal verba,
      // bukan partikel "juga".
      if (surface === "も" && raw[index + 1]?.segment === "ら") {
        const next = raw[index + 1];
        const after = raw[index + 2];
        const afterAfter = raw[index + 3];
        if (after?.segment === "いま") {
          pushToken("もらいま", tokenStart, start + after.index + after.segment.length);
          index += 2;
          continue;
        }
        if (after?.segment === "い" && afterAfter?.segment === "ます") {
          pushToken("もらい", tokenStart, start + after.index + after.segment.length);
          index += 2;
          continue;
        }
        if (after?.segment === "う") {
          pushToken("もらう", tokenStart, start + after.index + after.segment.length);
          index += 2;
          continue;
        }
        if (after?.segment === "い") {
          pushToken("もらい", tokenStart, start + after.index + after.segment.length);
          index += 2;
          continue;
        }
        pushToken("もら", tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // Pecah pola/frasa yang memiliki batas kata jelas, meski Segmenter
      // mengembalikannya sebagai satu token.
      if (surface === "からには") {
        pushToken("から", tokenStart, tokenStart + 2);
        pushToken("に", tokenStart + 2, tokenStart + 3);
        pushToken("は", tokenStart + 3, tokenEnd);
        continue;
      }
      if (surface === "ですから") {
        pushToken("です", tokenStart, tokenStart + 2);
        pushToken("から", tokenStart + 2, tokenEnd);
        continue;
      }
      if (surface === "すか") {
        pushToken("す", tokenStart, tokenStart + 1);
        pushToken("か", tokenStart + 1, tokenEnd);
        continue;
      }

      // Counter か月 harus menjadi satu unit: 三か月 → sankagetsu.
      if (
        surface === "か" &&
        (raw[index + 1]?.segment === "げつ" ||
          (raw[index + 1]?.segment === "げ" && raw[index + 2]?.segment === "つ"))
      ) {
        const last = raw[index + (raw[index + 1]?.segment === "げつ" ? 1 : 2)];
        pushToken("かげつ", tokenStart, start + last.index + last.segment.length);
        index += raw[index + 1]?.segment === "げつ" ? 1 : 2;
        continue;
      }

      // ください kadang terpisah oleh batas ruby menjadi くだ + さい.
      if (surface === "くだ" && raw[index + 1]?.segment === "さい") {
        const next = raw[index + 1];
        pushToken("ください", tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // べきだ adalah frasa tersendiri setelah kata kerja: 持つべきだ
      // → motsu beki da, bukan motsubekida.
      if (surface === "べ" && raw[index + 1]?.segment === "きだ") {
        const next = raw[index + 1];
        pushToken("べき", tokenStart, tokenStart + 2);
        pushToken("だ", tokenStart + 2, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // 会いたかった: Segmenter memecah い + たか + っ + た.
      // Rangkai sebagai infleksi satu verba: aitakatta.
      if (
        surface === "い" &&
        raw[index + 1]?.segment === "たか" &&
        raw[index + 2]?.segment === "っ" &&
        raw[index + 3]?.segment === "た"
      ) {
        const last = raw[index + 3];
        pushToken("いたかった", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }

      // 欲しかった: ほ + しか + っ + た → hoshikatta.
      const previousRubyForHoshii = source.rubySpans.find(
        (span) => span.end === tokenStart &&
          source.surface.slice(span.start, span.end) === "欲" &&
          toHiragana(span.reading) === "ほ"
      );
      if (
        surface === "しか" &&
        previousRubyForHoshii &&
        raw[index + 1]?.segment === "っ" &&
        raw[index + 2]?.segment === "た"
      ) {
        const last = raw[index + 2];
        pushToken("しかった", tokenStart, start + last.index + last.segment.length);
        index += 2;
        continue;
      }

      // でしょう may be split into で + しょう. Preserve it as one
      // polite conjecture ending: 増えていくでしょう → fuete iku deshou.
      if (surface === "で" && raw[index + 1]?.segment === "しょう") {
        const next = raw[index + 1];
        pushToken("でしょう", tokenStart, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // 分かりやすい／分かりにくい: Intl.Segmenter may emit
      // りや + すくない or りに + く + か + っ + た. These are
      // derivational endings attached to 分かる, not separate words.
      const previousIsWakaruRuby =
        source.rubySpans.some((span) =>
          span.end === tokenStart &&
          source.surface.slice(span.start, span.end) === "分" &&
          toHiragana(span.reading) === "わ"
        );
      if (
        previousIsWakaruRuby &&
        surface === "かりや" &&
        raw[index + 1]?.segment === "すくない"
      ) {
        const last = raw[index + 1];
        pushToken("かりやすくない", tokenStart, start + last.index + last.segment.length);
        index += 1;
        continue;
      }
      if (
        previousIsWakaruRuby &&
        surface === "かりに" &&
        raw[index + 1]?.segment === "く" &&
        raw[index + 2]?.segment === "か" &&
        raw[index + 3]?.segment === "っ" &&
        raw[index + 4]?.segment === "た"
      ) {
        const last = raw[index + 4];
        pushToken("かりにくかった", tokenStart, start + last.index + last.segment.length);
        index += 4;
        continue;
      }

      // 申し訳ございません: ござ + いま + せん → gozaimasen.
      if (
        surface === "ご" &&
        raw[index + 1]?.segment === "ざ" &&
        raw[index + 2]?.segment === "いま" &&
        raw[index + 3]?.segment === "せん"
      ) {
        const last = raw[index + 3];
        pushToken("ございません", tokenStart, start + last.index + last.segment.length);
        index += 3;
        continue;
      }

      // 静か adalah satu kata sifat-na: jangan pisahkan 静 + か menjadi
      // "shizu ka". Khusus 静かな, pecah かな menjadi か + な agar
      // hasilnya "shizuka na", bukan "shizukana".
      const previousRubySpan = source.rubySpans.find(
        (span) => span.end === tokenStart &&
          source.surface.slice(span.start, span.end) === "静" &&
          toHiragana(span.reading) === "しず"
      );
      if (surface === "かな" && previousRubySpan) {
        pushToken("か", tokenStart, tokenStart + 1);
        pushToken("な", tokenStart + 1, tokenEnd);
        continue;
      }

      // Ungkapan sopan ini merupakan dua kata, meskipun Segmenter
      // kadang mengembalikannya sebagai satu rangkaian.
      if (surface === "おやすみなさい") {
        pushToken("おやすみ", tokenStart, tokenStart + 4);
        pushToken("なさい", tokenStart + 4, tokenEnd);
        continue;
      }

      // ご + ざ + い + ます／ました adalah satu kata bantu: gozaimasu.
      if (
        surface === "ご" &&
        raw[index + 1]?.segment === "ざ" &&
        raw[index + 2]?.segment === "い" &&
        (raw[index + 3]?.segment === "ます" || raw[index + 3]?.segment === "ました")
      ) {
        const last = raw[index + 3];
        const form = last.segment === "ました" ? "ございました" : "ございます";
        const gozaimasuEnd = start + last.index + last.segment.length;
        pushToken(form, tokenStart, gozaimasuEnd);
        index += 3;
        continue;
      }
      // ご + ざ + いま + した → ございました (ありがとうございました).
      if (
        surface === "ご" &&
        raw[index + 1]?.segment === "ざ" &&
        raw[index + 2]?.segment === "いま" &&
        raw[index + 3]?.segment === "した"
      ) {
        const last = raw[index + 3];
        const gozaimashitaEnd = start + last.index + last.segment.length;
        pushToken("ございました", tokenStart, gozaimashitaEnd);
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

      // かまいません adalah satu bentuk sopan dari かまう.
      // Segmenter memecahnya menjadi か・ま・いま・せん.
      if (
        surface === "か" &&
        raw[index + 1]?.segment === "ま" &&
        raw[index + 2]?.segment === "いま" &&
        raw[index + 3]?.segment === "せん"
      ) {
        const last = raw[index + 3];
        pushToken("かまいません", tokenStart, start + last.index + last.segment.length);
        index += 3;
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

      // いるんです／いるんですね: Segmenter may split んで + すね.
      // Restore ん + です + sentence-final particle, not "nde sune".
      if (
        surface === "んで" &&
        /^す(?:ね|か|よ|が)?$/u.test(raw[index + 1]?.segment ?? "")
      ) {
        const next = raw[index + 1];
        const nextStart = start + next.index;
        const desuEnd = nextStart + 1;
        pushToken("ん", tokenStart, tokenStart + 1);
        pushToken("です", tokenStart + 1, desuEnd);
        const trailingParticle = next.segment.slice(1);
        if (trailingParticle) {
          pushToken(trailingParticle, desuEnd, nextStart + next.segment.length);
        }
        index += 1;
        continue;
      }

      // てくれます／てくれました: pecah bentuk sambung dan くれる sebagai dua unit.
      const teKureru = /^(て|で|って|んで)く$/u.exec(surface);
      if (teKureru && raw[index + 1]?.segment === "れ") {
        const prefixEnd = tokenStart + teKureru[1].length;
        const next = raw[index + 1];
        const nextStart = start + next.index;
        pushToken(teKureru[1], tokenStart, prefixEnd);
        pushToken("くれ", prefixEnd, nextStart + next.segment.length);
        index += 1;
        continue;
      }

      // ていただけませんか: pisahkan て + いただけ, lalu bentuk sopan.
      const teItadaku = /^(て|で|って|んで)い$/u.exec(surface);
      if (
        teItadaku &&
        raw[index + 1]?.segment === "た" &&
        raw[index + 2]?.segment === "だけ"
      ) {
        const prefixEnd = tokenStart + teItadaku[1].length;
        const last = raw[index + 2];
        const suffixEnd = start + last.index + last.segment.length;
        pushToken(teItadaku[1], tokenStart, prefixEnd);
        pushToken("いただけ", prefixEnd, suffixEnd);
        index += 2;
        continue;
      }

      // ている／ていました／ていません: Segmenter kerap memecah
      // てい + ま + した／せん atau てい + る／た.
      if (teItadaku) {
        const progressiveSuffixes = [
          { parts: ["なか", "っ", "た"], reading: "いなかった" },
          { parts: ["ま", "した"], reading: "いました" },
          { parts: ["ま", "せん"], reading: "いません" },
          { parts: ["ま", "しょう"], reading: "いましょう" },
          { parts: ["ま", "す"], reading: "います" },
          { parts: ["ました"], reading: "いました" },
          { parts: ["ません"], reading: "いません" },
          { parts: ["ます"], reading: "います" },
          { parts: ["なかった"], reading: "いなかった" },
          { parts: ["ない"], reading: "いない" },
          { parts: ["た"], reading: "いた" },
          { parts: ["る"], reading: "いる" },
        ];
        const match = progressiveSuffixes.find(({ parts }) =>
          parts.every((part, offset) => raw[index + 1 + offset]?.segment === part)
        );
        if (match) {
          const first = teItadaku[1];
          const suffixStart = tokenStart + first.length;
          const last = raw[index + match.parts.length];
          const suffixEnd = start + last.index + last.segment.length;
          pushToken(first, tokenStart, suffixStart);
          pushToken(match.reading, suffixStart, suffixEnd);
          index += match.parts.length;
          continue;
        }
      }

      // 〜ていく: pisahkan て dari いく supaya 増えていく terbaca
      // "fuete iku", bukan "fuetei ku".
      if (
        (surface === "てい" || surface === "でい" || surface === "ってい" || surface === "んでい") &&
        raw[index + 1]?.segment === "く"
      ) {
        const first = surface.slice(0, -1);
        pushToken(first, tokenStart, tokenEnd - 1);
        const next = raw[index + 1];
        pushToken("いく", tokenEnd - 1, start + next.index + next.segment.length);
        index += 1;
        continue;
      }

      // Segmenter umumnya memecah てい + ます; satukan い + ます.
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
    const spans = groupRubySpansByLexicalWord(source, segmenter);
    let cursor = 0;

    for (const span of spans) {
      if (span.start < cursor) continue;

      // Segmentasikan hanya teks di antara rentang ruby. Rentang furigana
      // selalu masuk sebagai satu token, walaupun Segmenter ingin memecahnya.
      if (!pushGap(cursor, span.start)) return null;

      const spanSurface = source.surface.slice(span.start, span.end);
      const phraseParts = span.atomic
        ? null
        : getRomajiPartsForRubySpan(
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
    // Okurigana adalah hiragana; katakana berikutnya biasanya kata baru
    // (近いホテル → chikai hoteru), bukan bagian dari kata berfurigana.
    const currentIsKana = /^[ぁ-ゖー]+$/u.test(token.surface);

    if (token.punctuation) {
      merged.push(token);
      continue;
    }

    // Penghitung durasi ～か月: 三 + か + 月（げつ） adalah satu unit
    // leksikal, bukan partikel か yang berdiri sendiri.
    if (
      adjacent &&
      previous?.fromRuby &&
      token.surface === "か" &&
      next?.fromRuby &&
      next.surface === "月" &&
      toHiragana(next.kana) === "げつ" &&
      token.end === next.start
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // Beberapa okurigana verba kebetulan sama dengan partikel:
    // 書かない／行かなくて memakai か, sedangkan 急がない memakai が.
    // Hanya gabungkan untuk akar verba yang dikenal dan saat diikuti bentuk negatif.
    if (
      adjacent &&
      previous?.fromRuby &&
      token.surface === "か" &&
      (
        (
          ROMAJI_OKURIGANA_K_VERB_ROOTS.has(previous.surface) &&
          (
            ["ない", "なく", "なか", "り", "ら", "れ", "っ", "ず", "せ"].includes(next?.surface ?? "") ||
            (next?.surface ?? "").startsWith("り") ||
            (previous.surface === "分" && next?.surface === "る")
          )
        ) ||
        ROMAJI_INDEFINITE_KA_NOUNS.has(previous.surface) ||
        ROMAJI_OKURIGANA_KA_ADJECTIVE_ROOT_READINGS[previous.surface]?.has(toHiragana(previous.kana))
      )
    ) {
      mergeIntoPrevious(previous, token);
      // Keep the ruby-root marker for the remaining okurigana.
      // 分 + か + り must become wakari, not "waka ri".
      previous.fromRuby = true;
      continue;
    }
    if (
      adjacent &&
      previous?.fromRuby &&
      token.surface === "が" &&
      ROMAJI_OKURIGANA_G_VERB_ROOT_READINGS[previous.surface]?.has(toHiragana(previous.kana))
    ) {
      mergeIntoPrevious(previous, token);
      // Preserve the root marker so the remaining okurigana (れ／せ／ない)
      // continues to join the same verb: 泳がれて／急がせます.
      previous.fromRuby = true;
      continue;
    }

    // 泳いで／泳いだ: after a known g-row verb root, い + で／だ is
    // the inflected verb ending, not two separate words.
    if (
      adjacent &&
      previous?.fromRuby &&
      token.surface === "い" &&
      ROMAJI_OKURIGANA_G_VERB_ROOT_READINGS[previous.surface]?.has(toHiragana(previous.kana)) &&
      ["で", "だ"].includes(next?.surface ?? "")
    ) {
      mergeIntoPrevious(previous, token);
      if (next) mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // Passive/potential ～られ／～され may be split as ら|れ or さ|れ.
    // Keep the passive ending intact, including its polite suffix.
    if (
      adjacent &&
      previous &&
      ["ら", "さ", "か", "ば"].some((ending) => previous.surface.endsWith(ending)) &&
      token.surface === "れ" &&
      ["ま", "ます", "ました", "ません", "て", "た", "る", "ない", "ず"].includes(next?.surface ?? "") &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // ～られ is a single passive/potential ending even when Segmenter splits
    // it into ら + れ: 帰られました → kaeraremashita.
    if (
      adjacent &&
      previous &&
      token.surface === "ら" &&
      next?.surface === "れ" &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // 始まらない／始まれば: ら is okurigana after a stem ending ま.
    if (
      adjacent &&
      previous &&
      token.surface === "ら" &&
      /ま$/u.test(previous.surface) &&
      ["ない", "なく", "なかった", "れ", "れます", "れる"].includes(next?.surface ?? "") &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Passive/potential ～られる can also appear as ら + れ + polite ending.
    // Join ら with the following れ even after the okurigana root has already
    // been combined, so 食べられました -> taberaremashita.
    if (
      adjacent &&
      previous &&
      token.surface === "ら" &&
      next?.surface === "れ" &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // ～たら can also be split into た + ら: 飲んだら → nondara.
    if (
      adjacent &&
      previous &&
      token.surface === "ら" &&
      /[ただ]$/u.test(previous.surface) &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Causative ～させる: attach さ to a verb stem, but keep the boundary
    // after a multi-kanji noun (掃除させる → souji sas eru).
    if (
      adjacent &&
      previous &&
      token.surface === "さ" &&
      next?.surface === "せ" &&
      !previousIsParticle &&
      (/[ぁ-ゖァ-ヺー]$/u.test(previous.surface) || previous.surface.length === 1)
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // The next せ is part of the causative stem. The polite ending after it
    // is merged by the regular ます／ました rule below.
    if (
      adjacent &&
      previous &&
      token.surface === "せ" &&
      ["ま", "ます", "る", "て", "ら", "ず"].includes(next?.surface ?? "") &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // 分からない／わからなくて: から di sini adalah bagian dari kata kerja
    // 分かる, bukan partikel asal. Bedakan lewat akar 分／わ dan akhiran negatif.
    if (
      adjacent &&
      previous &&
      token.surface === "から" &&
      (previous.surface === "分" || previous.surface === "わ") &&
      ["ない", "なく", "なか", "な"].includes(next?.surface ?? "")
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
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

    // Bentuk volisional ～よう menempel pada kata kerja, baik diikuti と/か
    // maupun di akhir kalimat: 寝よう → neyou, 行こうか → ikou ka.
    // Nominal よう (ように／ような／ようです) tidak ikut digabung.
    if (
      adjacent &&
      previous &&
      token.surface === "よう" &&
      !previousIsParticle &&
      (
        (next?.surface === "と" && /[ぁ-ゖァ-ヺー]$/u.test(previous.surface)) ||
        (previous.surface === "来" && toHiragana(previous.kana) === "こ") ||
        (
          (!next || next.punctuation || ["か", "ぞ", "ね", "よ"].includes(next.surface)) &&
          !["この", "その", "あの", "どの", "もの", "こと", "ため", "ところ", "よう"].includes(previous.surface) &&
          (
            previous.fromRuby ||
            previous.surface === "来" ||
            /[こしせけめべてでれよろえげぜぺ]$/u.test(previous.surface) ||
            /[ぁ-ゖ]$/u.test(previous.surface)
          )
        )
      )
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Akhiran pembentuk kata sifat ～がたい menempel pada verba:
    // 信じがたい／許しがたい／表しがたい.
    if (
      adjacent &&
      previous &&
      token.surface === "が" &&
      next?.surface === "たい" &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // Suffix kebangsaan 人 menempel pada nama negara yang ditulis katakana:
    // ブラジル + 人 → burajirujin, bukan "burajiru jin".
    if (
      adjacent &&
      previous &&
      token.fromRuby &&
      token.surface === "人" &&
      /^[ァ-ヶー]+$/u.test(previous.surface) &&
      /^(じん|にん)$/u.test(token.kana)
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // Bentuk kondisional 〜ければ / 〜れば harus dibaca sebagai satu akhiran.
    // Intl.Segmenter sering memecah け・れ・ば atau け・ば menjadi kata terpisah.
    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      token.surface === "け" &&
      token.end === (next?.start ?? -1) &&
      (
        (next?.surface === "れ" &&
          next.end === tokens[index + 2]?.start &&
          tokens[index + 2]?.surface === "ば") ||
        next?.surface === "ば"
      )
    ) {
      mergeIntoPrevious(previous, token);
      if (next) mergeIntoPrevious(previous, next);
      if (next?.surface === "れ" && tokens[index + 2]?.surface === "ば") {
        mergeIntoPrevious(previous, tokens[index + 2]);
        index += 2;
      } else {
        index += 1;
      }
      previous.fromRuby = false;
      continue;
    }

    // Suffix kondisional ば menempel pada kata sebelumnya, termasuk hasil
    // segmentasi seperti あれ・ば dan いけ・ば.
    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      token.surface === "ば"
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // 〜れば (potential / conditional) juga dapat terbelah menjadi れ・ば.
    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      token.surface === "れ" &&
      next?.surface === "ば" &&
      token.end === next.start
    ) {
      mergeIntoPrevious(previous, token);
      mergeIntoPrevious(previous, next);
      previous.fromRuby = false;
      index += 1;
      continue;
    }

    // ～やすい／～やすかった: 読み + や + すか + っ + た
    // must remain one derived adjective, not "yomi ya su katta".
    if (
      adjacent &&
      previous &&
      token.surface === "や" &&
      next?.surface === "すか" &&
      tokens[index + 2]?.surface === "っ" &&
      tokens[index + 3]?.surface === "た" &&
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

    // ～やすい／～やすくない is one derived adjective after 分かりやる:
    // 分かりやすくない → wakariyasukunai, not "wakariya sukunai".
    if (
      adjacent &&
      previous &&
      ["すい", "すくない", "すかった", "すくなかった"].includes(token.surface) &&
      /(?:分かりや|わかりや)$/u.test(previous.surface) &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // Sufiks ～やすい／～にくい menempel pada batang verba: 勉強し + やすい
    // → benkyou shiyasui, 飲み + やすく → nomiyasuku.
    if (
      adjacent &&
      previous &&
      !previousIsParticle &&
      /^(?:やすい|やすく|やすかった|やすくて|やすくない|やすければ|にくい|にくく|にくかった|にくくて|にくくない|にくければ)$/u.test(token.surface) &&
      (previous.fromRuby || /^[\u3040-\u309f]+$/u.test(previous.surface))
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
      !ROMAJI_NON_OKURIGANA_TOKENS.has(token.surface) &&
      !(
        token.surface === "さ" &&
        ["せ", "れ"].includes(next?.surface ?? "") &&
        previous.surface.length > 1 &&
        /^[\u3400-\u4dbf\u4e00-\u9fff々]+$/u.test(previous.surface)
      ) &&
      !(token.surface === "なさい" && /(?:おやすみ|お休み)$/u.test(previous.surface)) &&
      // し setelah satu kanji adalah okurigana (話し); setelah gabungan
      // kanji biasanya bagian dari する (勉強して／勉強しなければ).
      !(
        previous.surface.length > 1 &&
        (
          /^し/u.test(token.surface) ||
          token.surface === "する" ||
          token.surface === "すれ" ||
          (
            token.surface === "す" &&
            next?.surface === "れ" &&
            tokens[index + 2]?.surface === "ば"
          )
        )
      ) &&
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

    // てしまいます／てしまいました: rangkai しま + い(ま) sebelum akhiran sopan.
    if (
      adjacent &&
      previous &&
      previous.surface === "しま" &&
      (token.surface === "い" || token.surface === "いま")
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Segmenter dapat memecah しました menjadi しま・した.
    if (
      adjacent &&
      previous &&
      /しま$/u.test(previous.surface) &&
      token.surface === "した"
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
        token.surface === "なく" ||
        token.surface === "なか" ||
        token.surface === "なかった" ||
        token.surface === "たら" ||
        token.surface === "たり" ||
        token.surface === "だり" ||
        token.surface === "かった" ||
        token.surface === "くて" ||
        token.surface === "ながら" ||
        token.surface === "がち" ||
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

    // Bentuk negatif formal 〜ずに / 〜ず: 食べずに → tabezu ni.
    if (
      adjacent &&
      previous &&
      token.surface === "ず" &&
      /[ぁ-ゖァ-ヺー]$/u.test(previous.surface) &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Bentuk negatif permintaan 「ないで」 tetap satu kata:
    // 忘れないでください → wasurenaide kudasai, bukan wasurenai de.
    if (
      adjacent &&
      previous &&
      token.surface === "で" &&
      /ない$/u.test(previous.surface)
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

    // Segmenter dapat memisahkan akhiran なさい／ない／なく menjadi
    // な + fragmen berikutnya. Dalam bentuk verba seperti 借りなさい dan
    // 借りない, な adalah bagian dari konjugasi, bukan partikel tersendiri.
    if (
      adjacent &&
      previous &&
      token.surface === "な" &&
      ["い", "く", "さい"].includes(next?.surface ?? "") &&
      !previousIsParticle
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // さい setelah な adalah akhiran perintah なさい, bukan kata baru.
    if (
      adjacent &&
      previous &&
      token.surface === "さい" &&
      previous.surface.endsWith("な")
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // Akhiran sopan ます juga dapat terbelah menjadi す + か pada
    // pertanyaan ありますか. Satukan す dengan pangkal yang berakhir ま.
    if (
      adjacent &&
      previous &&
      token.surface === "す" &&
      /ま$/u.test(previous.surface) &&
      next?.surface === "か"
    ) {
      mergeIntoPrevious(previous, token);
      continue;
    }

    // Intl.Segmenter kadang memecah satu kata yang seluruhnya kana menjadi
    // fragmen satu karakter, misalnya ひ・い・て. Gabungkan fragmen pendek
    // yang bersebelahan, tetapi jangan menarik kata bantu utuh seperti
    // なり／います ke kata sebelumnya.
    // Awalan か + り juga dirangkai sebagai awal kata (かり...), bukan
    // dianggap partikel tanya か ketika keduanya tidak dipisahkan spasi.
    const isKariWordStart =
      previous?.surface === "か" && token.surface === "り";
    const isShortKanaFragment =
      token.surface.length === 1 ||
      /^(?:いて|いで|って|んで)$/u.test(token.surface);
    if (
      adjacent &&
      previous &&
      currentIsKana &&
      isShortKanaFragment &&
      /^[ぁ-ゖァ-ヺー]+$/u.test(previous.surface) &&
      (!previousIsParticle || isKariWordStart) &&
      !ROMAJI_PARTICLES.has(token.surface) &&
      !ROMAJI_HONORIFICS.has(token.surface) &&
      !ROMAJI_NON_OKURIGANA_TOKENS.has(token.surface) &&
      !/^(?:じゃ|だ|だっ|だった|だろう|なら)/u.test(token.surface) &&
      !["です", "でした", "ます", "ました", "ません", "ましょう", "でしょう", "ください"].includes(token.surface)
    ) {
      mergeIntoPrevious(previous, token);
      previous.fromRuby = false;
      continue;
    }

    // は hanya dibaca wa ketika berfungsi sebagai partikel setelah
    // unsur sebelumnya. Di awal klausa, は dapat menjadi bunyi ha dalam
    // kata seperti はし／はしれ. Surface tetap "は" agar partikel ini
    // tidak ikut digabung ke fragmen kana berikutnya.
    if (token.surface === "は" && previous && !previous.punctuation) {
      merged.push({ ...token, kana: "わ" });
      continue;
    }

    // Partikel を／へ ditulis sesuai cara bacanya dalam kalimat.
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
        .replace(/[「『]/g, "\uE000")
        .replace(/[」』]/g, "\uE001");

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
    // Token gabungan 来ませんでした terbaca sebagai satu kata; samakan dengan
    // bentuk lain: kimasendeshita -> kimasen deshita.
    .replace(/masendeshita/g, "masen deshita")
    // 来なかった + んです: konakattan desu -> konakatta n desu (sama seperti bentuk lain).
    .replace(/attan desu/g, "atta n desu")
    .replace(/\s*\/\s*/g, " / ")
    // Opening quote: remove the following gap; closing quote: remove the preceding gap.
    // Keep the normal word boundary after a closing quote (e.g. "kin'en" wa).
    .replace(/\uE000\s*/g, '"')
    .replace(/\s*\uE001/g, '"')
    .trim();
}
