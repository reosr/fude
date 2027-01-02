// Skenario latihan terjemahan bab 25 (kondisi dengan たら dan konsesi ても).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 25,
  level: "N5",
  title: "Kondisi dengan Tara dan Konsesi",
  patterns: [
    { key: "tara", label: "Vたら、～（syarat／setelah）", grammarIndex: 0 },
    { key: "ks-tara", label: "KS-i／KS-na／N + たら", grammarIndex: 1 },
    { key: "moshi-tara", label: "もし + たら", grammarIndex: 2 },
    { key: "temo", label: "Vても、～（walaupun）", grammarIndex: 3 },
    { key: "ks-temo", label: "KS-i／KS-na／N + ても", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Vたら、～.
  {
    patternKey: "tara",
    prompt: "Setelah sampai di bandara, segera kirim pesan.",
    answer: "空港に着いたら、すぐにメッセージを送ってください。",
    kana: "くうこうについたら、すぐにめっせーじをおくってください。",
    keyVocab: [
      v("空港", "くうこう", "bandara"),
      v("着きます", "つきます", "tiba"),
      v("メッセージ", "メッセージ", "pesan"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "tara",
    prompt: "Kalau lulus ujian, saya akan pergi ke Jepang.",
    answer: "試験に合格したら、日本へ行きます。",
    kana: "しけんにごうかくしたら、にほんへいきます。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("合格", "ごうかく", "lulus"),
      v("日本", "にほん", "Jepang"),
    ],
  },
  {
    patternKey: "tara",
    prompt: "Setelah membayar, silakan ambil struknya.",
    answer: "お金を払ったら、レシートを受け取ってください。",
    kana: "おかねをはらったら、れしーとをうけとってください。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("払います", "はらいます", "membayar"),
      v("レシート", "レシート", "struk"),
      v("受け取ります", "うけとります", "menerima/mengambil"),
    ],
  },
  {
    patternKey: "tara",
    prompt: "Kalau sudah selesai membaca, kembalikan bukunya ke rak.",
    answer: "本を読み終わったら、棚に返してください。",
    kana: "ほんをよみおわったら、たなにかえしてください。",
    keyVocab: [
      v("読み終わります", "よみおわります", "selesai membaca"),
      v("棚", "たな", "rak"),
      v("返します", "かえします", "mengembalikan"),
    ],
  },
  {
    patternKey: "tara",
    prompt: "Kalau besok tidak hujan, ayo berjalan-jalan.",
    answer: "明日雨が降らなかったら、散歩に行きましょう。",
    kana: "あしたあめがふらなかったら、さんぽにいきましょう。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("降ります", "ふります", "turun (hujan)"),
      v("散歩", "さんぽ", "jalan-jalan"),
    ],
  },
  {
    patternKey: "tara",
    prompt: "Kalau ada pertanyaan, silakan angkat tangan.",
    answer: "質問があったら、手を挙げてください。",
    kana: "しつもんがあったら、てをあげてください。",
    keyVocab: [
      v("質問", "しつもん", "pertanyaan"),
      v("手", "て", "tangan"),
      v("挙げます", "あげます", "mengangkat"),
    ],
  },

  // Pola 1 — KS-i／KS-na／N + たら.
  {
    patternKey: "ks-tara",
    prompt: "Kalau besok panas, saya akan minum banyak air.",
    answer: "明日暑かったら、水をたくさん飲みます。",
    kana: "あしたあつかったら、みずをたくさんのみます。",
    keyVocab: [
      v("暑い", "あつい", "panas"),
      v("水", "みず", "air"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "ks-tara",
    prompt: "Kalau kamar ini tidak sempit, saya ingin menyewanya.",
    answer: "この部屋が狭くなかったら、借りたいです。",
    kana: "このへやがせまくなかったら、かりたいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("狭い", "せまい", "sempit"),
      v("借ります", "かります", "menyewa"),
    ],
  },
  {
    patternKey: "ks-tara",
    prompt: "Kalau orang itu ramah, saya ingin berteman dengannya.",
    answer: "あの人が親切だったら、友達になりたいです。",
    kana: "あのひとがしんせつだったら、ともだちになりたいです。",
    keyVocab: [
      v("人", "ひと", "orang"),
      v("親切", "しんせつ", "ramah/baik hati"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "ks-tara",
    prompt: "Kalau pekerjaannya tidak berat, saya ingin melanjutkan.",
    answer: "仕事が大変じゃなかったら、続けたいです。",
    kana: "しごとがたいへんじゃなかったら、つづけたいです。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("大変", "たいへん", "berat"),
      v("続けます", "つづけます", "melanjutkan"),
    ],
  },
  {
    patternKey: "ks-tara",
    prompt: "Kalau besok libur, saya berencana pergi ke gunung.",
    answer: "明日休みだったら、山へ行くつもりです。",
    kana: "あしたやすみだったら、やまへいくつもりです。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("山", "やま", "gunung"),
      v("つもり", "つもり", "berencana"),
    ],
  },
  {
    patternKey: "ks-tara",
    prompt: "Kalau besok bukan hari Minggu, toko itu buka.",
    answer: "明日が日曜日じゃなかったら、あの店は開いています。",
    kana: "あしたがにちようびじゃなかったら、あのみせはあいています。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("店", "みせ", "toko"),
      v("開いています", "あいています", "sedang buka"),
    ],
  },

  // Pola 2 — もし + たら.
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya menang lotre, saya ingin keliling dunia.",
    answer: "もし宝くじが当たったら、世界を旅行したいです。",
    kana: "もし たからくじがあたったら、せかいをりょこうしたいです。",
    keyVocab: [
      v("宝くじ", "たからくじ", "lotre"),
      v("当たります", "あたります", "menang (lotre)"),
      v("世界", "せかい", "dunia"),
      v("旅行", "りょこう", "berwisata"),
    ],
  },
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya besok turun salju, perjalanannya dibatalkan.",
    answer: "もし明日雪が降ったら、旅行は中止です。",
    kana: "もしあしたゆきがふったら、りょこうはちゅうしです。",
    keyVocab: [
      v("雪", "ゆき", "salju"),
      v("降ります", "ふります", "turun"),
      v("旅行", "りょこう", "perjalanan"),
      v("中止", "ちゅうし", "pembatalan"),
    ],
  },
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya ada kesempatan, saya ingin mencoba belajar di luar negeri.",
    answer: "もしチャンスがあったら、ぜひ留学したいと思っています。",
    kana: "もしちゃんすがあったら、ぜひりゅうがくしたいとおもっています。",
    keyVocab: [
      v("チャンス", "チャンス", "kesempatan"),
      v("ぜひ", "ぜひ", "sungguh ingin"),
      v("留学", "りゅうがく", "belajar di luar negeri"),
    ],
  },
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya tidak ada masalah, rapat akan dimulai pukul sepuluh.",
    answer: "もし問題がなかったら、会議は十時に始まります。",
    kana: "もしもんだいがなかったら、かいぎはじゅうじにはじまります。",
    keyVocab: [
      v("問題", "もんだい", "masalah"),
      v("会議", "かいぎ", "rapat"),
      v("十時", "じゅうじ", "pukul sepuluh"),
      v("始まります", "はじまります", "dimulai"),
    ],
  },
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya harga tiket naik, saya akan mengurungkan niat ke konser.",
    answer: "もしチケットが高かったら、コンサートをあきらめます。",
    kana: "もしちけっとがたかかったら、こんさーとをあきらめます。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("コンサート", "コンサート", "konser"),
      v("あきらめます", "あきらめます", "mengurungkan niat"),
    ],
  },
  {
    patternKey: "moshi-tara",
    prompt: "Seandainya dia tidak bisa datang, rapatnya kita tunda.",
    answer: "もし彼が来られなかったら、会議を延期します。",
    kana: "もしかれがこられなかったら、かいぎをえんきします。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("来られます", "こられます", "bisa datang"),
      v("会議", "かいぎ", "rapat"),
      v("延期", "えんき", "penundaan"),
    ],
  },

  // Pola 3 — Vても、～.
  {
    patternKey: "temo",
    prompt: "Meskipun tidak makan malam, saya tidak merasa lapar.",
    answer: "晩ご飯を食べなくても、おなかはすきません。",
    kana: "ばんごはんをたべなくても、おなかはすきません。",
    keyVocab: [
      v("晩ご飯", "ばんごはん", "makan malam"),
      v("食べます", "たべます", "makan"),
      v("すきます", "すきます", "menjadi lapar"),
    ],
  },
  {
    patternKey: "temo",
    prompt: "Walaupun sudah dicoba berkali-kali, dia tidak berhasil.",
    answer: "何度も試しても、彼は成功しませんでした。",
    kana: "なんどもためしても、かれはせいこうしませんでした。",
    keyVocab: [
      v("何度も", "なんども", "berkali-kali"),
      v("試します", "ためします", "mencoba"),
      v("成功", "せいこう", "berhasil"),
    ],
  },
  {
    patternKey: "temo",
    prompt: "Walaupun berlari cepat, saya tidak akan sampai tepat waktu.",
    answer: "走っても、時間に間に合いません。",
    kana: "はしっても、じかんにまにあいません。",
    keyVocab: [
      v("走ります", "はしります", "berlari"),
      v("時間", "じかん", "waktu"),
      v("間に合います", "まにあいます", "tepat waktu"),
    ],
  },
  {
    patternKey: "temo",
    prompt: "Walaupun tidak ada peta, saya tahu jalannya.",
    answer: "地図がなくても、道が分かります。",
    kana: "ちずがなくても、みちがわかります。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("道", "みち", "jalan"),
      v("分かります", "わかります", "mengerti/tahu"),
    ],
  },
  {
    patternKey: "temo",
    prompt: "Walaupun besok ada ujian, malam ini dia menonton sepak bola.",
    answer: "明日試験があっても、今夜はサッカーを見ます。",
    kana: "あしたしけんがあっても、こんやはさっかーをみます。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("今夜", "こんや", "malam ini"),
      v("サッカー", "サッカー", "sepak bola"),
    ],
  },
  {
    patternKey: "temo",
    prompt: "Walaupun sudah larut malam, ayah masih bekerja.",
    answer: "夜遅くなっても、父はまだ働いています。",
    kana: "よるおそくなっても、ちちはまだはたらいています。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("遅くなります", "おそくなります", "menjadi larut"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },

  // Pola 4 — KS-i／KS-na／N + ても.
  {
    patternKey: "ks-temo",
    prompt: "Walaupun kamar ini sempit, cukup nyaman untuk ditinggali.",
    answer: "この部屋は狭くても、住みやすいです。",
    kana: "このへやはせまくても、すみやすいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("狭い", "せまい", "sempit"),
      v("住みやすい", "すみやすい", "nyaman untuk ditinggali"),
    ],
  },
  {
    patternKey: "ks-temo",
    prompt: "Meskipun cuaca tidak cerah, kami tetap pergi berjalan-jalan.",
    answer: "天気がよくなくても、散歩に行きます。",
    kana: "てんきがよくなくても、さんぽにいきます。",
    keyVocab: [
      v("天気", "てんき", "cuaca"),
      v("いい", "いい", "bagus"),
      v("散歩", "さんぽ", "jalan-jalan"),
    ],
  },
  {
    patternKey: "ks-temo",
    prompt: "Walaupun pekerjaan itu berat, dia tidak menyerah.",
    answer: "仕事が大変でも、彼はあきらめません。",
    kana: "しごとがたいへんでも、かれはあきらめません。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("大変", "たいへん", "berat"),
      v("あきらめます", "あきらめます", "menyerah"),
    ],
  },
  {
    patternKey: "ks-temo",
    prompt: "Meskipun tempat itu tidak terkenal, pemandangannya indah.",
    answer: "あの場所は有名じゃなくても、景色がきれいです。",
    kana: "あのばしょはゆうめいじゃなくても、けしきがきれいです。",
    keyVocab: [
      v("場所", "ばしょ", "tempat"),
      v("有名", "ゆうめい", "terkenal"),
      v("景色", "けしき", "pemandangan"),
    ],
  },
  {
    patternKey: "ks-temo",
    prompt: "Walaupun musim panas, kota ini tetap sejuk.",
    answer: "夏でも、この町は涼しいです。",
    kana: "なつでも、このまちはすずしいです。",
    keyVocab: [
      v("夏", "なつ", "musim panas"),
      v("町", "まち", "kota"),
      v("涼しい", "すずしい", "sejuk"),
    ],
  },
  {
    patternKey: "ks-temo",
    prompt: "Meskipun bukan orang Jepang, dia bisa membaca kanji.",
    answer: "日本人じゃなくても、彼は漢字が読めます。",
    kana: "にほんじんじゃなくても、かれはかんじがよめます。",
    keyVocab: [
      v("日本人", "にほんじん", "orang Jepang"),
      v("彼", "かれ", "dia"),
      v("漢字", "かんじ", "kanji"),
      v("読めます", "よめます", "bisa membaca"),
    ],
  },
];

export { questions };