// Skenario latihan terjemahan bab 88 (N3 Bunpou 38).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 88,
  level: "N3",
  title: "N3 Bunpou 38: Ungkapan Lanjutan, Partikel, dan Adverbia",
  patterns: [
    { key: "nado-nanka", label: "～など／なんか／なんて", grammarIndex: 0 },
    { key: "tokorode", label: "ところで", grammarIndex: 1 },
    { key: "mottomo", label: "もっとも", grammarIndex: 2 },
    { key: "soretomo", label: "それとも", grammarIndex: 3 },
    { key: "tsumari", label: "つまり", grammarIndex: 4 },
    { key: "masaka", label: "まさか", grammarIndex: 5 },
    { key: "marude", label: "まるで", grammarIndex: 6 },
    { key: "tsui", label: "つい", grammarIndex: 7 },
  ],
};

const questions = [
  // Pola 0 — など／なんか／なんて.
  {
    patternKey: "nado-nanka",
    prompt: "Akhir pekan saya menghabiskan waktu santai di rumah sambil membaca buku dan sebagainya.",
    answer: "週末は本など読みながら家でゆっくり過ごした。",
    kana: "しゅうまつはほんなどよみながらいえでゆっくりすごした。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("過ごす", "すごす", "menghabiskan waktu"),
    ],
  },
  {
    patternKey: "nado-nanka",
    prompt: "Barang semahal ini, saya tidak berniat membelinya.",
    answer: "こんな高いものなんか、買うつもりはない。",
    kana: "こんなたかいものなんか、かうつもりはない。",
    keyVocab: [
      v("高い", "たかい", "mahal"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "nado-nanka",
    prompt: "Leluconnya sama sekali tidak lucu.",
    answer: "彼の冗談なんて全然おかしくない。",
    kana: "かれのじょうだんなんてぜんぜんおかしくない。",
    keyVocab: [
      v("冗談", "じょうだん", "lelucon"),
      v("全然", "ぜんぜん", "sama sekali"),
    ],
  },
  {
    patternKey: "nado-nanka",
    prompt: "Saya tidak menyangka akan salah pada soal sesederhana ini.",
    answer: "こんな簡単な問題、間違えるなどとは思わなかった。",
    kana: "こんなかんたんなもんだい、まちがえるなどとはおもわなかった。",
    keyVocab: [
      v("簡単", "かんたん", "sederhana"),
      v("間違える", "まちがえる", "salah"),
    ],
  },
  {
    patternKey: "nado-nanka",
    prompt: "Liburan musim panas ini saya tidak pergi jalan-jalan, tapi berniat bekerja part-time.",
    answer: "夏休みは旅行なんか行かずに、アルバイトをするつもりだ。",
    kana: "なつやすみはりょこうなんかいかずに、あるばいとをするつもりだ。",
    keyVocab: [
      v("旅行", "りょこう", "jalan-jalan"),
      v("アルバイト", "アルバイト", "kerja part-time"),
    ],
  },

  // Pola 1 — ところで.
  {
    patternKey: "tokorode",
    prompt: "Omong-omong, bagaimana kelanjutan dokumen yang saya minta minggu lalu?",
    answer: "ところで、先週頼んだ書類はどうなりましたか。",
    kana: "ところで、せんしゅうたのんだしょるいはどうなりましたか。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("書類", "しょるい", "dokumen"),
    ],
  },
  {
    patternKey: "tokorode",
    prompt: "Ngomong-ngomong, apakah di dekat sini ada tempat parkir yang murah?",
    answer: "ところで、この近くに安い駐車場はありますか。",
    kana: "ところで、このちかくにやすいちゅうしゃじょうはありますか。",
    keyVocab: [
      v("近く", "ちかく", "dekat"),
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
    ],
  },
  {
    patternKey: "tokorode",
    prompt: "Omong-omong, apakah Anda tahu hasil pertandingan tempo hari?",
    answer: "ところで、先日の試合の結果、知っていますか。",
    kana: "ところで、せんじつのしあいのけっか、しっていますか。",
    keyVocab: [
      v("試合", "しあい", "pertandingan"),
      v("結果", "けっか", "hasil"),
    ],
  },
  {
    patternKey: "tokorode",
    prompt: "Ngomong-ngomong, bagaimana pekerjaan part-time barumu?",
    answer: "ところで、新しいアルバイトはどうですか。",
    kana: "ところで、あたらしいあるばいとはどうですか。",
    keyVocab: [
      v("新しい", "あたらしい", "baru"),
      v("アルバイト", "アルバイト", "kerja part-time"),
    ],
  },
  {
    patternKey: "tokorode",
    prompt: "Omong-omong, apakah rencana hanami sudah diputuskan?",
    answer: "ところで、花見の計画はもう決まったんですか。",
    kana: "ところで、はなみのけいかくはもうきまったんですか。",
    keyVocab: [
      v("花見", "はなみ", "hanami"),
      v("計画", "けいかく", "rencana"),
    ],
  },

  // Pola 2 — もっとも.
  {
    patternKey: "mottomo",
    prompt: "Saya akan menerima pekerjaan ini. Walaupun begitu, asalkan syaratnya cocok.",
    answer: "この仕事は引き受けます。もっとも、条件が合えばの話ですが。",
    kana: "このしごとはひきうけます。もっとも、じょうけんがあえばのはなしですが。",
    keyVocab: [
      v("引き受ける", "ひきうける", "menerima"),
      v("条件", "じょうけん", "syarat"),
    ],
  },
  {
    patternKey: "mottomo",
    prompt: "Saya setuju dengan pendapat itu. Namun, saya ingin penjelasan yang lebih konkret.",
    answer: "その意見に賛成です。もっとも、もう少し具体的な説明がほしいですが。",
    kana: "そのいけんにさんせいです。もっとも、もうすこしぐたいてきなせつめいがほしいですが。",
    keyVocab: [
      v("意見", "いけん", "pendapat"),
      v("具体的", "ぐたいてき", "konkret"),
    ],
  },
  {
    patternKey: "mottomo",
    prompt: "Wajar saja kalau dia khawatir.",
    answer: "彼女が心配するのももっともだ。",
    kana: "かのじょがしんぱいするのももっともだ。",
    keyVocab: [
      v("心配", "しんぱい", "khawatir"),
      v("彼女", "かのじょ", "dia (perempuan)"),
    ],
  },
  {
    patternKey: "mottomo",
    prompt: "Aplikasi ini praktis. Walaupun begitu, banyak iklannya jadi kekurangan.",
    answer: "このアプリは便利だ。もっとも、広告が多いのが難点だが。",
    kana: "このあぷりはべんりだ。もっとも、こうこくがおおいのがなんてんだが。",
    keyVocab: [
      v("便利", "べんり", "praktis"),
      v("広告", "こうこく", "iklan"),
    ],
  },
  {
    patternKey: "mottomo",
    prompt: "Wajar saja marah karena ketinggalan kereta terakhir.",
    answer: "終電を逃して怒るのももっともだ。",
    kana: "しゅうでんをのがしておこるのももっともだ。",
    keyVocab: [
      v("終電", "しゅうでん", "kereta terakhir"),
      v("怒る", "おこる", "marah"),
    ],
  },

  // Pola 3 — それとも.
  {
    patternKey: "soretomo",
    prompt: "Apakah dokumen ini dicetak, atau dikirim dalam bentuk data?",
    answer: "この資料は印刷しますか、それともデータで送りますか。",
    kana: "このしりょうはいんさつしますか、それともでーたでおくりますか。",
    keyVocab: [
      v("資料", "しりょう", "dokumen"),
      v("印刷", "いんさつ", "mencetak"),
    ],
  },
  {
    patternKey: "soretomo",
    prompt: "Pesta besok mau makanan Jepang atau makanan Barat?",
    answer: "明日のパーティーは和食にしますか、それとも洋食にしますか。",
    kana: "あしたのぱーてぃーはわしょくにしますか、それともようしょくにしますか。",
    keyVocab: [
      v("和食", "わしょく", "makanan Jepang"),
      v("洋食", "ようしょく", "makanan Barat"),
    ],
  },
  {
    patternKey: "soretomo",
    prompt: "Kalau belajar ke luar negeri, mau ke Jepang atau negara lain?",
    answer: "留学するなら、日本に行きますか、それとも他の国にしますか。",
    kana: "りゅうがくするなら、にほんにいきますか、それともほかのくににしますか。",
    keyVocab: [
      v("留学", "りゅうがく", "belajar di luar negeri"),
      v("他の", "ほかの", "lain"),
    ],
  },
  {
    patternKey: "soretomo",
    prompt: "Formulir diambil di loket atau diunduh lewat internet?",
    answer: "申込書は窓口で受け取りますか、それともネットでダウンロードしますか。",
    kana: "もうしこみしょはまどぐちでうけとりますか、それともねっとでだうんろーどしますか。",
    keyVocab: [
      v("窓口", "まどぐち", "loket"),
      v("受け取る", "うけとる", "menerima"),
    ],
  },
  {
    patternKey: "soretomo",
    prompt: "Tasnya mau hitam atau cokelat?",
    answer: "かばんは黒にしますか、それとも茶色にしますか。",
    kana: "かばんはくろにしますか、それともちゃいろにしますか。",
    keyVocab: [
      v("黒", "くろ", "hitam"),
      v("茶色", "ちゃいろ", "cokelat"),
    ],
  },

  // Pola 4 — つまり.
  {
    patternKey: "tsumari",
    prompt: "Jadi intinya, semua biaya ditanggung perusahaan?",
    answer: "つまり、費用は全部会社が出すということですか。",
    kana: "つまり、ひようはぜんぶかいしゃがだすということですか。",
    keyVocab: [
      v("費用", "ひよう", "biaya"),
      v("会社", "かいしゃ", "perusahaan"),
    ],
  },
  {
    patternKey: "tsumari",
    prompt: "Dia masih sembilan belas tahun. Dengan kata lain, belum boleh minum alkohol.",
    answer: "彼はまだ十九歳だ。つまり、お酒は飲めないということだ。",
    kana: "かれはまだじゅうきゅうさいだ。つまり、おさけはのめないということだ。",
    keyVocab: [
      v("十九歳", "じゅうきゅうさい", "sembilan belas tahun"),
      v("お酒", "おさけ", "alkohol"),
    ],
  },
  {
    patternKey: "tsumari",
    prompt: "Toko ini tutup hari Minggu. Dengan kata lain, hari ini tidak buka.",
    answer: "この店は日曜が休みだ。つまり、今日は開いていない。",
    kana: "このみせはにちようがやすみだ。つまり、きょうはあいていない。",
    keyVocab: [
      v("日曜", "にちよう", "hari Minggu"),
      v("休み", "やすみ", "libur"),
    ],
  },
  {
    patternKey: "tsumari",
    prompt: "Dengan kata lain, sejak awal memang salah paham saya.",
    answer: "つまり、最初から私の勘違いだったというわけだ。",
    kana: "つまり、さいしょからわたしのかんちがいだったというわけだ。",
    keyVocab: [
      v("最初", "さいしょ", "awal"),
      v("勘違い", "かんちがい", "salah paham"),
    ],
  },
  {
    patternKey: "tsumari",
    prompt: "Dia belajar bahasa Jepang tiga jam sehari. Intinya, dia cukup serius.",
    answer: "彼は毎日日本語を三時間勉強している。つまり、かなり真剣だ。",
    kana: "かれはまいにちにほんごをさんじかんべんきょうしている。つまり、かなりしんけんだ。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("真剣", "しんけん", "serius"),
    ],
  },

  // Pola 5 — まさか.
  {
    patternKey: "masaka",
    prompt: "Tidak menyangka akan selesai secepat itu.",
    answer: "まさか、あんなに早く終わるとは思わなかった。",
    kana: "まさか、あんなにはやくおわるとはおもわなかった。",
    keyVocab: [
      v("早く", "はやく", "cepat"),
      v("終わる", "おわる", "selesai"),
    ],
  },
  {
    patternKey: "masaka",
    prompt: "Masa lotre menang, ya?",
    answer: "まさか、宝くじが当たるとはね。",
    kana: "まさか、たからくじがあたるとはね。",
    keyVocab: [
      v("宝くじ", "たからくじ", "lotre"),
      v("当たる", "あたる", "menang"),
    ],
  },
  {
    patternKey: "masaka",
    prompt: "Masa akan turun salju sebanyak ini?",
    answer: "まさか、こんなに雪が降るとは。",
    kana: "まさか、こんなにゆきがふるとは。",
    keyVocab: [
      v("雪", "ゆき", "salju"),
      v("降る", "ふる", "turun"),
    ],
  },
  {
    patternKey: "masaka",
    prompt: "Tidak menyangka saya meninggalkan dompet di rumah.",
    answer: "まさか、財布を家に忘れてくるとは。",
    kana: "まさか、さいふをいえにわすれてくるとは。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },
  {
    patternKey: "masaka",
    prompt: "Tidak menyangka hari ini tenggat.",
    answer: "まさか、今日が締め切りだとは思わなかった。",
    kana: "まさか、きょうがしめきりだとはおもわなかった。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("締め切り", "しめきり", "tenggat"),
    ],
  },

  // Pola 6 — まるで.
  {
    patternKey: "marude",
    prompt: "Suaranya seperti penyanyi.",
    answer: "彼女の声はまるで歌手のようだ。",
    kana: "かのじょのこえはまるでかしゅのようだ。",
    keyVocab: [
      v("声", "こえ", "suara"),
      v("歌手", "かしゅ", "penyanyi"),
    ],
  },
  {
    patternKey: "marude",
    prompt: "Masakan ini seperti daging asli.",
    answer: "この料理はまるで本物の肉みたいだ。",
    kana: "このりょうりはまるでほんもののにくみたいだ。",
    keyVocab: [
      v("料理", "りょうり", "masakan"),
      v("本物", "ほんもの", "asli"),
    ],
  },
  {
    patternKey: "marude",
    prompt: "Dia bersikap seolah-olah tidak tahu apa-apa.",
    answer: "彼はまるで何も知らないかのように振る舞った。",
    kana: "かれはまるでなにもしらないかのようにふるまった。",
    keyVocab: [
      v("知る", "しる", "tahu"),
      v("振る舞う", "ふるまう", "bersikap"),
    ],
  },
  {
    patternKey: "marude",
    prompt: "Turun salju, kota seperti dunia putih.",
    answer: "雪が降っていて、町はまるで白い世界のようだ。",
    kana: "ゆきがふっていて、まちはまるでしろいせかいのようだ。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("世界", "せかい", "dunia"),
    ],
  },
  {
    patternKey: "marude",
    prompt: "Seolah-olah waktu berhenti.",
    answer: "まるで時間が止まったかのようだった。",
    kana: "まるでじかんがとまったかのようだった。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("止まる", "とまる", "berhenti"),
    ],
  },

  // Pola 7 — つい.
  {
    patternKey: "tsui",
    prompt: "Karena enak, tanpa sadar saya menambah makan.",
    answer: "美味しかったので、ついおかわりをしてしまった。",
    kana: "おいしかったので、ついおかわりをしてしまった。",
    keyVocab: [
      v("おかわり", "おかわり", "tambah makan"),
      v("美味しい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "tsui",
    prompt: "Di dalam kereta tanpa sadar saya tertidur.",
    answer: "電車の中でつい居眠りをしてしまった。",
    kana: "でんしゃのなかでついいねむりをしてしまった。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("居眠り", "いねむり", "tertidur"),
    ],
  },
  {
    patternKey: "tsui",
    prompt: "Karena sibuk, tanpa sadar saya lupa membalas.",
    answer: "忙しくて、つい返事を忘れてしまった。",
    kana: "いそがしくて、ついへんじをわすれてしまった。",
    keyVocab: [
      v("返事", "へんじ", "balasan"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },
  {
    patternKey: "tsui",
    prompt: "Karena lelah, tanpa sadar saya jadi emosional.",
    answer: "疲れていて、つい感情的になってしまった。",
    kana: "つかれていて、ついかんじょうてきになってしまった。",
    keyVocab: [
      v("疲れる", "つかれる", "lelah"),
      v("感情的", "かんじょうてき", "emosional"),
    ],
  },
  {
    patternKey: "tsui",
    prompt: "Ceritanya lucu, tanpa sadar saya tertawa.",
    answer: "彼の話が面白くて、つい笑ってしまった。",
    kana: "かれのはなしがおもしろくて、ついわらってしまった。",
    keyVocab: [
      v("面白い", "おもしろい", "lucu"),
      v("笑う", "わらう", "tertawa"),
    ],
  },
];

export { questions };