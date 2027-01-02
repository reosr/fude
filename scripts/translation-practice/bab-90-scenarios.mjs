// Skenario latihan terjemahan bab 90 (N3 Bunpou 40).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 90,
  level: "N3",
  title: "N3 Bunpou 40: Ungkapan Waktu dan Penegasan Lanjutan",
  patterns: [
    { key: "somosomo", label: "そもそも", grammarIndex: 0 },
    { key: "ittai", label: "いったい", grammarIndex: 1 },
    { key: "hotondo", label: "ほとんど", grammarIndex: 2 },
    { key: "mattaku", label: "まったく", grammarIndex: 3 },
    { key: "hitomazu", label: "ひとまず", grammarIndex: 4 },
    { key: "arakajime", label: "あらかじめ", grammarIndex: 5 },
    { key: "aratamete", label: "あらためて", grammarIndex: 6 },
    { key: "aete", label: "あえて", grammarIndex: 7 },
  ],
};

const questions = [
  // Pola 0 — そもそも.
  {
    patternKey: "somosomo",
    prompt: "Sejak awal, waktu keberangkatan salah.",
    answer: "そもそも、出発の時間が間違っていた。",
    kana: "そもそも、しゅっぱつのじかんがまちがっていた。",
    keyVocab: [
      v("出発", "しゅっぱつ", "keberangkatan"),
      v("間違う", "まちがう", "salah"),
    ],
  },
  {
    patternKey: "somosomo",
    prompt: "Dari awal, dia tidak punya kualifikasi itu.",
    answer: "そもそも、彼にはその資格がない。",
    kana: "そもそも、かれにはそのしかくがない。",
    keyVocab: [
      v("資格", "しかく", "kualifikasi"),
      v("彼", "かれ", "dia (laki-laki)"),
    ],
  },
  {
    patternKey: "somosomo",
    prompt: "Sebenarnya, kenapa memilih pekerjaan ini?",
    answer: "そもそも、なぜこの仕事を選んだのですか。",
    kana: "そもそも、なぜこのしごとをえらんだのですか。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("選ぶ", "えらぶ", "memilih"),
    ],
  },
  {
    patternKey: "somosomo",
    prompt: "Sejak awal, masalahnya memang tidak ada cukup waktu.",
    answer: "そもそも、そんなに時間がないのが問題だ。",
    kana: "そもそも、そんなにじかんがないのがもんだいだ。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("問題", "もんだい", "masalah"),
    ],
  },
  {
    patternKey: "somosomo",
    prompt: "Dari awal, saya tidak mendengar dia akan datang.",
    answer: "そもそも、彼が来ると聞いていなかった。",
    kana: "そもそも、かれがくるときいていなかった。",
    keyVocab: [
      v("来る", "くる", "datang"),
      v("聞く", "きく", "mendengar"),
    ],
  },

  // Pola 1 — いったい.
  {
    patternKey: "ittai",
    prompt: "Apa sih yang terjadi?",
    answer: "いったい、何が起きたんですか。",
    kana: "いったい、なにがおきたんですか。",
    keyVocab: [
      v("何", "なに", "apa"),
      v("起きる", "おきる", "terjadi"),
    ],
  },
  {
    patternKey: "ittai",
    prompt: "Saya ingin tahu siapa sih yang memberitahumu cerita itu.",
    answer: "いったい、その話は誰から聞いたのか知りたい。",
    kana: "いったい、そのはなしはだれからきいたのかしりたい。",
    keyVocab: [
      v("話", "はなし", "cerita"),
      v("誰", "だれ", "siapa"),
    ],
  },
  {
    patternKey: "ittai",
    prompt: "Barang ini sebenarnya mau dikirim ke mana, ya?",
    answer: "いったい、この荷物はどこへ届けるんだろうか。",
    kana: "いったい、このにもつはどこへとどけるんだろうか。",
    keyVocab: [
      v("荷物", "にもつ", "barang"),
      v("届ける", "とどける", "mengirim"),
    ],
  },
  {
    patternKey: "ittai",
    prompt: "Apa sih yang dia marahi?",
    answer: "いったい、彼は何を怒っているんだろう。",
    kana: "いったい、かれはなにをおこっているんだろう。",
    keyVocab: [
      v("怒る", "おこる", "marah"),
      v("何", "なに", "apa"),
    ],
  },
  {
    patternKey: "ittai",
    prompt: "Mesin itu sebenarnya berapa harganya?",
    answer: "いったい、その機械はいくらだったんですか。",
    kana: "いったい、そのきかいはいくらだったんですか。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("いくら", "いくら", "berapa"),
    ],
  },

  // Pola 2 — ほとんど.
  {
    patternKey: "hotondo",
    prompt: "Di stasiun ini hampir tidak ada orang.",
    answer: "この駅はほとんど人がいなかった。",
    kana: "このえきはほとんどひとがいなかった。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("人", "ひと", "orang"),
    ],
  },
  {
    patternKey: "hotondo",
    prompt: "Pekerjaan hampir beres.",
    answer: "仕事はほとんど片付いた。",
    kana: "しごとはほとんどかたづいた。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("片付く", "かたづく", "beres"),
    ],
  },
  {
    patternKey: "hotondo",
    prompt: "Hampir semua toko sudah tutup.",
    answer: "ほとんどの店がもう閉まっていた。",
    kana: "ほとんどのみせがもうしまっていた。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("閉まる", "しまる", "tutup"),
    ],
  },
  {
    patternKey: "hotondo",
    prompt: "Saya hampir tidak bisa memahami apa yang dia katakan.",
    answer: "彼の言うことはほとんど理解できなかった。",
    kana: "かれのいうことはほとんどりかいできなかった。",
    keyVocab: [
      v("理解", "りかい", "memahami"),
      v("言う", "いう", "berkata"),
    ],
  },
  {
    patternKey: "hotondo",
    prompt: "Dalam perjalanan ini saya hampir menghabiskan semua uang.",
    answer: "この旅行でほとんどお金を使ってしまった。",
    kana: "このりょこうでほとんどおかねをつかってしまった。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("お金", "おかね", "uang"),
    ],
  },

  // Pola 3 — まったく.
  {
    patternKey: "mattaku",
    prompt: "Ini cerita yang sama sekali tidak ada hubungannya dengan saya.",
    answer: "私にはまったく関係のない話だ。",
    kana: "わたしにはまったくかんけいのないはなしだ。",
    keyVocab: [
      v("関係", "かんけい", "hubungan"),
      v("話", "はなし", "cerita"),
    ],
  },
  {
    patternKey: "mattaku",
    prompt: "Benar-benar, mengulangi kesalahan yang sama terus.",
    answer: "まったく、同じ失敗を繰り返すものだ。",
    kana: "まったく、おなじしっぱいをくりかえすものだ。",
    keyVocab: [
      v("失敗", "しっぱい", "kesalahan"),
      v("繰り返す", "くりかえす", "mengulangi"),
    ],
  },
  {
    patternKey: "mattaku",
    prompt: "Musik ini sama sekali tidak menyentuh hati.",
    answer: "この音楽はまったく心に響かなかった。",
    kana: "このおんがくはまったくこころにひびかなかった。",
    keyVocab: [
      v("音楽", "おんがく", "musik"),
      v("心", "こころ", "hati"),
    ],
  },
  {
    patternKey: "mattaku",
    prompt: "Alasan dia juga benar-benar wajar.",
    answer: "彼女の言い分もまったくもっともだ。",
    kana: "かのじょのいいぶんもまったくもっともだ。",
    keyVocab: [
      v("言い分", "いいぶん", "alasan"),
      v("彼女", "かのじょ", "dia (perempuan)"),
    ],
  },
  {
    patternKey: "mattaku",
    prompt: "Saya sama sekali tidak tahu hal seperti itu.",
    answer: "そんなことはまったく知らなかった。",
    kana: "そんなことはまったくしらなかった。",
    keyVocab: [
      v("知る", "しる", "tahu"),
      v("そんな", "そんな", "seperti itu"),
    ],
  },

  // Pola 4 — ひとまず.
  {
    patternKey: "hitomazu",
    prompt: "Karena hujan deras, untuk sementara mari kembali ke hotel.",
    answer: "大雨なので、ひとまずホテルに戻ろう。",
    kana: "おおあめなので、ひとまずほてるにもどろう。",
    keyVocab: [
      v("大雨", "おおあめ", "hujan deras"),
      v("戻る", "もどる", "kembali"),
    ],
  },
  {
    patternKey: "hitomazu",
    prompt: "Untuk sementara saya beli dulu barang-barang yang diperlukan.",
    answer: "ひとまず必要なものを買ってくる。",
    kana: "ひとまずひつようなものをかってくる。",
    keyVocab: [
      v("必要", "ひつよう", "perlu"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "hitomazu",
    prompt: "Untuk saat ini izinkan saya mengucapkan terima kasih.",
    answer: "ひとまずお礼を言わせてください。",
    kana: "ひとまずおれいをいわせてください。",
    keyVocab: [
      v("お礼", "おれい", "terima kasih"),
      v("言う", "いう", "mengucapkan"),
    ],
  },
  {
    patternKey: "hitomazu",
    prompt: "Untuk sementara mari coba ajukan rencana ini.",
    answer: "ひとまずこの案を提出してみよう。",
    kana: "ひとまずこのあんをていしゅつしてみよう。",
    keyVocab: [
      v("案", "あん", "rencana"),
      v("提出", "ていしゅつ", "mengajukan"),
    ],
  },
  {
    patternKey: "hitomazu",
    prompt: "Detailnya nanti dibicarakan, untuk sementara tenanglah.",
    answer: "詳しいことは後で話すので、ひとまず安心してください。",
    kana: "くわしいことはあとではなすので、ひとまずあんしんしてください。",
    keyVocab: [
      v("後で", "あとで", "nanti"),
      v("安心", "あんしん", "tenang"),
    ],
  },

  // Pola 5 — あらかじめ.
  {
    patternKey: "arakajime",
    prompt: "Saya sudah memastikan jadwal terlebih dahulu.",
    answer: "あらかじめ日程を確認しておきました。",
    kana: "あらかじめにっていをかくにんしておきました。",
    keyVocab: [
      v("日程", "にってい", "jadwal"),
      v("確認", "かくにん", "memastikan"),
    ],
  },
  {
    patternKey: "arakajime",
    prompt: "Kalau bahan dipotong dulu sebelumnya, memasak jadi cepat.",
    answer: "あらかじめ材料を切っておくと、料理が早い。",
    kana: "あらかじめざいりょうをきっておくと、りょうりがはやい。",
    keyVocab: [
      v("材料", "ざいりょう", "bahan"),
      v("切る", "きる", "memotong"),
    ],
  },
  {
    patternKey: "arakajime",
    prompt: "Tolong siapkan dokumen yang diperlukan terlebih dahulu.",
    answer: "必要な書類はあらかじめ用意しておいてください。",
    kana: "ひつようなしょるいはあらかじめよういしておいてください。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("用意", "ようい", "menyiapkan"),
    ],
  },
  {
    patternKey: "arakajime",
    prompt: "Saya memesan hotel dulu sebelum pergi.",
    answer: "あらかじめホテルを予約してから行った。",
    kana: "あらかじめほてるをよやくしてからいった。",
    keyVocab: [
      v("予約", "よやく", "memesan"),
      v("行く", "いく", "pergi"),
    ],
  },
  {
    patternKey: "arakajime",
    prompt: "Untuk rapat besok, saya kumpulkan pendapat terlebih dahulu.",
    answer: "明日の会議であらかじめ意見をまとめておく。",
    kana: "あしたのかいぎであらかじめいけんをまとめておく。",
    keyVocab: [
      v("会議", "かいぎ", "rapat"),
      v("意見", "いけん", "pendapat"),
    ],
  },

  // Pola 6 — あらためて.
  {
    patternKey: "aratamete",
    prompt: "Minggu depan saya akan berkunjung memberi salam sekali lagi.",
    answer: "来週、あらためてご挨拶に伺います。",
    kana: "らいしゅう、あらためてごあいさつにうかがいます。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("挨拶", "あいさつ", "salam"),
    ],
  },
  {
    patternKey: "aratamete",
    prompt: "Kalau dilihat sekali lagi, lukisan ini sangat indah.",
    answer: "あらためて見ると、この絵はとてもきれいだ。",
    kana: "あらためてみると、このえはとてもきれいだ。",
    keyVocab: [
      v("見る", "みる", "melihat"),
      v("絵", "え", "lukisan"),
    ],
  },
  {
    patternKey: "aratamete",
    prompt: "Setelah mendengar ceritanya, saya menyadari kesalahan sendiri lagi.",
    answer: "彼の話を聞いて、あらためて自分の間違いに気づいた。",
    kana: "かれのはなしをきいて、あらためてじぶんのまちがいにきづいた。",
    keyVocab: [
      v("間違い", "まちがい", "kesalahan"),
      v("気づく", "きづく", "menyadari"),
    ],
  },
  {
    patternKey: "aratamete",
    prompt: "Masalah ini perlu ditinjau ulang.",
    answer: "この件はあらためて検討する必要がある。",
    kana: "このけんはあらためてけんとうするひつようがある。",
    keyVocab: [
      v("件", "けん", "masalah/hal"),
      v("検討", "けんとう", "meninjau"),
    ],
  },
  {
    patternKey: "aratamete",
    prompt: "Penyebab kecelakaan menjadi harus diperiksa ulang.",
    answer: "事故の原因をあらためて調べることになった。",
    kana: "じこのげんいんをあらためてしらべることになった。",
    keyVocab: [
      v("事故", "じこ", "kecelakaan"),
      v("原因", "げんいん", "penyebab"),
    ],
  },

  // Pola 7 — あえて.
  {
    patternKey: "aete",
    prompt: "Saya berani menantang soal sulit.",
    answer: "あえて難しい問題に挑戦した。",
    kana: "あえてむずかしいもんだいにちょうせんした。",
    keyVocab: [
      v("難しい", "むずかしい", "sulit"),
      v("挑戦", "ちょうせん", "menantang"),
    ],
  },
  {
    patternKey: "aete",
    prompt: "Dia sengaja meninggalkan tempat itu.",
    answer: "彼はあえてその場を離れた。",
    kana: "かれはあえてそのばをはなれた。",
    keyVocab: [
      v("場", "ば", "tempat"),
      v("離れる", "はなれる", "meninggalkan"),
    ],
  },
  {
    patternKey: "aete",
    prompt: "Kalau boleh berterus terang, strategi itu berbahaya.",
    answer: "あえて言わせてもらえば、その作戦は危ない。",
    kana: "あえていわせてもらえば、そのさくせんはあぶない。",
    keyVocab: [
      v("作戦", "さくせん", "strategi"),
      v("危ない", "あぶない", "berbahaya"),
    ],
  },
  {
    patternKey: "aete",
    prompt: "Dia dengan berani pergi bepergian sendirian.",
    answer: "彼女はあえて一人で旅に出た。",
    kana: "かのじょはあえてひとりでたびにでた。",
    keyVocab: [
      v("一人", "ひとり", "sendirian"),
      v("旅", "たび", "perjalanan"),
    ],
  },
  {
    patternKey: "aete",
    prompt: "Tidak ada yang setuju, tapi saya berani mengusulkan.",
    answer: "誰も賛成しないが、あえて提案したい。",
    kana: "だれもさんせいしないが、あえてていあんしたい。",
    keyVocab: [
      v("賛成", "さんせい", "setuju"),
      v("提案", "ていあん", "mengusulkan"),
    ],
  },
];

export { questions };