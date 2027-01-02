// Skenario latihan terjemahan bab 46 (tahapan tindakan, baru saja, dugaan kuat).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 46,
  level: "N4",
  title: "Tahapan Tindakan, Baru Saja, dan Dugaan Kuat",
  patterns: [
    { key: "tokoro", label: "V辞書形／ている／た + ところです", grammarIndex: 0 },
    { key: "bakari", label: "Vた + ばかりです", grammarIndex: 1 },
    { key: "hazu", label: "普通形 + はずです", grammarIndex: 2 },
    { key: "hazu-ga-arimasen", label: "普通形 + はずがありません", grammarIndex: 3 },
    { key: "wake", label: "普通形 + わけです／わけではありません", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — ところです.
  {
    patternKey: "tokoro",
    prompt: "Tepat sekarang kelas akan segera berakhir.",
    answer: "ちょうど今、授業が終わるところです。",
    kana: "ちょうどいま、じゅぎょうがおわるところです。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("授業", "じゅぎょう", "kelas"),
      v("終わります", "おわります", "berakhir"),
    ],
  },
  {
    patternKey: "tokoro",
    prompt: "Adik laki-laki saya sekarang sedang mengerjakan PR di kamar.",
    answer: "弟は今、部屋で宿題をしているところです。",
    kana: "おとうとはいま、へやでしゅくだいをしているところです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("部屋", "へや", "kamar"),
      v("宿題", "しゅくだい", "pekerjaan rumah"),
    ],
  },
  {
    patternKey: "tokoro",
    prompt: "Sekarang saya hendak berangkat menuju stasiun.",
    answer: "これから駅へ向かうところです。",
    kana: "これからえきへむかうところです。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("向かいます", "むかいます", "menuju"),
    ],
  },
  {
    patternKey: "tokoro",
    prompt: "Ibu sekarang baru saja pergi berbelanja.",
    answer: "母は今、買い物に出かけたところです。",
    kana: "はははいま、かいものにでかけたところです。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("買い物", "かいもの", "belanja"),
      v("出かけます", "でかけます", "pergi keluar"),
    ],
  },
  {
    patternKey: "tokoro",
    prompt: "Baru saja paket kiriman tiba.",
    answer: "たった今、宅配便が届いたところです。",
    kana: "たったいま、たくはいびんがとどいたところです。",
    keyVocab: [
      v("宅配便", "たくはいびん", "paket kiriman"),
      v("届きます", "とどきます", "tiba"),
    ],
  },
  {
    patternKey: "tokoro",
    prompt: "Saya sedang mandi sekarang.",
    answer: "ちょうどシャワーを浴びているところです。",
    kana: "ちょうどしゃわーをあびているところです。",
    keyVocab: [
      v("シャワー", "シャワー", "shower"),
      v("浴びます", "あびます", "mandi"),
    ],
  },

  // Pola 1 — たばかりです.
  {
    patternKey: "bakari",
    prompt: "Minggu lalu saya baru saja membeli komputer baru.",
    answer: "先週、新しいパソコンを買ったばかりです。",
    kana: "せんしゅう、あたらしいぱそこんをかったばかりです。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("新しい", "あたらしい", "baru"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "bakari",
    prompt: "Saya baru saja mulai pekerjaan ini, jadi belum terbiasa.",
    answer: "この仕事を始めたばかりで、まだ慣れていません。",
    kana: "このしごとをはじめたばかりで、まだなれていません。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("始めます", "はじめます", "memulai"),
      v("慣れます", "なれます", "terbiasa"),
    ],
  },
  {
    patternKey: "bakari",
    prompt: "Karena baru saja makan camilan, sekarang saya tidak ingin makan apa-apa.",
    answer: "さっきおやつを食べたばかりなので、今は何もいりません。",
    kana: "さっきおやつをたべたばかりなので、いまはなにもいりません。",
    keyVocab: [
      v("おやつ", "おやつ", "camilan"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "bakari",
    prompt: "Adik laki-laki saya memelihara anak anjing yang baru lahir tahun lalu.",
    answer: "弟は去年生まれたばかりの子犬を飼っています。",
    kana: "おとうとはきょねんうまれたばかりのこいぬをかっています。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("去年", "きょねん", "tahun lalu"),
      v("子犬", "こいぬ", "anak anjing"),
    ],
  },
  {
    patternKey: "bakari",
    prompt: "Karena baru saja pindah, saya belum punya perabot.",
    answer: "引っ越したばかりなので、まだ家具がありません。",
    kana: "ひっこしたばかりなので、まだかぐがありません。",
    keyVocab: [
      v("引っ越します", "ひっこします", "pindah"),
      v("家具", "かぐ", "perabot"),
    ],
  },
  {
    patternKey: "bakari",
    prompt: "Padahal baru saja membeli ponsel baru, sudah rusak.",
    answer: "新しい携帯を買ったばかりなのに、もう壊れました。",
    kana: "あたらしいけいたいをかったばかりなのに、もうこわれました。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("買います", "かいます", "membeli"),
      v("壊れます", "こわれます", "rusak"),
    ],
  },

  // Pola 2 — はずです.
  {
    patternKey: "hazu",
    prompt: "Dia seharusnya datang ke rapat hari ini.",
    answer: "彼女は今日の会議に来るはずです。",
    kana: "かのじょはきょうのかいぎにくるはずです。",
    keyVocab: [
      v("彼女", "かのじょ", "dia perempuan"),
      v("今日", "きょう", "hari ini"),
      v("会議", "かいぎ", "rapat"),
    ],
  },
  {
    patternKey: "hazu",
    prompt: "Hotel ini seharusnya dekat dari stasiun.",
    answer: "このホテルは駅から近いはずです。",
    kana: "このほてるはえきからちかいはずです。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("駅", "えき", "stasiun"),
      v("近い", "ちかい", "dekat"),
    ],
  },
  {
    patternKey: "hazu",
    prompt: "Barang semurah itu seharusnya kualitasnya buruk.",
    answer: "そんなに安い商品は品質が悪いはずです。",
    kana: "そんなにやすいしょうひんはひんしつがわるいはずです。",
    keyVocab: [
      v("安い", "やすい", "murah"),
      v("商品", "しょうひん", "barang"),
      v("品質", "ひんしつ", "kualitas"),
    ],
  },
  {
    patternKey: "hazu",
    prompt: "Dia seharusnya menepati janji.",
    answer: "彼は約束を守るはずです。",
    kana: "かれはやくそくをまもるはずです。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("約束", "やくそく", "janji"),
      v("守ります", "まもります", "menepati"),
    ],
  },
  {
    patternKey: "hazu",
    prompt: "Kalau minum obat ini, seharusnya cepat sembuh.",
    answer: "この薬を飲めば、すぐ元気になるはずです。",
    kana: "このくすりをのめば、すぐげんきになるはずです。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("飲みます", "のみます", "minum"),
      v("元気", "げんき", "sehat"),
    ],
  },
  {
    patternKey: "hazu",
    prompt: "Kunci ruang rapat seharusnya ada di resepsionis.",
    answer: "会議室の鍵は受付にあるはずです。",
    kana: "かいぎしつのかぎはうけつけにあるはずです。",
    keyVocab: [
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("鍵", "かぎ", "kunci"),
      v("受付", "うけつけ", "resepsionis"),
    ],
  },

  // Pola 3 — はずがありません.
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin dia yang sudah berlatih keras kalah.",
    answer: "あんなに練習した彼が負けるはずがありません。",
    kana: "あんなにれんしゅうしたかれがまけるはずがありません。",
    keyVocab: [
      v("練習", "れんしゅう", "latihan"),
      v("彼", "かれ", "dia laki-laki"),
      v("負けます", "まけます", "kalah"),
    ],
  },
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin soal ini sulit.",
    answer: "この問題が難しいはずがありません。",
    kana: "このもんだいがむずかしいはずがありません。",
    keyVocab: [
      v("問題", "もんだい", "soal"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin perusahaan ternama punya gaji semurah itu.",
    answer: "有名な会社がそんな安い給料のはずがありません。",
    kana: "ゆうめいなかいしゃがそんなやすいきゅうりょうのはずがありません。",
    keyVocab: [
      v("有名", "ゆうめい", "ternama"),
      v("会社", "かいしゃ", "perusahaan"),
      v("給料", "きゅうりょう", "gaji"),
    ],
  },
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin dia melupakan urusan sepenting itu.",
    answer: "彼女がそんな大切な用事を忘れるはずがありません。",
    kana: "かのじょがそんなたいせつなようじをわすれるはずがありません。",
    keyVocab: [
      v("彼女", "かのじょ", "dia perempuan"),
      v("大切", "たいせつ", "penting"),
      v("用事", "ようじ", "urusan"),
      v("忘れます", "わすれます", "melupakan"),
    ],
  },
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin mahasiswa yang belajar setiap hari gagal dalam ujian.",
    answer: "毎日勉強している学生が試験に落ちるはずがありません。",
    kana: "まいにちべんきょうしているがくせいがしけんにおちるはずがありません。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("勉強", "べんきょう", "belajar"),
      v("学生", "がくせい", "mahasiswa"),
      v("試験", "しけん", "ujian"),
    ],
  },
  {
    patternKey: "hazu-ga-arimasen",
    prompt: "Tidak mungkin peta ini salah.",
    answer: "この地図が間違っているはずがありません。",
    kana: "このちずがまちがっているはずがありません。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("間違い", "まちがい", "kesalahan"),
    ],
  },

  // Pola 4 — わけです／わけではありません.
  {
    patternKey: "wake",
    prompt: "Ternyata dia sudah tiga tahun hidup sendiri. Pantas saja jago memasak.",
    answer: "彼は三年間一人で暮らしているんですね。料理が得意なわけです。",
    kana: "かれはさんねんかんひとりでくらしているんですね。りょうりがとくいなわけです。",
    keyVocab: [
      v("三年間", "さんねんかん", "tiga tahun"),
      v("一人", "ひとり", "sendiri"),
      v("得意", "とくい", "jago"),
    ],
  },
  {
    patternKey: "wake",
    prompt: "Ternyata restoran ini selalu antre. Pantas saja populer.",
    answer: "この店はいつも行列ができていますね。人気があるわけです。",
    kana: "このみせはいつもぎょうれつができていますね。にんきがあるわけです。",
    keyVocab: [
      v("店", "みせ", "restoran"),
      v("行列", "ぎょうれつ", "antrean"),
      v("人気", "にんき", "kepopuleran"),
    ],
  },
  {
    patternKey: "wake",
    prompt: "Dia terlambat karena kereta berhenti akibat kecelakaan.",
    answer: "彼が遅刻したのは、電車が事故で止まったわけです。",
    kana: "かれがちこくしたのは、でんしゃがじこでとまったわけです。",
    keyVocab: [
      v("遅刻", "ちこく", "terlambat"),
      v("電車", "でんしゃ", "kereta"),
      v("事故", "じこ", "kecelakaan"),
    ],
  },
  {
    patternKey: "wake",
    prompt: "Mahal bukan berarti kualitasnya bagus.",
    answer: "値段が高いからといって、品質がいいわけではありません。",
    kana: "ねだんがたかいからといって、ひんしつがいいわけではありません。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("高い", "たかい", "mahal"),
      v("品質", "ひんしつ", "kualitas"),
    ],
  },
  {
    patternKey: "wake",
    prompt: "Bisa berbicara bahasa Jepang bukan berarti bisa menulis kanji.",
    answer: "日本語が話せるからといって、漢字が書けるわけではありません。",
    kana: "にほんごがはなせるからといって、かんじがかけるわけではありません。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("漢字", "かんじ", "kanji"),
      v("書けます", "かけます", "bisa menulis"),
    ],
  },
  {
    patternKey: "wake",
    prompt: "Ternyata dia mendapatkan hadiah dalam lomba. Pantas saja sangat senang.",
    answer: "彼はコンテストで賞をもらったんですね。大喜びなわけです。",
    kana: "かれはこんてすとでしょうをもらったんですね。おおよろこびなわけです。",
    keyVocab: [
      v("コンテスト", "コンテスト", "lomba"),
      v("賞", "しょう", "hadiah"),
      v("大喜び", "おおよろこび", "sangat senang"),
    ],
  },
];

export { questions };