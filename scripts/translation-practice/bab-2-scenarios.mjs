// Skenario latihan terjemahan bab 2 (benda dan kepemilikan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 2,
  level: "N5",
  title: "Benda dan Kepemilikan",
  patterns: [
    { key: "kore-sore-are", label: "これ／それ／あれ は N です", grammarIndex: 0 },
    { key: "pilihan-ka", label: "KB1 ですか、KB2 ですか", grammarIndex: 1 },
    { key: "no-jenis", label: "KB1 の KB2 (jenis/isi)", grammarIndex: 2 },
    { key: "no-kepemilikan", label: "KB1 の KB2 (kepemilikan)", grammarIndex: 3 },
    { key: "kb2-no-desu", label: "KB1 は KB2 のです", grammarIndex: 4 },
    { key: "kono-no-desu", label: "この／その／あの N は KB2 のです", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — これ／それ／あれ は N です.
  {
    patternKey: "kore-sore-are",
    prompt: "Ini pulpen.",
    answer: "これはペンです。",
    kana: "これはぺんです。",
    keyVocab: [
      v("これ", "これ", "ini"),
      v("ペン", "ペン", "pulpen"),
    ],
  },
  {
    patternKey: "kore-sore-are",
    prompt: "Itu majalah.",
    answer: "それは雑誌です。",
    kana: "それはざっしです。",
    keyVocab: [
      v("それ", "それ", "itu"),
      v("雑誌", "ざっし", "majalah"),
    ],
  },
  {
    patternKey: "kore-sore-are",
    prompt: "Itu rumah.",
    answer: "あれは家です。",
    kana: "あれはいえです。",
    keyVocab: [
      v("あれ", "あれ", "itu (jauh)"),
      v("家", "いえ", "rumah"),
    ],
  },
  {
    patternKey: "kore-sore-are",
    prompt: "Ini foto.",
    answer: "これは写真です。",
    kana: "これはしゃしんです。",
    keyVocab: [
      v("これ", "これ", "ini"),
      v("写真", "しゃしん", "foto"),
    ],
  },
  {
    patternKey: "kore-sore-are",
    prompt: "Itu payung.",
    answer: "それは傘です。",
    kana: "それはかさです。",
    keyVocab: [
      v("それ", "それ", "itu"),
      v("傘", "かさ", "payung"),
    ],
  },

  // Pola 1 — KB1 ですか、KB2 ですか.
  {
    patternKey: "pilihan-ka",
    prompt: "Ini pensil atau pulpen? — Pulpen.",
    answer: "これは鉛筆ですか、ペンですか。ペンです。",
    kana: "これはえんぴつですか、ぺんですか。ぺんです。",
    keyVocab: [
      v("鉛筆", "えんぴつ", "pensil"),
      v("ペン", "ペン", "pulpen"),
    ],
  },
  {
    patternKey: "pilihan-ka",
    prompt: "Itu majalah atau koran? — Koran.",
    answer: "それは雑誌ですか、新聞ですか。新聞です。",
    kana: "それはざっしですか、しんぶんですか。しんぶんです。",
    keyVocab: [
      v("雑誌", "ざっし", "majalah"),
      v("新聞", "しんぶん", "koran"),
    ],
  },
  {
    patternKey: "pilihan-ka",
    prompt: "Ini peta atau majalah? — Peta.",
    answer: "これは地図ですか、雑誌ですか。地図です。",
    kana: "これはちずですか、ざっしですか。ちずです。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("雑誌", "ざっし", "majalah"),
    ],
  },
  {
    patternKey: "pilihan-ka",
    prompt: "Itu sepeda atau mobil? — Mobil.",
    answer: "それは自転車ですか、車ですか。車です。",
    kana: "それはじてんしゃですか、くるまですか。くるまです。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("車", "くるま", "mobil"),
    ],
  },
  {
    patternKey: "pilihan-ka",
    prompt: "Ini jam atau radio? — Jam.",
    answer: "これは時計ですか、ラジオですか。時計です。",
    kana: "これはとけいですか、らじおですか。とけいです。",
    keyVocab: [
      v("時計", "とけい", "jam"),
      v("ラジオ", "ラジオ", "radio"),
    ],
  },

  // Pola 2 — KB1 の KB2 (jenis/isi).
  {
    patternKey: "no-jenis",
    prompt: "Itu buku tentang sejarah.",
    answer: "あれは歴史の本です。",
    kana: "あれはれきしのほんです。",
    keyVocab: [
      v("歴史", "れきし", "sejarah"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "no-jenis",
    prompt: "Ini majalah tentang musik.",
    answer: "これは音楽の雑誌です。",
    kana: "これはおんがくのざっしです。",
    keyVocab: [
      v("音楽", "おんがく", "musik"),
      v("雑誌", "ざっし", "majalah"),
    ],
  },
  {
    patternKey: "no-jenis",
    prompt: "Ini kamus bahasa Korea.",
    answer: "これは韓国語の辞書です。",
    kana: "これはかんこくごのじしょです。",
    keyVocab: [
      v("韓国語", "かんこくご", "bahasa Korea"),
      v("辞書", "じしょ", "kamus"),
    ],
  },
  {
    patternKey: "no-jenis",
    prompt: "Itu buku tentang matematika.",
    answer: "あれは数学の本です。",
    kana: "あれはすうがくのほんです。",
    keyVocab: [
      v("数学", "すうがく", "matematika"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "no-jenis",
    prompt: "Ini buku resep masakan Indonesia.",
    answer: "これはインドネシア料理の本です。",
    kana: "これはいんどねしありょうりのほんです。",
    keyVocab: [
      v("インドネシア", "インドネシア", "Indonesia"),
      v("料理", "りょうり", "masakan"),
    ],
  },

  // Pola 3 — KB1 の KB2 (kepemilikan).
  {
    patternKey: "no-kepemilikan",
    prompt: "Buku ini kepunyaan ayah.",
    answer: "これは父の本です。",
    kana: "これはちちのほんです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "no-kepemilikan",
    prompt: "Siapa pemilik radio ini?",
    answer: "このラジオは誰のラジオですか。",
    kana: "このらじおはだれのらじおですか。",
    keyVocab: [
      v("ラジオ", "ラジオ", "radio"),
      v("誰", "だれ", "siapa"),
    ],
  },
  {
    patternKey: "no-kepemilikan",
    prompt: "Ini jam tangan milik kakek.",
    answer: "これは祖父の腕時計です。",
    kana: "これはそふのうでどけいです。",
    keyVocab: [
      v("祖父", "そふ", "kakek"),
      v("腕時計", "うでどけい", "jam tangan"),
    ],
  },
  {
    patternKey: "no-kepemilikan",
    prompt: "Itu sepeda milik adik perempuan saya.",
    answer: "あれは妹の自転車です。",
    kana: "あれはいもうとのじてんしゃです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("自転車", "じてんしゃ", "sepeda"),
    ],
  },
  {
    patternKey: "no-kepemilikan",
    prompt: "Ini foto milik teman saya.",
    answer: "これは友達の写真です。",
    kana: "これはともだちのしゃしんです。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("写真", "しゃしん", "foto"),
    ],
  },

  // Pola 4 — KB1 は KB2 のです.
  {
    patternKey: "kb2-no-desu",
    prompt: "Tas ini milik guru.",
    answer: "この鞄は先生のです。",
    kana: "このかばんはせんせいのです。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("先生", "せんせい", "guru"),
    ],
  },
  {
    patternKey: "kb2-no-desu",
    prompt: "Sepeda itu milik siapa?",
    answer: "その自転車は誰のですか。",
    kana: "そのじてんしゃはだれのですか。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("誰", "だれ", "siapa"),
    ],
  },
  {
    patternKey: "kb2-no-desu",
    prompt: "Kamera ini milik ayah saya.",
    answer: "このカメラは父のです。",
    kana: "このかめらはちちのです。",
    keyVocab: [
      v("カメラ", "カメラ", "kamera"),
      v("父", "ちち", "ayah"),
    ],
  },
  {
    patternKey: "kb2-no-desu",
    prompt: "Buku itu milik kakek.",
    answer: "その本は祖父のです。",
    kana: "そのほんはそふのです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("祖父", "そふ", "kakek"),
    ],
  },
  {
    patternKey: "kb2-no-desu",
    prompt: "Jam tangan ini milik kakak perempuan saya.",
    answer: "この腕時計は姉のです。",
    kana: "このうでどけいはあねのです。",
    keyVocab: [
      v("腕時計", "うでどけい", "jam tangan"),
      v("姉", "あね", "kakak perempuan"),
    ],
  },

  // Pola 5 — この／その／あの N は KB2 のです.
  {
    patternKey: "kono-no-desu",
    prompt: "Payung itu milik adik laki-laki saya.",
    answer: "その傘は弟のです。",
    kana: "そのかさはおとうとのです。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("弟", "おとうと", "adik laki-laki"),
    ],
  },
  {
    patternKey: "kono-no-desu",
    prompt: "Kamera di sana itu milik siapa?",
    answer: "あのカメラは誰のですか。",
    kana: "あのかめらはだれのですか。",
    keyVocab: [
      v("カメラ", "カメラ", "kamera"),
      v("誰", "だれ", "siapa"),
    ],
  },
  {
    patternKey: "kono-no-desu",
    prompt: "Buku di sana itu milik adik perempuan saya.",
    answer: "あの本は妹のです。",
    kana: "あのほんはいもうとのです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("妹", "いもうと", "adik perempuan"),
    ],
  },
  {
    patternKey: "kono-no-desu",
    prompt: "Tas ini milik kakak laki-laki saya.",
    answer: "この鞄は兄のです。",
    kana: "このかばんはあにのです。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("兄", "あに", "kakak laki-laki"),
    ],
  },
  {
    patternKey: "kono-no-desu",
    prompt: "Sepeda di sana itu milik ibu saya.",
    answer: "あの自転車は母のです。",
    kana: "あのじてんしゃはははのです。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("母", "はは", "ibu"),
    ],
  },
];

export { questions };