// Skenario latihan terjemahan bab 21 (pendapat, dugaan, dan kutipan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 21,
  level: "N5",
  title: "Pendapat, Dugaan, dan Kutipan",
  patterns: [
    { key: "to-omoimasu-dugaan", label: "〈普通形〉と 思います（dugaan）", grammarIndex: 0 },
    { key: "to-omoimasu-pendapat", label: "〈普通形〉と 思います（pendapat）", grammarIndex: 1 },
    { key: "to-iimasu", label: "「文」／〈普通形〉と 言います", grammarIndex: 2 },
    { key: "deshou-konfirmasi", label: "〈普通形〉でしょう？（meminta persetujuan）", grammarIndex: 3 },
    { key: "n-tsuite", label: "N について", grammarIndex: 4 },
    { key: "wa-ga-review", label: "KB1 は KB2 が Adj／V", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — 〈普通形〉と 思います (dugaan).
  {
    patternKey: "to-omoimasu-dugaan",
    prompt: "Saya pikir besok cuaca akan membaik.",
    answer: "明日は天気がよくなると思います。",
    kana: "あしたはてんきがよくなるとおもいます。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("天気", "てんき", "cuaca"),
      v("よくなります", "よくなります", "menjadi baik"),
      v("思います", "おもいます", "berpikir"),
    ],
  },
  {
    patternKey: "to-omoimasu-dugaan",
    prompt: "Saya rasa dia tidak akan lulus ujian.",
    answer: "彼は試験に合格しないと思います。",
    kana: "かれはしけんにごうかくしないとおもいます。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("試験", "しけん", "ujian"),
      v("合格", "ごうかく", "lulus"),
    ],
  },
  {
    patternKey: "to-omoimasu-dugaan",
    prompt: "Saya rasa minggu lalu tidak terlalu sibuk.",
    answer: "先週はあまり忙しくなかったと思います。",
    kana: "せんしゅうはあまりいそがしくなかったとおもいます。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("あまり", "あまり", "tidak terlalu"),
      v("忙しい", "いそがしい", "sibuk"),
    ],
  },
  {
    patternKey: "to-omoimasu-dugaan",
    prompt: "Saya pikir tempat itu aman.",
    answer: "あの場所は安全だと思います。",
    kana: "あのばしょはあんぜんだとおもいます。",
    keyVocab: [
      v("場所", "ばしょ", "tempat"),
      v("安全", "あんぜん", "aman"),
      v("思います", "おもいます", "berpikir"),
    ],
  },
  {
    patternKey: "to-omoimasu-dugaan",
    prompt: "Saya rasa dulu tempat itu bukan bank.",
    answer: "昔、あそこは銀行じゃなかったと思います。",
    kana: "むかし、あそこはぎんこうじゃなかったとおもいます。",
    keyVocab: [
      v("昔", "むかし", "dahulu"),
      v("銀行", "ぎんこう", "bank"),
      v("思います", "おもいます", "berpikir"),
    ],
  },

  // Pola 1 — 〈普通形〉と 思います (pendapat).
  {
    patternKey: "to-omoimasu-pendapat",
    prompt: "Saya berpendapat bahwa belajar bahasa Jepang menyenangkan.",
    answer: "日本語の勉強は楽しいと思います。",
    kana: "にほんごのべんきょうはたのしいとおもいます。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("勉強", "べんきょう", "belajar"),
      v("楽しい", "たのしい", "menyenangkan"),
    ],
  },
  {
    patternKey: "to-omoimasu-pendapat",
    prompt: "Saya pikir buku ini lebih bagus daripada filmnya.",
    answer: "この本は映画よりいいと思います。",
    kana: "このほんはえいがよりいいとおもいます。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("映画", "えいが", "film"),
      v("いい", "いい", "bagus"),
    ],
  },
  {
    patternKey: "to-omoimasu-pendapat",
    prompt: "Saya berpendapat harga barang di kota ini mahal.",
    answer: "この町の物価は高いと思います。",
    kana: "このまちのぶっかはたかいとおもいます。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("物価", "ぶっか", "harga barang"),
      v("高い", "たかい", "mahal/tinggi"),
    ],
  },
  {
    patternKey: "to-omoimasu-pendapat",
    prompt: "Saya pikir lebih baik berjalan kaki daripada naik mobil.",
    answer: "車に乗るより歩いたほうがいいと思います。",
    kana: "くるまにのるよりあるいたほうがいいとおもいます。",
    keyVocab: [
      v("車", "くるま", "mobil"),
      v("乗ります", "のります", "naik"),
      v("歩きます", "あるきます", "berjalan kaki"),
    ],
  },
  {
    patternKey: "to-omoimasu-pendapat",
    prompt: "Menurut saya, film itu tidak begitu menarik.",
    answer: "あの映画はあまりおもしろくないと思います。",
    kana: "あのえいがはあまりおもしろくないとおもいます。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("あまり", "あまり", "kurang/tidak terlalu"),
      v("おもしろい", "おもしろい", "menarik"),
    ],
  },

  // Pola 2 — 「文」／〈普通形〉と 言います.
  {
    patternKey: "to-iimasu",
    prompt: "Ibu berkata agar saya tidak lupa membawa topi.",
    answer: "母は「帽子を忘れないでください」と言いました。",
    kana: "ははは「ぼうしをわすれないでください」といいました。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("帽子", "ぼうし", "topi"),
      v("忘れます", "わすれます", "lupa"),
      v("言います", "いいます", "mengatakan"),
    ],
  },
  {
    patternKey: "to-iimasu",
    prompt: "Teman berkata bahwa dia akan pindah ke Osaka bulan depan.",
    answer: "友達は来月大阪に引っ越すと言いました。",
    kana: "ともだちはらいげつおおさかにひっこすといいました。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("来月", "らいげつ", "bulan depan"),
      v("大阪", "おおさか", "Osaka"),
      v("引っ越します", "ひっこします", "pindah rumah"),
    ],
  },
  {
    patternKey: "to-iimasu",
    prompt: "Dia berkata bahwa kemarin sangat sibuk.",
    answer: "彼は昨日とても忙しかったと言いました。",
    kana: "かれはきのうとてもいそがしかったといいました。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("昨日", "きのう", "kemarin"),
      v("忙しい", "いそがしい", "sibuk"),
    ],
  },
  {
    patternKey: "to-iimasu",
    prompt: "Dia berkata bahwa pekerjaan itu mudah.",
    answer: "彼はその仕事は簡単だと言いました。",
    kana: "かれはそのしごとはかんたんだといいました。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("簡単", "かんたん", "mudah/sederhana"),
    ],
  },
  {
    patternKey: "to-iimasu",
    prompt: "Apa kata manajer tentang rencana itu?",
    answer: "部長はその計画について何と言いましたか。",
    kana: "ぶちょうはそのけいかくについてなんといいましたか。",
    keyVocab: [
      v("部長", "ぶちょう", "manajer/kepala bagian"),
      v("計画", "けいかく", "rencana"),
      v("何", "なん", "apa"),
    ],
  },

  // Pola 3 — 〈普通形〉でしょう？ (meminta persetujuan).
  {
    patternKey: "deshou-konfirmasi",
    prompt: "Kamu sudah makan, kan?",
    answer: "もうご飯を食べたでしょう。",
    kana: "もうごはんをたべたでしょう。",
    keyVocab: [
      v("ご飯", "ごはん", "nasi/makanan"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "deshou-konfirmasi",
    prompt: "Dia pasti sudah tahu berita itu, kan?",
    answer: "彼はもうそのニュースを知っているでしょう。",
    kana: "かれはもうそのにゅーすをしっているでしょう。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("ニュース", "ニュース", "berita"),
      v("知ります", "しります", "mengetahui"),
    ],
  },
  {
    patternKey: "deshou-konfirmasi",
    prompt: "Pesta ulang tahunnya meriah, kan?",
    answer: "誕生日パーティーはにぎやかだったでしょう。",
    kana: "たんじょうびぱーてぃーはにぎやかだったでしょう。",
    keyVocab: [
      v("誕生日", "たんじょうび", "ulang tahun"),
      v("パーティー", "パーティー", "pesta"),
      v("にぎやか", "にぎやか", "meriah/ramai"),
    ],
  },
  {
    patternKey: "deshou-konfirmasi",
    prompt: "Anak itu belum tidur, kan?",
    answer: "子どもはまだ寝ていないでしょう。",
    kana: "こどもはまだねていないでしょう。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("まだ", "まだ", "belum/masih"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "deshou-konfirmasi",
    prompt: "Kantor tutup pada hari Minggu, kan?",
    answer: "日曜日は会社が休みでしょう。",
    kana: "にちようびはかいしゃがやすみでしょう。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("会社", "かいしゃ", "kantor"),
      v("休み", "やすみ", "libur"),
    ],
  },

  // Pola 4 — N について.
  {
    patternKey: "n-tsuite",
    prompt: "Kami berdiskusi tentang rencana pernikahan.",
    answer: "私たちは結婚式について話し合いました。",
    kana: "わたしたちはけっこんしきについてはなしあいました。",
    keyVocab: [
      v("結婚式", "けっこんしき", "pesta pernikahan"),
      v("話し合います", "はなしあいます", "berdiskusi"),
    ],
  },
  {
    patternKey: "n-tsuite",
    prompt: "Saya ingin bertanya kepada guru tentang cara menghafal kanji.",
    answer: "先生に漢字の覚え方について聞きたいです。",
    kana: "せんせいにかんじのおぼえかたについてききたいです。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("漢字", "かんじ", "kanji"),
      v("覚え方", "おぼえかた", "cara menghafal"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "n-tsuite",
    prompt: "Saya akan mempresentasikan tentang masalah sampah.",
    answer: "ごみ問題について発表します。",
    kana: "ごみもんだいについてはっぴょうします。",
    keyVocab: [
      v("ごみ", "ごみ", "sampah"),
      v("問題", "もんだい", "masalah"),
      v("発表", "はっぴょう", "presentasi"),
    ],
  },
  {
    patternKey: "n-tsuite",
    prompt: "Kami berdiskusi tentang rencana liburan musim panas.",
    answer: "私たちは夏休みの旅行について相談しました。",
    kana: "わたしたちはなつやすみのりょこうについてそうだんしました。",
    keyVocab: [
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("旅行", "りょこう", "perjalanan"),
      v("相談", "そうだん", "diskusi/konsultasi"),
    ],
  },
  {
    patternKey: "n-tsuite",
    prompt: "Saya bertanya kepada staf kedutaan tentang visa.",
    answer: "大使館の人にビザについて聞きました。",
    kana: "たいしかんのひとにびざについてききました。",
    keyVocab: [
      v("大使館", "たいしかん", "kedutaan"),
      v("ビザ", "ビザ", "visa"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },

  // Pola 5 — KB1 は KB2 が Adj／V.
  {
    patternKey: "wa-ga-review",
    prompt: "Kuda memiliki kaki yang cepat.",
    answer: "馬は足が速いです。",
    kana: "うまはあしがはやいです。",
    keyVocab: [
      v("馬", "うま", "kuda"),
      v("足", "あし", "kaki"),
      v("速い", "はやい", "cepat"),
    ],
  },
  {
    patternKey: "wa-ga-review",
    prompt: "Desa itu memiliki udara yang bersih.",
    answer: "あの村は空気がきれいです。",
    kana: "あのむらはくうきがきれいです。",
    keyVocab: [
      v("村", "むら", "desa"),
      v("空気", "くうき", "udara"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "wa-ga-review",
    prompt: "Kakak laki-laki saya berperawakan tinggi.",
    answer: "兄は背が高いです。",
    kana: "あにはせがたかいです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("背", "せ", "tinggi badan"),
      v("高い", "たかい", "tinggi"),
    ],
  },
  {
    patternKey: "wa-ga-review",
    prompt: "Saya memiliki banyak teman di Jepang.",
    answer: "私は日本に友達が多いです。",
    kana: "わたしはにほんにともだちがおおいです。",
    keyVocab: [
      v("日本", "にほん", "Jepang"),
      v("友達", "ともだち", "teman"),
      v("多い", "おおい", "banyak"),
    ],
  },
  {
    patternKey: "wa-ga-review",
    prompt: "Saya bisa memasak masakan Italia.",
    answer: "私はイタリア料理が作れます。",
    kana: "わたしはいたりありょうりがつくれます。",
    keyVocab: [
      v("イタリア", "イタリア", "Italia"),
      v("料理", "りょうり", "masakan"),
      v("作れます", "つくれます", "bisa membuat"),
    ],
  },
];

export { questions };