// Skenario latihan terjemahan bab 40 (kutipan tidak langsung dan mencoba).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 40,
  level: "N4",
  title: "Kutipan Tidak Langsung dan Mencoba",
  patterns: [
    { key: "doushi-ka", label: "疑問詞 + 普通形 + か", grammarIndex: 0 },
    { key: "ka-douka", label: "普通形 + かどうか", grammarIndex: 1 },
    { key: "te-mimasu", label: "Vて + みます", grammarIndex: 2 },
  ],
};

const questions = [
  // Pola 0 — 疑問詞 + 普通形 + か.
  {
    patternKey: "doushi-ka",
    prompt: "Saya tidak tahu berapa harga tiket ini.",
    answer: "このチケットがいくらか、わかりません。",
    kana: "このちけっとがいくらか、わかりません。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("いくら", "いくら", "berapa harga"),
      v("分かります", "わかります", "tahu/mengerti"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Tolong tunjukkan di mana ruang tunggu.",
    answer: "待合室がどこにあるか、案内してください。",
    kana: "まちあいしつがどこにあるか、あんないしてください。",
    keyVocab: [
      v("待合室", "まちあいしつ", "ruang tunggu"),
      v("案内", "あんない", "memandu/menunjukkan"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Saya penasaran siapa yang menang di pertandingan kemarin.",
    answer: "昨日の試合で誰が勝ったか、気になります。",
    kana: "きのうのしあいでだれがかったか、きになります。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("試合", "しあい", "pertandingan"),
      v("勝ちます", "かちます", "menang"),
      v("気になります", "きになります", "penasaran"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Tolong pastikan kapan toko itu tutup.",
    answer: "あの店が何時に閉まるか、確認してください。",
    kana: "あのみせがなんじにしまるか、かくにんしてください。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("何時", "なんじ", "jam berapa"),
      v("閉まります", "しまります", "tutup"),
      v("確認", "かくにん", "memastikan"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Saya tidak tahu bagaimana cara mendaftar ke lomba itu.",
    answer: "コンテストにどう申し込むか、わかりません。",
    kana: "こんてすとにどうもうしこむか、わかりません。",
    keyVocab: [
      v("コンテスト", "コンテスト", "lomba"),
      v("申し込み", "もうしこみ", "pendaftaran"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Kami membandingkan mana yang lebih cepat, kereta atau bus.",
    answer: "電車とバスではどちらが速いか、比べました。",
    kana: "でんしゃとばすではどちらがはやいか、くらべました。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("速い", "はやい", "cepat"),
      v("比べます", "くらべます", "membandingkan"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Saya bertanya kepada guru bagaimana cara membaca kanji ini.",
    answer: "この漢字をどう読むか、先生に聞きました。",
    kana: "このかんじをどうよむか、せんせいにききました。",
    keyVocab: [
      v("漢字", "かんじ", "kanji"),
      v("読みます", "よみます", "membaca"),
      v("先生", "せんせい", "guru"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Tolong tanyakan di resepsionis jam berapa sarapan.",
    answer: "受付で朝食が何時か、聞いてください。",
    kana: "うけつけでちょうしょくがなんじか、きいてください。",
    keyVocab: [
      v("受付", "うけつけ", "resepsionis"),
      v("朝食", "ちょうしょく", "sarapan"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Saya akan mencari tahu kapan kereta pertama berangkat.",
    answer: "始発電車が何時に出るか、調べます。",
    kana: "しはつでんしゃがなんじにでるか、しらべます。",
    keyVocab: [
      v("始発電車", "しはつでんしゃ", "kereta pertama"),
      v("出ます", "でます", "berangkat"),
      v("調べます", "しらべます", "mencari tahu"),
    ],
  },
  {
    patternKey: "doushi-ka",
    prompt: "Tolong hitung berapa jumlah kursi di ruang ini.",
    answer: "この部屋に椅子がいくつあるか、数えてください。",
    kana: "このへやにいすがいくつあるか、かぞえてください。",
    keyVocab: [
      v("部屋", "へや", "ruang"),
      v("椅子", "いす", "kursi"),
      v("数えます", "かぞえます", "menghitung"),
    ],
  },

  // Pola 1 — かどうか.
  {
    patternKey: "ka-douka",
    prompt: "Tolong cek apakah pintu sudah terkunci.",
    answer: "ドアが閉まっているかどうか、確認してください。",
    kana: "どあがしまっているかどうか、かくにんしてください。",
    keyVocab: [
      v("ドア", "ドア", "pintu"),
      v("閉まります", "しまります", "terkunci"),
      v("確認", "かくにん", "memeriksa"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya belum tahu apakah dia akan setuju dengan rencana ini.",
    answer: "彼がこの計画に賛成するかどうか、まだ分かりません。",
    kana: "かれがこのけいかくにさんせいするかどうか、まだわかりません。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("計画", "けいかく", "rencana"),
      v("賛成", "さんせい", "setuju"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya mencoba bertanya apakah kereta ini menuju bandara.",
    answer: "この電車が空港に行くかどうか、聞いてみます。",
    kana: "このでんしゃがくうこうにいくかどうか、きいてみます。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("空港", "くうこう", "bandara"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Apakah kamu tahu apakah kunci ini cocok dengan pintu itu?",
    answer: "この鍵があのドアに合うかどうか、知っていますか。",
    kana: "このかぎがあのどあにあうかどうか、しっていますか。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("合います", "あいます", "cocok"),
      v("知っています", "しっています", "tahu"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya tidak ingat apakah sudah membayar tagihan listrik atau belum.",
    answer: "電気代を払ったかどうか、覚えていません。",
    kana: "でんきだいをはらったかどうか、おぼえていません。",
    keyVocab: [
      v("電気代", "でんきだい", "tagihan listrik"),
      v("払います", "はらいます", "membayar"),
      v("覚えています", "おぼえています", "ingat"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya khawatir apakah anak saya bisa menyesuaikan diri di sekolah baru.",
    answer: "子どもが新しい学校に慣れるかどうか、心配です。",
    kana: "こどもがあたらしいがっこうになれるかどうか、しんぱいです。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("慣れます", "なれます", "terbiasa/menyesuaikan diri"),
      v("心配", "しんぱい", "khawatir"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya akan mengecek apakah obat ini aman untuk anak-anak.",
    answer: "この薬が子どもに安全かどうか、調べます。",
    kana: "このくすりがこどもにあんぜんかどうか、しらべます。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("安全", "あんぜん", "aman"),
      v("調べます", "しらべます", "mengecek"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya ingin tahu apakah harga tiket sudah termasuk makanan.",
    answer: "チケットの値段に食事が含まれているかどうか、知りたいです。",
    kana: "ちけっとのねだんにしょくじがふくまれているかどうか、しりたいです。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("食事", "しょくじ", "makanan"),
      v("含まれます", "ふくまれます", "termasuk"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Tolong cek apakah file ini bisa dibuka.",
    answer: "このファイルが開けるかどうか、見てください。",
    kana: "このふぁいるがひらけるかどうか、みてください。",
    keyVocab: [
      v("ファイル", "ファイル", "file"),
      v("開けます", "あけます", "bisa membuka"),
    ],
  },
  {
    patternKey: "ka-douka",
    prompt: "Saya memakai sepatu itu untuk melihat apakah ukurannya pas.",
    answer: "その靴を履いて、サイズが合うかどうか、確かめました。",
    kana: "そのくつをはいて、さいずがあうかどうか、たしかめました。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("履きます", "はきます", "memakai sepatu"),
      v("サイズ", "サイズ", "ukuran"),
      v("確かめます", "たしかめます", "memastikan"),
    ],
  },

  // Pola 2 — Vて みます.
  {
    patternKey: "te-mimasu",
    prompt: "Saya akan mencoba memakai kemeja ini.",
    answer: "このシャツを着てみます。",
    kana: "このしゃつをきてみます。",
    keyVocab: [
      v("シャツ", "シャツ", "kemeja"),
      v("着ます", "きます", "memakai"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Saya ingin mencoba meniru cara membuat kue nenek.",
    answer: "祖母の作り方をまねて作ってみたいです。",
    kana: "そぼのつくりかたをまねてつくってみたいです。",
    keyVocab: [
      v("祖母", "そぼ", "nenek sendiri"),
      v("作り方", "つくりかた", "cara membuat"),
      v("まねます", "まねます", "meniru"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Kalau ada waktu, cobalah membaca buku ini.",
    answer: "時間があったら、この本を読んでみてください。",
    kana: "じかんがあったら、このほんをよんでみてください。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Saya sudah mencoba menginap di hotel itu.",
    answer: "あのホテルに泊まってみました。",
    kana: "あのほてるにとまってみました。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("泊まります", "とまります", "menginap"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Saya mencoba menghitung dengan cepat menggunakan sempoa.",
    answer: "そろばんで速く計算してみます。",
    kana: "そろばんではやくけいさんしてみます。",
    keyVocab: [
      v("そろばん", "そろばん", "sempoa"),
      v("速い", "はやい", "cepat"),
      v("計算", "けいさん", "menghitung"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Dia ingin mencoba bekerja di luar negeri sekali.",
    answer: "彼は一度海外で働いてみたいです。",
    kana: "かれはいちどかいがいではたらいてみたいです。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("一度", "いちど", "sekali"),
      v("海外", "かいがい", "luar negeri"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Coba telepon dulu ke toko itu untuk memastikan.",
    answer: "まずあの店に電話して、確かめてみてください。",
    kana: "まずあのみせにでんわして、たしかめてみてください。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("電話", "でんわ", "telepon"),
      v("確かめます", "たしかめます", "memastikan"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Saya mencoba membuat kue dengan resep baru.",
    answer: "新しいレシピでケーキを作ってみました。",
    kana: "あたらしいれしぴでけーきをつくってみました。",
    keyVocab: [
      v("新しい", "あたらしい", "baru"),
      v("レシピ", "レシピ", "resep"),
      v("ケーキ", "ケーキ", "kue"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Cobalah bertanya ke senior tentang pekerjaan itu.",
    answer: "先輩にその仕事について聞いてみてください。",
    kana: "せんぱいにそのしごとについてきいてみてください。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("仕事", "しごと", "pekerjaan"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "te-mimasu",
    prompt: "Saya ingin mencoba bermain gitar.",
    answer: "ギターを弾いてみたいです。",
    kana: "ぎたーをひいてみたいです。",
    keyVocab: [
      v("ギター", "ギター", "gitar"),
      v("弾きます", "ひきます", "memainkan"),
    ],
  },
];

export { questions };