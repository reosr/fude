// Skenario latihan terjemahan bab 56 (N3 Bunpou 6).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 56,
  level: "N3",
  title: "N3 Bunpou 6: Sikap, Konsesi, dan Prasyarat",
  patterns: [
    { key: "nagara-mo", label: "～ながらも", grammarIndex: 0 },
    { key: "you-to-shinai", label: "～ようとしない", grammarIndex: 1 },
    { key: "tsumori-de", label: "～つもりで／～つもりだった", grammarIndex: 2 },
    { key: "te-goran", label: "～てごらん", grammarIndex: 3 },
    { key: "te-miseru", label: "～てみせる", grammarIndex: 4 },
    { key: "nai-koto-ni-wa", label: "～ないことには", grammarIndex: 5 },
    { key: "ni-shitemo", label: "～にしても", grammarIndex: 6 },
    { key: "to-shitemo", label: "～としても", grammarIndex: 7 },
    { key: "te-bakari-iru", label: "～てばかりいる", grammarIndex: 8 },
  ],
};

const questions = [
  // Pola 0 — ながらも.
  {
    patternKey: "nagara-mo",
    prompt: "Meskipun tinggal jauh dari stasiun, dia tetap bersepeda ke kantor setiap hari.",
    answer: "駅から遠いながらも、彼は毎日自転車で会社へ通っている。",
    kana: "えきからとおいながらも、かれはまいにちじてんしゃでかいしゃへかよっている。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("通う", "かよう", "pergi rutin"),
    ],
  },
  {
    patternKey: "nagara-mo",
    prompt: "Meskipun masih pelajar, dia sudah membuka usaha kecil.",
    answer: "学生でありながらも、彼はもう小さな店を開いている。",
    kana: "がくせいでありながらも、かれはもうちいさなみせをひらいている。",
    keyVocab: [
      v("学生", "がくせい", "pelajar"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "nagara-mo",
    prompt: "Meskipun harganya mahal, banyak orang tetap membelinya.",
    answer: "値段が高いながらも、たくさんの人が買っている。",
    kana: "ねだんがたかいながらも、たくさんのひとがかっている。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "nagara-mo",
    prompt: "Meskipun hujan turun deras, pertandingan tetap berlanjut.",
    answer: "雨が激しく降りながらも、試合は続いた。",
    kana: "あめがはげしくふりながらも、しあいはつづいた。",
    keyVocab: [
      v("激しい", "はげしい", "deras"),
      v("続く", "つづく", "berlanjut"),
    ],
  },
  {
    patternKey: "nagara-mo",
    prompt: "Meskipun masih pemula, dia aktif berbicara dalam bahasa Jepang.",
    answer: "初心者でありながらも、彼は積極的に日本語で話す。",
    kana: "しょしんしゃでありながらも、かれはせっきょくてきににほんごではなす。",
    keyVocab: [
      v("初心者", "しょしんしゃ", "pemula"),
      v("積極的", "せっきょくてき", "aktif"),
    ],
  },

  // Pola 1 — ようとしない.
  {
    patternKey: "you-to-shinai",
    prompt: "Adik tidak mau membereskan mainannya sendiri.",
    answer: "弟は自分のおもちゃを片付けようとしない。",
    kana: "おとうとはじぶんのおもちゃをかたづけようとしない。",
    keyVocab: [
      v("おもちゃ", "おもちゃ", "mainan"),
      v("片付ける", "かたづける", "membereskan"),
    ],
  },
  {
    patternKey: "you-to-shinai",
    prompt: "Dia tidak mau mendengarkan nasihat orang tua.",
    answer: "彼は親のアドバイスを聞こうとしない。",
    kana: "かれはおやのあどばいすをきこうとしない。",
    keyVocab: [
      v("親", "おや", "orang tua"),
      v("アドバイス", "アドバイス", "nasihat"),
    ],
  },
  {
    patternKey: "you-to-shinai",
    prompt: "Meskipun hujan, kucing itu tidak mau masuk ke kandangnya.",
    answer: "猫は雨の日でも小屋に入ろうとしない。",
    kana: "ねこはあめのひでもこやにはいろうとしない。",
    keyVocab: [
      v("猫", "ねこ", "kucing"),
      v("小屋", "こや", "kandang"),
    ],
  },
  {
    patternKey: "you-to-shinai",
    prompt: "Tamu itu tidak mau mencoba makanan pedas.",
    answer: "お客さんは辛い料理を食べようとしない。",
    kana: "おきゃくさんはからいりょうりをたべようとしない。",
    keyVocab: [
      v("お客さん", "おきゃくさん", "tamu"),
      v("辛い", "からい", "pedas"),
    ],
  },
  {
    patternKey: "you-to-shinai",
    prompt: "Segala macam sudah dijelaskan, tetapi dia tetap tidak mau mengerti.",
    answer: "いくら説明しても、彼は理解しようとしない。",
    kana: "いくらせつめいしても、かれはりかいしようとしない。",
    keyVocab: [
      v("説明", "せつめい", "penjelasan"),
      v("理解", "りかい", "mengerti"),
    ],
  },

  // Pola 2 — つもりで／つもりだった.
  {
    patternKey: "tsumori-de",
    prompt: "Saya mengira sudah mematikan AC, tetapi ternyata masih menyala.",
    answer: "エアコンを消したつもりだったが、まだついていた。",
    kana: "えあこんをけしたつもりだったが、まだついていた。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("消す", "けす", "mematikan"),
    ],
  },
  {
    patternKey: "tsumori-de",
    prompt: "Saya bermaksud menasihatinya dengan baik, tetapi dia marah.",
    answer: "親切のつもりで注意したが、相手は怒ってしまった。",
    kana: "しんせつのつもりでちゅういしたが、あいてはおこってしまった。",
    keyVocab: [
      v("親切", "しんせつ", "kebaikan"),
      v("注意", "ちゅうい", "menasihati"),
    ],
  },
  {
    patternKey: "tsumori-de",
    prompt: "Saya mengira sudah mengunci pintu, tetapi pintunya masih terbuka.",
    answer: "ドアの鍵をかけたつもりだったが、開いていた。",
    kana: "どあのかぎをかけたつもりだったが、あいていた。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("開く", "あく", "terbuka"),
    ],
  },
  {
    patternKey: "tsumori-de",
    prompt: "Saya mengira sudah menyerahkan laporan, tetapi lupa membawanya.",
    answer: "レポートを出したつもりだったが、家に忘れてきた。",
    kana: "れぽーとをだしたつもりだったが、いえにわすれてきた。",
    keyVocab: [
      v("レポート", "レポート", "laporan"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },
  {
    patternKey: "tsumori-de",
    prompt: "Saya membeli bunga dengan anggapan sebagai kejutan untuk ibu.",
    answer: "母へのサプライズのつもりで、花を買った。",
    kana: "ははへのさぷらいずのつもりで、はなをかった。",
    keyVocab: [
      v("花", "はな", "bunga"),
      v("買う", "かう", "membeli"),
    ],
  },

  // Pola 3 — てごらん.
  {
    patternKey: "te-goran",
    prompt: "Coba tulis namamu di sini.",
    answer: "ここに名前を書いてごらん。",
    kana: "ここになまえをかいてごらん。",
    keyVocab: [
      v("名前", "なまえ", "nama"),
      v("書く", "かく", "menulis"),
    ],
  },
  {
    patternKey: "te-goran",
    prompt: "Coba telepon dia sekarang.",
    answer: "今すぐ彼に電話してごらん。",
    kana: "いますぐかれにでんわしてごらん。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("今", "いま", "sekarang"),
    ],
  },
  {
    patternKey: "te-goran",
    prompt: "Kalau bingung, coba tanyakan pada guru.",
    answer: "困ったら、先生に聞いてごらん。",
    kana: "こまったら、せんせいにきいてごらん。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("聞く", "きく", "bertanya"),
    ],
  },
  {
    patternKey: "te-goran",
    prompt: "Coba buka jendela ini, pasti sejuk.",
    answer: "この窓を開けてごらん。きっと涼しいよ。",
    kana: "このまどをあけてごらん。きっとすずしいよ。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("涼しい", "すずしい", "sejuk"),
    ],
  },
  {
    patternKey: "te-goran",
    prompt: "Coba baca kalimat ini dengan suara keras.",
    answer: "この文を声に出して読んでごらん。",
    kana: "このぶんをこえにだしてよんでごらん。",
    keyVocab: [
      v("文", "ぶん", "kalimat"),
      v("声", "こえ", "suara"),
    ],
  },

  // Pola 4 — てみせる.
  {
    patternKey: "te-miseru",
    prompt: "Saya pasti akan memenangkan lomba maraton itu.",
    answer: "私はあのマラソン大会で必ず優勝してみせる。",
    kana: "わたしはあのまらそんたいかいでかならずゆうしょうしてみせる。",
    keyVocab: [
      v("大会", "たいかい", "lomba"),
      v("優勝", "ゆうしょう", "juara"),
    ],
  },
  {
    patternKey: "te-miseru",
    prompt: "Saya akan menyelesaikan pekerjaan ini sebelum libur apa pun yang terjadi.",
    answer: "どんなに時間がなくても、この仕事は休みまでに終わらせてみせる。",
    kana: "どんなにじかんがなくても、このしごとはやすみまでにおわらせてみせる。",
    keyVocab: [
      v("時間", "じかん", "waktu"),
      v("終わらせる", "おわらせる", "menyelesaikan"),
    ],
  },
  {
    patternKey: "te-miseru",
    prompt: "Dia bermain gitar di depan semua orang untuk memperlihatkannya.",
    answer: "彼はみんなの前でギターを弾いてみせた。",
    kana: "かれはみんなのまえでぎたーをひいてみせた。",
    keyVocab: [
      v("ギター", "ギター", "gitar"),
      v("弾く", "ひく", "bermain (alat musik)"),
    ],
  },
  {
    patternKey: "te-miseru",
    prompt: "Saya pasti akan membesarkan toko keluarga ini.",
    answer: "この家族の店を、必ず大きくしてみせる。",
    kana: "このかぞくのみせを、かならずおおきくしてみせる。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "te-miseru",
    prompt: "Apa pun yang dikatakan orang, saya akan mewujudkan impian saya.",
    answer: "周りに何を言われても、自分の夢を必ず実現してみせる。",
    kana: "まわりになにをいわれても、じぶんのゆめをかならずじつげんしてみせる。",
    keyVocab: [
      v("夢", "ゆめ", "impian"),
      v("実現", "じつげん", "mewujudkan"),
    ],
  },

  // Pola 5 — ないことには.
  {
    patternKey: "nai-koto-ni-wa",
    prompt: "Kalau belum membaca sampai akhir, tidak tahu apakah ceritanya menarik.",
    answer: "最後まで読んでみないことには、面白いかどうかわからない。",
    kana: "さいごまでよんでみないことには、おもしろいかどうかわからない。",
    keyVocab: [
      v("最後", "さいご", "akhir"),
      v("面白い", "おもしろい", "menarik"),
    ],
  },
  {
    patternKey: "nai-koto-ni-wa",
    prompt: "Kalau belum tinggal di sana, tidak akan mengerti kenyamanan kota itu.",
    answer: "一度住んでみないことには、その町の良さはわからない。",
    kana: "いちどすんでみないことには、そのまちのよさはわからない。",
    keyVocab: [
      v("一度", "いちど", "sekali"),
      v("町", "まち", "kota"),
    ],
  },
  {
    patternKey: "nai-koto-ni-wa",
    prompt: "Kalau belum mencoba sendiri, tidak tahu seberapa sulit pekerjaan itu.",
    answer: "自分でやってみないことには、この仕事の大変さはわからない。",
    kana: "じぶんでやってみないことには、このしごとのたいへんさはわからない。",
    keyVocab: [
      v("大変さ", "たいへんさ", "kesulitan"),
      v("仕事", "しごと", "pekerjaan"),
    ],
  },
  {
    patternKey: "nai-koto-ni-wa",
    prompt: "Kalau belum bertanya kepada orang yang bersangkutan, tidak bisa memastikan tanggalnya.",
    answer: "担当の人に聞いてみないことには、日付ははっきりしない。",
    kana: "たんとうのひとにきいてみないことには、ひづけははっきりしない。",
    keyVocab: [
      v("担当", "たんとう", "penanggung jawab"),
      v("日付", "ひづけ", "tanggal"),
    ],
  },
  {
    patternKey: "nai-koto-ni-wa",
    prompt: "Kalau belum melihat lokasi, tidak bisa memutuskan apakah akan membeli rumah.",
    answer: "家を実際に見ないことには、買うかどうか決められない。",
    kana: "いえをじっさいにみないことには、かうかどうかきめられない。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("決める", "きめる", "memutuskan"),
    ],
  },

  // Pola 6 — にしても.
  {
    patternKey: "ni-shitemo",
    prompt: "Sekalipun lewat telepon atau email, sebaiknya membalas dengan cepat.",
    answer: "電話にしても、メールにしても、返事は早くしたほうがいい。",
    kana: "でんわにしても、めーるにしても、へんじははやくしたほうがいい。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("返事", "へんじ", "balasan"),
    ],
  },
  {
    patternKey: "ni-shitemo",
    prompt: "Sekalipun masih belum berpengalaman, sebaiknya jangan takut mencoba.",
    answer: "経験が浅いにしても、挑戦する前にあきらめるべきではない。",
    kana: "けいけんがあさいにしても、ちょうせんするまえにあきらめるべきではない。",
    keyVocab: [
      v("経験", "けいけん", "pengalaman"),
      v("挑戦", "ちょうせん", "mencoba"),
    ],
  },
  {
    patternKey: "ni-shitemo",
    prompt: "Sekalipun itu kesalahan kecil, tetap sebaiknya minta maaf.",
    answer: "小さなミスにしても、謝るべきだ。",
    kana: "ちいさなみすにしても、あやまるべきだ。",
    keyVocab: [
      v("ミス", "ミス", "kesalahan"),
      v("謝る", "あやまる", "minta maaf"),
    ],
  },
  {
    patternKey: "ni-shitemo",
    prompt: "Sekalipun sedang di luar negeri, dia tetap mencari masakan Indonesia.",
    answer: "海外にいるにしても、インドネシアの料理が恋しくなる。",
    kana: "かいがいにいるにしても、いんどねしあのりょうりがこいしくなる。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("恋しい", "こいしい", "rindu"),
    ],
  },
  {
    patternKey: "ni-shitemo",
    prompt: "Sekalipun latihan berat, jangan sampai melupakan istirahat.",
    answer: "練習が大変にしても、休むことを忘れてはいけない。",
    kana: "れんしゅうがたいへんにしても、やすむことをわすれてはいけない。",
    keyVocab: [
      v("練習", "れんしゅう", "latihan"),
      v("忘れる", "わすれる", "melupakan"),
    ],
  },

  // Pola 7 — としても.
  {
    patternKey: "to-shitemo",
    prompt: "Sekalipun gajinya naik, saya tidak ingin bekerja di perusahaan ini.",
    answer: "たとえ給料が上がるとしても、この会社では働きたくない。",
    kana: "たとえきゅうりょうがあがるとしても、このかいしゃではたらきたくない。",
    keyVocab: [
      v("給料", "きゅうりょう", "gaji"),
      v("働く", "はたらく", "bekerja"),
    ],
  },
  {
    patternKey: "to-shitemo",
    prompt: "Sekalipun dia menolak, saya berniat melanjutkan rencana ini.",
    answer: "彼が反対だとしても、私はこの計画を進めるつもりだ。",
    kana: "かれがはんたいだとしても、わたしはこのけいかくをすすめるつもりだ。",
    keyVocab: [
      v("反対", "はんたい", "menolak"),
      v("計画", "けいかく", "rencana"),
    ],
  },
  {
    patternKey: "to-shitemo",
    prompt: "Sekalipun ini toko murah, kalau rasanya tidak enak saya tidak akan pergi lagi.",
    answer: "安い店だとしても、味が悪ければ二度と行かない。",
    kana: "やすいみせだとしても、あじがわるければにどといかない。",
    keyVocab: [
      v("味", "あじ", "rasa"),
      v("二度と", "にどと", "tidak akan lagi"),
    ],
  },
  {
    patternKey: "to-shitemo",
    prompt: "Sekalipun hari libur, saya bangun pada jam yang sama seperti biasa.",
    answer: "休みだとしても、朝はいつもと同じ時間に起きる。",
    kana: "やすみだとしても、あさはいつもとおなじじかんにおきる。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("同じ", "おなじ", "sama"),
    ],
  },
  {
    patternKey: "to-shitemo",
    prompt: "Sekalipun akan gagal, saya ingin mencoba sekali.",
    answer: "たとえ失敗するとしても、一度は挑戦したい。",
    kana: "たとえしっぱいするとしても、いちどはちょうせんしたい。",
    keyVocab: [
      v("失敗", "しっぱい", "gagal"),
      v("挑戦", "ちょうせん", "mencoba"),
    ],
  },

  // Pola 8 — てばかりいる.
  {
    patternKey: "te-bakari-iru",
    prompt: "Dia terus-menerus hanya melihat ponsel sepanjang hari.",
    answer: "彼は一日中スマホを見てばかりいる。",
    kana: "かれはいちにちじゅうすまほをみてばかりいる。",
    keyVocab: [
      v("一日中", "いちにちじゅう", "sepanjang hari"),
      v("スマホ", "スマホ", "ponsel"),
    ],
  },
  {
    patternKey: "te-bakari-iru",
    prompt: "Adik perempuan saya terus-menerus menonton TV dan tidak belajar.",
    answer: "妹はテレビを見てばかりいて、勉強しない。",
    kana: "いもうとはてれびをみてばかりいて、べんきょうしない。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "te-bakari-iru",
    prompt: "Akhir pekan dia hanya tidur di sofa terus dan tidak keluar rumah.",
    answer: "週末はソファで寝てばかりいて、外へ出ない。",
    kana: "しゅうまつはそふぁでねてばかりいて、そとへでない。",
    keyVocab: [
      v("ソファ", "ソファ", "sofa"),
      v("外", "そと", "luar"),
    ],
  },
  {
    patternKey: "te-bakari-iru",
    prompt: "Anjing ini terus-menerus menggonggong ribut.",
    answer: "この犬はうるさく吠えてばかりいる。",
    kana: "このいぬはうるさくほえてばかりいる。",
    keyVocab: [
      v("犬", "いぬ", "anjing"),
      v("吠える", "ほえる", "menggonggong"),
    ],
  },
  {
    patternKey: "te-bakari-iru",
    prompt: "Dia terus-menerus minum alkohol dan tidak berolahraga.",
    answer: "彼はお酒を飲んでばかりいて、運動をしない。",
    kana: "かれはおさけをのんでばかりいて、うんどうをしない。",
    keyVocab: [
      v("お酒", "おさけ", "alkohol"),
      v("運動", "うんどう", "olahraga"),
    ],
  },
];

export { questions };