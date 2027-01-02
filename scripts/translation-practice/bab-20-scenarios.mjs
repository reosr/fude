// Skenario latihan terjemahan bab 20 (gaya biasa dalam percakapan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 20,
  level: "N5",
  title: "Gaya Biasa dalam Percakapan",
  patterns: [
    { key: "doushi-futsukei", label: "Kata kerja 普通形", grammarIndex: 0 },
    { key: "ksi-futsukei", label: "KS-i 普通形", grammarIndex: 1 },
    { key: "ksna-futsukei", label: "KS-na 普通形", grammarIndex: 2 },
    { key: "kb-futsukei", label: "Kata benda 普通形", grammarIndex: 3 },
    { key: "futsutai-kaiwa", label: "普通体 dalam percakapan akrab", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Kata kerja 普通形.
  {
    patternKey: "doushi-futsukei",
    prompt: "Setiap malam saya membaca buku.",
    answer: "毎晩本を読む。",
    kana: "まいばんほんをよむ。",
    keyVocab: [
      v("毎晩", "まいばん", "setiap malam"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "doushi-futsukei",
    prompt: "Besok saya tidak pergi ke kantor.",
    answer: "明日会社へ行かない。",
    kana: "あしたかいしゃへいかない。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("会社", "かいしゃ", "kantor"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "doushi-futsukei",
    prompt: "Minggu lalu saya bertemu teman di stasiun.",
    answer: "先週駅で友達に会った。",
    kana: "せんしゅうえきでともだちにあった。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("駅", "えき", "stasiun"),
      v("友達", "ともだち", "teman"),
      v("会います", "あいます", "bertemu"),
    ],
  },
  {
    patternKey: "doushi-futsukei",
    prompt: "Kemarin saya tidak minum kopi.",
    answer: "昨日コーヒーを飲まなかった。",
    kana: "きのうこーひーをのまなかった。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("コーヒー", "コーヒー", "kopi"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "doushi-futsukei",
    prompt: "Ayah pulang ke rumah jam tujuh.",
    answer: "父は七時に家へ帰る。",
    kana: "ちちはしちじにいえへかえる。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("七時", "しちじ", "jam tujuh"),
      v("家", "いえ", "rumah"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "doushi-futsukei",
    prompt: "Kemarin saya tidak menulis surat.",
    answer: "昨日は手紙を書かなかった。",
    kana: "きのうはてがみをかかなかった。",
    keyVocab: [
      v("手紙", "てがみ", "surat"),
      v("書きます", "かきます", "menulis"),
    ],
  },

  // Pola 1 — KS-i 普通形.
  {
    patternKey: "ksi-futsukei",
    prompt: "Kamar ini luas.",
    answer: "この部屋は広い。",
    kana: "このへやはひろい。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "ksi-futsukei",
    prompt: "Masakan ini tidak enak.",
    answer: "この料理はおいしくない。",
    kana: "このりょうりはおいしくない。",
    keyVocab: [
      v("料理", "りょうり", "masakan"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "ksi-futsukei",
    prompt: "Pagi ini sangat dingin.",
    answer: "今朝はとても寒かった。",
    kana: "けさはとてもさむかった。",
    keyVocab: [
      v("今朝", "けさ", "pagi ini"),
      v("寒い", "さむい", "dingin"),
    ],
  },
  {
    patternKey: "ksi-futsukei",
    prompt: "Ujian minggu lalu tidak sulit.",
    answer: "先週の試験は難しくなかった。",
    kana: "せんしゅうのしけんはむずかしくなかった。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("試験", "しけん", "ujian"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "ksi-futsukei",
    prompt: "Film itu tidak bagus.",
    answer: "あの映画はよくない。",
    kana: "あのえいがはよくない。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("いい", "いい", "bagus"),
    ],
  },
  {
    patternKey: "ksi-futsukei",
    prompt: "Libur musim panas tahun lalu menyenangkan.",
    answer: "去年の夏休みは楽しかった。",
    kana: "きょねんのなつやすみはたのしかった。",
    keyVocab: [
      v("去年", "きょねん", "tahun lalu"),
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("楽しい", "たのしい", "menyenangkan"),
    ],
  },

  // Pola 2 — KS-na 普通形.
  {
    patternKey: "ksna-futsukei",
    prompt: "Perpustakaan itu tenang.",
    answer: "図書館は静かだ。",
    kana: "としょかんはしずかだ。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "ksna-futsukei",
    prompt: "Kemarin saya senggang.",
    answer: "昨日は暇だった。",
    kana: "きのうはひまだった。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("暇", "ひま", "senggang"),
    ],
  },
  {
    patternKey: "ksna-futsukei",
    prompt: "Ujian bulan lalu lebih mudah dari yang saya kira.",
    answer: "先月の試験は思ったより簡単だった。",
    kana: "せんげつのしけんはおもったよりかんたんだった。",
    keyVocab: [
      v("先月", "せんげつ", "bulan lalu"),
      v("試験", "しけん", "ujian"),
      v("思います", "おもいます", "berpikir/mengira"),
      v("簡単", "かんたん", "mudah"),
    ],
  },
  {
    patternKey: "ksna-futsukei",
    prompt: "Pesta kemarin sangat meriah.",
    answer: "昨日のパーティーはとてもにぎやかだった。",
    kana: "きのうのぱーてぃーはとてもにぎやかだった。",
    keyVocab: [
      v("パーティー", "パーティー", "pesta"),
      v("にぎやか", "にぎやか", "meriah/ramai"),
    ],
  },
  {
    patternKey: "ksna-futsukei",
    prompt: "Film itu tidak terkenal.",
    answer: "あの映画は有名じゃない。",
    kana: "あのえいがはゆうめいじゃない。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("有名", "ゆうめい", "terkenal"),
    ],
  },
  {
    patternKey: "ksna-futsukei",
    prompt: "Daerah ini juga tenang di malam hari.",
    answer: "この辺は夜も静かだ。",
    kana: "このへんはよるもしずかだ。",
    keyVocab: [
      v("この辺", "このへん", "daerah ini"),
      v("夜", "よる", "malam"),
      v("静か", "しずか", "tenang"),
    ],
  },

  // Pola 3 — Kata benda 普通形.
  {
    patternKey: "kb-futsukei",
    prompt: "Ibu adalah dokter.",
    answer: "母は医者だ。",
    kana: "はははいしゃだ。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("医者", "いしゃ", "dokter"),
    ],
  },
  {
    patternKey: "kb-futsukei",
    prompt: "Dia bukan karyawan perusahaan.",
    answer: "彼は会社員じゃない。",
    kana: "かれはかいしゃいんじゃない。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("会社員", "かいしゃいん", "karyawan perusahaan"),
    ],
  },
  {
    patternKey: "kb-futsukei",
    prompt: "Kemarin hari Minggu.",
    answer: "昨日は日曜日だった。",
    kana: "きのうはにちようびだった。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("日曜日", "にちようび", "hari Minggu"),
    ],
  },
  {
    patternKey: "kb-futsukei",
    prompt: "Sabtu minggu lalu saya bekerja.",
    answer: "先週の土曜日は仕事だった。",
    kana: "せんしゅうのどようびはしごとだった。",
    keyVocab: [
      v("土曜日", "どようび", "hari Sabtu"),
      v("仕事", "しごと", "pekerjaan"),
    ],
  },
  {
    patternKey: "kb-futsukei",
    prompt: "Teman saya orang Jepang.",
    answer: "友達は日本人だ。",
    kana: "ともだちはにほんじんだ。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("日本人", "にほんじん", "orang Jepang"),
    ],
  },
  {
    patternKey: "kb-futsukei",
    prompt: "Tahun lalu dia bukan guru.",
    answer: "去年、彼は先生じゃなかった。",
    kana: "きょねん、かれはせんせいじゃなかった。",
    keyVocab: [
      v("去年", "きょねん", "tahun lalu"),
      v("彼", "かれ", "dia"),
      v("先生", "せんせい", "guru"),
    ],
  },

  // Pola 4 — 普通体 dalam percakapan akrab.
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Saya akan bermain sepak bola di taman.",
    answer: "公園でサッカーをする。",
    kana: "こうえんでさっかーをする。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("サッカー", "サッカー", "sepak bola"),
      v("します", "します", "melakukan"),
    ],
  },
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Ya, pemandangan dari sini sangat bagus.",
    answer: "うん、ここからの景色はとてもいいよ。",
    kana: "うん、ここから（の）けしきはとてもいいよ。",
    keyVocab: [
      v("うん", "うん", "ya (akrab)"),
      v("景色", "けしき", "pemandangan"),
      v("とても", "とても", "sangat"),
    ],
  },
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Tidak, kemarin saya tidak pergi ke mana-mana.",
    answer: "ううん、昨日はどこへも行かなかった。",
    kana: "ううん、きのうはどこへもいかなかった。",
    keyVocab: [
      v("ううん", "ううん", "tidak (akrab)"),
      v("どこへも", "どこへも", "ke mana-mana pun"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Tidak, kelas bahasa Jepang tidak sulit.",
    answer: "ううん、日本語の授業は難しくなかったよ。",
    kana: "ううん、にほんごのじゅぎょうはむずかしくなかったよ。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("授業", "じゅぎょう", "kelas/pelajaran"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Ya, film yang saya tonton hari Minggu sangat bagus.",
    answer: "うん、日曜日に見た映画はとてもよかったよ。",
    kana: "うん、にちようびにみたえいがはとてもよかったよ。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("見ます", "みます", "menonton"),
      v("映画", "えいが", "film"),
      v("いい", "いい", "bagus"),
    ],
  },
  {
    patternKey: "futsutai-kaiwa",
    prompt: "Tidak, kamar itu tidak terlalu bersih.",
    answer: "ううん、あの部屋はあまりきれいじゃないよ。",
    kana: "ううん、あのへやはあまりきれいじゃないよ。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("あまり", "あまり", "tidak terlalu"),
      v("きれい", "きれい", "bersih"),
    ],
  },
];

export { questions };