// Skenario latihan terjemahan bab 23 (waktu dan kondisi dengan とき／と).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 23,
  level: "N5",
  title: "Waktu dan Kondisi dengan とき／と",
  patterns: [
    { key: "toki-kamusu-nai", label: "V kamus／ない + とき", grammarIndex: 0 },
    { key: "toki-kamusu-ta", label: "V kamus／た + とき", grammarIndex: 1 },
    { key: "toki-meishi-ks", label: "N のとき／KS + とき", grammarIndex: 2 },
    { key: "to-jouken", label: "V kamus + と、～", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — V kamus／ない + とき.
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika akan pergi keluar, saya menutup jendela.",
    answer: "出かけるとき、窓を閉めます。",
    kana: "でかけるとき、まどをしめます。",
    keyVocab: [
      v("出かけます", "でかけます", "pergi keluar"),
      v("窓", "まど", "jendela"),
      v("閉めます", "しめます", "menutup"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika akan mandi, saya menyiapkan handuk.",
    answer: "お風呂に入るとき、タオルを用意します。",
    kana: "おふろにはいるとき、たおるをよういします。",
    keyVocab: [
      v("お風呂", "おふろ", "bak mandi"),
      v("入ります", "はいります", "masuk"),
      v("タオル", "タオル", "handuk"),
      v("用意", "ようい", "persiapan"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika tidak membawa payung, saya memakai jaket berkerudung.",
    answer: "傘を持たないときは、フード付きのコートを着ます。",
    kana: "かさをもたないときは、ふーどつきのこーとをきます。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("持ちます", "もちます", "membawa"),
      v("コート", "コート", "mantel"),
      v("着ます", "きます", "memakai"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika akan tidur, saya membaca buku sebentar.",
    answer: "寝るとき、少し本を読みます。",
    kana: "ねるとき、すこしほんをよみます。",
    keyVocab: [
      v("寝ます", "ねます", "tidur"),
      v("少し", "すこし", "sebentar/sedikit"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika tidak mengerti kata, saya membuka kamus.",
    answer: "言葉が分からないとき、辞書を調べます。",
    kana: "ことばがわからないとき、じしょをしらべます。",
    keyVocab: [
      v("言葉", "ことば", "kata"),
      v("分かります", "わかります", "mengerti"),
      v("辞書", "じしょ", "kamus"),
      v("調べます", "しらべます", "memeriksa/mencari"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika akan menyeberang jalan, saya melihat lampu lalu lintas.",
    answer: "道を渡るとき、信号を確認します。",
    kana: "みちをわたるとき、しんごうをかくにんします。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("渡ります", "わたります", "menyeberang"),
      v("信号", "しんごう", "lampu lalu lintas"),
      v("確認", "かくにん", "pemeriksaan"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika tidak membawa ponsel, saya merasa cemas.",
    answer: "携帯を持たないときは、不安になります。",
    kana: "けいたいをもたないときは、ふあんになります。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("不安", "ふあん", "cemas"),
      v("なります", "なります", "menjadi"),
    ],
  },
  {
    patternKey: "toki-kamusu-nai",
    prompt: "Ketika akan masuk kamar, saya mengetuk pintu.",
    answer: "部屋に入るとき、ドアをノックします。",
    kana: "へやにはいるとき、どあをのっくします。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("入ります", "はいります", "masuk"),
      v("ノック", "ノック", "ketukan"),
    ],
  },

  // Pola 1 — V kamus／た + とき.
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika sudah selesai ujian, saya merasa lega.",
    answer: "試験が終わったとき、ほっとしました。",
    kana: "しけんがおわったとき、ほっとしました。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("終わります", "おわります", "selesai"),
      v("ほっとします", "ほっとします", "merasa lega"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika hendak keluar, telepon berdering.",
    answer: "出かけるとき、電話が鳴りました。",
    kana: "でかけるとき、でんわがなりました。",
    keyVocab: [
      v("出かけます", "でかけます", "pergi keluar"),
      v("電話", "でんわ", "telepon"),
      v("鳴ります", "なります", "berbunyi/berdering"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika akan naik kereta, saya bertemu teman.",
    answer: "電車に乗るとき、友達に会いました。",
    kana: "でんしゃにのるとき、ともだちにあいました。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("乗ります", "のります", "naik"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika sudah tiba di hotel, saya langsung tidur.",
    answer: "ホテルに着いたとき、すぐに寝ました。",
    kana: "ほてるについたとき、すぐにねました。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("着きます", "つきます", "tiba"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika sedang menonton TV, lampu tiba-tiba padam.",
    answer: "テレビを見ているとき、電気が急に消えました。",
    kana: "てれびをみているとき、でんきがきゅうにきえました。",
    keyVocab: [
      v("電気", "でんき", "lampu/listrik"),
      v("急に", "きゅうに", "tiba-tiba"),
      v("消えます", "きえます", "padam"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika pulang ke kampung halaman, saya menikmati masakan ibu.",
    answer: "故郷に帰ったとき、母の料理を食べました。",
    kana: "こきょうにかえったとき、ははのりょうりをたべました。",
    keyVocab: [
      v("故郷", "こきょう", "kampung halaman"),
      v("帰ります", "かえります", "pulang"),
      v("母", "はは", "ibu"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika hendak pulang, hujan mulai turun.",
    answer: "帰るとき、雨が降り始めました。",
    kana: "かえるとき、あめがふりはじめました。",
    keyVocab: [
      v("帰ります", "かえります", "pulang"),
      v("雨", "あめ", "hujan"),
      v("降り始めます", "ふりはじめます", "mulai turun"),
    ],
  },
  {
    patternKey: "toki-kamusu-ta",
    prompt: "Ketika bangun pagi, di luar sudah terang.",
    answer: "朝起きたとき、外はもう明るかったです。",
    kana: "あさおきたとき、そとはもうあかるかったです。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("起きます", "おきます", "bangun"),
      v("外", "そと", "luar"),
      v("明るい", "あかるい", "terang"),
    ],
  },

  // Pola 2 — N のとき／KS + とき.
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika masih SMA, saya berlatih kendo.",
    answer: "高校生のとき、剣道を習っていました。",
    kana: "こうこうせいのとき、けんどうをならっていました。",
    keyVocab: [
      v("高校生", "こうこうせい", "siswa SMA"),
      v("剣道", "けんどう", "kendo"),
      v("習います", "ならいます", "belajar/berlatih"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika libur musim panas, saya sering pergi ke laut.",
    answer: "夏休みのとき、よく海へ行きました。",
    kana: "なつやすみのとき、よくうみへいきました。",
    keyVocab: [
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("海", "うみ", "laut"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika masih kecil, saya takut pada anjing.",
    answer: "小さいとき、犬が怖かったです。",
    kana: "ちいさいとき、いぬがこわかったです。",
    keyVocab: [
      v("小さい", "ちいさい", "kecil"),
      v("犬", "いぬ", "anjing"),
      v("怖い", "こわい", "takut"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika sibuk, saya tidur hanya empat jam.",
    answer: "忙しいとき、四時間しか寝ません。",
    kana: "いそがしいとき、よじかんしかねません。",
    keyVocab: [
      v("忙しい", "いそがしい", "sibuk"),
      v("四時間", "よじかん", "empat jam"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika tidak senggang, saya tidak menonton drama.",
    answer: "暇じゃないとき、ドラマを見ません。",
    kana: "ひまじゃないとき、どらまをみません。",
    keyVocab: [
      v("暇", "ひま", "senggang"),
      v("ドラマ", "ドラマ", "drama"),
      v("見ます", "みます", "menonton"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika dulu sehat, kakek sering mendaki gunung.",
    answer: "元気だったとき、祖父はよく山に登りました。",
    kana: "げんきだったとき、そふはよくやまにのぼりました。",
    keyVocab: [
      v("元気", "げんき", "sehat"),
      v("祖父", "そふ", "kakek"),
      v("山", "やま", "gunung"),
      v("登ります", "のぼります", "mendaki"),
    ],
  },
  {
    patternKey: "toki-meishi-ks",
    prompt: "Ketika masih musim dingin, danau ini membeku.",
    answer: "冬だったとき、この湖は凍っていました。",
    kana: "ふゆだったとき、このみずうみはこおっていました。",
    keyVocab: [
      v("冬", "ふゆ", "musim dingin"),
      v("湖", "みずうみ", "danau"),
      v("凍ります", "こおります", "membeku"),
    ],
  },

  // Pola 3 — V kamus + と、～.
  {
    patternKey: "to-jouken",
    prompt: "Jika sakelar dinyalakan, kipas angin berputar.",
    answer: "スイッチを入れると、扇風機が回ります。",
    kana: "すいっちをいれると、せんぷうきがまわります。",
    keyVocab: [
      v("スイッチ", "スイッチ", "sakelar"),
      v("入れます", "いれます", "menyalakan/memasukkan"),
      v("扇風機", "せんぷうき", "kipas angin"),
      v("回ります", "まわります", "berputar"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika musim dingin tiba, di kota ini turun salju.",
    answer: "冬になると、この町では雪が降ります。",
    kana: "ふゆになると、このまちではゆきがふります。",
    keyVocab: [
      v("冬", "ふゆ", "musim dingin"),
      v("町", "まち", "kota"),
      v("雪", "ゆき", "salju"),
      v("降ります", "ふります", "turun"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika melewati jembatan itu, terlihat laut.",
    answer: "あの橋を渡ると、海が見えます。",
    kana: "あのはしをわたると、うみがみえます。",
    keyVocab: [
      v("橋", "はし", "jembatan"),
      v("渡ります", "わたります", "menyeberang/melewati"),
      v("海", "うみ", "laut"),
      v("見えます", "みえます", "terlihat"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika cuaca bagus, suasana hati menjadi senang.",
    answer: "天気がいいと、気分がよくなります。",
    kana: "てんきがいいと、きぶんがよくなります。",
    keyVocab: [
      v("天気", "てんき", "cuaca"),
      v("気分", "きぶん", "suasana hati"),
      v("よくなります", "よくなります", "menjadi baik"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika minum obat ini, sakit kepalanya hilang.",
    answer: "この薬を飲むと、頭の痛みが消えます。",
    kana: "このくすりをのむと、あたまのいたみがきえます。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("飲みます", "のみます", "minum"),
      v("頭", "あたま", "kepala"),
      v("痛み", "いたみ", "rasa sakit"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika kenop ini diputar ke kanan, suaranya membesar.",
    answer: "このつまみを右に回すと、音が大きくなります。",
    kana: "このつまみをみぎにまわすと、おとがおおきくなります。",
    keyVocab: [
      v("つまみ", "つまみ", "kenop"),
      v("回します", "まわします", "memutar"),
      v("音", "おと", "suara"),
      v("大きい", "おおきい", "besar"),
    ],
  },
  {
    patternKey: "to-jouken",
    prompt: "Jika hari Minggu, tempat parkir itu selalu penuh.",
    answer: "日曜日になると、あの駐車場はいつもいっぱいです。",
    kana: "にちようびになると、あのちゅうしゃじょうはいつもいっぱいです。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
      v("いっぱい", "いっぱい", "penuh"),
    ],
  },
];

export { questions };