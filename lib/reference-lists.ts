export type ReferenceEntry = {
  sort: string;
  jp: string;
  kana: string;
  romaji: string;
  meaning?: string;
  note?: string;
  irregular?: boolean;
};

export type ReferenceGroup = {
  id: string;
  label: string;
  hint?: string;
  entries: ReferenceEntry[];
};

export type ReferenceCategory = {
  id: string;
  label: string;
  groups: ReferenceGroup[];
};

const KANJI_NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const ID_NUM = ["satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];

type CounterRow = {
  kana: string;
  romaji: string;
  note?: string;
  jp?: string;
  sort?: string;
  meaning?: string;
};

function counterGroup(opts: {
  id: string;
  label: string;
  hint: string;
  counter: string;
  unit: string;
  rows: CounterRow[];
  irregular?: number[];
  jp?: string[];
  extra?: ReferenceEntry[];
}): ReferenceGroup {
  const entries: ReferenceEntry[] = opts.rows.map((row, i) => ({
    sort: row.sort ?? String(i + 1),
    jp: row.jp ?? (opts.jp ? opts.jp[i] : KANJI_NUM[i] + opts.counter),
    kana: row.kana,
    romaji: row.romaji,
    meaning: row.meaning ?? ID_NUM[i] + " " + opts.unit,
    note: row.note,
    irregular: Boolean(opts.irregular?.includes(i + 1)),
  }));
  return {
    id: opts.id,
    label: opts.label,
    hint: opts.hint,
    entries: [...entries, ...(opts.extra ?? [])],
  };
}

const TSU_JP = ["一つ", "二つ", "三つ", "四つ", "五つ", "六つ", "七つ", "八つ", "九つ", "十"];

const PENGHITUNG: ReferenceCategory = {
  id: "penghitung",
  label: "Penghitung",
  groups: [
    counterGroup({
      id: "tsu",
      label: "〜つ",
      hint: "Benda umum · hitungan asli Jepang · tanya: いくつ",
      counter: "つ",
      unit: "buah",
      jp: TSU_JP,
      rows: [
        { kana: "ひとつ", romaji: "hitotsu" },
        { kana: "ふたつ", romaji: "futatsu" },
        { kana: "みっつ", romaji: "mittsu" },
        { kana: "よっつ", romaji: "yottsu" },
        { kana: "いつつ", romaji: "itsutsu" },
        { kana: "むっつ", romaji: "muttsu" },
        { kana: "ななつ", romaji: "nanatsu" },
        { kana: "やっつ", romaji: "yattsu" },
        { kana: "ここのつ", romaji: "kokonotsu" },
        { kana: "とお", romaji: "too" },
      ],
    }),
    counterGroup({
      id: "nin",
      label: "〜人",
      hint: "Orang · tanya: 何人 (なんにん)",
      counter: "人",
      unit: "orang",
      irregular: [1, 2, 4],
      rows: [
        { kana: "ひとり", romaji: "hitori", note: "bentuk khusus, bukan いちにん" },
        { kana: "ふたり", romaji: "futari", note: "bentuk khusus, bukan ににん" },
        { kana: "さんにん", romaji: "sannin" },
        { kana: "よにん", romaji: "yonin", note: "bukan よんにん" },
        { kana: "ごにん", romaji: "gonin" },
        { kana: "ろくにん", romaji: "rokunin" },
        { kana: "ななにん", romaji: "nananin" },
        { kana: "はちにん", romaji: "hachinin" },
        { kana: "きゅうにん", romaji: "kyuunin" },
        { kana: "じゅうにん", romaji: "juunin" },
      ],
    }),
    counterGroup({
      id: "mai",
      label: "〜枚",
      hint: "Benda tipis/datar (kertas, foto, tiket) · tanya: 何枚 (なんまい)",
      counter: "枚",
      unit: "lembar",
      rows: [
        { kana: "いちまい", romaji: "ichimai" },
        { kana: "にまい", romaji: "nimai" },
        { kana: "さんまい", romaji: "sanmai" },
        { kana: "よんまい", romaji: "yonmai" },
        { kana: "ごまい", romaji: "gomai" },
        { kana: "ろくまい", romaji: "rokumai" },
        { kana: "ななまい", romaji: "nanamai" },
        { kana: "はちまい", romaji: "hachimai" },
        { kana: "きゅうまい", romaji: "kyuumai" },
        { kana: "じゅうまい", romaji: "juumai" },
      ],
    }),
    counterGroup({
      id: "hon",
      label: "〜本",
      hint: "Benda panjang/silindris (botol, pensil, payung) · tanya: 何本 (なんぼん)",
      counter: "本",
      unit: "batang",
      irregular: [1, 3, 6, 8, 10],
      rows: [
        { kana: "いっぽん", romaji: "ippon", note: "いち + ほん → いっぽん" },
        { kana: "にほん", romaji: "nihon" },
        { kana: "さんぼん", romaji: "sanbon", note: "さん + ほん → さんぼん" },
        { kana: "よんほん", romaji: "yonhon" },
        { kana: "ごほん", romaji: "gohon" },
        { kana: "ろっぽん", romaji: "roppon", note: "ろく + ほん → ろっぽん" },
        { kana: "ななほん", romaji: "nanahon" },
        { kana: "はっぽん", romaji: "happon", note: "はち + ほん → はっぽん" },
        { kana: "きゅうほん", romaji: "kyuuhon" },
        { kana: "じゅっぽん", romaji: "juppon", note: "じゅう + ほん → じゅっぽん" },
      ],
    }),
    counterGroup({
      id: "satsu",
      label: "〜冊",
      hint: "Buku/majalah/benda dijilid · tanya: 何冊 (なんさつ)",
      counter: "冊",
      unit: "jilid",
      irregular: [1, 8, 10],
      rows: [
        { kana: "いっさつ", romaji: "issatsu", note: "いち + さつ → いっさつ" },
        { kana: "にさつ", romaji: "nisatsu" },
        { kana: "さんさつ", romaji: "sansatsu" },
        { kana: "よんさつ", romaji: "yonsatsu" },
        { kana: "ごさつ", romaji: "gosatsu" },
        { kana: "ろくさつ", romaji: "rokusatsu" },
        { kana: "ななさつ", romaji: "nanasatsu" },
        { kana: "はっさつ", romaji: "hassatsu", note: "はち + さつ → はっさつ" },
        { kana: "きゅうさつ", romaji: "kyuusatsu" },
        { kana: "じゅっさつ", romaji: "jussatsu", note: "じゅう + さつ → じゅっさつ" },
      ],
    }),
    counterGroup({
      id: "hiki",
      label: "〜匹",
      hint: "Hewan kecil (kucing, ikan) · tanya: 何匹 (なんびき)",
      counter: "匹",
      unit: "ekor",
      irregular: [1, 3, 6, 8, 10],
      rows: [
        { kana: "いっぴき", romaji: "ippiki", note: "いち + ひき → いっぴき" },
        { kana: "にひき", romaji: "nihiki" },
        { kana: "さんびき", romaji: "sanbiki", note: "さん + ひき → さんびき" },
        { kana: "よんひき", romaji: "yonhiki" },
        { kana: "ごひき", romaji: "gohiki" },
        { kana: "ろっぴき", romaji: "roppiki", note: "ろく + ひき → ろっぴき" },
        { kana: "ななひき", romaji: "nanahiki" },
        { kana: "はっぴき", romaji: "happiki", note: "はち + ひき → はっぴき" },
        { kana: "きゅうひき", romaji: "kyuuhiki" },
        { kana: "じゅっぴき", romaji: "juppiki", note: "じゅう + ひき → じゅっぴき" },
      ],
    }),
    counterGroup({
      id: "dai",
      label: "〜台",
      hint: "Mesin/kendaraan · tanya: 何台 (なんだい)",
      counter: "台",
      unit: "unit",
      rows: [
        { kana: "いちだい", romaji: "ichidai" },
        { kana: "にだい", romaji: "nidai" },
        { kana: "さんだい", romaji: "sandai" },
        { kana: "よんだい", romaji: "yondai" },
        { kana: "ごだい", romaji: "godai" },
        { kana: "ろくだい", romaji: "rokudai" },
        { kana: "ななだい", romaji: "nanadai" },
        { kana: "はちだい", romaji: "hachidai" },
        { kana: "きゅうだい", romaji: "kyuudai" },
        { kana: "じゅうだい", romaji: "juudai" },
      ],
    }),
    counterGroup({
      id: "kai",
      label: "〜回",
      hint: "Frekuensi/jumlah kejadian · tanya: 何回 (なんかい)",
      counter: "回",
      unit: "kali",
      irregular: [1, 6, 8, 10],
      rows: [
        { kana: "いっかい", romaji: "ikkai", note: "いち + かい → いっかい" },
        { kana: "にかい", romaji: "nikai" },
        { kana: "さんかい", romaji: "sankai" },
        { kana: "よんかい", romaji: "yonkai" },
        { kana: "ごかい", romaji: "gokai" },
        { kana: "ろっかい", romaji: "rokkai", note: "ろく + かい → ろっかい" },
        { kana: "ななかい", romaji: "nanakai" },
        { kana: "はっかい", romaji: "hakkai", note: "はち + かい → はっかい" },
        { kana: "きゅうかい", romaji: "kyuukai" },
        { kana: "じゅっかい", romaji: "jukkai", note: "じゅう + かい → じゅっかい" },
      ],
    }),
    counterGroup({
      id: "gai",
      label: "〜階",
      hint: "Lantai gedung · tanya: 何階 (なんがい)",
      counter: "階",
      unit: "lantai",
      irregular: [1, 3, 6, 8, 10],
      rows: [
        { kana: "いっかい", romaji: "ikkai", note: "いち + かい → いっかい" },
        { kana: "にかい", romaji: "nikai" },
        { kana: "さんがい", romaji: "sangai", note: "さん + かい → さんがい" },
        { kana: "よんかい", romaji: "yonkai" },
        { kana: "ごかい", romaji: "gokai" },
        { kana: "ろっかい", romaji: "rokkai", note: "ろく + かい → ろっかい" },
        { kana: "ななかい", romaji: "nanakai" },
        { kana: "はっかい", romaji: "hakkai", note: "はち + かい → はっかい" },
        { kana: "きゅうかい", romaji: "kyuukai" },
        { kana: "じゅっかい", romaji: "jukkai", note: "じゅう + かい → じゅっかい" },
      ],
    }),
    counterGroup({
      id: "sai",
      label: "〜歳",
      hint: "Usia · tanya: 何歳 (なんさい)",
      counter: "歳",
      unit: "tahun",
      irregular: [1, 8, 10],
      rows: [
        { kana: "いっさい", romaji: "issai", note: "いち + さい → いっさい" },
        { kana: "にさい", romaji: "nisai" },
        { kana: "さんさい", romaji: "sansai" },
        { kana: "よんさい", romaji: "yonsai" },
        { kana: "ごさい", romaji: "gosai" },
        { kana: "ろくさい", romaji: "rokusai" },
        { kana: "ななさい", romaji: "nanasai" },
        { kana: "はっさい", romaji: "hassai", note: "はち + さい → はっさい" },
        { kana: "きゅうさい", romaji: "kyuusai" },
        { kana: "じゅっさい", romaji: "jussai", note: "じゅう + さい → じゅっさい" },
      ],
      extra: [
        {
          sort: "20",
          jp: "二十歳",
          kana: "はたち",
          romaji: "hatachi",
          meaning: "dua puluh tahun",
          note: "bentuk khusus, bukan にじゅっさい",
          irregular: true,
        },
      ],
    }),
    counterGroup({
      id: "hai",
      label: "〜杯",
      hint: "Gelas/cangkir/mangkuk berisi · tanya: 何杯 (なんばい)",
      counter: "杯",
      unit: "gelas",
      irregular: [1, 3, 6, 8, 10],
      rows: [
        { kana: "いっぱい", romaji: "ippai", note: "いち + はい → いっぱい" },
        { kana: "にはい", romaji: "nihai" },
        { kana: "さんばい", romaji: "sanbai", note: "さん + はい → さんばい" },
        { kana: "よんはい", romaji: "yonhai" },
        { kana: "ごはい", romaji: "gohai" },
        { kana: "ろっぱい", romaji: "roppai", note: "ろく + はい → ろっぱい" },
        { kana: "ななはい", romaji: "nanahai" },
        { kana: "はっぱい", romaji: "happai", note: "はち + はい → はっぱい" },
        { kana: "きゅうはい", romaji: "kyuuhai" },
        { kana: "じゅっぱい", romaji: "juppai", note: "じゅう + はい → じゅっぱい" },
      ],
    }),
    counterGroup({
      id: "soku",
      label: "〜足",
      hint: "Pasang alas kaki/kaus kaki · tanya: 何足 (なんぞく)",
      counter: "足",
      unit: "pasang",
      irregular: [1, 3, 8, 10],
      rows: [
        { kana: "いっそく", romaji: "issoku", note: "いち + そく → いっそく" },
        { kana: "にそく", romaji: "nisoku" },
        { kana: "さんぞく", romaji: "sanzoku", note: "さん + そく → さんぞく" },
        { kana: "よんそく", romaji: "yonsoku" },
        { kana: "ごそく", romaji: "gosoku" },
        { kana: "ろくそく", romaji: "rokusoku" },
        { kana: "ななそく", romaji: "nanasoku" },
        { kana: "はっそく", romaji: "hassoku", note: "はち + そく → はっそく" },
        { kana: "きゅうそく", romaji: "kyuusoku" },
        { kana: "じゅっそく", romaji: "jussoku", note: "じゅう + そく → じゅっそく" },
      ],
    }),
    counterGroup({
      id: "wa",
      label: "〜羽",
      hint: "Burung · tanya: 何羽 (なんわ)",
      counter: "羽",
      unit: "ekor",
      rows: [
        { kana: "いちわ", romaji: "ichiwa" },
        { kana: "にわ", romaji: "niwa" },
        { kana: "さんわ", romaji: "sanwa" },
        { kana: "よんわ", romaji: "yonwa" },
        { kana: "ごわ", romaji: "gowa" },
        { kana: "ろくわ", romaji: "rokuwa" },
        { kana: "ななわ", romaji: "nanawa" },
        { kana: "はちわ", romaji: "hachiwa" },
        { kana: "きゅうわ", romaji: "kyuuwa" },
        { kana: "じゅうわ", romaji: "juuwa" },
      ],
    }),
    counterGroup({
      id: "tou",
      label: "〜頭",
      hint: "Hewan besar (sapi, kuda, gajah) · tanya: 何頭 (なんとう)",
      counter: "頭",
      unit: "ekor",
      irregular: [1, 8, 10],
      rows: [
        { kana: "いっとう", romaji: "ittou", note: "いち + とう → いっとう" },
        { kana: "にとう", romaji: "nitou" },
        { kana: "さんとう", romaji: "santou" },
        { kana: "よんとう", romaji: "yontou" },
        { kana: "ごとう", romaji: "gotou" },
        { kana: "ろくとう", romaji: "rokutou" },
        { kana: "ななとう", romaji: "nanatou" },
        { kana: "はっとう", romaji: "hattou", note: "はち + とう → はっとう" },
        { kana: "きゅうとう", romaji: "kyuutou" },
        { kana: "じゅっとう", romaji: "juttou", note: "じゅう + とう → じゅっとう" },
      ],
    }),
    counterGroup({
      id: "ko",
      label: "〜個",
      hint: "Benda kecil/dihitung satu per satu (apel, telur) · tanya: 何個 (なんこ)",
      counter: "個",
      unit: "buah",
      irregular: [1, 6, 8, 10],
      rows: [
        { kana: "いっこ", romaji: "ikko", note: "いち + こ → いっこ" },
        { kana: "にこ", romaji: "niko" },
        { kana: "さんこ", romaji: "sanko" },
        { kana: "よんこ", romaji: "yonko" },
        { kana: "ごこ", romaji: "goko" },
        { kana: "ろっこ", romaji: "rokko", note: "ろく + こ → ろっこ" },
        { kana: "ななこ", romaji: "nanako" },
        { kana: "はっこ", romaji: "hakko", note: "はち + こ → はっこ" },
        { kana: "きゅうこ", romaji: "kyuuko" },
        { kana: "じゅっこ", romaji: "jukko", note: "じゅう + こ → じゅっこ" },
      ],
    }),
  ],
};

const ANGKA: ReferenceCategory = {
  id: "angka",
  label: "Angka",
  groups: [
    {
      id: "dasar",
      label: "1–10",
      hint: "Angka dasar",
      entries: [
        { sort: "0", jp: "零", kana: "ゼロ／れい", romaji: "zero / rei", meaning: "nol", note: "ゼロ lebih umum dalam percakapan" },
        { sort: "1", jp: "一", kana: "いち", romaji: "ichi", meaning: "satu" },
        { sort: "2", jp: "二", kana: "に", romaji: "ni", meaning: "dua" },
        { sort: "3", jp: "三", kana: "さん", romaji: "san", meaning: "tiga" },
        { sort: "4", jp: "四", kana: "よん", romaji: "yon", meaning: "empat", note: "juga dibaca し" },
        { sort: "5", jp: "五", kana: "ご", romaji: "go", meaning: "lima" },
        { sort: "6", jp: "六", kana: "ろく", romaji: "roku", meaning: "enam" },
        { sort: "7", jp: "七", kana: "なな", romaji: "nana", meaning: "tujuh", note: "juga dibaca しち" },
        { sort: "8", jp: "八", kana: "はち", romaji: "hachi", meaning: "delapan" },
        { sort: "9", jp: "九", kana: "きゅう", romaji: "kyuu", meaning: "sembilan", note: "juga dibaca く" },
        { sort: "10", jp: "十", kana: "じゅう", romaji: "juu", meaning: "sepuluh" },
      ],
    },
    {
      id: "ratusan",
      label: "Ratusan",
      hint: "100–900",
      entries: [
        { sort: "100", jp: "百", kana: "ひゃく", romaji: "hyaku", meaning: "seratus" },
        { sort: "200", jp: "二百", kana: "にひゃく", romaji: "nihyaku", meaning: "dua ratus" },
        { sort: "300", jp: "三百", kana: "さんびゃく", romaji: "sanbyaku", meaning: "tiga ratus", note: "さん + ひゃく → さんびゃく", irregular: true },
        { sort: "400", jp: "四百", kana: "よんひゃく", romaji: "yonhyaku", meaning: "empat ratus" },
        { sort: "500", jp: "五百", kana: "ごひゃく", romaji: "gohyaku", meaning: "lima ratus" },
        { sort: "600", jp: "六百", kana: "ろっぴゃく", romaji: "roppyaku", meaning: "enam ratus", note: "ろく + ひゃく → ろっぴゃく", irregular: true },
        { sort: "700", jp: "七百", kana: "ななひゃく", romaji: "nanahyaku", meaning: "tujuh ratus" },
        { sort: "800", jp: "八百", kana: "はっぴゃく", romaji: "happyaku", meaning: "delapan ratus", note: "はち + ひゃく → はっぴゃく", irregular: true },
        { sort: "900", jp: "九百", kana: "きゅうひゃく", romaji: "kyuuhyaku", meaning: "sembilan ratus" },
      ],
    },
    {
      id: "ribuan",
      label: "Ribuan",
      hint: "1.000–10.000",
      entries: [
        { sort: "1.000", jp: "千", kana: "せん", romaji: "sen", meaning: "seribu" },
        { sort: "2.000", jp: "二千", kana: "にせん", romaji: "nisen", meaning: "dua ribu" },
        { sort: "3.000", jp: "三千", kana: "さんぜん", romaji: "sanzen", meaning: "tiga ribu", note: "さん + せん → さんぜん", irregular: true },
        { sort: "4.000", jp: "四千", kana: "よんせん", romaji: "yonsen", meaning: "empat ribu" },
        { sort: "5.000", jp: "五千", kana: "ごせん", romaji: "gosen", meaning: "lima ribu" },
        { sort: "6.000", jp: "六千", kana: "ろくせん", romaji: "rokusen", meaning: "enam ribu" },
        { sort: "7.000", jp: "七千", kana: "ななせん", romaji: "nanasen", meaning: "tujuh ribu" },
        { sort: "8.000", jp: "八千", kana: "はっせん", romaji: "hassen", meaning: "delapan ribu", note: "はち + せん → はっせん", irregular: true },
        { sort: "9.000", jp: "九千", kana: "きゅうせん", romaji: "kyuusen", meaning: "sembilan ribu" },
        { sort: "10.000", jp: "一万", kana: "いちまん", romaji: "ichiman", meaning: "sepuluh ribu" },
      ],
    },
  ],
};

const BULAN_SPECIAL: Record<number, { kana: string; romaji: string; note: string }> = {
  4: { kana: "しがつ", romaji: "shigatsu", note: "し + がつ (bukan よんがつ)" },
  7: { kana: "しちがつ", romaji: "shichigatsu", note: "しち + がつ (bukan なながつ)" },
  9: { kana: "くがつ", romaji: "kugatsu", note: "く + がつ (bukan きゅうがつ)" },
};

const BULAN_BASE: Array<[string, string, string]> = [
  ["いちがつ", "ichigatsu", "Januari"],
  ["にがつ", "nigatsu", "Februari"],
  ["さんがつ", "sangatsu", "Maret"],
  ["", "", "April"],
  ["ごがつ", "gogatsu", "Mei"],
  ["ろくがつ", "rokugatsu", "Juni"],
  ["", "", "Juli"],
  ["はちがつ", "hachigatsu", "Agustus"],
  ["", "", "September"],
  ["じゅうがつ", "juugatsu", "Oktober"],
  ["じゅういちがつ", "juuichigatsu", "November"],
  ["じゅうにがつ", "juunigatsu", "Desember"],
];

const TANGGAL_ROWS: Array<[string, string, boolean?]> = [
  ["ついたち", "tsuitachi", true],
  ["ふつか", "futsuka", true],
  ["みっか", "mikka", true],
  ["よっか", "yokka", true],
  ["いつか", "itsuka", true],
  ["むいか", "muika", true],
  ["なのか", "nanoka", true],
  ["ようか", "youka", true],
  ["ここのか", "kokonoka", true],
  ["とおか", "tooka", true],
  ["じゅういちにち", "juuichinichi"],
  ["じゅうににち", "juuninichi"],
  ["じゅうさんにち", "juusannichi"],
  ["じゅうよっか", "juuyokka", true],
  ["じゅうごにち", "juugonichi"],
  ["じゅうろくにち", "juurokunichi"],
  ["じゅうしちにち", "juushichinichi"],
  ["じゅうはちにち", "juuhachinichi"],
  ["じゅうくにち", "juukunichi"],
  ["はつか", "hatsuka", true],
  ["にじゅういちにち", "nijuuichinichi"],
  ["にじゅうににち", "nijuuninichi"],
  ["にじゅうさんにち", "nijuusannichi"],
  ["にじゅうよっか", "nijuuyokka", true],
  ["にじゅうごにち", "nijuugonichi"],
  ["にじゅうろくにち", "nijuurokunichi"],
  ["にじゅうしちにち", "nijuushichinichi"],
  ["にじゅうはちにち", "nijuuhachinichi"],
  ["にじゅうくにち", "nijuukunichi"],
  ["さんじゅうにち", "sanjuunichi"],
  ["さんじゅういちにち", "sanjuuichinichi"],
];

const TANGGAL: ReferenceCategory = {
  id: "tanggal",
  label: "Tanggal",
  groups: [
    {
      id: "bulan",
      label: "Bulan",
      hint: "Nama bulan 1–12 · tanya: 何月 (なんがつ)",
      entries: BULAN_BASE.map(([kana, romaji, meaning], i) => {
        const special = BULAN_SPECIAL[i + 1];
        return {
          sort: String(i + 1),
          jp: String(i + 1) + "月",
          kana: special?.kana ?? kana,
          romaji: special?.romaji ?? romaji,
          meaning,
          note: special?.note,
          irregular: Boolean(special),
        };
      }),
    },
    {
      id: "tanggal",
      label: "Tanggal",
      hint: "Tanggal 1–31 · tanya: 何日 (なんにち)",
      entries: TANGGAL_ROWS.map(([kana, romaji, special], i) => ({
        sort: String(i + 1),
        jp: String(i + 1) + "日",
        kana,
        romaji,
        meaning: "tanggal " + (i + 1),
        note: special ? "tanggal khusus" : undefined,
        irregular: Boolean(special),
      })),
    },
  ],
};

const HARI: ReferenceCategory = {
  id: "hari",
  label: "Hari",
  groups: [
    {
      id: "hari",
      label: "Hari",
      hint: "Senin–Minggu · tanya: 何曜日 (なんようび)",
      entries: [
        { sort: "月", jp: "月曜日", kana: "げつようび", romaji: "getsuyoubi", meaning: "Senin" },
        { sort: "火", jp: "火曜日", kana: "かようび", romaji: "kayoubi", meaning: "Selasa" },
        { sort: "水", jp: "水曜日", kana: "すいようび", romaji: "suiyoubi", meaning: "Rabu" },
        { sort: "木", jp: "木曜日", kana: "もくようび", romaji: "mokuyoubi", meaning: "Kamis" },
        { sort: "金", jp: "金曜日", kana: "きんようび", romaji: "kinyoubi", meaning: "Jumat" },
        { sort: "土", jp: "土曜日", kana: "どようび", romaji: "doyoubi", meaning: "Sabtu" },
        { sort: "日", jp: "日曜日", kana: "にちようび", romaji: "nichiyoubi", meaning: "Minggu" },
      ],
    },
  ],
};

const JAM: ReferenceCategory = {
  id: "jam",
  label: "Jam",
  groups: [
    {
      id: "jam",
      label: "Jam",
      hint: "Pukul 1–12 · tanya: 何時 (なんじ)",
      entries: [
        { sort: "1", jp: "1時", kana: "いちじ", romaji: "ichiji", meaning: "pukul 1" },
        { sort: "2", jp: "2時", kana: "にじ", romaji: "niji", meaning: "pukul 2" },
        { sort: "3", jp: "3時", kana: "さんじ", romaji: "sanji", meaning: "pukul 3" },
        { sort: "4", jp: "4時", kana: "よじ", romaji: "yoji", meaning: "pukul 4", note: "よ + じ (bukan よんじ)", irregular: true },
        { sort: "5", jp: "5時", kana: "ごじ", romaji: "goji", meaning: "pukul 5" },
        { sort: "6", jp: "6時", kana: "ろくじ", romaji: "rokuji", meaning: "pukul 6" },
        { sort: "7", jp: "7時", kana: "しちじ", romaji: "shichiji", meaning: "pukul 7", note: "しち + じ (bukan ななじ)", irregular: true },
        { sort: "8", jp: "8時", kana: "はちじ", romaji: "hachiji", meaning: "pukul 8" },
        { sort: "9", jp: "9時", kana: "くじ", romaji: "kuji", meaning: "pukul 9", note: "く + じ (bukan きゅうじ)", irregular: true },
        { sort: "10", jp: "10時", kana: "じゅうじ", romaji: "juuji", meaning: "pukul 10" },
        { sort: "11", jp: "11時", kana: "じゅういちじ", romaji: "juuichiji", meaning: "pukul 11" },
        { sort: "12", jp: "12時", kana: "じゅうにじ", romaji: "juuniji", meaning: "pukul 12" },
      ],
    },
  ],
};

const MENIT: ReferenceCategory = {
  id: "menit",
  label: "Menit",
  groups: [
    {
      id: "menit",
      label: "Menit",
      hint: "1–10 menit · tanya: 何分 (なんぷん)",
      entries: [
        { sort: "1", jp: "1分", kana: "いっぷん", romaji: "ippun", meaning: "1 menit", note: "いち + ふん → いっぷん", irregular: true },
        { sort: "2", jp: "2分", kana: "にふん", romaji: "nifun", meaning: "2 menit" },
        { sort: "3", jp: "3分", kana: "さんぷん", romaji: "sanpun", meaning: "3 menit", note: "さん + ふん → さんぷん", irregular: true },
        { sort: "4", jp: "4分", kana: "よんぷん", romaji: "yonpun", meaning: "4 menit", note: "よん + ふん → よんぷん", irregular: true },
        { sort: "5", jp: "5分", kana: "ごふん", romaji: "gofun", meaning: "5 menit" },
        { sort: "6", jp: "6分", kana: "ろっぷん", romaji: "roppun", meaning: "6 menit", note: "ろく + ふん → ろっぷん", irregular: true },
        { sort: "7", jp: "7分", kana: "ななふん", romaji: "nanafun", meaning: "7 menit" },
        { sort: "8", jp: "8分", kana: "はっぷん", romaji: "happun", meaning: "8 menit", note: "はち + ふん → はっぷん", irregular: true },
        { sort: "9", jp: "9分", kana: "きゅうふん", romaji: "kyuufun", meaning: "9 menit" },
        { sort: "10", jp: "10分", kana: "じゅっぷん", romaji: "juppun", meaning: "10 menit", note: "じゅう + ふん → じゅっぷん", irregular: true },
      ],
    },
  ],
};

export const REFERENCE_CATEGORIES: ReferenceCategory[] = [
  PENGHITUNG,
  ANGKA,
  TANGGAL,
  HARI,
  JAM,
  MENIT,
];

export type ReferenceLesson = {
  categories: string[];
  title: string;
  hint: string;
};

/* Bab dan pola yang materinya memuat daftar bacaan angka, tanggal, hari, jam, menit, atau penghitung. */
const REFERENCE_LESSONS: Record<string, ReferenceLesson> = {
  "3:6": {
    categories: ["angka"],
    title: "Cara membaca angka",
    hint: "Harga dan nominal memakai angka dasar, ratusan, dan ribuan. Perhatikan perubahan bunyi pada 300, 600, 800, 3.000, dan 8.000.",
  },
  "4:0": {
    categories: ["jam", "menit"],
    title: "Cara membaca jam dan menit",
    hint: "Bacaan 時 mengikuti angka jam, sedangkan 分 berubah bunyi mengikuti angka menit (ふん／ぷん). Perhatikan bentuk khusus 4時, 7時, 9時, dan menit 1, 3, 4, 6, 8, 10.",
  },
  "4:1": {
    categories: ["hari"],
    title: "Cara membaca nama hari",
    hint: "Nama hari dibentuk dengan menambahkan 曜日（ようび）pada kanji hari: 月・火・水・木・金・土・日.",
  },
  "5:4": {
    categories: ["tanggal"],
    title: "Cara membaca bulan dan tanggal",
    hint: "Bulan 4, 7, dan 9 memakai bacaan khusus. Tanggal 1–10, 14, 20, dan 24 juga punya bacaan khusus; tanggal lain memakai angka + にち.",
  },
  "11:0": {
    categories: ["penghitung"],
    title: "Cara membaca penghitung benda",
    hint: "Penghitung disesuaikan dengan jenis bendanya. Perhatikan perubahan bunyi ほん／ぼん／ぽん, ひき／びき／ぴき, dan bentuk khusus 一人・二人.",
  },
};

export function getReferenceLesson(bab: number, patternIndex: number): ReferenceLesson | null {
  return REFERENCE_LESSONS[bab + ":" + patternIndex] ?? null;
}
