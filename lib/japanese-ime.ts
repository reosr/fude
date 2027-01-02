import { toHiragana, toKana } from "wanakana";

import {
  buildAdjectiveCandidateForms,
  buildVerbCandidateForms,
} from "./japanese-verb-forms";
import {
  NUMERIC_COUNTER_SUFFIX_PATTERN,
  kanjiNumber,
  parseKanaNumber,
  parseKanaNumericCounters,
  parseNumericCounters,
} from "./japanese-numerals";

export type ImeBaseVerb = {
  kanji: string;
  kana: string;
  type: string;
};

export type ImeEntry = {
  kanji: string;
  kana: string;
  meaning: string;
  baseVerb?: ImeBaseVerb;
  /** Bentuk turunan verba (mis. 切って); di bawah kata kamus biasa. */
  derived?: boolean;
};

export type ImeIndex = Map<string, ImeEntry[]>;

export type ImeChoiceCounts = Record<string, Record<string, number>>;

const KANA_CHAR_RE = /[\u3040-\u309f\u30a0-\u30ffー]/;
const DIGIT_CHAR_RE = /[0-9０-９]/;
const TRAILING_LATIN_RE = /([A-Za-z]+)$/;

export function normalizeKanaReading(value: string): string {
  // Jangan ubah ー menjadi vokal (mis. アパート -> あぱあと): bacaan kamus
  // dan ketikan pengguna harus memakai bentuk yang sama.
  return toHiragana(value.trim(), { convertLongVowelMark: false });
}

const VOWEL_ROWS: Array<[string, string]> = [
  ["あぁかがさざただなはばぱまゃやらわ", "あ"],
  ["いぃきぎしじちぢにひびぴみりゐ", "い"],
  ["うぅくぐすずつづぬふぶぷむゅゆるゔ", "う"],
  ["えぇけげせぜてでねへべぺめれゑ", "え"],
  ["おぉこごそぞとどのほぼぽもょよろを", "お"],
];

function longVowelReplacements(previous: string): string[] {
  for (const [row, vowel] of VOWEL_ROWS) {
    if (!row.includes(previous)) continue;
    // お段の長音 bisa ditulis お (こおひい) atau う (こうひい).
    return vowel === "お" ? ["お", "う"] : [vowel];
  }
  return [];
}

/**
 * Variasi bacaan untuk kata ber-ー yang diketik dengan vokal panjang
 * (mis. ふぃーるど -> ふぃいるど, えれべーたー -> えれべえたあ).
 */
export function longVowelReadingVariants(reading: string): string[] {
  if (!reading.includes("ー")) return [];
  // Kata pendek (mis. のーと, はーと, おーが) terlalu berisiko: variannya
  // mudah menyerobot partikel + kata (は + あと, の + おと, お + おが).
  if (reading.length < 4) return [];
  const results = new Set<string>();
  const build = (index: number, current: string) => {
    if (results.size >= 4) return;
    if (index >= reading.length) {
      if (current !== reading) results.add(current);
      return;
    }
    const char = reading[index];
    if (char !== "ー") {
      build(index + 1, current + char);
      return;
    }
    const replacements = longVowelReplacements(current.slice(-1));
    if (replacements.length === 0) {
      build(index + 1, current + char);
      return;
    }
    for (const replacement of replacements) {
      build(index + 1, current + replacement);
    }
  };
  build(0, "");
  return [...results];
}

/** Bangun peta bacaan kana -> kandidat kanji dari daftar kosakata. */
const AUXILIARY_KANA_VERBS = new Set([
  "もらう",
  "あげる",
  "くれる",
  "いる",
  "おく",
  "しまう",
  "みる",
  "する",
  "くる",
  "いただく",
  "くださる",
  "やる",
  "いく",
  "おる",
]);

export function buildImeIndex(entries: ImeEntry[]): ImeIndex {
  const index: ImeIndex = new Map();
  const seen = new Set<string>();
  const addEntry = (
    kanjiInput: string,
    kana: string,
    meaning: string,
    derived = false,
    allowKanaDerived = false
  ) => {
    if (!kanjiInput || !kana) return;
    if (/[～~]/.test(kanjiInput)) return;
    // Beberapa kosakata menulis dua permukaan sekaligus (mis. 早く、速く);
    // jadikan kandidat terpisah, bukan satu teks bertanda baca.
    if (kanjiInput.includes("、")) {
      const parts = kanjiInput
        .split("、")
        .map((part) => part.trim())
        .filter(Boolean);
      if (parts.length > 1) {
        for (const part of parts) addEntry(part, kana, meaning, derived);
        return;
      }
    }
    const kanji = kanjiInput.trim();
    const reading = normalizeKanaReading(kana);
    if (!reading) return;
    // Bentuk turunan verba yang semuanya kana (mis. ねぼうして dari verba
    // kana-only) tidak berguna dan justru menutupi konversi 寝坊して.
    if (derived && kanji === reading && !allowKanaDerived) return;
    // Bentuk bantu (ました, ます, dll.) tidak boleh menutupi konversi kalimat.
    if (AUXILIARY_READINGS.has(reading) && kanji !== reading) return;
    const item: ImeEntry = { kanji, kana, meaning };
    if (derived) item.derived = true;
    const addKey = (key: string) => {
      const seenKey = key + "|" + kanji;
      if (seen.has(seenKey)) return;
      seen.add(seenKey);
      const list = index.get(key);
      if (!list) {
        index.set(key, [item]);
      } else {
        // Urutan kandidat: kanji dulu, lalu kata hiragana tanpa kanji
        // (penanda batas kata, tidak mengubah tulisan), terakhir katakana.
        // Jadi りんご tetap hiragana, tapi ふぃーるど bisa jadi フィールド.
        // Bentuk turunan verba (mis. 切って) ditaruh setelah kata kamus
        // biasa dengan bacaan sama (mis. 切手).
        const sortRank = (entry: ImeEntry) =>
          entryRank(entry) + (entry.derived ? 5 : 0);
        const rank = sortRank(item);
        const insertAt = list.findIndex((entry) => sortRank(entry) > rank);
        if (insertAt === -1) list.push(item);
        else list.splice(insertAt, 0, item);
      }
    };
    addKey(reading);
    for (const variant of longVowelReadingVariants(reading)) addKey(variant);
  };
  for (const entry of entries) {
    const kanji = (entry.kanji ?? "").trim();
    const kana = (entry.kana ?? "").trim();
    const meaning = entry.meaning ?? "";
    addEntry(kanji, kana, meaning);
    // Kata kerja bentuk する (mis. 共有する) juga dikenali tanpa する
    // (きょうゆう -> 共有).
    if (
      kanji.length > 2 &&
      kana.length > 2 &&
      kanji.endsWith("する") &&
      kana.endsWith("する")
    ) {
      addEntry(
        kanji.slice(0, -2),
        kana.slice(0, -2),
        meaning,
        true
      );
    }
    if (
      entry.baseVerb &&
      !KANA_PREFERRED_BASE_VERBS.has(entry.baseVerb.kanji)
    ) {
      const allowKanaDerived =
        entry.baseVerb.kanji === entry.baseVerb.kana &&
        AUXILIARY_KANA_VERBS.has(entry.baseVerb.kana);
      const forms = buildVerbCandidateForms(entry.baseVerb);
      for (const form of forms) {
        addEntry(form.kanji, form.kana, meaning, true, allowKanaDerived);
      }
      // Bentuk hormat お + batang verba + する (お会いした, お待ちします).
      const masuForm = forms.find(
        (form) => form.kana.endsWith("ます") && !form.kana.endsWith("ました")
      );
      if (masuForm && masuForm.kana.length > 2) {
        const kanaStem = masuForm.kana.slice(0, -2);
        const kanjiStem = masuForm.kanji.slice(0, -2);
        for (const suffix of [
          "する",
          "した",
          "して",
          "します",
          "しました",
          "しません",
          "しなかった",
          "できる",
          "できます",
          "できません",
          "できました",
          "できなかった",
        ]) {
          addEntry(
            "お" + kanjiStem + suffix,
            "お" + kanaStem + suffix,
            meaning,
            true,
            allowKanaDerived
          );
        }
      }
    }
    for (const form of buildAdjectiveCandidateForms({ kanji, kana })) {
      addEntry(form.kanji, form.kana, meaning, true);
    }
  }
  return index;
}

/**
 * Konversi romaji -> kana sambil menahan 'n' di ujung teks supaya belum
 * dianggap ん sebelum pengguna mengetik huruf berikutnya.
 */
export function convertRomajiToKana(raw: string): string {
  const trailing = TRAILING_LATIN_RE.exec(raw);
  if (!trailing) return toKana(raw);
  const run = trailing[1];
  if (!/n$/i.test(run)) return toKana(raw);
  if (run.length >= 2 && /n$/i.test(run[run.length - 2])) {
    // "nn" di ujung: n pertama jadi ん, n kedua ditahan (tidak ikut tampil).
    return toKana(raw.slice(0, -1));
  }
  return toKana(raw.slice(0, -1)) + "n";
}

/** Paksa semua romaji sisa (termasuk 'n' di ujung) menjadi kana. */
export function forceConvertRomajiToKana(raw: string): string {
  return toKana(raw);
}

function isKanaChar(char: string): boolean {
  return char.length === 1 && KANA_CHAR_RE.test(char);
}

function isDigitChar(char: string): boolean {
  return char.length === 1 && DIGIT_CHAR_RE.test(char);
}

const KANJI_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

function isKanjiChar(char: string): boolean {
  return char.length === 1 && KANJI_RE.test(char);
}

/**
 * Peta permukaan kata ber-kanji ke bacaan kana, termasuk bentuk konjugasi
 * verba (mis. 書きました -> かきました). Dipakai penilaian jawaban supaya
 * penulisan kanji dan kana dianggap setara.
 */
export function buildKanjiReadingMap(
  entries: ImeEntry[]
): Map<string, string | readonly string[]> {
  const readings = new Map<string, string[]>();
  const add = (kanji: string, kana: string) => {
    const surface = normalizeKanaReading((kanji ?? "").normalize("NFKC").trim());
    const reading = normalizeKanaReading(kana ?? "");
    if (!surface || !reading || !KANJI_RE.test(surface)) return;
    const list = readings.get(surface);
    if (!list) {
      readings.set(surface, [reading]);
    } else if (!list.includes(reading) && list.length < 8) {
      // Homograf (方 = かた/ほう, 昨夜 = さくや/ゆうべ) disimpan semua
      // supaya penilaian menerima bacaan mana pun yang sah.
      list.push(reading);
    }
  };
  for (const entry of entries) {
    add(entry.kanji, entry.kana);
    if (entry.baseVerb) {
      for (const form of buildVerbCandidateForms(entry.baseVerb)) {
        add(form.kanji, form.kana);
      }
    }
    for (const form of buildAdjectiveCandidateForms(entry)) {
      add(form.kanji, form.kana);
    }
  }
  const result = new Map<string, string | readonly string[]>();
  for (const [surface, list] of readings) {
    result.set(surface, list.length === 1 ? list[0] : list);
  }
  return result;
}

/** Awal deretan kana/angka yang berakhir di caret, tidak melewati batas commit. */
function kanaRunStart(value: string, caret: number, minStart = 0): number {
  const floor = Math.max(0, Math.min(minStart, caret));
  let start = caret;
  while (
    start > floor &&
    (isKanaChar(value[start - 1]) || isDigitChar(value[start - 1]))
  ) {
    start--;
  }
  return start;
}

/**
 * Konversi teks di sekitar caret. Hanya bagian sebelum caret yang
 * dikonversi supaya mengetik romaji di tengah kalimat tetap benar.
 */
export function convertTextAtCaret(
  raw: string,
  rawCaret: number,
  pendingPosition: number | null
): { value: string; caret: number; pendingN: boolean; nextPendingPosition: number | null } {
  let working = raw;
  let caret = rawCaret;
  if (
    pendingPosition !== null &&
    pendingPosition >= 0 &&
    caret > pendingPosition &&
    caret <= working.length
  ) {
    // "nn" sudah menjadi ん; kalau huruf berikutnya 'n' lagi, 'n' itu yang
    // ditahan sebagai awal suku kata berikutnya (mis. nn + na -> んな),
    // jadi 'n' tersembunyi sebelumnya jangan disisipkan lagi.
    if (!/[nN]/.test(working[pendingPosition])) {
      working =
        working.slice(0, pendingPosition) + "n" + working.slice(pendingPosition);
      caret += 1;
    }
  }

  const before = working.slice(0, caret);
  const after = working.slice(caret);
  const runMatch = TRAILING_LATIN_RE.exec(before);
  const run = runMatch ? runMatch[1] : "";
  const head = run ? before.slice(0, before.length - run.length) : before;

  let runKana: string;
  let pendingN = false;
  if (run && /n$/i.test(run)) {
    if (run.length >= 2 && /n$/i.test(run[run.length - 2])) {
      runKana = toKana(run.slice(0, -1));
      pendingN = true;
    } else {
      runKana = toKana(run.slice(0, -1)) + "n";
    }
  } else {
    runKana = run ? toKana(run) : "";
  }

  const convertedBefore = toKana(head) + runKana;
  const value = convertedBefore + after;
  const nextCaret = convertedBefore.length;
  return {
    value,
    caret: nextCaret,
    pendingN,
    nextPendingPosition: pendingN ? nextCaret : null,
  };
}

export type ImeComposed = {
  start: number;
  end: number;
  kanji: string;
  kana: string;
};

export type ImeUnderline = {
  start: number;
  end: number;
};

export type ImeMatch = {
  start: number;
  end: number;
  candidates: ImeEntry[];
  composed?: ImeComposed;
  /** Segmen kata yang bisa dikonversi, untuk digarisbawahi terpisah. */
  underlines: ImeUnderline[];
};

const PARTICLE_CHARS = "はがをにでとものへやかもねよ";
const FUNCTION_READINGS = new Set([
  "から",
  "くらい",
  "ぐらい",
  "よう",
  "こと",
  "もの",
  "とき",
  "ほど",
  "まで",
  "より",
  "など",
  "ので",
  "のに",
  "ても",
  "でも",
  "だけ",
  "しか",
  "こそ",
  "さえ",
  "ばかり",
  "ながら",
  "して",
  "もう",
  "ごろ",
]);
const AUXILIARY_READINGS = new Set([
  "ます",
  "ました",
  "ません",
  "ましょう",
  "ませんでした",
  "です",
  "でした",
  "でしょう",
]);
// Ungkapan gramatikal yang harus tetap kana walau ada kata ber-kanji yang
// kebetulan cocok (でしょう -> で賞, について -> に着いて, みたいに ->
// 見たいに, なくてはいけません -> 鳴く手は活けません). Diperiksa di setiap
// posisi, bukan hanya di batas kata, karena bisa menempel setelah verba/noun.
const PROTECTED_KANA_EXPRESSIONS: RegExp[] = [
  /^いんです/,
  /^んです(?:が|ね|よ|けど|けどね|がね)?/,
  /^んだ(?:が|ね|よ|けど)?/,
  /^だった(?:り|りと|ら|らしい|らしく|ので|のに|から|けど|けれど|っけ|んです|んだ|ろう)?/,
  /^それ(?:は|が|を|に|で|も|から|まで|より|なら|の|って|でも|じゃ|ほど|だけ|ばかり|さえ|こそ|ね|よ)/,
  /^いな(?:い|く|かっ|けれ)(?:です|でし|だ)?/,
  /^しかい(?:ません|ない|なかった|ませんでした)/,
  /^しかあり(?:ません|ない|ませんでした|ました)/,
  /^わけにはい[かきくけこ]/,
  /^ことに(?:な|する|した|して|しな|でき|できる)/,
  /^した(?=さいに)/,
  /^ない(?=かぎり)/,
  /^とか(?:す(?:る|れば|り|った|らない|らなかった|ろう|りたい|りたく)|し(?:て|た|たり|ない|なかった|ます|ました|ません|ませんでした|よう|たい|たく))/,
  /^とことん/,
  /^しようと(?:する|した|して|しない|しなかった|しなく|している)/,
  /^と(?:する|した|して|しない|しなかった|しなく|している)/,
  /^ここ(?:から|まで|に|で|は|が|を|の(?!つ|か)|も)/,
  /^そこ(?:から|まで|に|で|は|が|を|の|も)/,
  /^あそこ(?:から|まで|に|で|は|が|を|の|も)/,
  /^どこ(?:から|まで|に|で|は|が|を|の|も)/,
  /^でしょう(?!を)/,
  /^ましょう/,
  /^ください(?:ました|ません|ませんでした|ませ|まして)?/,
  /^てください/,
  /^でください/,
  /^ないでください/,
  /^について(?:の|も)?/,
  /^にとって/,
  /^によって(?:の)?/,
  /^によると/,
  /^によれば/,
  /^に対して/,
  /^に対する/,
  /^に関して/,
  /^に関する/,
  /^において(?!お[いきくけか])/,
  /^における/,
  /^かもしれ(?:ません|ない|なかった|ませんでした|ませんか)?/,
  /^にな(?:ります|りました|りません|りませんでした|りましょう|って|った|らなかった|らない|る|れば|ろう|りたい|りたく|りたいです)/,
  /^みたい(?:に|な|だ|です|で|だった|じゃない)?/,
  /^うちに/,
  /^ために/,
  /^ための/,
  /^そうに/,
  /^そうな/,
  /^なくてはいけ(?:ません|ない)/,
  /^なくてはなら(?:ない|ないです)/,
  /^なければなりません/,
  /^なければならない/,
  /^なければいけ(?:ません|ない)/,
  /^ないといけ(?:ません|ない)/,
  /^ことが(?:でき|あり)/,
  /^たことが(?:あります|ある|ありません|ない|なかった|あって)?/,
  /^ほうがいい/,
  /^たほうがいい/,
  /^つもり/,
  /^ながら/,
  /^でき(?:る|ます|ました|ません|ませんでした|ましょう|ない|なかった|なくて|れば|た|て)/,
  /^おっしゃ/,
  /^という/,
  /^しない/,
  /^いつ(?!つ)/,
  /^ましたが/,
  /^ますが/,
  /^ませんが/,
  /^ですが/,
  /^ですから/,
  /^ですので/,
  /^ですけど/,
  /^けれども?/,
  /^けど/,
  /^ところで/,
  /^ところが/,
  /^それに/,
  /^それで/,
  /^それでは/,
  /^それから/,
  /^それとも/,
  /^または/,
  /^もしくは/,
  /^および/,
  /^あるいは/,
  /^つまり/,
  /^ただし(?=[、。，．！？!?…]|$)/,
  /^すみません/,
  /^こんにちは/,
  /^こんばんは/,
  /^ではまた/,
  /^またね/,
  /^ただいま(?!しい)/,
  /^いつも/,
  /^たまに/,
  /^どうか(?!け(?:ば|る|ます|ました|ません|ませんでした|られる|れた|れて|れない|れなかった|ない|なかった|たい|たかった|よう|ろう))/,
  /^どうも(?!うしこ)/,
  /^しか(?:ない|なかった)(?:です|でした)?/,
  /^じゃない/,
  /^どうして/,
  /^などころか/,
  /^どころか/,
  /^たとえ/,
  /^ことには/,
  /^ふり(?=を)/,
  /^つまず/,
  /^あり/,
  /^まるで/,
  /^わざと/,
  /^あくまで/,
  /^せめて/,
  /^どうですか/,
  /^どうでしょう/,
  /^どうだ/,
  /^どうです/,
  /^どうやって/,
  /^どういう/,
  /^もっと[うお]/,
  /^とき(?=$|(?:は|が|を|に|で|も|の|まで|から|、|。))/,
  /^なくて(?:も|は)?/,
];

// Ungkapan yang hanya tetap kana bila menempel setelah kata lain (bukan di
// awal ketikan): なんです (じょうずなんです) vs なんですか (何ですか),
// なんか (ものなんか) vs なんかいも (何回も), なのに (学生なのに).
const PROTECTED_KANA_AFTER_WORD: RegExp[] = [
  /^られ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?/,
  /^せられ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?/,
  /^させられ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?/,
  /^ないん(?:です|だ|で|じゃ|だった|ですが|ですね|ですよ|だよ)?/,
  /^なんです(?:が|ね|よ|けど|けどね|がね)?/,
  /^なんだ(?!い)(?:が|ね|よ|けど|って|そう|がね)?/,
  /^なのに/,
  /^なんか(?!い)/,
  /^なんて(?!い)/,
  /^だし(?=[、。，．！？!?…]|$|ね|よ|な)/,
  /^ひどく/,
  /^ないし/,
  /^なので/,
  /^なの(?=$|[、。はがをにでともへやかねよだ])/,
  /^とき(?=$|(?:は|が|を|に|で|も|の|まで|から|、|。))/,
  /^はず(?=$|(?:が|は|だ|で|に|も|の|、|。))/,
  /^からといって/,
  /^わけ(?:です|でした|では|じゃ|だ|じゃない|ではない)/,
  /^なさそう(?:だ|です|で|だった|じゃない|ではない)?/,
  /^せい(?:で|に|だ|です|でした)(?=$|[、。はがをにも])/,
  /^せいか(?=$|[、。])/,
  /^ついで(?:に)?/,
  /^たびに/,
  /^とおり(?!すぎ)/,
  /^あとで/,
  /^うえ(?:で|に)(?=$|[、。はがをにも])/,
  /^どおり/,
  /^なさい/,
  /^んだろう/,
  /^による(?=$|と|もの|こと|ため|せい|りゆう|えいきょう|はつでん)/,
  /^がち(?=$|だ|です|で|な|に|だった|でした)/,
  /^くせ(?:に|だ|で|です|だった|でした)/,
  /^わりに(?:は|も)?(?=$|[、。])/,
];

function matchProtectedKana(
  reading: string,
  position: number,
  afterMatch = false,
  index?: ImeIndex
): number {
  const rest = reading.slice(position);
  let longest = 0;
  for (const pattern of PROTECTED_KANA_EXPRESSIONS) {
    if (
      afterMatch &&
      pattern.source.startsWith("^でき") &&
      /^でき(?:ます|ました|ません|ませんでした|て|た|る)/.test(rest) &&
      /(?:ちかてつ|でんしゃ|ばす|たくしー|くるま|じてんしゃ|ひこうき|しんかんせん|ふね|ばいく|おーとばい|とらっく)$/.test(
        reading.slice(0, position)
      )
    ) {
      continue;
    }
    if (
      pattern.source.startsWith("^だし") &&
      /[をに]$/.test(reading.slice(0, position))
    ) {
      continue;
    }
    if (
      pattern.source.startsWith("^でしょう") &&
      index &&
      !/^[かねよがけなだでにとはも]/.test(reading.slice(position + 4))
    ) {
      const maxLen = Math.min(6, reading.length - (position + 1));
      let followedByWord = false;
      for (let len = maxLen; len >= 2; len--) {
        const word = reading.slice(position + 1, position + 1 + len);
        if (
          (index.get(word) ?? []).some(
            (entry) =>
              !entry.derived &&
              KANJI_RE.test(entry.kanji) &&
              entry.kanji.length >= 2
          )
        ) {
          followedByWord = true;
          break;
        }
      }
      if (followedByWord) continue;
    }
    if (
      pattern.source.startsWith("^なんて") &&
      reading.startsWith("なんてん", position)
    ) {
      continue;
    }
    if (
      pattern.source.startsWith("^とか") &&
      /[を]$/.test(reading.slice(0, position))
    ) {
      continue;
    }
    if (
      pattern.source.startsWith("^について") &&
      position > 0 &&
      (reading[position - 1] === "に" || reading.startsWith("から", position + 4))
    ) {
      continue;
    }
    if (
      pattern.source.startsWith("^において") &&
      /^(?:き[たて]|い[くっきま]|こ[られよ]|ない|なかっ|ます|ました|ません|ましょう)/.test(
        rest.slice(4)
      )
    ) {
      continue;
    }
    const found = pattern.exec(rest);
    if (found && found[0].length > longest) longest = found[0].length;
  }
  if (position > 0) {
    for (const pattern of PROTECTED_KANA_AFTER_WORD) {
      if (
        pattern.source.startsWith("^だし") &&
        /[をに]$/.test(reading.slice(0, position))
      ) {
        continue;
      }
      if (
        pattern.source.startsWith("^なんて") &&
        reading.startsWith("なんてん", position)
      ) {
        continue;
      }
      if (
        pattern.source.startsWith("^たびに") &&
        reading[position - 1] === "で"
      ) {
        continue;
      }
      const found = pattern.exec(rest);
      if (found && found[0].length > longest) longest = found[0].length;
    }
    if (/[るたうくすつぬむぶぐいなだ]/.test(reading[position - 1])) {
      const noHa = /^のは(?=$|[はがをにでともへやかもねよ、。])/.exec(rest);
      if (noHa && noHa[0].length > longest) longest = noHa[0].length;
    }
  }
  return longest;
}

// Satu kana yang wajar menjadi ekor kalimat setelah kata yang dikonversi:
// だ (kopula), し (alasan), ら (syarat), な (kata sifat na), ば (syarat),
// さ/わ/ぞ/ぜ (partikel akhir), り (sisa たり).
const SINGLE_KANA_TAILS = new Set([
  "だ",
  "し",
  "ら",
  "な",
  "ば",
  "さ",
  "わ",
  "ぞ",
  "ぜ",
  "り",
  "ず",
  "ひ",
  "じ",
]);
// Ekor gramatikal yang lazim setelah kata/verba walau belum jadi entri kamus.
const GRAMMAR_TAIL_RE =
  /^(?:すぎ(?:る|た|て|ない|ないで|なかった|ません|ませんでした|ました|ましょう|れば|よう)?|だった|だったり|だったら|だったので|だったのに|だったとき|だったから|じゃない|じゃなかった|じゃないです|ではない|ではなかった|ではないです|くなければ|くなかったら|くなかった|くない|くて|かった|ければ|なかった|なかったら|ない|ないで|なくて|なければ|なければならない|なくちゃ|なきゃ|べき|べきだ|べきです|べきだった|べきじゃない|ほうがいい|ほうが|はず|はずだ|はずです|つもり|つもりだ|つもりです|みたい|みたいだ|みたいな|みたいに|らしい|らしいです|だけど|だけれど|けれど|けれども|がる|がった|がって|ばあい|場合|ん(?:です|だ(?!い)|ですが|ですね|ですよ|だよ|で|じゃ|だった)|ないん(?:です|だ|で|じゃ|だった|ですが|ですね|ですよ|だよ)|いん(?:です|だ|で|じゃ|だった|ですが|ですね|ですよ|だよ)|なんです(?:が|ね|よ|けど|けどね|がね)?|なんだ(?:が|ね|よ|けど|って|そう|がね)?|なのに|なんか|なんて|っけ|わけにはい[かきくけこ]|ぶり(?:に|の|で|だ|です|だった)?)/;
const SMALL_KANA_RE = /^[ゃゅょっ]/;
const VERB_SUFFIX_RE = /^(ました|ません|ましょう|ましたら|ます|した|す|せん|しょう)/;
// Verba yang bentuk kanjinya jarang dipakai di kalimat latihan; biarkan
// bantuannya tetap kana (います, bukan 居ます).
const KANA_PREFERRED_BASE_VERBS = new Set(["居る"]);
// Bentuk bantu yang menempel setelah て/で (～ておく, ～てある, ～てみる,
// ～てしまう, ～てくれる) tidak boleh diubah jadi kanji seperti 奥/或/見る/島.
const AUX_AFTER_TE_RE =
  /^(?:くれ|あげ|もら|いただ|くださ|やり|お(?:く|き(?:ます|ました|ません|ませんでした|ましょう|たい|たく|たかった)?|い(?:て|た|たら|たり|ています|ていました|ていません)?|け(?:ば)?|こ(?:う|ない|なかった))|あ(?:る(?!い)|り|っ|れ)|み(?:[るまたてれよなろ]|せ(?:る|た|て|ます|ました|ません|ませんでした|ましょう|たい|たく|たかった|ない|なかった|れば|よう))|しま(?:$|う|っ|い|え|お)|い(?:る|ます|ました|ません|ませんでした|ましょう|て|た|たら|たり|れば|よう|なさい|ない|なく|なかった|ちゃ|すぎ|やす|にく))/;
const HONORIFIC_TAIL_RE =
  /^(?:になります|になりました|になりませんでした|になりません|になっています|になっていました|になって|になった|になる|にならない|にならなかった|になり|くださいませ|ください|いただ(?:きます|きました|いて|いた|く|き|け|ける|けない|ければ|こう)?|いたします|いたしました|いたして|いたした|いたす|いたさ(?:ない|なかった|せ|せて)|いたせ|いたせば|いたそう|します|しました|して|した|する)/;
// Bantuan yang menempel di ekor (います, ます, ました, ...) membuat sisa
// ketikan tetap wajar walau kata bantuannya tidak ada di kamus.
const AUXILIARY_READINGS_TAIL_RE =
  /^(?:ます|ました|ません|ましょう|ませんでした|します|しました|しません|しましょう|しませんでした|され(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?|せられ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?|させ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?|させられ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?|られ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?|です|でした|でしょう|たい|たく|たかった|い(?:ます|ました|ません|ませんでした|ましょう|る|た|て|たら|れば|よう|ない|なかった|なく|なさい))/;
// Kata benda tidak pernah langsung diikuti ます (一定 + ます); です tetap
// boleh (学生です).
const NOUN_TAIL_INVALID_RE = /^(?:ます|ました|ません|ましょう|ませんでした)/;
// Verba gerak setelah batang + に (食べに行く, 買いに行く).
const MOTION_TAIL_RE =
  /^(?:い[きかこっく]|き[まてただ]|く[るれ]|こ[られよ]|かえ|もど)/;
// Bacaan satu kana yang aman jadi kanji saat diikuti partikel.
const SAFE_SINGLE_KANJI_READINGS = new Set([
  "え",
  "は",
  "て",
  "め",
  "き",
  "ひ",
  "じ",
  "せ",
  "ず",
  "ぐ",
]);

// Ekor yang wajar setelah angka kana + satuan (にじゅうにんが, よにんです).
// Selain partikel/bantuan ini, kecocokan kana angka ditolak supaya にはい
// di にはいもうと (に + はいもうと) tidak jadi 二杯.
const KANA_NUMERIC_TAIL_RE =
  /^(?:[はがをにでともへやかねよ]|です|でした|だ|だった|でしょう|じゃない|じゃありません|ではありません|ではない|ね|よ|けれど|けど|から|ので|のに|まで|より|など)*$/;

// Tanda yang tidak pernah mengawali kata: setelahnya kata baru boleh dimulai
// (mis. ？ーぱそこん, まっすぐ). Tanpa ini, satu tanda di awal deretan kana
// membuat kata sesudahnya tidak dikenali.
const WORD_BOUNDARY_CHARS = PARTICLE_CHARS + "ーっゃゅょなば";

function canStartMatch(
  reading: string,
  position: number,
  atBoundary: boolean
): boolean {
  // な di sini bagian dari bentuk negatif (なかった, なければ), bukan
  // partikel/kata sifat na yang memisahkan kata.
  if (
    reading[position - 1] === "な" &&
    /^(?:かった|く|けれ|ない|なく)/.test(reading.slice(position))
  ) {
    return false;
  }
  if (atBoundary) return true;
  if (
    (position >= 2 &&
      reading.slice(position - 2, position) === "ない" &&
      reading.startsWith("はなし", position)) ||
    (position >= 1 &&
      reading[position - 1] === "た" &&
      reading.startsWith("えがお", position))
  ) {
    return true;
  }
  if (
    WORD_BOUNDARY_CHARS.includes(reading[position - 1]) ||
    isBoundaryPunctuation(reading[position - 1]) ||
    isDigitChar(reading[position - 1])
  ) {
    return true;
  }
  // Kata fungsi lebih dari satu kana (ほど, まで, など, ので, dll.) juga
  // menjadi batas kata walau tidak ada di kamus konversi.
  for (const word of FUNCTION_READINGS) {
    if (
      word.length > 1 &&
      position >= word.length &&
      reading.startsWith(word, position - word.length)
    ) {
      return true;
    }
  }
  return false;
}

function canAcceptMatch(
  reading: string,
  position: number,
  length: number
): boolean {
  const matched = reading.slice(position, position + length);
  const next = reading.slice(position + length);

  // Jangan potong di tengah suku kata (mis. はし + ゃいん), kecuali
  // akhiran っけ (来るっけ) yang memang awal kata bantu.
  if (SMALL_KANA_RE.test(next) && !next.startsWith("っけ")) return false;

  // 下 (した) hampir selalu bagian dari bentuk lampau, kecuali setelah の.
  if (matched === "した" && reading[position - 1] !== "の") return false;

  // Suku kata pendek yang langsung diikuti akhiran verba biasanya batang
  // verba (いき+ました, しま+した), bukan kata tersendiri. Kecuali akhiran
  // sifat seperti すぎ/やすい/にくい setelah batang verba (飲みすぎ).
  if (
    length === 2 &&
    VERB_SUFFIX_RE.test(next) &&
    !/^(?:すぎ|やす|にく)/.test(next) &&
    matched !== "から" &&
    !/[てで]$/.test(matched) &&
    !next.startsWith("せんせい")
  ) {
    return false;
  }

  return true;
}

type SegmentMatch = {
  start: number;
  length: number;
  candidates: ImeEntry[];
  keepKana?: boolean;
  suppressCandidates?: boolean;
};

function isKanaOnlyEntry(entry: ImeEntry): boolean {
  return (
    entry.kanji === entry.kana && !/[\u30a0-\u30ff]/.test(entry.kanji)
  );
}

function isKatakanaOnlyEntry(entry: ImeEntry): boolean {
  return (
    entry.kanji === entry.kana && /[\u30a0-\u30ff]/.test(entry.kanji)
  );
}

// Varian tulisan yang lebih disukai di kamus (mis. 子供 > 子ども).
const PREFERRED_SURFACE_RANK: Record<string, number> = {
  // 申し込み (pendaftaran) lebih lazim daripada 申込.
  申し込み: -6,
  申込: 6,
  九時: -6,
  旧事: 6,
  今夜: -6,
  ジム: -8,
  探す: -4,
  捜す: 4,
  止める: -4,
  留める: 4,
  慣れる: -4,
  鳴れる: 6,
  生れる: 6,
  挟み: 6,
  以て: 6,
  早く: -2,
  速く: -1,
  話: -8,
  話し: 4,
  掛け: -6,
  借り: -6,
  友達: -4,
  友だち: 4,
  子供: 0,
  子供たち: 0,
  子ども: 1,
  子どもたち: 1,
  // Kata yang jarang dipakai sebagai konversi utama; beri jalan ke verba
  // bentuk て/た yang lebih umum (かえって -> 帰って, けがした -> 怪我した).
  却って: 6,
  汚した: 6,
  揚げた: 6,
  揚げて: 6,
  揚げる: 6,
  揚げます: 6,
  揚げました: 6,
  封: 6,
  轢く: 6,
  載る: 6,
  放す: 6,
  離す: 6,
  暮らす: 6,
  練る: 6,
  斬る: 6,
  一敗: 6,
  下番: 6,
  摘み: 6,
  帰る: -6,
  見ます: -6,
  答え: -6,
  村長: -6,
  見る: -6,
  診る: 6,
  送れる: 6,
  贈れる: 6,
  晴れる: -6,
  腫れる: 6,
  貼れる: 6,
  張れる: 6,
  罹る: 6,
  盛り: 6,
  痛く: -6,
  委託: 6,
  聞き: -6,
  効き: 6,
  乗り: -6,
  載り: 6,
  明ける: 6,
  直す: -6,
  治す: 6,
  作る: -6,
  造る: 6,
  作り: -6,
  造り: 6,
  冷たい: -6,
  詰めたい: 6,
  送る: -6,
  贈る: 6,
  返す: -6,
  帰す: 6,
  初めて: -6,
  始めて: 6,
  答える: -6,
  堪える: 6,
  合わない: -6,
  聞く: -6,
  効く: 6,
  要る: 12,
  煎る: 12,
  炒る: 12,
  入る: 12,
  取って: -6,
  取っ手: 6,
  務め: -6,
  勤め: 6,
  伸びた: -6,
  延びた: 6,
  避けて: -6,
  咲けて: 6,
  進める: -6,
  勧める: 6,
  混む: -6,
  込む: 6,
};

/** 0 = ada kanji, 1 = hiragana saja, 2 = katakana saja. */
function entryRank(entry: ImeEntry): number {
  const preferred = PREFERRED_SURFACE_RANK[entry.kanji];
  if (preferred !== undefined) return preferred;
  if (entry.kanji !== entry.kana) return 0;
  return isKatakanaOnlyEntry(entry) ? 20 : 10;
}

// Peta kanji awal -> okurigana (bagian kana setelah kanji) untuk kata di
// kamus, mis. 書きました -> 書 + きました. Dibangun sekali per indeks saat
// diperlukan, bukan setiap ketikan.
const okuriganaIndexCache = new WeakMap<ImeIndex, Map<string, Set<string>>>();

function buildOkuriganaIndex(index: ImeIndex): Map<string, Set<string>> {
  const cached = okuriganaIndexCache.get(index);
  if (cached) return cached;
  const result = new Map<string, Set<string>>();
  const add = (key: string, tail: string) => {
    const set = result.get(key);
    if (set) set.add(tail);
    else result.set(key, new Set([tail]));
  };
  for (const list of index.values()) {
    for (const entry of list) {
      const surface = (entry.kanji ?? "").normalize("NFKC").trim();
      let end = 0;
      while (end < surface.length && isKanjiChar(surface[end])) end++;
      if (end === 0 || end === surface.length) continue;
      const kanjiPart = surface.slice(0, end);
      const rawTail = surface.slice(end);
      const tail = /[\u30a0-\u30ff]/.test(rawTail)
        ? normalizeKanaReading(rawTail)
        : rawTail;
      if (!tail) continue;
      for (let length = 1; length <= kanjiPart.length; length++) {
        add(kanjiPart.slice(0, length), tail);
      }
    }
  }
  okuriganaIndexCache.set(index, result);
  return result;
}

// Semua awalan (panjang >= 2) kunci kamus, untuk cek cepat apakah sisa
// ketikan masih awal kata yang dikenal. Dibangun sekali per indeks.
const tailPrefixCache = new WeakMap<ImeIndex, Set<string>>();

function buildTailPrefixSet(index: ImeIndex): Set<string> {
  const cached = tailPrefixCache.get(index);
  if (cached) return cached;
  const result = new Set<string>();
  for (const key of index.keys()) {
    for (let length = 2; length <= key.length; length++) {
      result.add(key.slice(0, length));
    }
  }
  tailPrefixCache.set(index, result);
  return result;
}

// Kana yang menempel setelah kanji dianggap lanjutan kata (okurigana) hanya
// jika kamus punya kata berawalan kanji itu yang okurigananya cocok dengan
// bacaan sekarang, mis. 書 + きました -> 書きました. Untuk 午後 + こうえん
// tidak ada, jadi こうえん tetap bisa jadi 公園.
function isOkuriganaContinuation(
  index: ImeIndex,
  precedingKanji: string,
  reading: string
): boolean {
  const tails = buildOkuriganaIndex(index).get(precedingKanji);
  if (!tails) return false;
  for (const tail of tails) {
    if (tail.startsWith(reading) || reading.startsWith(tail)) return true;
  }
  return false;
}

function segmentReading(
  reading: string,
  index: ImeIndex,
  counts: ImeChoiceCounts = {},
  precedingKana = false,
  precedingKanji = ""
): { output: string; matches: SegmentMatch[] } {
  const okuriganaStart =
    precedingKanji.length > 0 &&
    isOkuriganaContinuation(index, precedingKanji, reading);
  const matches: SegmentMatch[] = [];
  // Kanji satu kana (絵, 手, 目, 木, 気, ...) hanya cocok kalau langsung
  // diikuti partikel dan bukan partikel itu sendiri (えを -> 絵を, tapi
  // たべて/これは tidak ikut dikonversi). Hanya bacaan yang aman: す (巣/酢)
  // dan ば (kondisional) gampang menyerobot kalimat biasa.
  const canMatchSingleKanji = (from: number): boolean => {
    const char = reading[from];
    if (!char) return false;
    if (
      char === "し" &&
      reading[from + 1] === "が" &&
      reading.startsWith("しがそれ", from)
    ) {
      return true;
    }
    if (!SAFE_SINGLE_KANJI_READINGS.has(char)) return false;
    // Hanya を/が: partikel か/は bikin 胃か (いかなければ) atau 子と
    // (ことが) ikut terkonversi di tengah kata. に juga dibuat ketat:
    // hanya sebelum frasa によって/にとって/に対して/... (日によっては)
    // supaya てにす (テニス) tidak dipecah jadi 手にす.
    const next = reading[from + 1];
    if (
      char === "ぐ" &&
      reading.slice(0, from).endsWith("しるものの") &&
      (from + 1 === reading.length || PARTICLE_CHARS.includes(next))
    ) {
      return true;
    }
    if (next === "を" || next === "が" || next === "は") return true;
    if (char === "え" && next === "も" && reading[from + 2] !== "ん") {
      return true;
    }
    if (char === "て" && next === "で") return true;
    if (char === "ひ" && next === "に") return true;
    if (char === "ひ" && next === "で" && reading[from + 2] === "も") return true;
    if (char === "ず" && next === "の") return true;
    if (char === "じ" && next === "で") return true;
    if (char === "め" && next === "の") return true;
    if (
      next === "に" &&
      /^(?:よって|よると|よれば|とって|とり|対して|関して|おいて)/.test(
        reading.slice(from + 2)
      )
    ) {
      return true;
    }
    return false;
  };
  // Prefix yang benar-benar bisa dikonversi sebagai kata (untuk aturan
  // katakana berakhiran partikel). Kanji satu kana tetap ikut aturan
  // single-kanji supaya ヨガ/メモ tidak dipecah jadi 世が/目も.
  const prefixHasConvertibleKanji = (
    from: number,
    prefixLength: number,
    singleKanjiOnly: boolean
  ): boolean =>
    (index.get(reading.slice(from, from + prefixLength)) ?? []).some(
      (entry) =>
        !entry.derived &&
        KANJI_RE.test(entry.kanji) &&
        (!singleKanjiOnly || entry.kanji.length === 1) &&
        (prefixLength >= 2 || canMatchSingleKanji(from))
    );
  const tailPrefixes = buildTailPrefixSet(index);
  const isAcceptableTail = (tail: string): boolean => {
    if (tail.length === 0) return true;
    if (isDigitChar(tail[0])) {
      const numeric = new RegExp(
        "^[0-9０-９]+(?:" + NUMERIC_COUNTER_SUFFIX_PATTERN + ")"
      ).exec(tail);
      if (numeric) return isAcceptableTail(tail.slice(numeric[0].length));
      const stripped = tail.replace(/^[0-9０-９]+/, "");
      return stripped.length !== tail.length && isAcceptableTail(stripped);
    }
    if (PARTICLE_CHARS.includes(tail[0])) return true;
    // Tanda baca adalah batas kalimat yang wajar setelah kata.
    if ("。、，．！？!?…".includes(tail[0])) return true;
    // Awalan hormat お/ご diikuti kata yang dikenal (mis. おあいした...).
    if (
      (tail[0] === "お" || tail[0] === "ご") &&
      tail.length > 1 &&
      !PARTICLE_CHARS.includes(tail[1]) &&
      isAcceptableTail(tail.slice(1))
    ) {
      return true;
    }
    if (SINGLE_KANA_TAILS.has(tail[0])) {
      if (tail.length === 1) return true;
      if (isAcceptableTail(tail.slice(1))) return true;
    }
    if (FUNCTION_READINGS.has(tail)) return true;
    // Kata fungsi lebih dari satu kana (まで, から, より, など) bisa
    // diikuti sisa kalimat: 会社まで電車で, 北海道まで飛行機で.
    for (const word of FUNCTION_READINGS) {
      if (
        word.length > 1 &&
        tail.startsWith(word) &&
        tail.length > word.length &&
        isAcceptableTail(tail.slice(word.length))
      ) {
        return true;
      }
    }
    for (const pattern of PROTECTED_KANA_AFTER_WORD) {
      const protectedMatch = pattern.exec(tail);
      if (!protectedMatch || protectedMatch[0].length === 0) continue;
      if (protectedMatch[0].length === tail.length) return true;
      if (
        protectedMatch[0].length < tail.length &&
        isAcceptableTail(tail.slice(protectedMatch[0].length))
      ) {
        return true;
      }
    }
    if (GRAMMAR_TAIL_RE.test(tail)) return true;
    // Akhiran bantuan setelah bentuk て (行っています) atau setelah batang
    // verba (行きます) wajar walau belum ada di kamus.
    if (AUX_AFTER_TE_RE.test(tail)) return true;
    if (AUXILIARY_READINGS_TAIL_RE.test(tail)) return true;
    // Ketikan yang belum selesai (mis. ください saat baru くだ) tetap boleh
    // menjadi ekor selama masih awal dari kata yang dikenal.
    // Akhiran orang/bentuk hormat (主催者 + は, みなさん + は) wajar
    // walau belum lengkap sebagai kata di kamus.
    if (
      /^(?:しゃ|さん|さま|たち|がた|ご)(?:[はがをにでとものへやかもねよ]|$)/.test(
        tail
      )
    ) {
      return true;
    }
    if (tail.length < 2) return false;
    if (tail.length >= 3 && tailPrefixes.has(tail)) return true;
    // Sisa kalimat bisa terdiri dari beberapa kata (mis. おちゃをのみます),
    // bukan cuma satu kata yang belum selesai diketik.
    if (index.has(tail)) return true;
    for (let length = Math.min(tail.length, 10); length >= 2; length--) {
      const head = tail.slice(0, length);
      if (
        parseKanaNumericCounters(head).length > 0 ||
        parseKanaNumber(head) !== null
      ) {
        if (isAcceptableTail(tail.slice(length))) return true;
      }
    }
    for (let length = Math.min(tail.length - 1, 12); length >= 2; length--) {
      if (index.has(tail.slice(0, length))) return true;
    }
    return false;
  };
  // Ekor setelah angka kana + satuan: partikel/bantuan saja, atau partikel
  // yang langsung diikuti sisa kalimat yang wajar (にじゅうろくにします)
  // tetapi bukan awal kata lain (にはいもうと -> に + はいもうと).
  const isAcceptableKanaNumericTail = (tail: string): boolean => {
    if (!tail) return true;
    if (KANA_NUMERIC_TAIL_RE.test(tail)) return true;
    const particles = /^[はがをにでともへやかねよの]+/.exec(tail);
    if (particles && isAcceptableTail(tail.slice(particles[0].length))) {
      return true;
    }
    const quantifier = /^(?:ぐらい|くらい|ほど|ずつ|ばかり|しか)/.exec(tail);
    if (quantifier && isAcceptableTail(tail.slice(quantifier[0].length))) {
      return true;
    }
    const auxiliary =
      /^(?:です|でした|でしょう|だ|だった|じゃない|ではありません|ではない)/.exec(
        tail
      );
    return !!auxiliary && isAcceptableTail(tail.slice(auxiliary[0].length));
  };
  const longestMatchAt = (
    from: number,
    precedingKana = false
  ): SegmentMatch | null => {
    // Bentuk hormat お/ご + batang kata + になります/ください: pilih kanji
    // batangnya, biarkan お/ご tetap kana (お書きになります, ご記入ください).
    if (reading[from] === "お" || reading[from] === "ご") {
      const maxStem = Math.min(reading.length - from - 1, 8);
      for (let stemLen = maxStem; stemLen >= 1; stemLen--) {
        const stem = reading.slice(from + 1, from + 1 + stemLen);
        const rest = reading.slice(from + 1 + stemLen);
        const nounHonorific = /^の/.test(rest);
        const honorMatch = HONORIFIC_TAIL_RE.exec(rest);
        if (!honorMatch && !nounHonorific) continue;
        if (honorMatch && honorMatch[0].length < rest.length) {
          const afterHonor = rest.slice(honorMatch[0].length);
          if (
            !PARTICLE_CHARS.includes(afterHonor[0]) &&
            !"、。！？".includes(afterHonor[0])
          ) {
            continue;
          }
        }
        // Bentuk utuh yang sudah ada di kamus (ご覧, 誤解, 汚染) jangan
        // ditimpa hasil rakitan ご + batang.
        const wholeKey = reading.slice(from, from + 1 + stemLen);
        if (
          (index.get(wholeKey) ?? []).some(
            (entry) =>
              KANJI_RE.test(entry.kanji) &&
              !isKanaOnlyEntry(entry) &&
              !isKatakanaOnlyEntry(entry)
          )
        ) {
          continue;
        }
        // ごみの (sampah): kata kana utuh ごみ, bukan ご + 見 + の.
        if (
          nounHonorific &&
          stemLen === 1 &&
          (index.get(wholeKey) ?? []).some(
            (entry) => isKanaOnlyEntry(entry) || isKatakanaOnlyEntry(entry)
          )
        ) {
          continue;
        }
        const stemList = index.get(stem);
        if (!stemList || stemList.length === 0) continue;
        let usable = stemList.filter(
          (entry) =>
            KANJI_RE.test(entry.kanji) &&
            !isKatakanaOnlyEntry(entry) &&
            !isKanaOnlyEntry(entry)
        );
        if (nounHonorific && stemLen === 1) {
          usable = usable.filter((entry) => entry.derived);
        }
        if (usable.length === 0) continue;
        const sorted = [...usable].sort((a, b) => {
          const rankA =
            (a.derived ? 0 : 10) + (PREFERRED_SURFACE_RANK[a.kanji] ?? 0);
          const rankB =
            (b.derived ? 0 : 10) + (PREFERRED_SURFACE_RANK[b.kanji] ?? 0);
          return rankA - rankB;
        });
        const prefix = reading[from];
        return {
          start: from,
          length: 1 + stemLen,
          candidates: sorted.map((entry) => ({
            ...entry,
            kanji: prefix + entry.kanji,
            kana: prefix + entry.kana,
            derived: false,
          })),
        };
      }
    }
    for (let length = reading.length - from; length >= 1; length--) {
      if (
        length === 1 &&
        !canMatchSingleKanji(from) &&
        !reading.startsWith("ながら", from + 1)
      ) {
        continue;
      }
      if (!canAcceptMatch(reading, from, length)) continue;
      const key = reading.slice(from, from + length);
      let list = index.get(key);
      let kanaNumeric = false;
      let kanaNumericCounter = false;
      if (!list || list.length === 0) {
        // Kata fungsi (より, ぐらい, ほど, ...) yang tidak ada di kamus tetap
        // menjadi kata kana utuh, supaya batas kata sesudahnya tidak hilang.
        if (
          FUNCTION_READINGS.has(key) &&
          isAcceptableTail(reading.slice(from + length))
        ) {
          // 仕事での出会い: で + の, bukan なので/ので setelah で.
          if (key === "ので" && from > 0 && reading[from - 1] === "で") {
            continue;
          }
          // 友との出会い/前のデモ: ので jangan menelan の + であい/でも.
          if (
            key === "ので" &&
            (reading.startsWith("のであい", from) ||
              reading.startsWith("のでもを", from))
          ) {
            continue;
          }
          return {
            start: from,
            length,
            candidates: [{ kanji: key, kana: key, meaning: "" }],
            keepKana: true,
            suppressCandidates: true,
          };
        }
        // Jangan potong angka di tengah (32にち bukan 3 + 二日).
        if (from > 0 && isDigitChar(reading[from - 1])) continue;
        let numeric = parseNumericCounters(key);
        if (numeric.length === 0) {
          numeric = parseKanaNumericCounters(key);
          kanaNumeric = numeric.length > 0;
          kanaNumericCounter = kanaNumeric;
        }
        if (numeric.length === 0 && key.length >= 2) {
          // Ketikan kana angka tanpa satuan (にじゅう -> 二十); angka yang
          // diketik tetap angka karena ditangani parseNumericCounters.
          const value = parseKanaNumber(key);
          if (value !== null) {
            numeric = [{ kanji: kanjiNumber(value), kana: key }];
            kanaNumeric = true;
          }
        }
        if (numeric.length === 0) continue;
        list = numeric.map((entry) => ({ ...entry, meaning: "" }));
      }
      if (
        length === 1 &&
        !list.some((entry) => KANJI_RE.test(entry.kanji))
      ) {
        continue;
      }
      const tail = reading.slice(from + length);
      // この公式/その幸運 (bukan この子 + うしき): 〜の子 menelan こ.
      if (
        /^(?:このこ|そのこ|あのこ|どのこ)$/.test(key) &&
        /^(?:う|とば|とこ|たえ|とを)/.test(tail)
      ) {
        continue;
      }
      // しかもじかんも/あくまでもじぶん: もじ menelan も + じかん/じぶん.
      if (key === "もじ" && (tail.startsWith("かん") || tail.startsWith("ぶん"))) {
        continue;
      }
      // 代理でもうしこむ/でものがたり: でも menelan で + 申し込む/物語.
      if (
        key === "でも" &&
        (tail.startsWith("のがたり") ||
          tail.startsWith("ものたり") ||
          tail.startsWith("うしこむ") ||
          tail.startsWith("うしこみ"))
      ) {
        continue;
      }
      // 朝から探したのに: からさ (辛さ) menelan partikel から.
      if (key === "からさ" && from > 0 && tail.startsWith("がし")) continue;
      // 海外へ行く際に: いくさ (軍) jangan menelan いく + さい.
      if (key === "いくさ" && tail.startsWith("いに")) continue;
      // たべずにはいられない: はいられ (入られ) jangan menelan は + いられ.
      if (/^はいられ/.test(key) && from > 0 && reading.slice(0, from).endsWith("ずに")) {
        continue;
      }
      // 家では毎日: 家出 + は bukan 家で + は.
      if (key === "いえで" && tail.startsWith("は")) continue;
      // まとめたうえで: 田植え jangan menelan た (bentuk lampau) + うえ.
      if (key === "たうえ" && from > 0 && !/[をにへ]/.test(reading[from - 1])) {
        continue;
      }
      // こもったえがお: 絶え jangan menelan た + え setelah っ.
      if (key === "たえ" && from > 0 && reading[from - 1] === "っ") continue;
      // 朝から水道: から + 水道, bukan カラス + 移動.
      if (key === "からす" && from > 0 && tail.startsWith("いどう")) continue;
      // この部屋は使えません: は + つかえ, bukan 二十日 + 得.
      if (key === "はつか" && tail.startsWith("え")) continue;
      // かれはやくそくを: はやく jangan menelan は + 約束.
      if (key === "はやく" && tail.startsWith("そく")) continue;
      // このレストランは近いです: はちかい (八回/八階) bukan angka.
      if (key === "はちかい" && tail.startsWith("です")) continue;
      // この辞書は字が: はじ (恥) jangan menelan は + 字.
      if (key === "はじ" && tail.startsWith("がおおき")) continue;
      // たからくじがあたるとはね: はね (羽) di akhir kalimat.
      if (
        key === "はね" &&
        from > 0 &&
        reading[from - 1] === "と" &&
        /^(?:$|[、。ねよな])/.test(tail)
      ) {
        continue;
      }
      // ほんもののにくみたいだ: 憎み/憎みたい jangan menelan 肉 + みたい.
      if (
        /^にくみ(?:たい)?$/.test(key) &&
        from > 0 &&
        reading[from - 1] === "の" &&
        /^(?:だ|たい)/.test(tail)
      ) {
        continue;
      }
      // くるときいて: とき (解き/時) jangan menelan と + 聞いて.
      if (
        key === "とき" &&
        tail.startsWith("いて") &&
        /(?:る|た|だ)$/.test(reading.slice(0, from))
      ) {
        continue;
      }
      // 許可がない限り: ないか (内科) menelan ない + 限り.
      if (key === "ないか" && tail.startsWith("ぎり")) continue;
      // 仕事での出会い: で + の, bukan ので setelah partikel で.
      if (key === "ので" && from > 0 && reading[from - 1] === "で") continue;
      // 写真を撮るのも得意だ: も + 得意, bukan 基 + 食い.
      if (key === "もと" && tail.startsWith("くい")) continue;
      // みていないふり: 未定 (みてい) jangan menelan みて + いない.
      if (key === "みてい" && tail.startsWith("ない")) continue;
      // ないふり: ナイフ jangan menelan ない + ふり.
      if (key === "ないふ" && tail.startsWith("り")) continue;
      // 学校に通学: 二通 (につう) jangan menelan に + つうがく.
      if (key === "につう" && tail.startsWith("がく")) continue;
      // 友との出会い/前のデモ: ので jangan menelan の + であい/でも.
      if (key === "ので" && (tail.startsWith("あい") || tail.startsWith("もを"))) {
        continue;
      }
      // ケーキやクッキー: ケーキ屋 jangan menelan や + クッキー.
      if (key === "けーきや" && tail.startsWith("くっきー")) continue;
      // 効率よく生産: 抑制 (よくせい) jangan menelan よく + 生産.
      if (key === "よくせい" && tail.startsWith("さん")) continue;
      // 彼とは仲がいい: 花 (はな) jangan menelan は + 仲.
      if (key === "はな" && tail.startsWith("かがいい")) continue;
      // 読者から意見: 辛い (からい) jangan menelan から + 意見.
      if (key === "からい" && tail.startsWith("けん")) continue;
      // 誰から聞いたのか知りたい: 歌詞 (かし) jangan menelan か + 知りたい.
      if (key === "かし" && tail.startsWith("りたい")) continue;
      // もう閉まっていた: 申し (もうし) jangan menelan もう + しまって.
      if (key === "もうし" && /^まっ/.test(tail)) continue;
      // 有給休暇も残してある: もの jangan menelan も + 残して.
      if (key === "もの" && tail.startsWith("こして")) continue;
      // 言っていた: 一定 (いってい) jangan menelan いって + いた.
      if (key === "いってい" && tail.startsWith("た")) continue;
      // 私に合うとは限らない: あうと (アウト) + は, bukan 合う + と + は.
      if (
        key === "あうと" &&
        from > 0 &&
        reading[from - 1] === "に" &&
        tail.startsWith("は")
      ) {
        continue;
      }
      // もらったんですね: たん setelah っ adalah た + ん, bukan 歎.
      if (key === "たん" && from > 0 && reading[from - 1] === "っ") continue;
      // 来ないでしょう: 来ないで jangan menelan で milik でしょう.
      if (key.endsWith("で") && tail.startsWith("しょう")) continue;
      // つまらない/つまらなさそう: つま (妻) bukan awalan yang tepat.
      if (key === "つま" && tail.startsWith("ら")) continue;
      // 絵が多くて (bukan 笑顔 + 老くて).
      if (key === "えがお" && tail.startsWith("おく")) continue;
      // 品質がいいわけではありません: いい + わけ, bukan 言い訳.
      if (key === "いいわけ" && /^(?:では|じゃ)/.test(tail)) continue;
      // うちのチーム (bukan 打ちの): 所有格 うち.
      if (key === "うち" && tail.startsWith("の")) continue;
      // 水曜日でしたっけ: でし adalah bagian でした, bukan デシ.
      if (key === "でし" && tail.startsWith("た")) continue;
      // 食べたくなる/食べたくない: たく adalah 〜たい, bukan 宅.
      if (key === "たく" && /^(?:なる|なり|なって|なった|ない|なかった|て)/.test(tail)) {
        continue;
      }
      // ともだちにあった = 友達に + 会った, bukan 似合った: 似合う butuh
      // partikel に sebelumnya (あなたに似合う = あなたに + にあう).
      if (
        key.startsWith("に") &&
        key.length >= 3 &&
        list.every((entry) => entry.kanji.startsWith("似")) &&
        from > 0 &&
        reading[from - 1] !== "に"
      ) {
        continue;
      }
      // Ketikan kana angka tanpa satuan (にじゅう, よにん) hanya dipakai
      // bila memang berdiri sendiri atau diikuti partikel; di tengah kata
      // lain (だいがくせいに) biarkan kata kamus yang menang.
      if (
        kanaNumeric &&
        !kanaNumericCounter &&
        length < reading.length - from &&
        !PARTICLE_CHARS.includes(tail[0])
      ) {
        continue;
      }
      // Kata katakana yang kebetulan berakhiran partikel (mis. ホント)
      // jangan mengalahkan kata + partikel (ほん + と -> 本と). Hanya jika
      // awalan punya entri ber-kanji; ノート/コンビニ/デート jangan ikut pecah.
      if (
        length >= 2 &&
        list.every((entry) => isKatakanaOnlyEntry(entry)) &&
        PARTICLE_CHARS.includes(reading[from + length - 1]) &&
        // 1 kanji (本, 木, 手) lebih jelas batas katanya; 祖父と (そふと)
        // jangan sampai memecah ソフト. Juga バスト di ばすとたくしー:
        // awalan バス + partikel と + kata katakana berikutnya.
        (prefixHasConvertibleKanji(from, length - 1, true) ||
          prefixHasConvertibleKanji(from, length - 1, false) ||
          (length >= 3 &&
            (index.get(reading.slice(from, from + length - 1)) ?? []).some(
              (entry) => isKatakanaOnlyEntry(entry) && !entry.derived
            ) &&
            tail.length >= 2 &&
            tailPrefixes.has(tail.slice(0, 2))))
      ) {
        // テントが / ソフトが: partikel setelahnya menandakan kata katakana
        // utuh, bukan partikel terakhir kata + kanji sebelumnya.
        if (!PARTICLE_CHARS.includes(tail[0] ?? "")) continue;
      }
      // イルカ (いるか) setelah て bukan kata, tapi bantu いる + かも.
      if (
        list.every((entry) => isKatakanaOnlyEntry(entry)) &&
        AUX_AFTER_TE_RE.test(key) &&
        from > 0 &&
        (reading[from - 1] === "て" || reading[from - 1] === "で")
      ) {
        continue;
      }
      // Entri kana-only (mis. だれと dari daftar kata kunci) jangan
      // menutupi kata ber-kanji + partikel di depannya (だれ + と -> 誰と).
      if (
        length >= 2 &&
        list.every((entry) => isKanaOnlyEntry(entry)) &&
        PARTICLE_CHARS.includes(reading[from + length - 1]) &&
        prefixHasConvertibleKanji(from, length - 1, false)
      ) {
        continue;
      }
      // Entri kana-only yang seluruhnya partikel (では, には) jangan
      // menelan awal kata ber-kanji sesudahnya (で + はなす -> 声で話す).
      if (
        length >= 2 &&
        list.every((entry) => isKanaOnlyEntry(entry)) &&
        [...key].every((char) => PARTICLE_CHARS.includes(char))
      ) {
        continue;
      }
      // Kata ber-kanji yang berakhiran partikel (本屋 = ほんや, 家出 = いえで)
      // jangan menelan batas kata bila ada kata ber-kanji di depannya
      // (本や雑誌, 家でゆっくり). Kalau ekornya sendiri partikel (京都を,
      // お金を), kata itu memang kata utuh.
      if (
        key.length >= 3 &&
        "やで".includes(key[key.length - 1]) &&
        tail.length > 0 &&
        !PARTICLE_CHARS.includes(tail[0]) &&
        list.every(
          (entry) =>
            !entry.derived &&
            (PREFERRED_SURFACE_RANK[entry.kanji] ?? 0) >= 0
        ) &&
        prefixHasConvertibleKanji(from, key.length - 1, false) &&
        !(() => {
          for (let len = Math.min(tail.length, 8); len >= 2; len--) {
            const head = tail.slice(0, len);
            if (
              parseKanaNumericCounters(head).length > 0 ||
              parseKanaNumber(head) !== null
            ) {
              return true;
            }
          }
          return false;
        })()
      ) {
        continue;
      }
      // したく (支度) setelah し dari batang verba (勉強したく) adalah
      // し + たく (ingin melakukan), bukan kata benda 支度.
      if (key === "したく" && from > 0 && reading[from - 1] === "し") {
        continue;
      }
      // この道/この湖: この + kata benda, bukan 好み (このみ) + sisa.
      if (
        key.length > 2 &&
        /^(?:この|その|あの|どの)/.test(key) &&
        !list.some((entry) => entry.kanji.startsWith(key.slice(0, 2)))
      ) {
        const rest = reading.slice(from + 2);
        let hasWord = false;
        for (let len = 2; len <= Math.min(rest.length, 6); len++) {
          if (index.has(rest.slice(0, len))) {
            hasWord = true;
            break;
          }
        }
        if (hasWord) continue;
      }
      // みながら: jangan menelan な milik ながら (みな = 皆).
      if (key.endsWith("な") && reading.startsWith("がら", from + length)) {
        continue;
      }
      // 撮影しながら: し + ながら tetap kana, bukan 市/四.
      // 見ながら (み + ながら) tetap boleh.
      if (
        key.length === 1 &&
        tail.startsWith("ながら") &&
        list.every((entry) => !entry.derived)
      ) {
        continue;
      }
      // もう七時, bukan 申し + 知事.
      if (key === "もうし" && tail.startsWith("ちじ")) continue;
      // その場合は: その場 + 愛 bukan その場合.
      if (key === "そのば" && tail.startsWith("あい")) continue;
      // まで + の + 地図: のち (後) + ず (図) bukan bacaan yang wajar.
      if (key === "のち" && tail.startsWith("ず")) continue;
      // まだ + 難しい: マダム + ず bukan yang dimaksud.
      if (key === "まだむ" && tail.startsWith("ず")) continue;
      // どう + 申し込む, bukan どうも + 牛込む.
      if (key === "どうも" && tail.startsWith("うしこ")) continue;
      // 残っていたらいい, bukan 残っていた + 来 (らい) + い.
      if (
        key === "らい" &&
        from > 0 &&
        reading[from - 1] === "た" &&
        tail.startsWith("い")
      ) {
        continue;
      }
      // いつのまにか + 眠って, bukan いつのまに + 金(かね) + ...
      if (key === "かね" && tail.startsWith("むって")) continue;
      // へ + 絵を: entri kana へえ (interjeksi) jangan menelan partikel へ + 絵.
      if (
        key === "へえ" &&
        list.every(isKanaOnlyEntry) &&
        PARTICLE_CHARS.includes(tail[0] ?? "")
      ) {
        continue;
      }
      // 前の木が (bukan 前の気が): きが derived 気が menelan kata benda.
      if (key === "きが" && from > 0 && reading[from - 1] === "の") {
        continue;
      }
      // 火が激しく燃えている/木が選ばれた: き + が, bukan 気が.
      if (key === "きが" && /^(?:はげしくもえ|えらば)/.test(tail)) continue;
      // あの字が (bukan あの自我): kata 2 kana berakhiran partikel yang
      // non-derived jangan menelan partikel + kanji satu kana di depannya.
      if (
        key.length === 2 &&
        "がをにでとものへやかもねよ".includes(key[1]) &&
        list.every((entry) => !entry.derived && KANJI_RE.test(entry.kanji)) &&
        prefixHasConvertibleKanji(from, 1, true)
      ) {
        continue;
      }
      // Batang verba + に (植えに, 渡しに, 待ちに) hanya masuk akal untuk
      // tujuan gerak (食べに行く). Tanpa verba gerak, kata + partikel lebih
      // tepat (机の上に, 先生は私に).
      if (
        key.endsWith("に") &&
        list.every((entry) => entry.derived) &&
        !MOTION_TAIL_RE.test(tail) &&
        ((index.get(key.slice(0, -1)) ?? []).some(
          (entry) => !entry.derived && KANJI_RE.test(entry.kanji)
        ) ||
          (/^く/.test(tail) &&
            (index.get(key.slice(0, -1)) ?? []).some(
              (entry) => entry.derived && KANJI_RE.test(entry.kanji)
            )))
      ) {
        continue;
      }
      // Kata benda + ます bukan kalimat Jepang yang valid (一定 + ます);
      // biarkan bentuk verba + bantuan yang menang (行って + います).
      if (
        NOUN_TAIL_INVALID_RE.test(tail) &&
        list.every((entry) => !entry.derived && !entry.baseVerb)
      ) {
        continue;
      }
      // な di ujung kecocokan (mis. いな -> 否) adalah bagian dari bentuk
      // negatif なかった/なくて, bukan kata 否.
      if (
        key.endsWith("な") &&
        /^(?:かった|く|けれ|ない|なく)/.test(tail)
      ) {
        continue;
      }
      // いくつもり = 行くつもり, bukan 幾つ + 森.
      if (key === "いくつ" && tail.startsWith("もり")) continue;
      // いまにある = 居間にある, bukan 今にある (居間 + に + ある).
      if (key === "いまに" && tail.startsWith("ある")) continue;
      // 映画館へいこう = 映画館へ行こう: へ setelah kata adalah partikel,
      // bukan 平行/並行 (へいこう) atau 塀+効果 (へい + こうか).
      if (from > 0 && reading.startsWith("へいこう", from)) continue;
      // ぞうにのった = 象に乗った, bukan 雑煮 + 乗った.
      if (key === "ぞうに" && /^の[っるりらてた]/.test(tail)) continue;
      // といいました = と言いました, bukan 問いいました.
      if (key === "とい" && tail.startsWith("いました")) continue;
      // Frasa utuh dari kosakata (友だちに会った) jangan menelan kata inti
      // yang punya bentuk lebih disukai (友達): pecah di batas partikel.
      if (length >= 5 && list.every((entry) => entry.derived)) {
        let phrase = false;
        for (let i = 1; i < key.length - 1; i++) {
          if (!"はがをにへや".includes(key[i])) continue;
          if (
            (index.get(key.slice(0, i)) ?? []).some(
              (entry) => (PREFERRED_SURFACE_RANK[entry.kanji] ?? 0) < 0
            )
          ) {
            phrase = true;
            break;
          }
        }
        if (phrase) continue;
      }
      const learned = counts[key] ?? {};
      let ranked = [...list].sort(
        (a, b) => (learned[b.kanji] ?? 0) - (learned[a.kanji] ?? 0)
      );
      // Ketikan kana (しちがつ, ここのか) memilih bentuk kanji angka
      // (七月, 九日), bukan 7月/9日; angka yang diketik tetap angka.
      if (
        !/[0-9０-９]/.test(reading.slice(from, from + length)) &&
        ranked.some((entry) => !/[0-9０-９]/.test(entry.kanji)) &&
        ranked.some((entry) => /[0-9０-９]/.test(entry.kanji))
      ) {
        ranked = [
          ...ranked.filter((entry) => !/[0-9０-９]/.test(entry.kanji)),
          ...ranked.filter((entry) => /[0-9０-９]/.test(entry.kanji)),
        ];
      }
      // Lanjutan verba setelah batang (答えなくても) atau setelah bentuk て
      // (買ってもらいました): utamakan bentuk turunan verba yang punya
      // okurigana, bukan kata benda yang kebetulan sama bacanya (答, 勝手).
      // Batang verba + ながら: utamakan bentuk turunan verba
      // (聞きながら, 乗りながら), bukan kata benda homograf (機器, 糊).
      if (tail.startsWith("ながら") && ranked.some((entry) => entry.derived)) {
        ranked = [
          ...ranked.filter((entry) => entry.derived),
          ...ranked.filter((entry) => !entry.derived),
        ];
      }
      const hasPreferredNonDerived = ranked.some(
        (entry) =>
          !entry.derived &&
          (PREFERRED_SURFACE_RANK[entry.kanji] ?? 0) < 0
      );
      if (
        !hasPreferredNonDerived &&
        ranked.some((entry) => entry.derived) &&
        (/^(?:ない|なく|なかった|なくて|ないで|なかったら|なければ|ます|ました|ません|ませんでした|ましょう|れば|よう|て|た|たら|たり|され(?:ず|る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう))/ .test(tail) ||
          AUX_AFTER_TE_RE.test(tail))
      ) {
        ranked = [
          ...ranked.filter((entry) => entry.derived),
          ...ranked.filter((entry) => !entry.derived),
        ];
      }
      // Konteks pemilihan kanji yang lebih spesifik.
      const preferKanji = (test: (entry: ImeEntry) => boolean) => {
        if (!ranked.some(test)) return;
        ranked = [
          ...ranked.filter(test),
          ...ranked.filter((entry) => !test(entry)),
        ];
      };
      if (
        key === "いこう" &&
        from > 0 &&
        "へにを".includes(reading[from - 1])
      ) {
        preferKanji((entry) => entry.kanji.startsWith("行こう"));
      }
      if (key === "いま" && /^にある/.test(tail)) {
        preferKanji((entry) => entry.kanji === "居間");
      }
      if (
        key === "もり" ||
        key === "盛り"
      ) {
        if (/^みたい/.test(tail)) preferKanji((entry) => entry.kanji === "森");
      }
      if (key === "ふいて" && /てーぶる|つくえ/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("拭"));
      }
      if (
        key.startsWith("とっ") &&
        /^(?:びでお|しゃしん|えいが)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("撮"));
      }
      if (
        /^か(?:って|っている|います|いました|う|った|わない|わなかった|いたい|いたく|える|えた|えたら|えれば|おう|い)/.test(
          key
        ) &&
        (/^(?:いる)?(?:いぬ|ねこ|とり|さかな|うま|うし|ぶた|ひつじ|やぎ|どうぶつ|ぺっと)/.test(
          tail
        ) ||
          /(?:いぬ|ねこ|とり|さかな|うま|うし|ぶた|ひつじ|やぎ|どうぶつ|ぺっと)(?:を|が)$/.test(
            reading.slice(0, from)
          ))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("飼"));
      }
      if (
        key === "いし" &&
        /(?:くすり|しょほう|びょういん|かんじゃ)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji === "医師");
      }
      if (key === "ぞう" && /^にの[るっりらてた]/.test(tail)) {
        preferKanji((entry) => entry.kanji === "象");
      }
      if (key === "ひ" && /^をつけ/.test(tail)) {
        preferKanji((entry) => entry.kanji === "火");
      }
      if (key === "いけ" && /[へに]$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "行け");
      }
      if (key === "こい" && from > 0 && reading[from - 1] === "て") {
        preferKanji((entry) => entry.kanji === "来い");
      }
      if (key === "ごらん" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "ご覧");
      }
      if (key === "さる" && /たち$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "去る");
      }
      if (
        /^あげ(?:て|た|る|ます|ました)$/.test(key) &&
        /てを$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("挙"));
      }
      if (
        /^かえ(?:て|た|る|ます|ました)$/.test(key) &&
        /でんきゅうを$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("替"));
      }
      if (key.startsWith("かけ")) {
        preferKanji((entry) => entry.kanji.startsWith("掛"));
      }
      if (
        key === "にかい" &&
        (tail.startsWith("の") || /は$/.test(reading.slice(0, from)))
      ) {
        preferKanji((entry) => entry.kanji === "二階");
      }
      if (key === "かつ" && tail.startsWith("と")) {
        preferKanji((entry) => entry.kanji === "勝つ");
      }
      if (
        key === "けん" &&
        /この$/.test(reading.slice(0, from)) &&
        (tail.startsWith("を") || tail.includes("けんとう"))
      ) {
        preferKanji((entry) => entry.kanji === "件");
      }
      if (
        key === "もん" &&
        /いち$/.test(reading.slice(0, from)) &&
        tail.startsWith("もせいかい")
      ) {
        preferKanji((entry) => entry.kanji === "問");
      }
      if (key === "きのう" && tail.startsWith("をつかえ")) {
        preferKanji((entry) => entry.kanji === "機能");
      }
      if (key === "かく" && tail.startsWith("かてい")) {
        preferKanji((entry) => entry.kanji === "各");
      }
      if (key === "にく" && /^みたい/.test(tail)) {
        preferKanji((entry) => entry.kanji === "肉");
      }
      if (key === "はなし" && /^(?:すぎ|やすい|にく|たい|たく|ながら)/.test(tail)) {
        preferKanji((entry) => entry.kanji === "話し");
      }
      if (/^あわ/.test(key) && /くつが$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("合"));
      }
      if (key === "くる" && tail.startsWith("っけ")) {
        preferKanji((entry) => entry.kanji === "来る");
      }
      if (key === "み" && tail.startsWith("すぎ")) {
        preferKanji((entry) => entry.kanji === "見");
      }
      if (
        /^はか/.test(key) &&
        /ねつ(?:を|が)$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("測"));
      }
      if (
        /^お(?:く|いて|いた|いたら|いたり|きます|きました|きません|きませんでした|きましょう|きたい|きたく|きたかった|きて|きた|きたら|きたり|かない|なかった|けば|こう|き)$/.test(
          key
        ) &&
        from > 0 &&
        reading[from - 1] === "を"
      ) {
        preferKanji((entry) => entry.kanji.startsWith("置"));
      }
      if (
        /^はや(?:い|く|かった|くて|ければ|さ)$/.test(key) &&
        (/(?:あし|どちら|ほう|くるま|でんしゃ|じてんしゃ|たくしー|ばす|ひこうき|しんかんせん|でんき)[はがもと]$/.test(
          reading.slice(0, from)
        ) ||
          /そろばんで$/.test(reading.slice(0, from)) ||
          /じてんしゃ/.test(reading.slice(0, from)) ||
          /^およ/.test(tail))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("速"));
      }
      if (
        /^あつ(?:い|く|かった|くて|ければ|さ|くない|くなかった|くなくて)$/.test(
          key
        )
      ) {
        const beforeAtui = reading.slice(0, from);
        if (
          /^(?:たべもの|りょうり|のみもの|おちゃ|おゆ|おふろ|すーぷ|みず|こーひー)/.test(
            tail
          ) ||
          /(?:こーひー|おちゃ|おゆ|おふろ|すーぷ|のみもの|みず)[はがも]?$/.test(
            beforeAtui
          )
        ) {
          preferKanji((entry) => entry.kanji.startsWith("熱"));
        } else if (/^ひ/.test(tail)) {
          preferKanji((entry) => entry.kanji.startsWith("暑"));
        } else if (
          /^じしょ/.test(tail) ||
          (/ほん/.test(beforeAtui) && /^[はがをで、。]/.test(tail))
        ) {
          preferKanji((entry) => entry.kanji.startsWith("厚"));
        }
      }
      if (key === "ひ" && /^(?:をけ|をつけ)/.test(tail)) {
        preferKanji((entry) => entry.kanji === "火");
      }
      if (
        key === "かみ" &&
        (/^をつる/.test(tail) ||
          /^をき/.test(tail) ||
          /はさみで$/.test(reading.slice(0, from)))
      ) {
        preferKanji((entry) => entry.kanji === "紙");
      }
      if (key === "かんじ" && /^がし/.test(tail)) {
        preferKanji((entry) => entry.kanji === "感じ");
      }
      if (
        key === "ひき" &&
        /^(?:やすい|にくい|たい)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("引"));
      }
      if (
        /^か(?:く|いて|いた|きます|きました|きません|きませんでした|きましょう|きたい|きたく|きたかった|きて|かない|かなかった|けば|こう)$/.test(
          key
        ) &&
        from > 0 &&
        reading[from - 1] === "を" &&
        !/あせ/.test(reading.slice(0, from))
      ) {
        if (/えを$/.test(reading.slice(0, from))) {
          preferKanji((entry) => entry.kanji.startsWith("描"));
        } else {
          preferKanji((entry) => entry.kanji.startsWith("書"));
        }
      }
      if (
        /^かって/.test(key) &&
        /^き(?:ます|ました|ません|ませんでした|ましょう|て|た|たら)?/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("買"));
      }
      if (
        /^き(?:ます|ました|ません|ませんでした|ましょう|て|た|たら|たり|たい|たく|たかった|れば|よう)$/.test(
          key
        ) &&
        from > 0 &&
        (reading[from - 1] === "て" || reading[from - 1] === "で")
      ) {
        preferKanji((entry) => entry.kanji.startsWith("来"));
      }
      if (/^なれ/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("慣"));
      }
      if (/^おちつ/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("落ち着"));
      }
      if (/^はれ/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("晴"));
      }
      if (
        /^かれ/.test(key) &&
        (/^そう/.test(tail) ||
          /(?:はな|き|くさ|はっぱ)(?:が|は)$/.test(reading.slice(0, from)))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("枯"));
      }
      if (
        /^あっ(?:た|たら|たり|て|ても|たって)?$/.test(key) &&
        /はじめて$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("会"));
      }
      if (
        /^かけ/.test(key) &&
        /(?:かんじ|漢字|じ|もじ|てがみ|れぽーと|なまえ|え)が$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("書"));
      }
      if (
        /^よ(?:んで|んだ|ぶ|び|べ|ぼ|ば|びます|びました|びません|びましょう|ぶと|べば|ぼう|びなさい|びたい|びたく|びたかった|びて|びた)$/.test(
          key
        ) &&
        /(?:ひと|なまえ|ともだち|こども|いぬ|ねこ|せんせい)を$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("呼"));
      }
      if (
        key === "かった" &&
        /(?:しあい|だれ|誰|どちら|どっち|ちーむ|チーム)(?:が|に|は|と)?$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("勝"));
      }
      // 服を着る vs 書き切る/読み切る: setelah batang verba, きる = 切る.
      const previousStemMatch = matches[matches.length - 1];
      const previousStemKey =
        previousStemMatch &&
        previousStemMatch.start + previousStemMatch.length === from
          ? reading.slice(
              previousStemMatch.start,
              previousStemMatch.start + previousStemMatch.length
            )
          : "";
      const previousIsVerbStem =
        !!previousStemMatch &&
        previousStemMatch.start + previousStemMatch.length === from &&
        !/(?:て|で)$/.test(previousStemMatch.candidates[0]?.kanji ?? "") &&
        (previousStemMatch.candidates.some(
          (entry) => entry.derived && KANJI_RE.test(entry.kanji)
        ) ||
          (previousStemKey.length >= 2 &&
            /[いきぎしじちにひびみり]$/.test(previousStemKey) &&
            previousStemMatch.candidates.some(
              (entry) => KANJI_RE.test(entry.kanji)
            )));
      if (
        from > 0 &&
        reading[from - 1] !== "を" &&
        /^き(?:る|った|って|ります|りました|りません|りませんでした|りたい|りたく|りましょう|れる|れた|れて|れない|れなかった|れば|よう)$/.test(
          key
        ) &&
        (key !== "きる" || previousIsVerbStem)
      ) {
        preferKanji(
          (entry) => !!entry.derived && entry.kanji.startsWith("切")
        );
      }
      // 出し合う/励まし合う/教え合う: setelah batang verba, あう = 合う.
      if (
        previousIsVerbStem &&
        /^あ(?:う|って|った|えば|い|おう|える|えた|えて|えない|えなかった|えれば|お)$/.test(
          key
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("合"));
      }
      if (key === "くらす" && /^のみんな/.test(tail)) {
        preferKanji((entry) => isKatakanaOnlyEntry(entry));
      }
      if (
        from > 0 &&
        reading[from - 1] === "を" &&
        /^かえ(?:る|た|て|ます|ました|ません|ませんでした|ましょう|られる|られた|られて|られない|られなかった|れば|よう)$/.test(
          key
        ) &&
        !/でんきゅうを$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("変"));
      }
      if (key === "とり" && !/^の/.test(tail)) {
        preferKanji((entry) => entry.kanji === "取り");
      }
      if (key === "ふえ" && /^(?:つづ|て|た|る|ます|ました|ない|なかった|れば)/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("増"));
      }
      if (key === "はり" && /こおりが$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("張"));
      }
      if (key === "つき" && /(?:しごと|きょうし|かいしゃ)に$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("就"));
      }
      if (key === "きが" && /^(?:もえ|えらば)/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("木"));
      }
      if (key === "ほこり" && /^をうしな/.test(tail)) {
        preferKanji((entry) => entry.kanji === "誇り");
      }
      if (/^はげ(?:ました|ます|まして|まし|み|む|んだ|んで|むべき)$/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("励"));
      }
      if (key === "あう" && /^(?:かどうか|とは)/.test(tail)) {
        preferKanji((entry) => entry.kanji === "合う");
      }
      const clothingBefore =
        /(?:こーと|しゃつ|ふく|うわぎ|きもの|せーたー|ぶらうす|わんぴーす|ずぼん|すかーと|ぱんつ|ぼうし)を(?:[ぁ-ん]+まい)?$/.test(
          reading.slice(0, from)
        );
      if (
        clothingBefore &&
        /^き(?:て|た|ます|ました|ません|ませんでした|ましょう|ますか|ませんか|たい|たく|たかった|れば|よう)$/.test(
          key
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("着"));
      }
      if (/^おくれ/.test(key) && reading[from - 1] !== "を") {
        preferKanji((entry) => entry.kanji.startsWith("遅"));
      }
      if (/^つかれ/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("疲"));
      }
      if (key === "かわ" && /^をむ/.test(tail)) {
        preferKanji((entry) => entry.kanji === "皮");
      }
      if (
        /^みられ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?$/.test(
          key
        ) &&
        /(?:じゅうい|いしゃ|かんごし|はかせ)に$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("診"));
      }
      if (
        key === "とり" &&
        /^(?:こわ|あつか|かえ|もど|のぞ|はら|くず|たお|かたづ|しめ|だ)/.test(
          tail
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("取"));
      }
      if (/^のぼり/.test(key) && /^たければ/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("上"));
      }
      if (
        /^つ(?:く|きます|きました|きません|きませんでした|きたい|きたく|きたかった|いて|いた|いたら|いたり|かない|かなかった|けば|こう)$/.test(
          key
        ) &&
        /(?:えき|くうこう|かいしゃ|がっこう|いえ|へや|みせ|まち)に$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("着"));
      }
      if (
        /^とま(?:って|った|る|ります|りました|りません|りませんでした|らない|らなかった|れば|ろう|らせ(?:て|た|る|ます|ました|ません|ませんでした|ない|なかった|れば|よう))$/.test(
          key
        ) &&
        /(?:ほてる|やどや|りょかん|いえ|ここ)に$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("泊"));
      }
      // ～と言っていました (bukan 行っていました); と + いって.
      if (/^いっ(?:て|た|ています|ていました|ていません)/.test(key)) {
        if (/(?:と|はっきり)$/.test(reading.slice(0, from))) {
          preferKanji((entry) => entry.kanji.startsWith("言"));
        }
      }
      // 寝ていられた = 寝て + 居られた (potential 居る).
      if (/^いられ/.test(key) && reading[from - 1] === "て") {
        preferKanji((entry) => entry.kanji.startsWith("居"));
      }
      if (key === "にかい" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "二階");
      }
      // いっぱいのみましょう = 一杯飲みましょう; それ以外の いっぱい
      // (penuh) tetap kana, bukan 一敗/一杯.
      if (key === "いっぱい") {
        if (/^(?:の[むみま]|をの[むみ]|いただ)/.test(tail)) {
          preferKanji((entry) => entry.kanji === "一杯");
        } else {
          preferKanji((entry) => entry.kanji === entry.kana);
        }
      }
      // 自信を持って: じしん + をもって/がある = 自信, bukan 地震.
      if (
        key === "じしん" &&
        /^を?もって|^が(?:ある|あります|ない|ありません|欲しい|ほしい)/.test(
          tail
        )
      ) {
        preferKanji((entry) => entry.kanji === "自信");
      }
      // 車を止める: setelah kendaraan + を, とめる = 止める.
      if (
        /^とめ(?:る|て|た|ます|ました|ません|ませんでした|ない|なかった|れば|よう|ろ|られ|られた|られて|られない|られなかった)$/.test(
          key
        ) &&
        /(?:くるま|じてんしゃ|ばす|とらっく|たくしー|ばいく)を$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("止"));
      }
      // 席が空いていなかった: せき + あいて = 空いて;
      // 窓が開いていた = まど + あいて = 開いて.
      if (
        /^あ(?:いて|いた|いています|いていました|いていなかった|いていない|います|いました|いません|いませんでした|く|かない|かなかった|けば|こう)$/.test(
          key
        ) &&
        /せきが$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("空"));
      }
      if (
        /^あ(?:いて|いた|いています|いていました|いていなかった|いていない|います|いました|いません|いませんでした|く|かない|かなかった|けば|こう)$/.test(
          key
        ) &&
        /まどが$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("開"));
      }
      // お金がかかりやすい: かかり + やすい/にくい/すぎ = 掛かり.
      if (
        /^かか(?:り|る|って|った|ります|りました|りません|りませんでした|らない|らなかった|れば|ろう)$/.test(
          key
        ) &&
        /^(?:やすい|にくい|すぎ|たい|たく|たかった|そう)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("掛"));
      }
      // 来た道: きた + みち/とおり = 来た, bukan 北.
      if (key === "きた" && /^(?:みち|とおり)/.test(tail)) {
        preferKanji((entry) => entry.kanji === "来た");
      }
      // 待つしかない/ここで待つことはない: まつ = 待つ, bukan 松.
      if (
        key === "まつ" &&
        /^(?:しか(?:ない|なかった)|こと|のを|べき|つもり|ため|まで|あいだ|ところ)/.test(
          tail
        )
      ) {
        preferKanji((entry) => entry.kanji === "待つ");
      }
      // パスポートの期限: きげん setelah dokumen = 期限, bukan 機嫌.
      if (
        key === "きげん" &&
        /(?:ぱすぽーと|かーど|しょるい|びざ|めんきょしょう|しょうめいしょ)の$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji === "期限");
      }
      // のもとくいだ = のも得意だ.
      if (
        key === "とくい" &&
        /^(?:だ|です|でした|じゃない|ではない|そう)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji === "得意");
      }
      // 携帯が鳴った: なった setelah bunyi/telepon = 鳴った.
      if (
        /^なっ(?:た|たら|たり|て|ています|ていました|ている|たんです|たので|たとき|たあと|たあとで)$/.test(
          key
        ) &&
        /(?:けいたい|でんわ|あると|べる|めざまし|ぴあの|おと)(?:が|は)$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("鳴"));
      }
      // 表しがたい: あらわし + がたい/にくい = 表.
      if (
        /^あらわし(?:がたい|にくい|やすい|っぽい|っぱなし)/.test(key) ||
        (/^あらわし/.test(key) && /^(?:がたい|にくい|やすい)/.test(tail))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("表"));
      }
      // っぱなし/っぽい: pilih kanji yang lazim.
      if (key === "あけっぱなし") {
        preferKanji((entry) => entry.kanji.startsWith("開"));
      }
      if (key === "たちっぱなし") {
        preferKanji((entry) => entry.kanji.startsWith("立"));
      }
      if (
        /^おきっぱなし/.test(key) &&
        /(?:ひとばんじゅう|よるじゅう|あさまで)$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("起"));
      }
      if (/^おこりっぽい/.test(key)) {
        preferKanji((entry) => entry.kanji.startsWith("怒"));
      }
      // 付きの (with) berbeda dari 月の (bulan): setelah partikel の di
      // つきの, utamakan 付き.
      if (key === "つき" && /^の/.test(tail)) {
        ranked = [
          ...ranked.filter((entry) => entry.kanji.startsWith("付き")),
          ...ranked.filter((entry) => !entry.kanji.startsWith("付き")),
        ];
      }
      // このクラスで = kelas (bukan 暮らす); setelah この/その/あの/どの.
      if (
        key === "くらす" &&
        from >= 2 &&
        /(?:この|その|あの|どの)$/.test(reading.slice(0, from))
      ) {
        ranked = [
          ...ranked.filter((entry) => isKatakanaOnlyEntry(entry)),
          ...ranked.filter((entry) => !isKatakanaOnlyEntry(entry)),
        ];
      }
      // コートをきます = 着ます (memakai), bukan 来ます; setelah を,
      // 来ます tidak mungkin gramatikal.
      if (
        key === "きます" &&
        from > 0 &&
        reading[from - 1] === "を"
      ) {
        ranked = [
          ...ranked.filter((entry) => entry.kanji.startsWith("着")),
          ...ranked.filter((entry) => !entry.kanji.startsWith("着")),
        ];
      }
      // --- Konteks kanji pilihan dari bank latihan bab 56–91 ---
      if (key === "ようい" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "容易");
      }
      if (
        key === "しゅう" &&
        /^に(?:いちど|いっかい|に|[0-9０-９一二三四五六七八九十])/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji === "週");
      }
      if (key === "きゅう" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "急");
      }
      if (key === "つき" && /^のししゅつ/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("月"));
      }
      if (key === "つき" && /しもが$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("付"));
      }
      if (key === "がく" && /^になる/.test(tail)) {
        preferKanji((entry) => entry.kanji === "額");
      }
      if (key === "こうりつ" && /^よく/.test(tail)) {
        preferKanji((entry) => entry.kanji === "効率");
      }
      if (key === "れい" && /^で/.test(tail)) {
        preferKanji((entry) => entry.kanji === "例");
      }
      if (key === "むこう" && /^の/.test(tail)) {
        preferKanji((entry) => entry.kanji === "向こう");
      }
      if (key === "はなしあい") {
        preferKanji((entry) => entry.kanji === "話し合い");
      }
      if (key === "うけとり") {
        preferKanji((entry) => entry.kanji === "受け取り");
      }
      if (/^たずね/.test(key) && /[をに]$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("訪"));
      }
      if (
        /^つか(?:う|い|います|いました|いません|いませんでした|って|った|わない|わなかった|えば|おう|える|えた|えて|えない|えなかった|いこなす)?$/.test(
          key
        ) &&
        /^つか(?:う|い|って|った|わ|え|お)/.test(key)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("使"));
      }
      if (key === "いし" && /^がちりょう/.test(tail)) {
        preferKanji((entry) => entry.kanji === "医師");
      }
      if (key === "きしゃ" && /^はげんば/.test(tail)) {
        preferKanji((entry) => entry.kanji === "記者");
      }
      if (key === "けいじ" && /ばんぐみの$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "掲示");
      }
      if (
        /^かんせん(?:して|する|した|します|しました|しない|しなかった|すれば|しよう)?$/.test(
          key
        ) &&
        /^(?:して)?(?:から)?はきけ/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("感染"));
      }
      if (key === "じむ" && /^の/.test(tail)) {
        preferKanji((entry) => entry.kanji === "事務");
      }
      if (key === "うつし" && /こせきの$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "写し");
      }
      if (
        key === "きげん" &&
        /(?:しょうひ|たべられる|ぱすぽーと|かーど|しょるい|びざ|めんきょしょう|しょうめいしょ)$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji === "期限");
      }
      if (key === "はら" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "原");
      }
      if (key === "きが" && /^はげしくもえ/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("木"));
      }
      if (key === "き" && /^(?:がはげしくもえ|がえらば)/.test(tail)) {
        preferKanji((entry) => entry.kanji.startsWith("木"));
      }
      if (
        (key === "あい" || key === "あう") &&
        /(?:はだ|きかく)に$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("合"));
      }
      if (key === "あえば" && /じょうけんが$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("合"));
      }
      if (
        key === "わく" &&
        /の$/.test(reading.slice(0, from)) &&
        /^も/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji === "枠");
      }
      if (
        /^つ(?:く|いた|いて|き|きます|きました|きません|きませんでした)$/.test(
          key
        ) &&
        /が$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("付"));
      }
      if (key === "たてた" && /おとを$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "立てた");
      }
      if (key === "きかく" && /^に/.test(tail)) {
        preferKanji((entry) => entry.kanji === "規格");
      }
      if (
        /^あげ(?:る|て|た|ます|ました|ない|なかった|よう)$/.test(key) &&
        (/(?:りょうり|さかな|にく|やさい|あげもの)を$/.test(
          reading.slice(0, from)
        ) ||
          (from === 0 && /^りょうり/.test(tail)))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("揚"));
      }
      if (
        /^とれ(?:た|て|る|ます|ました|ない|なかった)$/.test(key) &&
        /^こめ/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("採"));
      }
      if (key === "ぬった" && /あなを$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "縫った");
      }
      if (/^さめ/.test(key) && /めが$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji.startsWith("覚"));
      }
      if (
        /^たっ(?:た|て|ています|ていました)$/.test(key) &&
        /(?:ねん|がっき|つき|ひ|じかん|さいげつ)が$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("経"));
      }
      if (key === "しょくりょう") {
        const foodContext = reading.slice(0, from);
        if (foodContext.endsWith("いえの") || /^が/.test(tail)) {
          preferKanji((entry) => entry.kanji === "食料");
        } else {
          preferKanji((entry) => entry.kanji === "食糧");
        }
      }
      if (
        /^つめ(?:て|た|る|ます|ました|ない|なかった)$/.test(key) &&
        /はこに$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("詰"));
      }
      if (
        /^かって/.test(key) &&
        /を$/.test(reading.slice(0, from)) &&
        !/^に/.test(tail) &&
        !/(?:いぬ|ねこ|とり|さかな|うま|うし|ぶた|ひつじ|やぎ|こいぬ|どうぶつ|ぺっと)(?:を|が)$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("買"));
      }
      if (
        /^はな(?:して|した|す|します|しました|さない|さなかった|せば|そう|せる|せた|せて|し|する|しています|していました|していた|している)$/.test(
          key
        )
      ) {
        const beforeHana = reading.slice(0, from);
        if (/てを$/.test(beforeHana)) {
          preferKanji((entry) => entry.kanji.startsWith("放"));
        } else if (
          /(?:[ぁ-ん]ご|げんご|ことば|おもいで|はなし|こと|きもち|ゆめ|りゆう)を$/.test(
            beforeHana
          )
        ) {
          preferKanji((entry) => entry.kanji.startsWith("話"));
        } else if (/を$/.test(beforeHana)) {
          preferKanji((entry) => entry.kanji.startsWith("離"));
        }
      }
      if (
        /^よ(?:んで|んだ|ぶ|び|べ|ぼ|ば|びます|びました|びません|びましょう)$/.test(
          key
        ) &&
        /(?:いくら|だれ|誰)$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("呼"));
      }
      if (
        key === "きこう" &&
        /を$/.test(reading.slice(0, from)) &&
        /^と(?:しない|した|して|しよう)/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji === "聞こう");
      }
      if (key === "ひ" && /^でも/.test(tail)) {
        preferKanji((entry) => entry.kanji === "日");
      }
      if (key === "うりあげ" && /^でーた/.test(tail)) {
        preferKanji((entry) => entry.kanji === "売上");
      }
      if (key === "きって" && /く$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "切って");
      }
      if (key === "かつ" && /^べき/.test(tail)) {
        preferKanji((entry) => entry.kanji === "勝つ");
      }
      if (/^いっ(?:て|た)$/.test(key)) {
        if (
          /^はいけ/.test(tail) ||
          /よう$/.test(reading.slice(0, from)) ||
          /の$/.test(reading.slice(0, from))
        ) {
          preferKanji((entry) => entry.kanji.startsWith("言"));
        }
      }
      if (key === "なか" && /^が(?:いい|よく|よ|わる|悪)/.test(tail)) {
        preferKanji((entry) => entry.kanji === "仲");
      }
      if (key === "はった" && /ぬのを$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "張った");
      }
      if (key === "かみ" && /^をやぶ/.test(tail)) {
        preferKanji((entry) => entry.kanji === "紙");
      }
      if (key === "わけ" && /ふたつに$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "分け");
      }
      if (
        /^あやま(?:って|った|る|ります|りました|らない|らなかった)$/.test(
          key
        ) &&
        /(?:ちゃわん|わった|わる|わって|おとした|こわ)/.test(
          reading.slice(from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("誤"));
      }
      if (
        key === "いい" &&
        /わるくちを$/.test(reading.slice(0, from)) &&
        /^あ/.test(tail)
      ) {
        preferKanji((entry) => entry.kanji.startsWith("言"));
      }
      if (key === "しんせい" && /^をだ/.test(tail)) {
        preferKanji((entry) => entry.kanji === "申請");
      }
      if (
        /^すす(?:める|めて|めた|めます|めました|めない|めなかった|めよう|めれば)$/.test(
          key
        ) &&
        (/みんなが$/.test(reading.slice(0, from)) ||
          /^(?:りょうり|ほん|てーぷ|えいが)/.test(tail))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("勧"));
      }
      if (key === "こうてい" && /^どおり/.test(tail)) {
        preferKanji((entry) => entry.kanji === "工程");
      }
      if (
        /^はなせ(?:る|ます|ました|ません|ませんでした|れば|ない|なかった|よう|た|て)?$/.test(
          key
        ) &&
        /(?:げんご|ことば|にほんご|えいご|ちゅうごくご|かんこくご)を$/.test(
          reading.slice(0, from)
        )
      ) {
        preferKanji((entry) => entry.kanji.startsWith("話"));
      }
      if (
        key === "きた" &&
        /(?:から|に|へ|まで)$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji === "来た");
      }
      if (
        key === "きき" &&
        (/^(?:を(?:じゅうでん|とりつけ))/.test(tail) ||
          /(?:すべての|あたらしい|ふるい|でんし)$/.test(
            reading.slice(0, from)
          ))
      ) {
        preferKanji((entry) => entry.kanji === "機器");
      }
      if (key === "そうさ" && /はんざいの$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "捜査");
      }
      if (key === "せいさく" && /せいとうの$/.test(reading.slice(0, from))) {
        preferKanji((entry) => entry.kanji === "政策");
      }
      if (
        /^はか(?:った|って|る|ります|りました|りません|りませんでした|らない|らなかった|れば|ろう)$/.test(
          key
        ) &&
        /ごとに$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("測"));
      }
      if (
        /^たて(?:ている|ていました|て|た|る|ます|ました|ません|ませんでした|ない|なかった|れば|よう)$/.test(
          key
        ) &&
        /せいけいを$/.test(reading.slice(0, from))
      ) {
        preferKanji((entry) => entry.kanji.startsWith("立"));
      }
      if (key === "ちゃわん") {
        preferKanji((entry) => entry.kanji === "茶碗");
      }
      if (
        key === "でも" &&
        /^を/.test(tail) &&
        from > 0 &&
        reading[from - 1] === "の"
      ) {
        preferKanji((entry) => entry.kanji === "デモ");
      }
      const previous = from > 0 ? reading[from - 1] : "";
      const auxiliaryAfterTe =
        (previous === "て" || previous === "で") &&
        AUX_AFTER_TE_RE.test(key) &&
        !/はじめて$/.test(reading.slice(0, from)) &&
        !(
          previous === "で" &&
          /^あっ/.test(key) &&
          /(?:どこ|ここ|そこ|あそこ|なに|だれ|いつ)かで$/.test(
            reading.slice(0, from)
          )
        ) &&
        !PARTICLE_CHARS.includes(key[key.length - 1]) &&
        // おくっ (送って) / おくる (送る) bukan bantu ～ておく.
        !/^おく(?:っ|る|り|ら|れ|ろ)/.test(key) &&
        !/^おき(?:る|り|ら|れ|ろ|っぱなし)/.test(key) &&
        // 生で見た/医療機関で見て: 名詞 + で + 見て, bukan bantu ～でみる.
        !(
          previous === "で" &&
          /^み/.test(key) &&
          !(
            matches.length > 0 &&
            matches[matches.length - 1].start +
              matches[matches.length - 1].length ===
              from &&
            matches[matches.length - 1].candidates.some(
              (entry) =>
                !!entry.derived && /[てで]$/.test(entry.kanji)
            )
          )
        ) &&
        // あらためて見ると: 改めて (adverb) + 見る, bukan ～てみる.
        !/あらためて$/.test(reading.slice(0, from));
      // Akhiran jamak たち setelah kata (mis. 子どもたち, 学生たち) tetap
      // kana, bukan 立ち/経ち. Berlaku juga saat kata sebelumnya sudah
      // ter-commit (mis. 子ども + たち).
      const suffixTachi =
        key === "たち" &&
        (from > 0 || precedingKana) &&
        !/[にへをで]$/.test(reading.slice(0, from));
      // さん setelah nama/kata (村長さん, 田中さん) tetap kana, bukan 三.
      const suffixSan =
        key === "さん" && (from > 0 || precedingKana);
      // ～てはいけません/～てはいけない: いけません tetap kana, bukan 活けません.
      const ikeAfterTeWa =
        /(?:ては|では)$/.test(reading.slice(0, from)) &&
        /^いけ(?:ません|ない|なかった|ませんでした)(?:でした|です)?$/.test(
          key
        );
      // いい (adjektiva "bagus") tetap kana; 言い hanya batang kata.
      // する/できる sebagai kata bantu tetap kana (刷る/出切る keliru).
      // なりました setelah が (電話が鳴りました) memakai kanji 鳴り.
      const naritaSound =
        from > 0 &&
        /(?:けいたい|でんわ|あると|べる|めざまし|ぴあの|おと)(?:が|は)$/.test(
          reading.slice(0, from)
        ) &&
        /^なっ(?:た|たら|たり|て|ています|ていました|ている|たんです|たので|たとき|たあと|たあとで)$/.test(
          key
        );
      const nariAfterGa =
        from > 0 &&
        reading[from - 1] === "が" &&
        /^な(?:る|り(?:ます|ました|ません|ませんでした|ましょう|たい|たく|たかった|たかったです|そう(?:です|だ|な|に|だった)?)?|らない|なかった|なかったら|なければ|なくて|れる|れた|れて|れます|れました|れない|れなかった|れば|ろう)(?:です|でした)?$/.test(
          key
        );
      // ついでに使う つける/つけて (電気をつける, 気をつけて) lazim kana
      // di materi latihan; 点ける/付ける tetap jadi kandidat.
      const tsukeruKana =
        /^(?:つけ(?:る|て|ます|ました|ません|ませんでした|ましょう|よう(?:がない|が|に)?|た|ない|なかった|れば|っぱなし(?:で|だ|に|だった)?)|つい(?:て|た|ている|ています|ていました|ていた|ていません|たまま))$/.test(
          key
        ) &&
        /(?:でんき|えあこん|き|ひ|てれび)(?:を|は|が)$/.test(
          reading.slice(0, from)
        );
      // 汗をかく juga lazim kana (書いている bukan yang dimaksud).
      const aseKaku =
        key === "かいて" &&
        /あせ(?:を|が)/.test(reading.slice(0, from));
      // にくい/にくく setelah batang verba (疲れにくい) adalah akhiran,
      // tetap kana; 憎い/憎く hanya kalau berdiri sendiri.
      const nikuKana =
        from > 0 &&
        /^にく(?:い|く|くて|かった|ければ|さ)$/.test(key);
      // すぎ setelah batang verba (飲みすぎ) juga akhiran kana, bukan 杉/過ぎ.
      const sugiKana =
        from > 0 &&
        !PARTICLE_CHARS.includes(reading[from - 1]) &&
        /^すぎ(?:る|た|て|ない|ないで|なかった|ません|ませんでした|ました|ましょう|れば|よう)?$/.test(
          key
        );
      // やすい setelah batang verba (分かりやすい, 滑りやすい) adalah
      // akhiran, bukan 安い.
      const yasuiKana =
        from > 0 &&
        !PARTICLE_CHARS.includes(reading[from - 1]) &&
        !/(?:より|ほど|くらい|ぐらい|から|まで|そんな|こんな|どんな|あんな)$/.test(
          reading.slice(0, from)
        ) &&
        /^やす(?:い|く|くて|かった|ければ|さ)$/.test(key);

      // ～てあります setelah benda yang disimpan (手紙がしまってあります)
      // memakai しまう kana, bukan 閉まって.
      const shimattaKana =
        (key === "しまって" && /^あり/.test(tail)) ||
        (/^しま(?:った|って|います|いました|わない|わなかった|います|いました)$/.test(
          key
        ) &&
          from > 0 &&
          reading[from - 1] === "に" &&
          !/^あり/.test(tail));
      // ～ていられた (寝ていられた) adalah bentuk bantu potensial 居る;
      // tetap kana seperti います.
      const irareAuxiliary =
        from > 0 &&
        (reading[from - 1] === "て" ||
          reading.slice(0, from).endsWith("ずには")) &&
        /^いられ(?:る|ます|ました|ません|ませんでした|て|た|ない|なかった|れば|よう|ず)?$/.test(
          key
        );
      const auxConditionalKana =
        from > 0 &&
        /^(?:なければ|たければ|すれば)(?:です|でした)?$/.test(key);
      const passiveAuxKana =
        from > 0 &&
        /^(?:され|せられ|させ|させられ)(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう|ず)?$/.test(
          key
        );
      const oruAuxiliary =
        from > 0 &&
        (reading[from - 1] === "て" || reading[from - 1] === "で") &&
        /^おり(?:ます|ました|ません|ませんでした|ましょう|たい|たく|たかった)?$/.test(
          key
        );
      const yaruKana =
        from > 0 &&
        /^や(?:って|った|ります|りました|りません|りませんでした|る|らない|ら|り|れ|ろう|れる|れた|れて|れます|れました|れない|れなかった|れば)$/.test(
          key
        );
      const ageruRaiseContext =
        from > 0 &&
        /(?:て|ねだん|かかく|きゅうよ|こえ|かお|あし)を$/.test(
          reading.slice(0, from)
        );
      const ageruKana =
        from > 0 &&
        !ageruRaiseContext &&
        /[をに]$/.test(reading.slice(0, from)) &&
        /^あげ(?:る|て|た|ます|ました|ません|ませんでした|ましょう|ない|なかった|れば|よう|たら|られる|られた|られて|られない|られなかった|させる|させた|させて|させない)$/.test(
          key
        );
      const itadakuKana =
        /^いただ(?:く|き|きます|きました|きません|きませんでした|きましょう|きたい|きたく|きたかった|きて|いた|いたら|いたり|いて|かない|かなかった|けば|こう|ける|けた|けて|けます|けました|けない|けなかった|ければ)$/.test(
          key
        );
      const yuubeKana = false;
      const kakeruCalendar =
        from > 0 && /かれんだーが$/.test(reading.slice(0, from));
      const kakeruKana =
        !kakeruCalendar &&
        !/^かけられ/.test(key) &&
        from > 0 &&
        /[をに]/.test(reading[from - 1]) &&
        /^(?:かけ(?:る|て|た|ます|ました|ません|ませんでした|ましょう|ない|ないで|なかった|れば|よう|られ|られた|られて|られない|られなかった|させる|させた|させて)|かか(?:る|って|った|ります|りました|りません|りませんでした|らない|らなかった|れば|ろう|りたい|りたく))$/.test(
          key
        );
      const mizuTsukatte =
        from > 0 &&
        reading.slice(0, from).endsWith("みずに") &&
        /^つか(?:って|った|っています|っていました|っていません|う|います|いました|いません|わない|わなかった|います|いました)$/.test(
          key
        );
      // 直しかけていた/書きかけ/食べかけ: 〜かけ setelah batang verba
      // tetap kana, bukan 書け/掛け.
      const kakeStemKana =
        from > 0 &&
        !/(?:どう|こう|そう|ああ)$/.test(reading.slice(0, from)) &&
        /[いきぎしじちにひびみりえけげせぜてでねへべめれ]/.test(
          reading[from - 1]
        ) &&
        /^(?:かけ(?:る|て|た|ます|ました|ません|ませんでした|ましょう|ない|ないで|なかった|れば|よう|られ|られた|られて|られない|られなかった|させ|させた|させて)?)$/.test(
          key
        );
      // 説明しかけたが: し + かけた (〜かける), bukan 仕掛けた.
      const shikakeStemKana =
        /^しかけ/.test(key) &&
        from > 0 &&
        !/[をにでへが]$/.test(reading.slice(0, from));
      const mukuKana =
        from > 0 &&
        reading.slice(0, from).endsWith("かわを") &&
        /^む(?:く|いて|いた|きます|きました|き|かない|なかった|けば|こう)$/.test(
          key
        );
      const tsureteAfterNi =
        from > 0 &&
        /[るうくつ]に$/.test(reading.slice(0, from)) &&
        /^つれて(?:いく|くる|きた|いった|きます|きました|きます|いきます)?$/.test(
          key
        );
      // おかしくない/おかしくて: infleksi i-adjektiva おかしい tetap kana,
      // bukan お菓子 + くない.
      const okashiKana =
        key === "おかし" &&
        /^(?:く|かった|くて|ければ|くない|くなかった|くないです)/.test(tail);
      // 時間がたつ: setelah 時間/年月, たつ tetap kana (bukan 立つ).
      const tatsuKana =
        /^た(?:つ|って|った|ちます|ちました|ちません|ちませんでした|ちましょう|ちたい|ちたく|ちたかった|たない|たなかった|たなければ|たなくて|てば|とう)$/.test(
          key
        ) &&
        /(?:じかん|さいげつ|つきひ|にちじ)(?:が|は|も)$/.test(
          reading.slice(0, from)
        );
      // かえって忘れた: かえって (sebaliknya) tetap kana sebelum わすれ.
      const kaetteKana = key === "かえって" && /^わすれ/.test(tail);
      // 朝から: partikel から setelah kata tetap kana (bukan 空/殻).
      const karaParticleKana = key === "から" && from > 0;
      // いろいろなことに: こと + に setelah kata sifat na tetap kana,
      // bukan 殊に.
      const kotoAfterNa =
        key === "ことに" && from > 0 && reading[from - 1] === "な";
      // だけでなく/ばかりでなく: なく tetap kana, bukan 鳴く.
      const nakuAfterDakeDe =
        key === "なく" &&
        from > 0 &&
        /(?:だけ|ばかり|のみ|ほど|くらい|ぐらい)で$/.test(
          reading.slice(0, from)
        );
      // そば (sekitar) tetap kana setelah すぐ/の, bukan 蕎麦.
      const sobaKana =
        key === "そば" &&
        from > 0 &&
        /(?:すぐ|の)$/.test(reading.slice(0, from));
      // ではなく: なく tetap kana; 見えなくなった juga kana.
      const nakuKana =
        (key === "なく" &&
          from > 0 &&
          /(?:では)$/.test(reading.slice(0, from))) ||
        /^なくな(?:る|った|って|ります|りました|らない|らなかった|れば|ろう|りそう|るそう)?$/.test(
          key
        );
      // あえて提案: あえて tetap kana.
      const aeteKana = key === "あえて" && /^ていあん/.test(tail);
      // 言葉のうち: partikel の + うち tetap kana, bukan 打ち.
      const uchiKana =
        key === "うち" && from > 0 && reading[from - 1] === "の";
      // 前のデモを見守る: デモ (unjuk rasa), bukan でも kana.
      const demoKatakana =
        key === "でも" &&
        /^を/.test(tail) &&
        from > 0 &&
        reading[from - 1] === "の";
      // のをやめ: やめ tetap kana.
      const yameKana =
        from > 0 &&
        /のを$/.test(reading.slice(0, from)) &&
        /^やめ(?:る|た|て|ます|ました|ません|ませんでした|ない|なかった|れば|よう)?$/.test(
          key
        );
      // ほかに/ほかにも: setelah kata tetap kana, bukan 他.
      const hokaKana =
        from > 0 && /^ほか(?:に|の|にも|は|が)?$/.test(key);
      // ため (sebab/tujuan) setelah kata tetap kana, bukan 為.
      const tameKana = key === "ため" && from > 0;
      // 見当をつけた: つけた tetap kana.
      const tsuketaKana =
        from > 0 &&
        /(?:けんとう|かんがえ)を$/.test(reading.slice(0, from)) &&
        /^つけ(?:た|て|る|ます|ました|ない|なかった|れば|よう)$/.test(
          key
        );
      // 食事をとって: とって tetap kana.
      const toKana =
        from > 0 &&
        /(?:しょくじ|えいよう)を$/.test(reading.slice(0, from)) &&
        /^と(?:って|った|る|ります|りました|らない|らなかった|れば|ろう)$/.test(
          key
        );
      // 手数料がかかる: かかる tetap kana setelah biaya administrasi.
      const teSuuryouKana =
        from > 0 &&
        /(?:てすうりょう|りょうきん)が$/.test(reading.slice(0, from)) &&
        /^かか(?:る|って|った|ります|りました|りません|りませんでした|らない|らなかった|れば|ろう)$/.test(
          key
        );
      // だいたいの見当: だいたい tetap kana (jawaban bank).
      const daItaiKana = key === "だいたい" && /^の/.test(tail);
      const mottomoKana = key === "もっとも" && /^[、。]/.test(tail);
      // Vた + あと(で/でも): あと tetap kana (jawaban bank).
      const atoKana =
        from > 0 &&
        reading[from - 1] === "た" &&
        /^あと(?:で|でも|に|は|が|を)?$/.test(key);
      // てたまらない: たまらない tetap kana (bukan 溜まらない).
      const tamaranaiKana =
        key === "たまらない" && from > 0 && reading[from - 1] === "て";
      // 悪口をいい合って: いい = 言い, bukan kana.
      const iiAfterWo =
        key === "いい" &&
        /わるくちを$/.test(reading.slice(0, from)) &&
        /^あ/.test(tail);
      const kanaPreferredWord =
        daItaiKana ||
        mottomoKana ||
        tamaranaiKana ||
        atoKana ||
        sobaKana ||
        nakuKana ||
        aeteKana ||
        uchiKana ||
        yameKana ||
        hokaKana ||
        tameKana ||
        tsuketaKana ||
        toKana ||
        teSuuryouKana ||
        okashiKana ||
        tatsuKana ||
        kaetteKana ||
        kotoAfterNa ||
        nakuAfterDakeDe ||
        karaParticleKana ||
        tsureteAfterNi ||
        auxConditionalKana ||
        passiveAuxKana ||
        oruAuxiliary ||
        yaruKana ||
        ageruKana ||
        itadakuKana ||
        yuubeKana ||
        kakeruKana ||
        kakeStemKana ||
        shikakeStemKana ||
        mizuTsukatte ||
        mukuKana ||
        key === "どう" ||
        ikeAfterTeWa ||
        tsukeruKana ||
        aseKaku ||
        nikuKana ||
        sugiKana ||
        yasuiKana ||
        shimattaKana ||
        irareAuxiliary ||
        (!(key === "なら" && /^(?:へ|に|から|まで|で)/.test(tail)) &&
          !nariAfterGa &&
          !naritaSound &&
          ((key === "いい" && !iiAfterWo) ||
            key === "ある" ||
            key === "する" ||
            key === "できる" ||
            /^な(?:る|り(?:ます|ました|ません|ませんでした|ましょう|たい|たく|たかった|そう(?:です|だ|な|に|だった)?)?|って|った|ら(?!へ|に|から|まで|で)|れば|ろう|らない|らなかった|なくて)(?:です|でした)?$/.test(
              key
            )));
      // 旅行したいです = し + たい (ingin), bukan 死体; 勉強したく = し + たく,
      // bukan 支度. Setelah partikel (旅行のしたく) baru kata benda.
      const shitaiShitaku =
        key === "したい" ||
        (key === "したく" &&
          from > 0 &&
          !PARTICLE_CHARS.includes(reading[from - 1]));
      // 質問があったら = あった (ada), bukan 会った; setelah が,
      // ある lebih mungkin daripada 会う.
      const attaAfterGa =
        from > 0 &&
        (reading[from - 1] === "が" ||
          /(?:なに|だれ|どこ|どれ|なん|いつ)か$/.test(
            reading.slice(0, from)
          )) &&
        /^あっ(?:た|たら|たり|て|ても|たって)?$/.test(key);
      // くれました setelah を/に (おこづかいをくれました) adalah verba
      // bantu, bukan 暮れました (hari menjadi gelap).
      const kurePrevious = from > 0 ? reading[from - 1] : "";
      const kureAuxiliary =
        /^くれ(?:る|ます|ました|ません|ませんでした|て|た|ない|なかった|れば|よう)$/.test(
          key
        ) &&
        (from === 0 || "をにてではも".includes(kurePrevious));
      // くらい/ぐらい: setelah jumlah/waktu berarti "kira-kira" (tetap
      // kana); dalam konteks sifat berarti 暗い (mis. くらいです,
      // しかもくらい).
      const isKurai = key === "くらい" || key === "ぐらい";
      const previousMatch = matches[matches.length - 1];
      const previousSurface = previousMatch?.candidates[0]?.kanji ?? "";
      const previousQuantity =
        /[0-9０-９一二三四五六七八九十百千万]|時間|時|分|円|人|回|歳|年|月|日|週間|か月|ヶ月|個|本|枚|匹|台|階|冊|杯|キロ|メートル/.test(
          previousSurface
        );
      const kuraiKeepKana =
        isKurai &&
        (previousQuantity ||
          /^(?:なら|ならば|の|ほう|より|まで|くらい|ぐらい)/.test(tail));
      // Pencocokan terpanjang yang menyisakan ekor tidak wajar (mis.
      // いえです -> 家出 + す) harus mundur ke kata yang lebih pendek
      // (いえ + です -> 家です). Ini juga berlaku untuk entri kana-only:
      // もしも (kana-only) tidak boleh menelan も milik 問題.
      // Akhiran て setelah batang sifat (明るく + て) wajar walau belum ada
      // kata utuh 明るくて di kamus.
      if (!isAcceptableTail(tail) && !(tail === "て" && /く$/.test(key))) {
        continue;
      }
      // Kana angka yang menempel langsung di kata lain (よにんです) tetap
      // kana supaya 四人です tidak muncul di tengah kata yang belum selesai;
      // ekornya juga harus partikel/bantuan agar にはいもうと tidak jadi 二杯.
      if (kanaNumeric && !isAcceptableKanaNumericTail(tail)) {
        continue;
      }
      return {
        start: from,
        length,
        candidates: ranked,
        keepKana:
          (FUNCTION_READINGS.has(key) && !isKurai && !demoKatakana) ||
          kuraiKeepKana ||
          auxiliaryAfterTe ||
          attaAfterGa ||
          shitaiShitaku ||
          kureAuxiliary ||
          suffixTachi ||
          suffixSan ||
          kanaPreferredWord,
        suppressCandidates:
          auxiliaryAfterTe ||
          attaAfterGa ||
          shitaiShitaku ||
          kureAuxiliary ||
          suffixTachi ||
          suffixSan ||
          kanaPreferredWord,
      };
    }
    return null;
  };
  let position = 0;
  let atBoundary = true;
  let afterMatch = false;
  while (position < reading.length) {
    const protectedLength = matchProtectedKana(reading, position, afterMatch, index);
    if (protectedLength > 0) {
      const surface = reading.slice(position, position + protectedLength);
      matches.push({
        start: position,
        length: protectedLength,
        candidates: [{ kanji: surface, kana: surface, meaning: "" }],
        keepKana: true,
        suppressCandidates: true,
      });
      position += protectedLength;
      atBoundary = true;
      afterMatch = true;
      continue;
    }
    let matched = false;
    const found =
      !(position === 0 && okuriganaStart) &&
      canStartMatch(reading, position, atBoundary)
        ? longestMatchAt(position, position === 0 && precedingKana)
        : null;

    const skipParticle = (() => {
      if (
        !PARTICLE_CHARS.includes(reading[position]) &&
        !(reading[position] === "な" && afterMatch)
      ) {
        return false;
      }
      // 壊れて泣きそう: な + 泣き + そう bukan partikel な; tetapi
      // ような気がする adalah partikel な + 気が.
      if (afterMatch && reading[position] === "な" && found) {
        const partKey = reading.slice(found.start, found.start + found.length);
        const partTail = reading.slice(found.start + found.length);
        if (
          found.candidates.some((entry) => entry.derived) &&
          /^なき/.test(partKey)
        ) {
          if (/^そう/.test(partTail)) return false;
          if (/^(?:が|を|に|は|も|で)/.test(partTail)) return true;
        }
      }
      // ほんもののにくみたいだ: にく adalah kata (肉), bukan partikel に.
      if (reading.startsWith("にくみたい", position)) return false;
      const protectedNext = matchProtectedKana(
        reading,
        position + 1,
        afterMatch,
        index
      );
      const rawNext = longestMatchAt(position + 1);
      const next =
        !rawNext && protectedNext > 0
          ? {
              start: position + 1,
              length: protectedNext,
              candidates: [
                {
                  kanji: reading.slice(position + 1, position + 1 + protectedNext),
                  kana: reading.slice(position + 1, position + 1 + protectedNext),
                  meaning: "",
                },
              ],
              keepKana: true,
              suppressCandidates: true,
            }
          : rawNext;
      if (!next) return false;
      if (!isAcceptableTail(reading.slice(next.start + next.length))) {
        return false;
      }
      // Setelah kata sebelumnya, partikel selalu dipisahkan, kecuali や/か
      // yang lebih sering mengawali kata utuh (やきゅう -> 野球, かいもの ->
      // 買い物). Untuk yang lain tetap pilih partikel + kata yang lebih
      // panjang bila ada (にしりょう -> に資料, tapi ははは -> 母は utuh).
      // Satuan hitung ber-kanji angka (mis. にひき -> 二匹) lebih kuat
      // daripada partikel + bentuk turunan verba yang kebetulan lebih
      // panjang (ひきいます -> 率います).
      // 月の支出は莫大な額になる: が + くになる bukan partikel が.
      if (
        reading[position] === "が" &&
        reading.startsWith("がくになる", position) &&
        !!found &&
        found.candidates.some((entry) => entry.kanji === "額")
      ) {
        return false;
      }
      // はやく/はしる adalah kata utuh (早く/走る), bukan partikel は.
      if (
        reading[position] === "は" &&
        !!found &&
        /^は(?:やく|しる)/.test(
          reading.slice(position, found.start + found.length)
        ) &&
        found.candidates.some((entry) =>
          /^(?:早く|速く|走る|走り)/.test(entry.kanji)
        )
      ) {
        return false;
      }
      // 太い柱が: は + しらが (白髪) bukan partikel は + 白髪.
      if (
        afterMatch &&
        reading[position] === "は" &&
        reading.startsWith("はしら", position) &&
        !!found &&
        found.candidates.some((entry) => entry.kanji.startsWith("柱"))
      ) {
        return false;
      }
      // 父親は知事: は + 知事, bukan 八時; 広い畑/話 (kanji 1 huruf)
      // adalah kata utuh, bukan partikel は + 竹/無し.
      if (
        afterMatch &&
        reading[position] === "は" &&
        !!found &&
        found.length === next.length + 1 &&
        !(
          found.candidates.some((entry) => entry.kanji.startsWith("八時")) &&
          (/(?:ごぜん|ごご|まいばん|まいあさ|まいにち|あさ|よる|ばん|いま|なんじ)$/.test(
            reading.slice(0, position)
          ) ||
            /^(?:から|に|まで)/.test(
              reading.slice(found.start + found.length)
            ))
        ) &&
        !found.candidates.some(
          (entry) =>
            !entry.derived &&
            KANJI_RE.test(entry.kanji) &&
            entry.kanji.length === 1
        ) &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length) &&
        !next.candidates.some((entry) =>
          /[\u4e00-\u9fff][\u3041-\u3096]/.test(entry.kanji)
        ) &&
        next.candidates.every((entry) => !entry.baseVerb) &&
        next.candidates.some(
          (entry) =>
            !entry.derived &&
            !entry.baseVerb &&
            KANJI_RE.test(entry.kanji) &&
            entry.kanji.length >= 2
        )
      ) {
        return true;
      }
      // 祖母の村: の + むら (村), bukan 飲むら.
      if (
        reading[position] === "の" &&
        reading.startsWith("のむら", position) &&
        !!found &&
        found.candidates.some((entry) => entry.kanji.startsWith("飲む"))
      ) {
        return true;
      }
      // 二リットル飲む: の is awal 飲む, bukan partikel の;
      // 道路の向こう: の + むこう, bukan 飲む + 請う.
      if (
        reading[position] === "の" &&
        reading.startsWith("のむ", position) &&
        !reading.startsWith("のむこう", position) &&
        !reading.startsWith("のむかい", position) &&
        !!found &&
        found.candidates.some((entry) => entry.kanji.startsWith("飲む"))
      ) {
        return false;
      }
      // 小さな文字で物語: も + じ = 文字, bukan partikel も + 字.
      if (
        reading[position] === "も" &&
        !!found &&
        found.candidates.some((entry) => entry.kanji === "文字")
      ) {
        return false;
      }
      const foundIsCounter =
        found &&
        found.length >= 3 &&
        !found.keepKana &&
        !found.suppressCandidates &&
        found.candidates.some(
          (entry) =>
            !entry.derived &&
            /^[一二三四五六七八九十百千万零〇]+/.test(entry.kanji)
        );
      // Hitungan (にまい -> 二枚) menang atas partikel + verba turunan
      // (に + ひきいます), tetapi kalah kalau setelah partikel ada kata
      // utuh yang lebih panjang (に + まいにち -> 毎日).
      if (
        foundIsCounter &&
        !(
          next.length > found.length &&
          next.candidates.some((entry) => !entry.derived)
        )
      ) {
        return false;
      }
      // 地下鉄で来ます: (kata transportasi) + で + 来ます, bukan できます.
      const transportBeforeDe =
        position > 0 &&
        reading[position - 1] !== "で" &&
        /(?:ちかてつ|でんしゃ|ばす|たくしー|くるま|じてんしゃ|ひこうき|しんかんせん|ふね|ばいく|おーとばい|とらっく)$/.test(
          reading.slice(0, position)
        );
      const deVerbAfterNoun =
        afterMatch &&
        transportBeforeDe &&
        reading[position] === "で" &&
        !!found &&
        found.length === next.length + 1 &&
        /^でき(?:ます|ました|ません|ませんでした|ましょう|て|た|れば|よう|る|る)?$/.test(
          reading.slice(position, position + found.length)
        ) &&
        next.candidates.some((entry) => entry.kanji.startsWith("来"));
      if (deVerbAfterNoun) return true;
      // 姉と見ます: と + 見ます, bukan 富みます.
      const toMiVerb =
        afterMatch &&
        reading[position] === "と" &&
        !!found &&
        found.length === next.length + 1 &&
        /^とみ/.test(reading.slice(found.start, found.start + found.length)) &&
        next.candidates.some((entry) => entry.kanji.startsWith("見"));
      if (toMiVerb) return true;
      // 私は彼の: は + 彼, bukan 計れ (bentuk turunan 計る).
      const haPronoun =
        afterMatch &&
        reading[position] === "は" &&
        !!found &&
        found.length === next.length + 1 &&
        next.candidates.some((entry) =>
          ["彼", "彼女", "彼ら", "彼氏", "彼女ら"].includes(entry.kanji)
        );
      if (haPronoun) return true;
      // 重い荷物: に + 持つ bukan pemecahan 荷物 setelah partikel に.
      const niMotsu =
        afterMatch &&
        reading[position] === "に" &&
        !!found &&
        found.length === 3 &&
        reading.startsWith("にもつ", position) &&
        found.candidates.some((entry) => entry.kanji === "荷物");
      if (niMotsu) return false;
      // 朝から水道: から + 水道, bukan カラス + 移動.
      const karaParticleBeforeWord =
        afterMatch &&
        reading[position] === "か" &&
        !!found &&
        found.candidates.every(isKatakanaOnlyEntry) &&
        reading.startsWith("から", position) &&
        !!longestMatchAt(position + 2);
      if (karaParticleBeforeWord) return true;
      // は + 医者 vs 歯医者, は + いつも vs ハイツ: setelah kata, kalau
      // kecocokan hanya partikel + kata berikutnya, pisahkan partikelnya.
      if (
        afterMatch &&
        reading[position] === "は" &&
        found &&
        !found.candidates.some(
          (entry) => (PREFERRED_SURFACE_RANK[entry.kanji] ?? 0) < 0
        ) &&
        !found.candidates.some(
          (entry) =>
            !entry.derived &&
            KANJI_RE.test(entry.kanji) &&
            entry.kanji.length === 1
        ) &&
        found.candidates.some((entry) => !entry.derived) &&
        // Verba setelah は (は + しります -> 走ります) bukan partikel +
        // kata lain, jadi は ikut kata itu.
        next.candidates.every((entry) => !entry.baseVerb) &&
        !/(?:ます|ました|ません|ませんでした|ましょう|ませんか)$/.test(
          reading.slice(found.start, found.start + found.length)
        ) &&
        // はやく (は + やく -> 焼く) / はしる (は + しる -> 知る):
        // kata berokurigana setelah は bukan pemecahan partikel yang wajar.
        !next.candidates.some((entry) =>
          /[\u4e00-\u9fff][\u3041-\u3096]/.test(entry.kanji)
        ) &&
        !next.candidates.every(isKatakanaOnlyEntry) &&
        found.length === next.length + 1 &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length)
      ) {
        return true;
      }
      // は + 仕事 (はしごと): kecocokan はしご (梯子) sama panjang dengan
      // しごと (仕事) — pecah partikel は bila kata berikutnya utuh.
      if (
        matches.length > 0 &&
        reading[position] === "は" &&
        !!found &&
        found.length === next.length &&
        next.length >= 3 &&
        next.candidates.some(
          (entry) => !entry.derived && !entry.baseVerb && KANJI_RE.test(entry.kanji)
        ) &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length - 1)
      ) {
        return true;
      }
      // Kata kana-only yang utuh di awal (よく = sering) bukan partikel
      // yang harus dipecah dari kata sesudahnya (よく + 見ます), asal
      // memang lebih panjang dari kata sesudah partikel (bukan はあ di
      // わたしはあね yang harus jadi は + あね).
      if (
        found &&
        (found.length > next.length ||
          next.candidates.every((entry) => entry.derived)) &&
        // はあ (interjeksi) jangan menelan は + 明るくて.
        !(reading[found.start] === "は" && next.length > found.length) &&
        found.candidates.every(isKanaOnlyEntry) &&
        isAcceptableTail(reading.slice(found.start + found.length))
      ) {
        return false;
      }
      // Kata bantu kana (できる, する) yang kebetulan diawali partikel
      // (で + きる -> で斬る) harus menang atas pemecahan partikel.
      const foundIsKanaPreferred =
        !!found && !!found.keepKana && found.length >= 3;
      // Kata fungsi kana utuh (より, ほど, ぐらい) jangan dipecah menjadi
      // partikel + kata lain (乗る + より -> 乗る + よ + リアル).
      const foundIsFunctionWord =
        !!found &&
        found.length >= 2 &&
        !!found.keepKana &&
        FUNCTION_READINGS.has(
          reading.slice(found.start, found.start + found.length)
        );
      // Kata utuh yang lebih panjang (がくせい setelah まだ) menang atas
      // pembacaan partikel が + sisa kata (くせ + いな).
      const preferFoundOverParticle =
        (reading[position] !== "に" ||
          (!!found && found.length >= 4) ||
          (!!found &&
            found.candidates.some((entry) => entry.kanji === "日本") &&
            /^(?:へ|に|で|から|まで|の)/.test(
              reading.slice(found.start + found.length)
            ))) &&
        !!found &&
        found.length >= 3 &&
        found.length > next.length;
      const forceParticle =
        afterMatch &&
        !"やかねよ".includes(reading[position]) &&
        !foundIsKanaPreferred &&
        !preferFoundOverParticle;
      // ぐらいはしります = ぐらい + 走ります: は di awal bentuk turunan
      // verba ikut kata itu (hasiru -> hashirimasu), bukan partikel +
      // verba kamus yang kebetulan sama panjang tanpa は (しります).
      const foundDerivedPrefix =
        afterMatch &&
        reading[position] === "は" &&
        !!found &&
        found.length === next.length + 1 &&
        found.candidates.some((entry) => entry.derived) &&
        next.candidates.some(
          (entry) => !entry.derived && !entry.baseVerb
        ) &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length);
      if (foundDerivedPrefix) return false;
      // 前で会おう (bukan 前出会おう): partikel で setelah kata benda tidak
      // boleh menempel ke bentuk turunan 出会う bila 会おう ada.
      const foundDerivedAfterDe =
        reading[position] === "で" &&
        !!found &&
        found.length === next.length + 1 &&
        found.candidates.every((entry) => entry.derived) &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length) &&
        ((matches.length > 0 &&
          !matches[matches.length - 1]?.candidates[0]?.derived) ||
          /(?:どこ|ここ|そこ|あそこ)か$/.test(reading.slice(0, position))) &&
        (reading.slice(position - 1, position + 1) === "えで" ||
          next.candidates.some(
            (entry) =>
              entry.kanji.startsWith("会") ||
              entry.kanji.startsWith("合") ||
              entry.kanji.startsWith("遭")
          ));
      if (foundDerivedAfterDe) return true;
      // 電車とバス (bukan 電車飛ばす): と sebelum kata katakana setelah
      // kata benda adalah partikel.
      const particleBeforeKatakanaTail =
        afterMatch &&
        reading[position] === "と" &&
        !!found &&
        !found.candidates.every(isKatakanaOnlyEntry) &&
        next.candidates.every(isKatakanaOnlyEntry) &&
        matches.length > 0 &&
        !matches[matches.length - 1]?.candidates[0]?.derived &&
        !matches[matches.length - 1]?.candidates[0]?.baseVerb &&
        !PARTICLE_CHARS.includes(reading[position - 1]);
      if (particleBeforeKatakanaTail) return true;
      if (foundIsFunctionWord) return false;
      // Di awal kalimat, ハイツ (はいつ) tidak boleh menelan partikel は +
      // いつも/いつ (はいつもの値段 -> は + いつもの値段).
      const particleBeforeKatakanaAtStart =
        position === 0 &&
        reading[position] === "は" &&
        !!found &&
        found.candidates.every(isKatakanaOnlyEntry) &&
        next.candidates.some(
          (entry) => !entry.derived && isKanaOnlyEntry(entry)
        ) &&
        found.length === next.length + 1 &&
        reading.slice(found.start, found.start + found.length) ===
          reading[position] +
            reading.slice(next.start, next.start + next.length) &&
        /^(?:いつも|いつ|いま|あした|きょう)/.test(
          reading.slice(position + 1)
        );
      // 長い小説: な setelah この adalah bagian kata sifat 長い, bukan partikel.
      if (
        afterMatch &&
        reading[position] === "な" &&
        !!found &&
        found.length >= 3 &&
        found.candidates.some((entry) => entry.kanji.endsWith("い"))
      ) {
        return false;
      }
      // 早く: は + やく (訳) bukan partikel は + kata lain.
      if (
        reading[position] === "は" &&
        reading.startsWith("はやく", position) &&
        !!found &&
        found.candidates.some(
          (entry) => entry.kanji === "早く" || entry.kanji === "速く"
        )
      ) {
        return false;
      }
      // 柱が: は + しらが (白髪) bukan 柱 + が.
      if (
        afterMatch &&
        reading[position] === "は" &&
        reading.startsWith("はしら", position) &&
        !!found &&
        found.candidates.some((entry) => entry.kanji === "柱")
      ) {
        return false;
      }
      // あの農地に: の + うち (kana) bukan partikel の + うちに;
      // 言葉のうち: partikel の + うち (bukan 農地).
      if (
        afterMatch &&
        reading[position] === "の" &&
        !!found &&
        found.candidates.some((entry) => entry.kanji === "農地")
      ) {
        return reading.slice(0, position).endsWith("あの") ? false : true;
      }
      return (
        particleBeforeKatakanaAtStart ||
        forceParticle ||
        !found ||
        ((afterMatch || reading[position] === "に" || reading[position] === "は") &&
          next.length > found.length)
      );
    })();
    if (!skipParticle && found) {
      matches.push(found);
      position += found.length;
      matched = true;
    }
    if (!matched) {
      position += 1;
      atBoundary = false;
      afterMatch = false;
    } else {
      atBoundary = true;
      afterMatch = true;
    }



  }

  // Buang kata yang ekornya bukan partikel atau awal kata dikenal (mis.
  // かわ+せ saat masih mengetik かわせて).
  const accepted: SegmentMatch[] = [];
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].start : reading.length;
    const gap = reading.slice(match.start + match.length, nextStart);
    if (isAcceptableTail(gap)) accepted.push(match);
  }
  matches.length = 0;
  matches.push(...accepted);

  if (matches.length === 0) return { output: reading, matches };
  let rebuilt = "";
  let cursor = 0;
  for (const match of matches) {
    rebuilt += reading.slice(cursor, match.start);
    rebuilt += match.keepKana
      ? reading.slice(match.start, match.start + match.length)
      : match.candidates[0].kanji;
    cursor = match.start + match.length;
  }
  rebuilt += reading.slice(cursor);
  return { output: rebuilt, matches };
}

export function composeKanjiText(
  run: string,
  index: ImeIndex,
  counts: ImeChoiceCounts = {}
): string | null {
  const reading = normalizeKanaReading(run);
  if (!reading) return null;
  const { output, matches } = segmentReading(reading, index, counts);
  return matches.length > 0 && output !== reading ? output : null;
}

/**
 * Cari kandidat kanji untuk deretan kana di sekitar caret. Utamakan seluruh
 * deretan, lalu akhiran, lalu awalan (supaya saran tetap ikut lanjutan ketikan).
 */
const TRAILING_PUNCTUATION_RE = /[。、，．！？!?.,「」『』・…]/;

function isBoundaryPunctuation(char: string): boolean {
  return char.length === 1 && TRAILING_PUNCTUATION_RE.test(char);
}

function segmentConverts(
  match: SegmentMatch,
  reading: string,
  surface?: string
): boolean {
  const first = match.candidates[0];
  if (!first) return false;
  if (
    first.kanji === reading.slice(match.start, match.start + match.length)
  ) {
    return false;
  }
  // Teks yang sudah ditulis dalam katakana (mis. スーパー) bukan konversi
  // walau bacaan hiragananya すーぱー; jangan digarisbawahi/ditawarkan lagi.
  if (surface !== undefined && first.kanji === surface) return false;
  return true;
}

function underlineSegmentsFrom(
  matches: SegmentMatch[],
  baseStart: number,
  reading: string,
  value?: string
): ImeUnderline[] {
  return matches
    .filter((match) => {
      if (match.keepKana || match.suppressCandidates) return false;
      const surface = value
        ? value.slice(
            baseStart + match.start,
            baseStart + match.start + match.length
          )
        : undefined;
      return segmentConverts(match, reading, surface);
    })
    .map((match) => ({
      start: baseStart + match.start,
      end: baseStart + match.start + match.length,
    }));
}

export function findImeMatch(
  value: string,
  caret: number,
  index: ImeIndex,
  counts: ImeChoiceCounts = {},
  minStart = 0
): ImeMatch | null {
  if (index.size === 0) return null;

  // Tanda baca di ujung kalimat tidak menghilangkan saran: tetap konversi
  // deretan kana yang tepat sebelum tanda baca tersebut.
  let matchCaret = caret;
  while (
    matchCaret > minStart &&
    isBoundaryPunctuation(value[matchCaret - 1])
  ) {
    matchCaret--;
  }

  // Huruf 'n' yang masih ditahan di ujung tetap dianggap ん untuk pencarian,
  // supaya kata seperti しゃいん langsung dapat kandidat tanpa menunggu spasi.
  let runEnd = matchCaret;
  let pendingN = false;
  if (
    value[runEnd - 1] === "n" &&
    (runEnd < 2 || !/[A-Za-z]/.test(value[runEnd - 2]))
  ) {
    pendingN = true;
    runEnd = matchCaret - 1;
  }

  const start = kanaRunStart(value, runEnd, minStart);
  const run = value.slice(start, runEnd);
  const effectiveRun = run + (pendingN ? "ん" : "");
  if (!effectiveRun) return null;

  const reading = normalizeKanaReading(effectiveRun);
  if (!reading) return null;
  const precedingChar = start > 0 ? value[start - 1] : "";
  const precedingKana = isKanaChar(precedingChar);
  const precedingKanji = isKanjiChar(precedingChar);
  let kanjiStart = start;
  while (
    kanjiStart > 0 &&
    start - kanjiStart < 8 &&
    isKanjiChar(value[kanjiStart - 1])
  ) {
    kanjiStart--;
  }
  const precedingKanjiText = precedingKanji
    ? value.slice(kanjiStart, start)
    : "";
  const { output, matches } = segmentReading(
    reading,
    index,
    counts,
    precedingKana,
    precedingKanjiText
  );
  if (matches.length === 0) return null;

  const composed: ImeComposed | undefined =
    output !== reading
      ? { start, end: runEnd + (pendingN ? 1 : 0), kanji: output, kana: effectiveRun }
      : undefined;

  // Garis bawah dipisah per kata yang bisa dikonversi. Kalau caret ada di
  // tengah deretan kana, tetap tandai kata-kata sesudah caret juga.
  let fullEnd = runEnd;
  while (
    fullEnd < value.length &&
    (isKanaChar(value[fullEnd]) || isDigitChar(value[fullEnd]))
  ) {
    fullEnd++;
  }
  let underlines: ImeUnderline[];
  if (fullEnd === runEnd) {
    underlines = underlineSegmentsFrom(matches, start, reading, value);
  } else {
    const fullReading = normalizeKanaReading(value.slice(start, fullEnd));
    const full = segmentReading(
      fullReading,
      index,
      counts,
      precedingKana,
      precedingKanjiText
    );
    underlines = underlineSegmentsFrom(
      full.matches,
      start,
      fullReading,
      value
    );
  }

  const isRealCandidate = (match: SegmentMatch, candidate: ImeEntry) => {
    if (isKanaOnlyEntry(candidate)) return false;
    const surface = value.slice(
      start + match.start,
      start + match.start + match.length
    );
    if (candidate.kanji === surface) return false;
    return (
      candidate.kanji !==
      reading.slice(match.start, match.start + match.length)
    );
  };

  // Kandidat diambil dari kata terakhir yang bisa dikonversi (bukan bentuk
  // bantu seperti います setelah て), jadi aturan segmentasi tetap berlaku.
  let active: SegmentMatch | null = null;
  for (let index = matches.length - 1; index >= 0; index--) {
    const match = matches[index];
    if (match.suppressCandidates || match.keepKana) continue;
    if (!segmentConverts(match, reading)) continue;
    if (!match.candidates.some((c) => isRealCandidate(match, c))) continue;
    active = match;
    break;
  }
  if (!active) return null;

  const matchStart = start + active.start;
  const matchEnd = start + active.start + active.length;
  const candidates = active.candidates.filter((c) =>
    isRealCandidate(active, c)
  );
  const composedEnd = runEnd + (pendingN ? 1 : 0);
  const composedOnly = composed
    ? { start, end: composedEnd, candidates: [], composed, underlines }
    : null;

  // Kalau masih ada 'n' yang ditahan setelah kata yang cocok, jangan tawarkan
  // kata itu saja supaya 'n' tidak tertinggal mentah.
  if (pendingN && matchEnd < composedEnd) return composedOnly;

  return {
    start: matchStart,
    end: matchEnd,
    candidates,
    ...(composed ? { composed } : {}),
    underlines,
  };
}