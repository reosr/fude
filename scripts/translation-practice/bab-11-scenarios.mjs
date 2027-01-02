// Skenario latihan terjemahan bab 11 (jumlah, penghitung, dan frekuensi).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 11,
  level: "N5",
  title: "Jumlah, Penghitung, dan Frekuensi",
  patterns: [
    { key: "kosuushi", label: "助数詞（〜つ・〜人・〜枚・〜台）", grammarIndex: 0 },
    { key: "suuryoushi-ichi", label: "N + 助詞 + 数量詞 + V", grammarIndex: 1 },
    { key: "kai", label: "〈期間〉に〈angka + 回〉V", grammarIndex: 2 },
    { key: "kikan-durasi", label: "〈期間〉 + Vます（durasi kegiatan）", grammarIndex: 3 },
    { key: "kakarimasu", label: "〈A〉から〈B〉まで〈waktu tempuh〉かかります", grammarIndex: 4 },
    { key: "gurai", label: "〈数量詞・durasi〉 + ぐらい", grammarIndex: 5 },
    { key: "dake", label: "N／数量詞 + だけ", grammarIndex: 6 },
  ],
};

const questions = [
  // Pola 0 — 助数詞.
  {
    patternKey: "kosuushi",
    prompt: "Di dalam tas ada empat buah jeruk mandarin.",
    answer: "かばんの中にみかんが四つあります。",
    kana: "かばんのなかにみかんがよっつあります。",
    keyVocab: [
      v("かばん", "かばん", "tas"),
      v("みかん", "みかん", "jeruk mandarin"),
      v("四つ", "よっつ", "empat buah"),
    ],
  },
  {
    patternKey: "kosuushi",
    prompt: "Saya membeli tiga lembar kartu pos.",
    answer: "葉書を三枚買いました。",
    kana: "はがきをさんまいかいました。",
    keyVocab: [
      v("葉書", "はがき", "kartu pos"),
      v("三枚", "さんまい", "tiga lembar"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "kosuushi",
    prompt: "Di halaman ada dua unit sepeda.",
    answer: "庭に自転車が二台あります。",
    kana: "にわにじてんしゃがにだいあります。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("自転車", "じてんしゃ", "sepeda"),
      v("二台", "にだい", "dua unit"),
    ],
  },
  {
    patternKey: "kosuushi",
    prompt: "Saya membeli empat botol air.",
    answer: "水を四本買いました。",
    kana: "みずをよんほんかいました。",
    keyVocab: [
      v("水", "みず", "air"),
      v("四本", "よんほん", "empat botol"),
    ],
  },
  {
    patternKey: "kosuushi",
    prompt: "Di depan sekolah ada lima orang siswa.",
    answer: "学校の前に学生が五人います。",
    kana: "がっこうのまえにがくせいがごにんいます。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("前", "まえ", "depan"),
      v("学生", "がくせい", "siswa"),
      v("五人", "ごにん", "lima orang"),
    ],
  },

  // Pola 1 — posisi quantity.
  {
    patternKey: "suuryoushi-ichi",
    prompt: "Di atas meja ada dua buah cangkir.",
    answer: "テーブルの上にコップが二つあります。",
    kana: "てーぶるのうえにこっぷがふたつあります。",
    keyVocab: [
      v("テーブル", "テーブル", "meja"),
      v("コップ", "コップ", "cangkir/gelas"),
      v("二つ", "ふたつ", "dua buah"),
    ],
  },
  {
    patternKey: "suuryoushi-ichi",
    prompt: "Saya membeli dua lembar amplop di toko.",
    answer: "店で封筒を二枚買いました。",
    kana: "みせでふうとうをにまいかいました。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("封筒", "ふうとう", "amplop"),
      v("二枚", "にまい", "dua lembar"),
    ],
  },
  {
    patternKey: "suuryoushi-ichi",
    prompt: "Tolong beri saya satu kartu pos seharga 50 yen.",
    answer: "50円の葉書を一枚ください。",
    kana: "ごじゅうえんのはがきをいちまいください。",
    keyVocab: [
      v("50円", "ごじゅうえん", "50 yen"),
      v("葉書", "はがき", "kartu pos"),
      v("一枚", "いちまい", "satu lembar"),
    ],
  },
  {
    patternKey: "suuryoushi-ichi",
    prompt: "Di dapur ada tiga botol jus.",
    answer: "台所にジュースが三本あります。",
    kana: "だいどころにじゅーすがさんぼんあります。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("ジュース", "ジュース", "jus"),
      v("三本", "さんぼん", "tiga botol"),
    ],
  },
  {
    patternKey: "suuryoushi-ichi",
    prompt: "Ada berapa unit mobil di depan toko?",
    answer: "店の前に車が何台ありますか。",
    kana: "みせのまえにくるまがなんだいありますか。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("車", "くるま", "mobil"),
      v("何台", "なんだい", "berapa unit"),
    ],
  },

  // Pola 2 — frekuensi.
  {
    patternKey: "kai",
    prompt: "Saya bermain bulu tangkis dua kali seminggu.",
    answer: "一週間に二回バドミントンをします。",
    kana: "いっしゅうかんににかいばどみんとんをします。",
    keyVocab: [
      v("一週間", "いっしゅうかん", "satu minggu"),
      v("二回", "にかい", "dua kali"),
      v("バドミントン", "バドミントン", "bulu tangkis"),
    ],
  },
  {
    patternKey: "kai",
    prompt: "Saya pergi ke gym tiga kali sebulan.",
    answer: "一か月に三回ジムへ行きます。",
    kana: "いっかげつにさんかいじむへいきます。",
    keyVocab: [
      v("一か月", "いっかげつ", "satu bulan"),
      v("三回", "さんかい", "tiga kali"),
      v("ジム", "ジム", "gym"),
    ],
  },
  {
    patternKey: "kai",
    prompt: "Saya memberi makan kucing dua kali sehari.",
    answer: "一日に二回猫に餌をやります。",
    kana: "いちにちににかいねこにえさをやります。",
    keyVocab: [
      v("一日", "いちにち", "satu hari"),
      v("猫", "ねこ", "kucing"),
      v("餌", "えさ", "makanan hewan"),
      v("やります", "やります", "memberi"),
    ],
  },
  {
    patternKey: "kai",
    prompt: "Berapa kali sebulan kamu berenang?",
    answer: "一か月に何回泳ぎますか。",
    kana: "いっかげつになんかいおよぎますか。",
    keyVocab: [
      v("一か月", "いっかげつ", "satu bulan"),
      v("何回", "なんかい", "berapa kali"),
      v("泳ぎます", "およぎます", "berenang"),
    ],
  },
  {
    patternKey: "kai",
    prompt: "Ayah pergi ke kantor cabang dua kali seminggu.",
    answer: "父は一週間に二回支店へ行きます。",
    kana: "ちちはいっしゅうかんににかいしてんへいきます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("支店", "してん", "kantor cabang"),
      v("一週間", "いっしゅうかん", "satu minggu"),
    ],
  },

  // Pola 3 — durasi kegiatan.
  {
    patternKey: "kikan-durasi",
    prompt: "Kemarin saya menunggu teman selama satu jam.",
    answer: "昨日、一時間友達を待ちました。",
    kana: "きのう、いちじかんともだちをまちました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("一時間", "いちじかん", "satu jam"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },
  {
    patternKey: "kikan-durasi",
    prompt: "Setiap malam saya berolahraga selama empat puluh menit.",
    answer: "毎晩、四十分運動します。",
    kana: "まいばん、よんじゅっぷんうんどうします。",
    keyVocab: [
      v("毎晩", "まいばん", "setiap malam"),
      v("四十分", "よんじゅっぷん", "empat puluh menit"),
      v("運動", "うんどう", "olahraga"),
    ],
  },
  {
    patternKey: "kikan-durasi",
    prompt: "Berapa lama kamu tidur setiap hari?",
    answer: "毎日どのくらい寝ますか。",
    kana: "まいにちどのくらいねますか。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("どのくらい", "どのくらい", "berapa lama"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "kikan-durasi",
    prompt: "Saat libur musim semi saya pergi ke Kyoto selama satu minggu.",
    answer: "春休みに一週間京都へ行きました。",
    kana: "はるやすみにいっしゅうかんきょうとへいきました。",
    keyVocab: [
      v("春休み", "はるやすみ", "libur musim semi"),
      v("一週間", "いっしゅうかん", "satu minggu"),
      v("京都", "きょうと", "Kyoto"),
    ],
  },
  {
    patternKey: "kikan-durasi",
    prompt: "Kemarin saya berlatih piano selama dua jam.",
    answer: "昨日、二時間ピアノを練習しました。",
    kana: "きのう、にじかんぴあのをれんしゅうしました。",
    keyVocab: [
      v("二時間", "にじかん", "dua jam"),
      v("ピアノ", "ピアノ", "piano"),
      v("練習", "れんしゅう", "latihan"),
    ],
  },

  // Pola 4 — かかります.
  {
    patternKey: "kakarimasu",
    prompt: "Dari rumah saya ke kantor memerlukan waktu empat puluh menit dengan kereta.",
    answer: "家から会社まで電車で四十分かかります。",
    kana: "いえからかいしゃまででんしゃでよんじゅっぷんかかります。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("電車", "でんしゃ", "kereta"),
      v("四十分", "よんじゅっぷん", "empat puluh menit"),
      v("かかります", "かかります", "memerlukan waktu"),
    ],
  },
  {
    patternKey: "kakarimasu",
    prompt: "Dari hotel ke stasiun memerlukan waktu sepuluh menit dengan berjalan kaki.",
    answer: "ホテルから駅まで歩いて十分かかります。",
    kana: "ほてるからえきまであるいてじゅっぷんかかります。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("駅", "えき", "stasiun"),
      v("歩いて", "あるいて", "dengan berjalan kaki"),
      v("十分", "じゅっぷん", "sepuluh menit"),
    ],
  },
  {
    patternKey: "kakarimasu",
    prompt: "Berapa lama dari sini ke museum dengan bus?",
    answer: "ここから美術館までバスでどのくらいかかりますか。",
    kana: "ここからびじゅつかんまでばすでどのくらいかかりますか。",
    keyVocab: [
      v("ここ", "ここ", "sini"),
      v("美術館", "びじゅつかん", "museum"),
      v("バス", "バス", "bus"),
    ],
  },
  {
    patternKey: "kakarimasu",
    prompt: "Dari stasiun Osaka ke Kyoto memerlukan waktu tiga puluh menit dengan kereta cepat.",
    answer: "大阪駅から京都まで新幹線で三十分かかります。",
    kana: "おおさかえきからきょうとまでしんかんせんでさんじゅっぷんかかります。",
    keyVocab: [
      v("大阪駅", "おおさかえき", "stasiun Osaka"),
      v("新幹線", "しんかんせん", "kereta cepat"),
      v("三十分", "さんじゅっぷん", "tiga puluh menit"),
    ],
  },
  {
    patternKey: "kakarimasu",
    prompt: "Dari Tokyo ke Hokkaido memerlukan waktu satu setengah jam dengan pesawat.",
    answer: "東京から北海道まで飛行機で一時間半かかります。",
    kana: "とうきょうからほっかいどうまでひこうきでいちじかんはんかかります。",
    keyVocab: [
      v("東京", "とうきょう", "Tokyo"),
      v("北海道", "ほっかいどう", "Hokkaido"),
      v("飛行機", "ひこうき", "pesawat"),
      v("一時間半", "いちじかんはん", "satu setengah jam"),
    ],
  },

  // Pola 5 — ぐらい.
  {
    patternKey: "gurai",
    prompt: "Setiap pagi saya lari selama sekitar empat puluh menit.",
    answer: "毎朝、四十分ぐらい走ります。",
    kana: "まいあさ、よんじゅっぷんぐらいはしります。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("四十分", "よんじゅっぷん", "empat puluh menit"),
      v("走ります", "はしります", "berlari"),
    ],
  },
  {
    patternKey: "gurai",
    prompt: "Dari kantor ke restoran memerlukan waktu sekitar lima menit.",
    answer: "会社からレストランまで五分ぐらいかかります。",
    kana: "かいしゃかられすとらんまでごふんぐらいかかります。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("レストラン", "レストラン", "restoran"),
      v("五分", "ごふん", "lima menit"),
    ],
  },
  {
    patternKey: "gurai",
    prompt: "Hari ini sekitar sepuluh orang tamu akan datang.",
    answer: "今日はお客さんが十人ぐらい来ます。",
    kana: "きょうはおきゃくさんがじゅうにんぐらいきます。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("お客さん", "おきゃくさん", "tamu"),
      v("十人", "じゅうにん", "sepuluh orang"),
    ],
  },
  {
    patternKey: "gurai",
    prompt: "Saya berolahraga sekitar tiga kali seminggu.",
    answer: "一週間に三回ぐらい運動します。",
    kana: "いっしゅうかんにさんかいぐらいうんどうします。",
    keyVocab: [
      v("一週間", "いっしゅうかん", "satu minggu"),
      v("三回", "さんかい", "tiga kali"),
      v("運動", "うんどう", "olahraga"),
    ],
  },
  {
    patternKey: "gurai",
    prompt: "Setiap malam saya tidur sekitar tujuh jam.",
    answer: "毎晩、七時間ぐらい寝ます。",
    kana: "まいばん、ななじかんぐらいねます。",
    keyVocab: [
      v("毎晩", "まいばん", "setiap malam"),
      v("七時間", "ななじかん", "tujuh jam"),
      v("寝ます", "ねます", "tidur"),
    ],
  },

  // Pola 6 — だけ.
  {
    patternKey: "dake",
    prompt: "Saya hanya makan dua potong kue.",
    answer: "ケーキを二つだけ食べました。",
    kana: "けーきをふたつだけたべました。",
    keyVocab: [
      v("ケーキ", "ケーキ", "kue"),
      v("二つ", "ふたつ", "dua buah"),
      v("だけ", "だけ", "hanya"),
    ],
  },
  {
    patternKey: "dake",
    prompt: "Setiap hari saya hanya tidur selama lima jam.",
    answer: "毎日、五時間だけ寝ます。",
    kana: "まいにち、ごじかんだけねます。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("五時間", "ごじかん", "lima jam"),
      v("だけ", "だけ", "hanya"),
    ],
  },
  {
    patternKey: "dake",
    prompt: "Saya hanya minum jus di pagi hari.",
    answer: "朝はジュースだけ飲みます。",
    kana: "あさはじゅーすだけのみます。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("ジュース", "ジュース", "jus"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "dake",
    prompt: "Saya hanya pergi ke sekolah pada hari Sabtu.",
    answer: "土曜日だけ学校へ行きます。",
    kana: "どようびだけがっこうへいきます。",
    keyVocab: [
      v("土曜日", "どようび", "hari Sabtu"),
      v("学校", "がっこう", "sekolah"),
      v("だけ", "だけ", "hanya"),
    ],
  },
  {
    patternKey: "dake",
    prompt: "Kemarin saya hanya membaca tiga halaman buku.",
    answer: "昨日、本を三ページだけ読みました。",
    kana: "きのう、ほんをさんぺーじだけよみました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("三ページ", "さんぺーじ", "tiga halaman"),
      v("読みます", "よみます", "membaca"),
    ],
  },
];

export { questions };