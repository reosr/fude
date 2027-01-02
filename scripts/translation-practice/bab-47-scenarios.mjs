// Skenario latihan terjemahan bab 47 (kabar, dugaan, dan kesan pancaindra).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 47,
  level: "N4",
  title: "Kabar, Dugaan, dan Kesan Pancaindra",
  patterns: [
    { key: "souden", label: "普通形 + そうです (kabar)", grammarIndex: 0 },
    { key: "you-desu", label: "普通形 + ようです", grammarIndex: 1 },
    { key: "ga-shimasu", label: "N がします", grammarIndex: 2 },
    { key: "rashii", label: "N／普通形 + らしいです", grammarIndex: 3 },
    { key: "mitai", label: "N／普通形 + みたいです", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — そうです (kabar yang didengar).
  {
    patternKey: "souden",
    prompt: "Katanya minggu depan cabang baru akan dibuka.",
    answer: "来週、新しい支店が開くそうです。",
    kana: "らいしゅう、あたらしいしてんがひらくそうです。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("支店", "してん", "cabang"),
      v("開きます", "ひらきます", "membuka"),
    ],
  },
  {
    patternKey: "souden",
    prompt: "Katanya tahun depan Yamada akan dipindahtugaskan ke luar negeri.",
    answer: "山田さんは来年海外へ転勤するそうです。",
    kana: "やまださんはらいねんかいがいへてんきんするそうです。",
    keyVocab: [
      v("山田", "やまだ", "Yamada"),
      v("来年", "らいねん", "tahun depan"),
      v("海外", "かいがい", "luar negeri"),
      v("転勤", "てんきん", "mutasi kerja"),
    ],
  },
  {
    patternKey: "souden",
    prompt: "Katanya taman itu juga ramai pada malam hari.",
    answer: "あの公園は夜も人気があるそうです。",
    kana: "あのこうえんはよるもにんきがあるそうです。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("夜", "よる", "malam"),
      v("人気", "にんき", "kepopuleran"),
    ],
  },
  {
    patternKey: "souden",
    prompt: "Menurut berita, musim panas tahun ini katanya panas.",
    answer: "ニュースによると、今年の夏は暑いそうです。",
    kana: "にゅーすによると、ことしのなつはあついそうです。",
    keyVocab: [
      v("ニュース", "ニュース", "berita"),
      v("今年", "ことし", "tahun ini"),
      v("夏", "なつ", "musim panas"),
      v("暑い", "あつい", "panas"),
    ],
  },
  {
    patternKey: "souden",
    prompt: "Menurut senior, katanya guru itu sangat ketat.",
    answer: "先輩の話では、あの先生はとても厳しいそうです。",
    kana: "せんぱいのはなしでは、あのせんせいはとてもきびしいそうです。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("話", "はなし", "cerita"),
      v("先生", "せんせい", "guru"),
      v("厳しい", "きびしい", "ketat"),
    ],
  },
  {
    patternKey: "souden",
    prompt: "Katanya pertandingan minggu lalu dibatalkan karena hujan.",
    answer: "先週の試合は雨で中止になったそうです。",
    kana: "せんしゅうのしあいはあめでちゅうしになったそうです。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("試合", "しあい", "pertandingan"),
      v("雨", "あめ", "hujan"),
      v("中止", "ちゅうし", "pembatalan"),
    ],
  },

  // Pola 1 — ようです (dugaan berdasarkan bukti).
  {
    patternKey: "you-desu",
    prompt: "Sepertinya di luar salju sudah menumpuk.",
    answer: "外は雪が積もっているようです。",
    kana: "そとはゆきがつもっているようです。",
    keyVocab: [
      v("外", "そと", "di luar"),
      v("雪", "ゆき", "salju"),
      v("積もります", "つもります", "menumpuk"),
    ],
  },
  {
    patternKey: "you-desu",
    prompt: "Sepertinya lampu kamar menyala.",
    answer: "部屋の電気がついているようです。",
    kana: "へやのでんきがついているようです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("電気", "でんき", "lampu listrik"),
      v("つきます", "つきます", "menyala"),
    ],
  },
  {
    patternKey: "you-desu",
    prompt: "Sepertinya Yamashita tidak hadir dalam rapat kemarin.",
    answer: "山下さんは昨日の会議を休んだようです。",
    kana: "やましたさんはきのうのかいぎをやすんだようです。",
    keyVocab: [
      v("山下", "やました", "Yamashita"),
      v("昨日", "きのう", "kemarin"),
      v("会議", "かいぎ", "rapat"),
      v("休みます", "やすみます", "tidak hadir"),
    ],
  },
  {
    patternKey: "you-desu",
    prompt: "Sepertinya karyawan baru belum terbiasa dengan pekerjaan.",
    answer: "新しい社員は仕事に慣れていないようです。",
    kana: "あたらしいしゃいんはしごとになれていないようです。",
    keyVocab: [
      v("社員", "しゃいん", "karyawan"),
      v("仕事", "しごと", "pekerjaan"),
      v("慣れます", "なれます", "terbiasa"),
    ],
  },
  {
    patternKey: "you-desu",
    prompt: "Sepertinya masakan restoran ini ternyata tidak pedas.",
    answer: "この店の料理は意外と辛くないようです。",
    kana: "このみせのりょうりはいがいとからくないようです。",
    keyVocab: [
      v("店", "みせ", "restoran"),
      v("料理", "りょうり", "masakan"),
      v("意外", "いがい", "ternyata"),
      v("辛い", "からい", "pedas"),
    ],
  },
  {
    patternKey: "you-desu",
    prompt: "Sepertinya mereka berdua akan pindah bulan depan.",
    answer: "あの二人は来月引っ越すようです。",
    kana: "あのふたりはらいげつひっこすようです。",
    keyVocab: [
      v("二人", "ふたり", "mereka berdua"),
      v("来月", "らいげつ", "bulan depan"),
      v("引っ越します", "ひっこします", "pindah"),
    ],
  },

  // Pola 2 — N がします (kesan pancaindra).
  {
    patternKey: "ga-shimasu",
    prompt: "Dari dapur tercium bau kari.",
    answer: "台所からカレーの匂いがします。",
    kana: "だいどころからかれーのにおいがします。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("カレー", "カレー", "kari"),
      v("匂い", "におい", "bau"),
    ],
  },
  {
    patternKey: "ga-shimasu",
    prompt: "Dari ruang kelas sebelah terdengar bunyi piano.",
    answer: "隣の教室からピアノの音がします。",
    kana: "となりのきょうしつからぴあののおとがします。",
    keyVocab: [
      v("隣", "となり", "sebelah"),
      v("教室", "きょうしつ", "ruang kelas"),
      v("ピアノ", "ピアノ", "piano"),
      v("音", "おと", "bunyi"),
    ],
  },
  {
    patternKey: "ga-shimasu",
    prompt: "Di koridor terdengar suara langkah kaki seseorang.",
    answer: "廊下で誰かの足音がします。",
    kana: "ろうかでだれかのあしおとがします。",
    keyVocab: [
      v("廊下", "ろうか", "koridor"),
      v("誰か", "だれか", "seseorang"),
      v("足音", "あしおと", "langkah kaki"),
    ],
  },
  {
    patternKey: "ga-shimasu",
    prompt: "Sup ini terasa agak asam.",
    answer: "このスープは少し酸っぱい味がします。",
    kana: "このすーぷはすこしすっぱいあじがします。",
    keyVocab: [
      v("スープ", "スープ", "sup"),
      v("少し", "すこし", "agak"),
      v("酸っぱい", "すっぱい", "asam"),
      v("味", "あじ", "rasa"),
    ],
  },
  {
    patternKey: "ga-shimasu",
    prompt: "Ranjang ini terasa keras.",
    answer: "このベッドは固い感じがします。",
    kana: "このべっどはかたいかんじがします。",
    keyVocab: [
      v("ベッド", "ベッド", "ranjang"),
      v("固い", "かたい", "keras"),
      v("感じ", "かんじ", "kesan"),
    ],
  },
  {
    patternKey: "ga-shimasu",
    prompt: "Di depan toko bunga tercium bau bunga.",
    answer: "花屋の前で花の匂いがします。",
    kana: "はなやのまえではなのにおいがします。",
    keyVocab: [
      v("花屋", "はなや", "toko bunga"),
      v("前", "まえ", "depan"),
      v("花", "はな", "bunga"),
    ],
  },

  // Pola 3 — らしいです.
  {
    patternKey: "rashii",
    prompt: "Katanya kakak laki-laki saya akan lulus universitas tahun depan.",
    answer: "兄は来年大学を卒業するらしいです。",
    kana: "あにはらいねんだいがくをそつぎょうするらしいです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("来年", "らいねん", "tahun depan"),
      v("大学", "だいがく", "universitas"),
      v("卒業", "そつぎょう", "kelulusan"),
    ],
  },
  {
    patternKey: "rashii",
    prompt: "Katanya restoran itu perlu reservasi.",
    answer: "あのレストランは予約が必要らしいです。",
    kana: "あのれすとらんはよやくがひつようらしいです。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("予約", "よやく", "reservasi"),
      v("必要", "ひつよう", "perlu"),
    ],
  },
  {
    patternKey: "rashii",
    prompt: "Katanya adik perempuan saya akhir-akhir ini pandai memasak.",
    answer: "妹は最近料理が上手らしいです。",
    kana: "いもうとはさいきんりょうりがじょうずらしいです。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("最近", "さいきん", "akhir-akhir ini"),
      v("料理", "りょうり", "masakan"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "rashii",
    prompt: "Katanya ujian minggu depan sulit.",
    answer: "来週の試験は難しいらしいです。",
    kana: "らいしゅうのしけんはむずかしいらしいです。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("試験", "しけん", "ujian"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "rashii",
    prompt: "Katanya kepala bagian yang baru datang bulan depan masih muda.",
    answer: "来月来る部長は若いらしいです。",
    kana: "らいげつくるぶちょうはわかいらしいです。",
    keyVocab: [
      v("来月", "らいげつ", "bulan depan"),
      v("部長", "ぶちょう", "kepala bagian"),
      v("若い", "わかい", "muda"),
    ],
  },
  {
    patternKey: "rashii",
    prompt: "Katanya cerita itu tidak benar.",
    answer: "その話は本当ではないらしいです。",
    kana: "そのはなしはほんとうではないらしいです。",
    keyVocab: [
      v("話", "はなし", "cerita"),
      v("本当", "ほんとう", "benar"),
    ],
  },

  // Pola 4 — みたいです.
  {
    patternKey: "mitai",
    prompt: "Sepertinya bulan malam ini sangat terang.",
    answer: "今夜は月がとても明るいみたいです。",
    kana: "こんやはつきがとてもあかるいみたいです。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("月", "つき", "bulan"),
      v("明るい", "あかるい", "terang"),
    ],
  },
  {
    patternKey: "mitai",
    prompt: "Bangunan itu seperti kastil tua.",
    answer: "あの建物は古いお城みたいです。",
    kana: "あのたてものはふるいおしろみたいです。",
    keyVocab: [
      v("建物", "たてもの", "bangunan"),
      v("古い", "ふるい", "tua"),
      v("お城", "おしろ", "kastil"),
    ],
  },
  {
    patternKey: "mitai",
    prompt: "Sepertinya taman pada malam hari sangat tenang.",
    answer: "夜の公園はとても静かみたいです。",
    kana: "よるのこうえんはとてもしずかみたいです。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("公園", "こうえん", "taman"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "mitai",
    prompt: "Cerita Tanaka seperti lelucon.",
    answer: "田中さんの話は冗談みたいです。",
    kana: "たなかさんのはなしはじょうだんみたいです。",
    keyVocab: [
      v("田中", "たなか", "Tanaka"),
      v("話", "はなし", "cerita"),
      v("冗談", "じょうだん", "lelucon"),
    ],
  },
  {
    patternKey: "mitai",
    prompt: "Kue kering ini keras seperti batu.",
    answer: "このクッキーは石みたいに硬いです。",
    kana: "このくっきーはいしみたいにかたいです。",
    keyVocab: [
      v("クッキー", "クッキー", "kue kering"),
      v("石", "いし", "batu"),
      v("硬い", "かたい", "keras"),
    ],
  },
  {
    patternKey: "mitai",
    prompt: "Sato seperti penyanyi profesional.",
    answer: "佐藤さんはプロの歌手みたいです。",
    kana: "さとうさんはぷろのかしゅみたいです。",
    keyVocab: [
      v("佐藤", "さとう", "Sato"),
      v("プロ", "プロ", "profesional"),
      v("歌手", "かしゅ", "penyanyi"),
    ],
  },
];

export { questions };