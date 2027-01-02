// Skenario latihan terjemahan bab 55 (N3 Bunpou 5).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 55,
  level: "N3",
  title: "N3 Bunpou 5: Penegasan, Pengecualian, dan Persiapan",
  patterns: [
    { key: "koso", label: "～こそ", grammarIndex: 0 },
    { key: "kara-koso", label: "～からこそ", grammarIndex: 1 },
    { key: "dake-de-naku", label: "～だけでなく／～ばかりでなく", grammarIndex: 2 },
    { key: "tokato", label: "～とか～とか", grammarIndex: 3 },
    { key: "wa-mochiron", label: "～はもちろん", grammarIndex: 5 },
    { key: "wo-kikkake-ni", label: "～をきっかけに", grammarIndex: 8 },
    { key: "dokoroka", label: "～どころか", grammarIndex: 9 },
    { key: "to-iu-yori", label: "～というより", grammarIndex: 10 },
    { key: "kurai-nara", label: "～くらいなら", grammarIndex: 11 },
    { key: "ni-kagiru", label: "～に限る", grammarIndex: 12 },
  ],
};

const questions = [
  // Pola 0 — こそ.
  {
    patternKey: "koso",
    prompt: "Justru keluarga yang paling berharga bagi saya.",
    answer: "私にとって、家族こそ一番大切だ。",
    kana: "わたしにとって、かぞくこそいちばんたいせつだ。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("大切", "たいせつ", "berharga"),
    ],
  },
  {
    patternKey: "koso",
    prompt: "Tahun inilah saya ingin mencoba bermain ski.",
    answer: "今年こそ、スキーをやってみたい。",
    kana: "ことしこそ、すきーをやってみたい。",
    keyVocab: [
      v("今年", "ことし", "tahun ini"),
      v("スキー", "スキー", "ski"),
    ],
  },
  {
    patternKey: "koso",
    prompt: "Justru kesabaran itulah yang dibutuhkan pekerjaan ini.",
    answer: "この仕事には、忍耐こそ必要だ。",
    kana: "このしごとには、にんたいこそひつようだ。",
    keyVocab: [
      v("忍耐", "にんたい", "kesabaran"),
      v("必要", "ひつよう", "dibutuhkan"),
    ],
  },
  {
    patternKey: "koso",
    prompt: "Justru saat seperti inilah kita memahami kebaikan teman.",
    answer: "こんなときこそ、友達の優しさがわかる。",
    kana: "こんなときこそ、ともだちのやさしさがわかる。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("優しさ", "やさしさ", "kebaikan"),
    ],
  },
  {
    patternKey: "koso",
    prompt: "Justru hadiah buatan tangan itulah yang paling membahagiakan saya.",
    answer: "手作りのプレゼントこそ、私を一番幸せにしてくれる。",
    kana: "てづくりのぷれぜんとこそ、わたしをいちばんしあわせにしてくれる。",
    keyVocab: [
      v("手作り", "てづくり", "buatan tangan"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },

  // Pola 1 — からこそ.
  {
    patternKey: "kara-koso",
    prompt: "Justru karena tinggal di kota besar, saya bisa merasakan banyak budaya.",
    answer: "大都市に住んでいるからこそ、いろいろな文化に触れられる。",
    kana: "だいとしにすんでいるからこそ、いろいろなぶんかにふれられる。",
    keyVocab: [
      v("大都市", "だいとし", "kota besar"),
      v("文化", "ぶんか", "budaya"),
    ],
  },
  {
    patternKey: "kara-koso",
    prompt: "Justru karena keluarga mendukung saya, saya bisa melanjutkan pekerjaan sekarang.",
    answer: "家族が支えてくれるからこそ、私は今の仕事を続けられる。",
    kana: "かぞくがささえてくれるからこそ、わたしはいまのしごとをつづけられる。",
    keyVocab: [
      v("支える", "ささえる", "mendukung"),
      v("続ける", "つづける", "melanjutkan"),
    ],
  },
  {
    patternKey: "kara-koso",
    prompt: "Justru karena pernah tinggal di luar negeri, saya menyadari pentingnya bahasa.",
    answer: "海外に住んだことがあるからこそ、言葉の大切さがわかる。",
    kana: "かいがいにすんだことがあるからこそ、ことばのたいせつさがわかる。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("言葉", "ことば", "bahasa"),
    ],
  },
  {
    patternKey: "kara-koso",
    prompt: "Justru karena masih muda, kita bisa mencoba banyak hal.",
    answer: "若いからこそ、いろいろなことに挑戦できる。",
    kana: "わかいからこそ、いろいろなことにちょうせんできる。",
    keyVocab: [
      v("若い", "わかい", "muda"),
      v("挑戦", "ちょうせん", "mencoba"),
    ],
  },
  {
    patternKey: "kara-koso",
    prompt: "Justru karena setiap hari berlatih, dia bisa bermain biola dengan indah.",
    answer: "毎日練習を続けているからこそ、彼女は美しくバイオリンを弾ける。",
    kana: "まいにちれんしゅうをつづけているからこそ、かのじょはうつくしくばいおりんをひける。",
    keyVocab: [
      v("美しい", "うつくしい", "indah"),
      v("弾く", "ひく", "bermain (alat musik)"),
    ],
  },

  // Pola 2 — だけでなく／ばかりでなく.
  {
    patternKey: "dake-de-naku",
    prompt: "Pesta ini bukan hanya untuk siswa, tetapi guru juga diundang.",
    answer: "このパーティーは学生だけでなく、先生も招待された。",
    kana: "このぱーてぃーはがくせいだけでなく、せんせいもしょうたいされた。",
    keyVocab: [
      v("招待", "しょうたい", "undangan"),
      v("パーティー", "パーティー", "pesta"),
    ],
  },
  {
    patternKey: "dake-de-naku",
    prompt: "Buku ini bukan hanya mudah dipahami, tetapi juga penuh gambar.",
    answer: "この本はわかりやすいばかりでなく、絵もたくさん使われている。",
    kana: "このほんはわかりやすいばかりでなく、えもたくさんつかわれている。",
    keyVocab: [
      v("絵", "え", "gambar"),
      v("使う", "つかう", "menggunakan"),
    ],
  },
  {
    patternKey: "dake-de-naku",
    prompt: "Kebun ini bukan hanya luas, tetapi juga penuh bunga yang indah.",
    answer: "この庭は広いだけでなく、きれいな花もいっぱい咲いている。",
    kana: "このにわはひろいだけでなく、きれいなはなもいっぱいさいている。",
    keyVocab: [
      v("庭", "にわ", "kebun"),
      v("花", "はな", "bunga"),
    ],
  },
  {
    patternKey: "dake-de-naku",
    prompt: "Dia bukan hanya teman sekantor, tetapi juga bisa saya ajak berdiskusi tentang keluarga.",
    answer: "彼は職場の同僚であるだけでなく、家族の悩みも相談できる相手だ。",
    kana: "かれはしょくばのどうりょうであるだけでなく、かぞくのなやみもそうだんできるあいてだ。",
    keyVocab: [
      v("同僚", "どうりょう", "rekan kerja"),
      v("相談", "そうだん", "berdiskusi"),
    ],
  },
  {
    patternKey: "dake-de-naku",
    prompt: "Pemandangan ini bukan hanya bagus di pagi hari, tetapi juga sangat indah saat matahari terbenam.",
    answer: "この景色は朝ばかりでなく、夕方もとても美しい。",
    kana: "このけしきはあさばかりでなく、ゆうがたもとてもうつくしい。",
    keyVocab: [
      v("景色", "けしき", "pemandangan"),
      v("夕方", "ゆうがた", "saat matahari terbenam"),
    ],
  },

  // Pola 3 — とか～とか.
  {
    patternKey: "tokato",
    prompt: "Setiap kali libur, saya pergi ke perpustakaan atau berenang di kolam renang.",
    answer: "休みの日は、図書館へ行くとか、プールで泳ぐとかしている。",
    kana: "やすみのひは、としょかんへいくとか、ぷーるでおよぐとかしている。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("泳ぐ", "およぐ", "berenang"),
    ],
  },
  {
    patternKey: "tokato",
    prompt: "Untuk kencan, kami sering makan di kafe atau menonton film.",
    answer: "デートのときは、カフェでお茶を飲むとか、映画を見に行くとかする。",
    kana: "でーとのときは、かふぇでおちゃをのむとか、えいがをみにいくとかする。",
    keyVocab: [
      v("デート", "デート", "kencan"),
      v("カフェ", "カフェ", "kafe"),
    ],
  },
  {
    patternKey: "tokato",
    prompt: "Di dalam tas ada barang-barang seperti buku catatan dan pulpen.",
    answer: "かばんの中には、ノートとかペンとかが入っている。",
    kana: "かばんのなかには、のーととかぺんとかがはいっている。",
    keyVocab: [
      v("かばん", "かばん", "tas"),
      v("ノート", "ノート", "buku catatan"),
    ],
  },
  {
    patternKey: "tokato",
    prompt: "Saya ingin mencoba olahraga seperti tenis atau yoga.",
    answer: "テニスとか、ヨガとか、いろいろな運動をしてみたい。",
    kana: "てにすとか、よがとか、いろいろなうんどうをしてみたい。",
    keyVocab: [
      v("テニス", "テニス", "tenis"),
      v("ヨガ", "ヨガ", "yoga"),
    ],
  },
  {
    patternKey: "tokato",
    prompt: "Saat berkumpul dengan teman, kami berbicara tentang pekerjaan atau berbagi cerita liburan.",
    answer: "友達と集まったときは、仕事の話をするとか、旅行の思い出を話すとかしている。",
    kana: "ともだちとあつまったときは、しごとのはなしをするとか、りょこうのおもいでをはなすとかしている。",
    keyVocab: [
      v("集まる", "あつまる", "berkumpul"),
      v("思い出", "おもいで", "cerita/kenangan"),
    ],
  },

  // Pola 4 — はもちろん.
  {
    patternKey: "wa-mochiron",
    prompt: "Di festival ini, tentu saja makanan Jepang, makanan Indonesia juga ada.",
    answer: "この祭りでは、日本の料理はもちろん、インドネシアの料理も味わえる。",
    kana: "このまつりでは、にほんのりょうりはもちろん、いんどねしあのりょうりもあじわえる。",
    keyVocab: [
      v("祭り", "まつり", "festival"),
      v("味わう", "あじわう", "menikmati"),
    ],
  },
  {
    patternKey: "wa-mochiron",
    prompt: "Dia tentu saja mahir memasak, dan juga pandai memotret.",
    answer: "彼は料理はもちろん、写真を撮るのも得意だ。",
    kana: "かれはりょうりはもちろん、しゃしんをとるのもとくいだ。",
    keyVocab: [
      v("写真", "しゃしん", "foto"),
      v("得意", "とくい", "pandai"),
    ],
  },
  {
    patternKey: "wa-mochiron",
    prompt: "Kota ini tentu saja ramai di musim panas, tetapi di musim dingin juga banyak wisatawan.",
    answer: "この町は夏はもちろん、冬も観光客でにぎわう。",
    kana: "このまちはなつはもちろん、ふゆもかんこうきゃくでにぎわう。",
    keyVocab: [
      v("観光客", "かんこうきゃく", "wisatawan"),
      v("にぎわう", "にぎわう", "ramai"),
    ],
  },
  {
    patternKey: "wa-mochiron",
    prompt: "Sekolah ini tentu saja punya perpustakaan, juga punya ruang musik.",
    answer: "この学校には図書館はもちろん、音楽室もある。",
    kana: "このがっこうにはとしょかんはもちろん、おんがくしつもある。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("音楽室", "おんがくしつ", "ruang musik"),
    ],
  },
  {
    patternKey: "wa-mochiron",
    prompt: "Tentu saja anak-anak, orang dewasa juga menikmati animasi ini.",
    answer: "このアニメは子供はもちろん、大人にも人気がある。",
    kana: "このあにめはこどもはもちろん、おとなにもにんきがある。",
    keyVocab: [
      v("アニメ", "アニメ", "animasi"),
      v("人気", "にんき", "populer"),
    ],
  },

  // Pola 5 — をきっかけに.
  {
    patternKey: "wo-kikkake-ni",
    prompt: "Berawal dari membaca komik Jepang, saya jadi tertarik pada sejarah Jepang.",
    answer: "日本の漫画を読んだのをきっかけに、日本の歴史に興味を持った。",
    kana: "にほんのまんがをよんだのをきっかけに、にほんのれきしにきょうみをもった。",
    keyVocab: [
      v("漫画", "まんが", "komik"),
      v("歴史", "れきし", "sejarah"),
    ],
  },
  {
    patternKey: "wo-kikkake-ni",
    prompt: "Setelah mengikuti turnamen itu sebagai pemicu, saya berlatih lebih serius.",
    answer: "その大会に参加したのをきっかけに、もっと真剣に練習するようになった。",
    kana: "そのたいかいにさんかしたのをきっかけに、もっとしんけんにれんしゅうするようになった。",
    keyVocab: [
      v("大会", "たいかい", "turnamen"),
      v("真剣", "しんけん", "serius"),
    ],
  },
  {
    patternKey: "wo-kikkake-ni",
    prompt: "Berawal dari perkenalan kerja, kami kemudian menikah.",
    answer: "仕事での出会いをきっかけに、私たちは結婚した。",
    kana: "しごとでのであいをきっかけに、わたしたちはけっこんした。",
    keyVocab: [
      v("出会い", "であい", "perkenalan"),
      v("結婚", "けっこん", "menikah"),
    ],
  },
  {
    patternKey: "wo-kikkake-ni",
    prompt: "Setelah pindah rumah sebagai pemicu, saya mulai membuat taman.",
    answer: "引っ越しをきっかけに、庭で野菜を作り始めた。",
    kana: "ひっこしをきっかけに、にわでやさいをつくりはじめた。",
    keyVocab: [
      v("引っ越し", "ひっこし", "pindah rumah"),
      v("野菜", "やさい", "sayuran"),
    ],
  },
  {
    patternKey: "wo-kikkake-ni",
    prompt: "Setelah melihat pertandingan sepak bola langsung, adik saya ingin menjadi pemain.",
    answer: "サッカーの試合を生で見たのをきっかけに、弟は選手になりたいと言い出した。",
    kana: "さっかーのしあいをなまでみたのをきっかけに、おとうとはせんしゅになりたいといいだした。",
    keyVocab: [
      v("試合", "しあい", "pertandingan"),
      v("選手", "せんしゅ", "pemain"),
    ],
  },

  // Pola 6 — どころか.
  {
    patternKey: "dokoroka",
    prompt: "Bukannya berterima kasih, dia malah marah kepada saya.",
    answer: "彼はお礼を言うどころか、私に怒ってきた。",
    kana: "かれはおれいをいうどころか、わたしにおこってきた。",
    keyVocab: [
      v("お礼", "おれい", "terima kasih"),
      v("怒る", "おこる", "marah"),
    ],
  },
  {
    patternKey: "dokoroka",
    prompt: "Jangankan membeli mobil, sepeda pun saya tidak punya.",
    answer: "車どころか、自転車も持っていない。",
    kana: "くるまどころか、じてんしゃももっていない。",
    keyVocab: [
      v("車", "くるま", "mobil"),
      v("自転車", "じてんしゃ", "sepeda"),
    ],
  },
  {
    patternKey: "dokoroka",
    prompt: "Jangankan lancar berbahasa Jepang, mendengarkan pun masih sulit.",
    answer: "日本語が話せるどころか、聞き取るのもまだ難しい。",
    kana: "にほんごがはなせるどころか、ききとるのもまだむずかしい。",
    keyVocab: [
      v("聞き取る", "ききとる", "mendengarkan"),
      v("話せる", "はなせる", "bisa berbicara"),
    ],
  },
  {
    patternKey: "dokoroka",
    prompt: "Bukannya bersih, kamar ini malah penuh barang.",
    answer: "部屋はきれいなどころか、荷物でいっぱいだ。",
    kana: "へやはきれいなどころか、にもつでいっぱいだ。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("荷物", "にもつ", "barang"),
    ],
  },
  {
    patternKey: "dokoroka",
    prompt: "Bukannya menolong, dia malah selalu mengganggu.",
    answer: "彼は手伝うどころか、邪魔ばかりしている。",
    kana: "かれはてつだうどころか、じゃまばかりしている。",
    keyVocab: [
      v("邪魔", "じゃま", "mengganggu"),
      v("手伝う", "てつだう", "menolong"),
    ],
  },

  // Pola 7 — というより.
  {
    patternKey: "to-iu-yori",
    prompt: "Pekerjaan ini lebih tepat disebut pekerjaan yang butuh kesabaran daripada sederhana.",
    answer: "この仕事は単純というより、根気が必要な作業だ。",
    kana: "このしごとはたんじゅんというより、こんきがひつようなさぎょうだ。",
    keyVocab: [
      v("単純", "たんじゅん", "sederhana"),
      v("根気", "こんき", "kesabaran"),
    ],
  },
  {
    patternKey: "to-iu-yori",
    prompt: "Dia lebih tepat disebut orang yang punya rasa keadilan kuat daripada galak.",
    answer: "彼は厳しいというより、正義感が強い人だ。",
    kana: "かれはきびしいというより、せいぎかんがつよいひとだ。",
    keyVocab: [
      v("厳しい", "きびしい", "galak"),
      v("正義感", "せいぎかん", "rasa keadilan"),
    ],
  },
  {
    patternKey: "to-iu-yori",
    prompt: "Kue ini lebih tepat terasa agak asin daripada manis.",
    answer: "このケーキは甘いというより、少し塩辛い味がする。",
    kana: "このけーきはあまいというより、すこししおからいあじがする。",
    keyVocab: [
      v("甘い", "あまい", "manis"),
      v("塩辛い", "しおからい", "asin"),
    ],
  },
  {
    patternKey: "to-iu-yori",
    prompt: "Dia lebih tepat disebut tidak pandai bicara daripada pendiam.",
    answer: "彼女は静かというより、話すのが苦手なだけだ。",
    kana: "かのじょはしずかというより、はなすのがにがてなだけだ。",
    keyVocab: [
      v("静か", "しずか", "pendiam"),
      v("苦手", "にがて", "tidak pandai"),
    ],
  },
  {
    patternKey: "to-iu-yori",
    prompt: "Film ini lebih tepat menyentuh dan bikin menangis daripada menakutkan.",
    answer: "この映画は怖いというより、切なくて泣ける。",
    kana: "このえいがはこわいというより、せつなくてなける。",
    keyVocab: [
      v("怖い", "こわい", "menakutkan"),
      v("切ない", "せつない", "menyentuh hati"),
    ],
  },

  // Pola 8 — くらいなら.
  {
    patternKey: "kurai-nara",
    prompt: "Daripada setiap hari naik kereta penuh sesak, lebih baik bekerja di rumah.",
    answer: "毎日満員電車に乗るくらいなら、家で仕事をしたほうがいい。",
    kana: "まいにちまんいんでんしゃにのるくらいなら、いえでしごとをしたほうがいい。",
    keyVocab: [
      v("満員電車", "まんいんでんしゃ", "kereta penuh sesak"),
      v("仕事", "しごと", "pekerjaan"),
    ],
  },
  {
    patternKey: "kurai-nara",
    prompt: "Daripada meminta bantuan padanya, saya lebih baik mengerjakan semuanya sendiri.",
    answer: "彼に頭を下げるくらいなら、自分で全部やります。",
    kana: "かれにあたまをさげるくらいなら、じぶんでぜんぶやります。",
    keyVocab: [
      v("頭を下げる", "あたまをさげる", "meminta bantuan"),
      v("全部", "ぜんぶ", "semuanya"),
    ],
  },
  {
    patternKey: "kurai-nara",
    prompt: "Daripada menjawab asal-asalan, lebih baik berpikir dengan tenang.",
    answer: "適当に返事をするくらいなら、時間をかけて考えたほうがいい。",
    kana: "てきとうにへんじをするくらいなら、じかんをかけてかんがえたほうがいい。",
    keyVocab: [
      v("適当", "てきとう", "asal-asalan"),
      v("返事", "へんじ", "jawaban"),
    ],
  },
  {
    patternKey: "kurai-nara",
    prompt: "Daripada takut gagal, lebih baik tidak melakukan apa-apa sejak awal.",
    answer: "失敗を恐れるくらいなら、最初から何もしないほうがいい。",
    kana: "しっぱいをおそれるくらいなら、さいしょからなにもしないほうがいい。",
    keyVocab: [
      v("失敗", "しっぱい", "kegagalan"),
      v("恐れる", "おそれる", "takut"),
    ],
  },
  {
    patternKey: "kurai-nara",
    prompt: "Daripada makan makanan yang sama setiap hari, saya lebih baik memasak sendiri.",
    answer: "毎日同じ物を食べるくらいなら、自分で料理を作る。",
    kana: "まいにちおなじものをたべるくらいなら、じぶんでりょうりをつくる。",
    keyVocab: [
      v("同じ", "おなじ", "sama"),
      v("料理", "りょうり", "masakan"),
    ],
  },

  // Pola 9 — に限る.
  {
    patternKey: "ni-kagiru",
    prompt: "Saat haus, yang terbaik adalah air soda dingin.",
    answer: "のどが渇いたときは、冷たい炭酸水に限る。",
    kana: "のどがかわいたときは、つめたいたんさんすいにかぎる。",
    keyVocab: [
      v("渇く", "かわく", "haus"),
      v("炭酸水", "たんさんすい", "air soda"),
    ],
  },
  {
    patternKey: "ni-kagiru",
    prompt: "Saat lelah, yang terbaik adalah berendam di onsen.",
    answer: "疲れたときは、温泉に入るに限る。",
    kana: "つかれたときは、おんせんにはいるにかぎる。",
    keyVocab: [
      v("温泉", "おんせん", "onsen"),
      v("疲れる", "つかれる", "lelah"),
    ],
  },
  {
    patternKey: "ni-kagiru",
    prompt: "Saat tersesat, yang terbaik adalah melihat peta.",
    answer: "道に迷ったときは、地図を見るに限る。",
    kana: "みちにまよったときは、ちずをみるにかぎる。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("迷う", "まよう", "tersesat"),
    ],
  },
  {
    patternKey: "ni-kagiru",
    prompt: "Saat ingin makan yang manis, yang terbaik adalah cokelat.",
    answer: "甘い物が食べたいときは、チョコレートに限る。",
    kana: "あまいものがたべたいときは、ちょこれーとにかぎる。",
    keyVocab: [
      v("チョコレート", "チョコレート", "cokelat"),
      v("甘い", "あまい", "manis"),
    ],
  },
  {
    patternKey: "ni-kagiru",
    prompt: "Pagi musim dingin, yang terbaik adalah sup miso hangat.",
    answer: "冬の朝は、温かいみそ汁に限る。",
    kana: "ふゆのあさは、あたたかいみそしるにかぎる。",
    keyVocab: [
      v("みそ汁", "みそしる", "sup miso"),
      v("冬", "ふゆ", "musim dingin"),
    ],
  },
];

export { questions };