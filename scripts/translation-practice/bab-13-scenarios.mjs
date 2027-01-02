// Skenario latihan terjemahan bab 13 (keinginan dan tujuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 13,
  level: "N5",
  title: "Keinginan dan Tujuan",
  patterns: [
    { key: "n-ga-hoshii", label: "N が ほしいです", grammarIndex: 0 },
    { key: "tai-desu", label: "Vます-stem + たいです", grammarIndex: 1 },
    { key: "tujuan-ni-ikimasu", label: "Tempat へ Vます-stem／N に 行きます", grammarIndex: 2 },
    { key: "nanka-dareka", label: "何か／どこか／だれか", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — N が ほしいです.
  {
    patternKey: "n-ga-hoshii",
    prompt: "Saya ingin kamera baru.",
    answer: "私は新しいカメラがほしいです。",
    kana: "わたしはあたらしいかめらがほしいです。",
    keyVocab: [
      v("新しい", "あたらしい", "baru"),
      v("カメラ", "カメラ", "kamera"),
      v("ほしい", "ほしい", "ingin memiliki"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Sekarang saya ingin sepatu baru.",
    answer: "私は今、新しい靴がほしいです。",
    kana: "わたしはいま、あたらしいくつがほしいです。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("靴", "くつ", "sepatu"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Waktu kecil saya ingin punya anjing.",
    answer: "子どものとき、犬がほしかったです。",
    kana: "こどものとき、いぬがほしかったです。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("犬", "いぬ", "anjing"),
      v("ほしかった", "ほしかった", "ingin memiliki (lampau)"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Tahun lalu saya tidak ingin game.",
    answer: "去年はゲームがほしくなかったです。",
    kana: "きょねんはげーむがほしくなかったです。",
    keyVocab: [
      v("去年", "きょねん", "tahun lalu"),
      v("ゲーム", "ゲーム", "game/permainan"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Sekarang saya ingin waktu istirahat sebentar.",
    answer: "今、少し休みがほしいです。",
    kana: "いま、すこしやすみがほしいです。",
    keyVocab: [
      v("少し", "すこし", "sedikit/sebentar"),
      v("休み", "やすみ", "istirahat/libur"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Untuk perjalanan saya ingin uang.",
    answer: "旅行のためにお金がほしいです。",
    kana: "りょこうのためにおかねがほしいです。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("お金", "おかね", "uang"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Di hari panas saya ingin es krim.",
    answer: "暑い日はアイスクリームがほしいです。",
    kana: "あついひはあいすくりーむがほしいです。",
    keyVocab: [
      v("暑い", "あつい", "panas"),
      v("アイスクリーム", "アイスクリーム", "es krim"),
    ],
  },
  {
    patternKey: "n-ga-hoshii",
    prompt: "Saya ingin kamar sendiri.",
    answer: "私は自分の部屋がほしいです。",
    kana: "わたしはじぶんのへやがほしいです。",
    keyVocab: [
      v("自分", "じぶん", "sendiri"),
      v("部屋", "へや", "kamar"),
    ],
  },

  // Pola 1 — Vます-stem + たいです.
  {
    patternKey: "tai-desu",
    prompt: "Saya mau makan sushi.",
    answer: "私は寿司を食べたいです。",
    kana: "わたしはすしをたべたいです。",
    keyVocab: [
      v("寿司", "すし", "sushi"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Hari ini saya ingin beristirahat santai di rumah.",
    answer: "今日は家でゆっくり休みたいです。",
    kana: "きょうはいえでゆっくりやすみたいです。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("ゆっくり", "ゆっくり", "santai/perlahan"),
      v("休みます", "やすみます", "beristirahat"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Tahun depan saya ingin pergi bermain ski ke Hokkaido.",
    answer: "来年、北海道へスキーに行きたいです。",
    kana: "らいねん、ほっかいどうへすきーにいきたいです。",
    keyVocab: [
      v("来年", "らいねん", "tahun depan"),
      v("北海道", "ほっかいどう", "Hokkaido"),
      v("スキー", "スキー", "ski"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Kemarin saya tidak ingin belajar banyak.",
    answer: "昨日はあまり勉強したくありませんでした。",
    kana: "きのうはあまりべんきょうしたくありませんでした。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("あまり", "あまり", "tidak terlalu"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Waktu kecil saya ingin menjadi guru.",
    answer: "子どものころ、先生になりたかったです。",
    kana: "こどものころ、せんせいになりたかったです。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("先生", "せんせい", "guru"),
      v("なりたかった", "なりたかった", "ingin menjadi (lampau)"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Sekarang saya tidak ingin makan apa pun.",
    answer: "今は何も食べたくないです。",
    kana: "いまはなにもたべたくないです。",
    keyVocab: [
      v("何も", "なにも", "apa-apa pun"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Libur musim panas saya ingin berwisata dengan keluarga.",
    answer: "夏休みに家族と旅行したいです。",
    kana: "なつやすみにかぞくとりょこうしたいです。",
    keyVocab: [
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("家族", "かぞく", "keluarga"),
      v("旅行", "りょこう", "berwisata"),
    ],
  },
  {
    patternKey: "tai-desu",
    prompt: "Saya ingin membeli sepeda baru.",
    answer: "新しい自転車を買いたいです。",
    kana: "あたらしいじてんしゃをかいたいです。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("買います", "かいます", "membeli"),
    ],
  },

  // Pola 2 — Tempat へ Vます-stem／N に 行きます.
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Akhir pekan saya pergi ke museum seni untuk melihat lukisan.",
    answer: "週末、美術館へ絵を見に行きます。",
    kana: "しゅうまつ、びじゅつかんへえをみにいきます。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("美術館", "びじゅつかん", "museum seni"),
      v("絵", "え", "lukisan/gambar"),
      v("見ます", "みます", "melihat"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Besok saya pergi berenang ke laut bersama teman.",
    answer: "明日、友達と海へ泳ぎに行きます。",
    kana: "あした、ともだちとうみへおよぎにいきます。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("海", "うみ", "laut"),
      v("泳ぎます", "およぎます", "berenang"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Siang nanti saya pergi ke bank untuk menarik uang.",
    answer: "午後、銀行へお金を下ろしに行きます。",
    kana: "ごご、ぎんこうへおかねをおろしにいきます。",
    keyVocab: [
      v("午後", "ごご", "siang/sore"),
      v("銀行", "ぎんこう", "bank"),
      v("下ろします", "おろします", "menarik/mengambil (uang)"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Hari Minggu saya pergi ke stasiun untuk menjemput ayah.",
    answer: "日曜日に父を迎えに駅へ行きます。",
    kana: "にちようびにちちをむかえにえきへいきます。",
    keyVocab: [
      v("日曜日", "にちようび", "hari Minggu"),
      v("父", "ちち", "ayah"),
      v("迎えます", "むかえます", "menjemput"),
      v("駅", "えき", "stasiun"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Kakak laki-laki saya pergi ke Tokyo untuk perjalanan dinas bulan depan.",
    answer: "兄は来月、東京へ出張に行きます。",
    kana: "あにはらいげつ、とうきょうへしゅっちょうにいきます。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("来月", "らいげつ", "bulan depan"),
      v("東京", "とうきょう", "Tokyo"),
      v("出張", "しゅっちょう", "perjalanan dinas"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Malam ini teman datang ke rumah untuk makan malam.",
    answer: "今夜、友達が晩ご飯を食べに来ます。",
    kana: "こんや、ともだちがばんごはんをたべにきます。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("晩ご飯", "ばんごはん", "makan malam"),
      v("来ます", "きます", "datang"),
    ],
  },
  {
    patternKey: "tujuan-ni-ikimasu",
    prompt: "Akhir pekan saya pergi memancing dengan ayah.",
    answer: "週末、父と釣りに行きます。",
    kana: "しゅうまつ、ちちとつりにいきます。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("父", "ちち", "ayah"),
      v("釣り", "つり", "memancing"),
    ],
  },

  // Pola 3 — 何か／どこか／だれか.
  {
    patternKey: "nanka-dareka",
    prompt: "Saya ingin membeli sesuatu sebagai oleh-oleh.",
    answer: "何かお土産を買いたいです。",
    kana: "なにおみやげをかいたいです。",
    keyVocab: [
      v("何か", "なにか", "sesuatu"),
      v("お土産", "おみやげ", "oleh-oleh"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Saya ingin minum kopi di suatu toko yang tenang.",
    answer: "どこか静かな店でコーヒーを飲みたいです。",
    kana: "どこかしずかなみせでこーひーをのみたいです。",
    keyVocab: [
      v("どこか", "どこか", "suatu tempat"),
      v("静か", "しずか", "tenang"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Kemarin seseorang menggunakan payung saya.",
    answer: "昨日、誰かが私の傘を使いました。",
    kana: "きのう、だれかがわたしのかさをつかいました。",
    keyVocab: [
      v("誰か", "だれか", "seseorang"),
      v("傘", "かさ", "payung"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Tolong panggilkan seseorang yang paham bahasa Jepang.",
    answer: "だれか日本語が分かる人を呼んでください。",
    kana: "だれかにほんごがわかるひとをよんでください。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("分かります", "わかります", "mengerti"),
      v("呼びます", "よびます", "memanggil"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Mau berwisata ke suatu tempat saat libur musim panas?",
    answer: "夏休みにどこかへ旅行しませんか。",
    kana: "なつやすみにどこかへりょこうしませんか。",
    keyVocab: [
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("旅行", "りょこう", "berwisata"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Apakah ada sesuatu berita yang bagus?",
    answer: "何かいいニュースがありますか。",
    kana: "なにかいいにゅーすがありますか。",
    keyVocab: [
      v("いい", "いい", "bagus"),
      v("ニュース", "ニュース", "berita"),
    ],
  },
  {
    patternKey: "nanka-dareka",
    prompt: "Dia sedang membicarakan sesuatu yang penting.",
    answer: "彼は何か大切なことを話していました。",
    kana: "かれはなにかたいせつなことをはなしていました。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("大切", "たいせつ", "penting"),
      v("話します", "はなします", "membicarakan"),
    ],
  },
];

export { questions };