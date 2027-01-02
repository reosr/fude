// Skenario latihan terjemahan bab 31 (niat, rencana, dan ajakan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 31,
  level: "N4",
  title: "Niat, Rencana, dan Ajakan",
  patterns: [
    { key: "ikoukei", label: "V意向形", grammarIndex: 0 },
    { key: "ikoukei-to-omoimasu", label: "V意向形 + と思っています", grammarIndex: 1 },
    { key: "mada-teimasen", label: "まだ Vていません", grammarIndex: 2 },
    { key: "tsumori", label: "V辞書形／Vない + つもりです", grammarIndex: 3 },
    { key: "yotei", label: "V辞書形／Nの + 予定です", grammarIndex: 4 },
    { key: "ikoukei-ka", label: "V意向形 + か", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — V意向形.
  {
    patternKey: "ikoukei",
    prompt: "Ayo minum teh di toko itu.",
    answer: "あの店でお茶を飲もう。",
    kana: "あのみせでおちゃをのもう。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("お茶", "おちゃ", "teh"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "ikoukei",
    prompt: "Mari berkumpul di depan stasiun pukul lima.",
    answer: "五時に駅の前で会おう。",
    kana: "ごじにえきのまえであおう。",
    keyVocab: [
      v("五時", "ごじ", "jam lima"),
      v("駅", "えき", "stasiun"),
      v("会います", "あいます", "bertemu"),
    ],
  },
  {
    patternKey: "ikoukei",
    prompt: "Karena besok ujian, ayo belajar bersama.",
    answer: "明日試験だから、一緒に勉強しよう。",
    kana: "あしたしけんだから、いっしょにべんきょうしよう。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("一緒に", "いっしょに", "bersama"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "ikoukei",
    prompt: "Kalau lelah, biar saya yang membawa tas.",
    answer: "疲れたら、私が鞄を持とう。",
    kana: "つかれたら、わたしがかばんをもとう。",
    keyVocab: [
      v("疲れます", "つかれます", "lelah"),
      v("鞄", "かばん", "tas"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "ikoukei",
    prompt: "Ayo makan malam di restoran masakan Jepang.",
    answer: "日本料理の店で晩ご飯を食べよう。",
    kana: "にほんりょうりのみせでばんごはんをたべよう。",
    keyVocab: [
      v("日本料理", "にほんりょうり", "masakan Jepang"),
      v("晩ご飯", "ばんごはん", "makan malam"),
    ],
  },

  // Pola 1 — V意向形 + と思っています.
  {
    patternKey: "ikoukei-to-omoimasu",
    prompt: "Saya berniat melanjutkan ke sekolah pascasarjana.",
    answer: "大学院に進もうと思っています。",
    kana: "だいがくいんにすすもうとおもっています。",
    keyVocab: [
      v("大学院", "だいがくいん", "sekolah pascasarjana"),
      v("進みます", "すすみます", "melanjutkan"),
    ],
  },
  {
    patternKey: "ikoukei-to-omoimasu",
    prompt: "Setelah lulus, saya berniat mencari pekerjaan di Tokyo.",
    answer: "卒業したら、東京で就職しようと思っています。",
    kana: "そつぎょうしたら、とうきょうでしゅうしょくしようとおもっています。",
    keyVocab: [
      v("卒業", "そつぎょう", "lulus"),
      v("就職", "しゅうしょく", "mencari pekerjaan"),
    ],
  },
  {
    patternKey: "ikoukei-to-omoimasu",
    prompt: "Akhir pekan saya berencana pergi memancing.",
    answer: "週末は釣りに行こうと思っています。",
    kana: "しゅうまつはつりにいこうとおもっています。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("釣り", "つり", "memancing"),
    ],
  },
  {
    patternKey: "ikoukei-to-omoimasu",
    prompt: "Saya berniat berhenti merokok mulai tahun ini.",
    answer: "今年からたばこをやめようと思っています。",
    kana: "ことしからたばこをやめようとおもっています。",
    keyVocab: [
      v("今年", "ことし", "tahun ini"),
      v("やめます", "やめます", "berhenti"),
    ],
  },
  {
    patternKey: "ikoukei-to-omoimasu",
    prompt: "Saya berniat menonton film berbahasa Inggris setiap minggu.",
    answer: "毎週英語の映画を見ようと思っています。",
    kana: "まいしゅうえいごのえいがをみようとおもっています。",
    keyVocab: [
      v("毎週", "まいしゅう", "setiap minggu"),
      v("英語", "えいご", "bahasa Inggris"),
      v("映画", "えいが", "film"),
    ],
  },

  // Pola 2 — まだ Vていません.
  {
    patternKey: "mada-teimasen",
    prompt: "Saya belum membayar tagihan listrik bulan ini.",
    answer: "今月の電気代をまだ払っていません。",
    kana: "こんげつのでんきだいをまだはらっていません。",
    keyVocab: [
      v("今月", "こんげつ", "bulan ini"),
      v("電気代", "でんきだい", "tagihan listrik"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "mada-teimasen",
    prompt: "Adik perempuan saya belum bangun.",
    answer: "妹はまだ起きていません。",
    kana: "いもうとはまだおきていません。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("起きます", "おきます", "bangun"),
    ],
  },
  {
    patternKey: "mada-teimasen",
    prompt: "Kami belum memutuskan tanggal perjalanan.",
    answer: "旅行の日はまだ決めていません。",
    kana: "りょこうのひはまだきめていません。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("日", "ひ", "tanggal/hari"),
      v("決めます", "きめます", "memutuskan"),
    ],
  },
  {
    patternKey: "mada-teimasen",
    prompt: "Dia belum membaca email dari bos.",
    answer: "彼は部長からのメールをまだ読んでいません。",
    kana: "かれはぶちょうからのめーるをまだよんでいません。",
    keyVocab: [
      v("部長", "ぶちょう", "bos/kepala bagian"),
      v("メール", "メール", "email"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "mada-teimasen",
    prompt: "Saya belum pergi ke Hokkaido.",
    answer: "北海道へまだ行っていません。",
    kana: "ほっかいどうへまだいっていません。",
    keyVocab: [
      v("北海道", "ほっかいどう", "Hokkaido"),
      v("行きます", "いきます", "pergi"),
    ],
  },

  // Pola 3 — つもりです.
  {
    patternKey: "tsumori",
    prompt: "Saya berniat menabung tiga puluh ribu yen setiap bulan.",
    answer: "毎月三万円貯金するつもりです。",
    kana: "まいつきさんまんえんちょきんするつもりです。",
    keyVocab: [
      v("毎月", "まいつき", "setiap bulan"),
      v("三万円", "さんまんえん", "30.000 yen"),
      v("貯金", "ちょきん", "menabung"),
    ],
  },
  {
    patternKey: "tsumori",
    prompt: "Tahun ini saya berniat tidak minum minuman manis.",
    answer: "今年は甘い飲み物を飲まないつもりです。",
    kana: "ことしはあまいのみものをのまないつもりです。",
    keyVocab: [
      v("甘い", "あまい", "manis"),
      v("飲み物", "のみもの", "minuman"),
    ],
  },
  {
    patternKey: "tsumori",
    prompt: "Saya berniat masuk sekolah kejuruan tahun depan.",
    answer: "来年、専門学校に進むつもりです。",
    kana: "らいねん、せんもんがっこうにすすむつもりです。",
    keyVocab: [
      v("専門学校", "せんもんがっこう", "sekolah kejuruan"),
      v("進みます", "すすみます", "melanjutkan"),
    ],
  },
  {
    patternKey: "tsumori",
    prompt: "Akhir pekan ini saya berniat tidak keluar rumah.",
    answer: "今週末は出かけないつもりです。",
    kana: "こんしゅうまつはでかけないつもりです。",
    keyVocab: [
      v("今週末", "こんしゅうまつ", "akhir pekan ini"),
      v("出かけます", "でかけます", "keluar/pergi"),
    ],
  },
  {
    patternKey: "tsumori",
    prompt: "Saya berniat membeli kamus baru bulan depan.",
    answer: "来月新しい辞書を買うつもりです。",
    kana: "らいげつあたらしいじしょをかうつもりです。",
    keyVocab: [
      v("来月", "らいげつ", "bulan depan"),
      v("辞書", "じしょ", "kamus"),
      v("買います", "かいます", "membeli"),
    ],
  },

  // Pola 4 — 予定です.
  {
    patternKey: "yotei",
    prompt: "Besok pagi saya dijadwalkan menghadiri rapat di kantor cabang.",
    answer: "明日の朝、支店で会議に出席する予定です。",
    kana: "あしたのあさ、してんでかいぎにしゅっせきするよていです。",
    keyVocab: [
      v("支店", "してん", "kantor cabang"),
      v("会議", "かいぎ", "rapat"),
      v("出席", "しゅっせき", "menghadiri"),
    ],
  },
  {
    patternKey: "yotei",
    prompt: "Pertandingan sepak bola itu dijadwalkan mulai pukul tujuh malam.",
    answer: "サッカーの試合は夜七時に始まる予定です。",
    kana: "さっかーのしあいはよるしちじにはじまるよていです。",
    keyVocab: [
      v("サッカー", "サッカー", "sepak bola"),
      v("試合", "しあい", "pertandingan"),
      v("始まります", "はじまります", "dimulai"),
    ],
  },
  {
    patternKey: "yotei",
    prompt: "Pameran foto itu dijadwalkan minggu depan.",
    answer: "写真の展覧会は来週の予定です。",
    kana: "しゃしんのてんらんかいはらいしゅうのよていです。",
    keyVocab: [
      v("写真", "しゃしん", "foto"),
      v("展覧会", "てんらんかい", "pameran"),
    ],
  },
  {
    patternKey: "yotei",
    prompt: "Kereta ini dijadwalkan tiba di Stasiun Tokyo pukul sepuluh.",
    answer: "この電車は十時に東京駅に着く予定です。",
    kana: "このでんしゃはじゅうじにとうきょうえきにつくよていです。",
    keyVocab: [
      v("十時", "じゅうじ", "jam sepuluh"),
      v("東京駅", "とうきょうえき", "Stasiun Tokyo"),
      v("着きます", "つきます", "tiba"),
    ],
  },
  {
    patternKey: "yotei",
    prompt: "Upacara pernikahan teman saya dijadwalkan bulan Oktober.",
    answer: "友達の結婚式は十月の予定です。",
    kana: "ともだちのけっこんしきはじゅうがつのよていです。",
    keyVocab: [
      v("結婚式", "けっこんしき", "upacara pernikahan"),
      v("十月", "じゅうがつ", "bulan Oktober"),
    ],
  },

  // Pola 5 — V意向形 + か.
  {
    patternKey: "ikoukei-ka",
    prompt: "Bagaimana kalau kita minum kopi di kedai kopi?",
    answer: "喫茶店でコーヒーを飲もうか。",
    kana: "きっさてんでこーひーをのもうか。",
    keyVocab: [
      v("喫茶店", "きっさてん", "kedai kopi"),
      v("コーヒー", "コーヒー", "kopi"),
    ],
  },
  {
    patternKey: "ikoukei-ka",
    prompt: "Bagaimana kalau saya bantu pekerjaanmu?",
    answer: "仕事を手伝おうか。",
    kana: "しごとをてつだおうか。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "ikoukei-ka",
    prompt: "Bagaimana kalau kita pergi ke bioskop malam ini?",
    answer: "今夜映画館へ行こうか。",
    kana: "こんやえいがかんへいこうか。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("映画館", "えいがかん", "bioskop"),
    ],
  },
  {
    patternKey: "ikoukei-ka",
    prompt: "Perlukah saya memesan tiket kereta sekarang?",
    answer: "今から新幹線のチケットを予約しようか。",
    kana: "いまからしんかんせんのちけっとをよやくしようか。",
    keyVocab: [
      v("新幹線", "しんかんせん", "kereta Shinkansen"),
      v("予約", "よやく", "reservasi"),
    ],
  },
  {
    patternKey: "ikoukei-ka",
    prompt: "Bagaimana kalau kita berlatih percakapan bahasa Jepang bersama?",
    answer: "一緒に日本語の会話を練習しようか。",
    kana: "いっしょににほんごのかいわをれんしゅうしようか。",
    keyVocab: [
      v("会話", "かいわ", "percakapan"),
      v("練習", "れんしゅう", "latihan"),
    ],
  },
];

export { questions };