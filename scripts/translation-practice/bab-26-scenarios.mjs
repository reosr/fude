// Skenario latihan terjemahan bab 26 (penjelasan dengan んです／のです).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 26,
  level: "N4",
  title: "Penjelasan dengan んです",
  patterns: [
    { key: "n-desu", label: "普通形 + んです（kata kerja dan KS-i）", grammarIndex: 0 },
    { key: "nan-desu", label: "KS-na／N + なんです", grammarIndex: 1 },
    { key: "n-desu-ga", label: "～んですが、～（membuka topik）", grammarIndex: 2 },
    { key: "dou-shita-n-desu-ka", label: "どうしたんですか", grammarIndex: 3 },
    { key: "te-itadakemasen-ka", label: "Vて いただけませんか", grammarIndex: 4 },
    { key: "tara-ii-desu-ka", label: "Kata tanya + Vたら いいですか", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — 普通形 + んです (kata kerja dan KS-i).
  {
    patternKey: "n-desu",
    prompt: "Sebenarnya saya belum makan siang.",
    answer: "まだ昼ご飯を食べていないんです。",
    kana: "まだひるごはんをたべていないんです。",
    keyVocab: [
      v("昼ご飯", "ひるごはん", "makan siang"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "n-desu",
    prompt: "Soalnya minggu lalu setiap hari sangat dingin.",
    answer: "先週は毎日とても寒かったんです。",
    kana: "せんしゅうはまいにちとてもさむかったんです。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("毎日", "まいにち", "setiap hari"),
      v("寒い", "さむい", "dingin"),
    ],
  },
  {
    patternKey: "n-desu",
    prompt: "Sebenarnya kemarin saya bertemu teman lama di department store.",
    answer: "昨日はデパートで昔の友達に会ったんです。",
    kana: "きのうはでぱーとでむかしのともだちにあったんです。",
    keyVocab: [
      v("昔", "むかし", "dahulu/lama"),
      v("友達", "ともだち", "teman"),
      v("会います", "あいます", "bertemu"),
    ],
  },
  {
    patternKey: "n-desu",
    prompt: "Sebenarnya ujian kemarin tidak sulit.",
    answer: "昨日の試験は難しくなかったんです。",
    kana: "きのうのしけんはむずかしくなかったんです。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "n-desu",
    prompt: "Soalnya kue di toko ini sangat manis.",
    answer: "この店のケーキはとても甘いんです。",
    kana: "このみせのけーきはとてもあまいんです。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("ケーキ", "ケーキ", "kue"),
      v("甘い", "あまい", "manis"),
    ],
  },

  // Pola 1 — KS-na／N + なんです.
  {
    patternKey: "nan-desu",
    prompt: "Sebenarnya dia sangat pandai berbahasa Inggris.",
    answer: "彼は英語がとても上手なんです。",
    kana: "かれはえいごがとてもじょうずなんです。",
    keyVocab: [
      v("彼", "かれ", "dia (laki-laki)"),
      v("英語", "えいご", "bahasa Inggris"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "nan-desu",
    prompt: "Sebenarnya kota ini tidak terlalu ramai.",
    answer: "この町はそんなににぎやかじゃないんです。",
    kana: "このまちはそんなににぎやかじゃないんです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("にぎやか", "にぎやか", "ramai"),
      v("そんなに", "そんなに", "tidak begitu"),
    ],
  },
  {
    patternKey: "nan-desu",
    prompt: "Soalnya dulu dia sangat pandai berenang.",
    answer: "昔は泳ぎがとても上手だったんです。",
    kana: "むかしはおよぎがとてもじょうずだったんです。",
    keyVocab: [
      v("昔", "むかし", "dahulu"),
      v("泳ぎ", "およぎ", "renang"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "nan-desu",
    prompt: "Sebenarnya kakak perempuan saya seorang perawat.",
    answer: "姉は看護師なんです。",
    kana: "あねはかんごしなんです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("看護師", "かんごし", "perawat"),
    ],
  },
  {
    patternKey: "nan-desu",
    prompt: "Sebenarnya ayah saya bukan pegawai bank.",
    answer: "父は銀行員じゃないんです。",
    kana: "ちちはぎんこういんじゃないんです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("銀行員", "ぎんこういん", "pegawai bank"),
    ],
  },

  // Pola 2 — ～んですが、～ (membuka topik).
  {
    patternKey: "n-desu-ga",
    prompt: "Saya ingin mengirim paket ke luar negeri. Berapa lama biasanya?",
    answer: "海外に荷物を送りたいんですが、どのくらいかかりますか。",
    kana: "かいがいににもつをおくりたいんですが、どのくらいかかりますか。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("荷物", "にもつ", "paket/barang"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "n-desu-ga",
    prompt: "Saya sedang mencari kamar untuk disewa. Apakah ada yang dekat stasiun?",
    answer: "部屋を探しているんですが、駅の近くにありますか。",
    kana: "へやをさがしているんですが、えきのちかくにありますか。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("探します", "さがします", "mencari"),
      v("近く", "ちかく", "dekat"),
    ],
  },
  {
    patternKey: "n-desu-ga",
    prompt: "Nama saya salah tulis di formulir ini. Apakah bisa diperbaiki?",
    answer: "この用紙に名前を間違えて書いたんですが、直していただけますか。",
    kana: "このようしになまえをまちがえてかいたんですが、なおしていただけますか。",
    keyVocab: [
      v("用紙", "ようし", "formulir/kertas"),
      v("名前", "なまえ", "nama"),
      v("間違えて", "まちがえて", "salah/keliru"),
      v("直します", "なおします", "memperbaiki"),
    ],
  },
  {
    patternKey: "n-desu-ga",
    prompt: "Saya ingin menghadiri wisuda teman. Sebaiknya membawa apa?",
    answer: "友達の卒業式に行きたいんですが、何を持って行ったらいいですか。",
    kana: "ともだちのそつぎょうしきにいきたいんですが、なにもっていったらいいですか。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("卒業式", "そつぎょうしき", "wisuda"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "n-desu-ga",
    prompt: "Saya ingin mendaftar kursus memasak. Kapan kelasnya dimulai?",
    answer: "料理教室に申し込みたいんですが、いつから始まりますか。",
    kana: "りょうりきょうしつにもうしこみたいんですが、いつからはじまりますか。",
    keyVocab: [
      v("料理教室", "りょうりきょうしつ", "kursus memasak"),
      v("申し込みます", "もうしこみます", "mendaftar"),
      v("始まります", "はじまります", "dimulai"),
    ],
  },

  // Pola 3 — どうしたんですか.
  {
    patternKey: "dou-shita-n-desu-ka",
    prompt: "Ada apa? Kamu berkeringat banyak.",
    answer: "どうしたんですか。汗をたくさんかいていますね。",
    kana: "どうしたんですか。あせをたくさんかいていますね。",
    keyVocab: [
      v("汗", "あせ", "keringat"),
      v("かきます", "かきます", "berkeringat"),
    ],
  },
  {
    patternKey: "dou-shita-n-desu-ka",
    prompt: "Ada apa? Kamu kedinginan?",
    answer: "どうしたんですか。寒そうですね。",
    kana: "どうしたんですか。さむそうですね。",
    keyVocab: [
      v("寒い", "さむい", "dingin"),
      v("そう", "そう", "terlihat/sepertinya"),
    ],
  },
  {
    patternKey: "dou-shita-n-desu-ka",
    prompt: "Ada apa? Wajahmu terlihat sangat mengantuk.",
    answer: "どうしたんですか。とても眠そうな顔をしていますね。",
    kana: "どうしたんですか。とてもねむそうなかおをしていますね。",
    keyVocab: [
      v("眠い", "ねむい", "mengantuk"),
      v("顔", "かお", "wajah"),
    ],
  },
  {
    patternKey: "dou-shita-n-desu-ka",
    prompt: "Ada apa? Semua orang panik.",
    answer: "どうしたんですか。みんなが慌てていますよ。",
    kana: "どうしたんですか。みんながあわてていますよ。",
    keyVocab: [
      v("みんな", "みんな", "semua orang"),
      v("慌てます", "あわてます", "panik"),
    ],
  },
  {
    patternKey: "dou-shita-n-desu-ka",
    prompt: "Ada apa? Apakah terjadi sesuatu di tempat kerja?",
    answer: "どうしたんですか。職場で何かあったんですか。",
    kana: "どうしたんですか。しょくばでなにかあったんですか。",
    keyVocab: [
      v("職場", "しょくば", "tempat kerja"),
      v("何か", "なにか", "sesuatu"),
      v("あります", "あります", "ada/terjadi"),
    ],
  },

  // Pola 4 — Vて いただけませんか.
  {
    patternKey: "te-itadakemasen-ka",
    prompt: "Permisi, bisakah Anda menunjukkan lokasi hotel ini di peta?",
    answer: "すみません、このホテルの場所を地図で教えていただけませんか。",
    kana: "すみません、このほてるのばしょをちずでおしえていただけませんか。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("場所", "ばしょ", "lokasi"),
      v("地図", "ちず", "peta"),
      v("教えます", "おしえます", "menunjukkan/mengajari"),
    ],
  },
  {
    patternKey: "te-itadakemasen-ka",
    prompt: "Bisakah Anda mengambilkan garam itu?",
    answer: "あの塩を取っていただけませんか。",
    kana: "あのしおをとっていただけませんか。",
    keyVocab: [
      v("塩", "しお", "garam"),
      v("取ります", "とります", "mengambil"),
    ],
  },
  {
    patternKey: "te-itadakemasen-ka",
    prompt: "Bisakah Anda menunggu sebentar di sini?",
    answer: "ここで少し待っていただけませんか。",
    kana: "ここですこしまっていただけませんか。",
    keyVocab: [
      v("少し", "すこし", "sebentar/sedikit"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },
  {
    patternKey: "te-itadakemasen-ka",
    prompt: "Bisakah Anda mengukur suhu badan saya?",
    answer: "熱を測っていただけませんか。",
    kana: "ねつをはかっていただけませんか。",
    keyVocab: [
      v("熱", "ねつ", "demam/suhu badan"),
      v("測ります", "はかります", "mengukur"),
    ],
  },
  {
    patternKey: "te-itadakemasen-ka",
    prompt: "Bisakah Anda meminjamkan payung sebentar?",
    answer: "少し傘を貸していただけませんか。",
    kana: "すこしかさをかしていただけませんか。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("貸します", "かします", "meminjamkan"),
    ],
  },

  // Pola 5 — Kata tanya + Vたら いいですか.
  {
    patternKey: "tara-ii-desu-ka",
    prompt: "Jam berapa sebaiknya saya menelepon ke kantor?",
    answer: "何時に会社に電話したらいいですか。",
    kana: "なんじにかいしゃにでんわしたらいいですか。",
    keyVocab: [
      v("何時", "なんじ", "jam berapa"),
      v("会社", "かいしゃ", "kantor"),
      v("電話", "でんわ", "telepon"),
    ],
  },
  {
    patternKey: "tara-ii-desu-ka",
    prompt: "Hadiah ulang tahun untuk ibu sebaiknya apa?",
    answer: "母の誕生日に何をあげたらいいですか。",
    kana: "ははのたんじょうびになにをあげたらいいですか。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("誕生日", "たんじょうび", "ulang tahun"),
      v("あげます", "あげます", "memberi"),
    ],
  },
  {
    patternKey: "tara-ii-desu-ka",
    prompt: "Untuk pergi ke kuil ini, sebaiknya turun di stasiun mana?",
    answer: "このお寺へ行くには、どの駅で降りたらいいですか。",
    kana: "このおてらへいくには、どのえきでおりたらいいですか。",
    keyVocab: [
      v("お寺", "おてら", "kuil"),
      v("駅", "えき", "stasiun"),
      v("降ります", "おります", "turun"),
    ],
  },
  {
    patternKey: "tara-ii-desu-ka",
    prompt: "Sebelum tidur sebaiknya saya minum apa?",
    answer: "寝る前に何を飲んだらいいですか。",
    kana: "ねるまえになにをのんだらいいですか。",
    keyVocab: [
      v("寝ます", "ねます", "tidur"),
      v("前に", "まえに", "sebelum"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "tara-ii-desu-ka",
    prompt: "Formulir ini sebaiknya saya kirim kepada siapa?",
    answer: "この書類は誰に出したらいいですか。",
    kana: "このしょるいはだれにだしたらいいですか。",
    keyVocab: [
      v("書類", "しょるい", "dokumen/formulir"),
      v("誰", "だれ", "siapa"),
      v("出します", "だします", "mengirim/menyerahkan"),
    ],
  },
];

export { questions };