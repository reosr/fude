// Skenario latihan terjemahan bab 22 (klausa penerang kata benda).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 22,
  level: "N5",
  title: "Klausa Penerang Kata Benda",
  patterns: [
    { key: "kb-rentai-topik", label: "～は［文 + N］です", grammarIndex: 0 },
    { key: "kb-rentai-wa", label: "［文 + N］は ～です／Vます", grammarIndex: 1 },
    { key: "kb-rentai-o", label: "［文 + N］を Vます", grammarIndex: 2 },
    { key: "kb-rentai-ga", label: "［文 + N］が Aです／Vます", grammarIndex: 3 },
    { key: "kb-rentai-jikan", label: "V kamus + N が あります", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — ～は［文 + N］です.
  {
    patternKey: "kb-rentai-topik",
    prompt: "Orang yang memakai topi merah itu adalah kakak laki-laki saya.",
    answer: "赤い帽子をかぶっている人は私の兄です。",
    kana: "あかいぼうしをかぶっているひとはわたしのあにです。",
    keyVocab: [
      v("赤い", "あかい", "merah"),
      v("帽子", "ぼうし", "topi"),
      v("かぶります", "かぶります", "memakai (topi)"),
      v("兄", "あに", "kakak laki-laki"),
    ],
  },
  {
    patternKey: "kb-rentai-topik",
    prompt: "Film yang saya tonton kemarin sangat menakutkan.",
    answer: "昨日見た映画はとても怖かったです。",
    kana: "きのうみたえいがはとてもこわかったです。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("見ます", "みます", "menonton"),
      v("映画", "えいが", "film"),
      v("怖い", "こわい", "menakutkan"),
    ],
  },
  {
    patternKey: "kb-rentai-topik",
    prompt: "Orang yang lahir di luar negeri itu adalah teman saya.",
    answer: "外国で生まれた人は私の友達です。",
    kana: "がいこくでうまれたひとはわたしのともだちです。",
    keyVocab: [
      v("外国", "がいこく", "luar negeri"),
      v("生まれます", "うまれます", "lahir"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "kb-rentai-topik",
    prompt: "Pelajar yang tidak mengerjakan PR itu adalah Andi.",
    answer: "宿題をしない学生はアンディさんです。",
    kana: "しゅくだいをしないがくせいはあんでぃさんです。",
    keyVocab: [
      v("宿題", "しゅくだい", "PR"),
      v("学生", "がくせい", "pelajar"),
      v("します", "します", "mengerjakan"),
    ],
  },
  {
    patternKey: "kb-rentai-topik",
    prompt: "Mantel yang mahal itu milik ayah.",
    answer: "高かったコートは父のです。",
    kana: "たかかったこーとはちちのです。",
    keyVocab: [
      v("高い", "たかい", "mahal"),
      v("コート", "コート", "mantel"),
      v("父", "ちち", "ayah"),
    ],
  },
  {
    patternKey: "kb-rentai-topik",
    prompt: "Kota yang tidak ramai itu nyaman untuk ditinggali.",
    answer: "にぎやかじゃない町は住みやすいです。",
    kana: "にぎやかじゃないまちはすみやすいです。",
    keyVocab: [
      v("にぎやか", "にぎやか", "ramai"),
      v("町", "まち", "kota"),
      v("住みやすい", "すみやすい", "nyaman untuk ditinggali"),
    ],
  },

  // Pola 1 — ［文 + N］は ～です／Vます.
  {
    patternKey: "kb-rentai-wa",
    prompt: "Anak yang sedang bermain di taman itu adalah adik laki-laki saya.",
    answer: "公園で遊んでいる子どもは私の弟です。",
    kana: "こうえんであそんでいるこどもはわたしのおとうとです。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("遊びます", "あそびます", "bermain"),
      v("子ども", "こども", "anak"),
      v("弟", "おとうと", "adik laki-laki"),
    ],
  },
  {
    patternKey: "kb-rentai-wa",
    prompt: "Kereta yang berangkat pukul tujuh itu adalah kereta ekspres.",
    answer: "七時に出る電車は急行です。",
    kana: "しちじにでるでんしゃはきゅうこうです。",
    keyVocab: [
      v("七時", "しちじ", "pukul tujuh"),
      v("出ます", "でます", "berangkat/keluar"),
      v("電車", "でんしゃ", "kereta"),
      v("急行", "きゅうこう", "kereta ekspres"),
    ],
  },
  {
    patternKey: "kb-rentai-wa",
    prompt: "Buku yang dipinjam dari perpustakaan itu sangat tebal.",
    answer: "図書館で借りた本はとても厚いです。",
    kana: "としょかんでかりたほんはとてもあついです。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("借ります", "かります", "meminjam"),
      v("本", "ほん", "buku"),
      v("厚い", "あつい", "tebal"),
    ],
  },
  {
    patternKey: "kb-rentai-wa",
    prompt: "Orang yang tinggal di sebelah rumah saya adalah guru piano.",
    answer: "私の家の隣に住んでいる人はピアノの先生です。",
    kana: "わたしのいえのとなりにすんでいるひとはぴあののせんせいです。",
    keyVocab: [
      v("隣", "となり", "sebelah"),
      v("住みます", "すみます", "tinggal"),
      v("ピアノ", "ピアノ", "piano"),
      v("先生", "せんせい", "guru"),
    ],
  },
  {
    patternKey: "kb-rentai-wa",
    prompt: "Bunga yang ditanam ayah di taman sedang mekar dengan indah.",
    answer: "父が庭に植えた花は今きれいに咲いています。",
    kana: "ちちがにわにうえたはなはいまきれいにさっています。",
    keyVocab: [
      v("庭", "にわ", "taman/halaman"),
      v("植えます", "うえます", "menanam"),
      v("花", "はな", "bunga"),
      v("咲きます", "さきます", "mekar"),
    ],
  },
  {
    patternKey: "kb-rentai-wa",
    prompt: "Kamera yang dibeli kakak laki-laki sangat ringan.",
    answer: "兄が買ったカメラはとても軽いです。",
    kana: "あにがかったかめらはとてもかるいです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("買います", "かいます", "membeli"),
      v("カメラ", "カメラ", "kamera"),
      v("軽い", "かるい", "ringan"),
    ],
  },

  // Pola 2 — ［文 + N］を Vます.
  {
    patternKey: "kb-rentai-o",
    prompt: "Tolong buang sampah yang ada di dapur.",
    answer: "台所にあるごみを出してください。",
    kana: "だいどころにあるごみをだしてください。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("ごみ", "ごみ", "sampah"),
      v("出します", "だします", "membuang/mengeluarkan"),
    ],
  },
  {
    patternKey: "kb-rentai-o",
    prompt: "Saya memakai sepatu yang dibeli ayah kemarin.",
    answer: "昨日父が買った靴を履きました。",
    kana: "きのうちちがかったくつをはきました。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("靴", "くつ", "sepatu"),
      v("はきます", "はきます", "memakai (sepatu)"),
    ],
  },
  {
    patternKey: "kb-rentai-o",
    prompt: "Tolong bersihkan meja yang ada di ruang tamu.",
    answer: "居間にあるテーブルを拭いてください。",
    kana: "いまにあるてーぶるをふいてください。",
    keyVocab: [
      v("居間", "いま", "ruang tamu"),
      v("テーブル", "テーブル", "meja"),
      v("拭きます", "ふきます", "menyeka/bersihkan"),
    ],
  },
  {
    patternKey: "kb-rentai-o",
    prompt: "Saya akan menonton video yang direkam waktu perjalanan.",
    answer: "旅行のとき撮ったビデオを見ます。",
    kana: "りょこうのときとったびでおをみます。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("撮ります", "とります", "merekam/memotret"),
      v("ビデオ", "ビデオ", "video"),
      v("見ます", "みます", "menonton"),
    ],
  },
  {
    patternKey: "kb-rentai-o",
    prompt: "Saya sudah membaca email yang dikirim teman.",
    answer: "友達が送ってくれたメールを読みました。",
    kana: "ともだちがおくってくれためーるをよみました。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("送ります", "おくります", "mengirim"),
      v("メール", "メール", "email"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "kb-rentai-o",
    prompt: "Tolong rapikan kursi yang ada di beranda.",
    answer: "ベランダにある椅子を片づけてください。",
    kana: "べらんだにあるいすをかたづけてください。",
    keyVocab: [
      v("ベランダ", "ベランダ", "beranda"),
      v("椅子", "いす", "kursi"),
      v("片づけます", "かたづけます", "merapikan"),
    ],
  },

  // Pola 3 — ［文 + N］が Aです／Vます.
  {
    patternKey: "kb-rentai-ga",
    prompt: "Orang yang mendaftar paling awal mendapat hadiah.",
    answer: "一番早く申し込んだ人がプレゼントをもらいます。",
    kana: "いちばんはやくもうしこんだひとがぷれぜんとをもらいます。",
    keyVocab: [
      v("一番", "いちばん", "paling"),
      v("早い", "はやい", "cepat/awal"),
      v("申し込みます", "もうしこみます", "mendaftar"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },
  {
    patternKey: "kb-rentai-ga",
    prompt: "Lagu yang dinyanyikan gadis itu sangat populer.",
    answer: "あの女の子が歌った歌がとても人気があります。",
    kana: "あのおんなのこがうたったうたがとてもにんきがあります。",
    keyVocab: [
      v("女の子", "おんなのこ", "anak perempuan"),
      v("歌います", "うたいます", "menyanyi"),
      v("歌", "うた", "lagu"),
      v("人気", "にんき", "populer"),
    ],
  },
  {
    patternKey: "kb-rentai-ga",
    prompt: "Barang yang saya beli lewat internet belum sampai.",
    answer: "インターネットで買った商品がまだ届きません。",
    kana: "いんたーねっとでかったしょうひんがまだとどきません。",
    keyVocab: [
      v("インターネット", "インターネット", "internet"),
      v("商品", "しょうひん", "barang/produk"),
      v("届きます", "とどきます", "sampai/terkirim"),
    ],
  },
  {
    patternKey: "kb-rentai-ga",
    prompt: "Orang yang duduk di depan saya pandai memasak.",
    answer: "前に座っている人が料理が上手です。",
    kana: "まえにすわっているひとがりょうりがじょうずです。",
    keyVocab: [
      v("前", "まえ", "depan"),
      v("座ります", "すわります", "duduk"),
      v("料理", "りょうり", "masakan"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "kb-rentai-ga",
    prompt: "Anjing yang dipelihara tetangga sangat jinak.",
    answer: "隣の人が飼っている犬がとてもおとなしいです。",
    kana: "となりのひとがかっているいぬがとてもおとなしいです。",
    keyVocab: [
      v("隣", "となり", "tetangga/sebelah"),
      v("飼います", "かいます", "memelihara"),
      v("犬", "いぬ", "anjing"),
      v("おとなしい", "おとなしい", "jinak"),
    ],
  },
  {
    patternKey: "kb-rentai-ga",
    prompt: "Buku yang ditulis profesor itu sulit dipahami.",
    answer: "教授が書いた本が分かりにくいです。",
    kana: "きょうじゅがかいたほんがわかりにくいです。",
    keyVocab: [
      v("教授", "きょうじゅ", "profesor"),
      v("書きます", "かきます", "menulis"),
      v("本", "ほん", "buku"),
      v("分かりにくい", "わかりにくい", "sulit dipahami"),
    ],
  },

  // Pola 4 — V kamus + N が あります.
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Minggu ini saya ada rencana pergi ke pantai bersama teman.",
    answer: "今週は友達と海へ行く予定があります。",
    kana: "こんしゅうはともだちとうみへいくよていがあります。",
    keyVocab: [
      v("今週", "こんしゅう", "minggu ini"),
      v("海", "うみ", "pantai/laut"),
      v("予定", "よてい", "rencana"),
    ],
  },
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Malam ini saya ada janji makan malam dengan senior.",
    answer: "今夜は先輩と晩ご飯を食べる約束があります。",
    kana: "こんやはせんぱいとばんごはんをたべるやくそくがあります。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("先輩", "せんぱい", "senior"),
      v("晩ご飯", "ばんごはん", "makan malam"),
      v("約束", "やくそく", "janji"),
    ],
  },
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Akhir-akhir ini saya tidak punya waktu untuk merapikan kamar.",
    answer: "このごろは部屋を片づける時間がありません。",
    kana: "このごろはへやをかたづけるじかんがありません。",
    keyVocab: [
      v("このごろ", "このごろ", "akhir-akhir ini"),
      v("部屋", "へや", "kamar"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Saya ingin punya waktu untuk membaca banyak buku.",
    answer: "たくさん本を読む時間がほしいです。",
    kana: "たくさんほんをよむじかんがほしいです。",
    keyVocab: [
      v("たくさん", "たくさん", "banyak"),
      v("読みます", "よみます", "membaca"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Besok saya ada urusan untuk pergi ke bank.",
    answer: "明日は銀行へ行く用事があります。",
    kana: "あしたはぎんこうへいくようじがあります。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("銀行", "ぎんこう", "bank"),
      v("用事", "ようじ", "urusan"),
    ],
  },
  {
    patternKey: "kb-rentai-jikan",
    prompt: "Minggu depan ada janji pergi ke dokter gigi.",
    answer: "来週は歯医者に行く約束があります。",
    kana: "らいしゅうははいしゃにいくやくそくがあります。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("歯医者", "はいしゃ", "dokter gigi"),
      v("行きます", "いきます", "pergi"),
      v("約束", "やくそく", "janji"),
    ],
  },
];

export { questions };