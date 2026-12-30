"use client";

import Image from "next/image";

import { memo, useCallback, useState, useEffect, useRef, useMemo, useDeferredValue } from "react";
import Link from "next/link";
import { Lock, Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import FitText from "../../components/FitText";
import SlidingTabs from "../../components/SlidingTabs";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { getJlptUnlockBab, useLearningProgress } from "@/lib/jlpt-access";
import { typeBadgeClass, typeAccentClass } from "../../components/verbType";
import JapaneseReading from "@/components/JapaneseReading";
import InFeedAd from "@/components/InFeedAd";
import { formatGrammarNotation } from "@/lib/japanese-text";

let wanakanaModule: typeof import("wanakana") | null = null;

const KanjiStroke = dynamic(() => import("../../components/KanjiStroke"), { ssr: false });

const bgImages = [
  "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1522383225653-ed111181a951?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1554797589-7241bb691973?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?q=75&w=400&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=75&w=400&auto=format&fit=crop",
];

// ==========================================
// MESIN KONJUGASI
// ==========================================
type VerbData = {
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  type: string;
  jlptLevel: string;
  transitivity?: string;
  transitivityPairId?: string;
  transitivityPairRole?: string;
  transitivityAuditStatus?: string;
  pairedVerb?: { kanji: string; kana: string };
  transitivityNote?: string;
  teIruMeaning?: string;
  teIruExample?: string;
  usagePatterns?: {
    particle: string;
    role: string;
    pattern?: string;
    note?: string;
    example?: string;
    patternStatus?: string;
  }[];
  usagePatternCaveat?: string;
  usagePatternReviewStatus?: string;
  examples?: {
    ja: string;
    romaji: string;
    furigana?: string;
    translation: string;
    source?: string;
    sourceId?: number;
    sourceUrl?: string;
    license?: string;
  }[];
};

type FormDefinition = {
  id: string;
  name: string;
  jpName: string;
  kana: string;
  desc: string;
};

type FormExample = {
  html: string;
  romaji?: string;
  translation: string;
};

type ConjugatedVariant = {
  id: string;
  label: string;
  kana: string;
  ruby: string;
  romaji: string;
  example?: FormExample;
};

type ConjugatedForm = FormDefinition & {
  ruby: string;
  romaji: string;
  meaning: string;
  example?: FormExample;
  variants?: ConjugatedVariant[];
};

type ConjugatedVerb = VerbData & {
  forms: ConjugatedForm[];
};

type TransitivityFilter = "all" | "transitive" | "intransitive" | "both" | "unreviewed";

const godanEndings: Record<string, {
  a: string; i: string; e: string; o: string; te: string; ta: string;
}> = {
  "う": { a: "わ", i: "い", e: "え", o: "お", te: "って", ta: "った" },
  "く": { a: "か", i: "き", e: "け", o: "こ", te: "いて", ta: "いた" },
  "ぐ": { a: "が", i: "ぎ", e: "げ", o: "ご", te: "いで", ta: "いだ" },
  "す": { a: "さ", i: "し", e: "せ", o: "そ", te: "して", ta: "した" },
  "つ": { a: "た", i: "ち", e: "て", o: "と", te: "って", ta: "った" },
  "ぬ": { a: "な", i: "に", e: "ね", o: "の", te: "んで", ta: "んだ" },
  "ぶ": { a: "ば", i: "び", e: "べ", o: "ぼ", te: "んで", ta: "んだ" },
  "む": { a: "ま", i: "み", e: "め", o: "も", te: "んで", ta: "んだ" },
  "る": { a: "ら", i: "り", e: "れ", o: "ろ", te: "って", ta: "った" },
};

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (char) => entities[char] || char);
}

// Ambil bentuk tulisan yang terlihat dari HTML ruby, tanpa mengambil isi furigana.
function rubyToPlainText(ruby: string): string {
  return ruby
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]*>/g, "");
}

function normalizeSearchValue(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase().trim();
}

type SearchEntry = {
  normalized: string;
  hiragana: string;
  compact: string;
  compactHiragana: string;
  kind: "japanese" | "romaji" | "text";
};

function createSearchEntry(value: string, kind: SearchEntry["kind"]): SearchEntry {
  const normalized = normalizeSearchValue(value);
  const hiragana = normalizeSearchValue(wanakanaModule!.toHiragana(normalized));
  return {
    normalized,
    hiragana,
    compact: normalized.replace(/\s+/g, ""),
    compactHiragana: hiragana.replace(/\s+/g, ""),
    kind,
  };
}

function createSearchVariants(query: string): string[] {
  const normalized = normalizeSearchValue(query);
  if (!normalized) return [];

  const hiragana = normalizeSearchValue(wanakanaModule!.toHiragana(normalized));
  return Array.from(new Set([
    normalized,
    hiragana,
    normalized.replace(/\s+/g, ""),
    hiragana.replace(/\s+/g, ""),
  ].filter(Boolean)));
}

function searchEntryMatches(entry: SearchEntry, variants: string[]): boolean {
  return variants.some((variant) => {
    if (!variant) return false;

    if (entry.kind === "romaji") {
      // Romaji hanya cocok dari karakter pertama string, bukan dari tengah
      // atau awal token berikutnya. Contoh: "aki" tidak cocok dengan "noboru".
      if (!/^[a-z\s]+$/i.test(variant)) return false;
      const compactVariant = variant.replace(/\s+/g, "");
      return entry.normalized.startsWith(variant) ||
        entry.compact.startsWith(compactVariant);
    }

    if (entry.kind === "japanese") {
      // Kanji/kana juga memakai prefix matching agar hasil konsisten.
      return entry.normalized.startsWith(variant) ||
        entry.hiragana.startsWith(variant) ||
        entry.compact.startsWith(variant.replace(/\s+/g, "")) ||
        entry.compactHiragana.startsWith(variant.replace(/\s+/g, ""));
    }

    // Arti Bahasa Indonesia juga dicocokkan dari awal, bukan substring.
    return entry.normalized.startsWith(variant);
  });
}

function getVerbSearchEntries(verb: ConjugatedVerb): SearchEntry[] {
  const entries: SearchEntry[] = [
    createSearchEntry(verb.kanji, "japanese"),
    createSearchEntry(verb.kana, "japanese"),
    createSearchEntry(verb.romaji, "romaji"),
    createSearchEntry(verb.meaning, "text"),
  ];

  verb.forms.forEach((form) => {
    entries.push(
      createSearchEntry(form.kana, "japanese"),
      createSearchEntry(form.romaji, "romaji"),
      createSearchEntry(rubyToPlainText(form.ruby), "japanese"),
    );
  });

  return entries.filter((entry) => entry.normalized.length > 0);
}

function findMatchingConjugation(verb: ConjugatedVerb, query: string): ConjugatedForm | undefined {
  const variants = createSearchVariants(query);
  if (!variants.length) return undefined;

  return verb.forms.find((form) => {
    const candidates = [
      createSearchEntry(form.kana, "japanese"),
      createSearchEntry(form.romaji, "romaji"),
      createSearchEntry(rubyToPlainText(form.ruby), "japanese"),
    ];
    return candidates.some((candidate) => searchEntryMatches(candidate, variants));
  });
}

function romanizeFormWithSpacing(verb: VerbData, formKana: string, formId: string): string {
  const romanized = romanizeForm(verb, formKana);
  if (formId === "te-iru") {
    // Pisahkan verba bentuk て/で dari verba bantu いる: aite iru, yonde iru.
    return romanized.replace(/(te|de)iru$/i, "$1 iru");
  }
  if (formId === "masenDeshita") {
    return romanized.replace(/masendeshita$/i, "masen deshita");
  }
  return romanized;
}

function furiganaToSafeHtml(source: string): string {
  return source.split(/(\{[^{}]+\})/g).map((part) => {
    if (part.startsWith("{") && part.endsWith("}") && part.includes("|")) {
      const inner = part.slice(1, -1);
      const divider = inner.indexOf("|");
      const base = inner.slice(0, divider);
      const reading = inner.slice(divider + 1);
      return `<ruby>${escapeHtml(base)}<rt>${escapeHtml(reading)}</rt></ruby>`;
    }
    return escapeHtml(part);
  }).join("");
}

const grammarFormReadings: Record<string, string> = {
  "辞書形": "じしょけい",
  "ます形": "ますけい",
  "て形": "てけい",
  "た形": "たけい",
  "ない形": "ないけい",
  "可能形": "かのうけい",
  "意向形": "いこうけい",
  "条件形": "じょうけんけい",
  "命令形": "めいれいけい",
  "受身形": "うけみけい",
  "使役形": "しえきけい",
  "たい形": "たいけい",
  "使役受身形": "しえきうけみけい",
};

function makeGrammarFormRuby(value: string): string {
  const reading = grammarFormReadings[value];
  if (!reading) return escapeHtml(value);
  return `<ruby>${escapeHtml(value)}<rt>${escapeHtml(reading)}</rt></ruby>`;
}

// Kata dengan beberapa kelompok kanji dan okurigana memerlukan pembacaan khusus.
// Prefix ini menjaga okurigana tetap tampil sebagai kana biasa.
const specialRubyPrefixes: Record<string, { reading: string; html: string }> = {
  "引っ越す": {
    reading: "ひっこ",
    html: "<ruby>引<rt>ひ</rt></ruby>っ<ruby>越<rt>こ</rt></ruby>",
  },
  "間に合う": {
    reading: "まにあ",
    html: "<ruby>間<rt>ま</rt></ruby>に<ruby>合<rt>あ</rt></ruby>",
  },
  "付き合う": {
    reading: "つきあ",
    html: "<ruby>付<rt>つ</rt></ruby>き<ruby>合<rt>あ</rt></ruby>",
  },
  "お出でになる": {
    reading: "おいでにな",
    html: "お<ruby>出<rt>い</rt></ruby>でにな",
  },
  "思い出す": {
    reading: "おもいだ",
    html: "<ruby>思<rt>おも</rt></ruby>い<ruby>出<rt>だ</rt></ruby>",
  },
  "買い物する": {
    reading: "かいもの",
    html: "<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>",
  },
  "ご覧になる": {
    reading: "ごらんにな",
    html: "ご<ruby>覧<rt>らん</rt></ruby>にな",
  },
  "差し上げる": {
    reading: "さしあげ",
    html: "<ruby>差<rt>さ</rt></ruby>し<ruby>上<rt>あ</rt></ruby>げ",
  },
  "取り替える": {
    reading: "とりかえ",
    html: "<ruby>取<rt>と</rt></ruby>り<ruby>替<rt>か</rt></ruby>え",
  },
  "乗り換える": {
    reading: "のりかえ",
    html: "<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>え",
  },
  "引き出す": {
    reading: "ひきだ",
    html: "<ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>",
  },
  "降り出す": {
    reading: "ふりだ",
    html: "<ruby>降<rt>ふ</rt></ruby>り<ruby>出<rt>だ</rt></ruby>",
  },
  "召し上がる": {
    reading: "めしあが",
    html: "<ruby>召<rt>め</rt></ruby>し<ruby>上<rt>あ</rt></ruby>が",
  },
  "申し上げる": {
    reading: "もうしあげ",
    html: "<ruby>申<rt>もう</rt></ruby>し<ruby>上<rt>あ</rt></ruby>げ",
  },
  "役に立つ": {
    reading: "やくにた",
    html: "<ruby>役<rt>やく</rt></ruby>に<ruby>立<rt>た</rt></ruby>",
  },
};

function makeRubyHtml(verb: VerbData, formKana: string): string {
  const plain = escapeHtml(formKana);
  if (!verb.kanji || verb.kanji === verb.kana) return plain;

  const special = specialRubyPrefixes[verb.kanji];
  if (special && formKana.startsWith(special.reading)) {
    return `${special.html}${escapeHtml(formKana.slice(special.reading.length))}`;
  }

  // 来る mempunyai perubahan bacaan く -> き/こ bergantung bentuknya.
  if (verb.kanji === "来る" && verb.kana === "くる") {
    const reading = Array.from(formKana)[0];
    if (["く", "き", "こ"].includes(reading)) {
      return `<ruby>来<rt>${reading}</rt></ruby>${escapeHtml(Array.from(formKana).slice(1).join(""))}`;
    }
  }

  // Pisahkan bagian kanji dari okurigana, misalnya 食べる -> 食 + べる.
  const kanjiChars = Array.from(verb.kanji);
  const firstKanaIndex = kanjiChars.findIndex((char) => /[\u3040-\u309f]/.test(char));
  if (firstKanaIndex > 0) {
    const kanjiPart = kanjiChars.slice(0, firstKanaIndex).join("");
    const kanaSuffix = kanjiChars.slice(firstKanaIndex).join("");
    const kanaChars = Array.from(verb.kana);

    if (kanaChars.join("").endsWith(kanaSuffix)) {
      const readingPrefix = kanaChars.slice(0, kanaChars.length - Array.from(kanaSuffix).length).join("");
      if (readingPrefix && formKana.startsWith(readingPrefix)) {
        return `<ruby>${escapeHtml(kanjiPart)}<rt>${escapeHtml(readingPrefix)}</rt></ruby>${escapeHtml(formKana.slice(readingPrefix.length))}`;
      }
    }
  }

  // Fallback aman: tetap tampilkan kana daripada membuat furigana yang salah.
  return plain;
}

function romanizeForm(verb: VerbData, formKana: string): string {
  // A small っ immediately before する geminates the first consonant of the suffix.
  // Romanize the complete form so たっする / ばっする become tassuru / bassuru.
  if (verb.type === "Irregular" && verb.kana.endsWith("っする")) {
    return wanakanaModule!.toRomaji(formKana);
  }

  if (verb.type === "Irregular" && verb.kana.endsWith("する")) {
    const prefixKana = verb.kana.slice(0, -2);
    const prefixRomaji = verb.romaji.replace(/\s*suru$/i, "").trim();
    const suffixRomaji = wanakanaModule!.toRomaji(formKana.slice(prefixKana.length));
    return [prefixRomaji, suffixRomaji].filter(Boolean).join(" ");
  }

  if (verb.type === "Irregular" && verb.kana.endsWith("くる")) {
    const prefixKana = verb.kana.slice(0, -2);
    const prefixRomaji = verb.romaji.replace(/\s*kuru$/i, "").trim();
    const suffixRomaji = wanakanaModule!.toRomaji(formKana.slice(prefixKana.length));
    return [prefixRomaji, suffixRomaji].filter(Boolean).join(" ");
  }

  return wanakanaModule!.toRomaji(formKana);
}

function getFormMeaning(verb: VerbData, formId: string): string {
  const base = `“${verb.meaning}”`;
  switch (formId) {
    case "dict":
      return `Makna dasar: ${verb.meaning}.`;
    case "masu":
      return `Bentuk sopan nonlampau dari ${base}. Dipakai untuk menyatakan kebiasaan, fakta, atau tindakan yang akan dilakukan dengan bahasa sopan.`;
    case "te":
      return `Bentuk sambung: ${base}, lalu/dan …. Juga dipakai dalam permintaan dan beberapa pola tata bahasa. Bentuk て saja tidak otomatis berarti “sedang …”.`;
    case "te-iru":
      return verb.teIruMeaning || `Pola 〜ている. Bergantung pada jenis verba dan konteks, maknanya dapat berupa aksi yang sedang berlangsung, keadaan hasil, atau kebiasaan.`;
    case "ta":
      return `Bentuk lampau: menyatakan tindakan atau kejadian yang sudah terjadi. Terjemahan alaminya mengikuti konteks dan makna dasar ${base}.`;
    case "nai":
      return `Bentuk negatif: menyatakan tidak melakukan atau tidak mengalami ${base}.`;
    case "potential":
      if (verb.kana === "ある") {
        return "Pengecualian: ある tidak memakai bentuk potensial biasa. Untuk menyatakan sesuatu bisa ada atau mungkin terjadi, gunakan あり得る（ありうる／ありえる）。";
      }
      return `Bentuk potensial: menyatakan bisa atau mampu melakukan/mengalami ${base}.`;
    case "volitional":
      return `Bentuk ajakan atau niat: “ayo/mari …” atau “akan …”, sesuai konteks.`;
    case "conditional":
      return `Bentuk syarat 〜ば: “jika …”, berdasarkan tindakan atau keadaan ${base}.`;
    case "imperative":
      return `Bentuk perintah langsung untuk meminta seseorang melakukan tindakan terkait ${base}. Tingkat ketegasannya bergantung konteks.`;
    case "passive":
      return `Bentuk pasif. Pada verba transitif, subjek menerima tindakan; pada beberapa verba intransitif, bentuk pasif tidak langsung dapat menyatakan pihak yang terkena dampak.`;
    case "tai":
      return `Bentuk keinginan 〜たい: menyatakan ingin melakukan atau mengalami ${base}.`;
    case "causative-passive":
      return `Bentuk kausatif-pasif: menyatakan dipaksa atau terpaksa melakukan tindakan terkait ${base}.`;
    case "causative":
      return `Bentuk kausatif: membuat, menyuruh, atau membiarkan seseorang melakukan tindakan terkait ${base}.`;
    default:
      return `Bentuk konjugasi dari ${base}.`;
  }
}

type ExampleToken = { html: string; romaji: string };

const exampleWords: Record<string, ExampleToken> = {
  ashita: { html: "<ruby>明日<rt>あした</rt></ruby>", romaji: "ashita" },
  kinou: { html: "<ruby>昨日<rt>きのう</rt></ruby>", romaji: "kinou" },
  mainichi: { html: "<ruby>毎日<rt>まいにち</rt></ruby>", romaji: "mainichi" },
  watashi: { html: "<ruby>私<rt>わたし</rt></ruby>", romaji: "watashi" },
  jikan: { html: "<ruby>時間<rt>じかん</rt></ruby>", romaji: "jikan" },
  sensei: { html: "<ruby>先生<rt>せんせい</rt></ruby>", romaji: "sensei" },
  gakusei: { html: "<ruby>学生<rt>がくせい</rt></ruby>", romaji: "gakusei" },
  hayaku: { html: "<ruby>早<rt>はや</rt></ruby>く", romaji: "hayaku" },
  issho: { html: "<ruby>一緒<rt>いっしょ</rt></ruby>に", romaji: "issho ni" },
  ima: { html: "<ruby>今<rt>いま</rt></ruby>", romaji: "ima" },
  sore: { html: "それ", romaji: "sore" },
  comma: { html: "、", romaji: "," },
  period: { html: "。", romaji: "." },
  bang: { html: "！", romaji: "!" },
};

function composeExample(tokens: ExampleToken[], translation: string): FormExample {
  const html = tokens.map((token) => token.html).join("");
  let romaji = "";
  for (const token of tokens) {
    if (!token.romaji) continue;
    if (/^[,.!?]/.test(token.romaji)) {
      romaji += token.romaji;
    } else {
      if (romaji && !/ $/.test(romaji)) romaji += " ";
      romaji += token.romaji;
    }
  }
  return { html, romaji, translation };
}

function getExampleGloss(verb: VerbData): string {
  return verb.meaning
    .split(";")[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/（[^）]*）/g, "")
    .split("/")[0]
    .trim();
}

function negateGloss(gloss: string): string {
  return /^tidak\s+/i.test(gloss) ? gloss.replace(/^tidak\s+/i, "") : `tidak ${gloss}`;
}

const passiveGlossOverrides: Record<string, string> = {
  "makan": "dimakan",
  "minum": "diminum",
  "memasak": "dimasak",
  "memakai": "dipakai",
  "meminjam": "dipinjam",
  "meminjamkan": "dipinjamkan",
  "memotong": "dipotong",
  "mematikan": "dimatikan",
  "meminta": "diminta",
  "memanggil": "dipanggil",
  "memilih": "dipilih",
  "memukul": "dipukul",
  "memutar": "diputar",
  "memeriksa": "diperiksa",
  "memulai": "dimulai",
  "memasukkan": "dimasukkan",
  "memanaskan": "dipanaskan",
  "mengirim": "dikirim",
  "mengeluarkan": "dikeluarkan",
  "mengambil": "diambil",
  "mengajar": "diajar",
  "menggunakan": "digunakan",
  "mengajak": "diajak",
  "mengangkat": "diangkat",
  "mengundang": "diundang",
  "mengukur": "diukur",
  "mengikat": "diikat",
  "mengolah": "diolah",
  "mengisi": "diisi",
};

function toPassiveGloss(gloss: string): string | null {
  const word = gloss.trim().toLowerCase();
  if (!word || word.includes(" ")) return null;
  if (passiveGlossOverrides[word]) return passiveGlossOverrides[word];
  if (/^di/.test(word)) return word;
  if (/^(ber|ter|ke|tidak|me)/.test(word) === false) {
    return null;
  }
  if (/^meny/.test(word)) {
    return word === "menyanyi" ? "dinyanyikan" : `di${"s"}${word.slice(4)}`;
  }
  if (/^meng/.test(word)) {
    const rest = word.slice(4);
    if (/^[aeiou]/.test(rest)) return null;
    return `di${rest}`;
  }
  if (/^mem/.test(word)) {
    const rest = word.slice(3);
    if (/^[aeiou]/.test(rest) || rest.startsWith("m")) return null;
    return `di${rest}`;
  }
  if (/^men/.test(word)) {
    const rest = word.slice(3);
    if (/^[aeiou]/.test(rest)) return `dit${rest}`;
    return `di${rest}`;
  }
  if (/^me/.test(word)) {
    const rest = word.slice(2);
    if (/^[aeiou]/.test(rest)) return null;
    return `di${rest}`;
  }
  return null;
}

const stateVerbKeys = new Set([
  "ある|ある",
  "居る|いる",
  "要る|いる",
  "おる|おる",
  "居る|おる",
  "出来る|できる",
  "分かる|わかる",
  "知る|しる",
  "見える|みえる",
  "聞こえる|きこえる",
  "違う|ちがう",
  "困る|こまる",
]);

const natureVerbKeys = new Set([
  "降る|ふる",
  "吹く|ふく",
  "晴れる|はれる",
  "曇る|くもる",
  "咲く|さく",
  "鳴く|なく",
  "鳴る|なる",
  "光る|ひかる",
  "燃える|もえる",
  "乾く|かわく",
  "暮れる|くれる",
  "止む|やむ",
  "降り出す|ふりだす",
]);

const changeVerbKeys = new Set([
  "なる|なる",
  "生まれる|うまれる",
  "死ぬ|しぬ",
  "終わる|おわる",
  "始まる|はじまる",
  "遅れる|おくれる",
  "驚く|おどろく",
  "届く|とどく",
  "残る|のこる",
  "変わる|かわる",
  "上がる|あがる",
  "下がる|さがる",
  "怪我する|けがする",
  "存在する|そんざいする",
]);

const honorificVerbKeys = new Set([
  "いらっしゃる|いらっしゃる",
  "お出でになる|おいでになる",
  "ご覧になる|ごらんになる",
  "召し上がる|めしあがる",
  "伺う|うかがう",
  "申し上げる|もうしあげる",
  "差し上げる|さしあげる",
  "くださる|くださる",
  "おっしゃる|おっしゃる",
  "なさる|なさる",
  "参る|まいる",
  "お休みになる|おやすみになる",
]);

const nonActionVerbKeys = new Set([
  ...stateVerbKeys,
  ...natureVerbKeys,
  ...changeVerbKeys,
]);

const noBasicExampleKeys = new Set([
  ...stateVerbKeys,
  "なる|なる",
  "生まれる|うまれる",
  "死ぬ|しぬ",
]);

const noTeIruExampleKeys = new Set([
  "ある|ある",
  "居る|いる",
  "要る|いる",
  "おる|おる",
  "居る|おる",
  "なる|なる",
  "出来る|できる",
]);

const noRequestExampleKeys = new Set([
  ...stateVerbKeys,
  ...natureVerbKeys,
  ...changeVerbKeys,
]);

function example(html: string, romaji: string, translation: string): FormExample {
  return { html, romaji, translation };
}

const verbExampleOverrides: Record<string, Record<string, FormExample>> = {
  "ある|ある": {
    dict: example("<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>がある。", "tsukue no ue ni hon ga aru.", "Di atas meja ada buku."),
    masu: example("<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>があります。", "tsukue no ue ni hon ga arimasu.", "Di atas meja ada buku."),
    masen: example("<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>はありません。", "tsukue no ue ni hon wa arimasen.", "Di atas meja tidak ada buku."),
    mashita: example("<ruby>昨日<rt>きのう</rt></ruby>、<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>がありました。", "kinou, tsukue no ue ni hon ga arimashita.", "Kemarin di atas meja ada buku."),
    masenDeshita: example("<ruby>昨日<rt>きのう</rt></ruby>、<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>はありませんでした。", "kinou, tsukue no ue ni hon wa arimasen deshita.", "Kemarin di atas meja tidak ada buku."),
    ta: example("<ruby>昨日<rt>きのう</rt></ruby>、<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>があった。", "kinou, tsukue no ue ni hon ga atta.", "Kemarin di atas meja ada buku."),
    nai: example("<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>はない。", "tsukue no ue ni hon wa nai.", "Di atas meja tidak ada buku."),
    nakatta: example("<ruby>昨日<rt>きのう</rt></ruby>、<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>はなかった。", "kinou, tsukue no ue ni hon wa nakatta.", "Kemarin di atas meja tidak ada buku."),
    potential: example("そんなこともありうる。", "sonna koto mo ariuru.", "Hal seperti itu pun mungkin terjadi."),
    conditional: example("<ruby>お金<rt>おかね</rt></ruby>があれば、<ruby>買<rt>か</rt></ruby>います。", "okane ga areba, kaimasu.", "Kalau ada uang, (saya) beli."),
  },
  "なる|なる": {
    dict: example("<ruby>春<rt>はる</rt></ruby>になる。", "haru ni naru.", "Menjadi musim semi."),
    masu: example("<ruby>春<rt>はる</rt></ruby>になります。", "haru ni narimasu.", "Menjadi musim semi."),
    masen: example("まだ<ruby>春<rt>はる</rt></ruby>になりません。", "mada haru ni narimasen.", "Belum menjadi musim semi."),
    mashita: example("やっと<ruby>春<rt>はる</rt></ruby>になりました。", "yatto haru ni narimashita.", "Akhirnya menjadi musim semi."),
    masenDeshita: example("まだ<ruby>春<rt>はる</rt></ruby>になりませんでした。", "mada haru ni narimasen deshita.", "Belum menjadi musim semi."),
    te: example("<ruby>春<rt>はる</rt></ruby>になって、<ruby>花<rt>はな</rt></ruby>が<ruby>咲<rt>さ</rt></ruby>きました。", "haru ni natte, hana ga sakimashita.", "Musim semi tiba, bunga bermekaran."),
    "te-iru": example("<ruby>春<rt>はる</rt></ruby>になっている。", "haru ni natte iru.", "Sudah menjadi musim semi."),
    ta: example("<ruby>春<rt>はる</rt></ruby>になった。", "haru ni natta.", "Menjadi musim semi."),
    nai: example("まだ<ruby>春<rt>はる</rt></ruby>にならない。", "mada haru ni naranai.", "Belum menjadi musim semi."),
    nakatta: example("まだ<ruby>春<rt>はる</rt></ruby>にならなかった。", "mada haru ni naranakatta.", "Belum menjadi musim semi."),
    conditional: example("<ruby>春<rt>はる</rt></ruby>になれば、<ruby>花<rt>はな</rt></ruby>が<ruby>咲<rt>さ</rt></ruby>きます。", "haru ni nareba, hana ga sakimasu.", "Kalau musim semi tiba, bunga bermekaran."),
  },
  "分かる|わかる": {
    "te-iru": example("<ruby>私<rt>わたし</rt></ruby>はもう<ruby>分<rt>わ</rt></ruby>かっている。", "watashi wa mou wakatte iru.", "Saya sudah paham."),
  },
  "知る|しる": {
    "te-iru": example("<ruby>私<rt>わたし</rt></ruby>は<ruby>彼<rt>かれ</rt></ruby>の<ruby>名前<rt>なまえ</rt></ruby>を<ruby>知<rt>し</rt></ruby>っている。", "watashi wa kare no namae o shitte iru.", "Saya tahu namanya."),
  },
  "見える|みえる": {
    "te-iru": example("<ruby>窓<rt>まど</rt></ruby>から<ruby>山<rt>やま</rt></ruby>が<ruby>見<rt>み</rt></ruby>えている。", "mado kara yama ga miete iru.", "Dari jendela gunung terlihat."),
  },
  "聞こえる|きこえる": {
    "te-iru": example("<ruby>隣<rt>となり</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>から<ruby>音<rt>おと</rt></ruby>が<ruby>聞<rt>き</rt></ruby>こえている。", "tonari no heya kara oto ga kikoete iru.", "Dari kamar sebelah terdengar suara."),
  },
};

function buildFormExample(
  verb: VerbData,
  formId: string,
  ruby: string,
  romaji: string
): FormExample | undefined {
  if (formId === "te-iru" && verb.teIruExample) {
    const separatorIndex = verb.teIruExample.indexOf("—");
    if (separatorIndex >= 0) {
      return {
        html: escapeHtml(verb.teIruExample.slice(0, separatorIndex).trim()),
        translation: verb.teIruExample.slice(separatorIndex + 1).trim(),
      };
    }
    return {
      html: escapeHtml(verb.teIruExample.trim()),
      translation: "",
    };
  }

  const key = `${verb.kanji}|${verb.kana}`;
  const override = verbExampleOverrides[key]?.[formId];
  if (override) return override;

  const gloss = getExampleGloss(verb);
  if (!gloss) return undefined;

  const { comma, period, bang } = exampleWords;
  const verbToken: ExampleToken = { html: ruby, romaji };
  const isHonorific = honorificVerbKeys.has(key);
  const isNonAction = nonActionVerbKeys.has(key);
  const isBlockedProductive = isHonorific || isNonAction;
  const canBasic = !noBasicExampleKeys.has(key);

  let tokens: ExampleToken[];
  let translation: string;

  switch (formId) {
    case "dict":
      if (!canBasic) return undefined;
      tokens = [exampleWords.ashita, comma, verbToken, period];
      translation = `Besok ${gloss}.`;
      break;
    case "masu":
      if (!canBasic) return undefined;
      tokens = [exampleWords.mainichi, comma, verbToken, period];
      translation = `Setiap hari ${gloss}.`;
      break;
    case "masen":
      if (!canBasic) return undefined;
      tokens = [exampleWords.ashita, comma, verbToken, period];
      translation = `Besok ${negateGloss(gloss)}.`;
      break;
    case "mashita":
      if (!canBasic) return undefined;
      tokens = [exampleWords.kinou, comma, verbToken, period];
      translation = `Kemarin ${gloss}.`;
      break;
    case "masenDeshita":
      if (!canBasic) return undefined;
      tokens = [exampleWords.kinou, comma, verbToken, period];
      translation = `Kemarin ${negateGloss(gloss)}.`;
      break;
    case "te":
      if (noRequestExampleKeys.has(key)) return undefined;
      tokens = [verbToken, { html: "ください", romaji: "kudasai" }, exampleWords.period];
      translation = `Tolong ${gloss}.`;
      break;
    case "te-iru":
      if (noTeIruExampleKeys.has(key)) return undefined;
      tokens = [exampleWords.ima, comma, verbToken, period];
      translation = `Sekarang sedang ${gloss}.`;
      break;
    case "ta":
      if (!canBasic) return undefined;
      tokens = [exampleWords.kinou, comma, verbToken, period];
      translation = `Kemarin ${gloss}.`;
      break;
    case "tai":
      if (isBlockedProductive) return undefined;
      tokens = [exampleWords.watashi, { html: "は", romaji: "wa" }, verbToken, period];
      translation = `Saya ingin ${gloss}.`;
      break;
    case "nai":
      if (!canBasic) return undefined;
      tokens = [exampleWords.ashita, comma, verbToken, period];
      translation = `Besok ${negateGloss(gloss)}.`;
      break;
    case "nakatta":
      if (!canBasic) return undefined;
      tokens = [exampleWords.kinou, comma, verbToken, period];
      translation = `Kemarin ${negateGloss(gloss)}.`;
      break;
    case "potential": {
      if (isBlockedProductive) return undefined;
      const passiveGloss = toPassiveGloss(gloss);
      if (passiveGloss && getTransitivity(verb) === "transitive") {
        tokens = [exampleWords.sore, { html: "は", romaji: "wa" }, verbToken, period];
        translation = `Itu bisa ${passiveGloss}.`;
      } else {
        tokens = [exampleWords.watashi, { html: "は", romaji: "wa" }, verbToken, period];
        translation = `Saya bisa ${gloss}.`;
      }
      break;
    }
    case "volitional":
      if (isBlockedProductive) return undefined;
      tokens = [exampleWords.issho, comma, verbToken, period];
      translation = `Ayo ${gloss} bersama.`;
      break;
    case "conditional":
      if (isBlockedProductive) return undefined;
      tokens = [
        exampleWords.jikan,
        { html: "が", romaji: "ga" },
        { html: "あれば", romaji: "areba" },
        comma,
        verbToken,
        period,
      ];
      translation = `Kalau ada waktu, ${gloss}.`;
      break;
    case "imperative":
      if (isBlockedProductive) return undefined;
      tokens = [exampleWords.hayaku, verbToken, bang];
      translation = `Cepat ${gloss}!`;
      break;
    case "passive": {
      if (isBlockedProductive) return undefined;
      if (getTransitivity(verb) !== "transitive") return undefined;
      const passiveGloss = toPassiveGloss(gloss);
      if (!passiveGloss) return undefined;
      tokens = [
        exampleWords.sore,
        { html: "は", romaji: "wa" },
        exampleWords.sensei,
        { html: "に", romaji: "ni" },
        verbToken,
        period,
      ];
      translation = `Itu ${passiveGloss} oleh guru.`;
      break;
    }
    case "causative":
      if (isBlockedProductive) return undefined;
      tokens = [
        exampleWords.sensei,
        { html: "は", romaji: "wa" },
        exampleWords.gakusei,
        { html: "に", romaji: "ni" },
        verbToken,
        period,
      ];
      translation = `Guru menyuruh siswa ${gloss}.`;
      break;
    case "causative-passive":
      if (isBlockedProductive) return undefined;
      tokens = [
        exampleWords.watashi,
        { html: "は", romaji: "wa" },
        exampleWords.mainichi,
        verbToken,
        period,
      ];
      translation = `Saya dipaksa ${gloss} setiap hari.`;
      break;
    default:
      return undefined;
  }

  return composeExample(tokens, translation);
}

function conjugate(verb: VerbData): ConjugatedForm[] {
  const { kana, type } = verb;
  let masu: string;
  let te: string;
  let ta: string;
  let nai: string;
  let potential: string;
  let volitional: string;
  let conditional: string;
  let imperative: string;
  let passive: string;
  let causative: string;
  let honorificTai: string | undefined;

  if (type === "Godan") {
    const kanaChars = Array.from(kana);
    const lastChar = kanaChars[kanaChars.length - 1] || "";
    const base = kanaChars.slice(0, -1).join("");
    const ending = godanEndings[lastChar];
    if (!ending) return [];

    masu = base + ending.i + "ます";
    te = base + ending.te;
    ta = base + ending.ta;
    nai = base + ending.a + "ない";
    potential = base + ending.e + "る";
    volitional = base + ending.o + "う";
    conditional = base + ending.e + "ば";
    imperative = base + ending.e;
    passive = base + ending.a + "れる";
    causative = base + ending.a + "せる";

    // 行く adalah pengecualian untuk て形 dan た形.
    if (kana === "ある") {
      // ある adalah godan, tetapi bentuk negatifnya tidak memakai あらない.
      nai = "ない";
      potential = "ありうる";
    }

    // Bentuk hormat ini punya konjugasi masu/te/ta khusus.
    const honorificGodanForms: Record<string, { masu: string; te: string; ta: string; tai: string; nai: string; imperative?: string }> = {
      "くださる": { masu: "くださいます", te: "くださって", ta: "くださった", tai: "くださりたい", nai: "くださらない", imperative: "ください" },
      "おっしゃる": { masu: "おっしゃいます", te: "おっしゃって", ta: "おっしゃった", tai: "おっしゃりたい", nai: "おっしゃらない", imperative: "おっしゃい" },
      "なさる": { masu: "なさいます", te: "なさって", ta: "なさった", tai: "なさりたい", nai: "なさらない", imperative: "なさい" },
      "いらっしゃる": { masu: "いらっしゃいます", te: "いらっしゃって", ta: "いらっしゃった", tai: "いらっしゃりたい", nai: "いらっしゃらない", imperative: "いらっしゃい" },
    };
    const honorific = honorificGodanForms[kana];
    if (honorific) {
      masu = honorific.masu;
      te = honorific.te;
      ta = honorific.ta;
      nai = honorific.nai;
      honorificTai = honorific.tai;
      if (honorific.imperative) imperative = honorific.imperative;
    }

    if (kana.endsWith("いく")) {
      const ikuBase = kana.slice(0, -2);
      te = ikuBase + "いって";
      ta = ikuBase + "いった";
    }
  } else if (type === "Ichidan") {
    if (!kana.endsWith("る")) return [];
    const stem = kana.slice(0, -1);
    masu = stem + "ます";
    te = stem + "て";
    ta = stem + "た";
    nai = stem + "ない";
    potential = stem + "られる";
    volitional = stem + "よう";
    conditional = stem + "れば";
    imperative = stem + "ろ";
    passive = stem + "られる";
    causative = stem + "させる";
  } else if (type === "Irregular" && kana.endsWith("する")) {
    const stem = kana.slice(0, -2);
    masu = stem + "します";
    te = stem + "して";
    ta = stem + "した";
    nai = stem + "しない";
    potential = stem + "できる";
    volitional = stem + "しよう";
    conditional = stem + "すれば";
    imperative = stem + "しろ";
    passive = stem + "される";
    causative = stem + "させる";
  } else if (type === "Irregular" && kana.endsWith("くる")) {
    const stem = kana.slice(0, -2);
    masu = stem + "きます";
    te = stem + "きて";
    ta = stem + "きた";
    nai = stem + "こない";
    potential = stem + "こられる";
    volitional = stem + "こよう";
    conditional = stem + "くれば";
    imperative = stem + "こい";
    passive = stem + "こられる";
    causative = stem + "こさせる";
  } else {
    // Jangan menganggap semua tipe tak dikenal sebagai 来る.
    return [];
  }

  const teIru = `${te}いる`;
  const masuStem = masu.slice(0, -2);
  const masen = masuStem + "ません";
  const mashita = masuStem + "ました";
  const masenDeshita = masuStem + "ませんでした";
  const tai = honorificTai ?? masuStem + "たい";
  const nakatta = nai.slice(0, -2) + "なかった";

  let causativePassive: string;
  if (type === "Godan") {
    const kanaChars = Array.from(kana);
    const lastChar = kanaChars[kanaChars.length - 1] || "";
    const base = kanaChars.slice(0, -1).join("");
    const ending = godanEndings[lastChar];
    if (!ending) return [];
    causativePassive = base + ending.a + "せられる";
  } else if (type === "Ichidan") {
    causativePassive = kana.slice(0, -1) + "させられる";
  } else if (type === "Irregular" && kana.endsWith("する")) {
    causativePassive = kana.slice(0, -2) + "させられる";
  } else {
    causativePassive = kana.slice(0, -2) + "こさせられる";
  }

  type RawForm = {
    id: string;
    name: string;
    jpName: string;
    kana: string;
    desc: string;
    variants?: { id: string; label: string; kana: string }[];
  };

  const definitions: RawForm[] = [
    { id: "dict", name: "Bentuk Kamus", jpName: "辞書形", kana, desc: "Bentuk dasar." },
    {
      id: "masu",
      name: "Bentuk Masu",
      jpName: "ます形",
      kana: masu,
      desc: "Bentuk sopan.",
      variants: [
        { id: "masen", label: "Sopan negatif", kana: masen },
        { id: "mashita", label: "Sopan lampau", kana: mashita },
        { id: "masenDeshita", label: "Sopan lampau negatif", kana: masenDeshita },
      ],
    },
    { id: "te", name: "Bentuk Te", jpName: "て形", kana: te, desc: "Menyambung klausa atau membentuk pola tata bahasa." },
    { id: "te-iru", name: "Bentuk ている", jpName: "〜ている", kana: teIru, desc: "Aksi berlangsung, keadaan hasil, atau kebiasaan (bergantung verba)." },
    { id: "ta", name: "Bentuk Lampau", jpName: "た形", kana: ta, desc: "Menyatakan lampau." },
    { id: "tai", name: "Bentuk たい", jpName: "たい形", kana: tai, desc: "Menyatakan keinginan." },
    {
      id: "nai",
      name: "Bentuk Negatif",
      jpName: "ない形",
      kana: nai,
      desc: "Bentuk negatif.",
      variants: [{ id: "nakatta", label: "Lampau negatif", kana: nakatta }],
    },
    { id: "potential", name: "Bentuk Potensial", jpName: "可能形", kana: potential, desc: "Menyatakan kemampuan melakukan sesuatu." },
    { id: "volitional", name: "Bentuk Ajakan / Niat", jpName: "意向形", kana: volitional, desc: "Menyatakan ajakan atau niat." },
    { id: "conditional", name: "Bentuk Kondisional", jpName: "条件形", kana: conditional, desc: "Menyatakan kondisi dengan ば." },
    { id: "imperative", name: "Bentuk Perintah", jpName: "命令形", kana: imperative, desc: "Bentuk perintah langsung." },
    { id: "passive", name: "Bentuk Pasif", jpName: "受身形", kana: passive, desc: "Menyatakan dikenai suatu tindakan." },
    { id: "causative", name: "Bentuk Kausatif", jpName: "使役形", kana: causative, desc: "Menyuruh atau membiarkan seseorang melakukan sesuatu." },
    { id: "causative-passive", name: "Bentuk Kausatif-Pasif", jpName: "使役受身形", kana: causativePassive, desc: "Menyatakan dipaksa atau terpaksa melakukan sesuatu." },
  ];

  return definitions.map((form): ConjugatedForm => {
    const formRuby = makeRubyHtml(verb, form.kana);
    const formRomaji = romanizeFormWithSpacing(verb, form.kana, form.id);
    return {
      id: form.id,
      name: form.name,
      jpName: form.jpName,
      kana: form.kana,
      desc: form.desc,
      ruby: formRuby,
      // Generate all forms from kana so DB typos in the romaji field do not leak into UI.
      romaji: formRomaji,
      meaning: getFormMeaning(verb, form.id),
      example: buildFormExample(verb, form.id, formRuby, formRomaji),
      variants: form.variants?.map((variant) => {
        const variantRuby = makeRubyHtml(verb, variant.kana);
        const variantRomaji = romanizeFormWithSpacing(verb, variant.kana, variant.id);
        return {
          id: variant.id,
          label: variant.label,
          kana: variant.kana,
          ruby: variantRuby,
          romaji: variantRomaji,
          example: buildFormExample(verb, variant.id, variantRuby, variantRomaji),
        };
      }),
    };
  });
}

function verbTypeLabel(type: string): string {
  if (type === "Godan") return "Godan · Kelompok I";
  if (type === "Ichidan") return "Ichidan · Kelompok II";
  if (type === "Irregular") return "Tidak beraturan · Kelompok III";
  return type || "Belum diklasifikasikan";
}

function getTransitivity(verb: VerbData): string {
  if (verb.transitivityAuditStatus === "pending_manual_review") return "unreviewed";
  const value = (verb.transitivity || "unreviewed").toLowerCase();
  return ["transitive", "intransitive", "both"].includes(value) ? value : "unreviewed";
}

function transitivityLabel(verb: VerbData): string {
  const value = getTransitivity(verb);
  if (value === "transitive") return "Transitif";
  if (value === "intransitive") return "Intransitif";
  if (value === "both") return "Keduanya";
  return "Belum dicek";
}

function transitivityClass(verb: VerbData): string {
  const value = getTransitivity(verb);
  if (value === "transitive") return "border-sky-400/30 bg-sky-400/10 text-sky-300";
  if (value === "intransitive") return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
  if (value === "both") return "border-violet-400/30 bg-violet-400/10 text-violet-300";
  return "border-[#817A73]/30 bg-[#817A73]/10 text-[#A3A099]";
}

// Tinggi kartu dibuat tetap supaya posisi tiap baris bisa dihitung saat virtualisasi.
const CARD_HEIGHT = 280;
const CARD_HEIGHT_SEARCH = 336; // ada tambahan teks "Bentuk cocok"
const OVERSCAN_ROWS = 3;
// Selipkan satu baris iklan setiap beberapa baris kartu, dibatasi agar
// daftar panjang tidak memuat puluhan iframe iklan sekaligus.
const INFEED_AD_EVERY_ROWS = 8;
const INFEED_AD_MAX = 6;
const INFEED_AD_DEFAULT_HEIGHT = 140;

type KonjugasiGridUnit =
  | { kind: "row"; row: number; top: number; height: number }
  | { kind: "ad"; slot: number; top: number; height: number };

function buildKonjugasiUnits(
  itemCount: number,
  columns: number,
  cardHeight: number,
  gap: number,
  adHeights: Record<number, number>
): KonjugasiGridUnit[] {
  const cols = Math.max(1, columns);
  const rows = Math.ceil(itemCount / cols);
  const units: KonjugasiGridUnit[] = [];
  let top = 0;
  let slot = 0;
  for (let row = 0; row < rows; row += 1) {
    units.push({ kind: "row", row, top, height: cardHeight });
    top += cardHeight + gap;
    if (
      (row + 1) % INFEED_AD_EVERY_ROWS === 0 &&
      row + 1 < rows &&
      slot < INFEED_AD_MAX
    ) {
      const measured = adHeights[slot];
      const height =
        typeof measured === "number" ? measured : INFEED_AD_DEFAULT_HEIGHT;
      const currentSlot = slot;
      slot += 1;
      if (height <= 0) continue;
      units.push({ kind: "ad", slot: currentSlot, top, height });
      top += height + gap;
    }
  }
  return units;
}

// memo: saat scroll hanya kartu baru yang dirender.
const VerbCard = memo(function VerbCard({
  verb: v,
  height,
  cardImage,
  query,
  onSelect,
  eager = false,
  highPriority = false,
}: {
  verb: ConjugatedVerb;
  height: number;
  cardImage: string;
  query: string;
  onSelect: (verb: ConjugatedVerb) => void;
  eager?: boolean;
  highPriority?: boolean;
}) {
  const matchingForm = query ? findMatchingConjugation(v, query) : undefined;
  // Di kartu sempit (HP) nama panjang menutupi badge level, jadi cukup nomor kelompoknya.
  const shortTypeLabel = ({ Godan: "Kelompok I", Ichidan: "Kelompok II", Irregular: "Kelompok III" } as Record<string, string>)[v.type];

  return (
    <button
      type="button"
          onClick={() => onSelect(v)}
      style={{ height }}
      aria-label={`Lihat konjugasi ${v.kanji} (${v.meaning})`}
      className="fude-akari-photo-card @container relative bg-[#1E1D1B] text-inherit border border-[#33312E] rounded-2xl overflow-hidden px-3 sm:px-4 pt-10 pb-5 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#C93438]/60 hover:-translate-y-0.5 active:scale-[0.98] transition-all min-w-0 group shadow-xl"
    >
      <Image src={cardImage} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={highPriority ? "high" : undefined} aria-hidden="true" className="fude-akari-photo-card__image absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500" />
      <div className="fude-akari-photo-card__wash absolute inset-0 bg-gradient-to-t from-[#121110] via-[#121110]/80 to-transparent"></div>
      <div className="fude-akari-photo-card__vignette absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,17,16,0.7)_0%,rgba(18,17,16,0.4)_45%,transparent_75%)]"></div>
      <span className="fude-akari-photo-card__label absolute top-3 left-2 @min-[220px]:left-3 z-10 text-[10px] font-bold px-2 py-0.5 rounded-md border border-[#B8860B]/40 bg-[#121110]/70 text-[#E7C46A] backdrop-blur-sm">
        {v.jlptLevel}
      </span>
      <span className={`fude-akari-type-badge absolute top-3 right-2 @min-[220px]:right-3 z-10 text-[10px] font-bold px-2 py-0.5 rounded-md border backdrop-blur-sm uppercase @min-[220px]:tracking-wider ${typeBadgeClass(v.type)}`}>
        {shortTypeLabel ? (
          <>
            <span className={v.type === "Irregular" ? "@min-[290px]:hidden" : "@min-[220px]:hidden"}>{shortTypeLabel}</span>
            <span className={v.type === "Irregular" ? "hidden @min-[290px]:inline" : "hidden @min-[220px]:inline"}>{verbTypeLabel(v.type)}</span>
          </>
        ) : verbTypeLabel(v.type)}
      </span>
      <div className="relative z-10 flex flex-col items-center justify-center w-full [&>span:first-child]:w-full">
        <JapaneseReading
          allowIndexFallback
          kana={v.kana}
          romaji={v.romaji}
          translation={v.meaning}
          contentClassName="block w-full text-center"
          kanaClassName="fude-akari-photo-card__copy mt-1 font-mincho text-sm text-[#EAE6DD] truncate"
          romajiClassName="fude-akari-photo-card__muted mt-1 text-xs text-[#A3A099] truncate"
          translationClassName="fude-akari-photo-card__copy mt-2 min-h-[2.75em] text-sm font-bold text-[#EAE6DD] leading-snug line-clamp-2!"
        >
          <FitText maxSize={44} minSize={18} className="fude-akari-photo-card__title font-mincho text-[#EAE6DD] font-bold group-hover:text-[#C93438] transition-colors">
            {v.kanji}
          </FitText>
        </JapaneseReading>
        <span className={`mt-2 text-[10px] font-bold px-2 py-1 rounded-md border ${transitivityClass(v)}`}>
          {transitivityLabel(v)}
        </span>
        {matchingForm && (
          <p className="fude-akari-photo-card__accent mt-2 text-xs text-[#E7C46A] leading-relaxed line-clamp-2">
            Bentuk cocok: <span className="furigana-inline font-mincho text-sm [&_rt]:text-[0.7em] [&_rt]:text-[#D6AD4F]" dangerouslySetInnerHTML={{ __html: matchingForm.ruby }} />
            <span className="text-[#A3A099]"> · {matchingForm.name}</span>
          </p>
        )}
      </div>
    </button>
  );
});

export default function Konjugasi() {
  const [search, setSearch] = useState("");
  const [selectedVerb, setSelectedVerb] = useState<ConjugatedVerb | null>(null);
  useBodyScrollLock(Boolean(selectedVerb));
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [transitivityFilter, setTransitivityFilter] = useState<string>("all");
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [virtualRange, setVirtualRange] = useState({ startUnit: 0, endUnit: 8, columns: 2, gap: 12 });
  const [adHeights, setAdHeights] = useState<Record<number, number>>({});
  const handleAdHeight = useCallback((slot: number, height: number) => {
    setAdHeights((current) => {
      const previous = current[slot];
      if (previous !== undefined && Math.abs(previous - height) < 1) {
        return current;
      }
      return { ...current, [slot]: height };
    });
  }, []);
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  const [verbsData, setVerbsData] = useState<VerbData[]>([]);
const [isLoadingKamus, setIsLoadingKamus] = useState(true);
const [kamusLoadError, setKamusLoadError] = useState<string | null>(null);

  // Kata kerja N3 terkunci sampai semua bab Minna no Nihongo selesai,
  // sama seperti kunci N3 di Peta Belajar. Admin tetap bisa melihat semua.
  const progress = useLearningProgress();
  const { isAdmin } = useAdminAccess();
  const n3UnlockBab = getJlptUnlockBab("N3") ?? 51;
  const n3Locked = !isAdmin && progress < n3UnlockBab;

useEffect(() => {
  let active = true;

  Promise.all([
    import("../../data/kamus-kerja.json"),
    import("wanakana"),
  ])
    .then(([kamusModule, wanakana]) => {
      if (!active) return;

      // Pastikan Wanakana tersedia sebelum data kamus diproses.
      wanakanaModule = wanakana;

      setVerbsData(kamusModule.default as VerbData[]);
    })
    .catch((error) => {
      console.error("Gagal memuat kamus konjugasi:", error);

      if (active) {
        setKamusLoadError("Kamus konjugasi gagal dimuat.");
      }
    })
    .finally(() => {
      if (active) {
        setIsLoadingKamus(false);
      }
    });

  return () => {
    active = false;
  };
}, []);

  const conjugationsData = useMemo<ConjugatedVerb[]>(() => {
  return verbsData
    .map((v: VerbData): ConjugatedVerb => ({
      ...v,
      forms: conjugate(v),
    }))
    .filter((v: ConjugatedVerb) => v.forms.length > 0);
}, [verbsData]);

  useEffect(() => {
    let currentPool = [...bgImages].sort(() => Math.random() - 0.5);
    let poolIndex = 0;
    const newMap: Record<string, string> = {};
    conjugationsData.forEach((v: ConjugatedVerb) => {
      if (poolIndex >= currentPool.length) {
        currentPool = [...bgImages].sort(() => Math.random() - 0.5);
        poolIndex = 0;
      }
      newMap[v.kanji] = currentPool[poolIndex];
      poolIndex++;
    });

    const mapTimeout = window.setTimeout(() => setImageMap(newMap), 0);
    return () => window.clearTimeout(mapTimeout);
  }, [conjugationsData]);

  useEffect(() => {
    const el = panelRef.current;
    if (!selectedVerb || !el) return;
    const CLOSE_THRESHOLD = 110; 
    let startY = 0;
    let prevY = 0;
    let dy = 0;
    let inHandle = false;
    let active = false;
    const isMobile = () => window.matchMedia("(max-width: 767px)").matches;
    const onStart = (e: TouchEvent) => {
      if (!isMobile()) return;
      startY = prevY = e.touches[0].clientY;
      dy = 0; active = false;
      inHandle = !!(e.target as HTMLElement).closest("[data-sheet-handle]");
    };
    const onMove = (e: TouchEvent) => {
      if (!isMobile()) return;
      const y = e.touches[0].clientY;
      const atTop = inHandle || (scrollRef.current?.scrollTop ?? 0) <= 0;
      if (!active && atTop && y > prevY) {
        active = true; startY = prevY; setDragging(true);
      }
      if (active) {
        dy = y - startY;
        if (dy <= 0) { active = false; dy = 0; setDragging(false); setDragY(0); }
        else { e.preventDefault(); setDragY(dy); }
      }
      prevY = y;
    };
    const onEnd = () => {
      if (!active) return;
      active = false; setDragging(false);
      if (dy > CLOSE_THRESHOLD) {
        setDragY(window.innerHeight); 
        setTimeout(() => { setSelectedVerb(null); setDragY(0); }, 220);
      } else { setDragY(0); }
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [selectedVerb]);

  // Daftar yang boleh tampil: sembunyikan entri N3 selama N3 masih terkunci.
  const availableVerbs = useMemo(
    () =>
      n3Locked
        ? conjugationsData.filter((v: ConjugatedVerb) => v.jlptLevel !== "N3")
        : conjugationsData,
    [conjugationsData, n3Locked]
  );

  // Kalau filter sedang di N3 lalu N3 terkunci (mis. progres direset), kembali ke Semua.
  useEffect(() => {
    if (n3Locked && levelFilter === "N3") {
      const timeout = window.setTimeout(() => setLevelFilter("all"), 0);
      return () => window.clearTimeout(timeout);
    }
  }, [n3Locked, levelFilter]);

  const verbTypes = Array.from(new Set(availableVerbs.map((v: ConjugatedVerb) => v.type)));

  const transitivityFilters: { id: TransitivityFilter; label: string }[] = [
    { id: "all", label: "Semua" },
    { id: "transitive", label: "Transitif" },
    { id: "intransitive", label: "Intransitif" },
    { id: "both", label: "Keduanya" },
    { id: "unreviewed", label: "Belum dicek" },
  ];

  // Indeks pencarian dibuat sekali dari kata dasar dan seluruh bentuk konjugasinya.
  // Bentuk ruby turut diindeks agar pencarian kanji seperti 食べた juga ditemukan.
  const searchableVerbs = useMemo(
    () => availableVerbs.map((verb) => ({
      verb,
      entries: getVerbSearchEntries(verb),
    })),
    [availableVerbs]
  );

  // Input dan filter langsung merespons; daftar kartu menyusul di prioritas rendah.
  const deferredSearch = useDeferredValue(search);
  const deferredLevel = useDeferredValue(levelFilter);
  const deferredType = useDeferredValue(typeFilter);
  const deferredTransitivity = useDeferredValue(transitivityFilter);
  const query = deferredSearch.trim();
  const isFilterPending =
    deferredSearch !== search ||
    deferredLevel !== levelFilter ||
    deferredType !== typeFilter ||
    deferredTransitivity !== transitivityFilter;

  const filteredVerbs = useMemo(() => {
    const variants = query ? createSearchVariants(query) : [];
    return searchableVerbs
      .filter(({ verb, entries }) =>
        (deferredType === "all" || verb.type === deferredType) &&
        (deferredLevel === "all" || verb.jlptLevel === deferredLevel) &&
        (deferredTransitivity === "all" || getTransitivity(verb) === deferredTransitivity) &&
        (!variants.length || entries.some((entry) => searchEntryMatches(entry, variants)))
      )
      .map(({ verb }) => verb);
  }, [searchableVerbs, query, deferredType, deferredLevel, deferredTransitivity]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    const add = (key: string) => { result[key] = (result[key] || 0) + 1; };
    availableVerbs.forEach((v) => {
      add(`level:${v.jlptLevel}`);
      add(`type:${v.type}`);
      add(`trans:${getTransitivity(v)}`);
    });
    return result;
  }, [availableVerbs]);

  const cardHeight = query ? CARD_HEIGHT_SEARCH : CARD_HEIGHT;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    let animationFrame = 0;
    // Layout hanya diukur saat resize atau jumlah item berubah, bukan tiap scroll.
    let columns = 1;
    let gap = 0;
    let gridTop = 0;

    const measure = () => {
      const style = window.getComputedStyle(grid);
      columns = Math.max(1, style.gridTemplateColumns.trim().split(/\s+/).length);
      gap = parseFloat(style.rowGap) || 0;
      gridTop = grid.getBoundingClientRect().top + window.scrollY;
    };

    const computeRange = () => {
      const units = buildKonjugasiUnits(
        filteredVerbs.length,
        columns,
        cardHeight,
        gap,
        adHeights
      );

      const viewportTop = Math.max(0, window.scrollY - gridTop);
      const viewportBottom = Math.max(0, window.scrollY + window.innerHeight - gridTop);

      let firstVisible = units.length;
      for (let index = 0; index < units.length; index += 1) {
        const unit = units[index];
        if (unit.top + unit.height >= viewportTop) {
          firstVisible = index;
          break;
        }
      }
      let lastVisible = firstVisible;
      for (let index = firstVisible; index < units.length; index += 1) {
        const unit = units[index];
        if (unit.top > viewportBottom) break;
        lastVisible = index + 1;
      }

      const startUnit = Math.max(0, firstVisible - OVERSCAN_ROWS);
      const endUnit = Math.min(units.length, lastVisible + OVERSCAN_ROWS);

      setVirtualRange((current) =>
        current.startUnit === startUnit &&
        current.endUnit === endUnit &&
        current.columns === columns &&
        current.gap === gap
          ? current
          : { startUnit, endUnit, columns, gap }
      );
    };

    const schedule = (remeasure: boolean) => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        if (remeasure) measure();
        computeRange();
      });
    };

    const onScroll = () => schedule(false);
    const onResize = () => schedule(true);

    measure();
    computeRange();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(grid);

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
    };
  }, [filteredVerbs.length, cardHeight, isLoadingKamus, adHeights]);

  // Animasi kartu masuk saat filter berganti, sama seperti halaman Kosakata.
  const enterSignature = `${deferredLevel}|${deferredType}|${deferredTransitivity}|${availableVerbs.length}`;
  const [seenSignature, setSeenSignature] = useState(enterSignature);
  const [enter, setEnter] = useState({ phase: 0, active: false });
  if (seenSignature !== enterSignature) {
    setSeenSignature(enterSignature);
    setEnter((current) => ({ phase: current.phase + 1, active: true }));
  }
  useEffect(() => {
    if (!enter.active) return;
    const timer = window.setTimeout(() => setEnter((current) => ({ ...current, active: false })), 560);
    return () => window.clearTimeout(timer);
  }, [enter]);

  const gridUnits = useMemo(
    () =>
      buildKonjugasiUnits(
        filteredVerbs.length,
        virtualRange.columns,
        cardHeight,
        virtualRange.gap,
        adHeights
      ),
    [filteredVerbs.length, virtualRange.columns, cardHeight, virtualRange.gap, adHeights]
  );
  const totalUnits = gridUnits.length;
  const startUnit = Math.min(virtualRange.startUnit, totalUnits);
  const endUnit = Math.min(Math.max(startUnit, virtualRange.endUnit), totalUnits);
  const visibleUnits = gridUnits.slice(startUnit, endUnit);
  const topSpacerHeight = startUnit > 0 && startUnit < totalUnits
    ? gridUnits[startUnit].top - virtualRange.gap
    : 0;
  const bottomSpacerHeight = endUnit < totalUnits && endUnit > 0
    ? gridUnits[totalUnits - 1].top +
      gridUnits[totalUnits - 1].height -
      gridUnits[endUnit].top
    : 0;

  const selectedPair: ConjugatedVerb | undefined = selectedVerb?.transitivityPairId
    ? conjugationsData.find((v: ConjugatedVerb) =>
        v.transitivityPairId === selectedVerb.transitivityPairId &&
        v.transitivityPairRole !== selectedVerb.transitivityPairRole
      )
    : selectedVerb?.pairedVerb
      ? conjugationsData.find((v: ConjugatedVerb) => v.kanji === selectedVerb.pairedVerb?.kanji && v.kana === selectedVerb.pairedVerb?.kana)
      : undefined;

  // N3 hanya muncul di filter level bila sudah terbuka.
  const levelFilters = n3Locked ? ["N5", "N4", "N5/N4"] : ["N5", "N4", "N5/N4", "N3"];

if (isLoadingKamus) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <p className="text-[#A3A099] text-sm">
        Memuat kamus konjugasi...
      </p>
    </div>
  );
}

if (kamusLoadError) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
      <p className="text-[#EAE6DD]">
        {kamusLoadError}
      </p>
      <p className="text-[#A3A099] text-sm">
        Muat ulang halaman untuk mencoba lagi.
      </p>
    </div>
  );
}

return (
    <div className="space-y-4 md:space-y-6 pb-10 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#EAE6DD]">Kamus Konjugasi</h2>
        </div>
      </div>

      <div className="space-y-3">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-[#A3A099]" />
        </div>
        <input
          type="text"
          placeholder="Cari kata dasar atau bentuk konjugasi (kanji, kana, romaji, arti)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#1E1D1B]/80 border border-[#33312E] text-[#EAE6DD] rounded-xl py-3 pl-10 pr-12 focus:outline-none focus:border-[#C93438] focus:ring-1 focus:ring-[#C93438] transition-all"
        />
        {search.length > 0 && (
          <button onClick={() => setSearch("")} className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#A3A099] hover:text-[#EAE6DD] transition-colors">
            <X size={18} />
          </button>
        )}
      </div>

      <SlidingTabs
        variant="solid"
        className="w-full max-w-xl"
        options={[
          { key: "all", label: "Semua", count: availableVerbs.length },
          ...levelFilters.map((level) => ({ key: level, label: level, count: counts[`level:${level}`] || 0 })),
        ]}
        value={levelFilter}
        onChange={setLevelFilter}
      />

      {n3Locked && (
        <p className="flex items-start gap-2 rounded-xl border border-[#B8860B]/30 bg-[#1E1D1B]/70 px-3.5 py-2.5 text-xs leading-relaxed text-[#B5B0A7]">
          <Lock size={14} className="mt-0.5 shrink-0 text-[#D9B66D]" aria-hidden="true" />
          <span>
            <b className="font-bold text-[#EAE6DD]">Kata kerja N3 terkunci.</b>{" "}
            Selesaikan semua bab Minna no Nihongo (Bab {n3UnlockBab}) dulu supaya
            kata kerja N3 terbuka.{" "}
            <Link
              href="/belajar"
              className="font-bold text-[#D9B66D] underline underline-offset-2"
            >
              Lanjut belajar
            </Link>
          </span>
        </p>
      )}

        <SlidingTabs
          variant="tonal"
          wrap
          options={[
            { key: "all", label: "Semua kelompok", count: availableVerbs.length },
            ...verbTypes.map((type) => ({
              key: type,
              label: type === "Godan" ? "Godan · I" : type === "Ichidan" ? "Ichidan · II" : type === "Irregular" ? "Tidak beraturan · III" : verbTypeLabel(type),
              count: counts[`type:${type}`] || 0,
            })),
          ]}
          value={typeFilter}
          onChange={setTypeFilter}
        />

        <SlidingTabs
          variant="tonal"
          wrap
          options={transitivityFilters
            .map((filter) => ({
              key: filter.id,
              label: filter.id === "all" ? "Semua transitivitas" : filter.label,
              count: filter.id === "all" ? availableVerbs.length : counts[`trans:${filter.id}`] || 0,
            }))
            .filter((option) => option.key === "all" || option.count > 0)}
          value={transitivityFilter}
          onChange={setTransitivityFilter}
        />

        {(query || filteredVerbs.length !== availableVerbs.length) && (
          <p className="text-xs text-[#A3A099] tabular-nums" aria-live="polite">
            Menampilkan <b className="font-bold text-[#EAE6DD]">{filteredVerbs.length}</b> dari {availableVerbs.length} kata kerja
          </p>
        )}
      </div>

      <div
        ref={gridRef}
        data-enter={enter.active ? (enter.phase % 2 ? "a" : "b") : "off"}
        className={`fude-vocab-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 transition-opacity duration-150 ${
          isFilterPending ? "opacity-60" : "opacity-100"
        }`}
      >
        {topSpacerHeight > 0 && (
          <div aria-hidden="true" className="pointer-events-none" style={{ height: topSpacerHeight, gridColumn: "1 / -1" }} />
        )}
        {visibleUnits.map((unit) => {
          if (unit.kind === "ad") {
            return (
              <InFeedAd
                key={`infeed-ad-${unit.slot}`}
                slot={unit.slot}
                onHeight={handleAdHeight}
              />
            );
          }
          const rowStart = unit.row * virtualRange.columns;
          const rowVerbs = filteredVerbs.slice(
            rowStart,
            rowStart + virtualRange.columns
          );
          return rowVerbs.map((v, offset) => (
            <VerbCard
              key={`${v.kanji}-${v.kana}`}
              verb={v}
              height={cardHeight}
              cardImage={imageMap[v.kanji] || bgImages[0]}
              query={query}
              onSelect={setSelectedVerb}
              eager={unit.row === 0 && offset < virtualRange.columns}
              highPriority={unit.row === 0 && offset === 0}
            />
          ));
        })}
        {filteredVerbs.length === 0 && (
          <div className="col-span-full text-center py-10 text-[#A3A099]">Tidak ada kata kerja yang cocok dengan filter atau pencarian saat ini.</div>
        )}
        {bottomSpacerHeight > 0 && (
          <div aria-hidden="true" className="pointer-events-none" style={{ height: bottomSpacerHeight, gridColumn: "1 / -1" }} />
        )}
      </div>

      {selectedVerb && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedVerb(null)}>
          <div
            ref={panelRef}
            className="bg-[#1A1918] border border-[#33312E] rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90dvh] flex flex-col relative"
            style={{ transform: dragY ? `translateY(${dragY}px)` : undefined, transition: dragging ? "none" : "transform 0.22s ease-out" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
              <Image src={imageMap[selectedVerb.kanji] || bgImages[0]} alt="" fill sizes="100vw" unoptimized aria-hidden="true" className="w-full h-full object-cover opacity-10 scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1918] via-[#1A1918]/90 to-transparent"></div>
            </div>

            <div data-sheet-handle className="md:hidden relative z-20 shrink-0 flex justify-center pt-2.5 bg-[#1A1918]/80">
              <span className="h-1 w-10 rounded-full bg-[#4A4743]" />
            </div>

            <div data-sheet-handle className="flex justify-between items-center gap-3 p-4 md:p-5 border-b border-[#33312E] bg-[#1A1918]/80 backdrop-blur-md relative z-20 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-bold px-2 py-1 rounded-md border border-[#B8860B]/40 bg-[#B8860B]/10 text-[#E7C46A] shrink-0">{selectedVerb.jlptLevel}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-md border uppercase shrink-0 ${typeBadgeClass(selectedVerb.type)}`}>{verbTypeLabel(selectedVerb.type)}</span>
              </div>
              <button onClick={() => setSelectedVerb(null)} className="text-[#A3A099] hover:text-[#EAE6DD] transition-colors p-1.5 bg-[#262523] rounded-full shrink-0">
                <X size={20} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar relative z-10">
              <div className="md:sticky md:top-0 md:z-30 p-3 sm:p-4 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-5 border-b border-[#4A4743] bg-[#1E1D1B]/95 backdrop-blur-xl shadow-xl md:shrink-0">
                <div className="w-full sm:flex-1 sm:max-w-md min-w-0 text-center">
                  <JapaneseReading
                    allowIndexFallback
                    kana={selectedVerb.kana}
                    romaji={selectedVerb.romaji}
                    translation={selectedVerb.meaning}
                    contentClassName="block w-full text-center"
                    kanaClassName="mt-1 font-mincho text-base sm:text-xl md:text-2xl text-[#D6AD4F] leading-relaxed break-words"
                    romajiClassName="mt-1 text-sm md:text-lg text-[#A3A099] break-words"
                    translationClassName="mt-2 text-sm md:text-base text-[#A3A099] leading-relaxed break-words"
                  >
                    <FitText maxSize={52} minSize={26} className="font-mincho text-[#EAE6DD]">{selectedVerb.kanji}</FitText>
                  </JapaneseReading>
                </div>
                <div
                  className="relative h-auto min-h-[120px] bg-[#121110] rounded-2xl p-2 flex items-center justify-center border border-[#33312E] shadow-inner shrink-0 overflow-visible"
                  style={{
                    // Lebar mengikuti jumlah kanji; tetap dibatasi lebar layar pada mobile.
                    width: `${Math.max(176, Array.from(String(selectedVerb.kanji ?? "")).filter((char: string) => /[\u4e00-\u9faf\u3400-\u4dbf]/.test(char)).length * 108 + 48)}px`,
                    maxWidth: "100%",
                  }}
                >
                  <KanjiStroke kanji={selectedVerb.kanji} />
                </div>
              </div>

              <section className="px-3 md:px-6 pt-4">
                <h4 className="text-sm font-bold text-[#EAE6DD]">Daftar Konjugasi</h4>
              </section>
              <div className="p-3 md:px-6 md:pb-6 md:pt-3">
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-2.5 md:gap-3">
                  {selectedVerb.forms.map((form: ConjugatedForm) => (
                    <div key={form.id} className={`break-inside-avoid mb-2.5 md:mb-3 bg-[#1E1D1B]/90 backdrop-blur-sm border border-[#33312E] border-l-[3px] ${typeAccentClass(selectedVerb.type)} rounded-xl p-3 md:p-4 shadow-lg hover:border-[#C93438]/40 transition-colors`}>
                      <p className="text-sm font-bold text-[#C93438]">{form.name}</p>
                      <div className="mt-0.5 text-[11px] text-[#A3A099]"><JapaneseReading html={makeGrammarFormRuby(form.jpName)} showKana={false} showRomaji={false} contentClassName="text-[11px] text-[#A3A099] [&_rt]:text-[0.75em] [&_rt]:text-[#D6AD4F]" /></div>
                      <JapaneseReading
                        html={form.ruby}
                        contentClassName="text-xl md:text-2xl text-[#EAE6DD] font-mincho mt-1.5 leading-[1.8] break-words [&_rt]:text-[0.5em] [&_rt]:text-[#B8860B]"
                        kanaClassName="mt-0.5 font-mincho text-xs md:text-sm text-[#D6AD4F]"
                        showRomaji={false}
                      />
                      <p className="text-xs text-[#B8860B] italic break-words">{form.romaji}</p>
                      <p className="text-xs md:text-sm text-[#B9B3A9] mt-2 pt-2 border-t border-[#33312E]/80 leading-relaxed">{form.desc}</p>
                      <div className="text-xs md:text-sm text-[#EAE6DD] bg-[#121110]/60 px-2.5 py-2 mt-2 rounded-lg border border-[#33312E]/50 leading-relaxed">
                        <span className="text-[#A3A099] block text-[10px] uppercase tracking-wide mb-0.5">Fungsi / makna bentuk</span>
                        {form.meaning}
                      </div>
                      {form.example && (
                        <div className="text-xs md:text-sm text-[#EAE6DD] bg-[#121110]/60 px-2.5 py-2 mt-1.5 rounded-lg border border-[#33312E]/50 leading-relaxed">
                          <span className="text-[#A3A099] block text-[10px] uppercase tracking-wide mb-0.5">Contoh kalimat</span>
                          <JapaneseReading
                            allowIndexFallback
                            html={form.example.html}
                            romaji={form.example.romaji}
                            translation={form.example.translation}
                            contentClassName="text-sm md:text-[15px] text-[#EAE6DD] font-mincho leading-relaxed"
                            romajiClassName="mt-0.5 text-xs text-[#B8860B] italic break-words"
                            translationClassName="mt-0.5 text-xs text-[#D0CAC0] leading-relaxed"
                          />
                        </div>
                      )}
                      {form.variants?.length ? (
                        <div className="mt-1.5 space-y-1.5">
                          {form.variants.map((variant) => (
                            <div key={variant.id} className="text-xs md:text-sm text-[#EAE6DD] bg-[#121110]/60 px-2.5 py-2 rounded-lg border border-[#33312E]/50 leading-relaxed">
                              <span className="text-[#A3A099] block text-[10px] uppercase tracking-wide mb-0.5">{variant.label}</span>
                              <JapaneseReading
                                html={variant.ruby}
                                contentClassName="text-lg md:text-xl text-[#EAE6DD] font-mincho leading-[1.7] break-words [&_rt]:text-[0.5em] [&_rt]:text-[#B8860B]"
                                kanaClassName="mt-0.5 font-mincho text-xs text-[#D6AD4F]"
                                showRomaji={false}
                              />
                              <p className="text-xs text-[#B8860B] italic break-words">{variant.romaji}</p>
                              {variant.example && (
                                <div className="mt-1.5 pt-1.5 border-t border-[#33312E]/70">
                                  <JapaneseReading
                                    allowIndexFallback
                                    html={variant.example.html}
                                    romaji={variant.example.romaji}
                                    translation={variant.example.translation}
                                    contentClassName="text-sm text-[#EAE6DD] font-mincho leading-relaxed"
                                    romajiClassName="mt-0.5 text-[11px] text-[#B8860B] italic break-words"
                                    translationClassName="mt-0.5 text-xs text-[#D0CAC0] leading-relaxed"
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {(selectedVerb.pairedVerb || selectedVerb.transitivityPairId) && (
                <div className="mx-4 md:mx-8 mt-4 p-4 rounded-xl border border-[#33312E] bg-[#121110]/80 relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <p className="text-sm font-bold text-[#EAE6DD]">Pasangan Transitif / Intransitif</p>
                      <p className="text-sm text-[#A3A099] mt-1 leading-relaxed">Umumnya, verba intransitif memakai partikel が, sedangkan verba transitif memakai を. Namun, partikel tetap bergantung pada pola kalimat dan konteks.</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md border ${transitivityClass(selectedVerb)}`}>
                      {transitivityLabel(selectedVerb)}
                    </span>
                  </div>
                  {selectedPair ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <JapaneseReading
                          allowIndexFallback
                          kana={selectedPair.kana}
                          romaji={selectedPair.romaji}
                          translation={selectedPair.meaning}
                          contentClassName="block text-2xl font-mincho text-[#EAE6DD]"
                          kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                          romajiClassName="mt-1 text-xs italic text-[#A3A099]"
                          translationClassName="mt-1 text-sm text-[#A3A099]"
                        >
                          {selectedPair.kanji}
                        </JapaneseReading>
                        <span className={`inline-flex mt-2 text-[10px] font-bold px-2 py-1 rounded-md border ${transitivityClass(selectedPair)}`}>
                          {transitivityLabel(selectedPair)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedVerb(selectedPair)}
                        className="shrink-0 px-3 py-2 rounded-lg border border-[#C93438]/50 bg-[#C93438]/10 text-[#EAE6DD] text-xs font-bold hover:bg-[#C93438]/20 transition-colors"
                      >
                        Lihat konjugasi pasangan
                      </button>
                    </div>
                  ) : selectedVerb.pairedVerb ? (
                    <div className="min-w-0">
                      <JapaneseReading
                        allowIndexFallback
                        kana={selectedVerb.pairedVerb.kana}
                        translation="Pasangan kata ini belum tersedia."
                        contentClassName="block text-xl font-mincho leading-relaxed text-[#EAE6DD]"
                        kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                        romajiClassName="mt-1 text-xs italic text-[#A3A099]"
                        translationClassName="mt-1 text-xs text-[#A3A099]"
                      >
                        {selectedVerb.pairedVerb.kanji}
                      </JapaneseReading>
                    </div>
                  ) : (
                    <p className="text-sm text-[#A3A099]">Pasangan kata ini belum tersedia.</p>
                  )}
                </div>
              )}


              {(selectedVerb.usagePatterns?.length || selectedVerb.examples?.length) ? (
                <div className="mx-4 md:mx-8 mt-4 p-4 rounded-xl border border-[#33312E] bg-[#121110]/80 relative z-10">
                  {selectedVerb.usagePatterns?.length ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <p className="text-sm font-bold text-[#EAE6DD]">Pola Penggunaan</p>
                          <p className="text-sm text-[#A3A099] mt-1 leading-relaxed">Pola inti untuk makna kata kerja ini. Partikel lain dapat muncul sesuai konteks.</p>
                        </div>
                        {selectedVerb.usagePatternReviewStatus === "pending_manual_review" ? (
                            <span className="text-[10px] text-amber-300 border border-amber-500/30 bg-amber-500/10 rounded-md px-2 py-1">Pola sementara</span>
                          ) : (
                            <span className="text-[10px] text-[#B8860B] border border-[#B8860B]/30 bg-[#B8860B]/10 rounded-md px-2 py-1">Pola umum</span>
                          )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedVerb.usagePatterns.map((pattern: NonNullable<VerbData["usagePatterns"]>[number], index: number) => (
                          <div key={`${pattern.particle}-${pattern.role}-${index}`} className="rounded-lg border border-[#33312E] bg-[#1E1D1B] p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <JapaneseReading
                                html={formatGrammarNotation(pattern.pattern || `N ${pattern.particle} V`)}
                                showKana={false}
                                showRomaji={false}
                                allowIndexFallback
                                contentClassName="block text-sm font-bold text-[#EAE6DD] font-mincho leading-relaxed"
                                kanaClassName="mt-1 font-mincho text-xs leading-relaxed text-[#D6AD4F]"
                                romajiClassName="mt-1 text-[10px] italic text-[#A9A398]"
                              />
                              <span className="text-[10px] text-[#C93438] font-bold">{pattern.particle}</span>
                            </div>
                            <p className="text-sm text-[#B9B3A9] leading-relaxed">{pattern.role}</p>
                            {pattern.example && (
                              <p className="text-sm text-[#EAE6DD] mt-2">Contoh: <JapaneseReading allowIndexFallback>{pattern.example}</JapaneseReading></p>
                            )}
                            {pattern.note && (
                              <JapaneseReading
                                allowIndexFallback
                                showKana={false}
                                showRomaji={false}
                                contentClassName="block text-xs text-[#A3A099] mt-1 leading-relaxed"
                                kanaClassName="mt-1 font-mincho text-xs leading-relaxed text-[#D6AD4F]"
                                romajiClassName="mt-1 text-[10px] italic text-[#A9A398]"
                              >
                                {formatGrammarNotation(pattern.note)}
                              </JapaneseReading>
                            )}
                          </div>
                        ))}
                      </div>
                      {selectedVerb.usagePatternCaveat && (
                        <p className="text-xs text-[#A3A099] mt-3 leading-relaxed">{selectedVerb.usagePatternCaveat}</p>
                      )}
                    </>
                  ) : null}

                  {selectedVerb.examples?.length ? (
                    <div className="mt-4 pt-4 border-t border-[#33312E]">
                      <p className="text-xs font-bold text-[#EAE6DD] mb-2">Contoh Kalimat</p>
                      <div className="grid grid-cols-1 gap-2">
                        {selectedVerb.examples.map((example: NonNullable<VerbData["examples"]>[number], index: number) => {
                          const romajiText = example.romaji;
                          return (
                            <div key={`${example.sourceId || "example"}-${index}`} className="rounded-lg border border-[#33312E] bg-[#1E1D1B] p-3">
                              <JapaneseReading
                                allowIndexFallback
                                html={furiganaToSafeHtml(example.furigana || example.ja)}
                                romaji={romajiText}
                                translation={example.translation}
                                contentClassName="text-base md:text-lg text-[#EAE6DD] font-mincho leading-relaxed"
                                kanaClassName="mt-2 font-mincho text-base text-[#D6AD4F] leading-relaxed"
                                romajiClassName="mt-1 text-sm text-[#B8860B] italic break-words"
                                translationClassName="mt-2 text-sm text-[#D0CAC0] leading-relaxed"
                              />
                              {example.sourceUrl && (
                                <a href={example.sourceUrl} target="_blank" rel="noreferrer" className="inline-block text-[10px] text-[#A3A099] underline underline-offset-2 mt-2 hover:text-[#EAE6DD]">
                                  Sumber kalimat: Tatoeba #{example.sourceId}
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#A3A099] mt-3">Contoh kalimat bersumber untuk entri ini belum ditambahkan.</p>
                  )}
                </div>
              ) : null}


            </div>
          </div>
        </div>
      )}
    </div>
  );
}