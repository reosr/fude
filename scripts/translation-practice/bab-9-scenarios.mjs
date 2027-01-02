// Skenario latihan terjemahan bab 9 (kesukaan dan kemampuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 9,
  level: "N5",
  title: "Kesukaan dan Kemampuan",
  patterns: [
    { key: "suki-kirai", label: "N が 好きです／嫌いです", grammarIndex: 0 },
    { key: "jouzu-heta", label: "N が 上手です／下手です", grammarIndex: 1 },
    { key: "wakarimasu", label: "N が 分かります", grammarIndex: 2 },
    { key: "ga-arimasu", label: "N が あります", grammarIndex: 3 },
    { key: "kara-alasan", label: "Alasan + から", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — 好き／嫌い.
  {
    patternKey: "suki-kirai",
    prompt: "Kakak perempuan saya suka film.",
    answer: "姉は映画が好きです。",
    kana: "あねはえいががすきです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("映画", "えいが", "film"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "suki-kirai",
    prompt: "Saya tidak suka dansa.",
    answer: "私はダンスが嫌いです。",
    kana: "わたしはだんすがきらいです。",
    keyVocab: [
      v("ダンス", "ダンス", "dansa"),
      v("嫌い", "きらい", "tidak suka"),
    ],
  },
  {
    patternKey: "suki-kirai",
    prompt: "Adik perempuan saya tidak suka olahraga.",
    answer: "妹はスポーツが嫌いです。",
    kana: "いもうとはすぽーつがきらいです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("スポーツ", "スポーツ", "olahraga"),
      v("嫌い", "きらい", "tidak suka"),
    ],
  },
  {
    patternKey: "suki-kirai",
    prompt: "Ayah sangat suka musik klasik.",
    answer: "父はクラシック音楽がとても好きです。",
    kana: "ちちはくらしっくおんがくがとてもすきです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("クラシック音楽", "クラシックおんがく", "musik klasik"),
      v("とても", "とても", "sangat"),
    ],
  },
  {
    patternKey: "suki-kirai",
    prompt: "Saya suka perjalanan.",
    answer: "私は旅行が好きです。",
    kana: "わたしはりょこうがすきです。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "suki-kirai",
    prompt: "Adik laki-laki saya suka sekali karaoke.",
    answer: "弟はカラオケがとても好きです。",
    kana: "おとうとはからおけがとてもすきです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("カラオケ", "カラオケ", "karaoke"),
    ],
  },

  // Pola 1 — 上手／下手.
  {
    patternKey: "jouzu-heta",
    prompt: "Kakak perempuan saya pandai bermain piano.",
    answer: "姉はピアノが上手です。",
    kana: "あねはぴあのがじょうずです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("ピアノ", "ピアノ", "piano"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "jouzu-heta",
    prompt: "Saya kurang pandai berbahasa Inggris.",
    answer: "私は英語が下手です。",
    kana: "わたしはえいごがへたです。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("下手", "へた", "kurang pandai"),
    ],
  },
  {
    patternKey: "jouzu-heta",
    prompt: "Teman saya pandai bermain bisbol.",
    answer: "友達は野球が上手です。",
    kana: "ともだちはやきゅうがじょうずです。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("野球", "やきゅう", "bisbol"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "jouzu-heta",
    prompt: "Adik laki-laki saya kurang pandai berenang.",
    answer: "弟は泳ぐのが下手です。",
    kana: "おとうとはおよぐのがへたです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("泳ぎます", "およぎます", "berenang"),
      v("下手", "へた", "kurang pandai"),
    ],
  },
  {
    patternKey: "jouzu-heta",
    prompt: "Kakak laki-laki saya pandai menyanyi.",
    answer: "兄は歌が上手です。",
    kana: "あにはうたがじょうずです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("歌", "うた", "lagu"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "jouzu-heta",
    prompt: "Adik perempuan saya kurang pandai berhitung.",
    answer: "妹は計算が下手です。",
    kana: "いもうとはけいさんがへたです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("計算", "けいさん", "hitungan/berhitung"),
      v("下手", "へた", "kurang pandai"),
    ],
  },

  // Pola 2 — 分かります.
  {
    patternKey: "wakarimasu",
    prompt: "Saya cukup mengerti hiragana.",
    answer: "私はひらがながだいたい分かります。",
    kana: "わたしはひらがながだいたいわかります。",
    keyVocab: [
      v("ひらがな", "ひらがな", "huruf hiragana"),
      v("だいたい", "だいたい", "kira-kira/cukup"),
      v("分かります", "わかります", "mengerti"),
    ],
  },
  {
    patternKey: "wakarimasu",
    prompt: "Saya sama sekali tidak mengerti bahasa Prancis.",
    answer: "私はフランス語がぜんぜん分かりません。",
    kana: "わたしはふらんすごがぜんぜんわかりません。",
    keyVocab: [
      v("フランス語", "フランスご", "bahasa Prancis"),
      v("ぜんぜん", "ぜんぜん", "sama sekali"),
      v("分かります", "わかります", "mengerti"),
    ],
  },
  {
    patternKey: "wakarimasu",
    prompt: "Apakah kamu mengerti arti kata ini?",
    answer: "この言葉の意味が分かりますか。",
    kana: "このことばのいみがわかりますか。",
    keyVocab: [
      v("言葉", "ことば", "kata"),
      v("意味", "いみ", "arti"),
    ],
  },
  {
    patternKey: "wakarimasu",
    prompt: "Teman saya tidak begitu mengerti bahasa Jepang.",
    answer: "友達は日本語があまり分かりません。",
    kana: "ともだちはにほんごがあまりわかりません。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("あまり", "あまり", "tidak begitu"),
    ],
  },
  {
    patternKey: "wakarimasu",
    prompt: "Ibu saya mengerti bahasa Inggris dengan baik.",
    answer: "母は英語がよく分かります。",
    kana: "はははえいごがよくわかります。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("英語", "えいご", "bahasa Inggris"),
      v("よく", "よく", "dengan baik"),
    ],
  },
  {
    patternKey: "wakarimasu",
    prompt: "Saya tidak mengerti pertanyaan itu.",
    answer: "私はその質問が分かりません。",
    kana: "わたしはそのしつもんがわかりません。",
    keyVocab: [
      v("質問", "しつもん", "pertanyaan"),
      v("分かります", "わかります", "mengerti"),
    ],
  },

  // Pola 3 — があります.
  {
    patternKey: "ga-arimasu",
    prompt: "Saya punya banyak buku.",
    answer: "私は本がたくさんあります。",
    kana: "わたしはほんがたくさんあります。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("たくさん", "たくさん", "banyak"),
      v("あります", "あります", "ada/memiliki"),
    ],
  },
  {
    patternKey: "ga-arimasu",
    prompt: "Apakah kamu punya uang kecil?",
    answer: "細かいお金がありますか。",
    kana: "こまかいおかねがありますか。",
    keyVocab: [
      v("細かいお金", "こまかいおかね", "uang kecil/receh"),
      v("あります", "あります", "punya/ada"),
    ],
  },
  {
    patternKey: "ga-arimasu",
    prompt: "Minggu depan ada ujian.",
    answer: "来週、テストがあります。",
    kana: "らいしゅう、てすとがあります。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("テスト", "テスト", "ujian"),
    ],
  },
  {
    patternKey: "ga-arimasu",
    prompt: "Saya ada janji dengan teman.",
    answer: "私は友達と約束があります。",
    kana: "わたしはともだちとやくそくがあります。",
    keyVocab: [
      v("約束", "やくそく", "janji"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "ga-arimasu",
    prompt: "Saya tidak punya uang hari ini.",
    answer: "今日はお金がありません。",
    kana: "きょうはおかねがありません。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("お金", "おかね", "uang"),
      v("ありません", "ありません", "tidak punya/ada"),
    ],
  },
  {
    patternKey: "ga-arimasu",
    prompt: "Adik perempuan saya punya banyak mainan.",
    answer: "妹はおもちゃがたくさんあります。",
    kana: "いもうとはおもちゃがたくさんあります。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("おもちゃ", "おもちゃ", "mainan"),
      v("たくさん", "たくさん", "banyak"),
    ],
  },

  // Pola 4 — から (alasan).
  {
    patternKey: "kara-alasan",
    prompt: "Karena tidak punya uang, saya tidak membeli mobil.",
    answer: "お金がありませんから、車を買いません。",
    kana: "おかねがありませんから、くるまをかいません。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("車", "くるま", "mobil"),
      v("買います", "かいます", "membeli"),
      v("から", "から", "karena"),
    ],
  },
  {
    patternKey: "kara-alasan",
    prompt: "Karena besok libur, saya pergi ke Kyoto.",
    answer: "明日休みですから、京都へ行きます。",
    kana: "あしたやすみですから、きょうとへいきます。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("休み", "やすみ", "libur"),
      v("京都", "きょうと", "Kyoto"),
    ],
  },
  {
    patternKey: "kara-alasan",
    prompt: "Mengapa kamu tidak makan sayur?",
    answer: "どうして野菜を食べませんか。",
    kana: "どうしてやさいをたべませんか。",
    keyVocab: [
      v("どうして", "どうして", "mengapa"),
      v("野菜", "やさい", "sayur"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "kara-alasan",
    prompt: "Karena hujan, saya tidak pergi ke taman.",
    answer: "雨ですから、公園へ行きません。",
    kana: "あめですから、こうえんへいきません。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("公園", "こうえん", "taman"),
    ],
  },
  {
    patternKey: "kara-alasan",
    prompt: "Karena suka musik jazz, saya membeli banyak CD.",
    answer: "ジャズが好きですから、CDをたくさん買います。",
    kana: "じゃずがすきですから、しーでぃーをたくさんかいます。",
    keyVocab: [
      v("ジャズ", "ジャズ", "jazz"),
      v("CD", "シーディー", "CD"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "kara-alasan",
    prompt: "Mengapa kamu datang ke Jepang?",
    answer: "どうして日本へ来ましたか。",
    kana: "どうしてにほんへきましたか。",
    keyVocab: [
      v("どうして", "どうして", "mengapa"),
      v("日本", "にほん", "Jepang"),
      v("来ます", "きます", "datang"),
    ],
  },
];

export { questions };