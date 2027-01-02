export type CandidateVerb = {
  kanji: string;
  kana: string;
  type: string;
};

export type CandidateForm = {
  kanji: string;
  kana: string;
};

const GODAN_ROWS: Record<
  string,
  { a: string; i: string; e: string; o: string; te: string; ta: string }
> = {
  う: { a: "わ", i: "い", e: "え", o: "お", te: "って", ta: "った" },
  く: { a: "か", i: "き", e: "け", o: "こ", te: "いて", ta: "いた" },
  ぐ: { a: "が", i: "ぎ", e: "げ", o: "ご", te: "いで", ta: "いだ" },
  す: { a: "さ", i: "し", e: "せ", o: "そ", te: "して", ta: "した" },
  つ: { a: "た", i: "ち", e: "て", o: "と", te: "って", ta: "った" },
  ぬ: { a: "な", i: "に", e: "ね", o: "の", te: "んで", ta: "んだ" },
  ぶ: { a: "ば", i: "び", e: "べ", o: "ぼ", te: "んで", ta: "んだ" },
  む: { a: "ま", i: "み", e: "め", o: "も", te: "んで", ta: "んだ" },
  る: { a: "ら", i: "り", e: "れ", o: "ろ", te: "って", ta: "った" },
};

const I_ADJECTIVE_SUFFIXES: Array<[string, string]> = [
  ["くない", "くない"],
  ["くなかった", "くなかった"],
  ["くありません", "くありません"],
  ["くありませんでした", "くありませんでした"],
  ["くて", "くて"],
  ["く", "く"],
  ["かった", "かった"],
  ["ければ", "ければ"],
  ["そう", "そう"],
  ["そうです", "そうです"],
  ["そうな", "そうな"],
  ["そうに", "そうに"],
  ["そうだ", "そうだ"],
  ["そうだった", "そうだった"],
  ["すぎる", "すぎる"],
  ["すぎて", "すぎて"],
  ["すぎた", "すぎた"],
  ["すぎます", "すぎます"],
  ["すぎました", "すぎました"],
  ["すぎない", "すぎない"],
  ["すぎなかった", "すぎなかった"],
  ["すぎれば", "すぎれば"],
  ["すぎよう", "すぎよう"],
];

/**
 * Bentuk konjugasi i-adjektiva (mis. 熱い -> 熱くない, 楽しい ->
 * 楽しかった). Hanya menghasilkan bentuk bila permukaan dan bacaan sama-sama
 * berakhiran い, supaya kata benda/verba tidak ikut terbentuk.
 */
export function buildAdjectiveCandidateForms(adjective: {
  kanji: string;
  kana: string;
}): CandidateForm[] {
  const { kanji, kana } = adjective;
  if (!kanji || !kana) return [];
  if (!kanji.endsWith("い") || !kana.endsWith("い")) return [];
  if (kanji === kana) return [];
  const forms: CandidateForm[] = [];
  const seen = new Set<string>();
  const add = (surface: string, reading: string) => {
    if (!surface || !reading) return;
    const key = surface + "|" + reading;
    if (seen.has(key)) return;
    seen.add(key);
    forms.push({ kanji: surface, kana: reading });
  };
  // いい/よい: いい -> よくない, よかった; 良い(いい) -> 良くない.
  let kanjiStem: string;
  let kanaStem: string;
  if (kana.endsWith("いい")) {
    kanaStem = kana.slice(0, -2) + "よ";
    kanjiStem = kanji.endsWith("いい")
      ? kanji.slice(0, -2) + "よ"
      : kanji.slice(0, -1);
  } else {
    kanjiStem = kanji.slice(0, -1);
    kanaStem = kana.slice(0, -1);
  }
  if (!kanjiStem || !kanaStem) return [];
  for (const [kanjiEnding, kanaEnding] of I_ADJECTIVE_SUFFIXES) {
    add(kanjiStem + kanjiEnding, kanaStem + kanaEnding);
  }
  // よい/いい: よさそう, よすぎる.
  if (kana === "いい" || kana === "よい" || kanji.endsWith("良い")) {
    add("良さそう", "よさそう");
    add("良さそうです", "よさそうです");
    add("良さそうな", "よさそうな");
    add("良さそうに", "よさそうに");
    add("良すぎる", "よすぎる");
    add("良すぎて", "よすぎて");
  }
  return forms;
}

/**
 * Bentuk-bentuk verba yang lazim dipakai di latihan terjemahan
 * (sopan, netral, kausatif, izin, kausatif-pasif) untuk kandidat kanji IME.
 */
export function buildVerbCandidateForms(verb: CandidateVerb): CandidateForm[] {
  const forms: CandidateForm[] = [];
  const seen = new Set<string>();
  const add = (kanji: string, kana: string) => {
    if (!kanji || !kana) return;
    const key = kanji + "|" + kana;
    if (seen.has(key)) return;
    seen.add(key);
    forms.push({ kanji, kana });
  };

  add(verb.kanji, verb.kana);

  const { kanji, kana, type } = verb;

  const addStemEndings = (
    kanjiStem: string,
    kanaStem: string,
    endings: Array<[string, string]>
  ) => {
    for (const [kanjiEnding, kanaEnding] of endings) {
      add(kanjiStem + kanjiEnding, kanaStem + kanaEnding);
    }
  };

  if (type === "Godan") {
    const lastKana = kana.slice(-1);
    const row = GODAN_ROWS[lastKana];
    if (!row) return forms;
    const kanjiStem = kanji.slice(0, -1);
    const kanaStem = kana.slice(0, -1);
    if (lastKana !== kanji.slice(-1)) return forms;

    let te = row.te;
    let ta = row.ta;
    if (kana.endsWith("いく")) {
      // 行く: akhiran いて/いた menjadi って/った.
      te = "って";
      ta = "った";
    }

    addStemEndings(kanjiStem, kanaStem, [
      [row.i, row.i],
      [row.i + "ます", row.i + "ます"],
      [row.i + "ました", row.i + "ました"],
      [row.i + "ません", row.i + "ません"],
      [row.i + "ませんでした", row.i + "ませんでした"],
      [row.i + "ましょう", row.i + "ましょう"],
      [row.i + "ましょうか", row.i + "ましょうか"],
      [row.i + "ませんか", row.i + "ませんか"],
      [row.i + "に", row.i + "に"],
      [row.i + "たい", row.i + "たい"],
      [row.i + "たいです", row.i + "たいです"],
      [row.i + "たくない", row.i + "たくない"],
      [row.i + "たくないです", row.i + "たくないです"],
      [row.i + "たかった", row.i + "たかった"],
      [row.i + "たかったです", row.i + "たかったです"],
      [row.i + "そう", row.i + "そう"],
      [row.i + "そうです", row.i + "そうです"],
      [row.i + "そうな", row.i + "そうな"],
      [row.i + "そうに", row.i + "そうに"],
      [te, te],
      [ta, ta],
      [row.a + "ない", row.a + "ない"],
      [row.a + "なかった", row.a + "なかった"],
      [row.a + "なければ", row.a + "なければ"],
      [row.a + "なくて", row.a + "なくて"],
      [row.a + "ないで", row.a + "ないで"],
      [row.a + "なかったら", row.a + "なかったら"],
      [row.o + "う", row.o + "う"],
      [row.e + "ば", row.e + "ば"],
      [row.e + "る", row.e + "る"],
      [row.e + "ます", row.e + "ます"],
      [row.e + "ました", row.e + "ました"],
      [row.e + "ません", row.e + "ません"],
      [row.e + "ませんでした", row.e + "ませんでした"],
      [row.e + "ましょう", row.e + "ましょう"],
      [row.e + "て", row.e + "て"],
      [row.e + "た", row.e + "た"],
      [row.e + "ない", row.e + "ない"],
      [row.e + "なかった", row.e + "なかった"],
      [row.e + "れば", row.e + "れば"],
      [row.e + "よう", row.e + "よう"],
      [row.a + "れる", row.a + "れる"],
      [row.a + "れます", row.a + "れます"],
      [row.a + "れました", row.a + "れました"],
      [row.a + "れません", row.a + "れません"],
      [row.a + "れませんでした", row.a + "れませんでした"],
      [row.a + "れて", row.a + "れて"],
      [row.a + "れた", row.a + "れた"],
      [row.a + "れない", row.a + "れない"],
      [row.a + "れなかった", row.a + "れなかった"],
      [row.a + "れれば", row.a + "れれば"],
      [row.a + "れよう", row.a + "れよう"],
      [row.a + "れず", row.a + "れず"],
      [row.a + "せる", row.a + "せる"],
      [row.a + "せます", row.a + "せます"],
      [row.a + "せました", row.a + "せました"],
      [row.a + "せて", row.a + "せて"],
      [row.a + "せられる", row.a + "せられる"],
      [row.a + "せられました", row.a + "せられました"],
      [row.a + "せられて", row.a + "せられて"],
    ]);
    addStemEndings(kanjiStem, kanaStem, [
      [row.i + "っぱなし", row.i + "っぱなし"],
      [row.i + "っぽい", row.i + "っぽい"],
      [row.i + "がたい", row.i + "がたい"],
    ]);
    if (lastKana !== "す") {
      // Imperatif godan -る/う/く/... (走れ, 行け); khusus -す (話せ)
      // berisiko bentrok dengan batang kausatif (買わせ) jadi dibiarkan kana.
      addStemEndings(kanjiStem, kanaStem, [[row.e, row.e]]);
      addStemEndings(kanjiStem, kanaStem, [
        [row.a + "される", row.a + "される"],
        [row.a + "されました", row.a + "されました"],
        [row.a + "されて", row.a + "されて"],
      ]);
    }
    return forms;
  }

  if (type === "Ichidan") {
    if (!kana.endsWith("る") || !kanji.endsWith("る")) return forms;
    const kanjiStem = kanji.slice(0, -1);
    const kanaStem = kana.slice(0, -1);
    addStemEndings(kanjiStem, kanaStem, [
      // Batang murni untuk verba majemuk (確かめ忘れた, 食べすぎた).
      ["", ""],
      ["よう", "よう"],
      ["ます", "ます"],
      ["ました", "ました"],
      ["ません", "ません"],
      ["ませんでした", "ませんでした"],
      ["ましょう", "ましょう"],
      ["ましょうか", "ましょうか"],
      ["ませんか", "ませんか"],
      ["に", "に"],
      ["たい", "たい"],
      ["たいです", "たいです"],
      ["たくない", "たくない"],
      ["たくないです", "たくないです"],
      ["たかった", "たかった"],
      ["たかったです", "たかったです"],
      ["そう", "そう"],
      ["そうです", "そうです"],
      ["そうな", "そうな"],
      ["そうに", "そうに"],
      ["て", "て"],
      ["た", "た"],
      ["ない", "ない"],
      ["なかった", "なかった"],
      ["なければ", "なければ"],
      ["なくて", "なくて"],
      ["ないで", "ないで"],
      ["なかったら", "なかったら"],
      ["れば", "れば"],
      ["ろ", "ろ"],
      ["られる", "られる"],
      ["られます", "られます"],
      ["られました", "られました"],
      ["られません", "られません"],
      ["られませんでした", "られませんでした"],
      ["られて", "られて"],
      ["られた", "られた"],
      ["られない", "られない"],
      ["られなかった", "られなかった"],
      ["られれば", "られれば"],
      ["られよう", "られよう"],
      ["られず", "られず"],
      ["させられる", "させられる"],
      ["させられました", "させられました"],
      ["させて", "させて"],
      ["させます", "させます"],
      ["させました", "させました"],
    ]);
    addStemEndings(kanjiStem, kanaStem, [
      ["っぱなし", "っぱなし"],
      ["っぽい", "っぽい"],
      ["がたい", "がたい"],
    ]);
    return forms;
  }

  if (type === "Irregular" && kana.endsWith("する") && kanji.endsWith("する")) {
    const kanjiStem = kanji.slice(0, -2);
    const kanaStem = kana.slice(0, -2);
    addStemEndings(kanjiStem, kanaStem, [
      ["します", "します"],
      ["しました", "しました"],
      ["しません", "しません"],
      ["しませんでした", "しませんでした"],
      ["しましょう", "しましょう"],
      ["しませんか", "しませんか"],
      ["しに", "しに"],
      ["したい", "したい"],
      ["したいです", "したいです"],
      ["したくない", "したくない"],
      ["したかった", "したかった"],
      ["して", "して"],
      ["した", "した"],
      ["しよう", "しよう"],
      ["しない", "しない"],
      ["しなかった", "しなかった"],
      ["しなければ", "しなければ"],
      ["しなくて", "しなくて"],
      ["しないで", "しないで"],
      ["しなかったら", "しなかったら"],
      ["すれば", "すれば"],
      ["しろ", "しろ"],
      ["される", "される"],
      ["されます", "されます"],
      ["されました", "されました"],
      ["されません", "されません"],
      ["されませんでした", "されませんでした"],
      ["されて", "されて"],
      ["された", "された"],
      ["されない", "されない"],
      ["されなかった", "されなかった"],
      ["されれば", "されれば"],
      ["されよう", "されよう"],
      ["されず", "されず"],
      ["させる", "させる"],
      ["させます", "させます"],
      ["させました", "させました"],
      ["させて", "させて"],
      ["させられる", "させられる"],
      ["させられました", "させられました"],
      ["させられて", "させられて"],
    ]);
    addStemEndings(kanjiStem, kanaStem, [
      ["しっぱなし", "しっぱなし"],
      ["しっぽい", "しっぽい"],
      ["しがたい", "しがたい"],
    ]);
    return forms;
  }

  if (type === "Irregular" && kana === "くる" && kanji.endsWith("来る")) {
    const kanjiStem = kanji.slice(0, -2) + "来";
    addStemEndings(kanjiStem, "", [
      ["そう", "きそう"],
      ["そうです", "きそうです"],
      ["そうな", "きそうな"],
      ["そうに", "きそうに"],
      ["ます", "きます"],
      ["ました", "きました"],
      ["ません", "きません"],
      ["ませんでした", "きませんでした"],
      ["たい", "きたい"],
      ["たいです", "きたいです"],
      ["たくない", "きたくない"],
      ["たかった", "きたかった"],
      ["て", "きて"],
      ["た", "きた"],
      ["よう", "こよう"],
      ["ない", "こない"],
      ["なかった", "こなかった"],
      ["なければ", "こなければ"],
      ["なくて", "こなくて"],
      ["ないで", "こないで"],
      ["なかったら", "こなかったら"],
      ["れば", "くれば"],
      ["い", "こい"],
      ["られる", "こられる"],
      ["られます", "こられます"],
      ["られました", "こられました"],
      ["られません", "こられません"],
      ["られませんでした", "こられませんでした"],
      ["られて", "こられて"],
      ["られた", "こられた"],
      ["られない", "こられない"],
      ["られなかった", "こられなかった"],
      ["られれば", "こられれば"],
      ["られよう", "こられよう"],
      ["られず", "こられず"],
      ["させる", "こさせる"],
      ["させます", "こさせます"],
      ["させました", "こさせました"],
      ["させて", "こさせて"],
      ["させられる", "こさせられる"],
      ["させられました", "こさせられました"],
      ["させられて", "こさせられて"],
    ]);
    return forms;
  }

  return forms;
}