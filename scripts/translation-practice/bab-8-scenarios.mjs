// Skenario latihan terjemahan bab 8 (sifat dan deskripsi).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 8,
  level: "N5",
  title: "Sifat dan Deskripsi",
  patterns: [
    { key: "adj-positif", label: "N は い-adj／な-adj です", grammarIndex: 0 },
    { key: "adj-negatif", label: "い-adj くないです／な-adj じゃありません", grammarIndex: 1 },
    { key: "adj-noun", label: "い-adj + N／な-adj + な + N", grammarIndex: 2 },
    { key: "totemo-amari", label: "とても／あまり + adj", grammarIndex: 3 },
    { key: "dou-desu-ka", label: "N は どうですか", grammarIndex: 4 },
    { key: "donna", label: "KB1 は どんな KB2 ですか", grammarIndex: 5 },
    { key: "ga-tetapi", label: "S1 が、S2（tetapi）", grammarIndex: 6 },
    { key: "soshite", label: "そして", grammarIndex: 7 },
    { key: "dore-dono", label: "どれですか／どの + N ですか", grammarIndex: 8 },
  ],
};

const questions = [
  // Pola 0 — predikat positif.
  {
    patternKey: "adj-positif",
    prompt: "Sekolah saya bersih.",
    answer: "私の学校はきれいです。",
    kana: "わたしのがっこうはきれいです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "adj-positif",
    prompt: "Kamar saya sempit.",
    answer: "私の部屋は狭いです。",
    kana: "わたしのへやはせまいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("狭い", "せまい", "sempit"),
    ],
  },
  {
    patternKey: "adj-positif",
    prompt: "Kota ini tua.",
    answer: "この町は古いです。",
    kana: "このまちはふるいです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("古い", "ふるい", "tua/lama"),
    ],
  },
  {
    patternKey: "adj-positif",
    prompt: "Restoran itu terkenal.",
    answer: "あのレストランは有名です。",
    kana: "あのれすとらんはゆうめいです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("有名", "ゆうめい", "terkenal"),
    ],
  },
  {
    patternKey: "adj-positif",
    prompt: "Bulan ini sibuk.",
    answer: "今月は忙しいです。",
    kana: "こんげつはいそがしいです。",
    keyVocab: [
      v("今月", "こんげつ", "bulan ini"),
      v("忙しい", "いそがしい", "sibuk"),
    ],
  },

  // Pola 1 — predikat negatif.
  {
    patternKey: "adj-negatif",
    prompt: "Kopi ini tidak panas.",
    answer: "このコーヒーは熱くないです。",
    kana: "このこーひーはあつくないです。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("熱い", "あつい", "panas (benda)"),
    ],
  },
  {
    patternKey: "adj-negatif",
    prompt: "Jalan ini tidak luas.",
    answer: "この道は広くないです。",
    kana: "このみちはひろくないです。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "adj-negatif",
    prompt: "Dia tidak sibuk.",
    answer: "彼は忙しくないです。",
    kana: "かれはいそがしくないです。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("忙しい", "いそがしい", "sibuk"),
    ],
  },
  {
    patternKey: "adj-negatif",
    prompt: "Dia tidak tampan.",
    answer: "彼はハンサムじゃありません。",
    kana: "かれははんさむじゃありません。",
    keyVocab: [
      v("ハンサム", "ハンサム", "tampan"),
      v("じゃありません", "じゃありません", "tidak (bentuk negatif)"),
    ],
  },
  {
    patternKey: "adj-negatif",
    prompt: "Ujian ini tidak sulit.",
    answer: "このテストは難しくないです。",
    kana: "このてすとはむずかしくないです。",
    keyVocab: [
      v("テスト", "テスト", "ujian"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },

  // Pola 2 — adj + N.
  {
    patternKey: "adj-noun",
    prompt: "Ini kamera yang mahal.",
    answer: "これは高いカメラです。",
    kana: "これはたかいかめらです。",
    keyVocab: [
      v("高い", "たかい", "mahal/tinggi"),
      v("カメラ", "カメラ", "kamera"),
    ],
  },
  {
    patternKey: "adj-noun",
    prompt: "Itu kuil yang tua.",
    answer: "あれは古いお寺です。",
    kana: "あれはふるいおてらです。",
    keyVocab: [
      v("古い", "ふるい", "tua"),
      v("お寺", "おてら", "kuil"),
    ],
  },
  {
    patternKey: "adj-noun",
    prompt: "Ini jalanan yang ramai.",
    answer: "これはにぎやかな道です。",
    kana: "これはにぎやかなみちです。",
    keyVocab: [
      v("にぎやか", "にぎやか", "ramai"),
      v("道", "みち", "jalan"),
    ],
  },
  {
    patternKey: "adj-noun",
    prompt: "Itu gedung yang bersih.",
    answer: "あれはきれいな建物です。",
    kana: "あれはきれいなたてものです。",
    keyVocab: [
      v("きれい", "きれい", "bersih"),
      v("建物", "たてもの", "gedung/bangunan"),
    ],
  },
  {
    patternKey: "adj-noun",
    prompt: "Itu orang yang baik hati.",
    answer: "あれは親切な人です。",
    kana: "あれはしんせつなひとです。",
    keyVocab: [
      v("親切", "しんせつ", "baik hati"),
      v("人", "ひと", "orang"),
    ],
  },

  // Pola 3 — とても／あまり.
  {
    patternKey: "totemo-amari",
    prompt: "Kota Kyoto sangat indah.",
    answer: "京都の町はとてもすてきです。",
    kana: "きょうとのまちはとてもすてきです。",
    keyVocab: [
      v("京都", "きょうと", "Kyoto"),
      v("すてき", "すてき", "indah/bagus"),
      v("とても", "とても", "sangat"),
    ],
  },
  {
    patternKey: "totemo-amari",
    prompt: "Rumah ini sangat besar.",
    answer: "この家はとても大きいです。",
    kana: "このいえはとてもおおきいです。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("大きい", "おおきい", "besar"),
    ],
  },
  {
    patternKey: "totemo-amari",
    prompt: "Sekolah ini tidak terlalu jauh.",
    answer: "この学校はあまり遠くないです。",
    kana: "このがっこうはあまりとおくないです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("遠い", "とおい", "jauh"),
      v("あまり", "あまり", "tidak terlalu"),
    ],
  },
  {
    patternKey: "totemo-amari",
    prompt: "Film itu sangat menarik.",
    answer: "あの映画はとてもおもしろいです。",
    kana: "あのえいがはとてもおもしろいです。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("おもしろい", "おもしろい", "menarik"),
    ],
  },
  {
    patternKey: "totemo-amari",
    prompt: "Restoran ini tidak terlalu mahal.",
    answer: "このレストランはあまり高くないです。",
    kana: "このれすとらんはあまりたかくないです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("高い", "たかい", "mahal"),
    ],
  },

  // Pola 4 — どうですか.
  {
    patternKey: "dou-desu-ka",
    prompt: "Bagaimana asrama ini? — Sangat bersih.",
    answer: "この寮はどうですか。とてもきれいです。",
    kana: "このりょうはどうですか。とてもきれいです。",
    keyVocab: [
      v("寮", "りょう", "asrama"),
      v("どう", "どう", "bagaimana"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "dou-desu-ka",
    prompt: "Bagaimana buku ini? — Sangat bagus.",
    answer: "この本はどうですか。とてもいいです。",
    kana: "このほんはどうですか。とてもいいです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("いい", "いい", "bagus"),
    ],
  },
  {
    patternKey: "dou-desu-ka",
    prompt: "Bagaimana kamar itu? — Cukup luas.",
    answer: "あの部屋はどうですか。少し広いです。",
    kana: "あのへやはどうですか。すこしひろいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("少し", "すこし", "cukup/sedikit"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "dou-desu-ka",
    prompt: "Bagaimana tempat ini? — Sangat tenang.",
    answer: "この所はどうですか。とても静かです。",
    kana: "このところはどうですか。とてもしずかです。",
    keyVocab: [
      v("所", "ところ", "tempat"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "dou-desu-ka",
    prompt: "Bagaimana pekerjaan di kantor? — Sangat sibuk.",
    answer: "会社の仕事はどうですか。とても忙しいです。",
    kana: "かいしゃのしごとはどうですか。とてもいそがしいです。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor/perusahaan"),
      v("仕事", "しごと", "pekerjaan"),
      v("忙しい", "いそがしい", "sibuk"),
    ],
  },

  // Pola 5 — どんな.
  {
    patternKey: "donna",
    prompt: "Perpustakaan itu perpustakaan yang seperti apa? — Perpustakaan yang luas.",
    answer: "あの図書館はどんな図書館ですか。広い図書館です。",
    kana: "あのとしょかんはどんなとしょかんですか。ひろいとしょかんです。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("どんな", "どんな", "seperti apa"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "donna",
    prompt: "Teman saya orang yang seperti apa? — Orang yang lembut.",
    answer: "友達はどんな人ですか。優しい人です。",
    kana: "ともだちはどんなひとですか。やさしいひとです。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("人", "ひと", "orang"),
      v("優しい", "やさしい", "lembut/baik"),
    ],
  },
  {
    patternKey: "donna",
    prompt: "Restoran itu restoran yang seperti apa? — Restoran yang terkenal.",
    answer: "あのレストランはどんなレストランですか。有名なレストランです。",
    kana: "あのれすとらんはどんなれすとらんですか。ゆうめいなれすとらんです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("有名", "ゆうめい", "terkenal"),
    ],
  },
  {
    patternKey: "donna",
    prompt: "Buku ini buku yang seperti apa? — Buku yang sulit.",
    answer: "この本はどんな本ですか。難しい本です。",
    kana: "このほんはどんなほんですか。むずかしいほんです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "donna",
    prompt: "Sekolah itu sekolah yang seperti apa? — Sekolah yang bagus.",
    answer: "あの学校はどんな学校ですか。いい学校です。",
    kana: "あのがっこうはどんながっこうですか。いいがっこうです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("いい", "いい", "bagus"),
    ],
  },

  // Pola 6 — が (tetapi).
  {
    patternKey: "ga-tetapi",
    prompt: "Kota ini tua, tetapi sangat bersih.",
    answer: "この町は古いですが、とてもきれいです。",
    kana: "このまちはふるいですが、とてもきれいです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("古い", "ふるい", "tua"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "ga-tetapi",
    prompt: "Masakan itu mahal, tetapi tidak enak.",
    answer: "あの料理は高いですが、おいしくないです。",
    kana: "あのりょうりはたかいですが、おいしくないです。",
    keyVocab: [
      v("料理", "りょうり", "masakan"),
      v("高い", "たかい", "mahal"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "ga-tetapi",
    prompt: "Dia sibuk, tetapi selalu sehat.",
    answer: "彼は忙しいですが、いつも元気です。",
    kana: "かれはいそがしいですが、いつもげんきです。",
    keyVocab: [
      v("忙しい", "いそがしい", "sibuk"),
      v("いつも", "いつも", "selalu"),
      v("元気", "げんき", "sehat"),
    ],
  },
  {
    patternKey: "ga-tetapi",
    prompt: "Apartemen itu luas, tetapi agak mahal.",
    answer: "あのアパートは広いですが、少し高いです。",
    kana: "あのあぱーとはひろいですが、すこしたかいです。",
    keyVocab: [
      v("アパート", "アパート", "apartemen"),
      v("広い", "ひろい", "luas"),
      v("少し", "すこし", "agak/sedikit"),
    ],
  },
  {
    patternKey: "ga-tetapi",
    prompt: "Anjing itu kecil, tetapi kuat.",
    answer: "あの犬は小さいですが、強いです。",
    kana: "あのいぬはちいさいですが、つよいです。",
    keyVocab: [
      v("犬", "いぬ", "anjing"),
      v("小さい", "ちいさい", "kecil"),
      v("強い", "つよい", "kuat"),
    ],
  },

  // Pola 7 — そして.
  {
    patternKey: "soshite",
    prompt: "Kakak perempuan saya cantik. Selain itu, dia pandai memasak.",
    answer: "姉はきれいです。そして、料理が上手です。",
    kana: "あねはきれいです。そして、りょうりがじょうずです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("きれい", "きれい", "cantik"),
      v("そして", "そして", "selain itu/dan"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "soshite",
    prompt: "Restoran itu dekat. Selain itu, harganya murah.",
    answer: "あのレストランは近いです。そして、安いです。",
    kana: "あのれすとらんはちかいです。そして、やすいです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("近い", "ちかい", "dekat"),
      v("安い", "やすい", "murah"),
    ],
  },
  {
    patternKey: "soshite",
    prompt: "Kota ini sepi. Selain itu, udaranya bersih.",
    answer: "この町は静かです。そして、空気がきれいです。",
    kana: "このまちはしずかです。そして、くうきがきれいです。",
    keyVocab: [
      v("静か", "しずか", "tenang/sepi"),
      v("空気", "くうき", "udara"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "soshite",
    prompt: "Film itu menarik. Selain itu, sangat terkenal.",
    answer: "あの映画はおもしろいです。そして、とても有名です。",
    kana: "あのえいがはおもしろいです。そして、とてもゆうめいです。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("おもしろい", "おもしろい", "menarik"),
      v("有名", "ゆうめい", "terkenal"),
    ],
  },
  {
    patternKey: "soshite",
    prompt: "Sekolah ini bagus. Selain itu, gurunya baik hati.",
    answer: "この学校はいいです。そして、先生が親切です。",
    kana: "このがっこうはいいです。そして、せんせいがしんせつです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("先生", "せんせい", "guru"),
      v("親切", "しんせつ", "baik hati"),
    ],
  },

  // Pola 8 — どれ／どの.
  {
    patternKey: "dore-dono",
    prompt: "Kunci saya yang mana? — Kunci merah itu.",
    answer: "私の鍵はどれですか。あの赤い鍵です。",
    kana: "わたしのかぎはどれですか。あのあかいかぎです。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("どれ", "どれ", "yang mana"),
      v("赤い", "あかい", "merah"),
    ],
  },
  {
    patternKey: "dore-dono",
    prompt: "Pena Tanaka yang mana? — Pena biru ini.",
    answer: "田中さんのペンはどれですか。この青いペンです。",
    kana: "たなかさんのぺんはどれですか。このあおいぺんです。",
    keyVocab: [
      v("ペン", "ペン", "pena"),
      v("青い", "あおい", "biru"),
    ],
  },
  {
    patternKey: "dore-dono",
    prompt: "Tas yang mana milikmu? — Tas hitam ini.",
    answer: "どのかばんがあなたのですか。この黒いかばんです。",
    kana: "どのかばんがあなたのですか。このくろいかばんです。",
    keyVocab: [
      v("かばん", "かばん", "tas"),
      v("どの", "どの", "yang mana"),
      v("黒い", "くろい", "hitam"),
    ],
  },
  {
    patternKey: "dore-dono",
    prompt: "Kamus pak guru yang mana? — Kamus yang tebal itu.",
    answer: "先生の辞書はどれですか。あの厚い辞書です。",
    kana: "せんせいのじしょはどれですか。あのあついじしょです。",
    keyVocab: [
      v("辞書", "じしょ", "kamus"),
      v("厚い", "あつい", "tebal"),
    ],
  },
  {
    patternKey: "dore-dono",
    prompt: "Buku yang mana milik adik perempuan saya? — Buku yang kecil itu.",
    answer: "どの本が妹のですか。あの小さい本です。",
    kana: "どのほんがいもうとのですか。あのちいさいほんです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("妹", "いもうと", "adik perempuan"),
      v("小さい", "ちいさい", "kecil"),
    ],
  },
];

export { questions };