/**
 * Konversi angka + satuan hitung Jepang. Dipakai IME (3こ -> 3個) dan
 * penilaian jawaban (3個 dibaca さんこ) supaya angka dan kana setara.
 */

const ONES = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const TENS = [
  "",
  "じゅう",
  "にじゅう",
  "さんじゅう",
  "よんじゅう",
  "ごじゅう",
  "ろくじゅう",
  "ななじゅう",
  "はちじゅう",
  "きゅうじゅう",
];

const HUNDREDS = [
  "",
  "ひゃく",
  "にひゃく",
  "さんびゃく",
  "よんひゃく",
  "ごひゃく",
  "ろっぴゃく",
  "ななひゃく",
  "はっぴゃく",
  "きゅうひゃく",
];

const THOUSANDS = [
  "",
  "せん",
  "にせん",
  "さんぜん",
  "よんせん",
  "ごせん",
  "ろくせん",
  "ななせん",
  "はっせん",
  "きゅうせん",
];

const MONTHS = [
  "",
  "いちがつ",
  "にがつ",
  "さんがつ",
  "しがつ",
  "ごがつ",
  "ろくがつ",
  "しちがつ",
  "はちがつ",
  "くがつ",
  "じゅうがつ",
  "じゅういちがつ",
  "じゅうにがつ",
];

const DAYS = [
  "",
  "ついたち",
  "ふつか",
  "みっか",
  "よっか",
  "いつか",
  "むいか",
  "なのか",
  "ようか",
  "ここのか",
  "とおか",
  "じゅういちにち",
  "じゅうににち",
  "じゅうさんにち",
  "じゅうよっか",
  "じゅうごにち",
  "じゅうろくにち",
  "じゅうしちにち",
  "じゅうはちにち",
  "じゅうくにち",
  "はつか",
  "にじゅういちにち",
  "にじゅうににち",
  "にじゅうさんにち",
  "にじゅうよっか",
  "にじゅうごにち",
  "にじゅうろくにち",
  "にじゅうしちにち",
  "にじゅうはちにち",
  "にじゅうくにち",
  "さんじゅうにち",
  "さんじゅういちにち",
];

type CounterSpec = {
  /** Kanji satuan yang ditulis setelah angka (3個). */
  kanji: string;
  /** Varian bacaan satuan yang diterima saat mengetik kana (3こ, 3がい). */
  suffixes: string[];
  min: number;
  max: number;
  /** Bacaan 1..10 yang tidak beraturan. */
  ones?: Record<number, string>;
  /** Bacaan tetap (mis. 20歳 = はたち). */
  special?: Record<number, string>;
  /** Akhiran untuk kelipatan 10 (20本 = にじゅっぽん), default = bacaan satuan. */
  tenTail?: string;
  /** Apakah puluhan memakai bentuk khusus ones (21本 = にじゅういっぽん). */
  useOnesInTens?: boolean;
  /** Angka ones yang tidak dipakai di puluhan (11人 = じゅういちにん). */
  skipOnesInTens?: number[];
  /** Bacaan khusus satuan ini, mis. 人 = にん. */
  base?: string;
  /** Kalkulator bacaan penuh, dipakai untuk satuan yang sangat tidak beraturan. */
  reading?: (value: number) => string | null;
};

function counterReading(
  value: number,
  spec: CounterSpec
): string | null {
  if (!Number.isInteger(value) || value < spec.min || value > spec.max) {
    return null;
  }
  if (spec.reading) return spec.reading(value);
  if (spec.special && spec.special[value]) return spec.special[value];
  const base = spec.base ?? "";
  if (value === 0) return "れい" + base;
  if (value < 10) {
    return spec.ones?.[value] ?? ONES[value] + base;
  }
  const rest = value % 10;
  if (value >= 100) {
    if (rest === 0) return numberReading(value) + base;
    const onesPart =
      (spec.skipOnesInTens?.includes(rest)
        ? ONES[rest]
        : spec.ones?.[rest] ?? ONES[rest]) + base;
    return numberReading(value - rest) + onesPart;
  }
  const tens = Math.floor(value / 10);
  if (rest === 0) {
    const tenTail = spec.tenTail;
    if (tenTail && spec.ones?.[10]?.endsWith(tenTail)) {
      const stem = spec.ones[10].slice(0, -tenTail.length);
      return (tens === 1 ? "" : ONES[tens]) + stem + tenTail;
    }
    if (value === 10 && spec.ones?.[10]) return spec.ones[10];
    return TENS[tens] + base;
  }
  const onesPart =
    spec.useOnesInTens === false ||
    spec.skipOnesInTens?.includes(rest)
      ? ONES[rest] + base
      : spec.ones?.[rest] ?? ONES[rest] + base;
  return TENS[tens] + onesPart;
}

function minuteReading(value: number): string | null {
  if (value < 0 || value > 59) return null;
  if (value === 0) return "ふん";
  const tens = Math.floor(value / 10);
  const rest = value % 10;
  const ones: Record<number, string> = {
    1: "いっぷん",
    2: "にふん",
    3: "さんぷん",
    4: "よんぷん",
    5: "ごふん",
    6: "ろっぷん",
    7: "ななふん",
    8: "はっぷん",
    9: "きゅうふん",
  };
  if (rest === 0) {
    // 10分 = じゅっぷん, 20分 = にじゅっぷん (bukan じゅうっぷん).
    const stem = tens === 1 ? "じゅっ" : TENS[tens].replace(/じゅう$/, "じゅっ");
    return stem + "ぷん";
  }
  return TENS[tens] + ones[rest];
}

const KANJI_DIGITS: Record<string, number> = {
  〇: 0,
  零: 0,
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
const KANJI_UNITS: Record<string, number> = {
  十: 10,
  百: 100,
  千: 1000,
};

/**
 * Nilai angka kanji (三, 十四, 二十歳 -> 20, 一万 -> 10000). Mengembalikan
 * null bila teks bukan angka kanji yang sah.
 */
export function parseKanjiNumber(text: string): number | null {
  if (!text) return null;
  let total = 0;
  let section = 0;
  let digit = 0;
  let hasValue = false;
  for (const char of text) {
    if (char in KANJI_DIGITS) {
      digit = KANJI_DIGITS[char];
      hasValue = true;
      continue;
    }
    if (char === "万") {
      section = (section + digit) * 10000;
      total += section;
      section = 0;
      digit = 0;
      hasValue = true;
      continue;
    }
    const unit = KANJI_UNITS[char];
    if (unit) {
      section += (digit || 1) * unit;
      digit = 0;
      hasValue = true;
      continue;
    }
    return null;
  }
  if (!hasValue) return null;
  return total + section + digit;
}

export function numberReading(value: number): string {
  if (value === 0) return "ぜろ";
  let rest = value;
  let output = "";
  const man = Math.floor(rest / 10000);
  if (man > 0) {
    output += numberReading(man) + "まん";
    rest %= 10000;
  }
  const thousands = Math.floor(rest / 1000);
  output += THOUSANDS[thousands];
  rest %= 1000;
  const hundreds = Math.floor(rest / 100);
  output += HUNDREDS[hundreds];
  rest %= 100;
  const tens = Math.floor(rest / 10);
  output += TENS[tens];
  rest %= 10;
  output += ONES[rest];
  return output;
}

export const NUMERIC_COUNTERS: CounterSpec[] = [
  { kanji: "月", suffixes: ["がつ"], min: 1, max: 12, reading: (v) => MONTHS[v] ?? null },
  {
    kanji: "日",
    suffixes: ["にち"],
    min: 1,
    max: 31,
    reading: (v) => DAYS[v] ?? null,
  },
  {
    kanji: "年",
    suffixes: ["ねん"],
    min: 0,
    max: 9999,
    reading: (v) => numberReading(v) + "ねん",
  },
  {
    kanji: "時",
    suffixes: ["じ"],
    min: 0,
    max: 24,
    base: "じ",
    ones: { 4: "よじ", 7: "しちじ", 9: "くじ" },
  },
  {
    kanji: "分",
    suffixes: ["ふん", "ぷん"],
    min: 0,
    max: 59,
    reading: minuteReading,
  },
  {
    kanji: "秒",
    suffixes: ["びょう"],
    min: 0,
    max: 59,
    base: "びょう",
  },
  {
    kanji: "人",
    suffixes: ["にん", "り"],
    min: 1,
    max: 999,
    base: "にん",
    ones: { 1: "ひとり", 2: "ふたり", 4: "よにん" },
    tenTail: "にん",
    skipOnesInTens: [1, 2],
  },
  {
    kanji: "個",
    suffixes: ["こ"],
    min: 1,
    max: 999,
    base: "こ",
    ones: { 1: "いっこ", 6: "ろっこ", 8: "はっこ", 10: "じゅっこ" },
    tenTail: "っこ",
  },
  {
    kanji: "枚",
    suffixes: ["まい"],
    min: 1,
    max: 999,
    base: "まい",
  },
  {
    kanji: "本",
    suffixes: ["ほん", "ぼん", "ぽん"],
    min: 1,
    max: 999,
    base: "ほん",
    ones: {
      1: "いっぽん",
      3: "さんぼん",
      6: "ろっぽん",
      8: "はっぽん",
      10: "じゅっぽん",
    },
    tenTail: "っぽん",
  },
  {
    kanji: "匹",
    suffixes: ["ひき", "びき", "ぴき"],
    min: 1,
    max: 999,
    base: "ひき",
    ones: {
      1: "いっぴき",
      3: "さんびき",
      6: "ろっぴき",
      8: "はっぴき",
      10: "じゅっぴき",
    },
    tenTail: "っぴき",
  },
  {
    kanji: "杯",
    suffixes: ["はい", "ばい", "ぱい"],
    min: 1,
    max: 999,
    base: "はい",
    ones: {
      1: "いっぱい",
      3: "さんばい",
      6: "ろっぱい",
      8: "はっぱい",
      10: "じゅっぱい",
    },
    tenTail: "っぱい",
  },
  {
    kanji: "羽",
    suffixes: ["わ", "ば", "ぱ"],
    min: 1,
    max: 999,
    base: "わ",
    ones: { 1: "いちわ", 3: "さんば", 6: "ろっぱ", 8: "はっぱ", 10: "じゅっぱ" },
    tenTail: "っぱ",
  },
  {
    kanji: "冊",
    suffixes: ["さつ"],
    min: 1,
    max: 999,
    base: "さつ",
    ones: { 1: "いっさつ", 8: "はっさつ", 10: "じゅっさつ" },
    tenTail: "っさつ",
  },
  {
    kanji: "台",
    suffixes: ["だい"],
    min: 1,
    max: 999,
    base: "だい",
  },
  {
    kanji: "回",
    suffixes: ["かい"],
    min: 1,
    max: 999,
    base: "かい",
    ones: { 1: "いっかい", 6: "ろっかい", 8: "はっかい", 10: "じゅっかい" },
    tenTail: "っかい",
  },
  {
    kanji: "階",
    suffixes: ["かい", "がい"],
    min: 1,
    max: 999,
    base: "かい",
    ones: {
      1: "いっかい",
      3: "さんがい",
      6: "ろっかい",
      8: "はっかい",
      10: "じゅっかい",
    },
    tenTail: "っかい",
  },
  {
    kanji: "歳",
    suffixes: ["さい"],
    min: 1,
    max: 999,
    base: "さい",
    ones: { 1: "いっさい", 8: "はっさい", 10: "じゅっさい" },
    tenTail: "っさい",
    special: { 20: "はたち" },
  },
  {
    kanji: "円",
    suffixes: ["えん"],
    min: 1,
    max: 99999999,
    base: "えん",
    ones: { 4: "よえん", 7: "ななえん", 9: "きゅうえん" },
  },
  {
    kanji: "万円",
    suffixes: ["まんえん"],
    min: 1,
    max: 9999,
    reading: (v) => numberReading(v) + "まんえん",
  },
  {
    kanji: "着",
    suffixes: ["ちゃく"],
    min: 1,
    max: 999,
    base: "ちゃく",
    ones: { 1: "いっちゃく", 8: "はっちゃく", 10: "じゅっちゃく" },
    tenTail: "っちゃく",
  },
  {
    kanji: "足",
    suffixes: ["そく", "ぞく"],
    min: 1,
    max: 999,
    base: "そく",
    ones: { 1: "いっそく", 3: "さんぞく", 8: "はっそく", 10: "じゅっそく" },
    tenTail: "っそく",
  },
  {
    kanji: "頭",
    suffixes: ["とう"],
    min: 1,
    max: 999,
    base: "とう",
    ones: { 1: "いっとう", 8: "はっとう", 10: "じゅっとう" },
    tenTail: "っとう",
  },
  {
    kanji: "通",
    suffixes: ["つう"],
    min: 1,
    max: 999,
    base: "つう",
    ones: { 1: "いっつう", 8: "はっつう", 10: "じゅっつう" },
    tenTail: "っつう",
  },
  {
    kanji: "泊",
    suffixes: ["はく", "ぱく"],
    min: 1,
    max: 999,
    base: "はく",
    ones: {
      1: "いっぱく",
      3: "さんぱく",
      6: "ろっぱく",
      8: "はっぱく",
      10: "じゅっぱく",
    },
    tenTail: "っぱく",
  },
  {
    kanji: "度",
    suffixes: ["ど"],
    min: 1,
    max: 999,
    base: "ど",
  },
  {
    kanji: "番",
    suffixes: ["ばん"],
    min: 1,
    max: 999,
    base: "ばん",
  },
  {
    kanji: "点",
    suffixes: ["てん"],
    min: 1,
    max: 999,
    base: "てん",
    ones: { 1: "いってん", 8: "はってん", 10: "じゅってん" },
    tenTail: "ってん",
  },
  {
    kanji: "件",
    suffixes: ["けん"],
    min: 1,
    max: 999,
    base: "けん",
    ones: { 1: "いっけん", 3: "さんけん", 6: "ろっけん", 8: "はっけん", 10: "じゅっけん" },
    tenTail: "っけん",
  },
  {
    kanji: "軒",
    suffixes: ["けん", "げん"],
    min: 1,
    max: 999,
    base: "けん",
    ones: { 1: "いっけん", 3: "さんげん", 6: "ろっけん", 8: "はっけん", 10: "じゅっけん" },
    tenTail: "っけん",
  },
  {
    kanji: "倍",
    suffixes: ["ばい"],
    min: 1,
    max: 999,
    base: "ばい",
    ones: { 3: "さんばい", 6: "ろくばい", 8: "はちばい" },
  },
  {
    kanji: "時間",
    suffixes: ["じかん"],
    min: 1,
    max: 999,
    base: "じかん",
    ones: { 4: "よじかん", 7: "しちじかん", 9: "くじかん" },
  },
  {
    kanji: "週間",
    suffixes: ["しゅうかん"],
    min: 1,
    max: 999,
    base: "しゅうかん",
    ones: { 1: "いっしゅうかん", 8: "はっしゅうかん", 10: "じゅっしゅうかん" },
    tenTail: "っしゅうかん",
  },
  {
    kanji: "分間",
    suffixes: ["ふんかん", "ぷんかん"],
    min: 1,
    max: 999,
    reading: (v) => {
      const minutes = minuteReading(v);
      return minutes ? minutes + "かん" : null;
    },
  },
  {
    kanji: "か月",
    suffixes: ["かげつ"],
    min: 1,
    max: 999,
    base: "かげつ",
    ones: { 1: "いっかげつ", 6: "ろっかげつ", 8: "はっかげつ", 10: "じゅっかげつ" },
    tenTail: "っかげつ",
  },
  {
    kanji: "リットル",
    suffixes: ["りっとる"],
    min: 1,
    max: 999,
    base: "りっとる",
  },
  {
    kanji: "年生",
    suffixes: ["ねんせい"],
    min: 1,
    max: 12,
    base: "ねんせい",
  },
];

const KANJI_NUMERAL_DIGITS = [
  "",
  "一",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
];

/** Angka ke penulisan kanji (3 -> 三, 14 -> 十四, 20 -> 二十). */
export function kanjiNumber(value: number): string {
  if (!Number.isInteger(value) || value < 0) return "";
  if (value === 0) return "零";
  let rest = value;
  let output = "";
  const man = Math.floor(rest / 10000);
  if (man > 0) {
    output += kanjiNumber(man) + "万";
    rest %= 10000;
  }
  const thousands = Math.floor(rest / 1000);
  if (thousands > 0) {
    output +=
      (thousands === 1 ? "" : KANJI_NUMERAL_DIGITS[thousands]) + "千";
    rest %= 1000;
  }
  const hundreds = Math.floor(rest / 100);
  if (hundreds > 0) {
    output += (hundreds === 1 ? "" : KANJI_NUMERAL_DIGITS[hundreds]) + "百";
    rest %= 100;
  }
  const tens = Math.floor(rest / 10);
  if (tens > 0) {
    output += (tens === 1 ? "" : KANJI_NUMERAL_DIGITS[tens]) + "十";
    rest %= 10;
  }
  if (rest > 0) output += KANJI_NUMERAL_DIGITS[rest];
  return output;
}

/** Satuan yang bacaan ketikannya diterima IME (diurutkan terpanjang). */
export const NUMERIC_COUNTER_SUFFIX_PATTERN = Array.from(
  new Set(NUMERIC_COUNTERS.flatMap((item) => item.suffixes))
)
  .sort((a, b) => b.length - a.length)
  .join("|");

/** Kanji satuan untuk pencocokan jawaban (diurutkan terpanjang). */
export const NUMERIC_COUNTER_KANJI_PATTERN = NUMERIC_COUNTERS.map(
  (item) => item.kanji
)
  .sort((a, b) => b.length - a.length)
  .join("|");

export function toAsciiDigits(value: string): string {
  return value.replace(/[０-９]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0xfee0)
  );
}

/**
 * Ubah ketikan angka + kana satuan (3こ, 10ぷん) menjadi angka + kanji
 * (3個, 10分). Angka tetap angka; kana tetap kana.
 */
export function parseNumericCounters(
  key: string
): Array<{ kanji: string; kana: string }> {
  if (!NUMERIC_COUNTER_SUFFIX_PATTERN) return [];
  const match = new RegExp(
    "^([0-9０-９]+)(" + NUMERIC_COUNTER_SUFFIX_PATTERN + ")$"
  ).exec(key);
  if (!match) return [];
  const digits = toAsciiDigits(match[1]);
  const value = Number(digits);
  const suffix = match[2];
  const results: Array<{ kanji: string; kana: string }> = [];
  for (const spec of NUMERIC_COUNTERS) {
    if (!spec.suffixes.includes(suffix)) continue;
    if (value < spec.min || value > spec.max) continue;
    results.push({ kanji: digits + spec.kanji, kana: key });
  }
  return results;
}

let kanaNumberMap: Map<string, number> | null = null;

/** Kebalikan numberReading untuk 1..9999 (mis. にじゅう -> 20). */
export function parseKanaNumber(reading: string): number | null {
  if (!reading) return null;
  if (!kanaNumberMap) {
    kanaNumberMap = new Map();
    for (let value = 1; value <= 9999; value++) {
      const key = numberReading(value);
      if (!kanaNumberMap.has(key)) kanaNumberMap.set(key, value);
    }
  }
  return kanaNumberMap.get(reading) ?? null;
}

const smallCounterReadingCache = new WeakMap<
  CounterSpec,
  Map<string, number>
>();

function lookupSmallCounterReading(
  reading: string,
  spec: CounterSpec
): number | null {
  if (spec.max > 999) return null;
  let map = smallCounterReadingCache.get(spec);
  if (!map) {
    map = new Map();
    for (let value = spec.min; value <= spec.max; value++) {
      const key = counterReading(value, spec);
      if (key && !map.has(key)) map.set(key, value);
    }
    smallCounterReadingCache.set(spec, map);
  }
  return map.get(reading) ?? null;
}

/**
 * Ubah ketikan kana angka + satuan (にじゅうにん, さんぞく) menjadi kanji
 * angka + kanji satuan (二十人, 三足). Angka yang diketik tetap angka lewat
 * parseNumericCounters, sehingga keduanya tidak saling menimpa.
 */
export function parseKanaNumericCounters(
  key: string
): Array<{ kanji: string; kana: string }> {
  const results: Array<{ kanji: string; kana: string }> = [];
  const seen = new Set<string>();
  for (const spec of NUMERIC_COUNTERS) {
    let matched = false;
    for (const suffix of spec.suffixes) {
      if (!key.endsWith(suffix) || key.length <= suffix.length) continue;
      matched = true;
      const prefix = key.slice(0, key.length - suffix.length);
      let value = parseKanaNumber(prefix);
      if (value === null) value = lookupSmallCounterReading(key, spec);
      if (
        value === null ||
        value < spec.min ||
        value > spec.max ||
        !Number.isInteger(value)
      ) {
        continue;
      }
      const kanji = kanjiNumber(value) + spec.kanji;
      const candidate = kanji + "|" + key;
      if (seen.has(candidate)) continue;
      seen.add(candidate);
      results.push({ kanji, kana: key });
    }
    if (matched && results.length >= 6) break;
  }
  return results;
}

/** Bacaan kana untuk angka + kanji satuan (3個 -> さんこ). */
export function numericCounterReading(
  value: number,
  kanji: string
): string | null {
  const spec = NUMERIC_COUNTERS.find((item) => item.kanji === kanji);
  if (!spec) return null;
  return counterReading(value, spec);
}

/** Bacaan kana untuk angka + satuan kanji maupun kana (3個 / 3こ). */
export function numericCounterReadingBySuffix(
  value: number,
  suffix: string
): string | null {
  const exact = NUMERIC_COUNTERS.find((item) => item.kanji === suffix);
  if (exact) return counterReading(value, exact);
  const bySuffix = NUMERIC_COUNTERS.find((item) =>
    item.suffixes.includes(suffix)
  );
  return bySuffix ? counterReading(value, bySuffix) : null;
}

/** Semua kanji + kana satuan untuk regex pencocokan (terpanjang dulu). */
export const NUMERIC_COUNTER_PATTERN = Array.from(
  new Set([
    ...NUMERIC_COUNTERS.map((item) => item.kanji),
    ...NUMERIC_COUNTERS.flatMap((item) => item.suffixes),
  ])
)
  .sort((a, b) => b.length - a.length)
  .join("|");