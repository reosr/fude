// Skenario latihan terjemahan bab 50 (bahasa rendah hati / kenjougo dan teineigo).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 50,
  level: "N4",
  title: "Bahasa Rendah Hati dan Bahasa Sopan",
  patterns: [
    { key: "kenjougo", label: "謙譲語 (kenjougo)", grammarIndex: 0 },
    {
      key: "o-shimasu",
      label: "お／ご + Vます + します",
      grammarIndex: 1,
    },
    {
      key: "tokubetsu",
      label: "Kata kerja rendah hati khusus",
      grammarIndex: 2,
    },
    {
      key: "gozaimasu",
      label: "ございます／Nでございます",
      grammarIndex: 3,
    },
    {
      key: "o-itashimasu",
      label: "お／ご + Vます + いたします",
      grammarIndex: 4,
    },
  ],
};

const questions = [
  // Pola 0 — fungsi dan pemilihan bentuk kenjougo.
  {
    patternKey: "kenjougo",
    prompt: "Saya akan menyerahkan peta kepada tamu.",
    answer: "私がお客様に地図をお渡しします。",
    kana: "わたしがおきゃくさまにちずをおわたしします。",
    keyVocab: [
      v("私", "わたし", "saya"),
      v("お客様", "おきゃくさま", "tamu"),
      v("地図", "ちず", "peta"),
    ],
  },
  {
    patternKey: "kenjougo",
    prompt: "Senin minggu depan saya akan datang ke kantor Anda.",
    answer: "来週の月曜日に御社へ参ります。",
    kana: "らいしゅうのげつようびにおんしゃへまいります。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("月曜日", "げつようび", "Senin"),
      v("御社", "おんしゃ", "kantor Anda"),
    ],
  },
  {
    patternKey: "kenjougo",
    prompt: "Barang yang dipesan akan saya antar besok.",
    answer: "注文した商品を明日お届けいたします。",
    kana: "ちゅうもんしたしょうひんをあしたおとどけいたします。",
    keyVocab: [
      v("注文", "ちゅうもん", "pesanan"),
      v("商品", "しょうひん", "barang"),
      v("明日", "あした", "besok"),
    ],
  },
  {
    patternKey: "kenjougo",
    prompt: "Saya akan mengantar barang tamu sampai lobi.",
    answer: "お客様の荷物をロビーまでお運びします。",
    kana: "おきゃくさまのにもつをろびーまでおはこびします。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("荷物", "にもつ", "barang bawaan"),
      v("ロビー", "ロビー", "lobi"),
    ],
  },
  {
    patternKey: "kenjougo",
    prompt: "Saya akan mengonfirmasi kontrak ini kepada penanggung jawab.",
    answer: "この契約について担当の者に確認いたします。",
    kana: "このけいやくについてたんとうのものにかくにんいたします。",
    keyVocab: [
      v("契約", "けいやく", "kontrak"),
      v("担当", "たんとう", "penanggung jawab"),
      v("確認", "かくにん", "konfirmasi"),
    ],
  },
  {
    patternKey: "kenjougo",
    prompt: "Saya yang akan membuat surat penawaran harga.",
    answer: "私が見積書を作成いたします。",
    kana: "わたしがみつもりしょをさくせいいたします。",
    keyVocab: [
      v("私", "わたし", "saya"),
      v("見積書", "みつもりしょ", "surat penawaran harga"),
      v("作成", "さくせい", "pembuatan"),
    ],
  },

  // Pola 1 — お + Vます-stem + します／ご + N + します.
  {
    patternKey: "o-shimasu",
    prompt: "Mari saya antar Anda ke ruang rapat.",
    answer: "私が会議室へご案内します。",
    kana: "わたしがかいぎしつへごあんないします。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("案内", "あんない", "pemanduan"),
    ],
  },
  {
    patternKey: "o-shimasu",
    prompt: "Besok kami akan mengantar barang pesanan.",
    answer: "明日、商品をお届けします。",
    kana: "あした、しょうひんをおとどけします。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("商品", "しょうひん", "barang"),
    ],
  },
  {
    patternKey: "o-shimasu",
    prompt: "Saya akan menyampaikan hal itu kepada kepala bagian.",
    answer: "そのことを部長にお伝えします。",
    kana: "そのことをぶちょうにおつたえします。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("伝えます", "つたえます", "menyampaikan"),
    ],
  },
  {
    patternKey: "o-shimasu",
    prompt: "Saya akan membawakan mantel tamu.",
    answer: "お客様のコートをお持ちします。",
    kana: "おきゃくさまのこーとをおもちします。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("コート", "コート", "mantel"),
    ],
  },
  {
    patternKey: "o-shimasu",
    prompt: "Saya akan segera memeriksa masalah ini.",
    answer: "この件をすぐお調べします。",
    kana: "このけんをすぐおしらべします。",
    keyVocab: [
      v("件", "けん", "masalah"),
      v("調べます", "しらべます", "memeriksa"),
    ],
  },
  {
    patternKey: "o-shimasu",
    prompt: "Hasilnya akan saya beritahukan besok.",
    answer: "結果は明日お知らせします。",
    kana: "けっかはあしたおしらせします。",
    keyVocab: [
      v("結果", "けっか", "hasil"),
      v("明日", "あした", "besok"),
      v("知らせます", "しらせます", "memberitahukan"),
    ],
  },

  // Pola 2 — kata kerja rendah hati khusus.
  {
    patternKey: "tokubetsu",
    prompt: "Bulan depan saya akan pergi ke perusahaan mitra bisnis.",
    answer: "来月、取引先の会社へ参ります。",
    kana: "らいげつ、とりひきさきのかいしゃへまいります。",
    keyVocab: [
      v("来月", "らいげつ", "bulan depan"),
      v("取引先", "とりひきさき", "mitra bisnis"),
      v("会社", "かいしゃ", "perusahaan"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Kemarin saya melihat ruang kerja guru.",
    answer: "昨日、先生の研究室を拝見しました。",
    kana: "きのう、せんせいのけんきゅうしつをはいけんしました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("先生", "せんせい", "guru"),
      v("研究室", "けんきゅうしつ", "ruang kerja"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Minggu lalu saya berkunjung ke rumah tamu.",
    answer: "先週、お客様のお宅へお伺いしました。",
    kana: "せんしゅう、おきゃくさまのおたくへおうかがいしました。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("お客様", "おきゃくさま", "tamu"),
      v("お宅", "おたく", "rumah"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Saya Sato dari bagian penjualan.",
    answer: "営業部の佐藤と申します。",
    kana: "えいぎょうぶのさとうともうします。",
    keyVocab: [
      v("営業部", "えいぎょうぶ", "bagian penjualan"),
      v("佐藤", "さとう", "Sato"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Saya sudah sangat memahami peraturan perusahaan.",
    answer: "会社の規則はよく存じています。",
    kana: "かいしゃのきそくはよくぞんじています。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("規則", "きそく", "peraturan"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Saya akan menangani rencana ini.",
    answer: "この企画を私が担当いたします。",
    kana: "このきかくをわたしがたんとういたします。",
    keyVocab: [
      v("企画", "きかく", "rencana"),
      v("私", "わたし", "saya"),
      v("担当", "たんとう", "penanganan"),
    ],
  },

  // Pola 3 — ございます／Nでございます.
  {
    patternKey: "gozaimasu",
    prompt: "Ruang rapat ada di lantai tiga.",
    answer: "会議室は三階にございます。",
    kana: "かいぎしつはさんがいにございます。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("三階", "さんがい", "lantai tiga"),
    ],
  },
  {
    patternKey: "gozaimasu",
    prompt: "Brosur pariwisata tersedia di dekat pintu masuk.",
    answer: "入口の近くに観光パンフレットがございます。",
    kana: "いりぐちのちかくにかんこうぱんふれっとがございます。",
    keyVocab: [
      v("入口", "いりぐち", "pintu masuk"),
      v("近く", "ちかく", "dekat"),
      v("観光", "かんこう", "pariwisata"),
      v("パンフレット", "パンフレット", "brosur"),
    ],
  },
  {
    patternKey: "gozaimasu",
    prompt: "Saya Yamada, staf bagian penjualan.",
    answer: "営業部の山田でございます。",
    kana: "えいぎょうぶのやまだでございます。",
    keyVocab: [
      v("営業部", "えいぎょうぶ", "bagian penjualan"),
      v("山田", "やまだ", "Yamada"),
    ],
  },
  {
    patternKey: "gozaimasu",
    prompt: "Penjelasan hari ini diadakan di aula lantai dua.",
    answer: "本日の説明会は二階のホールでございます。",
    kana: "ほんじつのせつめいかいはにかいのほーるでございます。",
    keyVocab: [
      v("本日", "ほんじつ", "hari ini"),
      v("説明会", "せつめいかい", "penjelasan"),
      v("二階", "にかい", "lantai dua"),
      v("ホール", "ホール", "aula"),
    ],
  },
  {
    patternKey: "gozaimasu",
    prompt: "Apakah bisa membayar dengan kartu kredit?",
    answer: "クレジットカードでのお支払いは可能でしょうか。",
    kana: "くれじっとかーどでのおしはらいはかのうでしょうか。",
    keyVocab: [
      v("支払い", "しはらい", "pembayaran"),
      v("クレジットカード", "クレジットカード", "kartu kredit"),
      v("可能", "かのう", "bisa"),
    ],
  },
  {
    patternKey: "gozaimasu",
    prompt: "Maaf, saya tidak bisa menjawab pertanyaan itu.",
    answer: "申し訳ございませんが、その質問にはお答えできません。",
    kana: "もうしわけございませんが、そのしつもんにはおこたえできません。",
    keyVocab: [
      v("申し訳", "もうしわけ", "permohonan maaf"),
      v("質問", "しつもん", "pertanyaan"),
      v("答えます", "こたえます", "menjawab"),
    ],
  },

  // Pola 4 — お／ご + Vます-stem + いたします.
  {
    patternKey: "o-itashimasu",
    prompt: "Konfirmasi kehadiran akan kami kirimkan melalui email nanti.",
    answer: "後ほど、出席の確認をメールでお送りいたします。",
    kana: "あとほど、しゅっせきのかくにんをめーるでおおくりいたします。",
    keyVocab: [
      v("出席", "しゅっせき", "kehadiran"),
      v("確認", "かくにん", "konfirmasi"),
      v("メール", "メール", "email"),
    ],
  },
  {
    patternKey: "o-itashimasu",
    prompt: "Saya akan memandu alur prosedur pendaftaran dengan jelas.",
    answer: "申込手続きの流れを丁寧にご案内いたします。",
    kana: "もうしこみてつづきのながれをていねいにごあんないいたします。",
    keyVocab: [
      v("申込", "もうしこみ", "pendaftaran"),
      v("手続き", "てつづき", "prosedur"),
      v("流れ", "ながれ", "alur"),
      v("丁寧", "ていねい", "dengan jelas dan sopan"),
    ],
  },
  {
    patternKey: "o-itashimasu",
    prompt: "Saya akan mengirimkan katalog produk ke rumah Anda.",
    answer: "商品のカタログをご自宅にお送りいたします。",
    kana: "しょうひんのかたろぐをごたくにおおくりいたします。",
    keyVocab: [
      v("商品", "しょうひん", "produk"),
      v("カタログ", "カタログ", "katalog"),
      v("ご自宅", "ごたく", "rumah Anda"),
    ],
  },
  {
    patternKey: "o-itashimasu",
    prompt: "Saya akan segera menyiapkan ruang tunggu.",
    answer: "すぐに待合室をご用意いたします。",
    kana: "すぐにまちあいしつをごよういいたします。",
    keyVocab: [
      v("待合室", "まちあいしつ", "ruang tunggu"),
      v("用意", "ようい", "persiapan"),
    ],
  },
  {
    patternKey: "o-itashimasu",
    prompt: "Saya akan menyimpan kunci kamar Anda untuk sementara.",
    answer: "お部屋の鍵をしばらくお預かりいたします。",
    kana: "おへやのかぎをしばらくおあずかりいたします。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("鍵", "かぎ", "kunci"),
      v("預かります", "あずかります", "menyimpan"),
    ],
  },
  {
    patternKey: "o-itashimasu",
    prompt: "Saya akan menghubungi bagian pemasaran nanti.",
    answer: "後ほど、販売課へお電話いたします。",
    kana: "あとほど、はんばいかへおでんわいたします。",
    keyVocab: [
      v("販売課", "はんばいか", "bagian pemasaran"),
      v("電話", "でんわ", "telepon"),
    ],
  },
];

export { questions };