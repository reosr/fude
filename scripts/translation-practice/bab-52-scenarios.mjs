// Skenario latihan terjemahan bab 52 (N3 Bunpou 2).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 52,
  level: "N3",
  title: "N3 Bunpou 2: Kesan, Sebab-Akibat, dan Urutan Kejadian",
  patterns: [
    { key: "sei-de", label: "～せいで／せいか", grammarIndex: 0 },
    { key: "okage-de", label: "～おかげで／おかげだ", grammarIndex: 1 },
    { key: "tsuide-ni", label: "～ついでに", grammarIndex: 2 },
    { key: "uchi-ni", label: "～うちに", grammarIndex: 3 },
    { key: "tabi-ni", label: "～たびに", grammarIndex: 4 },
    { key: "you-to-suru", label: "～ようとする", grammarIndex: 7 },
    { key: "gachi", label: "～がちだ", grammarIndex: 8 },
    { key: "ni-tsurete", label: "～につれて", grammarIndex: 9 },
    { key: "wari-ni", label: "～わりに", grammarIndex: 15 },
    { key: "mono-dakara", label: "～ものだから", grammarIndex: 18 },
  ],
};

const questions = [
  // Pola 0 — せいで／せいか.
  {
    patternKey: "sei-de",
    prompt: "Gara-gara suara bising di sebelah, saya tidak bisa tidur.",
    answer: "隣の騒音のせいで、眠れなかった。",
    kana: "となりのそうおんのせいで、ねむれなかった。",
    keyVocab: [
      v("騒音", "そうおん", "kebisingan"),
      v("眠る", "ねむる", "tidur"),
    ],
  },
  {
    patternKey: "sei-de",
    prompt: "Mungkin karena tidak sarapan, perut saya sakit.",
    answer: "朝ごはんを食べなかったせいか、お腹が痛い。",
    kana: "あさごはんをたべなかったせいか、おなかがいたい。",
    keyVocab: [
      v("朝ごはん", "あさごはん", "sarapan"),
      v("お腹", "おなか", "perut"),
    ],
  },
  {
    patternKey: "sei-de",
    prompt: "Gara-gara lupa membawa kunci, saya tidak bisa masuk rumah.",
    answer: "鍵を忘れたせいで、家に入れなかった。",
    kana: "かぎをわすれたせいで、いえにはいれなかった。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },
  {
    patternKey: "sei-de",
    prompt: "Mungkin karena setiap malam begadang, dia selalu terlihat lelah.",
    answer: "毎晩夜更かしするせいか、いつも疲れている。",
    kana: "まいばんよふかしするせいか、いつもつかれている。",
    keyVocab: [
      v("夜更かし", "よふかし", "begadang"),
      v("疲れる", "つかれる", "lelah"),
    ],
  },
  {
    patternKey: "sei-de",
    prompt: "Gara-gara sikap pegawai toko itu, pelanggan menjadi marah.",
    answer: "あの店員の態度のせいで、お客さんが怒った。",
    kana: "あのてんいんのたいどのせいで、おきゃくさんがおこった。",
    keyVocab: [
      v("店員", "てんいん", "pegawai toko"),
      v("態度", "たいど", "sikap"),
    ],
  },

  // Pola 1 — おかげで／おかげだ.
  {
    patternKey: "okage-de",
    prompt: "Berkat obat ini, sakit kepala saya sembuh.",
    answer: "この薬のおかげで、頭痛が治った。",
    kana: "このくすりのおかげで、ずつうがなおった。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("頭痛", "ずつう", "sakit kepala"),
    ],
  },
  {
    patternKey: "okage-de",
    prompt: "Berkat bantuan tetangga, saya bisa pindah dengan lancar.",
    answer: "隣の人の手伝いのおかげで、引っ越しがうまくいった。",
    kana: "となりのひとのてつだいのおかげで、ひっこしがうまくいった。",
    keyVocab: [
      v("隣の人", "となりのひと", "tetangga"),
      v("引っ越し", "ひっこし", "pindah rumah"),
    ],
  },
  {
    patternKey: "okage-de",
    prompt: "Berkat dukungan keluarga, saya bisa melanjutkan kuliah.",
    answer: "家族の支えのおかげで、大学に通い続けられた。",
    kana: "かぞくのささえのおかげで、だいがくにかよいつづけられた。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("支え", "ささえ", "dukungan"),
    ],
  },
  {
    patternKey: "okage-de",
    prompt: "Berkat hujan berhenti, festival bisa dilaksanakan sesuai rencana.",
    answer: "雨が止んだおかげで、祭りを予定通り行えた。",
    kana: "あめがやんだおかげで、まつりをよていどおりおこなえた。",
    keyVocab: [
      v("祭り", "まつり", "festival"),
      v("予定通り", "よていどおり", "sesuai rencana"),
    ],
  },
  {
    patternKey: "okage-de",
    prompt: "Berkat latihan setiap hari, saya bisa menyelesaikan maraton.",
    answer: "毎日練習したおかげで、マラソンを完走できた。",
    kana: "まいにちれんしゅうしたおかげで、まらそんをかんそうできた。",
    keyVocab: [
      v("練習", "れんしゅう", "latihan"),
      v("完走", "かんそう", "menyelesaikan lari"),
    ],
  },

  // Pola 2 — ついでに.
  {
    patternKey: "tsuide-ni",
    prompt: "Sekalian pergi ke kantor pos, saya membeli perangko.",
    answer: "郵便局へ行くついでに、切手を買った。",
    kana: "ゆうびんきょくへいくついでに、きってをかった。",
    keyVocab: [
      v("郵便局", "ゆうびんきょく", "kantor pos"),
      v("切手", "きって", "perangko"),
    ],
  },
  {
    patternKey: "tsuide-ni",
    prompt: "Mumpung pergi ke supermarket, saya sekalian membeli sayur.",
    answer: "スーパーへ行くついでに、野菜を買ってきた。",
    kana: "すーぱーへいくついでに、やさいをかってきた。",
    keyVocab: [
      v("野菜", "やさい", "sayur"),
      v("スーパー", "スーパー", "supermarket"),
    ],
  },
  {
    patternKey: "tsuide-ni",
    prompt: "Sekalian pulang dari kantor, saya mampir ke apotek.",
    answer: "会社から帰るついでに、薬局に寄った。",
    kana: "かいしゃからかえるついでに、やっきょくによった。",
    keyVocab: [
      v("薬局", "やっきょく", "apotek"),
      v("寄る", "よる", "mampir"),
    ],
  },
  {
    patternKey: "tsuide-ni",
    prompt: "Sekalian jalan-jalan di taman, saya memotret bunga.",
    answer: "公園を散歩するついでに、花の写真を撮った。",
    kana: "こうえんをさんぽするついでに、はなのしゃしんをとった。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("写真", "しゃしん", "foto"),
    ],
  },
  {
    patternKey: "tsuide-ni",
    prompt: "Mumpung pergi ke perpustakaan, saya mengembalikan buku teman.",
    answer: "図書館へ行くついでに、友達の本を返した。",
    kana: "としょかんへいくついでに、ともだちのほんをかえした。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("返す", "かえす", "mengembalikan"),
    ],
  },

  // Pola 3 — うちに.
  {
    patternKey: "uchi-ni",
    prompt: "Selagi masih ada waktu, saya ingin membaca buku ini.",
    answer: "時間があるうちに、この本を読んでおきたい。",
    kana: "じかんがあるうちに、このほんをよんでおきたい。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("読む", "よむ", "membaca"),
    ],
  },
  {
    patternKey: "uchi-ni",
    prompt: "Sebelum hujan turun, saya ingin menjemput adik di sekolah.",
    answer: "雨が降らないうちに、学校へ弟を迎えに行きたい。",
    kana: "あめがふらないうちに、がっこうへおとうとをむかえにいきたい。",
    keyVocab: [
      v("降る", "ふる", "turun (hujan)"),
      v("迎えに行く", "むかえにいく", "menjemput"),
    ],
  },
  {
    patternKey: "uchi-ni",
    prompt: "Selagi ibuku masih sehat, saya ingin mengajaknya berlibur.",
    answer: "母が元気なうちに、旅行に連れて行きたい。",
    kana: "ははがげんきなうちに、りょこうにつれていきたい。",
    keyVocab: [
      v("元気", "げんき", "sehat"),
      v("連れて行く", "つれていく", "mengajak pergi"),
    ],
  },
  {
    patternKey: "uchi-ni",
    prompt: "Selama tinggal di Jepang, tanpa terasa kemampuan bahasa Jepang saya meningkat.",
    answer: "日本に住んでいるうちに、日本語が上手になった。",
    kana: "にほんにすんでいるうちに、にほんごがじょうずになった。",
    keyVocab: [
      v("住む", "すむ", "tinggal"),
      v("上手", "じょうず", "mahir"),
    ],
  },
  {
    patternKey: "uchi-ni",
    prompt: "Sebelum makanan dingin, makanlah selagi hangat.",
    answer: "料理が冷めないうちに食べたほうがいい。",
    kana: "りょうりがさめないうちにたべたほうがいい。",
    keyVocab: [
      v("冷める", "さめる", "menjadi dingin"),
      v("料理", "りょうり", "makanan"),
    ],
  },

  // Pola 4 — たびに.
  {
    patternKey: "tabi-ni",
    prompt: "Setiap kali melewati toko kue itu, saya ingin membeli kue.",
    answer: "あのケーキ屋を通るたびに、ケーキが食べたくなる。",
    kana: "あのけーきやをとおるたびに、けーきがたべたくなる。",
    keyVocab: [
      v("通る", "とおる", "melewati"),
      v("ケーキ屋", "ケーキや", "toko kue"),
    ],
  },
  {
    patternKey: "tabi-ni",
    prompt: "Setiap kali bertemu dia, dia selalu membicarakan pekerjaannya.",
    answer: "彼に会うたびに、仕事の話をされる。",
    kana: "かれにあうたびに、しごとのはなしをされる。",
    keyVocab: [
      v("会う", "あう", "bertemu"),
      v("仕事の話", "しごとのはなし", "pembicaraan pekerjaan"),
    ],
  },
  {
    patternKey: "tabi-ni",
    prompt: "Setiap kali saya ke luar negeri, saya selalu membeli kaus kaki lokal.",
    answer: "海外へ行くたびに、その国の靴下を買う。",
    kana: "かいがいへいくたびに、そのくにのくつしたをかう。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("靴下", "くつした", "kaus kaki"),
    ],
  },
  {
    patternKey: "tabi-ni",
    prompt: "Setiap kali musim semi datang, taman ini dipenuhi bunga sakura.",
    answer: "春が来るたびに、この公園は桜の花でいっぱいになる。",
    kana: "はるがくるたびに、このこうえんはさくらのはなでいっぱいになる。",
    keyVocab: [
      v("春", "はる", "musim semi"),
      v("桜", "さくら", "sakura"),
    ],
  },
  {
    patternKey: "tabi-ni",
    prompt: "Setiap kali saya melihat lukisan ini, saya teringat kampung halaman.",
    answer: "この絵を見るたびに、故郷を思い出す。",
    kana: "このえをみるたびに、ふるさとをおもいだす。",
    keyVocab: [
      v("絵", "え", "lukisan"),
      v("故郷", "ふるさと", "kampung halaman"),
    ],
  },

  // Pola 5 — ようとする.
  {
    patternKey: "you-to-suru",
    prompt: "Ketika saya baru mau duduk, ponsel di dalam tas berdering.",
    answer: "座ろうとしたとき、鞄の中の携帯が鳴った。",
    kana: "すわろうとしたとき、かばんのなかのけいたいがなった。",
    keyVocab: [
      v("座る", "すわる", "duduk"),
      v("携帯", "けいたい", "ponsel"),
    ],
  },
  {
    patternKey: "you-to-suru",
    prompt: "Dia mencoba melarikan diri, tetapi langsung tertangkap polisi.",
    answer: "彼は逃げようとしたが、すぐに警察につかまった。",
    kana: "かれはにげようとしたが、すぐにけいさつにつかまった。",
    keyVocab: [
      v("逃げる", "にげる", "melarikan diri"),
      v("警察", "けいさつ", "polisi"),
    ],
  },
  {
    patternKey: "you-to-suru",
    prompt: "Anak itu tidak mau memakai topi di bawah terik matahari.",
    answer: "子供はあの暑い日差しの中で帽子をかぶろうとしない。",
    kana: "こどもはあのあついひざしのなかでぼうしをかぶろうとしない。",
    keyVocab: [
      v("帽子", "ぼうし", "topi"),
      v("日差し", "ひざし", "sinar matahari"),
    ],
  },
  {
    patternKey: "you-to-suru",
    prompt: "Ketika saya mencoba menghafal nama orang itu, saya malah lupa.",
    answer: "その人の名前を覚えようとしたが、かえって忘れてしまった。",
    kana: "そのひとのなまえをおぼえようとしたが、かえってわすれてしまった。",
    keyVocab: [
      v("覚える", "おぼえる", "menghafal"),
      v("かえって", "かえって", "malah"),
    ],
  },
  {
    patternKey: "you-to-suru",
    prompt: "Sekalipun berusaha menahan tawa, saya akhirnya tertawa.",
    answer: "笑おうとしても、つい笑ってしまった。",
    kana: "わらおうとしても、ついわらってしまった。",
    keyVocab: [
      v("笑う", "わらう", "tertawa"),
      v("つい", "つい", "tanpa sadar"),
    ],
  },

  // Pola 6 — がちだ.
  {
    patternKey: "gachi",
    prompt: "Akhir-akhir ini saya cenderung sering lupa menaruh barang.",
    answer: "最近は物を置き忘れがちだ。",
    kana: "さいきんはものをおきわすれがちだ。",
    keyVocab: [
      v("置き忘れ", "おきわすれ", "lupa menaruh"),
      v("最近", "さいきん", "akhir-akhir ini"),
    ],
  },
  {
    patternKey: "gachi",
    prompt: "Anak kecil mudah terserang demam.",
    answer: "小さい子供は熱を出しがちだ。",
    kana: "ちいさいこどもはねつをだしがちだ。",
    keyVocab: [
      v("熱を出す", "ねつをだす", "demam"),
      v("子供", "こども", "anak"),
    ],
  },
  {
    patternKey: "gachi",
    prompt: "Pada musim panas, AC membuat orang cenderung mudah masuk angin.",
    answer: "夏はエアコンで体が冷えがちになる。",
    kana: "なつはえあこんでからだがひえがちになる。",
    keyVocab: [
      v("冷える", "ひえる", "menjadi dingin"),
      v("体", "からだ", "tubuh"),
    ],
  },
  {
    patternKey: "gachi",
    prompt: "Karena sibuk, saya cenderung menunda membalas pesan.",
    answer: "忙しいと、メールを返すのが遅れがちだ。",
    kana: "いそがしいと、めーるをかえすのがおくれがちだ。",
    keyVocab: [
      v("返す", "かえす", "membalas"),
      v("遅れる", "おくれる", "terlambat"),
    ],
  },
  {
    patternKey: "gachi",
    prompt: "Orang tua cenderung lebih sering mengkhawatirkan anak.",
    answer: "親は子供のことを心配しがちだ。",
    kana: "おやはこどものことをしんぱいしがちだ。",
    keyVocab: [
      v("親", "おや", "orang tua"),
      v("心配", "しんぱい", "khawatir"),
    ],
  },

  // Pola 7 — につれて.
  {
    patternKey: "ni-tsurete",
    prompt: "Seiring cuaca menghangat, bunga di taman mulai bermekaran.",
    answer: "暖かくなるにつれて、公園の花が咲き始めた。",
    kana: "あたたかくなるにつれて、こうえんのはながさきはじめた。",
    keyVocab: [
      v("暖かい", "あたたかい", "hangat"),
      v("咲く", "さく", "bermekaran"),
    ],
  },
  {
    patternKey: "ni-tsurete",
    prompt: "Seiring berjalannya waktu, luka itu perlahan sembuh.",
    answer: "時間がたつにつれて、傷が少しずつ治っていった。",
    kana: "じかんがたつにつれて、きずがすこしずつなおっていった。",
    keyVocab: [
      v("傷", "きず", "luka"),
      v("治る", "なおる", "sembuh"),
    ],
  },
  {
    patternKey: "ni-tsurete",
    prompt: "Seiring harga barang naik, biaya hidup pun meningkat.",
    answer: "物の値段が上がるにつれて、生活費も増えてきた。",
    kana: "もののねだんがあがるにつれて、せいかつひもふえてきた。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("生活費", "せいかつひ", "biaya hidup"),
    ],
  },
  {
    patternKey: "ni-tsurete",
    prompt: "Seiring anak-anak tumbuh besar, rumah ini terasa sempit.",
    answer: "子供が大きくなるにつれて、家が狭く感じられる。",
    kana: "こどもがおおきくなるにつれて、いえがせまくかんじられる。",
    keyVocab: [
      v("大きくなる", "おおきくなる", "tumbuh besar"),
      v("狭い", "せまい", "sempit"),
    ],
  },
  {
    patternKey: "ni-tsurete",
    prompt: "Seiring jumlah penduduk bertambah, masalah sampah juga bertambah.",
    answer: "人口が増えるにつれて、ゴミの問題も増えてきた。",
    kana: "じんこうがふえるにつれて、ごみのもんだいもふえてきた。",
    keyVocab: [
      v("人口", "じんこう", "jumlah penduduk"),
      v("ゴミ", "ゴミ", "sampah"),
    ],
  },

  // Pola 8 — わりに.
  {
    patternKey: "wari-ni",
    prompt: "Meskipun harganya mahal, restoran itu selalu ramai.",
    answer: "値段が高いわりに、あのレストランはいつも込んでいる。",
    kana: "ねだんがたかいわりに、あのれすとらんはいつもこんでいる。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("込んでいる", "こんでいる", "ramai"),
    ],
  },
  {
    patternKey: "wari-ni",
    prompt: "Untuk ukuran pemula, dia bermain tenis cukup baik.",
    answer: "初心者のわりに、彼はテニスが上手だ。",
    kana: "しょしんしゃのわりに、かれはてにすがじょうずだ。",
    keyVocab: [
      v("初心者", "しょしんしゃ", "pemula"),
      v("テニス", "テニス", "tenis"),
    ],
  },
  {
    patternKey: "wari-ni",
    prompt: "Meskipun rumahnya kecil, halamannya luas.",
    answer: "家が狭いわりに、庭は広い。",
    kana: "いえがせまいわりに、にわはひろい。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("狭い", "せまい", "sempit"),
    ],
  },
  {
    patternKey: "wari-ni",
    prompt: "Untuk ukuran usianya, nenek saya masih sangat aktif.",
    answer: "祖母は年齢のわりに、まだとても元気だ。",
    kana: "そぼはねんれいのわりに、まだとてもげんきだ。",
    keyVocab: [
      v("年齢", "ねんれい", "usia"),
      v("祖母", "そぼ", "nenek"),
    ],
  },
  {
    patternKey: "wari-ni",
    prompt: "Meskipun banyak yang memuji, saya belum merasa puas.",
    answer: "いろいろな人に褒められるわりに、まだ満足できない。",
    kana: "いろいろなひとにほめられるわりに、まだまんぞくできない。",
    keyVocab: [
      v("褒める", "ほめる", "memuji"),
      v("満足", "まんぞく", "puas"),
    ],
  },

  // Pola 9 — ものだから.
  {
    patternKey: "mono-dakara",
    prompt: "Karena anak saya sedang demam, saya izin pulang lebih awal.",
    answer: "子供が熱を出していたものだから、早く帰らせてもらいました。",
    kana: "こどもがねつをだしていたものだから、はやくかえらせてもらいました。",
    keyVocab: [
      v("熱を出す", "ねつをだす", "demam"),
      v("帰る", "かえる", "pulang"),
    ],
  },
  {
    patternKey: "mono-dakara",
    prompt: "Karena saya tidak tahu alamatnya, saya bertanya kepada orang itu.",
    answer: "住所が分からなかったものだから、その人に聞きました。",
    kana: "じゅうしょがわからなかったものだから、そのひとにききました。",
    keyVocab: [
      v("住所", "じゅうしょ", "alamat"),
      v("聞く", "きく", "bertanya"),
    ],
  },
  {
    patternKey: "mono-dakara",
    prompt: "Karena saya sangat gugup, saya tidak bisa berbicara sama sekali.",
    answer: "とても緊張していたものだから、何も話せませんでした。",
    kana: "とてもきんちょうしていたものだから、なにもはなせませんでした。",
    keyVocab: [
      v("緊張", "きんちょう", "gugup"),
      v("話す", "はなす", "berbicara"),
    ],
  },
  {
    patternKey: "mono-dakara",
    prompt: "Karena hujan deras, pertandingan itu akhirnya ditunda.",
    answer: "雨が激しかったものだから、試合は結局延びてしまった。",
    kana: "あめがはげしかったものだから、しあいはけっきょくのびてしまった。",
    keyVocab: [
      v("激しい", "はげしい", "deras"),
      v("延びる", "のびる", "ditunda"),
    ],
  },
  {
    patternKey: "mono-dakara",
    prompt: "Karena itu pertama kalinya saya naik pesawat, saya merasa sangat tegang.",
    answer: "初めて飛行機に乗ったものだから、とても緊張しました。",
    kana: "はじめてひこうきにのったものだから、とてもきんちょうしました。",
    keyVocab: [
      v("飛行機", "ひこうき", "pesawat"),
      v("初めて", "はじめて", "pertama kali"),
    ],
  },
];

export { questions };