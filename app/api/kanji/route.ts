import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { enforceApiRateLimit, jsonError } from "@/lib/api-security";
import { getLessonIdKeywords } from "@/lib/lesson-id-keywords";

type KanjiMeaning = {
  word?: string;
  kana?: string;
  meaning?: string;
};

type DictEntry = {
  kana: string;
  meaning: string;
};

type KanjiData = {
  strokes: Record<string, string[]>;
  medians: Record<string, number[][][]>;
  meanings: Record<string, KanjiMeaning>;
  dictionary: Map<string, DictEntry>;
  readings: Record<string, string>;
};

type RawVocab = {
  kanji?: string;
  word?: string;
  kana?: string;
  meaning?: string;
  arti?: string;
  reading?: string;
};

let kanjiDataCache: Promise<KanjiData> | null = null;

function stripRuby(value: string): string {
  return value
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function addDictEntry(
  dict: Map<string, DictEntry>,
  surface: string | undefined,
  kana: string | undefined,
  meaning: string | undefined,
) {
  const cleanSurface = surface ? stripRuby(surface).replace(/[～〜~]/g, "").trim() : "";
  const cleanMeaning = meaning ? String(meaning).trim() : "";
  if (!cleanSurface || !cleanMeaning) return;
  const cleanKana = kana ? stripRuby(kana).replace(/[～〜~]/g, "").trim() : "";
  for (const key of [cleanSurface, cleanKana]) {
    if (!key) continue;
    const existing = dict.get(key);
    if (!existing) {
      dict.set(key, { kana: cleanKana || (key === cleanKana ? cleanKana : ""), meaning: cleanMeaning });
    } else if (!existing.kana && cleanKana) {
      existing.kana = cleanKana;
    }
  }
}

function addVocabList(dict: Map<string, DictEntry>, list: unknown) {
  if (!Array.isArray(list)) return;
  for (const raw of list) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as RawVocab;
    addDictEntry(dict, item.kanji ?? item.word, item.kana ?? item.reading, item.meaning ?? item.arti);
  }
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function buildDictionary(): Promise<{
  dictionary: Map<string, DictEntry>;
  readings: Record<string, string>;
}> {
  const dataDir = path.join(process.cwd(), "data");
  const dict = new Map<string, DictEntry>();

  const chunkFiles = (await readdir(dataDir).catch(() => [] as string[]))
    .filter((name) => name.startsWith("bab-chunk-") && name.endsWith(".json"))
    .sort();

  const [chunkBabData, n3Data, kosakata, irodori, practical, kamus, readings] = await Promise.all([
    Promise.all(chunkFiles.map((name) => readJson<{ vocab?: unknown }>(path.join(dataDir, name), {}))),
    readJson<{ vocab?: unknown }[]>(path.join(dataDir, "n3-bunpou.json"), []),
    readJson<{ vocab?: unknown }[]>(path.join(dataDir, "kosakata.json"), []),
    readJson<{ vocab?: unknown }[]>(path.join(dataDir, "irodori-vocab.json"), []),
    readJson<{ vocab?: unknown }[]>(path.join(dataDir, "practical-vocab.json"), []),
    readJson<RawVocab[]>(path.join(dataDir, "kamus-kerja.json"), []),
    readJson<Record<string, string>>(path.join(dataDir, "japanese-reading-index.json"), {}),
  ]);

  const kanjiVocab = await readJson<RawVocab[]>(
    path.join(process.cwd(), "app", "latihan-kuas", "kanji-vocab.json"),
    [],
  );
  const kanjiMeanings = await readJson<Record<string, KanjiMeaning>>(
    path.join(dataDir, "kanji-meanings.json"),
    {},
  );

  // Kosakata pelajaran (bab, N3, kosakata umum, Irodori, ungkapan praktis).
  for (const bab of chunkBabData) addVocabList(dict, bab?.vocab);
  for (const bab of n3Data) addVocabList(dict, bab?.vocab);
  for (const bab of kosakata) addVocabList(dict, bab?.vocab);
  for (const bab of irodori) addVocabList(dict, bab?.vocab);
  for (const bab of practical) addVocabList(dict, bab?.vocab);
  // Kata kerja & adjektiva dengan arti terkurasi.
  addVocabList(dict, kamus);
  // Kata contoh dari dataset kuas.
  addVocabList(dict, kanjiVocab);
  addVocabList(
    dict,
    Object.values(kanjiMeanings).map((item) => ({
      word: item.word,
      kana: item.kana,
      meaning: item.meaning,
    })),
  );
  // Cadangan terakhir: peta kata Jepang → arti Indonesia hasil generate.
  for (const [word, meanings] of getLessonIdKeywords()) {
    if (!word || !meanings?.length) continue;
    if (dict.has(word)) continue;
    addDictEntry(dict, word, "", meanings.slice(0, 3).join(", "));
  }

  return { dictionary: dict, readings };
}

function loadKanjiData(): Promise<KanjiData> {
  if (!kanjiDataCache) {
    const root = process.cwd();
    const strokesFile = path.join(root, "app", "latihan-kuas", "kanji-strokes.json");
    const mediansFile = path.join(root, "app", "latihan-kuas", "kanji-medians.json");
    const meaningsFile = path.join(root, "data", "kanji-meanings.json");
    kanjiDataCache = Promise.all([
      readFile(strokesFile, "utf8"),
      readFile(mediansFile, "utf8"),
      readFile(meaningsFile, "utf8"),
      buildDictionary(),
    ])
      .then(([strokesRaw, mediansRaw, meaningsRaw, { dictionary, readings }]) => ({
        strokes: JSON.parse(strokesRaw) as Record<string, string[]>,
        medians: JSON.parse(mediansRaw) as Record<string, number[][][]>,
        meanings: JSON.parse(meaningsRaw) as Record<string, KanjiMeaning>,
        dictionary,
        readings,
      }))
      .catch((error) => {
        kanjiDataCache = null;
        throw error;
      });
  }
  return kanjiDataCache;
}

/* ------------------------------------------------------------------ */
/*  Normalisasi bentuk kata (deinfleksi) mengikuti aturan LessonSession */
/* ------------------------------------------------------------------ */

const MASU_STEM_ROW: Record<string, string> = {
  き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", ひ: "ふ", び: "ぶ", み: "む", り: "る",
  い: "う", え: "う", け: "く", げ: "ぐ", せ: "す", て: "つ", ね: "ぬ", へ: "ふ", べ: "ぶ", め: "む", れ: "る",
};
const GODAN_NEGATIVE_ROW: Record<string, string> = {
  か: "く", が: "ぐ", さ: "す", た: "つ", な: "ぬ", ば: "ぶ", ま: "む", ら: "る", わ: "う",
};
const E_ROW_ROW: Record<string, string> = {
  え: "う", け: "く", げ: "ぐ", せ: "す", て: "つ", ね: "ぬ", へ: "ふ", べ: "ぶ", め: "む", れ: "る",
};
const I_ROW_ROW: Record<string, string> = {
  い: "う", き: "く", ぎ: "ぐ", し: "す", ち: "つ", に: "ぬ", ひ: "ふ", び: "ぶ", み: "む", り: "る",
};
const TE_TA_FORMS: [string, string[]][] = [
  ["って", ["う", "つ", "る", "く"]], ["んで", ["む", "ぶ", "ぬ"]], ["いて", ["く"]], ["いで", ["ぐ"]], ["して", ["す", "する"]],
  ["った", ["う", "つ", "る", "く"]], ["んだ", ["む", "ぶ", "ぬ"]], ["いた", ["く"]], ["いだ", ["ぐ"]], ["した", ["す", "する"]],
];
const VOLITIONAL_ROW: Record<string, string> = {
  お: "う", こ: "く", ご: "ぐ", そ: "す", と: "つ", の: "ぬ", ぼ: "ぶ", も: "む", ろ: "る",
};
const HONORIFIC_SUFFIXES = ["さん", "ちゃん", "くん", "様"];
const JP_IRREGULAR: Record<string, string[]> = {
  感じ: ["感じる"],
  行った: ["行く"], 行って: ["行く"], いった: ["行く"], いって: ["行く"],
  来た: ["来る"], 来て: ["来る"], きた: ["来る"], きて: ["来る"],
  来よう: ["来る"], こよう: ["来る"], 来い: ["来る"], こい: ["来る"],
  した: ["する"], して: ["する"], しない: ["する"], しなかった: ["する"],
  しよう: ["する"], したら: ["する"], すれば: ["する"], される: ["する"], された: ["する"],
  させた: ["する"], させて: ["する"], させる: ["する"], させます: ["する"], させました: ["する"],
  大きな: ["大きい"], 小さな: ["小さい"],
};
const CAUSATIVE_TAILS =
  "ます|ました|ません|ませんでした|ていました|ています|ていた|ている|て|た|る|れば|よう|ない|なかった|られました|られます|られた|られて|られる";
const CAUSATIVE_RE = new RegExp(`^(.*?)させ(?:${CAUSATIVE_TAILS})?$`, "u");
const GODAN_CAUSATIVE_RE = new RegExp(`^(.*?)([わかがさただなばまら])せ(?:${CAUSATIVE_TAILS})?$`, "u");
const ICHIDAN_PASSIVE_RE = new RegExp(`^(.*?)られ(?:${CAUSATIVE_TAILS})?$`, "u");
const GODAN_PASSIVE_RE = new RegExp(`^(.*?)([わかがさただなばまら])れ(?:${CAUSATIVE_TAILS})?$`, "u");
const AUXILIARY_TAILS = [
  "ください", "下さい", "いただけませんか", "いただけますか", "いただけません", "いただけます", "いただく",
  "いけない", "いけません", "なりません", "なければなりません", "なくてはいけません",
  "ありました", "あります", "ある", "いました", "います", "いた", "いる",
  "しまう", "しまった", "みる", "みました", "おく", "おきました", "いく", "いきます", "くる", "きます",
  "ほしい", "欲しい",
];
const CASE_SUFFIXES = ["こと", "もの", "とき", "場合", "ので", "のに", "つもり", "ほう", "ため", "から", "まで", "より", "だけ", "しか", "ほど", "くらい", "ぐらい"];

type JpFormsEntry = { main: string[]; all: string[] };
const FORMS_CACHE = new Map<string, JpFormsEntry>();

function jpFormsEntry(text: string): JpFormsEntry {
  const cached = FORMS_CACHE.get(text);
  if (cached) return cached;
  const forms: string[] = [];
  const spec = new Set<string>();
  const add = (value: string) => {
    if (value && !forms.includes(value)) forms.push(value);
  };
  const addSpec = (value: string) => {
    if (!value || forms.includes(value)) return;
    forms.push(value);
    spec.add(value);
  };
  const process = (t: string) => {
    if (!t) return;
    add(t);
    const irregular = JP_IRREGULAR[t];
    if (irregular) for (const form of irregular) add(form);

    // Kausatif & pasif.
    const causative = t.match(CAUSATIVE_RE);
    if (causative && causative[1]) {
      add(causative[1] + "する");
      add(causative[1] + "る");
    }
    const godanCausative = t.match(GODAN_CAUSATIVE_RE);
    if (godanCausative && godanCausative[1] !== undefined) {
      const ending = GODAN_NEGATIVE_ROW[godanCausative[2]];
      if (ending) {
        add(godanCausative[1] + ending);
        const prefixLast = godanCausative[1].slice(-1);
        const prefixRow = GODAN_NEGATIVE_ROW[prefixLast];
        if (godanCausative[1].length >= 1 && prefixRow) add(godanCausative[1].slice(0, -1) + prefixRow);
      }
    }
    const ichidanPassive = t.match(ICHIDAN_PASSIVE_RE);
    if (ichidanPassive && ichidanPassive[1]) {
      add(ichidanPassive[1] + "る");
      add(ichidanPassive[1] + "する");
    }
    const godanPassive = t.match(GODAN_PASSIVE_RE);
    if (godanPassive && godanPassive[1]) {
      const ending = GODAN_NEGATIVE_ROW[godanPassive[2]];
      if (ending) add(godanPassive[1] + ending);
    }

    for (const suffix of HONORIFIC_SUFFIXES) {
      if (t.length > suffix.length + 1 && t.endsWith(suffix)) add(t.slice(0, -suffix.length));
    }

    // Bantu setelah bentuk -te / sopan / negatif: 知っています, 書いてください, 行かなければなりません.
    for (const aux of AUXILIARY_TAILS) {
      if (t.length > aux.length + 1 && t.endsWith(aux)) {
        const stem = t.slice(0, -aux.length);
        if (/[てで]$/.test(stem) || /ければ$/.test(stem) || stem.endsWith("ない") || stem.endsWith("ます") || /たら$/.test(stem)) {
          add(stem);
          process(stem);
        }
      }
    }
    // Ungkapan penghubung setelah kata kerja: 行ったこと, 食べるの, 行くから.
    for (const suffix of CASE_SUFFIXES) {
      if (t.length > suffix.length + 1 && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        add(stem);
        process(stem);
      }
    }

    const copulaDa = t.endsWith("だ") && !t.endsWith("んだ") && !t.endsWith("いだ");
    if (t.length > 2 && (t.endsWith("です") || copulaDa || t.endsWith("である"))) {
      const stem = t.replace(/(です|である|だ)$/u, "");
      add(stem);
      process(stem);
      return;
    }
    // na-adjektiva / kata benda: negatif, lampau, bentuk -te, pengandaian.
    for (const suffix of [
      "じゃありませんでした", "ではありませんでした", "じゃなかった", "ではなかった",
      "じゃありません", "ではありません", "じゃなくて", "ではなくて",
      "じゃない", "ではない", "でした", "だった", "ならば", "なら",
    ]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        add(stem);
        process(stem);
      }
    }
    // adjektiva -i: 寒かった → 寒い, 高くない → 高い, 高くて → 高い.
    for (const suffix of ["くありませんでした", "くありません", "くなかった", "くない", "くて", "ければ", "かった"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) add(t.slice(0, -suffix.length) + "い");
    }
    // bentuk sopan: 食べました → 食べる, 行きました → 行く, 話せます → 話せる → 話す.
    for (const suffix of ["ませんでした", "ましょう", "まして", "ました", "ません", "ます"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        add(stem + "ます");
        if (stem === "し") add("する");
        else if (stem === "来" || stem === "き") add("来る");
        else if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        else {
          add(stem + "る");
          const row = MASU_STEM_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
          if (stem.endsWith("られ")) add(stem.slice(0, -1) + "る");
        }
      }
    }
    // bentuk -te / -ta: 食べた → 食べる, 行って → 行く, 飲んだ → 飲む.
    for (const [suffix, endings] of TE_TA_FORMS) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        for (const ending of endings) add(stem + ending);
      }
    }
    if (t.length > 2 && (t.endsWith("て") || t.endsWith("で"))) add(t.slice(0, -1) + "る");
    if (t.length > 2 && t.endsWith("た")) {
      add(t.slice(0, -1) + "る");
      add(t.slice(0, -1) + "だ");
    }
    if (t.length > 2 && t.endsWith("だ")) add(t.slice(0, -1) + "る");
    // bentuk ringkas: 食べちゃった → 食べる, 飲んじゃった → 飲む.
    if (t.length > 4 && t.endsWith("ちゃった")) add(t.slice(0, -4) + "る");
    if (t.length > 4 && t.endsWith("ちゃう")) add(t.slice(0, -3) + "る");
    if (t.length > 4 && t.endsWith("じゃった")) {
      const stem = t.slice(0, -4);
      if (stem.endsWith("ん")) for (const ending of ["む", "ぶ", "ぬ"]) add(stem.slice(0, -1) + ending);
      if (stem.endsWith("し")) add(stem + "する");
    }
    // bentuk negatif: 行かない → 行く, 食べない → 食べる, しない → する, 来ない → 来る.
    for (const suffix of ["なかった", "なくて", "ない"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        else {
          add(stem + "る");
          const row = GODAN_NEGATIVE_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
        }
        if (stem === "し") add("する");
        if (stem === "こ" || stem === "来" || stem === "き") add("来る");
      }
    }
    // bentuk negatif klasik: 休まず → 休む, 行かずに → 行く, 食べぬ → 食べる, せず → する.
    for (const suffix of ["ずに", "ざる", "ず", "ぬ"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        if (stem === "せ") add("する");
        else if (stem === "し") add("する");
        else if (stem === "こ" || stem === "来") add("来る");
        else {
          if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
          else add(stem + "る");
          const row = GODAN_NEGATIVE_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
        }
      }
    }
    // bentuk -tari/-dari: 行ったり → 行く, 休んだり → 休む, 食べたり → 食べる.
    for (const suffix of ["たり", "だり"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        process(t.slice(0, -suffix.length) + (suffix === "たり" ? "た" : "だ"));
      }
    }
    // kewajiban: 行かなければ, 行かなくては, 行かなきゃ.
    for (const suffix of ["なければなりません", "なければいけません", "なければならない", "なくてはいけません", "なくてはならない", "なければ", "なくては", "なきゃ"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        const row = GODAN_NEGATIVE_ROW[stem.slice(-1)];
        if (row) add(stem.slice(0, -1) + row);
        if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        add(stem + "る");
      }
    }
    // 〜たい, 〜たがる, 〜すぎる, 〜やすい, 〜にくい.
    for (const suffix of ["たかったです", "たかった", "たくない", "たくて", "たいです", "たい", "たがる", "たがっている", "すぎる", "すぎます", "すぎた", "やすい", "にくい"]) {
      if (t.length > suffix.length && t.endsWith(suffix)) {
        const stem = t.slice(0, -suffix.length);
        if (suffix.startsWith("た")) {
          add(stem + "ます");
          add(stem + "る");
          const row = MASU_STEM_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
        } else {
          add(stem + "る");
          const row = MASU_STEM_ROW[stem.slice(-1)];
          if (row) add(stem.slice(0, -1) + row);
          if (stem.endsWith("し")) add(stem.slice(0, -1) + "する");
        }
      }
    }
    // bentuk kamus / potensial: 読める → 読む, 急げ → 急ぐ, 食べ(ます) → 食べる, 買い → 買う.
    if (t.length >= 2) {
      const last = t.slice(-1);
      const stem = t.slice(0, -1);
      if (last === "く") addSpec(stem + "い");
      if (E_ROW_ROW[last]) {
        addSpec(stem + "る");
        addSpec(stem + E_ROW_ROW[last]);
        if (last === "せ") addSpec(stem + "する");
      }
      if (I_ROW_ROW[last]) {
        addSpec(stem + "る");
        addSpec(stem + I_ROW_ROW[last]);
      }
      if (last === "な") {
        add(t.slice(0, -1) + "い");
        add(t.slice(0, -1));
      }
      if (last === "の") {
        add(t.slice(0, -1) + "い");
        add(t.slice(0, -1));
      }
      if (t.endsWith("る")) {
        const before = t.slice(-2, -1);
        const base = t.slice(0, -2);
        if (E_ROW_ROW[before]) {
          // potensial godan: 読める → 読む; ichidan: 食べれる → 食べる.
          addSpec(base + E_ROW_ROW[before]);
          addSpec(base + "る");
        }
      }
    }
    // bentuk ajakan: 帰ろう → 帰る, 行こう → 行く, 飲もう → 飲む, しよう → する, 食べよう → 食べる.
    if (t.length > 2 && t.endsWith("う")) {
      const before = t.slice(-2, -1);
      if (t.endsWith("しよう")) add(t.slice(0, -3) + "する");
      else if (VOLITIONAL_ROW[before]) add(t.slice(0, -2) + VOLITIONAL_ROW[before]);
      if (t.endsWith("よう")) add(t.slice(0, -2) + "る");
    }
    // bentuk pengandaian: あれば → ある, 行けば → 行く, 押せば → 押す, すれば → する.
    if (t.length > 2 && t.endsWith("ば")) {
      const before = t.slice(-2, -1);
      if (before === "れ" && t.endsWith("すれば")) add(t.slice(0, -3) + "する");
      else if (E_ROW_ROW[before]) add(t.slice(0, -2) + E_ROW_ROW[before]);
    }
  };
  process(text);
  const entry: JpFormsEntry = { main: forms.filter((form) => !spec.has(form)), all: forms };
  if (FORMS_CACHE.size > 4000) FORMS_CACHE.clear();
  FORMS_CACHE.set(text, entry);
  return entry;
}

function lookupWord(
  dict: Map<string, DictEntry>,
  surface: string,
): { entry: DictEntry; dictionaryWord: string } | null {
  const exact = dict.get(surface);
  if (exact) return { entry: exact, dictionaryWord: surface };
  const forms = jpFormsEntry(surface);
  const main = forms.main.filter((form) => form !== surface);
  for (const form of main) {
    const entry = dict.get(form);
    if (entry) return { entry, dictionaryWord: form };
  }
  for (const form of forms.all) {
    if (form === surface || main.includes(form)) continue;
    const entry = dict.get(form);
    if (entry) return { entry, dictionaryWord: form };
  }
  return null;
}

const TRAILING_PARTICLES = new Set(["は", "が", "を", "に", "で", "へ", "と", "も", "の", "か", "や"]);
const KANJI_RE = /[\u3400-\u9fff]/u;

function normalizeSurface(raw: string): string {
  let text = stripRuby(raw.slice(0, 80))
    .replace(/\s+/g, "")
    .replace(/^[～〜~]+|[～〜~]+$/g, "")
    .replace(/[。、！？!?.,，．・…「」『』（）()]+$/gu, "");
  if (text.length > 24) text = text.slice(0, 24);
  return text;
}

function normalizeReading(raw: string): string {
  const text = stripRuby(raw.slice(0, 80))
    .replace(/\s+/g, "")
    .replace(/^[～〜~]+|[～〜~]+$/g, "")
    .replace(/[。、！？!?.,，．・…「」『』（）()]+$/gu, "");
  return text.length > 32 ? text.slice(0, 32) : text;
}

function lookupSurfaceOrStripped(
  dict: Map<string, DictEntry>,
  surface: string,
): { entry: DictEntry; dictionaryWord: string } | null {
  const direct = lookupWord(dict, surface);
  if (direct) return direct;
  // Kadang token menempel partikel di ujung (mis. 私は, 駅ま); lepas maksimal 2 partikel.
  let trimmed = surface;
  for (let step = 0; step < 2; step += 1) {
    if (trimmed.length <= 1) break;
    const last = trimmed.slice(-1);
    if (!TRAILING_PARTICLES.has(last) || !KANJI_RE.test(trimmed)) break;
    trimmed = trimmed.slice(0, -1);
    const hit = lookupWord(dict, trimmed);
    if (hit) return hit;
  }
  return null;
}

function resolveSurface(
  dict: Map<string, DictEntry>,
  surface: string,
  char: string,
): { entry: DictEntry; dictionaryWord: string } | null {
  const direct = lookupSurfaceOrStripped(dict, surface);
  if (direct) return direct;
  // Frasa pendek yang menempel jadi satu token (mis. 会いに行く): coba potong per partikel.
  if (surface.length > 3) {
    const segments = surface.split(/[にをはがでとへ]/u).filter(Boolean);
    if (segments.length > 1) {
      const ordered = [...segments].sort(
        (a, b) => Number(b.includes(char)) - Number(a.includes(char)),
      );
      for (const segment of ordered) {
        const hit = lookupSurfaceOrStripped(dict, segment);
        if (hit) return hit;
      }
    }
  }
  return null;
}

export async function GET(request: Request) {
  const limited = await enforceApiRateLimit(request, "kanji-tooltip", {
    perMinute: 600,
    perHour: 6000,
  });
  if (limited) return limited;

  const url = new URL(request.url);
  const char = (url.searchParams.get("char") ?? "").trim();
  if ([...char].length !== 1 || !/^[\u3400-\u9fff]$/u.test(char)) {
    return jsonError(400, "KANJI_INVALID");
  }

  const clickedWord = normalizeSurface(url.searchParams.get("word") ?? "") || char;
  const clickedKana = normalizeReading(url.searchParams.get("kana") ?? "");

  try {
    const { strokes, medians, meanings, dictionary, readings } = await loadKanjiData();
    const sample = meanings[char] ?? {};
    const hit = resolveSurface(dictionary, clickedWord, char);

    let matched = false;
    let meaning = "";
    let dictionaryWord = "";
    let dictionaryKana = "";
    let kana = clickedKana;
    let example: { word: string; kana: string; meaning: string } | null = null;

    if (hit) {
      matched = true;
      meaning = hit.entry.meaning;
      kana =
        clickedKana ||
        hit.entry.kana ||
        readings[clickedWord] ||
        readings[hit.dictionaryWord] ||
        "";
      if (hit.dictionaryWord !== clickedWord) {
        dictionaryWord = hit.dictionaryWord;
        dictionaryKana = hit.entry.kana || readings[hit.dictionaryWord] || "";
      }
    } else if (sample.word === clickedWord && sample.meaning) {
      // Contoh kata per-kanji kebetulan sama dengan kata yang diklik.
      matched = true;
      meaning = sample.meaning;
      kana = clickedKana || sample.kana || readings[clickedWord] || "";
    }

    if (!matched && sample.word && sample.meaning) {
      example = {
        word: sample.word,
        kana: sample.kana ?? "",
        meaning: sample.meaning,
      };
    }

    return Response.json(
      {
        char,
        strokes: strokes[char] ?? null,
        medians: medians[char] ?? null,
        word: clickedWord,
        kana,
        meaning,
        matched,
        dictionaryWord,
        dictionaryKana,
        example,
      },
      { headers: { "Cache-Control": "public, max-age=86400" } },
    );
  } catch {
    return jsonError(500, "KANJI_LOAD_FAILED");
  }
}
