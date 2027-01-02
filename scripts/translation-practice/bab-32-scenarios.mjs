// Skenario latihan terjemahan bab 32 (saran dan perkiraan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 32,
  level: "N4",
  title: "Saran dan Perkiraan",
  patterns: [
    { key: "hou-ga-ii", label: "Vた／Vない + ほうがいいです", grammarIndex: 0 },
    { key: "deshou", label: "普通形 + でしょう", grammarIndex: 1 },
    { key: "kamoshiremasen", label: "普通形 + かもしれません", grammarIndex: 2 },
    { key: "de-jikan", label: "数量／期間 + で", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — ほうがいいです.
  {
    patternKey: "hou-ga-ii",
    prompt: "Kalau sakit perut, sebaiknya minum obat ini.",
    answer: "お腹が痛いなら、この薬を飲んだほうがいいです。",
    kana: "おなかがいたいなら、このくすりをのんだほうがいいです。",
    keyVocab: [
      v("お腹", "おなか", "perut"),
      v("痛い", "いたい", "sakit"),
      v("薬", "くすり", "obat"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Sebaiknya jangan makan makanan pedas sebelum tidur.",
    answer: "寝る前に辛い物を食べないほうがいいです。",
    kana: "ねるまえにからいものをたべないほうがいいです。",
    keyVocab: [
      v("寝ます", "ねます", "tidur"),
      v("辛い", "からい", "pedas"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Kalau tidak paham, sebaiknya bertanya kepada senior.",
    answer: "分からないなら、先輩に聞いたほうがいいと思います。",
    kana: "わからないなら、せんぱいにきいたほうがいいとおもいます。",
    keyVocab: [
      v("分かります", "わかります", "paham"),
      v("先輩", "せんぱい", "senior"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Sebaiknya jangan minum kopi terlalu banyak.",
    answer: "コーヒーを飲みすぎないほうがいいです。",
    kana: "こーひーをのみすぎないほうがいいです。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("飲みすぎます", "のみすぎます", "minum terlalu banyak"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Kalau pergi ke luar negeri, sebaiknya membeli asuransi.",
    answer: "外国へ行くなら、保険に入ったほうがいいです。",
    kana: "がいこくへいくなら、ほけんにはいったほうがいいです。",
    keyVocab: [
      v("外国", "がいこく", "luar negeri"),
      v("保険", "ほけん", "asuransi"),
      v("入ります", "はいります", "masuk/ikut"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Sebaiknya menabung untuk keadaan darurat.",
    answer: "急な時のためにお金を貯めたほうがいいです。",
    kana: "きゅうなときのためにおかねをためたほうがいいです。",
    keyVocab: [
      v("急な", "きゅうな", "mendadak"),
      v("時", "とき", "saat"),
      v("お金", "おかね", "uang"),
      v("貯めます", "ためます", "menabung"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Tiket sebaiknya dipesan lewat internet.",
    answer: "チケットはインターネットで予約したほうがいいです。",
    kana: "ちけっとはいんたーねっとでよやくしたほうがいいです。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("インターネット", "インターネット", "internet"),
      v("予約", "よやく", "reservasi/pemesanan"),
    ],
  },
  {
    patternKey: "hou-ga-ii",
    prompt: "Sebaiknya jangan meminjam uang dari teman.",
    answer: "友達からお金を借りないほうがいいです。",
    kana: "ともだちからおかねをかりないほうがいいです。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("借ります", "かります", "meminjam"),
    ],
  },

  // Pola 1 — でしょう.
  {
    patternKey: "deshou",
    prompt: "Besok sepertinya hujan.",
    answer: "明日は雨でしょう。",
    kana: "あしたはあめでしょう。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("雨", "あめ", "hujan"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Ujian minggu depan sepertinya berat.",
    answer: "来週の試験は大変でしょう。",
    kana: "らいしゅうのしけんはたいへんでしょう。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("試験", "しけん", "ujian"),
      v("大変", "たいへん", "berat"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Dia sepertinya tidak akan datang ke pesta malam ini.",
    answer: "彼は今夜のパーティーに来ないでしょう。",
    kana: "かれはこんやのぱーてぃーにこないでしょう。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("パーティー", "パーティー", "pesta"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Cuaca besok sepertinya cerah.",
    answer: "明日の天気は晴れるでしょう。",
    kana: "あしたのてんきははれるでしょう。",
    keyVocab: [
      v("天気", "てんき", "cuaca"),
      v("晴れます", "はれます", "cerah"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Kota ini sepertinya ramai di musim panas.",
    answer: "この町は夏ににぎやかでしょう。",
    kana: "このまちはなつににぎやかでしょう。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("夏", "なつ", "musim panas"),
      v("にぎやか", "にぎやか", "ramai"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Pertandingan kemarin sepertinya seru.",
    answer: "昨日の試合はとても楽しかったでしょう。",
    kana: "きのうのしあいはとてもたのしかったでしょう。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("試合", "しあい", "pertandingan"),
      v("楽しい", "たのしい", "seru/menyenangkan"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Dia sepertinya tidak terlalu suka makanan pedas.",
    answer: "彼は辛い料理があまり好きではないでしょう。",
    kana: "かれはからいりょうりがあまりすきではないでしょう。",
    keyVocab: [
      v("辛い", "からい", "pedas"),
      v("料理", "りょうり", "masakan"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "deshou",
    prompt: "Anak-anak sepertinya sudah tidur.",
    answer: "子どもたちはもう寝たでしょう。",
    kana: "こどもたちはもうねたでしょう。",
    keyVocab: [
      v("子どもたち", "こどもたち", "anak-anak"),
      v("もう", "もう", "sudah"),
    ],
  },

  // Pola 2 — かもしれません.
  {
    patternKey: "kamoshiremasen",
    prompt: "Mungkin dia sudah tahu berita itu.",
    answer: "彼はそのニュースをもう知っているかもしれません。",
    kana: "かれはそのにゅーすをもうしっているかもしれません。",
    keyVocab: [
      v("ニュース", "ニュース", "berita"),
      v("知っています", "しっています", "tahu"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Saya mungkin akan terlambat sedikit.",
    answer: "少し遅れるかもしれません。",
    kana: "すこしおくれるかもしれません。",
    keyVocab: [
      v("少し", "すこし", "sedikit"),
      v("遅れます", "おくれます", "terlambat"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Harga tiket mungkin naik bulan depan.",
    answer: "来月からチケットの値段が上がるかもしれません。",
    kana: "らいげつからちけっとのねだんがあがるかもしれません。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("上がります", "あがります", "naik"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Dia mungkin tidak setuju dengan rencana ini.",
    answer: "彼はこの計画に賛成しないかもしれません。",
    kana: "かれはこのけいかくにさんせいしないかもしれません。",
    keyVocab: [
      v("計画", "けいかく", "rencana"),
      v("賛成", "さんせい", "setuju"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Sore ini mungkin mendung.",
    answer: "午後は曇るかもしれません。",
    kana: "ごごはくもるかもしれません。",
    keyVocab: [
      v("午後", "ごご", "sore"),
      v("曇ります", "くもります", "mendung"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Ponsel saya mungkin tertinggal di dalam kereta.",
    answer: "携帯を電車の中に忘れたかもしれません。",
    kana: "けいたいをでんしゃのなかにわすれたかもしれません。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("電車", "でんしゃ", "kereta"),
      v("忘れます", "わすれます", "lupa/tertinggal"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Masakan ini mungkin terlalu pedas untuk anak-anak.",
    answer: "この料理は子どもには辛すぎるかもしれません。",
    kana: "このりょうりはこどもにはからすぎるかもしれません。",
    keyVocab: [
      v("料理", "りょうり", "masakan"),
      v("子ども", "こども", "anak-anak"),
      v("辛い", "からい", "pedas"),
    ],
  },
  {
    patternKey: "kamoshiremasen",
    prompt: "Dia mungkin terkena flu.",
    answer: "彼はインフルエンザかもしれません。",
    kana: "かれはいんふるえんざかもしれません。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("インフルエンザ", "インフルエンザ", "flu"),
    ],
  },

  // Pola 3 — 数量／期間 + で.
  {
    patternKey: "de-jikan",
    prompt: "Saya menulis laporan ini dalam waktu satu jam.",
    answer: "私はこのレポートを一時間で書きました。",
    kana: "わたしはこのれぽーとをいちじかんでかきました。",
    keyVocab: [
      v("一時間", "いちじかん", "satu jam"),
      v("書きます", "かきます", "menulis"),
    ],
  },
  {
    patternKey: "de-jikan",
    prompt: "Kami bertiga membersihkan kelas.",
    answer: "三人で教室を掃除しました。",
    kana: "さんにんできょうしつをそうじしました。",
    keyVocab: [
      v("三人", "さんにん", "tiga orang"),
      v("教室", "きょうしつ", "kelas"),
      v("掃除", "そうじ", "membersihkan"),
    ],
  },
  {
    patternKey: "de-jikan",
    prompt: "Saya membeli kamus ini dengan harga 5.000 yen.",
    answer: "この辞書は五千円で買いました。",
    kana: "このじしょはごせんえんでかいました。",
    keyVocab: [
      v("辞書", "じしょ", "kamus"),
      v("五千円", "ごせんえん", "5.000 yen"),
    ],
  },
  {
    patternKey: "de-jikan",
    prompt: "Kereta ini tiba di bandara dalam 30 menit.",
    answer: "この電車は三十分で空港に着きます。",
    kana: "このでんしゃはさんじゅっぷんでくうこうにつきます。",
    keyVocab: [
      v("三十分", "さんじゅっぷん", "30 menit"),
      v("空港", "くうこう", "bandara"),
      v("着きます", "つきます", "tiba"),
    ],
  },
  {
    patternKey: "de-jikan",
    prompt: "Ayo makan siang berlima.",
    answer: "五人で昼ご飯を食べましょう。",
    kana: "ごにんでひるごはんをたべましょう。",
    keyVocab: [
      v("五人", "ごにん", "lima orang"),
      v("昼ご飯", "ひるごはん", "makan siang"),
    ],
  },
  {
    patternKey: "de-jikan",
    prompt: "Dia menyelesaikan maraton dalam tiga jam.",
    answer: "彼はマラソンを三時間で走りました。",
    kana: "かれはまらそんをさんじかんではしりました。",
    keyVocab: [
      v("マラソン", "マラソン", "maraton"),
      v("三時間", "さんじかん", "tiga jam"),
      v("走ります", "はしります", "berlari"),
    ],
  },
];

export { questions };