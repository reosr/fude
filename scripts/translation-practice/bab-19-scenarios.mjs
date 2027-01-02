// Skenario latihan terjemahan bab 19 (pengalaman dan perubahan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 19,
  level: "N5",
  title: "Pengalaman dan Perubahan",
  patterns: [
    { key: "vta-kei", label: "Vた形", grammarIndex: 0 },
    { key: "ta-koto-ga-aru", label: "Vたことがあります／ありません", grammarIndex: 1 },
    { key: "tari-tari", label: "Vたり、Vたりします", grammarIndex: 2 },
    { key: "ku-narimasu", label: "KS くなります／になります", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — Vた形.
  {
    patternKey: "vta-kei",
    prompt: "Tadi malam saya menelepon teman.",
    answer: "ゆうべ友達に電話をかけた。",
    kana: "ゆうべともだちにでんわをかけた。",
    keyVocab: [
      v("ゆうべ", "ゆうべ", "tadi malam"),
      v("電話", "でんわ", "telepon"),
      v("かけます", "かけます", "menelepon"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Minggu lalu saya membeli sepatu di toko itu.",
    answer: "先週その店で靴を買った。",
    kana: "せんしゅうそのみせでくつをかった。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("店", "みせ", "toko"),
      v("靴", "くつ", "sepatu"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Pagi ini saya bangun jam enam.",
    answer: "今朝六時に起きた。",
    kana: "けさろくじにおきた。",
    keyVocab: [
      v("今朝", "けさ", "pagi ini"),
      v("六時", "ろくじ", "jam enam"),
      v("起きます", "おきます", "bangun"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Kemarin siang saya belajar di perpustakaan.",
    answer: "昨日の午後図書館で勉強した。",
    kana: "きのうのごごとしょかんでべんきょうした。",
    keyVocab: [
      v("午後", "ごご", "siang/sore"),
      v("図書館", "としょかん", "perpustakaan"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Bulan lalu saya pergi bermain ke rumah nenek.",
    answer: "先月祖母の家へ遊びに行った。",
    kana: "せんげつそぼのいえへあそびにいった。",
    keyVocab: [
      v("先月", "せんげつ", "bulan lalu"),
      v("祖母", "そぼ", "nenek"),
      v("遊びます", "あそびます", "bermain"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Waktu kecil saya berenang di sungai.",
    answer: "子どものころ川で泳いだ。",
    kana: "こどものころかわでおよいだ。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("川", "かわ", "sungai"),
      v("泳ぎます", "およぎます", "berenang"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Tadi malam saya makan kari.",
    answer: "ゆうべはカレーを食べた。",
    kana: "ゆうべはかれーをたべた。",
    keyVocab: [
      v("カレー", "カレー", "kari"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "vta-kei",
    prompt: "Hari Minggu saya menonton film bersama teman.",
    answer: "日曜日に友達と映画を見た。",
    kana: "にちようびにともだちとえいがをみた。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("友達", "ともだち", "teman"),
      v("映画", "えいが", "film"),
      v("見ます", "みます", "menonton"),
    ],
  },

  // Pola 1 — Vたことがあります／ありません.
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Waktu SMA saya pernah pergi ke Kyoto bersama keluarga.",
    answer: "高校のとき家族と京都へ行ったことがあります。",
    kana: "こうこうのときかぞくとぎょうとへいったことがあります。",
    keyVocab: [
      v("高校", "こうこう", "SMA"),
      v("家族", "かぞく", "keluarga"),
      v("京都", "きょうと", "Kyoto"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Saya pernah bermain ski di Hokkaido.",
    answer: "北海道でスキーをしたことがあります。",
    kana: "ほっかいどうですきーをしたことがあります。",
    keyVocab: [
      v("北海道", "ほっかいどう", "Hokkaido"),
      v("スキー", "スキー", "ski"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Apakah waktu kecil kamu pernah menunggang gajah?",
    answer: "子どものとき象に乗ったことがありますか。",
    kana: "こどものときぞうにのったことがありますか。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("象", "ぞう", "gajah"),
      v("乗ります", "のります", "menunggang/naik"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Saya pernah belajar bahasa Prancis di universitas.",
    answer: "大学でフランス語を勉強したことがあります。",
    kana: "だいがくでふらんすごをべんきょうしたことがあります。",
    keyVocab: [
      v("大学", "だいがく", "universitas"),
      v("フランス語", "ふらんすご", "bahasa Prancis"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Saya sama sekali belum pernah naik Shinkansen.",
    answer: "新幹線に乗ったことは一度もありません。",
    kana: "しんかんせんにのったことはいちどもありません。",
    keyVocab: [
      v("新幹線", "しんかんせん", "kereta Shinkansen"),
      v("一度も", "いちども", "tidak pernah sama sekali"),
      v("乗ります", "のります", "naik"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Saya belum pernah naik Menara Tokyo.",
    answer: "まだ東京タワーに登ったことがありません。",
    kana: "まだとうきょうたわーにのぼったことがありません。",
    keyVocab: [
      v("東京タワー", "とうきょうたわー", "Menara Tokyo"),
      v("登ります", "のぼります", "naik/mendaki"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Waktu kecil saya pernah memukul drum di festival.",
    answer: "子どものとき、お祭りで太鼓をたたいたことがあります。",
    kana: "こどものとき、おまつりでたいこをたたいたことがあります。",
    keyVocab: [
      v("お祭り", "おまつり", "festival"),
      v("太鼓", "たいこ", "drum"),
      v("たたきます", "たたきます", "memukul"),
    ],
  },
  {
    patternKey: "ta-koto-ga-aru",
    prompt: "Saya pernah menulis surat kepada teman di luar negeri.",
    answer: "外国の友達に手紙を書いたことがあります。",
    kana: "がいこくのともだちにてがみをかいたことがあります。",
    keyVocab: [
      v("外国", "がいこく", "luar negeri"),
      v("手紙", "てがみ", "surat"),
      v("書きます", "かきます", "menulis"),
    ],
  },

  // Pola 2 — Vたり、Vたりします.
  {
    patternKey: "tari-tari",
    prompt: "Akhir pekan saya melakukan hal-hal seperti membersihkan kamar dan membaca buku.",
    answer: "週末は部屋を掃除したり、本を読んだりします。",
    kana: "しゅうまつはへやをそうじしたり、ほんをよんだりします。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("掃除", "そうじ", "bersih-bersih"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Kemarin saya melakukan hal-hal seperti mengobrol dengan teman dan bermain game.",
    answer: "昨日は友達とおしゃべりをしたり、ゲームをしたりしました。",
    kana: "きのうはともだちとおしゃべりをしたり、げーむをしたりしました。",
    keyVocab: [
      v("おしゃべり", "おしゃべり", "mengobrol"),
      v("ゲーム", "ゲーム", "permainan/game"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Pada hari libur saya melakukan hal-hal seperti jalan-jalan dengan anjing dan pergi belanja.",
    answer: "休みの日は犬と散歩したり、買い物に行ったりします。",
    kana: "やすみのひはいぬとさんぽしたり、かいものにいったりします。",
    keyVocab: [
      v("休みの日", "やすみのひ", "hari libur"),
      v("犬", "いぬ", "anjing"),
      v("散歩", "さんぽ", "jalan-jalan"),
      v("買い物", "かいもの", "belanja"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Tadi pagi saya minum kopi, makan roti, dan sebagainya.",
    answer: "今朝はコーヒーを飲んだり、パンを食べたりしました。",
    kana: "けさはこーひーをのんだり、ぱんをたべたりしました。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("パン", "パン", "roti"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Selama perjalanan saya melakukan hal-hal seperti memotret dan membeli oleh-oleh.",
    answer: "旅行中は写真を撮ったり、お土産を買ったりしました。",
    kana: "りょこうちゅうはしゃしんをとったり、おみやげをかったりしました。",
    keyVocab: [
      v("旅行中", "りょこうちゅう", "selama perjalanan"),
      v("写真", "しゃしん", "foto"),
      v("お土産", "おみやげ", "oleh-oleh"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Hari Minggu saya melakukan hal-hal seperti bermain di taman dengan anak dan menggambar.",
    answer: "日曜日は子どもと公園で遊んだり、絵を描いたりします。",
    kana: "にちようびはこどもとこうえんであそんだり、えをかいたりします。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("絵", "え", "gambar/lukisan"),
      v("描きます", "かきます", "menggambar"),
    ],
  },
  {
    patternKey: "tari-tari",
    prompt: "Di malam hari saya mendengarkan musik, main internet, dan sebagainya.",
    answer: "夜は音楽を聞いたり、インターネットをしたりします。",
    kana: "よるはおんがくをきいたり、いんたーねっとをしたりします。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("音楽", "おんがく", "musik"),
      v("インターネット", "インターネット", "internet"),
    ],
  },

  // Pola 3 — KS くなります／になります.
  {
    patternKey: "ku-narimasu",
    prompt: "Akhir-akhir ini belajar bahasa Jepang menjadi menyenangkan.",
    answer: "最近、日本語の勉強が楽しくなりました。",
    kana: "さいきん、にほんごのべんきょうがたのしくなりました。",
    keyVocab: [
      v("最近", "さいきん", "akhir-akhir ini"),
      v("勉強", "べんきょう", "belajar"),
      v("楽しい", "たのしい", "menyenangkan"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Hari-hari ini udara makin panas.",
    answer: "だんだん暑くなりました。",
    kana: "だんだんあつくなりました。",
    keyVocab: [
      v("だんだん", "だんだん", "berangsur-angsur"),
      v("暑い", "あつい", "panas"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Adik laki-laki saya menjadi mahasiswa.",
    answer: "弟は大学生になりました。",
    kana: "おとうとはだいがくせいになりました。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("大学生", "だいがくせい", "mahasiswa"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Daerah ini menjadi praktis.",
    answer: "この辺は便利になりました。",
    kana: "このへんはべんりになりました。",
    keyVocab: [
      v("この辺", "このへん", "daerah ini"),
      v("便利", "べんり", "praktis"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Kamar menjadi terang.",
    answer: "部屋が明るくなりました。",
    kana: "へやがあかるくなりました。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("明るい", "あかるい", "terang"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Anak saya sebentar lagi menjadi siswa SMP.",
    answer: "子どもはもうすぐ中学生になります。",
    kana: "こどもはもうすぐちゅうがくせいになります。",
    keyVocab: [
      v("もうすぐ", "もうすぐ", "sebentar lagi"),
      v("中学生", "ちゅうがくせい", "siswa SMP"),
    ],
  },
  {
    patternKey: "ku-narimasu",
    prompt: "Hujan berhenti, dan langit menjadi indah.",
    answer: "雨がやんで、空がきれいになりました。",
    kana: "あめがやんで、そらがきれいになりました。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("やみます", "やみます", "berhenti"),
      v("空", "そら", "langit"),
      v("きれい", "きれい", "indah/bersih"),
    ],
  },
];

export { questions };