// Skenario latihan terjemahan bab 5 (perjalanan dan tujuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 5,
  level: "N5",
  title: "Perjalanan dan Tujuan",
  patterns: [
    { key: "tempat-e", label: "Tempat へ 行きます／来ます／帰ります", grammarIndex: 0 },
    { key: "kendaraan-de", label: "Kendaraan で 行きます／来ます／帰ります", grammarIndex: 1 },
    { key: "orang-to", label: "Orang と 行きます／来ます／帰ります", grammarIndex: 2 },
    { key: "waktu-ni", label: "Waktu/tanggal に 行きます／来ます／帰ります", grammarIndex: 3 },
    { key: "tanjoubi", label: "誕生日は ～月 ～日です", grammarIndex: 4 },
    { key: "itsu", label: "いつ + Vますか／いつですか", grammarIndex: 5 },
    { key: "nande", label: "何で Vますか／N で Vます", grammarIndex: 6 },
    { key: "dare-to", label: "だれと Vますか／N と Vます", grammarIndex: 7 },
  ],
};

const questions = [
  // Pola 0 — Tempat へ.
  {
    patternKey: "tempat-e",
    prompt: "Besok saya pergi ke museum.",
    answer: "明日、美術館へ行きます。",
    kana: "あした、びじゅつかんへいきます。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("美術館", "びじゅつかん", "museum"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "tempat-e",
    prompt: "Kakak perempuan saya pulang ke Osaka bulan depan.",
    answer: "姉は来月、大阪へ帰ります。",
    kana: "あねはらいげつ、おおさかへかえります。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("来月", "らいげつ", "bulan depan"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "tempat-e",
    prompt: "Paman saya datang ke Jepang bulan lalu.",
    answer: "叔父は先月、日本へ来ました。",
    kana: "おじはせんげつ、にほんへきました。",
    keyVocab: [
      v("叔父", "おじ", "paman"),
      v("先月", "せんげつ", "bulan lalu"),
      v("来ます", "きます", "datang"),
    ],
  },
  {
    patternKey: "tempat-e",
    prompt: "Adik laki-laki saya pergi ke taman setiap sore.",
    answer: "弟は毎日午後、公園へ行きます。",
    kana: "おとうとはまいにちごご、こうえんへいきます。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("午後", "ごご", "sore/siang"),
      v("公園", "こうえん", "taman"),
    ],
  },
  {
    patternKey: "tempat-e",
    prompt: "Ibu pergi ke supermarket.",
    answer: "母はスーパーへ行きます。",
    kana: "はははすーぱーへいきます。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("スーパー", "スーパー", "supermarket"),
    ],
  },

  // Pola 1 — kendaraan で.
  {
    patternKey: "kendaraan-de",
    prompt: "Ayah pergi ke Osaka naik kereta cepat.",
    answer: "父は新幹線で大阪へ行きます。",
    kana: "ちちはしんかんせんでおおさかへいきます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("新幹線", "しんかんせん", "kereta cepat"),
      v("大阪", "おおさか", "Osaka"),
    ],
  },
  {
    patternKey: "kendaraan-de",
    prompt: "Kami datang ke hotel naik taksi.",
    answer: "私たちはタクシーでホテルへ来ました。",
    kana: "わたしたちはたくしーでほてるへきました。",
    keyVocab: [
      v("私たち", "わたしたち", "kami"),
      v("タクシー", "タクシー", "taksi"),
      v("ホテル", "ホテル", "hotel"),
    ],
  },
  {
    patternKey: "kendaraan-de",
    prompt: "Adik perempuan saya pergi ke taman dengan berjalan kaki.",
    answer: "妹は歩いて公園へ行きました。",
    kana: "いもうとはあるいてこうえんへいきました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("歩いて", "あるいて", "dengan berjalan kaki"),
      v("公園", "こうえん", "taman"),
    ],
  },
  {
    patternKey: "kendaraan-de",
    prompt: "Saya datang ke Jepang naik pesawat bulan lalu.",
    answer: "私は先月、飛行機で日本へ来ました。",
    kana: "わたしはせんげつ、ひこうきでにほんへきました。",
    keyVocab: [
      v("先月", "せんげつ", "bulan lalu"),
      v("飛行機", "ひこうき", "pesawat"),
      v("日本", "にほん", "Jepang"),
    ],
  },
  {
    patternKey: "kendaraan-de",
    prompt: "Mereka pergi ke restoran naik mobil.",
    answer: "彼らは車でレストランへ行きます。",
    kana: "かれらはくるまでれすとらんへいきます。",
    keyVocab: [
      v("彼ら", "かれら", "mereka"),
      v("車", "くるま", "mobil"),
      v("レストラン", "レストラン", "restoran"),
    ],
  },

  // Pola 2 — orang と / ひとりで.
  {
    patternKey: "orang-to",
    prompt: "Saya pergi ke Nara bersama istri.",
    answer: "妻と奈良へ行きます。",
    kana: "つまとならへいきます。",
    keyVocab: [
      v("妻", "つま", "istri"),
      v("奈良", "なら", "Nara"),
    ],
  },
  {
    patternKey: "orang-to",
    prompt: "Ayah pergi ke Hiroshima sendirian.",
    answer: "父は一人で広島へ行きます。",
    kana: "ちちはひとりでひろしまへいきます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("一人で", "ひとりで", "sendirian"),
      v("広島", "ひろしま", "Hiroshima"),
    ],
  },
  {
    patternKey: "orang-to",
    prompt: "Saya pergi ke universitas bersama kakak perempuan saya.",
    answer: "姉と大学へ行きます。",
    kana: "あねとだいがくへいきます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("大学", "だいがく", "universitas"),
    ],
  },
  {
    patternKey: "orang-to",
    prompt: "Adik laki-laki saya pergi ke sekolah sendirian.",
    answer: "弟は一人で学校へ行きます。",
    kana: "おとうとはひとりでがっこうへいきます。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("一人で", "ひとりで", "sendirian"),
      v("学校", "がっこう", "sekolah"),
    ],
  },
  {
    patternKey: "orang-to",
    prompt: "Kami pergi ke pantai bersama paman.",
    answer: "叔父と海へ行きます。",
    kana: "おじとうみへいきます。",
    keyVocab: [
      v("叔父", "おじ", "paman"),
      v("海", "うみ", "laut/pantai"),
    ],
  },

  // Pola 3 — waktu に.
  {
    patternKey: "waktu-ni",
    prompt: "Tanggal 8 Oktober saya pergi ke Tokyo.",
    answer: "十月八日に東京へ行きます。",
    kana: "じゅうがつようかにとうきょうへいきます。",
    keyVocab: [
      v("十月", "じゅうがつ", "Oktober"),
      v("八日", "ようか", "tanggal 8"),
      v("東京", "とうきょう", "Tokyo"),
    ],
  },
  {
    patternKey: "waktu-ni",
    prompt: "Tanggal 24 Februari saya datang ke Sapporo.",
    answer: "二月二十四日に札幌へ来ます。",
    kana: "にがつにじゅうよっかにさっぽろへきます。",
    keyVocab: [
      v("二月", "にがつ", "Februari"),
      v("二十四日", "にじゅうよっか", "tanggal 24"),
      v("札幌", "さっぽろ", "Sapporo"),
    ],
  },
  {
    patternKey: "waktu-ni",
    prompt: "Saya pulang ke rumah tanggal 30 April.",
    answer: "四月三十日に家へ帰ります。",
    kana: "しがつさんじゅうにちにいえへかえります。",
    keyVocab: [
      v("四月", "しがつ", "April"),
      v("三十日", "さんじゅうにち", "tanggal 30"),
      v("家", "いえ", "rumah"),
    ],
  },
  {
    patternKey: "waktu-ni",
    prompt: "Kakek saya datang ke Kyoto tanggal 1 Mei.",
    answer: "祖父は五月一日に京都へ来ました。",
    kana: "そふはごがつついたちにきょうとへきました。",
    keyVocab: [
      v("祖父", "そふ", "kakek"),
      v("五月", "ごがつ", "Mei"),
      v("一日", "ついたち", "tanggal 1"),
    ],
  },
  {
    patternKey: "waktu-ni",
    prompt: "Kakak laki-laki saya pergi ke Osaka tanggal 14 September.",
    answer: "兄は九月十四日に大阪へ行きます。",
    kana: "あにはくがつじゅうよっかにおおさかへいきます。",
    keyVocab: [
      v("九月", "くがつ", "September"),
      v("十四日", "じゅうよっか", "tanggal 14"),
      v("兄", "あに", "kakak laki-laki"),
    ],
  },

  // Pola 4 — 誕生日.
  {
    patternKey: "tanjoubi",
    prompt: "Ulang tahun kakak perempuan saya tanggal 9 Juli.",
    answer: "姉の誕生日は七月九日です。",
    kana: "あねのたんじょうびはしちがつここのかです。",
    keyVocab: [
      v("誕生日", "たんじょうび", "ulang tahun"),
      v("七月", "しちがつ", "Juli"),
      v("九日", "ここのか", "tanggal 9"),
    ],
  },
  {
    patternKey: "tanjoubi",
    prompt: "Ulang tahun ayah saya tanggal 4 Januari.",
    answer: "父の誕生日は一月四日です。",
    kana: "ちちのたんじょうびはいちがつよっかです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("一月", "いちがつ", "Januari"),
      v("四日", "よっか", "tanggal 4"),
    ],
  },
  {
    patternKey: "tanjoubi",
    prompt: "Ulang tahun adik laki-laki saya tanggal 2 Februari.",
    answer: "弟の誕生日は二月二日です。",
    kana: "おとうとのたんじょうびはにがつふつかです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("二月", "にがつ", "Februari"),
      v("二日", "ふつか", "tanggal 2"),
    ],
  },
  {
    patternKey: "tanjoubi",
    prompt: "Ulang tahun teman saya tanggal 20 November.",
    answer: "友達の誕生日は十一月二十日です。",
    kana: "ともだちのたんじょうびはじゅういちがつはつかです。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("十一月", "じゅういちがつ", "November"),
      v("二十日", "はつか", "tanggal 20"),
    ],
  },
  {
    patternKey: "tanjoubi",
    prompt: "Ulang tahun kakak laki-laki saya tanggal 3 Agustus.",
    answer: "兄の誕生日は八月三日です。",
    kana: "あにのたんじょうびははちがつみっかです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("八月", "はちがつ", "Agustus"),
      v("三日", "みっか", "tanggal 3"),
    ],
  },

  // Pola 5 — いつ.
  {
    patternKey: "itsu",
    prompt: "Kapan kamu pergi ke Hokkaido? — Bulan depan.",
    answer: "いつ北海道へ行きますか。来月行きます。",
    kana: "いつほっかいどうへいきますか。らいげついきます。",
    keyVocab: [
      v("いつ", "いつ", "kapan"),
      v("北海道", "ほっかいどう", "Hokkaido"),
      v("来月", "らいげつ", "bulan depan"),
    ],
  },
  {
    patternKey: "itsu",
    prompt: "Kapan kamu pulang ke rumah? — Tanggal 6 Juni.",
    answer: "いつ家へ帰りますか。六月六日に帰ります。",
    kana: "いついえへかえりますか。ろくがつむいかにかえります。",
    keyVocab: [
      v("六月", "ろくがつ", "Juni"),
      v("六日", "むいか", "tanggal 6"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "itsu",
    prompt: "Kapan upacara itu? — Minggu depan.",
    answer: "式はいつですか。来週です。",
    kana: "しきはいつですか。らいしゅうです。",
    keyVocab: [
      v("式", "しき", "upacara"),
      v("来週", "らいしゅう", "minggu depan"),
    ],
  },
  {
    patternKey: "itsu",
    prompt: "Kapan kamu datang ke sekolah? — Pukul sembilan.",
    answer: "いつ学校へ来ますか。九時に来ます。",
    kana: "いつがっこうへきますか。くじにきます。",
    keyVocab: [
      v("九時", "くじ", "pukul sembilan"),
      v("来ます", "きます", "datang"),
    ],
  },
  {
    patternKey: "itsu",
    prompt: "Kapan ulang tahun ibumu? — Tanggal 10 Mei.",
    answer: "お母さんの誕生日はいつですか。五月十日です。",
    kana: "おかあさんのたんじょうびはいつですか。ごがつとおかです。",
    keyVocab: [
      v("お母さん", "おかあさん", "ibu (orang lain/sapaan)"),
      v("五月", "ごがつ", "Mei"),
      v("十日", "とおか", "tanggal 10"),
    ],
  },

  // Pola 6 — 何で.
  {
    patternKey: "nande",
    prompt: "Setiap hari saya pergi ke kantor naik sepeda.",
    answer: "毎日自転車で会社へ行きます。",
    kana: "まいにちじてんしゃでかいしゃへいきます。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("自転車", "じてんしゃ", "sepeda"),
      v("会社", "かいしゃ", "kantor"),
    ],
  },
  {
    patternKey: "nande",
    prompt: "Kamu datang ke kampus naik apa? — Naik kereta bawah tanah.",
    answer: "何で大学へ来ますか。地下鉄で来ます。",
    kana: "なんでだいがくへきますか。ちかてつできます。",
    keyVocab: [
      v("大学", "だいがく", "kampus/universitas"),
      v("地下鉄", "ちかてつ", "kereta bawah tanah"),
    ],
  },
  {
    patternKey: "nande",
    prompt: "Nanti malam kamu pulang naik apa? — Naik bus.",
    answer: "今晩何で帰りますか。バスで帰ります。",
    kana: "こんばんなんでかえりますか。ばすでかえります。",
    keyVocab: [
      v("今晩", "こんばん", "nanti malam"),
      v("バス", "バス", "bus"),
    ],
  },
  {
    patternKey: "nande",
    prompt: "Kamu menulis laporan dengan apa? — Dengan komputer.",
    answer: "何でレポートを書きますか。パソコンで書きます。",
    kana: "なんでれぽーとをかきますか。ぱそこんでかきます。",
    keyVocab: [
      v("レポート", "レポート", "laporan"),
      v("パソコン", "パソコン", "komputer"),
    ],
  },
  {
    patternKey: "nande",
    prompt: "Kamu pergi ke kantor dengan apa? — Dengan berjalan kaki.",
    answer: "何で会社へ行きますか。歩いて行きます。",
    kana: "なんでかいしゃへいきますか。あるいていきます。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("歩いて", "あるいて", "dengan berjalan kaki"),
    ],
  },

  // Pola 7 — だれと.
  {
    patternKey: "dare-to",
    prompt: "Dengan siapa kamu belajar di perpustakaan? — Dengan teman.",
    answer: "だれと図書館で勉強しますか。友達と勉強します。",
    kana: "だれととしょかんでべんきょうしますか。ともだちとべんきょうします。",
    keyVocab: [
      v("だれと", "だれと", "dengan siapa"),
      v("図書館", "としょかん", "perpustakaan"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "dare-to",
    prompt: "Dengan siapa kamu minum kopi? — Dengan kakak laki-laki.",
    answer: "だれとコーヒーを飲みますか。兄と飲みます。",
    kana: "だれとこーひーをのみますか。あにとのみます。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("兄", "あに", "kakak laki-laki"),
    ],
  },
  {
    patternKey: "dare-to",
    prompt: "Dengan siapa kamu membeli tiket? — Dengan teman.",
    answer: "だれと切符を買いますか。友達と買います。",
    kana: "だれときっぷをかいますか。ともだちとかいます。",
    keyVocab: [
      v("切符", "きっぷ", "tiket"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "dare-to",
    prompt: "Dengan siapa kamu menonton konser? — Dengan kakak perempuan.",
    answer: "だれとコンサートを見ますか。姉と見ます。",
    kana: "だれとこんさーとをみますか。あねとみます。",
    keyVocab: [
      v("コンサート", "コンサート", "konser"),
      v("姉", "あね", "kakak perempuan"),
    ],
  },
  {
    patternKey: "dare-to",
    prompt: "Dengan siapa kamu belajar bahasa Jepang? — Dengan teman sekelas.",
    answer: "だれと日本語を勉強しますか。クラスメイトと勉強します。",
    kana: "だれとにほんごをべんきょうしますか。くらすめいととべんきょうします。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("クラスメイト", "クラスメイト", "teman sekelas"),
    ],
  },
];

export { questions };