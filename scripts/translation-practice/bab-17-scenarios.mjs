// Skenario latihan terjemahan bab 17 (bentuk nai: larangan dan kewajiban).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 17,
  level: "N5",
  title: "Bentuk Nai: Larangan dan Kewajiban",
  patterns: [
    { key: "naide-kudasai", label: "Vないでください", grammarIndex: 0 },
    { key: "nakereba-narimasen", label: "Vなければなりません", grammarIndex: 1 },
    { key: "nakutemo-ii-desu", label: "Vなくてもいいです", grammarIndex: 2 },
    { key: "n-wa-toritate", label: "N は（取り立て・対比）", grammarIndex: 3 },
    { key: "made-ni", label: "までに（batas waktu）", grammarIndex: 4 },
    { key: "naide-tanpa", label: "Pengayaan: Vないで（tanpa melakukan V）", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — Vないでください.
  {
    patternKey: "naide-kudasai",
    prompt: "Tolong jangan makan di dalam gedung ini.",
    answer: "この建物の中で食べないでください。",
    kana: "このたてもののなかでたべないでください。",
    keyVocab: [
      v("建物", "たてもの", "gedung"),
      v("中", "なか", "dalam"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "naide-kudasai",
    prompt: "Tolong jangan menaruh barang bawaan di sana.",
    answer: "あそこに荷物を置かないでください。",
    kana: "あそこにもつをおかないでください。",
    keyVocab: [
      v("荷物", "にもつ", "barang bawaan"),
      v("置きます", "おきます", "menaruh/menempatkan"),
    ],
  },
  {
    patternKey: "naide-kudasai",
    prompt: "Tolong jangan berlari di lorong.",
    answer: "廊下を走らないでください。",
    kana: "ろうかをはしらないでください。",
    keyVocab: [
      v("廊下", "ろうか", "lorong"),
      v("走ります", "はしります", "berlari"),
    ],
  },
  {
    patternKey: "naide-kudasai",
    prompt: "Tolong jangan menggunakan payung saya.",
    answer: "私の傘を使わないでください。",
    kana: "わたしのかさをつかわないでください。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("使います", "つかいます", "menggunakan"),
    ],
  },
  {
    patternKey: "naide-kudasai",
    prompt: "Tolong jangan memberitahukan nomor telepon ini.",
    answer: "この電話番号を教えないでください。",
    kana: "このでんわばんごうをおしえないでください。",
    keyVocab: [
      v("電話番号", "でんわばんごう", "nomor telepon"),
      v("教えます", "おしえます", "memberitahukan"),
    ],
  },

  // Pola 1 — Vなければなりません.
  {
    patternKey: "nakereba-narimasen",
    prompt: "Saya harus mengerjakan PR paling lambat besok.",
    answer: "明日までに宿題をしなければなりません。",
    kana: "あしたまでにしゅくだいをしなければなりません。",
    keyVocab: [
      v("宿題", "しゅくだい", "PR"),
      v("しなければなりません", "しなければなりません", "harus melakukan"),
    ],
  },
  {
    patternKey: "nakereba-narimasen",
    prompt: "Setiap hari Minggu saya harus pergi bekerja.",
    answer: "毎週日曜日は仕事へ行かなければなりません。",
    kana: "まいしゅうにちようびはしごとへいかなければなりません。",
    keyVocab: [
      v("毎週", "まいしゅう", "setiap minggu"),
      v("日曜日", "にちようび", "hari Minggu"),
      v("仕事", "しごと", "pekerjaan"),
    ],
  },
  {
    patternKey: "nakereba-narimasen",
    prompt: "Setiap hari saya harus mengulang pelajaran di rumah.",
    answer: "毎日家で復習しなければなりません。",
    kana: "まいにちいえでふくしゅうしなければなりません。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("復習", "ふくしゅう", "mengulang pelajaran"),
    ],
  },
  {
    patternKey: "nakereba-narimasen",
    prompt: "Saya harus pergi ke stasiun paling lambat jam tujuh besok pagi.",
    answer: "明日の朝七時までに駅へ行かなければなりません。",
    kana: "あしたのあさしちじまでにえきへいかなければなりません。",
    keyVocab: [
      v("明日の朝", "あしたのあさ", "besok pagi"),
      v("七時", "しちじ", "jam tujuh"),
      v("駅", "えき", "stasiun"),
    ],
  },
  {
    patternKey: "nakereba-narimasen",
    prompt: "Setiap hari saya harus memberi makan anjing.",
    answer: "毎日犬にえさをやらなければなりません。",
    kana: "まいにちいぬにえさをやらなければなりません。",
    keyVocab: [
      v("犬", "いぬ", "anjing"),
      v("えさ", "えさ", "pakan"),
      v("やります", "やります", "memberi"),
    ],
  },

  // Pola 2 — Vなくてもいいです.
  {
    patternKey: "nakutemo-ii-desu",
    prompt: "Hari ini tidak perlu mandi.",
    answer: "今日はお風呂に入らなくてもいいです。",
    kana: "きょうはおふろにはいらなくてもいいです。",
    keyVocab: [
      v("お風呂", "おふろ", "bak mandi/mandi"),
      v("入ります", "はいります", "masuk/berendam"),
    ],
  },
  {
    patternKey: "nakutemo-ii-desu",
    prompt: "Laporannya tidak perlu dikumpulkan besok.",
    answer: "レポートは明日出さなくてもいいです。",
    kana: "れぽーとはあしたださなくてもいいです。",
    keyVocab: [
      v("レポート", "レポート", "laporan"),
      v("出します", "だします", "menyerahkan/mengumpulkan"),
    ],
  },
  {
    patternKey: "nakutemo-ii-desu",
    prompt: "Akhir pekan tidak perlu bangun pagi.",
    answer: "週末は早起きしなくてもいいです。",
    kana: "しゅうまつははやおきしなくてもいいです。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("早起き", "はやおき", "bangun pagi"),
    ],
  },
  {
    patternKey: "nakutemo-ii-desu",
    prompt: "Soal ini tidak perlu dijawab.",
    answer: "この問題は答えなくてもいいです。",
    kana: "このもんだいはこたえなくてもいいです。",
    keyVocab: [
      v("問題", "もんだい", "soal"),
      v("答えます", "こたえます", "menjawab"),
    ],
  },
  {
    patternKey: "nakutemo-ii-desu",
    prompt: "Tidak perlu pergi terburu-buru.",
    answer: "急いで行かなくてもいいです。",
    kana: "いそいでいかなくてもいいです。",
    keyVocab: [
      v("急ぎます", "いそぎます", "bergegas"),
      v("行きます", "いきます", "pergi"),
    ],
  },

  // Pola 3 — N は（取り立て・対比）.
  {
    patternKey: "n-wa-toritate",
    prompt: "Ayah saya tidak minum alkohol, tetapi merokok.",
    answer: "父はお酒は飲みませんが、たばこは吸います。",
    kana: "ちちはおさけはのみませんが、たばこはすいます。",
    keyVocab: [
      v("お酒", "おさけ", "alkohol/minuman keras"),
      v("たばこ", "たばこ", "rokok"),
      v("吸います", "すいます", "menghisap/merokok"),
    ],
  },
  {
    patternKey: "n-wa-toritate",
    prompt: "Di toko ini ramennya enak, tetapi kari-nya tidak enak.",
    answer: "この店はラーメンはおいしいですが、カレーはおいしくないです。",
    kana: "このみせはらーめんはおいしいですが、かれーはおいしくないです。",
    keyVocab: [
      v("ラーメン", "ラーメン", "ramen"),
      v("カレー", "カレー", "kari"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "n-wa-toritate",
    prompt: "Hari Minggu saya bersih-bersih, tetapi tidak mencuci pakaian.",
    answer: "日曜日は掃除しますが、洗濯はしません。",
    kana: "にちようびはそうじしますが、せんたくはしません。",
    keyVocab: [
      v("掃除", "そうじ", "bersih-bersih"),
      v("洗濯", "せんたく", "mencuci pakaian"),
    ],
  },
  {
    patternKey: "n-wa-toritate",
    prompt: "Ibu tidak minum alkohol, tetapi suka makanan manis.",
    answer: "母はお酒は飲みませんが、甘いものは好きです。",
    kana: "はははおさけはのみませんが、あまいものはすきです。",
    keyVocab: [
      v("甘い", "あまい", "manis"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "n-wa-toritate",
    prompt: "Saya jarang menonton TV, tetapi sering menonton film.",
    answer: "テレビはあまり見ませんが、映画はよく見ます。",
    kana: "てれびはあまりみませんが、えいがはよくみます。",
    keyVocab: [
      v("テレビ", "テレビ", "TV"),
      v("あまり", "あまり", "tidak terlalu/jarang"),
      v("映画", "えいが", "film"),
    ],
  },

  // Pola 4 — までに.
  {
    patternKey: "made-ni",
    prompt: "Tolong selesaikan PR paling lambat hari Rabu.",
    answer: "水曜日までに宿題を終わらせてください。",
    kana: "すいようびまでにしゅくだいをおわらせてください。",
    accepted: ["しゅくだいをすいようびまでにおわらせてください。"],
    keyVocab: [
      v("水曜日", "すいようび", "hari Rabu"),
      v("宿題", "しゅくだい", "PR"),
      v("終わらせます", "おわらせます", "menyelesaikan"),
    ],
  },
  {
    patternKey: "made-ni",
    prompt: "Tolong telepon paling lambat besok sore.",
    answer: "明日の夕方までに電話してください。",
    kana: "あしたのゆうがたまでにでんわしてください。",
    keyVocab: [
      v("夕方", "ゆうがた", "sore"),
      v("電話", "でんわ", "telepon"),
    ],
  },
  {
    patternKey: "made-ni",
    prompt: "Tolong bayar sewa paling lambat tanggal sepuluh bulan depan.",
    answer: "来月の十日までに家賃を払ってください。",
    kana: "らいげつのとおかまでにやちんをはらってください。",
    accepted: ["やちんをらいげつのとおかまでにはらってください。"],
    keyVocab: [
      v("来月", "らいげつ", "bulan depan"),
      v("十日", "とおか", "tanggal sepuluh"),
      v("家賃", "やちん", "sewa rumah"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "made-ni",
    prompt: "Tolong periksa dokumen ini paling lambat hari Kamis.",
    answer: "木曜日までにこの書類を確認してください。",
    kana: "もくようびまでにこのしょるいをかくにんしてください。",
    accepted: ["このしょるいをもくようびまでにかくにんしてください。"],
    keyVocab: [
      v("木曜日", "もくようび", "hari Kamis"),
      v("書類", "しょるい", "dokumen"),
      v("確認", "かくにん", "pemeriksaan/konfirmasi"),
    ],
  },
  {
    patternKey: "made-ni",
    prompt: "Tolong ajukan visa paling lambat hari Jumat minggu depan.",
    answer: "来週の金曜日までにビザを申し込んでください。",
    kana: "らいしゅうのきんようびまでにびざをもうしこんでください。",
    accepted: ["びざをらいしゅうのきんようびまでにもうしこんでください。"],
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("金曜日", "きんようび", "hari Jumat"),
      v("ビザ", "ビザ", "visa"),
      v("申し込みます", "もうしこみます", "mendaftar/mengajukan"),
    ],
  },

  // Pola 5 — Vないで (tanpa melakukan V).
  {
    patternKey: "naide-tanpa",
    prompt: "Saya pergi keluar tanpa membawa payung.",
    answer: "傘を持たないで、出かけました。",
    kana: "かさをもたないで、でかけました。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("持ちます", "もちます", "membawa"),
      v("出かけます", "でかけます", "pergi keluar"),
    ],
  },
  {
    patternKey: "naide-tanpa",
    prompt: "Saya tidur tanpa menyalakan AC.",
    answer: "エアコンをつけないで、寝ました。",
    kana: "えあこんをつけないで、ねました。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("つけます", "つけます", "menyalakan"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "naide-tanpa",
    prompt: "Saya keluar kamar tanpa berkata apa-apa.",
    answer: "何も言わないで、部屋を出ました。",
    kana: "なにもいわないで、へやをでました。",
    keyVocab: [
      v("何も", "なにも", "apa-apa pun"),
      v("言います", "いいます", "berkata"),
      v("部屋", "へや", "kamar"),
    ],
  },
  {
    patternKey: "naide-tanpa",
    prompt: "Saya keluar rumah tanpa mengunci pintu.",
    answer: "鍵をかけないで、家を出ました。",
    kana: "かぎをかけないで、いえをでました。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("かけます", "かけます", "mengunci"),
      v("家", "いえ", "rumah"),
    ],
  },
  {
    patternKey: "naide-tanpa",
    prompt: "Saya mengerjakan PR tanpa menonton TV.",
    answer: "テレビを見ないで、宿題をしました。",
    kana: "てれびをみないで、しゅくだいをしました。",
    keyVocab: [
      v("テレビ", "テレビ", "TV"),
      v("宿題", "しゅくだい", "PR"),
    ],
  },
];

export { questions };