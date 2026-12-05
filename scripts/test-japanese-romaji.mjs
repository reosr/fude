#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Module = require("node:module");
const ts = require("typescript");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function loadTypeScriptModule(relativePath) {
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
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const { romanizeJapaneseSource, resolveRomaji } = await loadTypeScriptModule("lib/japanese-romaji.ts");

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
    name: "contoh N3 今度こそ memisahkan partikel penegas",
    source: {
      surface: "今度こそ、試験に合格したい。",
      rubySpans: [
        { start: 0, end: 2, reading: "こんど" },
        { start: 5, end: 7, reading: "しけん" },
        { start: 8, end: 10, reading: "ごうかく" },
      ],
    },
    expected: "kondo koso, shiken ni goukaku shitai.",
  },
  {
    name: "contoh N3 あなたこそ memisahkan partikel dari pronomina",
    source: {
      surface: "あなたこそ、私が探していた人です。",
      rubySpans: [
        { start: 6, end: 7, reading: "わたし" },
        { start: 8, end: 9, reading: "さが" },
        { start: 13, end: 14, reading: "ひと" },
      ],
    },
    expected: "anata koso, watashi ga sagashite ita hito desu.",
  },
  {
    name: "contoh N3 努力こそ memisahkan partikel dari kata benda ber-kanji",
    source: {
      surface: "毎日の小さな努力こそ、大切です。",
      rubySpans: [
        { start: 0, end: 2, reading: "まいにち" },
        { start: 3, end: 4, reading: "ちい" },
        { start: 6, end: 8, reading: "どりょく" },
        { start: 11, end: 13, reading: "たいせつ" },
      ],
    },
    expected: "mainichi no chiisana doryoku koso, taisetsu desu.",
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
];

let failures = 0;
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
