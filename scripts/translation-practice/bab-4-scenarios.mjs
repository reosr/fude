// Skenario latihan terjemahan bab 4 (waktu dan rutinitas).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 4,
  level: "N5",
  title: "Waktu dan Rutinitas",
  patterns: [
    { key: "jam-desu", label: "今 ～時 ～分です", grammarIndex: 0 },
    { key: "hari-desu", label: "N は [hari dalam minggu] です", grammarIndex: 1 },
    { key: "kara-made-desu", label: "N は [waktu buka/tutup] から [waktu] までです", grammarIndex: 2 },
    { key: "jam-ni-vmasu", label: "[Jam] に Vます", grammarIndex: 3 },
    { key: "kara-made-vmasu", label: "[Jam mulai] から [jam selesai] まで Vます", grammarIndex: 4 },
    { key: "bentuk-vmasu", label: "Vます／Vません／Vました／Vませんでした", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — 今 ～時 ～分です.
  {
    patternKey: "jam-desu",
    prompt: "Sekarang pukul tujuh lewat dua puluh menit.",
    answer: "今、七時二十分です。",
    kana: "いま、しちじにじゅっぷんです。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("七時", "しちじ", "pukul tujuh"),
      v("二十分", "にじゅっぷん", "dua puluh menit"),
    ],
  },
  {
    patternKey: "jam-desu",
    prompt: "Ujian dimulai pukul 10.45 pagi.",
    answer: "試験は午前十時四十五分です。",
    kana: "しけんはごぜんじゅうじよんじゅうごふんです。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("午前", "ごぜん", "pagi/AM"),
      v("四十五分", "よんじゅうごふん", "empat puluh lima menit"),
    ],
  },
  {
    patternKey: "jam-desu",
    prompt: "Konser dimulai pukul 4.40 sore.",
    answer: "コンサートは午後四時四十分です。",
    kana: "こんさーとはごごよじよんじゅっぷんです。",
    keyVocab: [
      v("コンサート", "コンサート", "konser"),
      v("午後", "ごご", "sore/PM"),
      v("四十分", "よんじゅっぷん", "empat puluh menit"),
    ],
  },
  {
    patternKey: "jam-desu",
    prompt: "Sekarang pukul setengah sembilan malam.",
    answer: "今、午後九時半です。",
    kana: "いま、ごごくじはんです。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("午後", "ごご", "malam/PM"),
      v("九時半", "くじはん", "pukul setengah sepuluh"),
    ],
  },
  {
    patternKey: "jam-desu",
    prompt: "Sekarang pukul empat lewat dua puluh lima menit.",
    answer: "今、四時二十五分です。",
    kana: "いま、よじにじゅうごふんです。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("四時", "よじ", "pukul empat"),
      v("二十五分", "にじゅうごふん", "dua puluh lima menit"),
    ],
  },

  // Pola 1 — N は [hari] です.
  {
    patternKey: "hari-desu",
    prompt: "Lusa adalah hari Kamis.",
    answer: "あさっては木曜日です。",
    kana: "あさってはもくようびです。",
    keyVocab: [
      v("あさって", "あさって", "lusa"),
      v("木曜日", "もくようび", "hari Kamis"),
    ],
  },
  {
    patternKey: "hari-desu",
    prompt: "Tanggal 4 Oktober jatuh pada hari Jumat.",
    answer: "十月四日は金曜日です。",
    kana: "じゅうがつよっかはきんようびです。",
    keyVocab: [
      v("十月", "じゅうがつ", "Oktober"),
      v("四日", "よっか", "tanggal 4"),
      v("金曜日", "きんようび", "hari Jumat"),
    ],
  },
  {
    patternKey: "hari-desu",
    prompt: "Tanggal 1 Mei jatuh pada hari apa?",
    answer: "五月一日は何曜日ですか。",
    kana: "ごがつついたちはなんようびですか。",
    keyVocab: [
      v("五月", "ごがつ", "Mei"),
      v("一日", "ついたち", "tanggal 1"),
      v("何曜日", "なんようび", "hari apa"),
    ],
  },
  {
    patternKey: "hari-desu",
    prompt: "Ujian bahasa Jepang hari Rabu.",
    answer: "日本語の試験は水曜日です。",
    kana: "にほんごのしけんはすいようびです。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("試験", "しけん", "ujian"),
      v("水曜日", "すいようび", "hari Rabu"),
    ],
  },
  {
    patternKey: "hari-desu",
    prompt: "Rapat guru hari Sabtu.",
    answer: "先生の会議は土曜日です。",
    kana: "せんせいのかいぎはどようびです。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("会議", "かいぎ", "rapat"),
      v("土曜日", "どようび", "hari Sabtu"),
    ],
  },

  // Pola 2 — N は [waktu] から [waktu] までです.
  {
    patternKey: "kara-made-desu",
    prompt: "Kantor pos buka dari pukul delapan pagi sampai pukul enam sore.",
    answer: "郵便局は午前八時から午後六時までです。",
    kana: "ゆうびんきょくはごぜんはちじからごごろくじまでです。",
    keyVocab: [
      v("郵便局", "ゆうびんきょく", "kantor pos"),
      v("午前", "ごぜん", "pagi/AM"),
      v("午後", "ごご", "sore/PM"),
    ],
  },
  {
    patternKey: "kara-made-desu",
    prompt: "Restoran itu buka sampai pukul sepuluh malam.",
    answer: "あのレストランは夜十時までです。",
    kana: "あのれすとらんはよるじゅうじまでです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("夜", "よる", "malam"),
      v("十時", "じゅうじ", "pukul sepuluh"),
    ],
  },
  {
    patternKey: "kara-made-desu",
    prompt: "Perpustakaan sekolah buka dari pukul setengah delapan sampai pukul setengah lima.",
    answer: "学校の図書館は七時半から四時半までです。",
    kana: "がっこうのとしょかんはしちじはんからよじはんまでです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("図書館", "としょかん", "perpustakaan"),
      v("七時半", "しちじはん", "pukul setengah delapan"),
    ],
  },
  {
    patternKey: "kara-made-desu",
    prompt: "Toko buku buka dari pukul sebelas sampai pukul tujuh malam.",
    answer: "本屋は十一時から夜七時までです。",
    kana: "ほんやはじゅういちじからよるしちじまでです。",
    keyVocab: [
      v("本屋", "ほんや", "toko buku"),
      v("十一時", "じゅういちじ", "pukul sebelas"),
      v("夜七時", "よるしちじ", "pukul tujuh malam"),
    ],
  },
  {
    patternKey: "kara-made-desu",
    prompt: "Kantor buka dari pukul sembilan pagi sampai pukul lima sore.",
    answer: "事務所は午前九時から午後五時までです。",
    kana: "じむしょはごぜんくじからごごごじまでです。",
    keyVocab: [
      v("事務所", "じむしょ", "kantor"),
      v("午前九時", "ごぜんくじ", "pukul sembilan pagi"),
      v("午後五時", "ごごごじ", "pukul lima sore"),
    ],
  },

  // Pola 3 — [Jam] に Vます.
  {
    patternKey: "jam-ni-vmasu",
    prompt: "Ayah pulang ke rumah pukul delapan malam.",
    answer: "父は夜八時に帰ります。",
    kana: "ちちはよるはちじにかえります。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("夜八時", "よるはちじ", "pukul delapan malam"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "jam-ni-vmasu",
    prompt: "Kakak perempuan saya pergi ke kantor pukul tujuh pagi.",
    answer: "姉は朝七時に会社へ行きます。",
    kana: "あねはあさしちじにかいしゃへいきます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("朝七時", "あさしちじ", "pukul tujuh pagi"),
      v("会社", "かいしゃ", "kantor"),
    ],
  },
  {
    patternKey: "jam-ni-vmasu",
    prompt: "Kami makan siang pukul dua belas lewat lima belas menit.",
    answer: "私たちは十二時十五分に昼ごはんを食べます。",
    kana: "わたしたちはじゅうにじじゅうごふんにひるごはんをたべます。",
    keyVocab: [
      v("十二時十五分", "じゅうにじじゅうごふん", "pukul 12.15"),
      v("昼ごはん", "ひるごはん", "makan siang"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "jam-ni-vmasu",
    prompt: "Adik laki-laki saya tidur pukul sembilan malam.",
    answer: "弟は夜九時に寝ます。",
    kana: "おとうとはよるくじにねます。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("夜九時", "よるくじ", "pukul sembilan malam"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "jam-ni-vmasu",
    prompt: "Saya membaca buku pukul delapan malam setiap hari.",
    answer: "毎晩八時に本を読みます。",
    kana: "まいばんはちじにほんをよみます。",
    keyVocab: [
      v("毎晩", "まいばん", "setiap malam"),
      v("八時", "はちじ", "pukul delapan"),
      v("読みます", "よみます", "membaca"),
    ],
  },

  // Pola 4 — [Jam mulai] から [jam selesai] まで Vます.
  {
    patternKey: "kara-made-vmasu",
    prompt: "Saya belajar dari pukul tujuh malam sampai pukul sepuluh malam.",
    answer: "私は夜七時から十時まで勉強します。",
    kana: "わたしはよるしちじからじゅうじまでべんきょうします。",
    keyVocab: [
      v("夜七時", "よるしちじ", "pukul tujuh malam"),
      v("十時", "じゅうじ", "pukul sepuluh"),
      v("勉強します", "べんきょうします", "belajar"),
    ],
  },
  {
    patternKey: "kara-made-vmasu",
    prompt: "Karyawan toko itu bekerja dari pukul sepuluh pagi sampai pukul delapan malam.",
    answer: "あの店の店員は午前十時から夜八時まで働きます。",
    kana: "あのみせのてんいんはごぜんじゅうじからよるはちじまではたらきます。",
    keyVocab: [
      v("店員", "てんいん", "karyawan toko"),
      v("午前十時", "ごぜんじゅうじ", "pukul sepuluh pagi"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },
  {
    patternKey: "kara-made-vmasu",
    prompt: "Kami berlatih sepak bola dari pukul tiga sampai pukul lima sore.",
    answer: "私たちは午後三時から五時までサッカーを練習します。",
    kana: "わたしたちはごごさんじからごじまでさっかーをれんしゅうします。",
    keyVocab: [
      v("午後三時", "ごごさんじ", "pukul tiga sore"),
      v("サッカー", "サッカー", "sepak bola"),
      v("練習します", "れんしゅうします", "berlatih"),
    ],
  },
  {
    patternKey: "kara-made-vmasu",
    prompt: "Paman saya mengajar di sekolah dari pukul delapan pagi sampai pukul dua siang.",
    answer: "叔父は学校で朝八時から二時まで教えます。",
    kana: "おじはがっこうであさはちじからにじまでおしえます。",
    keyVocab: [
      v("叔父", "おじ", "paman"),
      v("学校", "がっこう", "sekolah"),
      v("教えます", "おしえます", "mengajar"),
    ],
  },
  {
    patternKey: "kara-made-vmasu",
    prompt: "Setiap Jumat saya bermain tenis dari pukul empat sampai pukul enam sore.",
    answer: "毎週金曜日、午後四時から六時までテニスをします。",
    kana: "まいしゅうきんようび、ごごよじからろくじまでてにすをします。",
    keyVocab: [
      v("毎週金曜日", "まいしゅうきんようび", "setiap hari Jumat"),
      v("午後四時", "ごごよじ", "pukul empat sore"),
      v("テニス", "テニス", "tenis"),
    ],
  },

  // Pola 5 — Vます／Vません／Vました／Vませんでした.
  {
    patternKey: "bentuk-vmasu",
    prompt: "Saya minum kopi setiap pagi.",
    answer: "毎朝コーヒーを飲みます。",
    kana: "まいあさこーひーをのみます。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("コーヒー", "コーヒー", "kopi"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "bentuk-vmasu",
    prompt: "Minggu depan saya tidak pergi ke sekolah.",
    answer: "来週は学校へ行きません。",
    kana: "らいしゅうはがっこうへいきません。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("学校", "がっこう", "sekolah"),
      v("行きません", "いきません", "tidak pergi"),
    ],
  },
  {
    patternKey: "bentuk-vmasu",
    prompt: "Kemarin saya bertemu teman di stasiun.",
    answer: "昨日、駅で友達に会いました。",
    kana: "きのう、えきでともだちにあいました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("駅", "えき", "stasiun"),
      v("会いました", "あいました", "bertemu (lampau)"),
    ],
  },
  {
    patternKey: "bentuk-vmasu",
    prompt: "Kemarin saya tidak menonton film.",
    answer: "昨日、映画を見ませんでした。",
    kana: "きのう、えいがをみませんでした。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("映画", "えいが", "film"),
      v("見ませんでした", "みませんでした", "tidak menonton (lampau)"),
    ],
  },
  {
    patternKey: "bentuk-vmasu",
    prompt: "Adik perempuan saya tidak makan nasi.",
    answer: "妹はごはんを食べません。",
    kana: "いもうとはごはんをたべません。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("ごはん", "ごはん", "nasi/makanan"),
      v("食べません", "たべません", "tidak makan"),
    ],
  },
];

export { questions };