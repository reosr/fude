// Skenario latihan terjemahan bab 91 (N3 Bunpou 41).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 91,
  level: "N3",
  title: "N3 Bunpou 41: Ungkapan Waktu dan Interjeksi",
  patterns: [
    { key: "attoiumani", label: "あっという間に", grammarIndex: 0 },
    { key: "achikochi", label: "あちこち", grammarIndex: 1 },
    { key: "ara", label: "あら", grammarIndex: 2 },
    { key: "akumade", label: "あくまで", grammarIndex: 3 },
    { key: "akumademo", label: "あくまでも", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — あっという間に.
  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, seminggu sudah berlalu.",
    answer: "あっという間に、一週間が過ぎてしまった。",
    kana: "あっというまに、いっしゅうかんがすぎてしまった。",
    keyVocab: [
      v("一週間", "いっしゅうかん", "seminggu"),
      v("過ぎる", "すぎる", "berlalu"),
    ],
  },
  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, libur obon tiba.",
    answer: "あっという間に、お盆の休みがやってきた。",
    kana: "あっというまに、おぼんのやすみがやってきた。",
    keyVocab: [
      v("お盆", "おぼん", "obon"),
      v("休み", "やすみ", "libur"),
    ],
  },
  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, kelopak bunga sakura berguguran.",
    answer: "あっという間に、桜の花びらが散ってしまった。",
    kana: "あっというまに、さくらのはなびらがちってしまった。",
    keyVocab: [
      v("桜", "さくら", "sakura"),
      v("散る", "ちる", "berguguran"),
    ],
  },
  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, sampai di puncak gunung.",
    answer: "あっという間に、山の頂上に着いた。",
    kana: "あっというまに、やまのちょうじょうについた。",
    keyVocab: [
      v("山", "やま", "gunung"),
      v("頂上", "ちょうじょう", "puncak"),
    ],
  },
  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, kuenya habis terjual.",
    answer: "あっという間に、ケーキが売り切れた。",
    kana: "あっというまに、けーきがうりきれた。",
    keyVocab: [
      v("ケーキ", "ケーキ", "kue"),
      v("売り切れる", "うりきれる", "habis terjual"),
    ],
  },

  {
    patternKey: "attoiumani",
    prompt: "Dalam sekejap, sosoknya tidak terlihat lagi.",
    answer: "あっという間に、彼の姿が見えなくなった。",
    kana: "あっというまに、かれのすがたがみえなくなった。",
    keyVocab: [
      v("姿", "すがた", "sosok"),
      v("見える", "みえる", "terlihat"),
    ],
  },

  // Pola 1 — あちこち.
  {
    patternKey: "achikochi",
    prompt: "Di berbagai tempat di kota ini ada kuil tua.",
    answer: "この町のあちこちに古いお寺がある。",
    kana: "このまちのあちこちにふるいおてらがある。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("お寺", "おてら", "kuil"),
    ],
  },
  {
    patternKey: "achikochi",
    prompt: "Orang-orang berkumpul dari berbagai tempat.",
    answer: "あちこちから人が集まってきた。",
    kana: "あちこちからひとがあつまってきた。",
    keyVocab: [
      v("人", "ひと", "orang"),
      v("集まる", "あつまる", "berkumpul"),
    ],
  },
  {
    patternKey: "achikochi",
    prompt: "Saya ingin bepergian ke sana-sini.",
    answer: "僕はあちこちに旅行に行きたい。",
    kana: "ぼくはあちこちにりょこうにいきたい。",
    keyVocab: [
      v("僕", "ぼく", "saya (laki-laki)"),
      v("旅行", "りょこう", "bepergian"),
    ],
  },
  {
    patternKey: "achikochi",
    prompt: "Waktu kecil, saya bermain-main di mana-mana di sungai ini.",
    answer: "子供のころ、この川であちこち遊んだ。",
    kana: "こどものころ、このかわであちこちあそんだ。",
    keyVocab: [
      v("川", "かわ", "sungai"),
      v("遊ぶ", "あそぶ", "bermain"),
    ],
  },
  {
    patternKey: "achikochi",
    prompt: "Saya mencari barang yang sama di berbagai toko.",
    answer: "あちこちの店で同じ商品を探した。",
    kana: "あちこちのみせでおなじしょうひんをさがした。",
    keyVocab: [
      v("商品", "しょうひん", "barang"),
      v("探す", "さがす", "mencari"),
    ],
  },

  {
    patternKey: "achikochi",
    prompt: "Nenek punya teman di mana-mana.",
    answer: "祖母はあちこちに友達がいる。",
    kana: "そぼはあちこちにともだちがいる。",
    keyVocab: [
      v("祖母", "そぼ", "nenek"),
      v("友達", "ともだち", "teman"),
    ],
  },

  // Pola 2 — あら.
  {
    patternKey: "ara",
    prompt: "Aduh, jendelanya terbuka.",
    answer: "あら、窓が開いている。",
    kana: "あら、まどがあいている。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("開く", "あく", "terbuka"),
    ],
  },
  {
    patternKey: "ara",
    prompt: "Oh, ternyata kuncinya ada di tempat seperti ini.",
    answer: "あら、こんな所に鍵があった。",
    kana: "あら、こんなところにかぎがあった。",
    keyVocab: [
      v("所", "ところ", "tempat"),
      v("鍵", "かぎ", "kunci"),
    ],
  },
  {
    patternKey: "ara",
    prompt: "Aduh, sudah jam segini.",
    answer: "あら、もうこんな時間だ。",
    kana: "あら、もうこんなじかんだ。",
    keyVocab: [
      v("時間", "じかん", "jam/waktu"),
      v("もう", "もう", "sudah"),
    ],
  },
  {
    patternKey: "ara",
    prompt: "Oh, katanya besok hujan.",
    answer: "あら、明日は雨らしい。",
    kana: "あら、あしたはあめらしい。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("雨", "あめ", "hujan"),
    ],
  },
  {
    patternKey: "ara",
    prompt: "Oh, sepucuk surat datang darinya.",
    answer: "あら、彼から手紙が届いた。",
    kana: "あら、かれからてがみがとどいた。",
    keyVocab: [
      v("手紙", "てがみ", "surat"),
      v("届く", "とどく", "tiba/sampai"),
    ],
  },

  {
    patternKey: "ara",
    prompt: "Oh, telepon berbunyi.",
    answer: "あら、電話が鳴っている。",
    kana: "あら、でんわがなっている。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("鳴る", "なる", "berbunyi"),
    ],
  },

  // Pola 3 — あくまで.
  {
    patternKey: "akumade",
    prompt: "Saya akan memprosesnya tetap mengikuti aturan.",
    answer: "あくまで規則に従って処理します。",
    kana: "あくまできそくにしたがってしょりします。",
    keyVocab: [
      v("規則", "きそく", "aturan"),
      v("処理", "しょり", "pemrosesan"),
    ],
  },
  {
    patternKey: "akumade",
    prompt: "Target kami tetap juara.",
    answer: "あくまで目標は優勝です。",
    kana: "あくまでもくひょうはゆうしょうです。",
    keyVocab: [
      v("目標", "もくひょう", "target"),
      v("優勝", "ゆうしょう", "juara"),
    ],
  },
  {
    patternKey: "akumade",
    prompt: "Dia tetap tidak mengubah pendapatnya sendiri.",
    answer: "あくまで自分の考えを曲げない。",
    kana: "あくまでじぶんのかんがえをまげない。",
    keyVocab: [
      v("考え", "かんがえ", "pendapat"),
      v("曲げる", "まげる", "mengubah"),
    ],
  },
  {
    patternKey: "akumade",
    prompt: "Saya simpan sebagai catatan untuk berjaga-jaga.",
    answer: "あくまで記録として残しておく。",
    kana: "あくまできろくとしてのこしておく。",
    keyVocab: [
      v("記録", "きろく", "catatan"),
      v("残す", "のこす", "menyisakan"),
    ],
  },
  {
    patternKey: "akumade",
    prompt: "Menurut kami, tim kitalah yang pantas menang.",
    answer: "あくまで私たちのチームが勝つべきだ。",
    kana: "あくまでわたしたちのちーむがかつべきだ。",
    keyVocab: [
      v("チーム", "チーム", "tim"),
      v("勝つ", "かつ", "menang"),
    ],
  },

  {
    patternKey: "akumade",
    prompt: "Sesungguhnya perhitungan saya yang salah.",
    answer: "あくまで私の計算が間違っていた。",
    kana: "あくまでわたしのけいさんがまちがっていた。",
    keyVocab: [
      v("計算", "けいさん", "perhitungan"),
      v("間違う", "まちがう", "salah"),
    ],
  },

  // Pola 4 — あくまでも.
  {
    patternKey: "akumademo",
    prompt: "Tetap saja menghormati pendapat pihak lain.",
    answer: "あくまでも相手の意見を尊重する。",
    kana: "あくまでもあいてのいけんをそんちょうする。",
    keyVocab: [
      v("相手", "あいて", "pihak lain"),
      v("尊重", "そんちょう", "menghormati"),
    ],
  },
  {
    patternKey: "akumademo",
    prompt: "Tetap ingin menjaga keyakinan sendiri.",
    answer: "あくまでも自分の信念を守りたい。",
    kana: "あくまでもじぶんのしんねんをまもりたい。",
    keyVocab: [
      v("信念", "しんねん", "keyakinan"),
      v("守る", "まもる", "menjaga"),
    ],
  },
  {
    patternKey: "akumademo",
    prompt: "Tetap sebagai orang tua melindungi anak.",
    answer: "あくまでも親として子供を守る。",
    kana: "あくまでもおやとしてこどもをまもる。",
    keyVocab: [
      v("親", "おや", "orang tua"),
      v("子供", "こども", "anak"),
    ],
  },
  {
    patternKey: "akumademo",
    prompt: "Tetap tidak menyerah dalam pertandingan sampai akhir.",
    answer: "あくまでも最後まで試合をあきらめない。",
    kana: "あくまでもさいごまでしあいをあきらめない。",
    keyVocab: [
      v("最後", "さいご", "akhir"),
      v("あきらめる", "あきらめる", "menyerah"),
    ],
  },
  {
    patternKey: "akumademo",
    prompt: "Apa pun yang terjadi, saya berniat mengungkap kebenaran.",
    answer: "あくまでも、真実を明らかにするつもりだ。",
    kana: "あくまでも、しんじつをあきらかにするつもりだ。",
    keyVocab: [
      v("真実", "しんじつ", "kebenaran"),
      v("明らか", "あきらか", "jelas/terungkap"),
    ],
  },
  {
    patternKey: "akumademo",
    prompt: "Tetap akan terus mencari bukti.",
    answer: "あくまでも証拠を探し続ける。",
    kana: "あくまでもしょうこをさがしつづける。",
    keyVocab: [
      v("証拠", "しょうこ", "bukti"),
      v("探す", "さがす", "mencari"),
    ],
  },
];

export { questions };