import { readFileSync } from "node:fs";
import path from "node:path";

const GODAN_A_ROW = {
  う: "わ",
  く: "か",
  ぐ: "が",
  す: "さ",
  つ: "た",
  ぬ: "な",
  ぶ: "ば",
  む: "ま",
  る: "ら",
};

export function katakanaToHiragana(value) {
  return value.replace(/[\u30a1-\u30f6]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60)
  );
}

function replaceLastChar(value, replacement) {
  return value.slice(0, -1) + replacement;
}

function makeJapaneseForm(kanji, kana) {
  return { kanji, kana };
}

function withPoliteEndings(base) {
  const stemKanji = base.kanji.slice(0, -1);
  const stemKana = base.kana.slice(0, -1);
  return {
    dictionary: base,
    politePresent: makeJapaneseForm(stemKanji + "ます", stemKana + "ます"),
    politePast: makeJapaneseForm(stemKanji + "ました", stemKana + "ました"),
    te: makeJapaneseForm(stemKanji + "て", stemKana + "て"),
  };
}

/**
 * Derive causative / causative-passive forms from a kamus-kerja.json entry.
 * Supports Godan, Ichidan, suru-verbs and 来る. Throws for unsupported verbs
 * so the generator fails loudly instead of emitting wrong Japanese.
 */
export function deriveVerbForms(verb) {
  const { kanji, kana, type } = verb;
  if (!kanji || !kana || !type) {
    throw new Error("Entri verba tidak lengkap: " + JSON.stringify(verb));
  }

  let causativeKanji;
  let causativeKana;
  let shortPassiveKanji = null;
  let shortPassiveKana = null;

  if (kanji === "来る" && kana === "くる") {
    causativeKanji = "来させる";
    causativeKana = "こさせる";
  } else if (kanji.endsWith("する") && kana.endsWith("する")) {
    causativeKanji = kanji.slice(0, -2) + "させる";
    causativeKana = kana.slice(0, -2) + "させる";
  } else if (type === "Ichidan") {
    if (!kanji.endsWith("る") || !kana.endsWith("る")) {
      throw new Error("Verba Ichidan tidak berakhiran る: " + kanji + " / " + kana);
    }
    causativeKanji = kanji.slice(0, -1) + "させる";
    causativeKana = kana.slice(0, -1) + "させる";
  } else if (type === "Godan") {
    const lastKana = kana.slice(-1);
    const lastKanji = kanji.slice(-1);
    const aRow = GODAN_A_ROW[lastKana];
    if (!aRow) {
      throw new Error("Akhiran Godan tidak dikenal: " + kanji + " / " + kana);
    }
    if (lastKanji !== lastKana) {
      throw new Error(
        "Okurigana kanji dan kana tidak cocok: " + kanji + " / " + kana
      );
    }
    const stemKanji = replaceLastChar(kanji, aRow);
    const stemKana = replaceLastChar(kana, aRow);
    causativeKanji = stemKanji + "せる";
    causativeKana = stemKana + "せる";

    // Bentuk pendek kausatif-pasif (V-あ段 + される) lazim untuk Godan,
    // kecuali verba berakhiran す yang memakai bentuk penuh させられる.
    if (lastKana !== "す") {
      shortPassiveKanji = stemKanji + "される";
      shortPassiveKana = stemKana + "される";
    }
  } else {
    throw new Error("Tipe verba tidak didukung: " + type + " (" + kanji + ")");
  }

  const causative = makeJapaneseForm(causativeKanji, causativeKana);
  const passiveFull = makeJapaneseForm(
    replaceLastChar(causativeKanji, "られる"),
    replaceLastChar(causativeKana, "られる")
  );
  const passiveShort =
    shortPassiveKanji && shortPassiveKana
      ? makeJapaneseForm(shortPassiveKanji, shortPassiveKana)
      : null;

  const active = withPoliteEndings(causative);
  const passiveFullPolite = withPoliteEndings(passiveFull);

  return {
    source: {
      kanji,
      kana,
      type,
      meaning: verb.meaning,
      transitivity: verb.transitivity,
    },
    causative,
    causativePolitePresent: active.politePresent,
    causativePolitePast: active.politePast,
    causativeTe: active.te,
    causativePassive: passiveFull,
    causativePassivePolitePast: passiveFullPolite.politePast,
    causativePassiveShort: passiveShort,
    causativePassiveShortPolitePast: passiveShort
      ? withPoliteEndings(passiveShort).politePast
      : null,
  };
}

export function loadVerbMap(repoRoot = process.cwd()) {
  const file = path.join(repoRoot, "data", "kamus-kerja.json");
  const entries = JSON.parse(readFileSync(file, "utf8"));
  const map = new Map();
  for (const entry of entries) {
    // Simpan entri pertama; entri duplikat tidak dipakai untuk verba yang
    // dipilih skenario (semua verba dicek manual lewat validator).
    if (!map.has(entry.kanji)) map.set(entry.kanji, entry);
  }
  return map;
}
