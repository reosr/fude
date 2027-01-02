// Skenario latihan terjemahan bab 28 (kegiatan bersamaan, kebiasaan, dan alasan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 28,
  level: "N4",
  title: "Kegiatan Bersamaan, Kebiasaan, dan Alasan",
  patterns: [
    { key: "nagara", label: "Vます-stem + ながら", grammarIndex: 0 },
    { key: "te-imasu-kebiasaan", label: "Vて います（kebiasaan／pekerjaan）", grammarIndex: 1 },
    { key: "shi-shi", label: "普通形 + し、普通形 + し", grammarIndex: 2 },
    { key: "noni", label: "普通形 + のに", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — ながら.
  {
    patternKey: "nagara",
    prompt: "Saya mendengarkan radio sambil menyetir mobil.",
    answer: "ラジオを聞きながら、車を運転します。",
    kana: "らじおをききながら、くるまをうんてんします。",
    keyVocab: [
      v("ラジオ", "ラジオ", "radio"),
      v("車", "くるま", "mobil"),
      v("運転", "うんてん", "menyetir"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Ibu memasak sambil menyanyi.",
    answer: "母は歌を歌いながら、料理を作っています。",
    kana: "はははうたをうたいながら、りょうりをつくっています。",
    keyVocab: [
      v("歌", "うた", "lagu"),
      v("歌います", "うたいます", "menyanyi"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Dia berjalan di taman sambil menggandeng tangan anaknya.",
    answer: "彼は子どもの手を握りながら、公園を歩いています。",
    kana: "かれはこどものてをにぎりながら、こうえんをあるいています。",
    keyVocab: [
      v("手", "て", "tangan"),
      v("握ります", "にぎります", "menggenggam"),
      v("歩きます", "あるきます", "berjalan"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Kami berbincang sambil menikmati pemandangan gunung.",
    answer: "私たちは山の景色を見ながら、話していました。",
    kana: "わたしたちはやまのけしきをみながら、はなしていました。",
    keyVocab: [
      v("山", "やま", "gunung"),
      v("景色", "けしき", "pemandangan"),
      v("話します", "はなします", "berbincang"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Dia mengunyah permen karet sambil menonton drama.",
    answer: "彼はドラマを見ながら、ガムを噛んでいます。",
    kana: "かれはどらまをみながら、がむをかんでいます。",
    keyVocab: [
      v("ドラマ", "ドラマ", "drama"),
      v("ガム", "ガム", "permen karet"),
      v("噛みます", "かみます", "mengunyah"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Saya mencatat nama sambil mendengarkan penjelasan guru.",
    answer: "先生の説明を聞きながら、名前をメモします。",
    kana: "せんせいのせつめいをききながら、なまえをめもします。",
    keyVocab: [
      v("説明", "せつめい", "penjelasan"),
      v("名前", "なまえ", "nama"),
      v("メモします", "メモします", "mencatat"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Tolong jangan mendengarkan musik sambil mengendarai sepeda.",
    answer: "自転車に乗りながら音楽を聞かないでください。",
    kana: "じてんしゃにのりながらおんがくをきかないでください。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("乗ります", "のります", "mengendarai"),
      v("音楽", "おんがく", "musik"),
    ],
  },
  {
    patternKey: "nagara",
    prompt: "Sambil beristirahat, kami mendiskusikan rencana liburan.",
    answer: "休みながら、旅行の計画について話し合いました。",
    kana: "やすみながら、りょこうのけいかくについてはなしあいました。",
    keyVocab: [
      v("休みます", "やすみます", "beristirahat"),
      v("計画", "けいかく", "rencana"),
      v("話し合います", "はなしあいます", "mendiskusikan"),
    ],
  },

  // Pola 1 — Vて います (kebiasaan／pekerjaan).
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Saya rutin berenang di kolam setiap akhir pekan.",
    answer: "週末はプールで泳いでいます。",
    kana: "しゅうまつはぷーるでおよいでいます。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("プール", "プール", "kolam renang"),
      v("泳ぎます", "およぎます", "berenang"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Kakak laki-laki saya bekerja di kantor polisi.",
    answer: "兄は警察署で働いています。",
    kana: "あにはけいさつしょではたらいています。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("警察署", "けいさつしょ", "kantor polisi"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Adik perempuan saya les piano setiap hari Minggu.",
    answer: "妹は日曜日にピアノを習っています。",
    kana: "いもうとはにちようびにぴあのをならっています。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("日曜日", "にちようび", "hari Minggu"),
      v("習います", "ならいます", "les/belajar"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Ibu mengajar bahasa Jepang di SMA.",
    answer: "母は高校で日本語を教えています。",
    kana: "はははこうこうでにほんごをおしえています。",
    keyVocab: [
      v("高校", "こうこう", "SMA"),
      v("教えます", "おしえます", "mengajar"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Akhir-akhir ini saya hampir tidak pernah bermain game.",
    answer: "この頃はほとんどゲームをしていません。",
    kana: "このごろはほとんどげーむをしていません。",
    keyVocab: [
      v("この頃", "このごろ", "akhir-akhir ini"),
      v("ほとんど", "ほとんど", "hampir tidak"),
      v("ゲーム", "ゲーム", "permainan"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Kami sekeluarga rutin berbelanja ke supermarket setiap hari Minggu.",
    answer: "家族は日曜ごとにスーパーへ買い物に行っています。",
    kana: "かぞくはにちようごとにすーぱーへかいものにいっています。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("スーパー", "スーパー", "supermarket"),
      v("買い物", "かいもの", "berbelanja"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Dia menulis novel setiap malam.",
    answer: "彼は毎晩小説を書いています。",
    kana: "かれはまいばんしょうせつをかいています。",
    keyVocab: [
      v("毎晩", "まいばん", "setiap malam"),
      v("小説", "しょうせつ", "novel"),
      v("書きます", "かきます", "menulis"),
    ],
  },
  {
    patternKey: "te-imasu-kebiasaan",
    prompt: "Saya belajar ekonomi di universitas.",
    answer: "大学で経済を勉強しています。",
    kana: "だいがくでけいざいをべんきょうしています。",
    keyVocab: [
      v("大学", "だいがく", "universitas"),
      v("経済", "けいざい", "ekonomi"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },

  // Pola 2 — し、し.
  {
    patternKey: "shi-shi",
    prompt: "Karena bukunya ringan dan bahasanya mudah, saya suka membacanya.",
    answer: "この本は軽いし、言葉もやさしいし、読むのが好きです。",
    kana: "このほんはかるいし、ことばもやさしいし、よむのがすきです。",
    keyVocab: [
      v("軽い", "かるい", "ringan"),
      v("言葉", "ことば", "bahasa/kata"),
      v("やさしい", "やさしい", "mudah"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Pekerjaan ini menyenangkan dan gajinya juga tinggi.",
    answer: "この仕事は楽しいし、給料もいいです。",
    kana: "このしごとはたのしいし、きゅうりょうもいいです。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("楽しい", "たのしい", "menyenangkan"),
      v("給料", "きゅうりょう", "gaji"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Karena dia rajin dan tekun, dia pasti berhasil.",
    answer: "彼はまじめだし、熱心だし、きっと成功します。",
    kana: "かれはまじめだし、ねっしんだし、きっとせいこうします。",
    keyVocab: [
      v("まじめ", "まじめ", "rajin/serius"),
      v("熱心", "ねっしん", "tekun"),
      v("成功", "せいこう", "berhasil"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Karena hari Minggu dan tidak ada PR, ayo menonton film.",
    answer: "日曜日だし、宿題もないし、映画を見ましょう。",
    kana: "にちようびだし、しゅくだいもないし、えいがをみましょう。",
    keyVocab: [
      v("宿題", "しゅくだい", "PR"),
      v("映画", "えいが", "film"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Karena harganya murah dan rasanya enak, kue ini laris.",
    answer: "このケーキは安いし、味もいいし、よく売れます。",
    kana: "このけーきはやすいし、あじもいいし、よくうれます。",
    keyVocab: [
      v("安い", "やすい", "murah"),
      v("味", "あじ", "rasa"),
      v("売れます", "うれます", "laris"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Kamar ini luas dan terang, jadi tinggal pun nyaman.",
    answer: "この部屋は広いし、明るいし、住みやすいです。",
    kana: "このへやはひろいし、あかるいし、すみやすいです。",
    keyVocab: [
      v("広い", "ひろい", "luas"),
      v("明るい", "あかるい", "terang"),
      v("住みやすい", "すみやすい", "nyaman untuk ditinggali"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Kota ini tenang dan udaranya bersih, jadi saya suka.",
    answer: "この町は静かだし、空気もきれいだし、好きです。",
    kana: "このまちはしずかだし、くうきもきれいだし、すきです。",
    keyVocab: [
      v("静か", "しずか", "tenang"),
      v("空気", "くうき", "udara"),
    ],
  },
  {
    patternKey: "shi-shi",
    prompt: "Dia pandai memasak dan juga mengerti bahasa Inggris.",
    answer: "彼は料理が上手だし、英語も分かります。",
    kana: "かれはりょうりがじょうずだし、えいごもわかります。",
    keyVocab: [
      v("上手", "じょうず", "pandai"),
      v("英語", "えいご", "bahasa Inggris"),
    ],
  },

  // Pola 3 — のに.
  {
    patternKey: "noni",
    prompt: "Padahal sudah memakai kacamata, tulisan itu tetap tidak terlihat.",
    answer: "眼鏡をかけているのに、あの字がまだ見えません。",
    kana: "めがねをかけているのに、あのじがまだみえません。",
    keyVocab: [
      v("眼鏡", "めがね", "kacamata"),
      v("字", "じ", "tulisan/huruf"),
      v("見えます", "みえます", "terlihat"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah jam sebelas malam, adik masih menonton TV.",
    answer: "もう夜十一時なのに、弟はまだテレビを見ています。",
    kana: "もうよるじゅういちじなのに、おとうとはまだてれびをみています。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("十一時", "じゅういちじ", "jam sebelas"),
      v("弟", "おとうと", "adik laki-laki"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal tiketnya mahal, konser itu langsung sold out.",
    answer: "チケットは高いのに、コンサートはすぐ売り切れました。",
    kana: "ちけっとはたかいのに、こんさーとはすぐうりきれました。",
    keyVocab: [
      v("高い", "たかい", "mahal"),
      v("コンサート", "コンサート", "konser"),
      v("売り切れます", "うりきれます", "sold out/habis terjual"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal resepnya sederhana, hasil masakannya sangat enak.",
    answer: "レシピは簡単なのに、料理はとてもおいしくできました。",
    kana: "れしぴはかんたんなのに、りょうりはとてもおいしくできました。",
    keyVocab: [
      v("レシピ", "レシピ", "resep"),
      v("簡単", "かんたん", "sederhana"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah minum banyak air, saya masih haus.",
    answer: "水をたくさん飲んだのに、まだ喉が渇いています。",
    kana: "みずをたくさん のんだのに、まだのどがかわいています。",
    keyVocab: [
      v("水", "みず", "air"),
      v("喉", "のど", "tenggorokan"),
      v("渇きます", "かわきます", "haus"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah janji datang pukul tujuh, dia datang pukul sembilan.",
    answer: "七時に来る約束をしたのに、彼は九時に来ました。",
    kana: "しちじにくるやくそくをしたのに、かれはくじにきました。",
    keyVocab: [
      v("約束", "やくそく", "janji"),
      v("七時", "しちじ", "jam tujuh"),
      v("九時", "くじ", "jam sembilan"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal dia masih pelajar, dia sudah bekerja di kafe.",
    answer: "彼はまだ学生なのに、カフェで働いています。",
    kana: "かれはまだがくせいなのに、かふぇではたらいています。",
    keyVocab: [
      v("学生", "がくせい", "pelajar"),
      v("カフェ", "カフェ", "kafe"),
    ],
  },
];

export { questions };