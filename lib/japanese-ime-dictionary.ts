import type { ImeEntry } from "./japanese-ime";

export type ImeVocabItem = {
  kanji?: string;
  kana?: string;
  meaning?: string;
  verbType?: string;
};

export type ImeVerbEntry = {
  kanji: string;
  kana: string;
  type: string;
};

const I_ROW_TO_DICTIONARY: Record<string, string> = {
  い: "う",
  き: "く",
  ぎ: "ぐ",
  し: "す",
  ち: "つ",
  に: "ぬ",
  び: "ぶ",
  み: "む",
  り: "る",
};

const ICHIDAN_PREVIOUS = "きぎしじちにひびみりけげせぜてでねへべめれ";
const GODAN_ENDINGS = "うくぐすつぬぶむる";
// Verba berakhiran -る yang tetap Godan walau huruf sebelumnya mirip Ichidan.
const GODAN_RU_EXCEPTIONS = new Set([
  "帰る", "入る", "走る", "知る", "切る", "要る", "散る", "限る", "減る",
  "握る", "混じる", "交じる", "参る", "滑る", "喋る", "焦る", "蹴る",
  "茂る", "湿る", "覆る", "蘇る", "翻る", "巡る", "陥る", "嘲る", "遮る",
]);

/** Jenis verba dari kode pos JMdict (mis. v5r = Godan, v1 = Ichidan). */
function verbTypeFromPos(
  kanji: string,
  kana: string,
  pos: string[] | undefined
): string | undefined {
  for (const code of pos ?? []) {
    if (code.startsWith("v5")) return "Godan";
    if (code.startsWith("v1")) return "Ichidan";
    if (
      code === "vs" ||
      code === "vs-i" ||
      code === "vs-s" ||
      code === "vz"
    ) {
      if (kana.endsWith("する") && kanji.endsWith("する")) return "Irregular";
      continue;
    }
    if (code === "vk") {
      if (kana === "くる" && kanji.endsWith("来る")) return "Irregular";
    }
  }
  return undefined;
}

/** Tebak jenis verba dari bentuk kamus untuk kata yang belum ada di kamus-kerja. */
function inferVerbType(kanji: string, kana: string): string | undefined {
  if (!kanji || !kana) return undefined;
  if (kana.endsWith("ます")) return undefined;
  if (kana.endsWith("する") && kanji.endsWith("する")) return "Irregular";
  if (kana === "くる" && kanji.endsWith("来る")) return "Irregular";
  const last = kana.slice(-1);
  if (!GODAN_ENDINGS.includes(last)) return undefined;
  if (!kanji.endsWith(last)) return undefined;
  if (last === "る") {
    if (GODAN_RU_EXCEPTIONS.has(kanji)) return "Godan";
    const previous = kana.slice(-2, -1);
    return ICHIDAN_PREVIOUS.includes(previous) ? "Ichidan" : "Godan";
  }
  return "Godan";
}

/** Cocokkan kosakata (bentuk kamus/masu) ke entri kamus-kerja. */
export function createVerbLookup(verbs: ImeVerbEntry[]) {
  const byDictionaryForm = new Map<string, ImeVerbEntry>();
  for (const verb of verbs) {
    const key = verb.kanji + "-" + verb.kana;
    if (!byDictionaryForm.has(key)) byDictionaryForm.set(key, verb);
  }

  const tryForm = (kanji: string, kana: string) =>
    byDictionaryForm.get(kanji + "-" + kana);

  return function findBaseVerb(
    kanji: string,
    kana: string
  ): ImeVerbEntry | undefined {
    const exact = tryForm(kanji, kana);
    if (exact) return exact;

    if (kana.endsWith("します") && kanji.endsWith("します")) {
      const suru = tryForm(
        kanji.slice(0, -3) + "する",
        kana.slice(0, -3) + "する"
      );
      if (suru) return suru;
    }

    if (kana.endsWith("ます") && kanji.endsWith("ます")) {
      const kanaStem = kana.slice(0, -2);
      const kanjiStem = kanji.slice(0, -2);
      const lastKana = kanaStem.slice(-1);
      const dictionaryEnd = I_ROW_TO_DICTIONARY[lastKana];
      if (dictionaryEnd && kanjiStem.endsWith(lastKana)) {
        const godan = tryForm(
          kanjiStem.slice(0, -1) + dictionaryEnd,
          kanaStem.slice(0, -1) + dictionaryEnd
        );
        if (godan) return godan;
      }
      const ichidan = tryForm(kanjiStem + "る", kanaStem + "る");
      if (ichidan) return ichidan;
    }

    if (kana === "きます" && kanji === "来ます") {
      const kuru = tryForm("来る", "くる");
      if (kuru) return kuru;
    }

    const inferred = inferVerbType(kanji, kana);
    if (inferred) return { kanji, kana, type: inferred };
    return undefined;
  };
}

function stripRuby(value: string): string {
  return value.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]+>/g, "");
}

export type ImeExtraVocabSources = {
  irodori?: Array<{ vocab?: ImeVocabItem[] }>;
  jlpt?: {
    items?: Array<{
      kanji?: string;
      kana?: string;
      meaningsEn?: string[];
      pos?: string[];
    }>;
  };
  ssw?: Array<{
    vocab?: Array<{ word?: string; reading?: string; meaning?: string }>;
  }>;
  practical?: Array<{
    vocab?: Array<{ word?: string; reading?: string; meaning?: string }>;
  }>;
  lexicon?: {
    entries?: Array<{ word?: string; kana?: string; meaning?: string }>;
  };
  katakana?: {
    items?: Array<{ kanji?: string; kana?: string; meaning?: string }>;
  };
};

/** Kosakata tambahan lintas materi (Irodori, JLPT N3, SSW, praktis, lexicon). */
export function buildExtraImeVocab(
  sources: ImeExtraVocabSources
): ImeVocabItem[] {
  const items: ImeVocabItem[] = [];
  for (const group of sources.irodori ?? []) {
    for (const item of group.vocab ?? []) {
      items.push({ kanji: item.kanji, kana: item.kana, meaning: item.meaning });
    }
  }
  for (const item of sources.jlpt?.items ?? []) {
    items.push({
      kanji: item.kanji,
      kana: item.kana,
      meaning: (item.meaningsEn ?? []).join(", "),
      verbType: verbTypeFromPos(
        (item.kanji ?? "").trim(),
        (item.kana ?? "").trim(),
        item.pos
      ),
    });
  }
  for (const group of sources.ssw ?? []) {
    for (const item of group.vocab ?? []) {
      items.push({
        kanji: stripRuby(item.word ?? ""),
        kana: item.reading,
        meaning: item.meaning,
      });
    }
  }
  for (const group of sources.practical ?? []) {
    for (const item of group.vocab ?? []) {
      items.push({
        kanji: stripRuby(item.word ?? ""),
        kana: item.reading,
        meaning: item.meaning,
      });
    }
  }
  for (const item of sources.lexicon?.entries ?? []) {
    items.push({ kanji: item.word, kana: item.kana, meaning: item.meaning });
  }
  for (const item of sources.katakana?.items ?? []) {
    items.push({ kanji: item.kanji, kana: item.kana, meaning: item.meaning });
  }
  for (const item of COMMON_IME_VOCAB) items.push(item);
  return items;
}

// Kata yang bentrok dengan batang bentuk verba di latihan (mis. 買わせ = かわせ).
const BLOCKED_IME_ENTRIES = new Set(["為替|かわせ"]);

// Kosakata umum yang belum ada di sumber data tetapi sering muncul di bank
// latihan (大会社, 快速電車, 主人).
const COMMON_IME_VOCAB: ImeVocabItem[] = [
  { kanji: "主人", kana: "しゅじん", meaning: "tuan rumah; pemilik" },
  { kanji: "大会社", kana: "おおがいしゃ", meaning: "perusahaan besar" },
  { kanji: "快速", kana: "かいそく", meaning: "cepat" },
  { kanji: "快速電車", kana: "かいそくでんしゃ", meaning: "kereta cepat" },
  { kanji: "風", kana: "ふう", meaning: "gaya; cara" },
  { kanji: "者", kana: "しゃ", meaning: "orang; -er" },
  { kanji: "何台", kana: "なんだい", meaning: "berapa unit" },
  { kanji: "何回", kana: "なんかい", meaning: "berapa kali" },
  { kanji: "北海道", kana: "ほっかいどう", meaning: "Hokkaido" },
  { kanji: "村長", kana: "そんちょう", meaning: "kepala desa" },
  { kanji: "お小遣い", kana: "おこづかい", meaning: "uang saku" },
  { kanji: "お別れ会", kana: "おわかれかい", meaning: "acara perpisahan" },
  { kanji: "莫大な", kana: "ばくだいな", meaning: "sangat besar" },
  { kanji: "一杯", kana: "いっぱい", meaning: "satu gelas; segelas" },
  { kanji: "学費", kana: "がくひ", meaning: "biaya sekolah" },
  { kanji: "チェン", kana: "ちぇん", meaning: "Chen" },
  { kanji: "ジム", kana: "じむ", meaning: "gym" },
  { kanji: "料理法", kana: "りょうりほう", meaning: "cara memasak" },
  { kanji: "古い家", kana: "ふるいえ", meaning: "rumah tua" },
  { kanji: "アンディ", kana: "あんでぃ", meaning: "Andy" },
  { kanji: "リナ", kana: "りな", meaning: "Rina" },
  { kanji: "九時", kana: "くじ", meaning: "jam sembilan" },
  { kanji: "一日中", kana: "いちにちじゅう", meaning: "sepanjang hari" },
  { kanji: "勝手", kana: "かって", meaning: "sesuka hati; seenaknya" },
  { kanji: "あの子", kana: "あのこ", meaning: "anak itu" },
  { kanji: "取り込む", kana: "とりこむ", meaning: "memasukkan; membawa masuk", verbType: "Godan" },
  { kanji: "落ち着く", kana: "おちつく", meaning: "tenang; menetap", verbType: "Godan" },
  { kanji: "お支払い", kana: "おしはらい", meaning: "pembayaran" },
  { kanji: "奈良", kana: "なら", meaning: "Nara" },
  { kanji: "七月", kana: "しちがつ", meaning: "Juli" },
  { kanji: "九日", kana: "ここのか", meaning: "tanggal 9" },
  { kanji: "派手っぽい", kana: "はでっぽい", meaning: "terlalu mencolok" },
  { kanji: "見すぎる", kana: "みすぎる", meaning: "terlalu banyak melihat", verbType: "Ichidan" },
  { kanji: "やり切る", kana: "やりきる", meaning: "menyelesaikan sampai tuntas", verbType: "Godan" },
  { kanji: "アイデア", kana: "あいであ", meaning: "ide" },
  { kanji: "新製品", kana: "しんせいひん", meaning: "produk baru" },
  { kanji: "印象的", kana: "いんしょうてき", meaning: "berkesan" },
  { kanji: "工程", kana: "こうてい", meaning: "tahapan proses" },
  { kanji: "新学期", kana: "しんがっき", meaning: "semester baru" },
  { kanji: "金融危機", kana: "きんゆうきき", meaning: "krisis keuangan" },
  { kanji: "睡眠", kana: "すいみん", meaning: "tidur" },
  { kanji: "見守る", kana: "みまもる", meaning: "mengawasi", verbType: "Godan" },
  { kanji: "苦しむ", kana: "くるしむ", meaning: "menderita", verbType: "Godan" },
  { kanji: "通り過ぎる", kana: "とおりすぎる", meaning: "melewati", verbType: "Ichidan" },
  { kanji: "この子", kana: "このこ", meaning: "anak ini" },
  { kanji: "その場", kana: "そのば", meaning: "tempat itu" },
  { kanji: "ご挨拶", kana: "ごあいさつ", meaning: "salam (hormat)" },
  { kanji: "その子", kana: "そのこ", meaning: "anak itu" },
  { kanji: "どの子", kana: "どのこ", meaning: "anak yang mana" },
  { kanji: "仕事用", kana: "しごとよう", meaning: "untuk kerja" },
  { kanji: "手に入る", kana: "てにはいる", meaning: "didapat", verbType: "Godan" },
  { kanji: "気にする", kana: "きにする", meaning: "peduli", verbType: "Irregular" },
  { kanji: "手渡す", kana: "てわたす", meaning: "menyerahkan", verbType: "Godan" },
  { kanji: "当てはまる", kana: "あてはまる", meaning: "berlaku; cocok", verbType: "Godan" },
  { kanji: "申し込む", kana: "もうしこむ", meaning: "mendaftar", verbType: "Godan" },
  { kanji: "散る", kana: "ちる", meaning: "berguguran", verbType: "Godan" },
  { kanji: "難点", kana: "なんてん", meaning: "kekurangan" },
  { kanji: "汁物", kana: "しるもの", meaning: "makanan berkuah" },
  { kanji: "引き立てる", kana: "ひきたてる", meaning: "menonjolkan", verbType: "Ichidan" },
  { kanji: "組み直す", kana: "くみなおす", meaning: "menyusun ulang", verbType: "Godan" },
  { kanji: "励ます", kana: "はげます", meaning: "menyemangati", verbType: "Godan" },
  { kanji: "茶碗", kana: "ちゃわん", meaning: "mangkuk nasi" },
  { kanji: "各", kana: "かく", meaning: "setiap" },
  { kanji: "ご覧", kana: "ごらん", meaning: "melihat (hormat)" },
  { kanji: "リマインダー", kana: "りまいんだー", meaning: "pengingat" },
  { kanji: "悪天候", kana: "あくてんこう", meaning: "cuaca buruk" },
  { kanji: "言い渡す", kana: "いいわたす", meaning: "menjatuhkan; memerintahkan", verbType: "Godan" },
  { kanji: "立て直す", kana: "たてなおす", meaning: "membangun ulang", verbType: "Godan" },
];

/** Kumpulkan kosakata IME beserta info verba dasar untuk derivasi bentuk. */
export function buildImeDictionaryEntries(params: {
  chapterVocab: ImeVocabItem[];
  keyVocab: ImeVocabItem[];
  dictionaryVocab: ImeVocabItem[];
  verbs: ImeVerbEntry[];
}): ImeEntry[] {
  const findBaseVerb = createVerbLookup(params.verbs);
  const suruByKana = new Map<string, ImeVerbEntry>();
  for (const verb of params.verbs) {
    if (verb.kana.endsWith("する") && !suruByKana.has(verb.kana)) {
      suruByKana.set(verb.kana, verb);
    }
  }
  const seenByKey = new Map<string, ImeEntry>();
  const entries: ImeEntry[] = [];
  const add = (item: ImeVocabItem) => {
    let kanji = (item.kanji ?? "").trim();
    const kana = (item.kana ?? "").trim();
    if (!kanji || !kana) return;
    // Kosakata kana-only する (mis. けがする) ambil kanji dari kamus kerja
    // (怪我する) supaya bentuk けがした -> 怪我した dikenali.
    if (kanji === kana && kana.endsWith("する")) {
      const suru = suruByKana.get(kana);
      if (suru) kanji = suru.kanji;
    }
    const key = kanji + "|" + kana;
    if (BLOCKED_IME_ENTRIES.has(key)) return;
    const existing = seenByKey.get(key);
    if (existing) {
      // Entri awal (mis. keyVocab tanpa info verba) bisa dilengkapi info
      // verba dari kosakata tambahan supaya bentuk konjugasinya ikut.
      if (!existing.baseVerb && item.verbType) {
        existing.baseVerb = { kanji, kana, type: item.verbType };
      }
      return;
    }
    const entry: ImeEntry = {
      kanji,
      kana,
      meaning: (item.meaning ?? "").trim(),
    };
    seenByKey.set(key, entry);
    if (item.verbType) {
      entry.baseVerb = { kanji, kana, type: item.verbType };
    } else {
      const verb = findBaseVerb(kanji, kana);
      if (verb) {
        entry.baseVerb = { kanji: verb.kanji, kana: verb.kana, type: verb.type };
      }
    }
    entries.push(entry);
  };
  for (const item of params.chapterVocab) add(item);
  for (const item of params.keyVocab) {
    add(item);
    // Nama asing di keyVocab sering ditulis dengan さん (mis. ミラーさん).
    // Tambahkan bentuk tanpa さん supaya mengetik みらー saja tetap dapat
    // kandidat ミラー.
    const kanji = (item.kanji ?? "").trim();
    const kana = (item.kana ?? "").trim();
    if (kanji.endsWith("さん") && kana.endsWith("さん")) {
      const kanjiStem = kanji.slice(0, -2).trim();
      const kanaStem = kana.slice(0, -2).trim();
      if (kanjiStem && kanaStem) {
        add({ ...item, kanji: kanjiStem, kana: kanaStem });
      }
    }
  }
  for (const item of params.dictionaryVocab) add(item);
  return entries;
}
