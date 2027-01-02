// Skenario latihan terjemahan bab 51 (N3 Bunpou 1).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 51,
  level: "N3",
  title: "N3 Bunpou 1: Ingatan, Penilaian, dan Harapan",
  patterns: [
    { key: "kkke", label: "～っけ", grammarIndex: 0 },
    { key: "koto-wa-ga", label: "ことは～が", grammarIndex: 1 },
    { key: "tame", label: "～ため（に）", grammarIndex: 2 },
    { key: "kake", label: "～かけ", grammarIndex: 3 },
    { key: "youna-ki-ga-suru", label: "～ような気がする", grammarIndex: 4 },
    { key: "to-iu-koto-da", label: "～ということだ", grammarIndex: 5 },
    { key: "ba-noni", label: "～ば…のに", grammarIndex: 6 },
    { key: "ba-ii-noni", label: "～ばいいのに", grammarIndex: 7 },
    { key: "ba-yokatta", label: "～ばよかった／～なければよかった", grammarIndex: 8 },
    { key: "to-ii", label: "～といい／～たらいい", grammarIndex: 9 },
  ],
};

const questions = [
  // Pola 0 — ～っけ.
  {
    patternKey: "kkke",
    prompt: "Besok ulang tahun siapa, ya?",
    answer: "明日は誰の誕生日だっけ。",
    kana: "あしたはだれのたんじょうびだっけ。",
    keyVocab: [
      v("誕生日", "たんじょうび", "ulang tahun"),
      v("誰", "だれ", "siapa"),
    ],
  },
  {
    patternKey: "kkke",
    prompt: "Kemarin kita belajar apa, ya?",
    answer: "昨日は何を勉強したっけ。",
    kana: "きのうはなにをべんきょうしたっけ。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "kkke",
    prompt: "Tenggat laporan ini hari Rabu, ya?",
    answer: "この報告書の締め切りは水曜日でしたっけ。",
    kana: "このほうこくしょのしめきりはすいようびでしたっけ。",
    keyVocab: [
      v("報告書", "ほうこくしょ", "laporan"),
      v("締め切り", "しめきり", "tenggat"),
    ],
  },
  {
    patternKey: "kkke",
    prompt: "Apakah kakek dulu seorang guru bahasa Inggris?",
    answer: "祖父は昔、英語の先生だったっけ。",
    kana: "そふはむかし、えいごのせんせいだったっけ。",
    keyVocab: [
      v("祖父", "そふ", "kakek"),
      v("昔", "むかし", "dulu"),
    ],
  },
  {
    patternKey: "kkke",
    prompt: "Apakah Santos ikut rapat hari ini?",
    answer: "サントスさんは今日の会議に来るっけ。",
    kana: "さんとすさんはきょうのかいぎにくるっけ。",
    keyVocab: [
      v("会議", "かいぎ", "rapat"),
      v("来る", "くる", "datang"),
    ],
  },

  // Pola 1 — ことは～が.
  {
    patternKey: "koto-wa-ga",
    prompt: "Sepeda ini memang cepat, tetapi di jalan menanjak agak berat.",
    answer: "この自転車は速いことは速いが、坂道は少し大変だ。",
    kana: "このじてんしゃははやいことははやいが、さかみちはすこしたいへんだ。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("坂道", "さかみち", "jalan menanjak"),
      v("大変", "たいへん", "berat"),
    ],
  },
  {
    patternKey: "koto-wa-ga",
    prompt: "Saya memang akan bertanya kepada teman, tetapi belum tahu apakah dia bisa membantu.",
    answer: "友達に聞くことは聞くが、手伝えるかどうかはまだ分からない。",
    kana: "ともだちにきくことはきくが、てつだえるかどうかはまだわからない。",
    keyVocab: [
      v("聞く", "きく", "bertanya"),
      v("手伝う", "てつだう", "membantu"),
    ],
  },
  {
    patternKey: "koto-wa-ga",
    prompt: "Kamar ini memang luas, tetapi tidak ada AC.",
    answer: "この部屋は広いことは広いが、エアコンがない。",
    kana: "このへやはひろいことはひろいが、えあこんがない。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "koto-wa-ga",
    prompt: "Produk ini memang buatan Jepang, tetapi harganya lebih murah daripada dugaan.",
    answer: "この製品は日本製であることは日本製だが、値段は思ったより安い。",
    kana: "このせいひんはにほんせいであることはにほんせいだが、ねだんはおもったよりやすい。",
    keyVocab: [
      v("製品", "せいひん", "produk"),
      v("日本製", "にほんせい", "buatan Jepang"),
      v("値段", "ねだん", "harga"),
    ],
  },
  {
    patternKey: "koto-wa-ga",
    prompt: "Pekerjaan ini memang menyenangkan, tetapi gajinya rendah.",
    answer: "この仕事は楽しいことは楽しいが、給料が低い。",
    kana: "このしごとはたのしいことはたのしいが、きゅうりょうがひくい。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("給料", "きゅうりょう", "gaji"),
    ],
  },

  // Pola 2 — ～ため（に）.
  {
    patternKey: "tame",
    prompt: "Karena hujan deras, jalan menuju sekolah tergenang air.",
    answer: "大雨のため、学校へ行く道が水につかった。",
    kana: "おおあめのため、がっこうへいくみちがみずにつかった。",
    keyVocab: [
      v("大雨", "おおあめ", "hujan deras"),
      v("道", "みち", "jalan"),
    ],
  },
  {
    patternKey: "tame",
    prompt: "Karena listrik padam, rapat dibatalkan.",
    answer: "停電のため、会議が中止になった。",
    kana: "ていでんのため、かいぎがちゅうしになった。",
    keyVocab: [
      v("停電", "ていでん", "listrik padam"),
      v("中止", "ちゅうし", "pembatalan"),
    ],
  },
  {
    patternKey: "tame",
    prompt: "Karena jalanan macet, saya datang terlambat ke sekolah.",
    answer: "道が込んでいたため、学校に遅刻した。",
    kana: "みちがこんでいたため、がっこうにちこくした。",
    keyVocab: [
      v("込む", "こむ", "macet"),
      v("遅刻", "ちこく", "terlambat"),
    ],
  },
  {
    patternKey: "tame",
    prompt: "Karena jalan pada malam hari berbahaya, saya berjalan dengan hati-hati.",
    answer: "夜の道は危険なため、気をつけて歩いた。",
    kana: "よるのみちはきけんなため、きをつけてあるいた。",
    keyVocab: [
      v("危険", "きけん", "berbahaya"),
      v("気をつける", "きをつける", "berhati-hati"),
    ],
  },
  {
    patternKey: "tame",
    prompt: "Karena aplikasi ini praktis, saya memakainya setiap hari.",
    answer: "このアプリは便利なため、毎日使っている。",
    kana: "このあぷりはべんりなため、まいにちつかっている。",
    keyVocab: [
      v("アプリ", "アプリ", "aplikasi"),
      v("便利", "べんり", "praktis"),
    ],
  },

  // Pola 3 — ～かけ.
  {
    patternKey: "kake",
    prompt: "Saya mengembalikan majalah yang belum selesai dibaca ke rak.",
    answer: "読みかけの雑誌を棚に戻した。",
    kana: "よみかけのざっしをたなにもどした。",
    keyVocab: [
      v("読みかけ", "よみかけ", "belum selesai dibaca"),
      v("棚", "たな", "rak"),
    ],
  },
  {
    patternKey: "kake",
    prompt: "Ketika saya sedang mulai memperbaiki sepeda, hujan mulai turun.",
    answer: "自転車を直しかけていたとき、雨が降り出した。",
    kana: "じてんしゃをなおしかけていたとき、あめがふりだした。",
    keyVocab: [
      v("直す", "なおす", "memperbaiki"),
      v("降り出す", "ふりだす", "mulai turun hujan"),
    ],
  },
  {
    patternKey: "kake",
    prompt: "Dia mulai menjelaskan, tetapi berhenti di tengah.",
    answer: "彼は説明しかけたが、途中でやめた。",
    kana: "かれはせつめいしかけたが、とちゅうでやめた。",
    keyVocab: [
      v("説明", "せつめい", "penjelasan"),
      v("途中", "とちゅう", "di tengah"),
    ],
  },
  {
    patternKey: "kake",
    prompt: "Saya menunjukkan karangan yang belum selesai ditulis kepada guru.",
    answer: "書きかけの作文を先生に見せた。",
    kana: "かきかけのさくぶんをせんせいにみせた。",
    keyVocab: [
      v("作文", "さくぶん", "karangan"),
      v("見せる", "みせる", "menunjukkan"),
    ],
  },
  {
    patternKey: "kake",
    prompt: "Saya memasukkan kue yang belum selesai dimakan ke kulkas.",
    answer: "食べかけのケーキを冷蔵庫に入れた。",
    kana: "たべかけのけーきをれいぞうこにいれた。",
    keyVocab: [
      v("ケーキ", "ケーキ", "kue"),
      v("冷蔵庫", "れいぞうこ", "kulkas"),
    ],
  },

  // Pola 4 — ～ような気がする.
  {
    patternKey: "youna-ki-ga-suru",
    prompt: "Rasanya saya pernah bertemu orang itu di suatu tempat.",
    answer: "あの人にはどこかで会ったような気がする。",
    kana: "あのひとにはどこかであったようなきがする。",
    keyVocab: [
      v("会う", "あう", "bertemu"),
      v("どこか", "どこか", "di suatu tempat"),
    ],
  },
  {
    patternKey: "youna-ki-ga-suru",
    prompt: "Rasanya jawaban ini masih salah.",
    answer: "この答えはまだ間違っているような気がする。",
    kana: "このこたえはまだまちがっているようなきがする。",
    keyVocab: [
      v("答え", "こたえ", "jawaban"),
      v("間違う", "まちがう", "salah"),
    ],
  },
  {
    patternKey: "youna-ki-ga-suru",
    prompt: "Rasanya ruang kelas ini sedikit panas.",
    answer: "この教室は少し暑いような気がする。",
    kana: "このきょうしつはすこしあついようなきがする。",
    keyVocab: [
      v("教室", "きょうしつ", "ruang kelas"),
      v("暑い", "あつい", "panas"),
    ],
  },
  {
    patternKey: "youna-ki-ga-suru",
    prompt: "Rasanya suasana hatinya buruk sejak tadi pagi.",
    answer: "今朝からずっと機嫌が悪いような気がする。",
    kana: "けさからずっときげんがわるいようなきがする。",
    keyVocab: [
      v("機嫌", "きげん", "suasana hati"),
      v("悪い", "わるい", "buruk"),
    ],
  },
  {
    patternKey: "youna-ki-ga-suru",
    prompt: "Rasanya hari ini lebih dingin daripada kemarin.",
    answer: "今日は昨日より寒いような気がする。",
    kana: "きょうはきのうよりさむいようなきがする。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("寒い", "さむい", "dingin"),
    ],
  },

  // Pola 5 — ～ということだ.
  {
    patternKey: "to-iu-koto-da",
    prompt: "Menurut berita, gempa terjadi di wilayah utara.",
    answer: "ニュースによると、北部で地震があったということだ。",
    kana: "にゅーすによると、ほくぶでじしんがあったということだ。",
    keyVocab: [
      v("地震", "じしん", "gempa"),
      v("北部", "ほくぶ", "wilayah utara"),
    ],
  },
  {
    patternKey: "to-iu-koto-da",
    prompt: "Menurut pengumuman, upacara dimulai pukul sembilan.",
    answer: "案内では、式は九時に始まるということです。",
    kana: "あんないでは、しきはくじにはじまるということです。",
    keyVocab: [
      v("案内", "あんない", "pengumuman"),
      v("式", "しき", "upacara"),
    ],
  },
  {
    patternKey: "to-iu-koto-da",
    prompt: "Artinya, kita harus berangkat lebih pagi.",
    answer: "つまり、もっと早く出発するということだ。",
    kana: "つまり、もっとはやくしゅっぱつするということだ。",
    keyVocab: [
      v("早く", "はやく", "lebih pagi"),
      v("出発", "しゅっぱつ", "berangkat"),
    ],
  },
  {
    patternKey: "to-iu-koto-da",
    prompt: "Artinya, dia menolak tawaran itu.",
    answer: "つまり、彼はその話を断ったということだ。",
    kana: "つまり、かれはそのはなしをことわったということだ。",
    keyVocab: [
      v("断る", "ことわる", "menolak"),
      v("話", "はなし", "tawaran"),
    ],
  },
  {
    patternKey: "to-iu-koto-da",
    prompt: "Kabarnya pameran itu ditutup bulan depan.",
    answer: "その展示会は来月で終わるということだ。",
    kana: "そのてんじかいはらいげつでおわるということだ。",
    keyVocab: [
      v("展示会", "てんじかい", "pameran"),
      v("来月", "らいげつ", "bulan depan"),
    ],
  },

  // Pola 6 — ～ば…のに.
  {
    patternKey: "ba-noni",
    prompt: "Andai saja kamu memakai jaket, kamu tidak akan masuk angin.",
    answer: "上着を着れば、風邪をひかなかったのに。",
    kana: "うわぎをきれば、かぜをひかなかったのに。",
    keyVocab: [
      v("上着", "うわぎ", "jaket"),
      v("風邪をひく", "かぜをひく", "masuk angin"),
    ],
  },
  {
    patternKey: "ba-noni",
    prompt: "Andai saja saya lebih rajin berlatih, saya bisa menang.",
    answer: "もっと練習すれば、勝てたのに。",
    kana: "もっとれんしゅうすれば、かてたのに。",
    keyVocab: [
      v("練習", "れんしゅう", "latihan"),
      v("勝つ", "かつ", "menang"),
    ],
  },
  {
    patternKey: "ba-noni",
    prompt: "Andai saja harganya lebih murah, saya pasti membelinya.",
    answer: "値段がもっと安ければ、買ったのに。",
    kana: "ねだんがもっとやすければ、かったのに。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "ba-noni",
    prompt: "Andai saja dia orang yang jujur, saya mau mempercayainya.",
    answer: "彼が正直な人なら、信じたのに。",
    kana: "かれがしょうじきなひとなら、しんじたのに。",
    keyVocab: [
      v("正直", "しょうじき", "jujur"),
      v("信じる", "しんじる", "mempercayai"),
    ],
  },
  {
    patternKey: "ba-noni",
    prompt: "Andai saja besok libur, saya ingin tidur seharian.",
    answer: "明日が休みなら、一日中寝ていられたのに。",
    kana: "あしたがやすみなら、いちにちじゅうねていられたのに。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("一日中", "いちにちじゅう", "seharian"),
    ],
  },

  // Pola 7 — ～ばいいのに.
  {
    patternKey: "ba-ii-noni",
    prompt: "Seandainya dia mau ikut membantu.",
    answer: "彼が手伝ってくれればいいのに。",
    kana: "かれがてつだってくれればいいのに。",
    keyVocab: [
      v("手伝う", "てつだう", "membantu"),
      v("彼", "かれ", "dia"),
    ],
  },
  {
    patternKey: "ba-ii-noni",
    prompt: "Seandainya gajinya sedikit lebih tinggi.",
    answer: "給料がもう少し高ければいいのに。",
    kana: "きゅうりょうがもうすこしたかければいいのに。",
    keyVocab: [
      v("給料", "きゅうりょう", "gaji"),
      v("高い", "たかい", "tinggi"),
    ],
  },
  {
    patternKey: "ba-ii-noni",
    prompt: "Seandainya stasiunnya lebih dekat dari rumah.",
    answer: "駅がもっと家に近ければいいのに。",
    kana: "えきがもっとうちにちかければいいのに。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近い", "ちかい", "dekat"),
    ],
  },
  {
    patternKey: "ba-ii-noni",
    prompt: "Seandainya saya bisa berbahasa Inggris.",
    answer: "英語が話せればいいのに。",
    kana: "えいごがはなせればいいのに。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("話す", "はなす", "berbicara"),
    ],
  },
  {
    patternKey: "ba-ii-noni",
    prompt: "Seandainya besok cuacanya cerah.",
    answer: "明日は天気が良ければいいのに。",
    kana: "あしたはてんきがよければいいのに。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("天気", "てんき", "cuaca"),
    ],
  },

  // Pola 8 — ～ばよかった／～なければよかった.
  {
    patternKey: "ba-yokatta",
    prompt: "Seharusnya saya menelepon ibunya.",
    answer: "お母さんに電話すればよかった。",
    kana: "おかあさんにでんわすればよかった。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("お母さん", "おかあさん", "ibu"),
    ],
  },
  {
    patternKey: "ba-yokatta",
    prompt: "Seharusnya saya tidak membeli sepatu itu.",
    answer: "あの靴を買わなければよかった。",
    kana: "あのくつをかわなければよかった。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "ba-yokatta",
    prompt: "Seharusnya saya menanyakan jadwal lebih dulu.",
    answer: "先に予定を聞けばよかった。",
    kana: "さきにていねんをきけばよかった。",
    keyVocab: [
      v("先に", "さきに", "lebih dulu"),
      v("聞く", "きく", "menanyakan"),
    ],
  },
  {
    patternKey: "ba-yokatta",
    prompt: "Seharusnya saya tidak menunjukkan dokumen itu kepada ayah.",
    answer: "父にその書類を見せなければよかった。",
    kana: "ちちにそのしょるいをみせなければよかった。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("見せる", "みせる", "menunjukkan"),
    ],
  },
  {
    patternKey: "ba-yokatta",
    prompt: "Seharusnya saya membawa peta.",
    answer: "地図を持ってくればよかった。",
    kana: "ちずをもってくればよかった。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("持ってくる", "もってくる", "membawa"),
    ],
  },

  // Pola 9 — ～といい／～たらいい.
  {
    patternKey: "to-ii",
    prompt: "Semoga tim kita menang besok.",
    answer: "明日はうちのチームが勝つといいですね。",
    kana: "あしたはうちのちーむがかつといいですね。",
    keyVocab: [
      v("チーム", "チーム", "tim"),
      v("勝つ", "かつ", "menang"),
    ],
  },
  {
    patternKey: "to-ii",
    prompt: "Semoga tugas ini lekas rampung.",
    answer: "この仕事が早く終わるといいのですが。",
    kana: "このしごとがはやくおわるといいのですが。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("終わる", "おわる", "selesai"),
    ],
  },
  {
    patternKey: "to-ii",
    prompt: "Semoga dia cepat sembuh.",
    answer: "彼が早く元気になるといいですね。",
    kana: "かれがはやくげんきになるといいですね。",
    keyVocab: [
      v("元気", "げんき", "sehat"),
      v("彼", "かれ", "dia"),
    ],
  },
  {
    patternKey: "to-ii",
    prompt: "Andai saja tiketnya masih tersedia.",
    answer: "チケットがまだ残っていたらいいなあ。",
    kana: "ちけっとがまだのこっていたらいいなあ。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("残る", "のこる", "tersedia"),
    ],
  },
  {
    patternKey: "to-ii",
    prompt: "Semoga kamu cepat mendapat pekerjaan.",
    answer: "早くいい仕事が見つかるといいですね。",
    kana: "はやくいいしごとがみつかるといいですね。",
    keyVocab: [
      v("見つかる", "みつかる", "mendapat"),
      v("いい", "いい", "bagus"),
    ],
  },
];

export { questions };