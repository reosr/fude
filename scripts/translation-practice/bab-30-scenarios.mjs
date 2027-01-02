// Skenario latihan terjemahan bab 30 (persiapan dan tindakan yang dibiarkan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 30,
  level: "N5",
  title: "Persiapan dan Tindakan yang Dibiarkan",
  patterns: [
    { key: "ga-te-arimasu", label: "N が Vて あります", grammarIndex: 0 },
    { key: "wa-te-arimasu", label: "N は Vて あります", grammarIndex: 1 },
    { key: "te-okimasu-junbi", label: "Vて おきます（persiapan）", grammarIndex: 2 },
    { key: "te-okimasu-joutai", label: "Vて おきます（membiarkan keadaan）", grammarIndex: 3 },
    { key: "mada", label: "まだ + kalimat positif／negatif", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — N が Vて あります.
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di papan pengumuman sekolah sudah tertempel pengumuman festival.",
    answer: "学校の掲示板に祭りのお知らせが貼ってあります。",
    kana: "がっこうのけいじばんにまつりのおしらせがはってあります。",
    keyVocab: [
      v("掲示板", "けいじばん", "papan pengumuman"),
      v("祭り", "まつり", "festival"),
      v("お知らせ", "おしらせ", "pengumuman"),
      v("貼ります", "はります", "menempel"),
    ],
  },
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di rak sudah disusun buku-buku baru.",
    answer: "棚に新しい本が並べてあります。",
    kana: "たなにあたらしいほんがならべてあります。",
    keyVocab: [
      v("棚", "たな", "rak"),
      v("並べます", "ならべます", "menyusun"),
    ],
  },
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di dinding kamar sudah digantung kalender besar.",
    answer: "部屋の壁に大きいカレンダーが掛けてあります。",
    kana: "へやのかべにおおきいかれんだーがかけてあります。",
    keyVocab: [
      v("壁", "かべ", "dinding"),
      v("カレンダー", "カレンダー", "kalender"),
      v("掛けます", "かけます", "menggantung"),
    ],
  },
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di pojok ruangan sudah diletakkan vas bunga.",
    answer: "部屋の隅に花瓶が置いてあります。",
    kana: "へやのすみにかびんがおいてあります。",
    keyVocab: [
      v("隅", "すみ", "pojok"),
      v("花瓶", "かびん", "vas bunga"),
      v("置きます", "おきます", "meletakkan"),
    ],
  },
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di dapur sudah diletakkan sayur-sayuran segar.",
    answer: "台所に新鮮な野菜が置いてあります。",
    kana: "だいどころにしんせんなやさいがおいてあります。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("新鮮", "しんせん", "segar"),
      v("野菜", "やさい", "sayur"),
      v("置きます", "おきます", "meletakkan"),
    ],
  },
  {
    patternKey: "ga-te-arimasu",
    prompt: "Di laci sudah disimpan surat-surat penting.",
    answer: "引き出しに大切な手紙がしまってあります。",
    kana: "ひきだしにたいせつなてがみがしまってあります。",
    keyVocab: [
      v("引き出し", "ひきだし", "laci"),
      v("大切", "たいせつ", "penting"),
      v("手紙", "てがみ", "surat"),
      v("しまいます", "しまいます", "menyimpan"),
    ],
  },

  // Pola 1 — N は Vて あります.
  {
    patternKey: "wa-te-arimasu",
    prompt: "Jendela kamar sudah dibuka.",
    answer: "部屋の窓は開けてあります。",
    kana: "へやのまどはあけてあります。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "wa-te-arimasu",
    prompt: "AC-nya sudah dinyalakan.",
    answer: "エアコンはつけてあります。",
    kana: "えあこんはつけてあります。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("つけます", "つけます", "menyalakan"),
    ],
  },
  {
    patternKey: "wa-te-arimasu",
    prompt: "Tiket sudah saya simpan di dalam tas.",
    answer: "チケットは鞄の中にしまってあります。",
    kana: "ちけっとはかばんのなかにしまってあります。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("鞄", "かばん", "tas"),
    ],
  },
  {
    patternKey: "wa-te-arimasu",
    prompt: "Pintu sudah dikunci.",
    answer: "ドアは鍵がかけてあります。",
    kana: "どあはかぎがかけてあります。",
    keyVocab: [
      v("ドア", "ドア", "pintu"),
      v("鍵", "かぎ", "kunci"),
      v("かけます", "かけます", "mengunci"),
    ],
  },
  {
    patternKey: "wa-te-arimasu",
    prompt: "Uang sudah saya masukkan ke dompet.",
    answer: "お金は財布に入れてあります。",
    kana: "おかねはさいふにはいれてあります。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("入れます", "いれます", "memasukkan"),
    ],
  },
  {
    patternKey: "wa-te-arimasu",
    prompt: "Makanan sudah disiapkan di dapur.",
    answer: "食べ物は台所に用意してあります。",
    kana: "たべものはだいどころによういしてあります。",
    keyVocab: [
      v("食べ物", "たべもの", "makanan"),
      v("用意", "ようい", "menyiapkan"),
    ],
  },

  // Pola 2 — Vて おきます (persiapan).
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Sebelum pergi ke Jepang, saya akan sedikit belajar bahasa Jepang.",
    answer: "日本へ行く前に、日本語を少し勉強しておきます。",
    kana: "にほんへいくまえに、にほんごをすこしべんきょうしておきます。",
    keyVocab: [
      v("前に", "まえに", "sebelum"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Besok ada ujian, jadi malam ini saya akan mengulang pelajaran.",
    answer: "明日試験があるから、今夜復習しておきます。",
    kana: "あしたしけんがあるから、こんやふくしゅうしておきます。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("今夜", "こんや", "malam ini"),
      v("復習", "ふくしゅう", "mengulang pelajaran"),
    ],
  },
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Tadi malam saya sudah mengepak barang.",
    answer: "ゆうべ荷造りをしておきました。",
    kana: "ゆうべにづくりをしておきました。",
    keyVocab: [
      v("ゆうべ", "ゆうべ", "tadi malam"),
      v("荷造り", "にづくり", "mengepak barang"),
    ],
  },
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Kue ini akan saya simpan untuk adik perempuan.",
    answer: "このケーキは妹のために取っておきます。",
    kana: "このけーきはいもうとのためにとっておきます。",
    keyVocab: [
      v("ケーキ", "ケーキ", "kue"),
      v("妹", "いもうと", "adik perempuan"),
      v("取っておきます", "とっておきます", "menyimpan"),
    ],
  },
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Sebelum memasak, saya akan memeriksa bahannya terlebih dahulu.",
    answer: "料理を作る前に、材料を確認しておきます。",
    kana: "りょうりをつくるまえに、ざいりょうをかくにんしておきます。",
    keyVocab: [
      v("材料", "ざいりょう", "bahan"),
      v("確認", "かくにん", "memeriksa/memastikan"),
    ],
  },
  {
    patternKey: "te-okimasu-junbi",
    prompt: "Karena besok libur, saya memilih untuk tidak memasang alarm.",
    answer: "明日は休みだから、アラームをかけないでおきます。",
    kana: "あしたはやすみだから、あらーむをかけないでおきます。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("アラーム", "アラーム", "alarm"),
      v("かけます", "かけます", "memasang"),
    ],
  },

  // Pola 3 — Vて おきます (membiarkan keadaan).
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Karena kamar masih gelap, tolong biarkan lampunya tetap menyala.",
    answer: "部屋がまだ暗いから、電気はつけておいてください。",
    kana: "へやがまだくらいから、でんきはつけておいてください。",
    keyVocab: [
      v("暗い", "くらい", "gelap"),
      v("電気", "でんき", "lampu/listrik"),
      v("つけます", "つけます", "menyalakan"),
    ],
  },
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Tolong biarkan buku itu tetap di atas meja.",
    answer: "その本は机の上に置いておいてください。",
    kana: "そのほんはつくえのうえにおいておいてください。",
    keyVocab: [
      v("机", "つくえ", "meja"),
      v("置きます", "おきます", "meletakkan"),
    ],
  },
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Karena akan dipakai nanti, tolong biarkan kursi itu tetap di koridor.",
    answer: "後で使うから、椅子は廊下に出しておいてください。",
    kana: "あとでつかうから、いすはろうかにだしておいてください。",
    keyVocab: [
      v("後で", "あとで", "nanti"),
      v("椅子", "いす", "kursi"),
      v("廊下", "ろうか", "koridor"),
      v("出します", "だします", "mengeluarkan"),
    ],
  },
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Karena hujan, tolong biarkan jendela tetap tertutup.",
    answer: "雨が降っているから、窓は閉めておいてください。",
    kana: "あめがふっているから、まどはしめておいてください。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("閉めます", "しめます", "menutup"),
    ],
  },
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Dokumen itu masih akan dipakai, jadi biarkan saja seperti itu.",
    answer: "その書類はまだ使うから、そのままでいいですよ。",
    kana: "そのしょるいはまだつかうから、そのままでいいですよ。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("そのまま", "そのまま", "seperti itu"),
    ],
  },
  {
    patternKey: "te-okimasu-joutai",
    prompt: "Karena adik masih tidur, biarkan pintu kamar tertutup.",
    answer: "妹がまだ寝ているから、部屋のドアは閉めておいてください。",
    kana: "いもうとがまだねているから、へやのどあはしめておいてください。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("寝ます", "ねます", "tidur"),
      v("閉めます", "しめます", "menutup"),
    ],
  },

  // Pola 4 — まだ.
  {
    patternKey: "mada",
    prompt: "Masih ada waktu, jadi ayo minum kopi dulu.",
    answer: "まだ時間があるから、コーヒーを飲みましょう。",
    kana: "まだじかんがあるから、こーひーをのみましょう。",
    keyVocab: [
      v("まだ", "まだ", "masih"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Sejak pagi hujan belum berhenti.",
    answer: "朝からまだ雨が降っています。",
    kana: "あさからあめはまだふっています。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("降ります", "ふります", "turun (hujan)"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Taman bermain itu masih ramai sampai malam.",
    answer: "公園は夜までまだにぎやかです。",
    kana: "こうえんはよるまでまだにぎやかです。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("夜", "よる", "malam"),
      v("にぎやか", "にぎやか", "ramai"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Saya belum membeli hadiah untuk ibu.",
    answer: "母へのプレゼントをまだ買っていません。",
    kana: "ははへのぷれぜんとをまだかっていません。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("プレゼント", "プレゼント", "hadiah"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Karena masih ada sisa uang, saya tidak perlu menarik tabungan.",
    answer: "まだお金が残っているから、貯金を下ろさなくてもいいです。",
    kana: "まだおかねがのこっているから、ちょきんをおろさなくてもいいです。",
    keyVocab: [
      v("残ります", "のこります", "tersisa"),
      v("貯金", "ちょきん", "tabungan"),
      v("下ろします", "おろします", "menarik (uang)"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Sampai sekarang saya belum pernah melihat salju.",
    answer: "今まで雪をまだ見たことがありません。",
    kana: "いままでゆきをまだみたことがありません。",
    keyVocab: [
      v("今まで", "いままで", "sampai sekarang"),
      v("雪", "ゆき", "salju"),
      v("見たことがあります", "みたことがあります", "pernah melihat"),
    ],
  },
];

export { questions };