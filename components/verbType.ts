// Helper bersama untuk badge tipe kata kerja (Ichidan / Godan / Irregular)

export type VerbForm = {
  name?: string;
  jpName?: string;
  ruby?: string;
  romaji?: string;
};

export type VerbType = "Godan" | "Ichidan" | "Irregular";
export type VerbTransitivity = "transitive" | "intransitive" | "both" | "unreviewed";

export type VerbEntry = {
  kanji: string;
  kana: string;
  type: string;
  jlptLevel?: string;
  transitivity?: string;
  transitivityAuditStatus?: string;
  transitivityPairId?: string;
  transitivityPairRole?: string;
  pairedVerb?: { kanji: string; kana: string };
  transitivityNote?: string;
  forms?: VerbForm[];
};

// Buang tag <ruby>/<rt>/<rp> dan sisakan teks utamanya: "<ruby>食<rt>た</rt></ruby>べます" -> "食べます"
function stripRuby(html: string): string {
  return html
    .replace(/<rt>.*?<\/rt>/gi, "")
    .replace(/<rp>.*?<\/rp>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

type VerbSurfaceForm = { kanji: string; kana: string };

const GODAN_FORM_ROWS: Record<string, { a: string; i: string; e: string; o: string; te: string; ta: string }> = {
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

const HONORIFIC_GODAN_FORMS: Record<string, Partial<Record<"masu" | "te" | "ta" | "nai" | "imperative", string>>> = {
  "くださる": { masu: "くださいます", te: "くださって", ta: "くださった", nai: "くださらない", imperative: "ください" },
  "おっしゃる": { masu: "おっしゃいます", te: "おっしゃって", ta: "おっしゃった", nai: "おっしゃらない", imperative: "おっしゃい" },
  "なさる": { masu: "なさいます", te: "なさって", ta: "なさった", nai: "なさらない", imperative: "なさい" },
  "いらっしゃる": { masu: "いらっしゃいます", te: "いらっしゃって", ta: "いらっしゃった", nai: "いらっしゃらない", imperative: "いらっしゃい" },
};

function buildVerbSurfaceForms(verb: VerbEntry): VerbSurfaceForm[] {
  const forms = new Map<string, VerbSurfaceForm>();
  const add = (kanji: string, kana: string) => {
    if (!kanji || !kana) return;
    forms.set(`${kanji}|${kana}`, { kanji, kana });
  };

  add(verb.kanji, verb.kana);

  const kana = verb.kana;
  const kanji = verb.kanji;

  if (verb.type === "Godan") {
    const last = Array.from(kana).at(-1) ?? "";
    const row = GODAN_FORM_ROWS[last];
    if (row) {
      const kanaStem = kana.slice(0, -1);
      const kanjiStem = kanji.slice(0, -1);
      let masu = kanaStem + row.i + "ます";
      let te = kanaStem + row.te;
      let ta = kanaStem + row.ta;
      let nai = kanaStem + row.a + "ない";
      const potential = kanaStem + row.e + "る";
      const volitional = kanaStem + row.o + "う";
      const conditional = kanaStem + row.e + "ば";
      let imperative = kanaStem + row.e;
      const passive = kanaStem + row.a + "れる";
      const causative = kanaStem + row.a + "せる";

      if (kana === "ある") nai = "ない";
      if (kana.endsWith("いく")) {
        const ikuBase = kana.slice(0, -2);
        te = ikuBase + "いって";
        ta = ikuBase + "いった";
      }

      const honorific = HONORIFIC_GODAN_FORMS[kana];
      if (honorific) {
        masu = honorific.masu ?? masu;
        te = honorific.te ?? te;
        ta = honorific.ta ?? ta;
        nai = honorific.nai ?? nai;
        imperative = honorific.imperative ?? imperative;
      }

      const addGodan = (kanjiSuffix: string, kanaSuffix: string) =>
        add(kanjiStem + kanjiSuffix, kanaStem + kanaSuffix);

      if (!honorific) {
        addGodan(row.i + "ます", row.i + "ます");
        addGodan(te.slice(kanaStem.length), te.slice(kanaStem.length));
        add(kanjiStem + te.slice(kanaStem.length) + "いる", te + "いる");
        addGodan(ta.slice(kanaStem.length), ta.slice(kanaStem.length));
        addGodan(row.a + "ない", row.a + "ない");
        addGodan(row.e + "る", row.e + "る");
        addGodan(row.o + "う", row.o + "う");
        addGodan(row.e + "ば", row.e + "ば");
        addGodan(row.e, row.e);
        addGodan(row.a + "れる", row.a + "れる");
        addGodan(row.a + "せる", row.a + "せる");
        addGodan(row.a + "せます", row.a + "せます");
      }

      // Bentuk khusus untuk ある, kata kerja hormat, dan 行く.
      const specialForms: Record<string, string> = {
        masu, te, ta, nai, potential, volitional, conditional, imperative, passive, causative,
        teIru: te + "いる",
        causativeMasu: causative.slice(0, -1) + "ます",
      };
      Object.entries(specialForms).forEach(([name, value]) => {
        const suffix = value.startsWith(kanaStem) ? value.slice(kanaStem.length) : value;
        const kanjiForm = kana === "ある" && name === "nai"
          ? "ない"
          : kanjiStem + suffix;
        add(kanjiForm, value);
      });
    }
  } else if (verb.type === "Ichidan" && kana.endsWith("る")) {
    const kanaStem = kana.slice(0, -1);
    const kanjiStem = kanji.slice(0, -1);
    const endings = [
      ["ます", "ます"], ["て", "て"], ["ている", "ている"], ["た", "た"],
      ["ない", "ない"], ["られる", "られる"], ["よう", "よう"], ["れば", "れば"],
      ["ろ", "ろ"], ["られる", "られる"], ["させる", "させる"], ["させます", "させます"],
    ];
    endings.forEach(([kanjiEnding, kanaEnding]) =>
      add(kanjiStem + kanjiEnding, kanaStem + kanaEnding),
    );
  } else if (verb.type === "Irregular" && kana.endsWith("する")) {
    const kanaStem = kana.slice(0, -2);
    const kanjiStem = kanji.endsWith("する") ? kanji.slice(0, -2) : kanji.slice(0, -2);
    const endings = [
      ["します", "します"], ["して", "して"], ["している", "している"], ["した", "した"],
      ["しない", "しない"], ["できる", "できる"], ["しよう", "しよう"], ["すれば", "すれば"],
      ["しろ", "しろ"], ["される", "される"], ["させる", "させる"], ["させます", "させます"],
    ];
    endings.forEach(([kanjiEnding, kanaEnding]) =>
      add(kanjiStem + kanjiEnding, kanaStem + kanaEnding),
    );
  } else if (verb.type === "Irregular" && kana.endsWith("くる")) {
    const kanaStem = kana.slice(0, -2);
    const kanjiStem = kanji.endsWith("来る")
      ? kanji.slice(0, -2) + "来"
      : kanji.slice(0, -2) + "き";
    const endings = [
      ["ます", "きます"], ["て", "きて"], ["ている", "きている"], ["た", "きた"],
      ["ない", "こない"], ["られる", "こられる"], ["よう", "こよう"], ["れば", "くれば"],
      ["い", "こい"], ["られる", "こられる"], ["させる", "こさせる"], ["させます", "こさせます"],
    ];
    endings.forEach(([kanjiEnding, kanaEnding]) =>
      add(kanjiStem + kanjiEnding, kanaStem + kanaEnding),
    );
  }

  // Ungkapan Minna yang mempertahankan bentuk kata kerja dalam konteks sopan.
  if (verb.kanji === "存じる" && verb.kana === "ぞんじる") {
    add("存じております", "ぞんじております");
  }
  if (verb.kanji === "連絡する" && verb.kana === "れんらくする") {
    add("また連絡します", "またれんらくします");
  }

  // Beberapa daftar kosakata menulis verba sebagai bentuk masu; cocokkan seluruh
  // pasangan ejaan dan bacaan, bukan hanya potongan kana yang bisa homofon.
  return [...forms.values()];
}

// Bentuk masu baku dari kata kerja (dipakai untuk pencocokan bacaan kana).
function getMasuKana(v: VerbEntry): string | null {
  const kana = v.kana;
  if (v.type === "Godan") {
    const honorific = HONORIFIC_GODAN_FORMS[kana];
    if (honorific?.masu) return honorific.masu;
    const last = Array.from(kana).at(-1) ?? "";
    const row = GODAN_FORM_ROWS[last];
    return row ? kana.slice(0, -1) + row.i + "ます" : null;
  }
  if (v.type === "Ichidan" && kana.endsWith("る")) {
    return kana.slice(0, -1) + "ます";
  }
  if (v.type === "Irregular" && kana.endsWith("する")) {
    return kana.slice(0, -2) + "します";
  }
  if (v.type === "Irregular" && kana.endsWith("くる")) {
    return kana.slice(0, -2) + "きます";
  }
  return null;
}

// Ejaan kanji varian atau bentuk sopan yang tidak ada di kamus konjugasi tetapi
// jelas kata kerja. Ditulis eksplisit supaya tidak perlu fallback bacaan longgar
// yang bisa menandai kata biasa sebagai kata kerja.
const KANA_VERB_VARIANTS: Record<string, VerbType> = {
  "下ろす-おろす": "Godan",
  "測る-はかる": "Godan",
  "揚げる-あげる": "Ichidan",
  "混む-こむ": "Godan",
  "煮る-にる": "Ichidan",
  "延ばす-のばす": "Godan",
  "発券する-はっけんする": "Irregular",
  "持って来る-もってくる": "Irregular",
  "混んでいる-こんでいる": "Godan",
  "おります-おります": "Godan",
};

// Bikin peta pencarian tipe verb.
// Kunci yang didaftarkan per kata kerja:
//  - "kanji-kana" pasangan bentuk kamus dan turunannya (teks Minna memakai bentuk masu)
//  - "variant:kanji-kana" untuk ejaan varian di atas
//  - "kanaverb:" + bacaan bentuk kamus/masu, hanya bila tidak ambigu, untuk kosakata
//    yang ditulis tanpa kanji (mis. あります).
// Bentuk turunan seperti imperatif/volisional sengaja tidak dipakai sebagai
// cadangan bacaan karena bisa bentrok dengan kata biasa (あれ = perintah ある, した = する).
export function buildVerbTypeMap(data: VerbEntry[]): Map<string, string> {
  const map = new Map<string, string>();
  const safeKanaTypes = new Map<string, Set<string>>();
  const add = (key: string, type: string) => {
    if (key && !map.has(key)) map.set(key, type);
  };
  const addSafeKana = (kana: string, type: string) => {
    if (!kana) return;
    const types = safeKanaTypes.get(kana) ?? new Set<string>();
    types.add(type);
    safeKanaTypes.set(kana, types);
  };

  data.forEach((v) => {
    // Bentuk kamus dan bentuk turunannya dicocokkan sebagai pasangan tulisan + bacaan.
    buildVerbSurfaceForms(v).forEach((form) => {
      add(`${form.kanji}-${form.kana}`, v.type);
    });

    addSafeKana(v.kana, v.type);
    const masuKana = getMasuKana(v);
    if (masuKana) addSafeKana(masuKana, v.type);

    const masu = (v.forms || []).find((f) =>
      /ます形|masu/i.test(`${f.jpName || ""} ${f.name || ""}`)
    );
    if (masu?.ruby) addSafeKana(stripRuby(masu.ruby), v.type);
  });

  // Cadangan bacaan hanya dipasang bila tidak ada homofon dengan tipe berbeda.
  safeKanaTypes.forEach((types, kana) => {
    if (types.size === 1) add(`kanaverb:${kana}`, Array.from(types)[0]);
  });

  Object.entries(KANA_VERB_VARIANTS).forEach(([pair, type]) => {
    add(`variant:${pair}`, type);
  });

  return map;
}

// Cari tipe verb dari sebuah kosakata. undefined = bukan kata kerja (atau tidak ada di data konjugasi)
export function getVerbType(
  map: Map<string, string>,
  kanji: string,
  kana: string,
  _romaji?: string
): string | undefined {
  const variant = map.get(`variant:${kanji}-${kana}`);
  if (variant) return variant;

  // Kosakata tanpa kanji (mis. あれ, あります): hanya cocokkan bentuk kamus/masu
  // yang memang tidak ambigu, bukan sembarang bentuk turunan.
  if (kanji === kana) return map.get(`kanaverb:${kana}`);

  const exact = map.get(`${kanji}-${kana}`);
  if (exact) return exact;

  // Kanji varian dengan bacaan bentuk masu (mis. 診ます untuk 見る, 片づけます).
  if (kana.endsWith("ます")) return map.get(`kanaverb:${kana}`);

  return undefined;
}

// Metadata transitivitas ditelusuri dengan kombinasi kanji+kana,
// karena satu tulisan kanji dapat memiliki beberapa bacaan dan fungsi.
export function buildVerbTransitivityMap(data: VerbEntry[]): Map<string, VerbTransitivity> {
  const map = new Map<string, VerbTransitivity>();
  data.forEach((verb) => {
    const value = verb.transitivityAuditStatus === "pending_manual_review"
      ? "unreviewed"
      : verb.transitivity ?? "unreviewed";
    map.set(`${verb.kanji}-${verb.kana}`, value as VerbTransitivity);
  });
  return map;
}

export function getVerbTransitivity(
  map: Map<string, VerbTransitivity>,
  kanji: string,
  kana: string
): VerbTransitivity | undefined {
  return map.get(`${kanji}-${kana}`);
}

// Mengambil anggota pasangan transitif/intransitif dari data yang sama.
export function getTransitivityPair<T extends VerbEntry>(data: T[], pairId: string): T[] {
  return data.filter((verb) => verb.transitivityPairId === pairId);
}

// Warna badge per tipe
export function typeBadgeClass(type: string): string {
  const t = (type || "").toLowerCase();
  if (t.includes("ichidan")) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/25";
  if (t.includes("godan")) return "text-sky-400 bg-sky-500/10 border-sky-500/25";
  return "text-[#B8860B] bg-[#B8860B]/10 border-[#B8860B]/25"; // irregular / lainnya
}

// Warna garis aksen kiri per tipe
export function typeAccentClass(type: string): string {
  const t = (type || "").toLowerCase();
  if (t.includes("ichidan")) return "border-l-emerald-500/60";
  if (t.includes("godan")) return "border-l-sky-500/60";
  return "border-l-[#B8860B]/60";
}