// Skenario latihan terjemahan bab 42 (tujuan, kegunaan, waktu, jumlah).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 42,
  level: "N4",
  title: "Tujuan, Kegunaan, Waktu, dan Jumlah",
  patterns: [
    { key: "tame-ni", label: "N の／Vる + ために", grammarIndex: 0 },
    { key: "you-ni", label: "Vる／Vない／V potensial + ように", grammarIndex: 1 },
    { key: "no-ni-tsukaimasu", label: "N に／Vる のに + 使います", grammarIndex: 2 },
    { key: "no-ni-ii", label: "N に／Vる のに + いい／便利です", grammarIndex: 3 },
    { key: "no-ni-kakarimasu", label: "Vる のに + waktu／biaya + かかります", grammarIndex: 4 },
    { key: "suryou-wa-mo", label: "数量 + は／も", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — ために.
  {
    patternKey: "tame-ni",
    prompt: "Demi impian, saya menabung sedikit demi sedikit.",
    answer: "夢のために、少しずつお金を貯めています。",
    kana: "ゆめのために、すこしずつおかねをためています。",
    keyVocab: [
      v("夢", "ゆめ", "impian"),
      v("少しずつ", "すこしずつ", "sedikit demi sedikit"),
      v("お金", "おかね", "uang"),
      v("貯めます", "ためます", "menabung"),
    ],
  },
  {
    patternKey: "tame-ni",
    prompt: "Untuk membeli sepeda baru, dia bekerja paruh waktu.",
    answer: "新しい自転車を買うために、アルバイトをしています。",
    kana: "あたらしいじてんしゃをかうために、あるばいとをしています。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("買います", "かいます", "membeli"),
      v("アルバイト", "アルバイト", "kerja paruh waktu"),
    ],
  },
  {
    patternKey: "tame-ni",
    prompt: "Demi orang tua, saya ingin menjadi dokter.",
    answer: "両親のために、医者になりたいです。",
    kana: "りょうしんのために、いしゃになりたいです。",
    keyVocab: [
      v("両親", "りょうしん", "orang tua"),
      v("医者", "いしゃ", "dokter"),
    ],
  },
  {
    patternKey: "tame-ni",
    prompt: "Untuk lulus ujian, dia berlatih soal setiap hari.",
    answer: "試験に合格するために、毎日問題を解いています。",
    kana: "しけんにごうかくするために、まいにちもんだいをといています。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("合格", "ごうかく", "lulus"),
      v("問題", "もんだい", "soal"),
      v("解きます", "ときます", "menyelesaikan"),
    ],
  },
  {
    patternKey: "tame-ni",
    prompt: "Demi perdamaian dunia, kami mengumpulkan sumbangan.",
    answer: "世界の平和のために、募金を集めています。",
    kana: "せかいのへいわのために、ぼきんをあつめています。",
    keyVocab: [
      v("世界", "せかい", "dunia"),
      v("平和", "へいわ", "perdamaian"),
      v("募金", "ぼきん", "sumbangan"),
      v("集めます", "あつめます", "mengumpulkan"),
    ],
  },

  // Pola 1 — ように.
  {
    patternKey: "you-ni",
    prompt: "Agar bisa berbahasa Jepang, saya menonton berita Jepang.",
    answer: "日本語が分かるように、日本のニュースを見ています。",
    kana: "にほんごがわかるように、にほんのにゅーすをみています。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("分かります", "わかります", "memahami"),
      v("ニュース", "ニュース", "berita"),
    ],
  },
  {
    patternKey: "you-ni",
    prompt: "Agar tidak lupa, saya memasang pengingat di ponsel.",
    answer: "忘れないように、携帯にリマインダーを入れています。",
    kana: "わすれないように、けいたいにりまいんだーをいれています。",
    keyVocab: [
      v("忘れます", "わすれます", "lupa"),
      v("携帯", "けいたい", "ponsel"),
      v("入れます", "いれます", "memasukkan"),
    ],
  },
  {
    patternKey: "you-ni",
    prompt: "Agar bisa tidur lebih cepat, dia tidak melihat ponsel di malam hari.",
    answer: "早く眠れるように、夜は携帯を見ないようにしています。",
    kana: "はやくねむれるように、よるはけいたいをみないようにしています。",
    keyVocab: [
      v("早く", "はやく", "cepat"),
      v("眠れます", "ねむれます", "bisa tidur"),
      v("夜", "よる", "malam"),
    ],
  },
  {
    patternKey: "you-ni",
    prompt: "Supaya anak bisa menyeberang jalan dengan aman, saya mengajarkan peraturan lalu lintas.",
    answer: "子どもが安全に道を渡れるように、交通ルールを教えています。",
    kana: "こどもがあんぜんにみちをわたれるように、こうつうるーるをおしえています。",
    keyVocab: [
      v("安全", "あんぜん", "aman"),
      v("道", "みち", "jalan"),
      v("渡ります", "わたります", "menyeberang"),
      v("交通", "こうつう", "lalu lintas"),
    ],
  },
  {
    patternKey: "you-ni",
    prompt: "Agar tidak terlambat di hari ujian, saya menyiapkan jam weker.",
    answer: "試験の日に遅れないように、目覚ましをセットしました。",
    kana: "しけんのひにおくれないように、めざましをせっとしました。",
    keyVocab: [
      v("日", "ひ", "hari"),
      v("遅れます", "おくれます", "terlambat"),
      v("目覚まし", "めざまし", "jam weker"),
    ],
  },

  // Pola 2 — のに 使います.
  {
    patternKey: "no-ni-tsukaimasu",
    prompt: "Pisau ini digunakan untuk mengupas buah.",
    answer: "この包丁は果物の皮をむくのに使います。",
    kana: "このほうちょうはくだもののかわをむくのにつかいます。",
    keyVocab: [
      v("包丁", "ほうちょう", "pisau dapur"),
      v("果物", "くだもの", "buah"),
      v("皮", "かわ", "kulit"),
      v("むきます", "むきます", "mengupas"),
    ],
  },
  {
    patternKey: "no-ni-tsukaimasu",
    prompt: "Termometer ini digunakan untuk mengukur panas tubuh anak.",
    answer: "この体温計は子どもの熱を測るのに使います。",
    kana: "このたいおんけいはこどものねつをはかるのにつかいます。",
    keyVocab: [
      v("体温計", "たいおんけい", "termometer"),
      v("子ども", "こども", "anak"),
      v("熱", "ねつ", "panas tubuh"),
      v("測ります", "はかります", "mengukur"),
    ],
  },
  {
    patternKey: "no-ni-tsukaimasu",
    prompt: "Kain ini digunakan untuk membungkus kado.",
    answer: "この布はプレゼントを包むのに使います。",
    kana: "このぬのはぷれぜんとをつつむのにつかいます。",
    keyVocab: [
      v("布", "ぬの", "kain"),
      v("プレゼント", "プレゼント", "kado"),
      v("包みます", "つつみます", "membungkus"),
    ],
  },
  {
    patternKey: "no-ni-tsukaimasu",
    prompt: "Kamar kecil ini dipakai untuk menyimpan barang.",
    answer: "この小さな部屋は荷物を置くのに使います。",
    kana: "このちいさなへやはにもつをおくのにつかいます。",
    keyVocab: [
      v("小さい", "ちいさい", "kecil"),
      v("部屋", "へや", "kamar"),
      v("荷物", "にもつ", "barang"),
      v("置きます", "おきます", "menaruh"),
    ],
  },
  {
    patternKey: "no-ni-tsukaimasu",
    prompt: "Mixer ini digunakan untuk mencampur bahan kue.",
    answer: "このミキサーはケーキの材料を混ぜるのに使います。",
    kana: "このみきさーはけーきのざいりょうをまぜるのにつかいます。",
    keyVocab: [
      v("ミキサー", "ミキサー", "mixer"),
      v("ケーキ", "ケーキ", "kue"),
      v("材料", "ざいりょう", "bahan"),
      v("混ぜます", "まぜます", "mencampur"),
    ],
  },

  // Pola 3 — のに いい／便利.
  {
    patternKey: "no-ni-ii",
    prompt: "Sepatu bot ini bagus untuk musim dingin.",
    answer: "この長靴は冬にいいです。",
    kana: "このながぐつはふゆにいいです。",
    keyVocab: [
      v("長靴", "ながぐつ", "sepatu bot"),
      v("冬", "ふゆ", "musim dingin"),
    ],
  },
  {
    patternKey: "no-ni-ii",
    prompt: "Kantong ini praktis untuk membawa bekal.",
    answer: "この袋はお弁当を運ぶのに便利です。",
    kana: "このふくろはおべんとうをはこぶのにべんりです。",
    keyVocab: [
      v("袋", "ふくろ", "kantong"),
      v("お弁当", "おべんとう", "bekal"),
      v("運びます", "はこびます", "membawa"),
      v("便利", "べんり", "praktis"),
    ],
  },
  {
    patternKey: "no-ni-ii",
    prompt: "Kotak plastik itu tidak praktis untuk menyimpan makanan panas.",
    answer: "あのプラスチックの箱は熱い食べ物を入れるのに不便です。",
    kana: "あのぷらすちっくのはこはあついたべものをいれるのにふべんです。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("熱い", "あつい", "panas"),
      v("食べ物", "たべもの", "makanan"),
      v("不便", "ふべん", "tidak praktis"),
    ],
  },
  {
    patternKey: "no-ni-ii",
    prompt: "Kuas ini bagus untuk mengecat tembok.",
    answer: "この刷毛は壁を塗るのにいいです。",
    kana: "このはけはかべをぬるのにいいです。",
    keyVocab: [
      v("刷毛", "はけ", "kuas"),
      v("壁", "かべ", "tembok"),
      v("塗ります", "ぬります", "mengecat"),
    ],
  },
  {
    patternKey: "no-ni-ii",
    prompt: "Lampu kecil ini praktis untuk membaca di malam hari.",
    answer: "この小さなライトは夜に本を読むのに便利です。",
    kana: "このちいさならいとはよるにほんをよむのにべんりです。",
    keyVocab: [
      v("ライト", "ライト", "lampu"),
      v("夜", "よる", "malam"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },

  // Pola 4 — のに かかります.
  {
    patternKey: "no-ni-kakarimasu",
    prompt: "Dibutuhkan dua jam untuk sampai ke Osaka dengan Shinkansen.",
    answer: "新幹線で大阪まで行くのに二時間かかります。",
    kana: "しんかんせんでおおさかまでいくのににじかんかかります。",
    keyVocab: [
      v("新幹線", "しんかんせん", "Shinkansen"),
      v("大阪", "おおさか", "Osaka"),
      v("二時間", "にじかん", "dua jam"),
    ],
  },
  {
    patternKey: "no-ni-kakarimasu",
    prompt: "Saya butuh tiga hari untuk menyelesaikan laporan ini.",
    answer: "このレポートを完成するのに三日かかりました。",
    kana: "このれぽーとをかんせいするのにみっかかかりました。",
    keyVocab: [
      v("レポート", "レポート", "laporan"),
      v("完成", "かんせい", "selesai"),
      v("三日", "みっか", "tiga hari"),
    ],
  },
  {
    patternKey: "no-ni-kakarimasu",
    prompt: "Berapa lama waktu yang dibutuhkan untuk memasak kari?",
    answer: "カレーを作るのにどのくらいかかりますか。",
    kana: "かれーをつくるのにどのくらいかかりますか。",
    keyVocab: [
      v("カレー", "カレー", "kari"),
      v("作ります", "つくります", "membuat"),
      v("どのくらい", "どのくらい", "berapa lama"),
    ],
  },
  {
    patternKey: "no-ni-kakarimasu",
    prompt: "Dibutuhkan sekitar lima ribu yen untuk membeli bahan-bahan.",
    answer: "材料を買うのに五千円ぐらいかかります。",
    kana: "ざいりょうをかうのにごせんえんぐらいかかります。",
    keyVocab: [
      v("材料", "ざいりょう", "bahan"),
      v("買います", "かいます", "membeli"),
      v("五千円", "ごせんえん", "lima ribu yen"),
    ],
  },
  {
    patternKey: "no-ni-kakarimasu",
    prompt: "Dibutuhkan sejam untuk berkeliling kebun binatang.",
    answer: "動物園の中を回るのに一時間かかります。",
    kana: "どうぶつえんのなかをまわるのにいちじかんかかります。",
    keyVocab: [
      v("動物園", "どうぶつえん", "kebun binatang"),
      v("中", "なか", "dalam"),
      v("回ります", "まわります", "berkeliling"),
      v("一時間", "いちじかん", "satu jam"),
    ],
  },

  // Pola 5 — 数量 + は／も.
  {
    patternKey: "suryou-wa-mo",
    prompt: "Menulis laporan ini butuh setidaknya dua jam.",
    answer: "このレポートを書くのに二時間はかかります。",
    kana: "このれぽーとをかくのににじかんはかかります。",
    keyVocab: [
      v("レポート", "レポート", "laporan"),
      v("書きます", "かきます", "menulis"),
      v("二時間", "にじかん", "dua jam"),
    ],
  },
  {
    patternKey: "suryou-wa-mo",
    prompt: "Sampai dua jam dia mengerjakan PR.",
    answer: "彼は宿題をするのに二時間もかかりました。",
    kana: "かれはしゅくだいをするのににじかんもかかりました。",
    keyVocab: [
      v("宿題", "しゅくだい", "pekerjaan rumah"),
      v("二時間", "にじかん", "dua jam"),
    ],
  },
  {
    patternKey: "suryou-wa-mo",
    prompt: "Sepatu itu harganya sampai tiga puluh ribu yen.",
    answer: "あの靴は三万円もしました。",
    kana: "あのくつはさんまんえんもしました。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("三万円", "さんまんえん", "tiga puluh ribu yen"),
    ],
  },
  {
    patternKey: "suryou-wa-mo",
    prompt: "Sampai tiga ratus siswa berkumpul di lapangan.",
    answer: "グラウンドには学生が三百人も集まりました。",
    kana: "ぐらうんどにはがくせいがさんびゃくにんもあつまりました。",
    keyVocab: [
      v("グラウンド", "グラウンド", "lapangan"),
      v("学生", "がくせい", "siswa"),
      v("三百人", "さんびゃくにん", "tiga ratus orang"),
      v("集まります", "あつまります", "berkumpul"),
    ],
  },
  {
    patternKey: "suryou-wa-mo",
    prompt: "Setidaknya tiga jam untuk membersihkan seluruh rumah.",
    answer: "家全体を掃除するのに三時間はかかります。",
    kana: "いえぜんたいをそうじするのにさんじかんはかかります。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("全体", "ぜんたい", "seluruh"),
      v("掃除", "そうじ", "membersihkan"),
      v("三時間", "さんじかん", "tiga jam"),
    ],
  },
];

export { questions };