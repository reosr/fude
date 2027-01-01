#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Module = require("node:module");
const ts = require("typescript");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function loadTypeScriptModule(relativePath, customRequire = undefined) {
  const filename = path.join(ROOT, relativePath);
  const source = await readFile(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  });
  const errors = (compiled.diagnostics ?? []).filter(
    (item) => item.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length) {
    throw new Error(errors.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"));
  }

  const loaded = new Module(filename);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (specifier) => {
    const result = customRequire?.(specifier);
    if (result?.found) return result.value;
    return originalRequire(specifier);
  };
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const { romanizeJapaneseSource, resolveRomaji } = await loadTypeScriptModule("lib/japanese-romaji.ts");
const readingIndex = JSON.parse(
  await readFile(path.join(ROOT, "data", "japanese-reading-index.json"), "utf8"),
);
const japaneseText = await loadTypeScriptModule(
  "lib/japanese-text.ts",
  (specifier) => specifier === "@/data/japanese-reading-index.json"
    ? { found: true, value: readingIndex }
    : { found: false },
);
const { GRAMMAR_ROMAJI_WORDS } = await loadTypeScriptModule("lib/grammar-romaji-data.ts");

function createSourceFromReadingIndex(surface) {
  const segments = japaneseText.segmentTextByReadingIndex(surface);
  const rubySpans = [];
  let cursor = 0;

  for (const segment of segments) {
    const start = cursor;
    cursor += segment.text.length;
    if (segment.reading) {
      rubySpans.push({ start, end: cursor, reading: segment.reading });
    }
  }

  return { surface, rubySpans };
}


const tests = [
  {
    name: "分かりません tidak terpecah menjadi wa + karimasen",
    source: { surface: "分かりません", rubySpans: [{ start: 0, end: 1, reading: "わ" }] },
    expected: "wakarimasen",
  },
  {
    name: "は sebagai partikel dibaca wa",
    source: {
      surface: "私は学生です",
      rubySpans: [
        { start: 0, end: 1, reading: "わたし" },
        { start: 2, end: 4, reading: "がくせい" },
      ],
    },
    expected: "watashi wa gakusei desu",
  },
  {
    name: "こそ sebagai partikel penegas dipisah dari kata benda ber-kanji",
    source: {
      surface: "私こそ学生です",
      rubySpans: [
        { start: 0, end: 1, reading: "わたし" },
        { start: 3, end: 5, reading: "がくせい" },
      ],
    },
    expected: "watashi koso gakusei desu",
  },
  {
    name: "こそ tetap dipisah setelah kata benda yang berfurigana",
    source: {
      surface: "先生こそ必要です",
      rubySpans: [
        { start: 0, end: 2, reading: "せんせい" },
        { start: 4, end: 6, reading: "ひつよう" },
      ],
    },
    expected: "sensei koso hitsuyou desu",
  },
  {
    name: "に際して memisahkan partikel に dari ungkapan 際して",
    source: {
      surface: "卒業に際して",
      rubySpans: [
        { start: 0, end: 2, reading: "そつぎょう" },
        { start: 3, end: 4, reading: "さい" },
      ],
    },
    expected: "sotsugyou ni saishite",
  },
  {
    name: "にあたって memisahkan partikel に dari ungkapan あたって",
    source: {
      surface: "始めるにあたって",
      rubySpans: [{ start: 0, end: 1, reading: "はじ" }],
    },
    expected: "hajimeru ni atatte",
  },
  {
    name: "にかかわらず tidak memecah かかわらず menjadi tiga bagian",
    source: { surface: "にかかわらず", rubySpans: [] },
    expected: "ni kakawarazu",
  },
  {
    name: "nomina + すると memisahkan verba する dan partikel kutipan と",
    source: {
      surface: "出張すると",
      rubySpans: [{ start: 0, end: 2, reading: "しゅっちょう" }],
    },
    expected: "shucchou suru to",
  },
  {
    name: "〜てはいけない membaca は sebagai partikel wa",
    source: {
      surface: "吸ってはいけない",
      rubySpans: [{ start: 0, end: 1, reading: "す" }],
    },
    expected: "sutte wa ikenai",
  },
  {
    name: "〜てはなりません membaca は sebagai partikel wa",
    source: {
      surface: "食べてはなりません",
      rubySpans: [{ start: 0, end: 1, reading: "た" }],
    },
    expected: "tabete wa narimasen",
  },
  {
    name: "〜てはいけません memisahkan は dari はいけません",
    source: {
      surface: "触ってはいけません",
      rubySpans: [{ start: 0, end: 1, reading: "さわ" }],
    },
    expected: "sawatte wa ikemasen",
  },
  {
    name: "を sebagai partikel dibaca o",
    source: {
      surface: "私は本を読みます",
      rubySpans: [
        { start: 0, end: 1, reading: "わたし" },
        { start: 2, end: 3, reading: "ほん" },
        { start: 4, end: 5, reading: "よ" },
      ],
    },
    expected: "watashi wa hon o yomimasu",
  },
  {
    name: "へ sebagai partikel arah dibaca e",
    source: {
      surface: "学校へ行きます",
      rubySpans: [
        { start: 0, end: 2, reading: "がっこう" },
        { start: 3, end: 4, reading: "い" },
      ],
    },
    expected: "gakkou e ikimasu",
  },
  {
    name: "spasi setelah tanda kutip penutup tetap ada sebelum partikel",
    source: {
      surface: "「禁煙」は",
      rubySpans: [{ start: 1, end: 3, reading: "きんえん" }],
    },
    expected: "\"kin'en\" wa",
  },
  {
    name: "ようこそ tetap menjadi satu kata, bukan you koso",
    source: { surface: "ようこそ", rubySpans: [] },
    expected: "youkoso",
  },
  {
    name: "だからこそ memisahkan koso dari kata penghubung",
    source: {
      surface: "だからこそ必要です",
      rubySpans: [{ start: 5, end: 7, reading: "ひつよう" }],
    },
    expected: "dakara koso hitsuyou desu",
  },
  {
    name: "こんにちは memakai ejaan sapaan konvensional",
    source: { surface: "こんにちは", rubySpans: [] },
    expected: "konnichiwa",
  },
  {
    name: "分かりやすくない mempertahankan satu akar verba",
    source: {
      surface: "この説明は分かりやすくないです。",
      rubySpans: [
        { start: 2, end: 4, reading: "せつめい" },
        { start: 5, end: 6, reading: "わ" },
      ],
    },
    expected: "kono setsumei wa wakariyasukunai desu.",
  },
  {
    name: "分かりにくかった mempertahankan satu akar verba",
    source: {
      surface: "この説明は分かりにくかったです。",
      rubySpans: [
        { start: 2, end: 4, reading: "せつめい" },
        { start: 5, end: 6, reading: "わ" },
      ],
    },
    expected: "kono setsumei wa wakarinikukatta desu.",
  },
  {
    name: "分かりやすく dengan ruby sebagian tetap satu kata",
    source: {
      surface: "分かりやすく説明します",
      rubySpans: [
        { start: 0, end: 1, reading: "わ" },
        { start: 6, end: 8, reading: "せつめい" },
      ],
    },
    expected: "wakariyasuku setsumei shimasu",
  },
  {
    name: "勉強しやすい menyatukan batang verba dan sufiks",
    source: {
      surface: "勉強しやすいです",
      rubySpans: [{ start: 0, end: 2, reading: "べんきょう" }],
    },
    expected: "benkyou shiyasui desu",
  },
];

const corpusRegressionTests = [
  {
    name: "母は keeps haha and separates the wa particle",
    surface: "母は先生から花をもらいました。",
    expected: "haha wa sensei kara hana o moraimashita.",
  },
  {
    name: "駅へ separates the directional particle as e",
    surface: "駅へ行きます。",
    expected: "eki e ikimasu.",
  },
  {
    name: "読み方 uses the explicit kata reading rather than kanji",
    source: {
      surface: "読み方",
      rubySpans: [
        { start: 0, end: 1, reading: "よ" },
        { start: 2, end: 3, reading: "かた" },
      ],
    },
    expected: "yomikata",
  },
  {
    name: "〜ずにはいられませんでした keeps は as the wa particle",
    surface: "その話を聞いて、笑わずにはいられませんでした。",
    expected: "sono hanashi o kiite, warawazu ni wa iraremasen deshita.",
  },
  {
    name: "〜ずにはいられない keeps は separate after に",
    surface: "困っている人を見ると、助けずにはいられない。",
    expected: "komatte iru hito o miru to, tasukezu ni wa irarenai.",
  },
  {
    name: "思い出さずにはいられない keeps the wa particle",
    surface: "その映画を見ると、昔のことを思い出さずにはいられない。",
    expected: "sono eiga o miru to, mukashi no koto o omoidasazu ni wa irarenai.",
  },
  {
    name: "忘れて uses わすれて and not a corrupted reading",
    surface: "彼は研究に熱中して、時間を忘れてしまった。",
    expected: "kare wa kenkyuu ni netchuu shite, jikan o wasurete shimatta.",
  },
  {
    name: "基づいて stays as one verb form",
    surface: "この小説は作者の経験に基づいて書かれている。",
    expected: "kono shousetsu wa sakusha no keiken ni motozuite kakarete iru.",
  },
  {
    name: "いるんですね keeps the explanatory ん separate",
    surface: "毎日練習しているんですね。発音が自然なわけです。",
    expected: "mainichi renshuu shite irun desu ne. hatsuon ga shizen na wake desu.",
  },
  {
    name: "かまいません remains one word",
    surface: "この部屋では、日本語で話してもかまいません。",
    expected: "kono heya de wa, nihongo de hanashite mo kamaimasen.",
  },
  {
    name: "海外でも preserves the boundary after 海外",
    surface: "この会社は海外でも商品を販売している。",
    expected: "kono kaisha wa kaigai demo shouhin o hanbai shite iru.",
  },
  {
    name: "近いホテル keeps the adjective and noun separate",
    surface: "出張のときは、駅に近いホテルに宿泊することが多い。",
    expected: "shucchou no toki wa, eki ni chikai hoteru ni shukuhaku suru koto ga ooi.",
  },
  {
    name: "長い間 separates the repeated kana alignment correctly",
    surface: "彼は長い間舞台で演奏を続け、去年引退した。",
    expected: "kare wa nagai aida butai de ensou o tsuzuke, kyonen intai shita.",
  },
  {
    name: "今日中 is one lexical compound in romaji",
    surface: "仕事が多すぎて、今日中にはやり切れない。",
    expected: "shigoto ga oosugite, kyoujuu ni wa yarikirenai.",
  },
  {
    name: "明るさ keeps its lexical reading as one adjective noun",
    surface: "二つの色はよく似ているが、明るさが少し微妙に違う。",
    expected: "futatsu no iro wa yoku nite iru ga, akarusa ga sukoshi bimyou ni chigau.",
  },
  {
    name: "通れません uses the intransitive passage reading",
    surface: "この道路は工事のため、しばらく通れません。",
    expected: "kono douro wa kouji no tame, shibaraku tooremasen.",
  },
  {
    name: "一年を通して reads 通して as tooshite",
    surface: "熱帯の地域では、一年を通して気温が高い。",
    expected: "nettai no chiiki de wa, ichinen o tooshite kion ga takai.",
  },
];


const additionalReadingRegressionTests = [
  ["来る・辞書形", "来る", "kuru"],
  ["来ます・ます形", "来ます", "kimasu"],
  ["来ました・lampau sopan", "来ました", "kimashita"],
  ["来て・て形", "来て", "kite"],
  ["来た・た形", "来た", "kita"],
  ["来ない・negatif", "来ない", "konai"],
  ["来なかった・negatif lampau", "来なかった", "konakatta"],
  ["来れば・ば形", "来れば", "kureba"],
  ["来よう・volisional", "来よう", "koyou"],
  ["来られる・potensial/pasif", "来られる", "korareru"],
  ["来させる・kausatif", "来させる", "kosaseru"],
  ["来させられる・kausatif pasif", "来させられる", "kosaserareru"],
  ["来ませんでした・negatif lampau sopan", "来ませんでした", "kimasen deshita"],
  ["五百円の数字を単位と分けて読む", "五百円", "gohyaku en"],
  ["止まっていますの正しい読み", "止まっています", "tomatte imasu"],
  ["動いていますの正しい読み", "動いています", "ugoite imasu"],
  ["閉めましたの他動詞の読み", "閉めました", "shimemashita"],
  ["閉まりましたの自動詞の読み", "閉まりました", "shimarimashita"],
  ["八十点の数字の読み", "八十", "hachijuu"],
  ["積んでいますの正しい読み", "積んでいます", "tsunde imasu"],
];
for (const [name, surface, expected] of additionalReadingRegressionTests) {
  tests.push({
    name,
    source: createSourceFromReadingIndex(surface),
    expected,
  });
}

for (const test of corpusRegressionTests) {
  tests.push({
    name: test.name,
    source: test.source ?? createSourceFromReadingIndex(test.surface),
    expected: test.expected,
  });
}

let failures = 0;
const expectedKuruSteps = [[0, "kimasu→"], [4, "ki→"], [6, "kite"]];
if (JSON.stringify(GRAMMAR_ROMAJI_WORDS["来ます→来→来て"]) !== JSON.stringify(expectedKuruSteps)) {
  failures += 1;
  console.error("FAIL: 来る group conjugation formula keeps each step separate");
  console.error("  expected:", JSON.stringify(expectedKuruSteps));
  console.error("  actual:  ", JSON.stringify(GRAMMAR_ROMAJI_WORDS["来ます→来→来て"]));
} else {
  console.log("PASS: 来る group conjugation formula keeps each step separate");
}
const adjectiveNotation = japaneseText.formatGrammarNotation("KS-い + KS-な");
if (adjectiveNotation !== "kata sifat -い + kata sifat -な") {
  failures += 1;
  console.error("FAIL: KS notation is expanded into clear Indonesian terms");
  console.error("  expected:", "kata sifat -い + kata sifat -な");
  console.error("  actual:  ", adjectiveNotation);
} else {
  console.log("PASS: KS notation is expanded into clear Indonesian terms");
}
for (const test of tests) {
  const actual = romanizeJapaneseSource(test.source);
  if (actual !== test.expected) {
    failures += 1;
    console.error("FAIL:", test.name);
    console.error("  expected:", test.expected);
    console.error("  actual:  ", actual);
  } else {
    console.log("PASS:", test.name);
  }
}

const priorityTests = [
  {
    name: "romaji manual watashi mengalahkan bacaan kamus watakushi",
    explicit: "watashi",
    automatic: "watakushi",
    allowAutomatic: true,
    expected: "watashi",
  },
  {
    name: "romaji otomatis tetap menjadi fallback saat manual kosong",
    explicit: "  ",
    automatic: "kyou wa gakko e ikimasu.",
    allowAutomatic: true,
    expected: "kyou wa gakko e ikimasu.",
  },
  {
    name: "flag penonaktifan otomatis tetap dihormati",
    explicit: undefined,
    automatic: "generated",
    allowAutomatic: false,
    expected: "",
  },
];
for (const test of priorityTests) {
  const actual = resolveRomaji(test.explicit, test.automatic, test.allowAutomatic);
  if (actual !== test.expected) {
    failures += 1;
    console.error("FAIL:", test.name);
    console.error("  expected:", test.expected);
    console.error("  actual:  ", actual);
  } else {
    console.log("PASS:", test.name);
  }
}

if (failures) {
  console.error(`\n${failures} dari ${tests.length + priorityTests.length} tes romaji gagal.`);
  process.exitCode = 1;
} else {
  console.log(`\nSemua ${tests.length + priorityTests.length} tes romaji lulus.`);
}
