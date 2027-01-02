// Skenario latihan terjemahan bab 33 (perintah, larangan, makna ungkapan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 33,
  level: "N4",
  title: "Perintah, Larangan, dan Makna Ungkapan",
  patterns: [
    { key: "meireikei", label: "V命令形", grammarIndex: 0 },
    { key: "kinshi-na", label: "V辞書形 + な", grammarIndex: 1 },
    { key: "to-kaite-arimasu", label: "「～」と書いてあります／何と読みますか", grammarIndex: 2 },
    { key: "to-iu-imi", label: "N／kalimat + という意味です", grammarIndex: 3 },
    { key: "to-itte-imashita", label: "普通形 + と言っていました／と伝えていただけませんか", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — V命令形.
  {
    patternKey: "meireikei",
    prompt: "Cepat bangun. Sudah jam tujuh.",
    answer: "早く起きろ。もう七時だぞ。",
    kana: "はやくおきろ。もうしちじだぞ。",
    keyVocab: [
      v("起きます", "おきます", "bangun"),
      v("七時", "しちじ", "jam tujuh"),
    ],
  },
  {
    patternKey: "meireikei",
    prompt: "Bawa buku catatanmu besok.",
    answer: "明日ノートを持って来い。",
    kana: "あしたのーとをもってこい。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("ノート", "ノート", "buku catatan"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "meireikei",
    prompt: "Minumlah obat itu sekarang juga.",
    answer: "今すぐあの薬を飲め。",
    kana: "いますぐあのくすりをのめ。",
    keyVocab: [
      v("今すぐ", "いますぐ", "sekarang juga"),
      v("薬", "くすり", "obat"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "meireikei",
    prompt: "Tutup jendela karena angin kencang.",
    answer: "風が強いから、窓を閉めろ。",
    kana: "かぜがつよいから、まどをしめろ。",
    keyVocab: [
      v("風", "かぜ", "angin"),
      v("窓", "まど", "jendela"),
      v("閉めます", "しめます", "menutup"),
    ],
  },
  {
    patternKey: "meireikei",
    prompt: "Pergi ke ruang guru sekarang juga.",
    answer: "今すぐ職員室へ行け。",
    kana: "いますぐしょくいんしつへいけ。",
    keyVocab: [
      v("職員室", "しょくいんしつ", "ruang guru"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "meireikei",
    prompt: "Tunggu di sini sebentar.",
    answer: "ここで少し待て。",
    kana: "ここですこしまて。",
    keyVocab: [
      v("少し", "すこし", "sebentar"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },

  // Pola 1 — V辞書形 + な.
  {
    patternKey: "kinshi-na",
    prompt: "Jangan membuang sampah di jalan ini.",
    answer: "この道にごみを捨てるな。",
    kana: "このみちにごみをすてるな。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("ごみ", "ごみ", "sampah"),
      v("捨てます", "すてます", "membuang"),
    ],
  },
  {
    patternKey: "kinshi-na",
    prompt: "Jangan berlari di dalam kelas.",
    answer: "教室で走るな。",
    kana: "きょうしつではしるな。",
    keyVocab: [
      v("教室", "きょうしつ", "kelas"),
      v("走ります", "はしります", "berlari"),
    ],
  },
  {
    patternKey: "kinshi-na",
    prompt: "Jangan lupa membawa kartu identitas.",
    answer: "身分証を忘れるな。",
    kana: "みぶんしょうをわすれるな。",
    keyVocab: [
      v("身分証", "みぶんしょう", "kartu identitas"),
      v("忘れます", "わすれます", "lupa"),
    ],
  },
  {
    patternKey: "kinshi-na",
    prompt: "Jangan membuka pintu ini tanpa izin.",
    answer: "このドアを勝手に開けるな。",
    kana: "このどあをかってにあけるな。",
    keyVocab: [
      v("勝手", "かって", "tanpa izin"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "kinshi-na",
    prompt: "Jangan menyalakan api di dekat sini.",
    answer: "ここで火をつけるな。",
    kana: "ここでひをつけるな。",
    keyVocab: [
      v("火", "ひ", "api"),
      v("つけます", "つけます", "menyalakan"),
    ],
  },
  {
    patternKey: "kinshi-na",
    prompt: "Jangan menjawab telepon saat rapat.",
    answer: "会議中に電話に出るな。",
    kana: "かいぎちゅうにでんわにでるな。",
    keyVocab: [
      v("会議中", "かいぎちゅう", "saat rapat"),
      v("電話", "でんわ", "telepon"),
      v("出ます", "でます", "menjawab"),
    ],
  },

  // Pola 2 — 「～」と書いてあります／何と読みますか.
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Di pintu lift tertulis 'hati-hati'.",
    answer: "エレベーターの扉に「注意」と書いてあります。",
    kana: "えれべーたーのとびらに「ちゅうい」とかいてあります。",
    keyVocab: [
      v("エレベーター", "エレベーター", "lift"),
      v("扉", "とびら", "pintu"),
      v("注意", "ちゅうい", "hati-hati"),
      v("書いてあります", "かいてあります", "tertulis"),
    ],
  },
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Di dinding kantor tertulis 'hemat listrik'.",
    answer: "会社の壁に「節電」と書いてあります。",
    kana: "かいしゃのかべに「せつでん」とかいてあります。",
    keyVocab: [
      v("壁", "かべ", "dinding"),
      v("節電", "せつでん", "hemat listrik"),
    ],
  },
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Tulisan di papan nama toko itu dibaca 'Sakura'.",
    answer: "あの店の看板は「さくら」と読みます。",
    kana: "あのみせのかんばんは「さくら」とよみます。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("看板", "かんばん", "papan nama"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Kanji pada rambu itu dibaca 'tomare'.",
    answer: "あの標識の漢字は「とまれ」と読みます。",
    kana: "あのひょうしきのかんじは「とまれ」とよみます。",
    keyVocab: [
      v("標識", "ひょうしき", "rambu"),
      v("漢字", "かんじ", "kanji"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Di papan pengumuman tertulis 'libur tanggal 3'.",
    answer: "掲示板に「三日休み」と書いてあります。",
    kana: "けいじばんに「みっかやすみ」とかいてあります。",
    keyVocab: [
      v("掲示板", "けいじばん", "papan pengumuman"),
      v("三日", "みっか", "tanggal tiga"),
    ],
  },
  {
    patternKey: "to-kaite-arimasu",
    prompt: "Di botol obat tertulis 'setelah makan'.",
    answer: "薬の瓶に「食後」と書いてあります。",
    kana: "くすりのびんに「しょくご」とかいてあります。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("瓶", "びん", "botol"),
      v("食後", "しょくご", "setelah makan"),
    ],
  },

  // Pola 3 — という意味です.
  {
    patternKey: "to-iu-imi",
    prompt: "Tulisan 'sedang digunakan' artinya semua orang sedang memakainya sekarang.",
    answer: "「使用中」はみんなが今使っているという意味です。",
    kana: "「しようちゅう」はみんながいまつかっているといういみです。",
    keyVocab: [
      v("使用中", "しようちゅう", "sedang digunakan"),
      v("意味", "いみ", "arti"),
    ],
  },
  {
    patternKey: "to-iu-imi",
    prompt: "Tanda 'jalan pelan' artinya kendaraan berjalan pelan.",
    answer: "「徐行」は車がゆっくり走るという意味です。",
    kana: "「じょこう」はくるまがゆっくりはしるといういみです。",
    keyVocab: [
      v("徐行", "じょこう", "jalan pelan"),
      v("車", "くるま", "kendaraan"),
      v("走ります", "はしります", "berjalan/melaju"),
    ],
  },
  {
    patternKey: "to-iu-imi",
    prompt: "Kata 'gratis' berarti tidak perlu membayar uang.",
    answer: "「無料」はお金を払わなくてもいいという意味です。",
    kana: "「むりょう」はおかねをはらわなくてもいいといういみです。",
    keyVocab: [
      v("無料", "むりょう", "gratis"),
      v("お金", "おかね", "uang"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "to-iu-imi",
    prompt: "Tulisan 'diskon' berarti harganya lebih murah dari biasanya.",
    answer: "「割引」はいつもの値段より安いという意味です。",
    kana: "「わりびき」はいつものねだんよりやすいといういみです。",
    keyVocab: [
      v("割引", "わりびき", "diskon"),
      v("値段", "ねだん", "harga"),
      v("安い", "やすい", "murah"),
    ],
  },
  {
    patternKey: "to-iu-imi",
    prompt: "Tanda 'sedang mencari peserta' artinya sekarang sedang menerima pendaftaran.",
    answer: "「募集中」は今申し込みを受け付けているという意味です。",
    kana: "「ぼしゅうちゅう」はいまもうしこみをうけつけているといういみです。",
    keyVocab: [
      v("募集中", "ぼしゅうちゅう", "sedang mencari peserta"),
      v("申し込み", "もうしこみ", "pendaftaran"),
      v("受け付けます", "うけつけます", "menerima"),
    ],
  },
  {
    patternKey: "to-iu-imi",
    prompt: "Tulisan 'minum sepuasnya' berarti minuman bisa diminum sebanyak yang diinginkan.",
    answer: "「飲み放題」は飲み物を好きなだけ飲めるという意味です。",
    kana: "「のみほうだい」はのみものをすきなだけのめるといういみです。",
    keyVocab: [
      v("飲み放題", "のみほうだい", "minum sepuasnya"),
      v("飲み物", "のみもの", "minuman"),
      v("飲めます", "のめます", "bisa minum"),
    ],
  },

  // Pola 4 — と言っていました／と伝えていただけませんか.
  {
    patternKey: "to-itte-imashita",
    prompt: "Rina mengatakan bahwa kelas besok libur.",
    answer: "リナさんは明日の授業は休みだと言っていました。",
    kana: "りなさんはあしたのじゅぎょうはやすみだといっていました。",
    keyVocab: [
      v("授業", "じゅぎょう", "kelas/pelajaran"),
      v("休み", "やすみ", "libur"),
    ],
  },
  {
    patternKey: "to-itte-imashita",
    prompt: "Kakak laki-laki berkata bahwa dia akan pindah ke Fukuoka bulan depan.",
    answer: "兄は来月福岡へ引っ越すと言っていました。",
    kana: "あにはらいげつふくおかへひっこすといっていました。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("来月", "らいげつ", "bulan depan"),
      v("引っ越します", "ひっこします", "pindah"),
    ],
  },
  {
    patternKey: "to-itte-imashita",
    prompt: "Manajer mengatakan bahwa proyek itu selesai minggu depan.",
    answer: "部長はそのプロジェクトが来週終わると言っていました。",
    kana: "ぶちょうはそのぷろじぇくとがらいしゅうおわると いっていました。",
    keyVocab: [
      v("部長", "ぶちょう", "manajer"),
      v("来週", "らいしゅう", "minggu depan"),
      v("終わります", "おわります", "selesai"),
    ],
  },
  {
    patternKey: "to-itte-imashita",
    prompt: "Bisakah Anda menyampaikan kepada Pak Sato bahwa saya akan berangkat sekitar jam sembilan?",
    answer: "佐藤さんに、九時ごろ行くと伝えていただけませんか。",
    kana: "さとうさんに、くじごろいくとつたえていただけませんか。",
    keyVocab: [
      v("九時", "くじ", "jam sembilan"),
      v("伝えます", "つたえます", "menyampaikan"),
    ],
  },
  {
    patternKey: "to-itte-imashita",
    prompt: "Bisakah Anda memberitahu istri saya bahwa saya akan pulang larut malam?",
    answer: "妻に、夜遅く帰ると伝えていただけませんか。",
    kana: "つまに、よるおそくかえるとつたえていただけませんか。",
    keyVocab: [
      v("妻", "つま", "istri"),
      v("夜遅く", "よるおそく", "larut malam"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "to-itte-imashita",
    prompt: "Teman mengatakan bahwa rapat minggu depan dibatalkan.",
    answer: "友達は来週の会議が中止になったと言っていました。",
    kana: "ともだちはらいしゅうのかいぎがちゅうしになったといっていました。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("中止", "ちゅうし", "dibatalkan"),
      v("会議", "かいぎ", "rapat"),
    ],
  },
];

export { questions };