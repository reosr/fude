// Skenario latihan terjemahan bab 16 (urutan kegiatan dan penghubung).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 16,
  level: "N5",
  title: "Urutan Kegiatan dan Penghubung",
  patterns: [
    { key: "te-te-rangkaian", label: "Vて、Vて、～（rangkaian kegiatan）", grammarIndex: 0 },
    { key: "te-kara", label: "V1てから V2", grammarIndex: 1 },
    { key: "ks-te-renzoku", label: "KS くて／で／N で", grammarIndex: 2 },
    { key: "wa-ga-ks", label: "KB1 は KB2 が Aです", grammarIndex: 3 },
    { key: "te-riyuu", label: "Pengayaan: Vて、～（alasan/reaksi）", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Vて、Vて、～ (rangkaian kegiatan).
  {
    patternKey: "te-te-rangkaian",
    prompt: "Pagi ini saya minum kopi, membaca koran, lalu keluar rumah.",
    answer: "今朝コーヒーを飲んで、新聞を読んで、家を出ました。",
    kana: "けさこーひーをのんで、しんぶんをよんで、いえをでました。",
    keyVocab: [
      v("今朝", "けさ", "pagi ini"),
      v("新聞", "しんぶん", "koran"),
      v("飲みます", "のみます", "minum"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "te-te-rangkaian",
    prompt: "Tadi malam saya bertemu teman, menonton film, lalu makan malam.",
    answer: "ゆうべ友達に会って、映画を見て、晩ご飯を食べました。",
    kana: "ゆうべともだちにあって、えいがをみて、ばんごはんをたべました。",
    keyVocab: [
      v("ゆうべ", "ゆうべ", "tadi malam"),
      v("友達", "ともだち", "teman"),
      v("映画", "えいが", "film"),
      v("晩ご飯", "ばんごはん", "makan malam"),
    ],
  },
  {
    patternKey: "te-te-rangkaian",
    prompt: "Akhir pekan saya membersihkan kamar, mencuci pakaian, lalu pergi belanja.",
    answer: "週末は部屋を掃除して、洗濯して、買い物に行きます。",
    kana: "しゅうまつはへやをそうじして、せんたくして、かいものにいきます。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("掃除", "そうじ", "bersih-bersih"),
      v("洗濯", "せんたく", "mencuci pakaian"),
      v("買い物", "かいもの", "belanja"),
    ],
  },
  {
    patternKey: "te-te-rangkaian",
    prompt: "Saya pulang dari sekolah, mengerjakan PR, lalu mandi.",
    answer: "学校から帰って、宿題をして、お風呂に入ります。",
    kana: "がっこうからかえって、しゅくだいをして、おふろにはいります。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("帰ります", "かえります", "pulang"),
      v("宿題", "しゅくだい", "PR"),
      v("お風呂", "おふろ", "bak mandi/mandi"),
    ],
  },
  {
    patternKey: "te-te-rangkaian",
    prompt: "Pagi ini saya bangun jam enam, jalan-jalan dengan anjing, lalu sarapan.",
    answer: "今朝六時に起きて、犬と散歩して、朝ご飯を食べました。",
    kana: "けさろくじにおきて、いぬとさんぽして、あさごはんをたべました。",
    keyVocab: [
      v("六時", "ろくじ", "jam enam"),
      v("犬", "いぬ", "anjing"),
      v("散歩", "さんぽ", "jalan-jalan"),
      v("朝ご飯", "あさごはん", "sarapan"),
    ],
  },
  {
    patternKey: "te-te-rangkaian",
    prompt: "Kemarin saya pulang ke rumah, merapikan kamar, lalu beristirahat santai.",
    answer: "昨日は家に帰って、部屋を片づけて、ゆっくり休みました。",
    kana: "きのうはいえにかえって、へやをかたづけて、ゆっくりやすみました。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("片づけます", "かたづけます", "merapikan"),
      v("休みます", "やすみます", "beristirahat"),
    ],
  },

  // Pola 1 — V1てから V2.
  {
    patternKey: "te-kara",
    prompt: "Saya tidur setelah menyikat gigi.",
    answer: "歯を磨いてから、寝ます。",
    kana: "はをみがいてから、ねます。",
    keyVocab: [
      v("歯", "は", "gigi"),
      v("磨きます", "みがきます", "menyikat"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "te-kara",
    prompt: "Saya makan malam setelah mandi.",
    answer: "お風呂に入ってから、晩ご飯を食べます。",
    kana: "おふろにはいってから、ばんごはんをたべます。",
    keyVocab: [
      v("お風呂", "おふろ", "bak mandi/mandi"),
      v("晩ご飯", "ばんごはん", "makan malam"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "te-kara",
    prompt: "Saya pergi keluar setelah istirahat sebentar.",
    answer: "少し休んでから、出かけます。",
    kana: "すこしやすんでから、でかけます。",
    keyVocab: [
      v("少し", "すこし", "sebentar/sedikit"),
      v("休みます", "やすみます", "beristirahat"),
      v("出かけます", "でかけます", "pergi keluar"),
    ],
  },
  {
    patternKey: "te-kara",
    prompt: "Setelah tiba di Osaka naik Shinkansen, saya pergi ke hotel.",
    answer: "新幹線で大阪に着いてから、ホテルへ行きます。",
    kana: "しんかんせんでおおさかについてから、ほてるへいきます。",
    keyVocab: [
      v("新幹線", "しんかんせん", "kereta Shinkansen"),
      v("大阪", "おおさか", "Osaka"),
      v("着きます", "つきます", "tiba"),
      v("ホテル", "ホテル", "hotel"),
    ],
  },
  {
    patternKey: "te-kara",
    prompt: "Saya tidur setelah minum obat.",
    answer: "薬を飲んでから、寝ました。",
    kana: "くすりをのんでから、ねました。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "te-kara",
    prompt: "Saya menulis balasan setelah membaca email.",
    answer: "メールを読んでから、返事を書きます。",
    kana: "めーるをよんでから、へんじをかきます。",
    keyVocab: [
      v("メール", "メール", "email"),
      v("返事", "へんじ", "balasan"),
      v("書きます", "かきます", "menulis"),
    ],
  },

  // Pola 2 — KS くて／で／N で.
  {
    patternKey: "ks-te-renzoku",
    prompt: "Kamar saya sempit dan gelap.",
    answer: "私の部屋は狭くて、暗いです。",
    kana: "わたしのへやはせまくて、くらいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("狭い", "せまい", "sempit"),
      v("暗い", "くらい", "gelap"),
    ],
  },
  {
    patternKey: "ks-te-renzoku",
    prompt: "Restoran ini populer dan selalu ramai.",
    answer: "このレストランは人気で、いつもにぎやかです。",
    kana: "このれすとらんはにんきで、いつもにぎやかです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("人気", "にんき", "populer"),
      v("にぎやか", "にぎやか", "ramai"),
    ],
  },
  {
    patternKey: "ks-te-renzoku",
    prompt: "Kota saya kecil dan sangat praktis.",
    answer: "私の町は小さくて、とても便利です。",
    kana: "わたしのまちはちいさくて、とてもべんりです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("小さい", "ちいさい", "kecil"),
      v("便利", "べんり", "praktis"),
    ],
  },
  {
    patternKey: "ks-te-renzoku",
    prompt: "Kakak laki-laki saya karyawan perusahaan dan kakak perempuan saya perawat.",
    answer: "兄は会社員で、姉は看護師です。",
    kana: "あにはかいしゃいんで、あねはかんごしです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("会社員", "かいしゃいん", "karyawan perusahaan"),
      v("姉", "あね", "kakak perempuan"),
      v("看護師", "かんごし", "perawat"),
    ],
  },
  {
    patternKey: "ks-te-renzoku",
    prompt: "Dekat stasiun praktis dan ramai.",
    answer: "駅の近くは便利で、にぎやかです。",
    kana: "えきのちかくはべんりで、にぎやかです。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("便利", "べんり", "praktis"),
    ],
  },
  {
    patternKey: "ks-te-renzoku",
    prompt: "Guru bahasa Jepang saya baik hati dan lucu.",
    answer: "日本語の先生は優しくて、おもしろいです。",
    kana: "にほんごのせんせいはやさしくて、おもしろいです。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("先生", "せんせい", "guru"),
      v("優しい", "やさしい", "baik hati"),
      v("おもしろい", "おもしろい", "menarik/lucu"),
    ],
  },

  // Pola 3 — KB1 は KB2 が Aです.
  {
    patternKey: "wa-ga-ks",
    prompt: "Adik laki-laki saya berbadan pendek.",
    answer: "弟は背が低いです。",
    kana: "おとうとはせがひくいです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("背", "せ", "tinggi badan"),
      v("低い", "ひくい", "rendah/pendek"),
    ],
  },
  {
    patternKey: "wa-ga-ks",
    prompt: "Ibu saya rambutnya berwarna putih.",
    answer: "私の母は髪が白いです。",
    kana: "わたしのはははかみがしろいです。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("髪", "かみ", "rambut"),
      v("白い", "しろい", "putih"),
    ],
  },
  {
    patternKey: "wa-ga-ks",
    prompt: "Osaka makanannya enak.",
    answer: "大阪は食べ物がおいしいです。",
    kana: "おおさかはたべものがおいしいです。",
    keyVocab: [
      v("大阪", "おおさか", "Osaka"),
      v("食べ物", "たべもの", "makanan"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "wa-ga-ks",
    prompt: "Toko ini pelayanannya bagus.",
    answer: "この店はサービスがいいです。",
    kana: "このみせはさーびすがいいです。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("サービス", "サービス", "layanan"),
      v("いい", "いい", "bagus"),
    ],
  },
  {
    patternKey: "wa-ga-ks",
    prompt: "Kakak laki-laki saya kakinya cepat.",
    answer: "私の兄は足が速いです。",
    kana: "わたしのあにはあしがはやいです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("足", "あし", "kaki"),
      v("速い", "はやい", "cepat"),
    ],
  },
  {
    patternKey: "wa-ga-ks",
    prompt: "Kota ini tamannya banyak.",
    answer: "この町は公園が多いです。",
    kana: "このまちはこうえんがおおいです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("公園", "こうえん", "taman"),
      v("多い", "おおい", "banyak"),
    ],
  },

  // Pola 4 — Vて、～ (alasan/reaksi).
  {
    patternKey: "te-riyuu",
    prompt: "Kemarin saya begadang semalaman, jadi sangat mengantuk.",
    answer: "昨日は徹夜して、とても眠いです。",
    kana: "きのうはてつやして、とてもねむいです。",
    keyVocab: [
      v("徹夜", "てつや", "begadang semalaman"),
      v("眠い", "ねむい", "mengantuk"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Saya kehilangan dompet dan menjadi kerepotan.",
    answer: "財布をなくして、困りました。",
    kana: "さいふをなくして、こまりました。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("なくします", "なくします", "kehilangan"),
      v("困ります", "こまります", "kerepotan/mengalami kesulitan"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Saya senang dipuji guru.",
    answer: "先生にほめられて、嬉しかったです。",
    kana: "せんせいにほめられて、うれしかったです。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("ほめます", "ほめます", "memuji"),
      v("嬉しい", "うれしい", "senang"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Saya tersesat dan terlambat.",
    answer: "道に迷って、遅刻しました。",
    kana: "みちにまよって、ちこくしました。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("迷います", "まよいます", "tersesat"),
      v("遅刻", "ちこく", "terlambat"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena panas, saya membuka jendela.",
    answer: "暑くて、窓を開けました。",
    kana: "あつくて、まどをあけました。",
    keyVocab: [
      v("暑い", "あつい", "panas"),
      v("窓", "まど", "jendela"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Saya terharu setelah menonton film.",
    answer: "映画を見て、感動しました。",
    kana: "えいがをみて、かんどうしました。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("感動", "かんどう", "terharu/tersentuh"),
    ],
  },
];

export { questions };