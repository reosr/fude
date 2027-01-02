// Skenario latihan terjemahan bab 44 (terlalu, mudah/sulit, perubahan keadaan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 44,
  level: "N4",
  title: "Terlalu, Mudah atau Sulit, dan Mengubah Keadaan",
  patterns: [
    { key: "sugimasu", label: "Vます／KS + すぎます", grammarIndex: 0 },
    { key: "yasui-nikui", label: "Vます + やすい／にくい", grammarIndex: 1 },
    { key: "ku-ni-suru", label: "KS く／に + します", grammarIndex: 2 },
    { key: "ni-suru", label: "N に します", grammarIndex: 3 },
    { key: "mitai-ni", label: "N みたいに してください", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — すぎます.
  {
    patternKey: "sugimasu",
    prompt: "Kemarin saya makan terlalu banyak di pesta.",
    answer: "昨日のパーティーで食べすぎました。",
    kana: "きのうのぱーてぃーでたべすぎました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("パーティー", "パーティー", "pesta"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "sugimasu",
    prompt: "Sepatu ini terlalu mahal sehingga tidak bisa saya beli.",
    answer: "この靴は高すぎて、買えませんでした。",
    kana: "このくつはたかすぎて、かえませんでした。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("高い", "たかい", "mahal"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "sugimasu",
    prompt: "Karena minum kopi terlalu banyak, malamnya saya tidak bisa tidur.",
    answer: "コーヒーを飲みすぎて、夜眠れませんでした。",
    kana: "こーひーをのみすぎて、よるねむれませんでした。",
    keyVocab: [
      v("飲みます", "のみます", "minum"),
      v("夜", "よる", "malam"),
      v("眠ります", "ねむります", "tidur"),
    ],
  },
  {
    patternKey: "sugimasu",
    prompt: "Karena terlalu banyak bicara, tenggorokan saya jadi sakit.",
    answer: "話しすぎて、喉が痛くなりました。",
    kana: "はなしすぎて、のどがいたくなりました。",
    keyVocab: [
      v("話します", "はなします", "berbicara"),
      v("喉", "のど", "tenggorokan"),
      v("痛い", "いたい", "sakit"),
    ],
  },
  {
    patternKey: "sugimasu",
    prompt: "Kopi ini terlalu pekat, jadi saya minta air putih.",
    answer: "このコーヒーは濃すぎたので、水を頼みました。",
    kana: "このこーひーはこすぎたので、みずをたのみました。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("濃い", "こい", "pekat"),
      v("水", "みず", "air putih"),
      v("頼みます", "たのみます", "memesan"),
    ],
  },
  {
    patternKey: "sugimasu",
    prompt: "Adik saya menonton TV terlalu lama sampai lupa PR.",
    answer: "弟はテレビを見すぎて、宿題を忘れました。",
    kana: "おとうとはてれびをみすぎて、しゅくだいをわすれました。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("見ます", "みます", "menonton"),
      v("宿題", "しゅくだい", "pekerjaan rumah"),
      v("忘れます", "わすれます", "lupa"),
    ],
  },

  // Pola 1 — やすい／にくい.
  {
    patternKey: "yasui-nikui",
    prompt: "Kamus ini mudah dipakai karena hurufnya besar.",
    answer: "この辞書は字が大きくて、引きやすいです。",
    kana: "このじしょはじがおおきくて、ひきやすいです。",
    keyVocab: [
      v("辞書", "じしょ", "kamus"),
      v("字", "じ", "huruf"),
      v("大きい", "おおきい", "besar"),
    ],
  },
  {
    patternKey: "yasui-nikui",
    prompt: "Lantai kamar mandi mudah licin, jadi berhati-hatilah.",
    answer: "お風呂場の床は滑りやすいので、気をつけてください。",
    kana: "おふろばのゆかはすべりやすいので、きをつけてください。",
    keyVocab: [
      v("お風呂場", "おふろば", "kamar mandi"),
      v("床", "ゆか", "lantai"),
      v("滑ります", "すべります", "terpeleset"),
      v("気をつけます", "きをつけます", "berhati-hati"),
    ],
  },
  {
    patternKey: "yasui-nikui",
    prompt: "Ponsel ini sulit digunakan karena tombolnya kecil.",
    answer: "この携帯はボタンが小さくて、使いにくいです。",
    kana: "このけいたいはぼたんがちいさくて、つかいにくいです。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("ボタン", "ボタン", "tombol"),
      v("小さい", "ちいさい", "kecil"),
      v("使います", "つかいます", "memakai"),
    ],
  },
  {
    patternKey: "yasui-nikui",
    prompt: "Obat pahit ini sulit diminum oleh anak-anak.",
    answer: "この苦い薬は子どもには飲みにくいです。",
    kana: "このにがいきすりはこどもにはのみにくいです。",
    keyVocab: [
      v("苦い", "にがい", "pahit"),
      v("薬", "くすり", "obat"),
      v("子ども", "こども", "anak-anak"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "yasui-nikui",
    prompt: "Buku panduan ini mudah dipahami karena banyak gambarnya.",
    answer: "この案内書は絵が多くて、分かりやすいです。",
    kana: "このあんないしょはえがおおくて、わかりやすいです。",
    keyVocab: [
      v("案内書", "あんないしょ", "buku panduan"),
      v("絵", "え", "gambar"),
      v("多い", "おおい", "banyak"),
      v("分かります", "わかります", "memahami"),
    ],
  },
  {
    patternKey: "yasui-nikui",
    prompt: "Sepatu ini ringan dan mudah dipakai untuk berlari.",
    answer: "この靴は軽くて、走りやすいです。",
    kana: "このくつはかるくて、はしりやすいです。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("軽い", "かるい", "ringan"),
      v("走ります", "はしります", "berlari"),
    ],
  },

  // Pola 2 — く／に します.
  {
    patternKey: "ku-ni-suru",
    prompt: "Tolong buat ruang tamu lebih terang.",
    answer: "リビングをもう少し明るくしてください。",
    kana: "りびんぐをもうすこしあかるくしてください。",
    keyVocab: [
      v("リビング", "リビング", "ruang tamu"),
      v("明るい", "あかるい", "terang"),
    ],
  },
  {
    patternKey: "ku-ni-suru",
    prompt: "Saya ingin membuat dapur lebih bersih.",
    answer: "台所をきれいにしたいです。",
    kana: "だいどころをきれいにしたいです。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "ku-ni-suru",
    prompt: "Tolong buat kalimat ini lebih pendek.",
    answer: "この文をもっと短くしてください。",
    kana: "このぶんをもっとみじかくしてください。",
    keyVocab: [
      v("文", "ぶん", "kalimat"),
      v("短い", "みじかい", "pendek"),
    ],
  },
  {
    patternKey: "ku-ni-suru",
    prompt: "Tolong naikkan sedikit suhu AC.",
    answer: "エアコンの温度を少し高くしてください。",
    kana: "えあこんのおんどをすこしたかくしてください。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("温度", "おんど", "suhu"),
      v("高く", "たかく", "tinggi"),
    ],
  },
  {
    patternKey: "ku-ni-suru",
    prompt: "Ibu memotong rambut adik laki-laki cukup pendek.",
    answer: "母は弟の髪をかなり短くしました。",
    kana: "はははおとうとのかみをかなりみじかくしました。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("弟", "おとうと", "adik laki-laki"),
      v("髪", "かみ", "rambut"),
      v("短い", "みじかい", "pendek"),
    ],
  },
  {
    patternKey: "ku-ni-suru",
    prompt: "Tolong buat soal ini lebih mudah.",
    answer: "この問題をもっと簡単にしてください。",
    kana: "このもんだいをもっとかんたんにしてください。",
    keyVocab: [
      v("問題", "もんだい", "soal"),
      v("簡単", "かんたん", "mudah"),
    ],
  },

  // Pola 3 — N に します.
  {
    patternKey: "ni-suru",
    prompt: "Untuk minuman saya pilih teh.",
    answer: "飲み物はお茶にします。",
    kana: "のみものはおちゃにします。",
    keyVocab: [
      v("飲み物", "のみもの", "minuman"),
      v("お茶", "おちゃ", "teh"),
    ],
  },
  {
    patternKey: "ni-suru",
    prompt: "Untuk makan malam saya memilih pasta.",
    answer: "晩ご飯はパスタにしました。",
    kana: "ばんごはんはぱすたにしました。",
    keyVocab: [
      v("晩ご飯", "ばんごはん", "makan malam"),
      v("パスタ", "パスタ", "pasta"),
    ],
  },
  {
    patternKey: "ni-suru",
    prompt: "Saya memilih kamar di lantai atas.",
    answer: "上の階の部屋にしました。",
    kana: "うえのかいのへやにしました。",
    keyVocab: [
      v("上", "うえ", "atas"),
      v("階", "かい", "lantai"),
      v("部屋", "へや", "kamar"),
    ],
  },
  {
    patternKey: "ni-suru",
    prompt: "Untuk ukuran sepatu, saya pilih 26.",
    answer: "靴のサイズは26にします。",
    kana: "くつのさいずはにじゅうろくにします。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("サイズ", "サイズ", "ukuran"),
    ],
  },
  {
    patternKey: "ni-suru",
    prompt: "Untuk sarapan saya pilih nasi.",
    answer: "朝はご飯にします。",
    kana: "あさはごはんにします。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("ご飯", "ごはん", "nasi"),
    ],
  },
  {
    patternKey: "ni-suru",
    prompt: "Untuk warna bajunya, saya pilih biru.",
    answer: "服の色は青にします。",
    kana: "ふくのいろはあおにします。",
    keyVocab: [
      v("服", "ふく", "baju"),
      v("色", "いろ", "warna"),
      v("青", "あお", "biru"),
    ],
  },

  // Pola 4 — みたいに してください.
  {
    patternKey: "mitai-ni",
    prompt: "Tolong lipat kertas ini seperti bangau.",
    answer: "この紙を鶴みたいに折ってください。",
    kana: "このかみをつるみたいにおってください。",
    keyVocab: [
      v("紙", "かみ", "kertas"),
      v("鶴", "つる", "bangau"),
      v("折ります", "おります", "melipat"),
    ],
  },
  {
    patternKey: "mitai-ni",
    prompt: "Tolong susun meja seperti di katalog.",
    answer: "カタログみたいに並べてください。",
    kana: "かたろぐみたいにならべてください。",
    keyVocab: [
      v("カタログ", "カタログ", "katalog"),
      v("並べます", "ならべます", "menyusun"),
    ],
  },
  {
    patternKey: "mitai-ni",
    prompt: "Tolong buat kue ini seperti kue di toko terkenal.",
    answer: "有名な店のケーキみたいに作ってください。",
    kana: "ゆうめいなみせのけーきみたいにつくってください。",
    keyVocab: [
      v("有名", "ゆうめい", "terkenal"),
      v("店", "みせ", "toko"),
      v("ケーキ", "ケーキ", "kue"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "mitai-ni",
    prompt: "Tolong buat halaman seperti hutan kecil.",
    answer: "庭を小さな森みたいにしてください。",
    kana: "にわをちいさなもりみたいにしてください。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("小さい", "ちいさい", "kecil"),
      v("森", "もり", "hutan"),
    ],
  },
  {
    patternKey: "mitai-ni",
    prompt: "Saya ingin bisa berenang cepat seperti atlet.",
    answer: "選手みたいに速く泳ぎたいです。",
    kana: "せんしゅみたいにはやくおよぎたいです。",
    keyVocab: [
      v("選手", "せんしゅ", "atlet"),
      v("速い", "はやい", "cepat"),
      v("泳ぎます", "およぎます", "berenang"),
    ],
  },
  {
    patternKey: "mitai-ni",
    prompt: "Saya ingin menyanyi seperti penyanyi.",
    answer: "歌手みたいに歌いたいです。",
    kana: "かしゅみたいにうたいたいです。",
    keyVocab: [
      v("歌手", "かしゅ", "penyanyi"),
      v("歌います", "うたいます", "menyanyi"),
    ],
  },
];

export { questions };