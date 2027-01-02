// Skenario latihan terjemahan bab 43 (dugaan dari pengamatan dan pergi melakukan sesuatu).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 43,
  level: "N4",
  title: "Dugaan dari Pengamatan dan Pergi Melakukan Sesuatu",
  patterns: [
    { key: "sou-iki", label: "Vます-stem + そうです (tanda segera terjadi)", grammarIndex: 0 },
    { key: "sou-kesan", label: "KS + そうです (kesan dari penampilan)", grammarIndex: 1 },
    { key: "te-kimasu", label: "Vて 来ます", grammarIndex: 2 },
  ],
};

const questions = [
  // Pola 0 — Vます-stem + そうです.
  {
    patternKey: "sou-iki",
    prompt: "Mobil itu sepertinya akan berhenti di depan sini.",
    answer: "あの車はこの前で止まりそうです。",
    kana: "あのくるまはこのまえでとまりそうです。",
    keyVocab: [
      v("車", "くるま", "mobil"),
      v("止まります", "とまります", "berhenti"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Karena angin kencang, pohon di halaman sepertinya akan roboh.",
    answer: "庭の木が風で倒れそうです。",
    kana: "にわのきがかぜでたおれそうです。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("木", "き", "pohon"),
      v("風", "かぜ", "angin"),
      v("倒れます", "たおれます", "roboh"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Adik perempuan saya sepertinya akan menangis karena mainannya rusak.",
    answer: "妹はおもちゃが壊れて泣きそうです。",
    kana: "いもうとはおもちゃがこわれてなきそうです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("壊れます", "こわれます", "rusak"),
      v("泣きます", "なきます", "menangis"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Piring di meja hampir jatuh.",
    answer: "テーブルの皿が落ちそうです。",
    kana: "てーぶるのさらがおちそうです。",
    keyVocab: [
      v("テーブル", "テーブル", "meja"),
      v("皿", "さら", "piring"),
      v("落ちます", "おちます", "jatuh"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Karena langit cerah, sepertinya besok cuaca akan membaik.",
    answer: "空が晴れているので、明日はいい天気になりそうです。",
    kana: "そらがはれているので、あしたはいいてんきになりそうです。",
    keyVocab: [
      v("空", "そら", "langit"),
      v("晴れます", "はれます", "cerah"),
      v("明日", "あした", "besok"),
      v("天気", "てんき", "cuaca"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Bunga di pot sepertinya akan layu karena tidak disiram.",
    answer: "水をやらないので、鉢の花が枯れそうです。",
    kana: "みずをやらないので、はちのはながかれそうです。",
    keyVocab: [
      v("水", "みず", "air"),
      v("鉢", "はち", "pot"),
      v("花", "はな", "bunga"),
      v("枯れます", "かれます", "layu"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Kopi panas ini sepertinya akan tumpah.",
    answer: "この熱いコーヒーはこぼれそうです。",
    kana: "このあついこーひーはこぼれそうです。",
    keyVocab: [
      v("熱い", "あつい", "panas"),
      v("コーヒー", "コーヒー", "kopi"),
      v("こぼれます", "こぼれます", "tumpah"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Tas itu sepertinya akan sobek karena terlalu banyak isinya.",
    answer: "あの鞄は荷物が多すぎて、破れそうです。",
    kana: "あのかばんはにもつがおおすぎて、やぶれそうです。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("荷物", "にもつ", "barang bawaan"),
      v("破れます", "やぶれます", "sobek"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Kereta sepertinya akan datang, jadi ayo cepat naik.",
    answer: "電車が来そうですから、早く乗りましょう。",
    kana: "でんしゃがきそうだから、はやくのりましょう。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("来ます", "きます", "datang"),
      v("早く", "はやく", "cepat"),
      v("乗ります", "のります", "naik"),
    ],
  },
  {
    patternKey: "sou-iki",
    prompt: "Dia sepertinya akan lupa membawa kunci.",
    answer: "彼は鍵を持ってくるのを忘れそうです。",
    kana: "かれはかぎをもってくるのをわすれそうです。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("鍵", "かぎ", "kunci"),
      v("忘れます", "わすれます", "lupa"),
    ],
  },

  // Pola 1 — KS + そうです (kesan).
  {
    patternKey: "sou-kesan",
    prompt: "Kue buatan tangan ini kelihatannya manis sekali.",
    answer: "この手作りケーキは甘そうですね。",
    kana: "このてづくりけーきはあまそうですね。",
    keyVocab: [
      v("手作り", "てづくり", "buatan tangan"),
      v("ケーキ", "ケーキ", "kue"),
      v("甘い", "あまい", "manis"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Dia kelihatannya sangat mengantuk karena kurang tidur.",
    answer: "彼は寝不足でとても眠そうです。",
    kana: "かれはねぶそくでとてもねむそうです。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("寝不足", "ねぶそく", "kurang tidur"),
      v("眠い", "ねむい", "mengantuk"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Anak itu kelihatannya takut melihat ular.",
    answer: "あの子は蛇を見て怖そうです。",
    kana: "あのこはへびをみてこわそうです。",
    keyVocab: [
      v("子", "こ", "anak"),
      v("蛇", "へび", "ular"),
      v("怖い", "こわい", "takut"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Buku ini kelihatannya membosankan.",
    answer: "この本はつまらなさそうです。",
    kana: "このほんはつまらなさそうです。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("つまらない", "つまらない", "membosankan"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Masakan restoran baru itu kelihatannya tidak enak.",
    answer: "新しいレストランの料理はまずそうです。",
    kana: "あたらしいれすとらんのりょうりはまずそうです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("料理", "りょうり", "masakan"),
      v("まずい", "まずい", "tidak enak"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Karena jam kerjanya pendek, pekerjaan itu terlihat santai.",
    answer: "あの仕事は時間が短くて楽そうです。",
    kana: "あのしごとはじかんがみじかくてらくそうです。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("時間", "じかん", "waktu"),
      v("短い", "みじかい", "pendek"),
      v("楽", "らく", "santai"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Karena harga barang impor naik, dia terlihat sedih.",
    answer: "輸入品の値段が上がって、彼は悲しそうです。",
    kana: "ゆにゅうひんのねだんがあがって、かれはかなしそうです。",
    keyVocab: [
      v("輸入品", "ゆにゅうひん", "barang impor"),
      v("値段", "ねだん", "harga"),
      v("上がります", "あがります", "naik"),
      v("悲しい", "かなしい", "sedih"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Anak-anak terlihat senang sekali mendengar rencana liburan.",
    answer: "子どもたちは旅行の話を聞いて、とてもうれしそうです。",
    kana: "こどもたちはりょこうのはなしをきいて、とてもうれしそうです。",
    keyVocab: [
      v("旅行", "りょこう", "liburan"),
      v("聞きます", "ききます", "mendengar"),
      v("うれしい", "うれしい", "senang"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Karena sudah dingin, sup ini kelihatannya tidak enak.",
    answer: "冷めてしまって、このスープはおいしくなさそうです。",
    kana: "さめてしまって、このすーぷはおいしくなさそうです。",
    keyVocab: [
      v("冷めます", "さめます", "dingin"),
      v("スープ", "スープ", "sup"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "sou-kesan",
    prompt: "Pasangan itu kelihatannya bahagia sekali.",
    answer: "あの夫婦はとても幸せそうです。",
    kana: "あのふうふはとてもしあわせそうです。",
    keyVocab: [
      v("夫婦", "ふうふ", "pasangan suami istri"),
      v("幸せ", "しあわせ", "bahagia"),
    ],
  },

  // Pola 2 — Vて 来ます.
  {
    patternKey: "te-kimasu",
    prompt: "Saya pergi ke toko buku untuk membeli kamus, lalu pulang.",
    answer: "本屋へ辞書を買いに行って来ます。",
    kana: "ほんやへじしょをかいにいってきます。",
    keyVocab: [
      v("本屋", "ほんや", "toko buku"),
      v("辞書", "じしょ", "kamus"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Tadi saya membeli roti di toko dekat stasiun.",
    answer: "駅の近くのパン屋でパンを買って来ました。",
    kana: "えきのちかくのぱんやでぱんをかってきました。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("パン屋", "ぱんや", "toko roti"),
      v("パン", "パン", "roti"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Saya pergi ganti baju sebentar.",
    answer: "ちょっと着替えて来ます。",
    kana: "ちょっときがえてきます。",
    keyVocab: [
      v("ちょっと", "ちょっと", "sebentar"),
      v("着替えます", "きがえます", "ganti baju"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Tolong belikan obat di apotek.",
    answer: "薬局で薬を買って来てください。",
    kana: "やっきょくでくすりをかってきてください。",
    keyVocab: [
      v("薬局", "やっきょく", "apotek"),
      v("薬", "くすり", "obat"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Saya pergi ke stasiun mengambil payung yang tertinggal.",
    answer: "駅まで忘れ物の傘を取りに行って来ます。",
    kana: "えきまでわすれもののかさをとりにいってきます。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("忘れ物", "わすれもの", "barang tertinggal"),
      v("傘", "かさ", "payung"),
      v("取ります", "とります", "mengambil"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Saya akan pergi ke perpustakaan mengembalikan buku.",
    answer: "図書館へ本を返しに行って来ます。",
    kana: "としょかんへほんをかえしにいってきます。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("本", "ほん", "buku"),
      v("返します", "かえします", "mengembalikan"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Tadi saya ke bank menukar uang.",
    answer: "銀行でお金を両替して来ました。",
    kana: "ぎんこうでおかねをりょうがえしてきました。",
    keyVocab: [
      v("銀行", "ぎんこう", "bank"),
      v("お金", "おかね", "uang"),
      v("両替", "りょうがえ", "tukar uang"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Saya akan pergi membuang sampah sebentar.",
    answer: "ちょっとゴミを捨てて来ます。",
    kana: "ちょっとごみをすててきます。",
    keyVocab: [
      v("ゴミ", "ゴミ", "sampah"),
      v("捨てます", "すてます", "membuang"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Tolong fotokopikan dokumen ini.",
    answer: "この書類をコピーして来てください。",
    kana: "このしょるいをこぴーしてきてください。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("コピー", "コピー", "fotokopi"),
    ],
  },
  {
    patternKey: "te-kimasu",
    prompt: "Saya membeli tisu di toko obat sebentar.",
    answer: "ちょっとドラッグストアでティッシュを買って来ます。",
    kana: "ちょっとどらっぐすとあでてぃっしゅをかってきます。",
    keyVocab: [
      v("ドラッグストア", "ドラッグストア", "toko obat"),
      v("ティッシュ", "ティッシュ", "tisu"),
      v("買います", "かいます", "membeli"),
    ],
  },
];

export { questions };