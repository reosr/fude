// Skenario latihan terjemahan bab 38 (nominalisasi の).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 38,
  level: "N4",
  title: "Nominalisasi dengan の",
  patterns: [
    { key: "no-wa-adj", label: "Vる + のは + Aです", grammarIndex: 0 },
    { key: "no-ga-suki", label: "Vる + のが 好き／上手／下手です", grammarIndex: 1 },
    { key: "no-wo-wasuremasu", label: "Vる + のを 忘れました", grammarIndex: 2 },
    { key: "no-wo-shitte", label: "普通形 + のを 知っていますか", grammarIndex: 3 },
    { key: "no-wa-kb2", label: "普通形 + のは KB2です", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — のは + Aです.
  {
    patternKey: "no-wa-adj",
    prompt: "Berjalan di taman pada pagi hari itu menyenangkan.",
    answer: "朝、公園を散歩するのは気持ちがいいです。",
    kana: "あさ、こうえんをさんぽするのはきもちがいいです。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("公園", "こうえん", "taman"),
      v("散歩", "さんぽ", "jalan-jalan"),
      v("気持ちがいい", "きもちがいい", "menyenangkan"),
    ],
  },
  {
    patternKey: "no-wa-adj",
    prompt: "Menghafal kanji setiap hari itu melelahkan.",
    answer: "毎日漢字を覚えるのは大変です。",
    kana: "まいにちかんじをおぼえるのはたいへんです。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("漢字", "かんじ", "kanji"),
      v("覚えます", "おぼえます", "menghafal"),
      v("大変", "たいへん", "melelahkan/berat"),
    ],
  },
  {
    patternKey: "no-wa-adj",
    prompt: "Membaca buku di kereta itu menyenangkan.",
    answer: "電車の中で本を読むのは楽しいです。",
    kana: "でんしゃのなかでほんをよむのはたのしいです。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("中", "なか", "dalam"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "no-wa-adj",
    prompt: "Terlalu banyak makan malam itu tidak baik untuk kesehatan.",
    answer: "夜遅く食べすぎるのは体に悪いです。",
    kana: "よるおそくたべすぎるのはからだにわるいです。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("遅い", "おそい", "larut"),
      v("体", "からだ", "badan"),
      v("悪い", "わるい", "tidak baik"),
    ],
  },
  {
    patternKey: "no-wa-adj",
    prompt: "Berbelanja online itu praktis.",
    answer: "ネットで買い物するのは便利です。",
    kana: "ねっとでかいものするのはべんりです。",
    keyVocab: [
      v("ネット", "ネット", "internet"),
      v("買い物", "かいもの", "berbelanja"),
      v("便利", "べんり", "praktis"),
    ],
  },
  {
    patternKey: "no-wa-adj",
    prompt: "Menjawab pertanyaan wawancara itu sulit.",
    answer: "面接の質問に答えるのは難しいです。",
    kana: "めんせつのしつもんにこたえるのはむずかしいです。",
    keyVocab: [
      v("面接", "めんせつ", "wawancara"),
      v("質問", "しつもん", "pertanyaan"),
      v("答えます", "こたえます", "menjawab"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },

  // Pola 1 — のが 好き／上手／下手.
  {
    patternKey: "no-ga-suki",
    prompt: "Saya suka berjalan-jalan di pantai.",
    answer: "私は海岸を散歩するのが好きです。",
    kana: "わたしはかいがんをさんぽするのがすきです。",
    keyVocab: [
      v("海岸", "かいがん", "pantai"),
      v("散歩", "さんぽ", "jalan-jalan"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "no-ga-suki",
    prompt: "Adik laki-laki saya tidak suka membersihkan kamar.",
    answer: "弟は部屋を掃除するのが嫌いです。",
    kana: "おとうとはへやをそうじするのがきらいです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("部屋", "へや", "kamar"),
      v("掃除", "そうじ", "membersihkan"),
      v("嫌い", "きらい", "tidak suka"),
    ],
  },
  {
    patternKey: "no-ga-suki",
    prompt: "Kakak perempuan saya pandai bermain piano.",
    answer: "姉はピアノを弾くのが上手です。",
    kana: "あねはぴあのをひくのがじょうずです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("ピアノ", "ピアノ", "piano"),
      v("弾きます", "ひきます", "memainkan"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "no-ga-suki",
    prompt: "Ayah kurang pandai memperbaiki mesin.",
    answer: "父は機械を直すのが下手です。",
    kana: "ちちはきかいをなおすのがへたです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("機械", "きかい", "mesin"),
      v("直します", "なおします", "memperbaiki"),
      v("下手", "へた", "kurang pandai"),
    ],
  },
  {
    patternKey: "no-ga-suki",
    prompt: "Adik perempuan saya suka membuat kue.",
    answer: "妹はケーキを作るのが好きです。",
    kana: "いもうとはけーきをつくるのがすきです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("ケーキ", "ケーキ", "kue"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "no-ga-suki",
    prompt: "Saya tidak suka berbicara di depan banyak orang.",
    answer: "私は大勢の前で話すのが嫌いです。",
    kana: "わたしはおおぜいのまえではなすのがきらいです。",
    keyVocab: [
      v("大勢", "おおぜい", "banyak orang"),
      v("前", "まえ", "depan"),
      v("話します", "はなします", "berbicara"),
    ],
  },

  // Pola 2 — のを 忘れました.
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Saya lupa mengirim email ke dosen.",
    answer: "先生にメールを送るのを忘れました。",
    kana: "せんせいにめーるをおくるのをわすれました。",
    keyVocab: [
      v("先生", "せんせい", "dosen/guru"),
      v("メール", "メール", "email"),
      v("送ります", "おくります", "mengirim"),
      v("忘れます", "わすれます", "lupa"),
    ],
  },
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Saya lupa mengembalikan buku perpustakaan.",
    answer: "図書館の本を返すのを忘れました。",
    kana: "としょかんのほんをかえすのをわすれました。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("本", "ほん", "buku"),
      v("返します", "かえします", "mengembalikan"),
    ],
  },
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Tolong jangan lupa membayar tagihan listrik.",
    answer: "電気代を払うのを忘れないでください。",
    kana: "でんきだいをはらうのをわすれないでください。",
    keyVocab: [
      v("電気代", "でんきだい", "tagihan listrik"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Karena lupa mematikan kompor, dia panik.",
    answer: "ガスコンロを消すのを忘れて、慌てました。",
    kana: "がすこんろをけすのをわすれて、あわてました。",
    keyVocab: [
      v("ガスコンロ", "ガスコンロ", "kompor gas"),
      v("消します", "けします", "mematikan"),
      v("慌てます", "あわてます", "panik"),
    ],
  },
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Saya lupa mengambil obat di apotek.",
    answer: "薬局で薬を受け取るのを忘れました。",
    kana: "やっきょくでくすりをうけとるのをわすれました。",
    keyVocab: [
      v("薬局", "やっきょく", "apotek"),
      v("薬", "くすり", "obat"),
      v("受け取ります", "うけとります", "mengambil/menerima"),
    ],
  },
  {
    patternKey: "no-wo-wasuremasu",
    prompt: "Jangan lupa membuang sampah sebelum pergi.",
    answer: "出かける前にゴミを出すのを忘れないでください。",
    kana: "でかけるまえにごみをだすのをわすれないでください。",
    keyVocab: [
      v("出かけます", "でかけます", "pergi/berangkat"),
      v("前", "まえ", "sebelum"),
      v("ゴミ", "ゴミ", "sampah"),
      v("出します", "だします", "mengeluarkan"),
    ],
  },

  // Pola 3 — のを 知っていますか.
  {
    patternKey: "no-wo-shitte",
    prompt: "Apakah kamu tahu bahwa kepala sekolah akan pensiun tahun depan?",
    answer: "校長先生が来年退職するのを知っていますか。",
    kana: "こうちょうせんせいがらいねんたいしょくするのをしっていますか。",
    keyVocab: [
      v("校長先生", "こうちょうせんせい", "kepala sekolah"),
      v("来年", "らいねん", "tahun depan"),
      v("退職", "たいしょく", "pensiun"),
    ],
  },
  {
    patternKey: "no-wo-shitte",
    prompt: "Saya tidak tahu bahwa toko itu pindah ke dekat stasiun.",
    answer: "あの店が駅の近くに移ったのを知りませんでした。",
    kana: "あのみせがえきのちかくにうつったのをしりませんでした。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("移ります", "うつります", "pindah"),
    ],
  },
  {
    patternKey: "no-wo-shitte",
    prompt: "Apakah kamu tahu bahwa acara besok dimulai lebih awal?",
    answer: "明日のイベントが早く始まるのを知っていますか。",
    kana: "あしたのいべんとがはやくはじまるのをしっていますか。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("早く", "はやく", "lebih awal"),
      v("始まります", "はじまります", "dimulai"),
    ],
  },
  {
    patternKey: "no-wo-shitte",
    prompt: "Saya tahu bahwa dia punya anak kembar.",
    answer: "彼に双子の子どもがいるのを知っています。",
    kana: "かれにふたごのこどもがいるのをしっています。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("双子", "ふたご", "anak kembar"),
      v("子ども", "こども", "anak"),
    ],
  },
  {
    patternKey: "no-wo-shitte",
    prompt: "Apakah kamu tahu bahwa restoran itu tutup pada hari Senin?",
    answer: "あのレストランが月曜日は休みなのを知っていますか。",
    kana: "あのれすとらんがげつようびはやすみなのをしっていますか。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("月曜日", "げつようび", "hari Senin"),
      v("休み", "やすみ", "tutup/libur"),
    ],
  },
  {
    patternKey: "no-wo-shitte",
    prompt: "Saya baru tahu bahwa dia bisa berbicara bahasa Prancis.",
    answer: "彼がフランス語を話せるのを初めて知りました。",
    kana: "かれがふらんすごをはなせるのをはじめてしりました。",
    keyVocab: [
      v("フランス語", "ふらんすご", "bahasa Prancis"),
      v("話せます", "はなせます", "bisa berbicara"),
      v("初めて", "はじめて", "baru pertama kali"),
    ],
  },

  // Pola 4 — のは KB2です.
  {
    patternKey: "no-wa-kb2",
    prompt: "Yang saya butuhkan adalah waktu setengah jam lagi.",
    answer: "私に必要なのはあと三十分だけです。",
    kana: "わたしにひつようなのはあとさんじゅっぷんだけです。",
    keyVocab: [
      v("必要", "ひつよう", "butuh"),
      v("三十分", "さんじゅっぷん", "tiga puluh menit"),
    ],
  },
  {
    patternKey: "no-wa-kb2",
    prompt: "Tempat kami pertama kali bertemu adalah kafe di dekat kampus.",
    answer: "私たちが初めて会ったのは大学の近くのカフェです。",
    kana: "わたしたちがはじめてあったのはだいがくのちかくのかふぇです。",
    keyVocab: [
      v("初めて", "はじめて", "pertama kali"),
      v("会います", "あいます", "bertemu"),
      v("大学", "だいがく", "kampus"),
      v("カフェ", "カフェ", "kafe"),
    ],
  },
  {
    patternKey: "no-wa-kb2",
    prompt: "Yang membuat saya khawatir adalah kesehatan ibu.",
    answer: "私が心配しているのは母の健康です。",
    kana: "わたしがしんぱいしているのはははのけんこうです。",
    keyVocab: [
      v("心配", "しんぱい", "khawatir"),
      v("母", "はは", "ibu sendiri"),
      v("健康", "けんこう", "kesehatan"),
    ],
  },
  {
    patternKey: "no-wa-kb2",
    prompt: "Pesta perpisahan diadakan Jumat depan.",
    answer: "お別れ会が開かれるのは来週の金曜日です。",
    kana: "おわかれかいがひらかれるのはらいしゅうのきんようびです。",
    keyVocab: [
      v("別れ会", "わかれかい", "pesta perpisahan"),
      v("開かれます", "ひらかれます", "diadakan"),
      v("来週", "らいしゅう", "minggu depan"),
      v("金曜日", "きんようび", "hari Jumat"),
    ],
  },
  {
    patternKey: "no-wa-kb2",
    prompt: "Yang dia cari adalah kunci laci.",
    answer: "彼が探しているのは引き出しの鍵です。",
    kana: "かれがさがしているのはひきだしのかぎです。",
    keyVocab: [
      v("探します", "さがします", "mencari"),
      v("引き出し", "ひきだし", "laci"),
      v("鍵", "かぎ", "kunci"),
    ],
  },
  {
    patternKey: "no-wa-kb2",
    prompt: "Saya mulai bekerja di perusahaan ini dua tahun lalu.",
    answer: "私がこの会社で働き始めたのは二年前です。",
    kana: "わたしがこのかいしゃではたらきはじめたのはにねんまえです。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("働きます", "はたらきます", "bekerja"),
      v("二年前", "にねんまえ", "dua tahun lalu"),
    ],
  },
];

export { questions };