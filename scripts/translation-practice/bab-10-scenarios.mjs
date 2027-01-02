// Skenario latihan terjemahan bab 10 (keberadaan dan lokasi).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 10,
  level: "N5",
  title: "Keberadaan dan Lokasi",
  patterns: [
    { key: "tempat-ni-benda-ga", label: "Tempat に benda が あります", grammarIndex: 0 },
    { key: "tempat-ni-orang-ga", label: "Tempat に orang/hewan が います", grammarIndex: 1 },
    { key: "no-posisi-ni", label: "KB1 の posisi に KB2 が あります／います", grammarIndex: 2 },
    { key: "n-wa-lokasi-ni-arimasu", label: "N は lokasi に あります", grammarIndex: 3 },
    { key: "n-wa-lokasi-ni-imasu", label: "N は lokasi に います", grammarIndex: 4 },
    { key: "ya-nado", label: "KB1 や KB2 など", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — Tempat に benda が あります.
  {
    patternKey: "tempat-ni-benda-ga",
    prompt: "Di rak ada majalah.",
    answer: "棚に雑誌があります。",
    kana: "たなにざっしがあります。",
    keyVocab: [
      v("棚", "たな", "rak"),
      v("雑誌", "ざっし", "majalah"),
      v("あります", "あります", "ada (benda)"),
    ],
  },
  {
    patternKey: "tempat-ni-benda-ga",
    prompt: "Di dalam kotak ada baterai.",
    answer: "箱の中に電池があります。",
    kana: "はこのなかにでんちがあります。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("中", "なか", "dalam"),
      v("電池", "でんち", "baterai"),
    ],
  },
  {
    patternKey: "tempat-ni-benda-ga",
    prompt: "Apa yang ada di laci?",
    answer: "引き出しに何がありますか。",
    kana: "ひきだしになにがありますか。",
    keyVocab: [
      v("引き出し", "ひきだし", "laci"),
      v("何", "なに", "apa"),
      v("あります", "あります", "ada (benda)"),
    ],
  },
  {
    patternKey: "tempat-ni-benda-ga",
    prompt: "Di taman ada bangku.",
    answer: "公園にベンチがあります。",
    kana: "こうえんにべんちがあります。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("ベンチ", "ベンチ", "bangku"),
    ],
  },
  {
    patternKey: "tempat-ni-benda-ga",
    prompt: "Di dekat stasiun ada toko buku.",
    answer: "駅の近くに本屋があります。",
    kana: "えきのちかくにほんやがあります。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("本屋", "ほんや", "toko buku"),
    ],
  },

  // Pola 1 — Tempat に orang/hewan が います.
  {
    patternKey: "tempat-ni-orang-ga",
    prompt: "Di halaman ada dua ekor panda.",
    answer: "庭にパンダが二匹います。",
    kana: "にわにぱんだがにひきいます。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("パンダ", "パンダ", "panda"),
      v("二匹", "にひき", "dua ekor"),
    ],
  },
  {
    patternKey: "tempat-ni-orang-ga",
    prompt: "Di kebun binatang ada gajah.",
    answer: "動物園に象がいます。",
    kana: "どうぶつえんにぞうがいます。",
    keyVocab: [
      v("動物園", "どうぶつえん", "kebun binatang"),
      v("象", "ぞう", "gajah"),
      v("います", "います", "ada (makhluk hidup)"),
    ],
  },
  {
    patternKey: "tempat-ni-orang-ga",
    prompt: "Di taman ada anak-anak.",
    answer: "公園に子供がいます。",
    kana: "こうえんにこどもがいます。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("子供", "こども", "anak-anak"),
    ],
  },
  {
    patternKey: "tempat-ni-orang-ga",
    prompt: "Di toko ada pegawai.",
    answer: "店に店員がいます。",
    kana: "みせにてんいんがいます。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("店員", "てんいん", "pegawai toko"),
    ],
  },
  {
    patternKey: "tempat-ni-orang-ga",
    prompt: "Di kebun ada kelinci.",
    answer: "庭にうさぎがいます。",
    kana: "にわにうさぎがいます。",
    keyVocab: [
      v("庭", "にわ", "kebun/halaman"),
      v("うさぎ", "うさぎ", "kelinci"),
    ],
  },

  // Pola 2 — KB1 の posisi に KB2.
  {
    patternKey: "no-posisi-ni",
    prompt: "Di samping rumah saya ada toko kecil.",
    answer: "私の家の隣に小さい店があります。",
    kana: "わたしのいえのとなりにちいさいみせがあります。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("隣", "となり", "sebelah/samping"),
      v("小さい", "ちいさい", "kecil"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "no-posisi-ni",
    prompt: "Di belakang gedung ada tempat parkir.",
    answer: "ビルの後ろに駐車場があります。",
    kana: "びるのうしろにちゅうしゃじょうがあります。",
    keyVocab: [
      v("ビル", "ビル", "gedung"),
      v("後ろ", "うしろ", "belakang"),
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
    ],
  },
  {
    patternKey: "no-posisi-ni",
    prompt: "Di antara bank dan toko buku ada kedai kopi.",
    answer: "銀行と本屋の間に喫茶店があります。",
    kana: "ぎんこうとほんやのあいだにきっさてんがあります。",
    keyVocab: [
      v("銀行", "ぎんこう", "bank"),
      v("本屋", "ほんや", "toko buku"),
      v("間", "あいだ", "antara"),
      v("喫茶店", "きっさてん", "kedai kopi"),
    ],
  },
  {
    patternKey: "no-posisi-ni",
    prompt: "Di depan pintu ada sepatu.",
    answer: "ドアの前に靴があります。",
    kana: "どあのまえにくつがあります。",
    keyVocab: [
      v("ドア", "ドア", "pintu"),
      v("前", "まえ", "depan"),
      v("靴", "くつ", "sepatu"),
    ],
  },
  {
    patternKey: "no-posisi-ni",
    prompt: "Di atas rak ada foto.",
    answer: "棚の上に写真があります。",
    kana: "たなのうえにしゃしんがあります。",
    keyVocab: [
      v("棚", "たな", "rak"),
      v("上", "うえ", "atas"),
      v("写真", "しゃしん", "foto"),
    ],
  },

  // Pola 3 — N は lokasi に あります.
  {
    patternKey: "n-wa-lokasi-ni-arimasu",
    prompt: "Televisi ada di ruang keluarga.",
    answer: "テレビはリビングにあります。",
    kana: "てれびはりびんぐにあります。",
    keyVocab: [
      v("テレビ", "テレビ", "televisi"),
      v("リビング", "リビング", "ruang keluarga"),
      v("あります", "あります", "ada/berada (benda)"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-arimasu",
    prompt: "Kunci ada di dalam tas.",
    answer: "鍵はかばんの中にあります。",
    kana: "かぎはかばんのなかにあります。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("かばん", "かばん", "tas"),
      v("中", "なか", "dalam"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-arimasu",
    prompt: "Apotek ada di dekat rumah sakit.",
    answer: "薬局は病院の近くにあります。",
    kana: "やっきょくはびょういんのちかくにあります。",
    keyVocab: [
      v("薬局", "やっきょく", "apotek"),
      v("病院", "びょういん", "rumah sakit"),
      v("近く", "ちかく", "dekat"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-arimasu",
    prompt: "Stasiun ada di dekat taman.",
    answer: "駅は公園の近くにあります。",
    kana: "えきはこうえんのちかくにあります。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("公園", "こうえん", "taman"),
      v("近く", "ちかく", "dekat"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-arimasu",
    prompt: "Kamus ada di rak paling bawah.",
    answer: "辞書は棚のいちばん下にあります。",
    kana: "じしょはたなのいちばんしたにあります。",
    keyVocab: [
      v("辞書", "じしょ", "kamus"),
      v("いちばん下", "いちばんした", "paling bawah"),
      v("棚", "たな", "rak"),
    ],
  },

  // Pola 4 — N は lokasi に います.
  {
    patternKey: "n-wa-lokasi-ni-imasu",
    prompt: "Ibu ada di dapur.",
    answer: "母は台所にいます。",
    kana: "はははだいどころにいます。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("台所", "だいどころ", "dapur"),
      v("います", "います", "ada/berada (orang)"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-imasu",
    prompt: "Anjing ada di halaman.",
    answer: "犬は庭にいます。",
    kana: "いぬはにわにいます。",
    keyVocab: [
      v("犬", "いぬ", "anjing"),
      v("庭", "にわ", "halaman"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-imasu",
    prompt: "Kakak perempuan saya ada di toko.",
    answer: "姉は店にいます。",
    kana: "あねはみせにいます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-imasu",
    prompt: "Siswa-siswa ada di perpustakaan.",
    answer: "学生たちは図書館にいます。",
    kana: "がくせいたちはとしょかんにいます。",
    keyVocab: [
      v("学生", "がくせい", "siswa"),
      v("図書館", "としょかん", "perpustakaan"),
    ],
  },
  {
    patternKey: "n-wa-lokasi-ni-imasu",
    prompt: "Paman ada di pabrik.",
    answer: "叔父は工場にいます。",
    kana: "おじはこうじょうにいます。",
    keyVocab: [
      v("叔父", "おじ", "paman"),
      v("工場", "こうじょう", "pabrik"),
    ],
  },

  // Pola 5 — KB1 や KB2 など.
  {
    patternKey: "ya-nado",
    prompt: "Di rak ada buku dan majalah dan sebagainya.",
    answer: "棚に本や雑誌などがあります。",
    kana: "たなにほんやざっしなどがあります。",
    keyVocab: [
      v("棚", "たな", "rak"),
      v("本", "ほん", "buku"),
      v("雑誌", "ざっし", "majalah"),
      v("など", "など", "dan sebagainya"),
    ],
  },
  {
    patternKey: "ya-nado",
    prompt: "Di dalam kotak ada baterai dan kabel dan sebagainya.",
    answer: "箱の中に電池やコードなどがあります。",
    kana: "はこのなかにでんちやこーどなどがあります。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("電池", "でんち", "baterai"),
      v("コード", "コード", "kabel"),
      v("など", "など", "dan sebagainya"),
    ],
  },
  {
    patternKey: "ya-nado",
    prompt: "Di kebun binatang ada panda dan gajah dan sebagainya.",
    answer: "動物園にパンダや象などがいます。",
    kana: "どうぶつえんにぱんだやぞうなどがいます。",
    keyVocab: [
      v("動物園", "どうぶつえん", "kebun binatang"),
      v("パンダ", "パンダ", "panda"),
      v("象", "ぞう", "gajah"),
      v("など", "など", "dan sebagainya"),
    ],
  },
  {
    patternKey: "ya-nado",
    prompt: "Di kulkas ada telur dan sayur dan sebagainya.",
    answer: "冷蔵庫に卵や野菜などがあります。",
    kana: "れいぞうこにたまごややさいなどがあります。",
    keyVocab: [
      v("冷蔵庫", "れいぞうこ", "kulkas"),
      v("卵", "たまご", "telur"),
      v("野菜", "やさい", "sayur"),
      v("など", "など", "dan sebagainya"),
    ],
  },
  {
    patternKey: "ya-nado",
    prompt: "Di toko ini ada buku dan alat tulis dan sebagainya.",
    answer: "この店には本や文房具などがあります。",
    kana: "このみせにはほんやぶんぼうぐなどがあります。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("文房具", "ぶんぼうぐ", "alat tulis"),
      v("など", "など", "dan sebagainya"),
    ],
  },
];

export { questions };