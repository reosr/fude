/**
 * Membuat lib/grammar-romaji-data.ts: romaji untuk setiap kalimat Jepang di grammar-visuals.
 *
 * Cara pakai (sekali tiap data kalimat bertambah/berubah):
 *   npm i -D kuromoji tsx @types/kuromoji
 *   npx tsx scripts/generate-grammar-romaji.ts
 *
 * Kalimat dipecah jadi kata oleh tokenizer (kuromoji), lalu ditulis dengan gaya buku pelajaran:
 *   - partikel, です, な, じゃ berdiri sendiri: "kore wa yuumei na mise desu"
 *   - ます／ません／た／ない menempel pada kata kerja: "tabemasu", "arimasen"
 *   - さん／ちゃん／くん menempel pada nama: "miraasan"
 * Kata yang bacaannya salah atau ejaannya ingin diubah: isi OVERRIDES di bawah (kunci = teks kata di kalimat).
 */
import path from "node:path";
import { writeFileSync } from "node:fs";
import kuromoji from "kuromoji";
import * as visuals from "../lib/grammar-visuals";
import { kanaToRomaji } from "../lib/kana-romaji";

// Koreksi manual per kata (permukaan → romaji). Contoh: { 今日: "kyou" }
const OVERRIDES: Record<string, string> = {
  日本: "nihon",
  こんにちは: "konnichiwa",
  こんばんは: "konbanwa",
  何で: "nan de",
  今: "ima",
  歳: "sai",
  円: "en",
  階: "kai",
};

type Seg = { text: string; role?: string };
const DIALOGUE_LABEL = /^\s*(?:<br\s*\/?>\s*)?([AB])\s*[:：]\s*/;
const DIALOGUE_BREAK = /^\s*<br\s*\/?>\s*/;
const JP = /[぀-ヿ㐀-鿿]/u;

function keyText(text: string): string {
  return text
    .replace(DIALOGUE_LABEL, "")
    .replace(DIALOGUE_BREAK, "")
    .replace(/<rt>[^<]*<\/rt>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[（(][ぁ-ゖァ-ヺー]+[）)]/g, "")
    .replace(/\s+/g, "");
}

// Kumpulkan semua baris segmen (array objek {text}) dari seluruh ekspor, di kedalaman berapa pun.
const lines = new Set<string>();
function walk(value: unknown, field = ""): void {
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every((v) => v && typeof v === "object" && typeof (v as Seg).text === "string")) {
      if (field !== "japanese" && field !== "formulaSegments") return; // terjemahan & penjelasan tidak perlu romaji
      const key = (value as Seg[]).map((seg) => keyText(seg.text)).join("");
      if (JP.test(key)) lines.add(key);
      return;
    }
    value.forEach((v) => walk(v, field));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, v]) => walk(v, key));
  }
}
walk(visuals);

/* ---------- Angka + penghitung (七時 shichiji, 二十日 hatsuka, 三階 sangai, …) ---------- */
const KANJI_DIGIT: Record<string, number> = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const KANJI_UNIT: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };
const DIGITS = ["", "ichi", "ni", "san", "yon", "go", "roku", "nana", "hachi", "kyuu"];

function parseNumber(text: string): number | null {
  if (/^[0-9０-９]+$/.test(text)) return Number(text.replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 0xff10)));
  let total = 0;
  let current = 0;
  let any = false;
  for (const ch of text) {
    if (ch in KANJI_DIGIT) { current = current * 10 + KANJI_DIGIT[ch]; any = true; }
    else if (ch in KANJI_UNIT) { total += (current || 1) * KANJI_UNIT[ch]; current = 0; any = true; }
    else if (ch === "万") { total = (total + current || 1) * 10000; current = 0; any = true; }
    else return null;
  }
  return any ? total + current : null;
}

function numberRomaji(n: number): string {
  if (n === 0) return "zero";
  let out = "";
  const man = Math.floor(n / 10000);
  if (man) out += (man === 1 ? "ichi" : numberRomaji(man)) + "man";
  n %= 10000;
  const sen = Math.floor(n / 1000);
  if (sen) out += (sen === 1 ? "" : sen === 3 ? "san" : sen === 8 ? "has" : DIGITS[sen]) + (sen === 3 ? "zen" : sen === 8 ? "sen" : "sen");
  n %= 1000;
  const hyaku = Math.floor(n / 100);
  if (hyaku) out += (hyaku === 1 ? "" : hyaku === 3 ? "san" : hyaku === 6 ? "rop" : hyaku === 8 ? "hap" : DIGITS[hyaku]) + (hyaku === 3 ? "byaku" : hyaku === 6 || hyaku === 8 ? "pyaku" : "hyaku");
  n %= 100;
  const juu = Math.floor(n / 10);
  if (juu) out += (juu === 1 ? "" : DIGITS[juu]) + "juu";
  n %= 10;
  if (n) out += DIGITS[n];
  return out;
}

const DAYS: Record<number, string> = { 1: "tsuitachi", 2: "futsuka", 3: "mikka", 4: "yokka", 5: "itsuka", 6: "muika", 7: "nanoka", 8: "youka", 9: "kokonoka", 10: "tooka", 14: "juuyokka", 20: "hatsuka", 24: "nijuuyokka" };

/** Bacaan angka + penghitung, atau null bila penghitungnya tidak dikenal. */
function counterRomaji(n: number | null, counter: string): string | null {
  const last = n === null ? -1 : n % 10;
  const tens = n === null ? "" : n >= 10 ? numberRomaji(n - last) : "";
  const withLast = (digit: string) => tens + digit;
  if (n === null) {
    const nan: Record<string, string> = { 曜日: "nanyoubi", 月: "nangatsu", 日: "nannichi", 階: "nangai", 人: "nannin", 円: "nan en", 年: "nannen", 歳: "nansai", 時: "nanji", 分: "nanpun", 本: "nanbon", 枚: "nanmai", 時半: "nanji han" };
    return nan[counter] ?? null;
  }
  switch (counter) {
    case "時": return n >= 1 && n <= 24 ? (last === 4 ? withLast("yo") : last === 7 ? withLast("shichi") : last === 9 ? withLast("ku") : numberRomaji(n)) + "ji" : null;
    case "時半": { const base = counterRomaji(n, "時"); return base ? base + " han" : null; }
    case "分": {
      const map: Record<number, string> = { 1: "ippun", 3: "sanpun", 4: "yonpun", 6: "roppun", 8: "happun", 0: "ppun" };
      if (last === 0) return (n === 10 ? "" : numberRomaji(n - 10)) + "juppun";
      return last in map ? (n > 10 ? tens : "") + map[last] : numberRomaji(n) + "fun";
    }
    case "月": return n >= 1 && n <= 12 ? (n === 4 ? "shi" : n === 7 ? "shichi" : n === 9 ? "ku" : numberRomaji(n)) + "gatsu" : null;
    case "日": return DAYS[n] ?? (last === 7 ? withLast("shichi") : last === 9 ? withLast("ku") : numberRomaji(n)) + "nichi";
    case "歳": return n === 20 ? "hatachi" : last === 1 ? withLast("is") + "sai" : last === 8 ? withLast("has") + "sai" : last === 0 ? (n === 10 ? "" : numberRomaji(n - 10)) + "jussai" : numberRomaji(n) + "sai";
    case "階": return last === 1 ? withLast("ik") + "kai" : last === 3 ? withLast("san") + "gai" : last === 6 ? withLast("rok") + "kai" : last === 8 ? withLast("hak") + "kai" : last === 0 ? (n === 10 ? "" : numberRomaji(n - 10)) + "jikkai" : numberRomaji(n) + "kai";
    case "人": return n === 1 ? "hitori" : n === 2 ? "futari" : (last === 4 ? withLast("yo") : last === 7 ? withLast("shichi") : last === 9 ? withLast("kyuu") : numberRomaji(n)) + "nin";
    case "円": return (last === 4 ? withLast("yo") : last === 7 ? withLast("nana") : last === 9 ? withLast("kyuu") : numberRomaji(n)) + " en";
    case "年": return (last === 4 ? withLast("yo") : last === 7 ? withLast("nana") : last === 9 ? withLast("kyuu") : numberRomaji(n)) + "nen";
    default: return null;
  }
}

/** Gabungkan angka + penghitung jadi satu token dengan bacaan yang benar. */
function mergeCounters(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const isNum = (x: Token) => x.pos_detail_1 === "数" || /^[0-9０-９]+$/.test(x.surface_form);
    if (isNum(t) || (t.surface_form === "何" && tokens[i + 1])) {
      let j = i;
      let text = "";
      if (t.surface_form === "何") { j = i + 1; }
      else { while (j < tokens.length && isNum(tokens[j])) { text += tokens[j].surface_form; j++; } }
      const counter = tokens[j];
      if (counter && ["時", "時半", "分", "月", "日", "歳", "階", "人", "円", "年", "曜日"].includes(counter.surface_form) && (t.surface_form === "何" || text)) {
        const romaji = counterRomaji(t.surface_form === "何" ? null : parseNumber(text), counter.surface_form);
        if (romaji) {
          out.push({ ...counter, surface_form: tokens.slice(i, j + 1).map((x) => x.surface_form).join(""), pos: "名詞", pos_detail_1: "数", romajiOverride: romaji.replace(/n(?=g)/g, "n'") });
          i = j;
          continue;
        }
      }
    }
    if (t.surface_form === "何") {
      const next = tokens[i + 1]?.surface_form ?? "";
      out.push({ ...t, romajiOverride: ["と", "の", "で", "です", "だ", "でし", "ですか"].includes(next) ? "nan" : "nani" });
      continue;
    }
    out.push(t);
  }
  return out;
}

type Token = {
  romajiOverride?: string;
  surface_form: string;
  pos: string;
  pos_detail_1: string;
  basic_form: string;
  reading?: string;
  pronunciation?: string;
};

const ATTACH_AUX_EXCLUDE = new Set(["です", "でし", "だ", "だっ", "な", "に"]);
const ATTACH_PARTICLE = new Set(["て", "で", "ながら"]);
const PUNCT: Record<string, string> = { "。": ".", "．": ".", "、": ",", "，": ",", "？": "?", "?": "?", "！": "!", "!": "!", "→": "→" };

function romajiOf(t: Token): string {
  if (t.romajiOverride) return t.romajiOverride;
  if (OVERRIDES[t.surface_form]) return OVERRIDES[t.surface_form];
  const kana =
    t.pos === "助詞" && t.pronunciation ? t.pronunciation : (t.reading ?? t.surface_form);
  return kanaToRomaji(kana, false);
}

function toWords(tokens: Token[], offsets: number[]): [number, string][] {
  const words: { at: number; end: number; romaji: string; last: Token }[] = [];
  let pendingPrefix = false;
  tokens.forEach((t, i) => {
    const at = offsets[i];
    const prev = words[words.length - 1];
    const romaji = romajiOf(t);
    if (t.pos === "記号") {
      const mark = PUNCT[t.surface_form] ?? "";
      if (mark && prev && prev.end === at) {
        prev.romaji += mark;
        prev.end = at + t.surface_form.length;
        prev.last = t;
      } else if (mark) {
        words.push({ at, end: at + t.surface_form.length, romaji: mark, last: t });
      } else if (prev) {
        // Simbol yang tidak ditranskripsikan tetap memutus sambungan morfologi.
        prev.end = at + t.surface_form.length;
        prev.last = t;
      }
      pendingPrefix = false;
      return;
    }
    const adjacent = Boolean(prev && prev.end === at);
    let attach = false;
    if (prev && adjacent && pendingPrefix) attach = true; // sesudah awalan お／ご
    else if (prev && adjacent) {
      const p = prev.last;
      const verbal = p.pos === "動詞" || p.pos === "形容詞" || p.pos === "助動詞";
      if (t.pos === "助動詞" && verbal && !ATTACH_AUX_EXCLUDE.has(t.surface_form)) attach = true;
      else if (t.pos === "助詞" && t.pos_detail_1 === "接続助詞" && verbal && ATTACH_PARTICLE.has(t.surface_form)) attach = true;
      else if (t.pos === "助詞" && t.surface_form === "は" && p.pos === "助詞" && p.surface_form === "で") attach = true; // dewa
      else if (t.pos === "名詞" && t.pos_detail_1 === "接尾" && (p.pos === "名詞" || p.pos === "接頭詞")) attach = true; // -san, -ji, -en
      else if ((t.pos === "形容詞" || t.pos === "動詞") && t.pos_detail_1 === "非自立" && /^ない/.test(t.basic_form) && verbal) attach = true; // takakunai
    }
    pendingPrefix = false;
    if (attach && prev) {
      prev.romaji += romaji;
      prev.last = t;
      prev.end = at + t.surface_form.length;
    } else {
      words.push({ at, end: at + t.surface_form.length, romaji, last: t });
    }
    if (t.pos === "接頭詞") pendingPrefix = true;
  });
  return words.map((w) => [w.at, w.romaji]);
}

kuromoji
  .builder({ dicPath: path.join(process.cwd(), "node_modules/kuromoji/dict") })
  .build((error, tokenizer) => {
    if (error) throw error;
    const out: Record<string, [number, string][]> = {};
    const unknown = new Set<string>();
    for (const line of [...lines].sort()) {
      const tokens = mergeCounters(tokenizer.tokenize(line) as Token[]);
      const offsets: number[] = [];
      let at = 0;
      for (const t of tokens) {
        offsets.push(at);
        at += t.surface_form.length;
      }
      tokens.forEach((t) => {
        if (!t.reading && /[㐀-鿿]/u.test(t.surface_form) && !OVERRIDES[t.surface_form]) unknown.add(t.surface_form);
      });
      out[line] = toWords(tokens, offsets);
    }
    const file =
      "// Dibuat otomatis oleh scripts/generate-grammar-romaji.ts — jangan diedit manual.\n" +
      "// Kunci = teks kalimat Jepang (tanpa spasi); nilai = [posisi awal kata, romaji kata].\n" +
      "export const GRAMMAR_ROMAJI_WORDS: Record<string, [number, string][]> = " +
      JSON.stringify(out, null, 0).replace(/\],"/g, "],\n\"") +
      ";\n";
    writeFileSync(path.join(process.cwd(), "lib/grammar-romaji-data.ts"), file);
    console.log(`Selesai: ${Object.keys(out).length} kalimat.`);
    if (unknown.size) console.warn("Kanji tanpa bacaan (isi OVERRIDES):", [...unknown].join(", "));
  });