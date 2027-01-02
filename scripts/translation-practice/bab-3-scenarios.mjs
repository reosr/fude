// Skenario latihan terjemahan bab 3 (tempat, asal, dan harga).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 3,
  level: "N5",
  title: "Tempat, Asal, dan Harga",
  patterns: [
    { key: "koko-wa-tempat", label: "ここは [nama tempat] です", grammarIndex: 0 },
    { key: "tempat-wa-koko", label: "[Tempat/benda] は ここ／そこ／あそこ です", grammarIndex: 1 },
    { key: "tempat-wa-lokasi", label: "[Tempat/benda] は [nama tempat] です", grammarIndex: 2 },
    { key: "sopan-kotchi", label: "[Tempat] は こちら／そちら／あちら です", grammarIndex: 3 },
    { key: "dokono", label: "どこの N ですか／N は [negara] です", grammarIndex: 4 },
    { key: "asal-no", label: "KB1 の KB2 (asal)", grammarIndex: 5 },
    { key: "ikura", label: "N は ～円です／いくらですか", grammarIndex: 6 },
  ],
};

const questions = [
  // Pola 0 — ここは [nama tempat] です.
  {
    patternKey: "koko-wa-tempat",
    prompt: "Ruang guru ada di sini.",
    answer: "ここは職員室です。",
    kana: "ここはしょくいんしつです。",
    keyVocab: [
      v("ここ", "ここ", "di sini"),
      v("職員室", "しょくいんしつ", "ruang guru"),
    ],
  },
  {
    patternKey: "koko-wa-tempat",
    prompt: "Ruang rapat ada di situ.",
    answer: "そこは会議室です。",
    kana: "そこはかいぎしつです。",
    keyVocab: [
      v("そこ", "そこ", "di situ"),
      v("会議室", "かいぎしつ", "ruang rapat"),
    ],
  },
  {
    patternKey: "koko-wa-tempat",
    prompt: "Tempat parkir ada di sana.",
    answer: "あそこは駐車場です。",
    kana: "あそこはちゅうしゃじょうです。",
    keyVocab: [
      v("あそこ", "あそこ", "di sana"),
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
    ],
  },
  {
    patternKey: "koko-wa-tempat",
    prompt: "Kantin sekolah ada di sini.",
    answer: "ここは学校の食堂です。",
    kana: "ここはがっこうのしょくどうです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("食堂", "しょくどう", "kantin"),
    ],
  },
  {
    patternKey: "koko-wa-tempat",
    prompt: "Kantor sekolah ada di situ.",
    answer: "そこは学校の事務所です。",
    kana: "そこはがっこうのじむしょです。",
    keyVocab: [
      v("事務所", "じむしょ", "kantor"),
      v("学校", "がっこう", "sekolah"),
    ],
  },

  // Pola 1 — [Tempat/benda] は ここ／そこ／あそこ です.
  {
    patternKey: "tempat-wa-koko",
    prompt: "Kantin ada di sini.",
    answer: "食堂はここです。",
    kana: "しょくどうはここです。",
    keyVocab: [
      v("食堂", "しょくどう", "kantin"),
      v("ここ", "ここ", "di sini"),
    ],
  },
  {
    patternKey: "tempat-wa-koko",
    prompt: "Ruang guru sekolah ada di mana?",
    answer: "学校の職員室はどこですか。",
    kana: "がっこうのしょくいんしつはどこですか。",
    keyVocab: [
      v("職員室", "しょくいんしつ", "ruang guru"),
      v("どこ", "どこ", "di mana"),
    ],
  },
  {
    patternKey: "tempat-wa-koko",
    prompt: "Kamar mandi ada di situ.",
    answer: "お手洗いはそこです。",
    kana: "おてあらいはそこです。",
    keyVocab: [
      v("お手洗い", "おてあらい", "kamar mandi"),
      v("そこ", "そこ", "di situ"),
    ],
  },
  {
    patternKey: "tempat-wa-koko",
    prompt: "Di mana letak tempat parkir sekolah?",
    answer: "学校の駐車場はどこですか。",
    kana: "がっこうのちゅうしゃじょうはどこですか。",
    keyVocab: [
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
      v("学校", "がっこう", "sekolah"),
    ],
  },
  {
    patternKey: "tempat-wa-koko",
    prompt: "Di mana ruang rapat?",
    answer: "会議室はどこですか。",
    kana: "かいぎしつはどこですか。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("どこ", "どこ", "di mana"),
    ],
  },

  // Pola 2 — [Tempat/benda] は [nama tempat] です.
  {
    patternKey: "tempat-wa-lokasi",
    prompt: "Di lantai tiga ada telepon.",
    answer: "電話は三階です。",
    kana: "でんわはさんがいです。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("三階", "さんがい", "lantai tiga"),
    ],
  },
  {
    patternKey: "tempat-wa-lokasi",
    prompt: "Ruang rapat ada di lantai empat.",
    answer: "会議室は四階です。",
    kana: "かいぎしつはよんかいです。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("四階", "よんかい", "lantai empat"),
    ],
  },
  {
    patternKey: "tempat-wa-lokasi",
    prompt: "Ruang guru ada di lantai lima.",
    answer: "職員室は五階です。",
    kana: "しょくいんしつはごかいです。",
    keyVocab: [
      v("職員室", "しょくいんしつ", "ruang guru"),
      v("五階", "ごかい", "lantai lima"),
    ],
  },
  {
    patternKey: "tempat-wa-lokasi",
    prompt: "Kantin ada di lantai satu.",
    answer: "食堂は一階です。",
    kana: "しょくどうはいっかいです。",
    keyVocab: [
      v("食堂", "しょくどう", "kantin"),
      v("一階", "いっかい", "lantai satu"),
    ],
  },
  {
    patternKey: "tempat-wa-lokasi",
    prompt: "Ruang musik ada di lantai dua.",
    answer: "音楽室は二階です。",
    kana: "おんがくしつはにかいです。",
    keyVocab: [
      v("音楽室", "おんがくしつ", "ruang musik"),
      v("二階", "にかい", "lantai dua"),
    ],
  },

  // Pola 3 — こちら／そちら／あちら.
  {
    patternKey: "sopan-kotchi",
    prompt: "Ruang guru ada di sebelah situ.",
    answer: "職員室はそちらです。",
    kana: "しょくいんしつはそちらです。",
    keyVocab: [
      v("職員室", "しょくいんしつ", "ruang guru"),
      v("そちら", "そちら", "sebelah situ"),
    ],
  },
  {
    patternKey: "sopan-kotchi",
    prompt: "Kantin sekolah ada di sebelah sini.",
    answer: "学校の食堂はこちらです。",
    kana: "がっこうのしょくどうはこちらです。",
    keyVocab: [
      v("食堂", "しょくどう", "kantin"),
      v("こちら", "こちら", "sebelah sini"),
    ],
  },
  {
    patternKey: "sopan-kotchi",
    prompt: "Di sebelah sana ada tempat parkir.",
    answer: "駐車場はあちらです。",
    kana: "ちゅうしゃじょうはあちらです。",
    keyVocab: [
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
      v("あちら", "あちら", "sebelah sana"),
    ],
  },
  {
    patternKey: "sopan-kotchi",
    prompt: "Ruang rapat sekolah ada di sebelah situ.",
    answer: "学校の会議室はそちらです。",
    kana: "がっこうのかいぎしつはそちらです。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("そちら", "そちら", "sebelah situ"),
    ],
  },
  {
    patternKey: "sopan-kotchi",
    prompt: "Kantor sekolah ada di sebelah sana.",
    answer: "事務所はあちらです。",
    kana: "じむしょはあちらです。",
    keyVocab: [
      v("事務所", "じむしょ", "kantor"),
      v("あちら", "あちら", "sebelah sana"),
    ],
  },

  // Pola 4 — どこの N ですか／N は [negara] です.
  {
    patternKey: "dokono",
    prompt: "Jam tangan ini buatan negara mana?",
    answer: "この腕時計はどこの腕時計ですか。",
    kana: "このうでどけいはどこのうでどけいですか。",
    keyVocab: [
      v("腕時計", "うでどけい", "jam tangan"),
      v("どこの", "どこの", "buatan negara mana"),
    ],
  },
  {
    patternKey: "dokono",
    prompt: "Apakah kamera itu buatan Jerman?",
    answer: "はい、あれはドイツのカメラです。",
    kana: "はい、あれはどいつのかめらです。",
    keyVocab: [
      v("カメラ", "カメラ", "kamera"),
      v("ドイツ", "ドイツ", "Jerman"),
    ],
  },
  {
    patternKey: "dokono",
    prompt: "Dari negara mana tas ini?",
    answer: "この鞄はどこの鞄ですか。",
    kana: "このかばんはどこのかばんですか。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("どこの", "どこの", "buatan negara mana"),
    ],
  },
  {
    patternKey: "dokono",
    prompt: "Sepatu ini buatan Spanyol.",
    answer: "この靴はスペインのです。",
    kana: "このくつはすぺいんのです。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("スペイン", "スペイン", "Spanyol"),
    ],
  },
  {
    patternKey: "dokono",
    prompt: "Apakah jam tangan ini buatan Swiss?",
    answer: "この腕時計はスイスのですか。",
    kana: "このうでどけいはすいすのですか。",
    keyVocab: [
      v("腕時計", "うでどけい", "jam tangan"),
      v("スイス", "スイス", "Swiss"),
    ],
  },

  // Pola 5 — KB1 の KB2 (asal).
  {
    patternKey: "asal-no",
    prompt: "Ini kamera dari Jepang.",
    answer: "これは日本のカメラです。",
    kana: "これはにほんのかめらです。",
    keyVocab: [
      v("日本", "にほん", "Jepang"),
      v("カメラ", "カメラ", "kamera"),
    ],
  },
  {
    patternKey: "asal-no",
    prompt: "Ini sepatu dari Korea.",
    answer: "これは韓国の靴です。",
    kana: "これはかんこくのくつです。",
    keyVocab: [
      v("韓国", "かんこく", "Korea"),
      v("靴", "くつ", "sepatu"),
    ],
  },
  {
    patternKey: "asal-no",
    prompt: "Mobil itu buatan Jerman.",
    answer: "あれはドイツの車です。",
    kana: "あれはどいつのくるまです。",
    keyVocab: [
      v("ドイツ", "ドイツ", "Jerman"),
      v("車", "くるま", "mobil"),
    ],
  },
  {
    patternKey: "asal-no",
    prompt: "Itu kamera buatan Prancis.",
    answer: "あれはフランスのカメラです。",
    kana: "あれはふらんすのかめらです。",
    keyVocab: [
      v("フランス", "フランス", "Prancis"),
      v("カメラ", "カメラ", "kamera"),
    ],
  },
  {
    patternKey: "asal-no",
    prompt: "Tas ini buatan Vietnam.",
    answer: "この鞄はベトナムの鞄です。",
    kana: "このかばんはべとなむのかばんです。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("ベトナム", "ベトナム", "Vietnam"),
    ],
  },

  // Pola 6 — N は ～円です／いくらですか.
  {
    patternKey: "ikura",
    prompt: "Berapa harga tas sekolah ini?",
    answer: "この学校の鞄はいくらですか。",
    kana: "このがっこうのかばんはいくらですか。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("学校", "がっこう", "sekolah"),
    ],
  },
  {
    patternKey: "ikura",
    prompt: "Tas itu harganya delapan ribu yen.",
    answer: "そのかばんは八千円です。",
    kana: "そのかばんははっせんえんです。",
    keyVocab: [
      v("かばん", "かばん", "tas"),
      v("八千円", "はっせんえん", "delapan ribu yen"),
    ],
  },
  {
    patternKey: "ikura",
    prompt: "Kamera ini harganya dua puluh lima ribu yen.",
    answer: "このカメラは二万五千円です。",
    kana: "このかめらはにまんごせんえんです。",
    keyVocab: [
      v("カメラ", "カメラ", "kamera"),
      v("二万五千円", "にまんごせんえん", "dua puluh lima ribu yen"),
    ],
  },
  {
    patternKey: "ikura",
    prompt: "Berapa harga kamera itu?",
    answer: "あのカメラはいくらですか。",
    kana: "あのかめらはいくらですか。",
    keyVocab: [
      v("カメラ", "カメラ", "kamera"),
      v("いくら", "いくら", "berapa harga"),
    ],
  },
  {
    patternKey: "ikura",
    prompt: "Tiket ini harganya seribu lima ratus yen.",
    answer: "この切符は千円五百円です。",
    kana: "このきっぷはせんえんごひゃくえんです。",
    keyVocab: [
      v("切符", "きっぷ", "tiket"),
      v("千円五百円", "せんえんごひゃくえん", "seribu lima ratus yen"),
    ],
  },
];

export { questions };