// Skenario latihan terjemahan bab 39 (alasan dan pertentangan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 39,
  level: "N4",
  title: "Alasan dan Pertentangan",
  patterns: [
    { key: "te-riyuu", label: "Vて／Vなくて", grammarIndex: 0 },
    { key: "ks-kute", label: "KS くて／で／Nで", grammarIndex: 1 },
    { key: "node", label: "普通形 + ので", grammarIndex: 2 },
  ],
};

const questions = [
  // Pola 0 — Vて／Vなくて.
  {
    patternKey: "te-riyuu",
    prompt: "Karena mendengar lagu favorit, saya menjadi semangat.",
    answer: "好きな歌を聞いて、元気になりました。",
    kana: "すきなうたをきいて、げんきになりました。",
    keyVocab: [
      v("好き", "すき", "suka"),
      v("歌", "うた", "lagu"),
      v("聞きます", "ききます", "mendengar"),
      v("元気", "げんき", "semangat"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena bertemu teman lama di stasiun, saya sangat terkejut.",
    answer: "駅で昔の友達に会って、びっくりしました。",
    kana: "えきでむかしのともだちにあって、びっくりしました。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("昔", "むかし", "dahulu/lama"),
      v("友達", "ともだち", "teman"),
      v("びっくりします", "びっくりします", "terkejut"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena tidak membawa ponsel, saya tidak bisa menghubungi keluarga.",
    answer: "携帯を持っていなくて、家族に連絡できませんでした。",
    kana: "けいたいをもっていなくて、かぞくにれんらくできませんでした。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("持ちます", "もちます", "membawa"),
      v("家族", "かぞく", "keluarga"),
      v("連絡", "れんらく", "menghubungi"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena tidak punya waktu, saya tidak bisa membantu adik.",
    answer: "時間がなくて、弟を手伝えませんでした。",
    kana: "じかんがなくて、おとうとをてつだえませんでした。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("弟", "おとうと", "adik laki-laki"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena tidak bisa membaca huruf kecil, saya memakai kacamata.",
    answer: "小さい字が読めなくて、眼鏡をかけました。",
    kana: "ちいさいじがよめなくて、めがねをかけました。",
    keyVocab: [
      v("小さい", "ちいさい", "kecil"),
      v("字", "じ", "huruf"),
      v("読めます", "よめます", "bisa membaca"),
      v("眼鏡", "めがね", "kacamata"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena taksi tidak datang, kami menunggu di hotel.",
    answer: "タクシーが来なくて、ホテルで待っていました。",
    kana: "たくしーがこなくて、ほてるでまっていました。",
    keyVocab: [
      v("タクシー", "タクシー", "taksi"),
      v("来ます", "きます", "datang"),
      v("ホテル", "ホテル", "hotel"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena lupa membawa dompet, saya meminjam uang teman.",
    answer: "財布を忘れて、友達にお金を借りました。",
    kana: "さいふをわすれて、ともだちにおかねをかりました。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("忘れます", "わすれます", "lupa"),
      v("お金", "おかね", "uang"),
      v("借ります", "かります", "meminjam"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena tersesat, saya bertanya kepada polisi.",
    answer: "道に迷って、警察に道を聞きました。",
    kana: "みちにまよって、けいさつにみちをききました。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("迷います", "まよいます", "tersesat"),
      v("警察", "けいさつ", "polisi"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena tidak lolos ujian, dia kecewa.",
    answer: "試験に合格できなくて、彼はがっかりしました。",
    kana: "しけんにごうかくできなくて、かれはがっかりしました。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("合格", "ごうかく", "lulus"),
      v("彼", "かれ", "dia laki-laki"),
      v("がっかりします", "がっかりします", "kecewa"),
    ],
  },
  {
    patternKey: "te-riyuu",
    prompt: "Karena bangun kesiangan, saya berangkat tanpa sarapan.",
    answer: "寝坊して、朝ご飯を食べないで出かけました。",
    kana: "ねぼうして、あさごはんをたべないででかけました。",
    keyVocab: [
      v("寝坊", "ねぼう", "bangun kesiangan"),
      v("朝ご飯", "あさごはん", "sarapan"),
      v("食べます", "たべます", "makan"),
      v("出かけます", "でかけます", "berangkat"),
    ],
  },

  // Pola 1 — KS くて／で／Nで.
  {
    patternKey: "ks-kute",
    prompt: "Karena hari sangat dingin, saya memakai dua lapis mantel.",
    answer: "寒くて、コートを二枚着ました。",
    kana: "さむくて、こーとをにまいきました。",
    keyVocab: [
      v("寒い", "さむい", "dingin"),
      v("コート", "コート", "mantel"),
      v("二枚", "にまい", "dua lapis"),
      v("着ます", "きます", "memakai"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena penjelasannya rumit, saya bertanya lagi kepada guru.",
    answer: "説明が複雑で、もう一度先生に聞きました。",
    kana: "せつめいがふくざつで、もういちどせんせいにききました。",
    keyVocab: [
      v("説明", "せつめい", "penjelasan"),
      v("複雑", "ふくざつ", "rumit"),
      v("もう一度", "もういちど", "sekali lagi"),
      v("先生", "せんせい", "guru"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena kamar ini terang dan luas, saya sangat menyukainya.",
    answer: "この部屋は明るくて、とても気に入っています。",
    kana: "このへやはあかるくて、とてもきにいっています。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("明るい", "あかるい", "terang"),
      v("気に入ります", "きにいります", "menyukai"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena harga barang di toko itu murah, saya sering berbelanja di sana.",
    answer: "あの店の品物は安くて、よく買い物に行きます。",
    kana: "あのみせのしなものはやすくて、よくかいものにいきます。",
    keyVocab: [
      v("品物", "しなもの", "barang"),
      v("安い", "やすい", "murah"),
      v("買い物", "かいもの", "berbelanja"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena hujan deras, acara di luar dibatalkan.",
    answer: "大雨で、外のイベントは中止になりました。",
    kana: "おおあめで、そとのいべんとはちゅうしになりました。",
    keyVocab: [
      v("大雨", "おおあめ", "hujan deras"),
      v("外", "そと", "luar"),
      v("中止", "ちゅうし", "pembatalan"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena kecelakaan kecil, dia terlambat datang.",
    answer: "小さな事故で、遅刻しました。",
    kana: "ちいさなじこで、ちこくしました。",
    keyVocab: [
      v("小さい", "ちいさい", "kecil"),
      v("事故", "じこ", "kecelakaan"),
      v("遅刻", "ちこく", "terlambat"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena dia sangat baik, dia populer di kalangan semua orang.",
    answer: "彼はとても親切で、みんなに人気があります。",
    kana: "かれはとてもしんせつで、みんなににんきがあります。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("親切", "しんせつ", "baik hati"),
      v("人気", "にんき", "populer"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena pekerjaan ini berat, saya butuh waktu lama.",
    answer: "この仕事は大変で、時間がかかります。",
    kana: "このしごとはたいへんで、じかんがかかります。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("大変", "たいへん", "berat"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena tulisannya kecil, saya sulit membacanya.",
    answer: "字が小さくて、読みにくいです。",
    kana: "じがちいさくて、よみにくいです。",
    keyVocab: [
      v("字", "じ", "tulisan"),
      v("小さい", "ちいさい", "kecil"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "ks-kute",
    prompt: "Karena jam sibuk, jalanan sangat macet.",
    answer: "ラッシュアワーで、道がとても混んでいます。",
    kana: "らっしゅあわーで、みちがとてもこんでいます。",
    keyVocab: [
      v("道", "みち", "jalanan"),
      v("混んでいます", "こんでいます", "macet"),
    ],
  },

  // Pola 2 — ので.
  {
    patternKey: "node",
    prompt: "Karena besok ada rapat pagi, saya pulang lebih awal malam ini.",
    answer: "明日は朝会議があるので、今夜は早く帰ります。",
    kana: "あしたはあさかいぎがあるので、こんやははやくかえります。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("朝会議", "あさかいぎ", "rapat pagi"),
      v("今夜", "こんや", "malam ini"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena kereta penuh, saya menunggu kereta berikutnya.",
    answer: "電車が込んでいるので、次の電車を待ちます。",
    kana: "でんしゃがこんでいるので、つぎのでんしゃをまちます。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("込んでいます", "こんでいます", "penuh"),
      v("次", "つぎ", "berikutnya"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena kantor sedang sibuk, saya lembur akhir pekan ini.",
    answer: "会社が忙しいので、今週末も出勤します。",
    kana: "かいしゃがいそがしいので、こんしゅうまつもしゅっきんします。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("忙しい", "いそがしい", "sibuk"),
      v("今週末", "こんしゅうまつ", "akhir pekan ini"),
      v("出勤", "しゅっきん", "masuk kerja"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena kamar ini bersih, saya betah tinggal di sini.",
    answer: "この部屋はきれいなので、快適に暮らせます。",
    kana: "このへやはきれいなので、かいてきにくらせます。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("きれい", "きれい", "bersih"),
      v("快適", "かいてき", "nyaman"),
      v("暮らします", "くらします", "tinggal/hidup"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena hari ini hari libur nasional, kantor pos tutup.",
    answer: "今日は祝日なので、郵便局は休みです。",
    kana: "きょうはしゅくじつなので、ゆうびんきょくはやすみです。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("祝日", "しゅくじつ", "hari libur nasional"),
      v("郵便局", "ゆうびんきょく", "kantor pos"),
      v("休み", "やすみ", "tutup/libur"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena kemarin hujan deras, jalanan tergenang air.",
    answer: "昨日は大雨だったので、道が水につかっていました。",
    kana: "きのうはおおあめだったので、みちがみずにつかっていました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("大雨", "おおあめ", "hujan deras"),
      v("道", "みち", "jalan"),
      v("水", "みず", "air"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena bus tidak datang, saya ikut ditumpangi mobil teman.",
    answer: "バスが来なかったので、友達の車に乗せてもらいました。",
    kana: "ばすがこなかったので、ともだちのくるまにのせてもらいました。",
    keyVocab: [
      v("バス", "バス", "bus"),
      v("来ます", "きます", "datang"),
      v("友達", "ともだち", "teman"),
      v("車", "くるま", "mobil"),
      v("乗せてもらいます", "のせてもらいます", "ikut ditumpangkan"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena warna cat tidak cocok, saya ingin mengecat ulang.",
    answer: "ペンキの色が合わないので、塗り直したいです。",
    kana: "ぺんきのいろがあわないので、ぬりなおしたいです。",
    keyVocab: [
      v("色", "いろ", "warna"),
      v("合います", "あいます", "cocok"),
      v("塗ります", "ぬります", "mengecat"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena jalanan licin, saya berjalan pelan-pelan.",
    answer: "道が滑りやすいので、ゆっくり歩きます。",
    kana: "みちがすべりやすいので、ゆっくりあるきます。",
    keyVocab: [
      v("道", "みち", "jalanan"),
      v("滑ります", "すべります", "licin/terpeleset"),
      v("歩きます", "あるきます", "berjalan"),
    ],
  },
  {
    patternKey: "node",
    prompt: "Karena kualitasnya bagus, toko itu diminati banyak orang.",
    answer: "品質がいいので、あの店は人気があります。",
    kana: "ひんしつがいいので、あのみせはにんきがあります。",
    keyVocab: [
      v("品質", "ひんしつ", "kualitas"),
      v("店", "みせ", "toko"),
      v("人気", "にんき", "diminati"),
    ],
  },
];

export { questions };