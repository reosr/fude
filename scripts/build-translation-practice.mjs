import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  deriveVerbForms,
  katakanaToHiragana,
  loadVerbMap,
} from "./translation-practice/verb-forms.mjs";
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const bab = Number(process.argv[2] || 48);

let scenarioModule;
try {
  scenarioModule = await import(
    `./translation-practice/bab-${bab}-scenarios.mjs`
  );
} catch (error) {
  if (String(error?.code ?? "").includes("ERR_MODULE_NOT_FOUND")) {
    throw new Error(
      `Bab ${bab} belum punya skenario (scripts/translation-practice/bab-${bab}-scenarios.mjs).`
    );
  }
  throw error;
}

const { bankInfo, scenarios } = scenarioModule;

const SUMIMASEN = { kanji: "すみませんが、", kana: "すみませんが、" };
const ITADAKEMASEN = { kanji: "いただけませんか", kana: "いただけませんか" };
const KUDASAI = { kanji: "ください", kana: "ください" };

function loadChapter(chapterNumber) {
  if (chapterNumber <= 50) {
    const start = Math.floor((chapterNumber - 1) / 10) * 10 + 1;
    const end = start + 9;
    const entries = JSON.parse(
      readFileSync(
        path.join(repoRoot, "data", `bab-chunk-${start}-to-${end}.json`),
        "utf8"
      )
    );
    return entries.find((entry) => Number(entry.bab) === chapterNumber);
  }
  const entries = JSON.parse(
    readFileSync(path.join(repoRoot, "data", "n3-bunpou.json"), "utf8")
  );
  return entries.find((entry) => Number(entry.bab) === chapterNumber - 50);
}

const joinParts = (...parts) => {
  const flat = parts.flat().filter(Boolean);
  return {
    kanji: flat.map((part) => part.kanji).join(""),
    kana: flat.map((part) => part.kana).join(""),
  };
};

const withParticle = (token, particle) => ({
  kanji: token.kanji + particle,
  kana: token.kana + particle,
});

const endSentence = (part) => ({
  kanji: part.kanji + "。",
  kana: part.kana + "。",
});

function buildCausative(sc, forms) {
  const parts = [withParticle(sc.subject, "は")];
  if (sc.adverb) parts.push(sc.adverb);
  if (sc.transitive) {
    parts.push(withParticle(sc.causee, "に"));
    parts.push(withParticle(sc.object, "を"));
  } else {
    parts.push(withParticle(sc.causee, "を"));
    if (sc.place) parts.push(withParticle(sc.place, sc.place.particle ?? ""));
    if (sc.preVerb) parts.push(sc.preVerb);
  }
  parts.push(
    sc.tense === "present"
      ? forms.causativePolitePresent
      : forms.causativePolitePast
  );
  return endSentence(joinParts(parts));
}

function buildPermission(sc, forms, includeApology) {
  const parts = [];
  if (includeApology) parts.push(SUMIMASEN);
  if (sc.sentenceAdverb) {
    parts.push(sc.sentenceAdverb);
    if (sc.sentenceAdverb.comma) parts.push({ kanji: "、", kana: "、" });
  }
  if (sc.object) {
    parts.push(withParticle(sc.object, sc.objectParticle ?? "を"));
  }
  if (sc.place) {
    parts.push(withParticle(sc.place, sc.place.particle ?? "に"));
  }
  if (sc.meParticle) parts.push(withParticle(sc.me, "に"));
  parts.push(forms.causativeTe);
  parts.push(sc.form === "kudasai" ? KUDASAI : ITADAKEMASEN);
  return endSentence(joinParts(parts));
}

function buildPassive(sc, forms, useShort) {
  const parts = [
    withParticle(sc.sufferer, "は"),
    withParticle(sc.agent, "に"),
  ];
  if (sc.adverbAfterAgent) {
    parts.push(withParticle(sc.adverbAfterAgent, sc.adverbAfterAgent.particle ?? ""));
  }
  if (sc.object) {
    parts.push(withParticle(sc.object, sc.objectParticle ?? "を"));
    if (sc.durationAfterObject) parts.push(sc.durationAfterObject);
  }
  if (sc.place) parts.push(withParticle(sc.place, sc.place.particle ?? "に"));
  const shortPast = forms.causativePassiveShortPolitePast;
  parts.push(
    useShort && shortPast ? shortPast : forms.causativePassivePolitePast
  );
  return endSentence(joinParts(parts));
}

function buildSentence(sc, forms, options = {}) {
  if (sc.kind === "causative") return buildCausative(sc, forms);
  if (sc.kind === "permission") {
    return buildPermission(sc, forms, Boolean(options.includeApology));
  }
  return buildPassive(sc, forms, options.useShort !== false);
}

function collectKeyVocab(sc, forms) {
  const tokens = [];
  const push = (token) => {
    if (!token) return;
    tokens.push({
      kanji: token.kanji,
      kana: token.kana,
      meaning: token.id,
    });
  };

  if (sc.kind === "causative") {
    push(sc.subject);
    if (sc.adverb) push(sc.adverb);
    push(sc.causee);
    push(sc.object);
    if (sc.place) push(sc.place);
    if (sc.preVerb) push(sc.preVerb);
  } else if (sc.kind === "permission") {
    if (sc.sentenceAdverb) push(sc.sentenceAdverb);
    push(sc.object);
    if (sc.place) push(sc.place);
    if (sc.meParticle) push(sc.me);
  } else {
    push(sc.sufferer);
    push(sc.agent);
    if (sc.adverbAfterAgent) push(sc.adverbAfterAgent);
    push(sc.object);
    if (sc.durationAfterObject) push(sc.durationAfterObject);
    if (sc.place) push(sc.place);
  }

  tokens.push({
    kanji: sc.verb,
    kana: forms.source.kana,
    meaning: sc.verbId,
  });

  const seen = new Set();
  return tokens.filter((item) => {
    const key = item.kanji + "|" + item.kana;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function causativeRule(verbEntry, forms) {
  const base = `${verbEntry.kanji}（${verbEntry.kana}）`;
  const result = `${forms.causative.kanji}（${forms.causative.kana}）`;
  if (forms.source.type === "Godan") {
    return `Kausatif Godan: akhiran baris あ + せる. ${base} → ${result}.`;
  }
  if (forms.source.type === "Ichidan") {
    return `Kausatif Ichidan: buang る lalu + させる. ${base} → ${result}.`;
  }
  if (verbEntry.kanji === "来る") {
    return `Kausatif 来る: 来る → ${result}.`;
  }
  return `Kausatif 〜する: する → させる. ${base} → ${result}.`;
}

function buildHints(sc, keyVocab, forms, verbEntry) {
  let patternHint;
  if (sc.kind === "causative") {
    const tenseLabel = sc.tense === "present" ? "non-lampau" : "lampau";
    const tenseForm =
      sc.tense === "present"
        ? forms.causativePolitePresent
        : forms.causativePolitePast;
    const roles = sc.transitive
      ? "penyuruh + は, yang disuruh + に, objek + を, lalu V kausatif"
      : "penyuruh + は, yang disuruh + を, lalu V kausatif";
    patternHint =
      `${causativeRule(verbEntry, forms)} Bentuk sopan ${tenseLabel}: ${tenseForm.kanji}. ` +
      `Susunan: ${roles}.`;
  } else if (sc.kind === "permission") {
    const politeEnd = sc.form === "kudasai" ? "ください" : "いただけませんか";
    const rule = causativeRule(verbEntry, forms);
    if (sc.form === "kudasai") {
      patternHint =
        `${rule} Bentuk て: ${forms.causativeTe.kanji}. Pola permintaan izin langsung: V kausatif + て + ください.` +
        (sc.meParticle ? " Sebutkan diri sendiri dengan 私に sebelum verba." : "") +
        (sc.objectParticle === "は" ? " Jadikan objek sebagai topik dengan は." : "");
    } else {
      patternHint =
        `${rule} Bentuk て: ${forms.causativeTe.kanji}. Pola permintaan izin sopan: V kausatif + て + ${politeEnd}.` +
        (sc.leadingApology ? " Awali dengan すみませんが、." : "");
    }
  } else {
    const short = forms.causativePassiveShort;
    const shortPast = forms.causativePassiveShortPolitePast;
    const fullPast = forms.causativePassivePolitePast;
    const base = `${verbEntry.kanji}（${verbEntry.kana}）`;
    let rule;
    let target;
    if (short && shortPast) {
      rule =
        `Kausatif-pasif bentuk pendek Godan: akhiran baris あ + される. ` +
        `${base} → ${short.kanji}（${short.kana}）.`;
      target = shortPast;
    } else if (forms.source.type === "Ichidan") {
      rule =
        `Kausatif-pasif Ichidan: buang る lalu + させられる. ` +
        `${base} → ${forms.causativePassive.kanji}（${forms.causativePassive.kana}）.`;
      target = fullPast;
    } else if (verbEntry.kanji === "来る") {
      rule = `Kausatif-pasif 来る: 来る → ${forms.causativePassive.kanji}.`;
      target = fullPast;
    } else {
      rule =
        `Kausatif-pasif 〜する: する → させられる. ` +
        `${base} → ${forms.causativePassive.kanji}（${forms.causativePassive.kana}）.`;
      target = fullPast;
    }
    patternHint =
      `${rule} Bentuk sopan lampau: ${target.kanji}. ` +
      "Susunan: pihak yang dipaksa + は, pihak yang memaksa + に, lalu V kausatif-pasif.";
  }

  const vocabText = keyVocab
    .map((item) =>
      item.kanji === item.kana
        ? `${item.kanji} = ${item.meaning}`
        : `${item.kanji} (${item.kana}) = ${item.meaning}`
    )
    .join("; ");

  return [
    { level: 1, kind: "vocabulary", text: "Kata kunci: " + vocabText + "." },
    { level: 2, kind: "pattern", text: patternHint },
  ];
}

function normalizedKey(value) {
  return value.replace(/[\s。、！？!?.,]/g, "");
}

function buildAccepted(sc, forms, main) {
  const sentences = [];
  const addSentence = (sentence) => {
    if (!sentence) return;
    sentences.push(sentence.kanji);
    sentences.push(sentence.kana);
    sentences.push(katakanaToHiragana(sentence.kana));
  };

  // Utama lebih dulu supaya tetap menjadi answer.
  addSentence(main);

  if (sc.kind === "causative") {
    // Varian kana/hiragana dari kalimat utama sudah ditambahkan di atas.
  } else if (sc.kind === "permission") {
    if (sc.form === "itadakemasen") {
      // Utama dan varian tanpa/dengan すみませんが、keduanya sah.
      addSentence(
        buildSentence(sc, forms, { includeApology: !sc.leadingApology })
      );
    } else {
      const withKanjiKudasai = main.kanji.replace("ください", "下さい");
      const withKanaKudasai = main.kana.replace("ください", "下さい");
      if (withKanjiKudasai !== main.kanji) sentences.push(withKanjiKudasai);
      if (withKanaKudasai !== main.kana) sentences.push(withKanaKudasai);
    }
  } else if (sc.kind === "passive") {
    if (forms.causativePassiveShort) {
      // Tambahkan bentuk penuh (V させられる) sebagai alternatif bentuk pendek.
      const full = buildPassive(sc, forms, false);
      addSentence(full);
      const short = buildPassive(sc, forms, true);
      if (short.kanji !== main.kanji) addSentence(short);
    }
  }

  const seen = new Set([normalizedKey(main.kanji)]);
  const accepted = [];
  for (const candidate of sentences) {
    const key = normalizedKey(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    accepted.push(candidate);
  }
  return accepted;
}

function stripRubyText(value) {
  return String(value ?? "")
    .replace(/<rt>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .trim();
}

function writeBankFile(bank, questionCount) {
  const outputDir = path.join(repoRoot, "data", "translation-practice");
  mkdirSync(outputDir, { recursive: true });
  const outputFile = path.join(outputDir, `bab-${bank.bab}.json`);
  writeFileSync(outputFile, JSON.stringify(bank, null, 2) + "\n", "utf8");

  const indexBabs = readdirSync(outputDir)
    .map((name) => /^bab-(\d+)\.json$/.exec(name))
    .filter(Boolean)
    .map((match) => Number(match[1]))
    .filter((value) => Number.isInteger(value))
    .sort((a, b) => a - b);
  const summaries = indexBabs.map((indexBab) => {
    if (indexBab === bank.bab) {
      return {
        bab: bank.bab,
        level: bank.level,
        title: bank.title,
        questionCount,
      };
    }
    const other = JSON.parse(
      readFileSync(path.join(outputDir, `bab-${indexBab}.json`), "utf8")
    );
    return {
      bab: indexBab,
      level: other.level,
      title: other.title,
      questionCount: other.summary?.questionCount ?? other.questions?.length ?? 0,
    };
  });
  writeFileSync(
    path.join(outputDir, "index.json"),
    JSON.stringify({ babs: indexBabs, summaries }, null, 2) + "\n",
    "utf8"
  );

  console.log(
    `Bank bab ${bank.bab} ditulis: ${path.relative(repoRoot, outputFile)} (${questionCount} soal)`
  );
  console.log("Rincian per pola:", bank.summary.byPattern);
}

function buildGenericBank(module) {
  const chapter = loadChapter(bab);
  if (!chapter) {
    throw new Error("Bab " + bab + " tidak ditemukan di data materi.");
  }
  const info = module.bankInfo;
  if (!info || !Array.isArray(info.patterns)) {
    throw new Error("bankInfo.patterns wajib ada.");
  }
  if (!Array.isArray(module.questions)) {
    throw new Error("questions wajib berupa array.");
  }

  const vocabChapter =
    !(chapter.grammar?.length) && Array.isArray(chapter.vocabLessons);
  const sourceOf = (index) =>
    vocabChapter ? chapter.vocabLessons[index] : chapter.grammar?.[index];
  const patternDefinitions = info.patterns.map((pattern) => {
    const source = sourceOf(pattern.grammarIndex);
    if (!source) {
      throw new Error(
        `Pola ${pattern.key} merujuk indeks ${pattern.grammarIndex} yang tidak ada.`
      );
    }
    return {
      key: pattern.key,
      label: pattern.label,
      grammarIndex: pattern.grammarIndex,
      sourcePattern: vocabChapter ? source.title : source.pattern,
    };
  });
  const patternMap = new Map(
    patternDefinitions.map((pattern) => [pattern.key, pattern])
  );

  const questions = module.questions.map((spec, index) => {
    const patternDef = patternMap.get(spec.patternKey);
    if (!patternDef) {
      throw new Error(
        `Soal ${index + 1} memakai patternKey tidak terdaftar: ${spec.patternKey}`
      );
    }
    const source = sourceOf(patternDef.grammarIndex);
    const keyVocab = Array.isArray(spec.keyVocab) ? spec.keyVocab : [];

    const vocabHint =
      spec.vocabHint ??
      "Kata kunci: " +
        keyVocab
          .map((item) =>
            item.kanji === item.kana
              ? `${item.kanji} = ${item.meaning}`
              : `${item.kanji} (${item.kana}) = ${item.meaning}`
          )
          .join("; ") +
        ".";

    let patternText = spec.patternHint?.trim() ?? "";
    if (!patternText) {
      const answerNorm = normalizedKey(spec.answer);
      if (vocabChapter) {
        const formula = stripRubyText(source.sentencePatterns?.[0]?.formula);
        const fallback = stripRubyText(source.explanation || source.title);
        const base = formula || fallback;
        const leaks =
          answerNorm.length >= 5 && normalizedKey(base).includes(answerNorm);
        patternText = leaks ? stripRubyText(source.title) : base;
        if (patternText.length > 360) {
          patternText = patternText.slice(0, 357).trimEnd() + "...";
        }
      } else {
        const base = [stripRubyText(source.pattern), stripRubyText(source.formula)]
          .filter(Boolean)
          .join(". ");
        const leaks =
          answerNorm.length >= 5 &&
          normalizedKey(base).includes(answerNorm);
        patternText = leaks
          ? stripRubyText(source.pattern) +
            (source.meaning ? " — " + stripRubyText(source.meaning) : "")
          : base;
      }
    }

    const hints = spec.hints ?? [
      { level: 1, kind: "vocabulary", text: vocabHint },
      { level: 2, kind: "pattern", text: patternText },
    ];

    const accepted = [];
    const seen = new Set([normalizedKey(spec.answer)]);
    for (const candidate of [spec.kana, ...(spec.accepted ?? [])]) {
      if (!candidate) continue;
      const key = normalizedKey(candidate);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      accepted.push(candidate);
    }

    return {
      id: `b${bab}-${String(index + 1).padStart(3, "0")}`,
      patternKey: spec.patternKey,
      prompt: spec.prompt,
      answer: spec.answer,
      accepted,
      hints,
      keyVocab,
      ...(spec.meta ? { meta: spec.meta } : {}),
    };
  });

  const summaryByPattern = {};
  for (const pattern of patternDefinitions) {
    summaryByPattern[pattern.key] = questions.filter(
      (question) => question.patternKey === pattern.key
    ).length;
  }

  const bank = {
    schemaVersion: 1,
    level: chapter.level ?? info.level,
    bab,
    title: chapter.title ?? info.title,
    summary: {
      questionCount: questions.length,
      byPattern: summaryByPattern,
    },
    patterns: patternDefinitions,
    questions,
  };
  writeBankFile(bank, questions.length);
}

if (Array.isArray(scenarioModule.questions)) {
  buildGenericBank(scenarioModule);
  process.exit(0);
}

const verbMap = loadVerbMap(repoRoot);
const chapter = loadChapter(bab);
if (!chapter) throw new Error("Bab " + bab + " tidak ditemukan di data materi.");

const patternDefinitions = bankInfo.patterns.map((pattern) => {
  const sourceGrammar = chapter.grammar?.[pattern.grammarIndex];
  if (!sourceGrammar) {
    throw new Error(
      `Pola ${pattern.key} merujuk grammarIndex ${pattern.grammarIndex} yang tidak ada.`
    );
  }
  return {
    ...pattern,
    sourcePattern: sourceGrammar.pattern,
  };
});

const patternKeyToDefinition = new Map(
  patternDefinitions.map((pattern) => [pattern.key, pattern])
);

const orderedScenarios = [];
const maxLength = Math.max(
  scenarios.causative.length,
  scenarios.permission.length,
  scenarios.passive.length
);
for (let i = 0; i < maxLength; i++) {
  for (const group of [
    scenarios.causative,
    scenarios.permission,
    scenarios.passive,
  ]) {
    if (group[i]) orderedScenarios.push(group[i]);
  }
}

const questions = orderedScenarios.map((sc, index) => {
  const patternDef = [...patternKeyToDefinition.values()].find((pattern) => {
    if (sc.kind === "causative") return pattern.key === "causative";
    if (sc.kind === "permission") return pattern.key === "permission";
    return pattern.key === "passive";
  });
  if (!patternDef) throw new Error("Pola tidak dikenal untuk skenario: " + sc.kind);

  const verbEntry = verbMap.get(sc.verb);
  if (!verbEntry) {
    throw new Error("Verba tidak ditemukan di kamus-kerja.json: " + sc.verb);
  }
  const forms = deriveVerbForms(verbEntry);

  let main;
  if (sc.kind === "causative") {
    main = buildSentence(sc, forms);
  } else if (sc.kind === "permission") {
    main = buildSentence(sc, forms, {
      includeApology: Boolean(sc.leadingApology),
    });
  } else {
    main = buildSentence(sc, forms, {
      useShort: Boolean(forms.causativePassiveShort),
    });
  }

  const keyVocab = collectKeyVocab(sc, forms);
  const hints = buildHints(sc, keyVocab, forms, verbEntry);
  const accepted = buildAccepted(sc, forms, main);

  return {
    id: `b${bab}-${String(index + 1).padStart(3, "0")}`,
    patternKey: patternDef.key,
    prompt: sc.prompt,
    answer: main.kanji,
    accepted,
    hints,
    keyVocab,
    meta: {
      template:
        sc.kind === "causative"
          ? `causative-${sc.transitive ? "transitive" : "intransitive"}-${sc.tense}`
          : sc.kind === "permission"
            ? `permission-${sc.form}`
            : "causative-passive",
      verb: sc.verb,
      verbType: forms.source.type,
      transitivity: forms.source.transitivity,
      ...(sc.tense ? { tense: sc.tense } : {}),
      ...(sc.form ? { form: sc.form } : {}),
    },
  };
});

const summaryByPattern = {};
for (const pattern of patternDefinitions) {
  summaryByPattern[pattern.key] = questions.filter(
    (question) => question.patternKey === pattern.key
  ).length;
}

const bank = {
  schemaVersion: 1,
  level: chapter.level ?? bankInfo.level,
  bab,
  title: chapter.title ?? bankInfo.title,
  summary: {
    questionCount: questions.length,
    byPattern: summaryByPattern,
  },
  patterns: patternDefinitions,
  questions,
};

const outputDir = path.join(repoRoot, "data", "translation-practice");
mkdirSync(outputDir, { recursive: true });
const outputFile = path.join(outputDir, `bab-${bab}.json`);
writeFileSync(outputFile, JSON.stringify(bank, null, 2) + "\n", "utf8");

const indexBabs = readdirSync(outputDir)
  .map((name) => /^bab-(\d+)\.json$/.exec(name))
  .filter(Boolean)
  .map((match) => Number(match[1]))
  .filter((value) => Number.isInteger(value))
  .sort((a, b) => a - b);
writeFileSync(
  path.join(outputDir, "index.json"),
  JSON.stringify({ babs: indexBabs }, null, 2) + "\n",
  "utf8"
);

console.log(
  `Bank bab ${bab} ditulis: ${path.relative(repoRoot, outputFile)} (${questions.length} soal)`
);
console.log("Rincian per pola:", summaryByPattern);
