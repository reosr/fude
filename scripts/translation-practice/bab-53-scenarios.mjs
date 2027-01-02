// Skenario latihan terjemahan bab 53 (N3 Bunpou 3).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 53,
  level: "N3",
  title: "N3 Bunpou 3: Nasihat, Penilaian, dan Sudut Pandang",
  patterns: [
    { key: "koto-da", label: "～ことだ", grammarIndex: 0 },
    { key: "beki-da", label: "～べきだ／～べきではない", grammarIndex: 1 },
    { key: "kuse-ni", label: "～くせに", grammarIndex: 2 },
    { key: "ni-chigai-nai", label: "～にちがいない", grammarIndex: 3 },
    { key: "ni-totte", label: "～にとって", grammarIndex: 5 },
    { key: "ppanashi", label: "～っぱなし", grammarIndex: 8 },
    { key: "hanmen", label: "～反面", grammarIndex: 13 },
    { key: "shika-nai", label: "～しかない", grammarIndex: 16 },
    { key: "ppoi", label: "～っぽい", grammarIndex: 19 },
    { key: "gatai", label: "～がたい", grammarIndex: 20 },
  ],
};

const questions = [
  // Pola 0 — ことだ.
  {
    patternKey: "koto-da",
    prompt: "Kalau ingin menurunkan berat badan, sebaiknya berjalan kaki setiap hari.",
    answer: "体重を減らしたいなら、毎日歩くことだ。",
    kana: "たいじゅうをへらしたいなら、まいにちあるくことだ。",
    keyVocab: [
      v("体重", "たいじゅう", "berat badan"),
      v("減らす", "へらす", "menurunkan"),
    ],
  },
  {
    patternKey: "koto-da",
    prompt: "Kalau ingin menguasai masakan, sebaiknya berlatih dasar-dasarnya dulu.",
    answer: "料理を覚えたいなら、まず基本を練習することだ。",
    kana: "りょうりをおぼえたいなら、まずきほんをれんしゅうすることだ。",
    keyVocab: [
      v("基本", "きほん", "dasar"),
      v("練習", "れんしゅう", "latihan"),
    ],
  },
  {
    patternKey: "koto-da",
    prompt: "Kalau ingin tidur nyenyak, sebaiknya tidak minum kopi sore hari.",
    answer: "よく眠りたいなら、午後はコーヒーを飲まないことだ。",
    kana: "よくねむりたいなら、ごごはこーひーをのまないことだ。",
    keyVocab: [
      v("午後", "ごご", "sore"),
      v("コーヒー", "コーヒー", "kopi"),
    ],
  },
  {
    patternKey: "koto-da",
    prompt: "Kalau tidak ingin tersesat, sebaiknya melihat peta sebelum berangkat.",
    answer: "道に迷いたくないなら、出かける前に地図を見ることだ。",
    kana: "みちにまよいたくないなら、でかけるまえにちずをみることだ。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("出かける", "でかける", "berangkat"),
    ],
  },
  {
    patternKey: "koto-da",
    prompt: "Sebaiknya tidak merokok di dalam ruangan.",
    answer: "部屋の中でタバコを吸わないことだ。",
    kana: "へやのなかでたばこをすわないことだ。",
    keyVocab: [
      v("タバコ", "タバコ", "rokok"),
      v("吸う", "すう", "menghisap"),
    ],
  },

  // Pola 1 — べきだ／べきではない.
  {
    patternKey: "beki-da",
    prompt: "Kita seharusnya tidak membuang sampah di jalan.",
    answer: "道にゴミを捨てるべきではない。",
    kana: "みちにごみをすてるべきではない。",
    keyVocab: [
      v("ゴミ", "ゴミ", "sampah"),
      v("捨てる", "すてる", "membuang"),
    ],
  },
  {
    patternKey: "beki-da",
    prompt: "Kita seharusnya menghormati pendapat orang lain.",
    answer: "相手の意見を尊重するべきだ。",
    kana: "あいてのいけんをそんちょうするべきだ。",
    keyVocab: [
      v("意見", "いけん", "pendapat"),
      v("尊重", "そんちょう", "menghormati"),
    ],
  },
  {
    patternKey: "beki-da",
    prompt: "Seharusnya kita tidak menilai orang hanya dari penampilannya.",
    answer: "人の外見だけで判断するべきではない。",
    kana: "ひとのがいけんだけではんだんするべきではない。",
    keyVocab: [
      v("外見", "がいけん", "penampilan"),
      v("判断", "はんだん", "menilai"),
    ],
  },
  {
    patternKey: "beki-da",
    prompt: "Saya rasa kita seharusnya menghargai waktu orang lain.",
    answer: "人の時間を大切にするべきだと思う。",
    kana: "ひとのじかんをたいせつにするべきだおもう。",
    keyVocab: [
      v("大切", "たいせつ", "berharga"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "beki-da",
    prompt: "Apakah saya seharusnya membayar sendiri?",
    answer: "自分で払うべきですか。",
    kana: "じぶんではらうべきですか。",
    keyVocab: [
      v("自分", "じぶん", "sendiri"),
      v("払う", "はらう", "membayar"),
    ],
  },

  // Pola 2 — くせに.
  {
    patternKey: "kuse-ni",
    prompt: "Padahal dia tidak bisa berenang, dia ikut pergi ke kolam renang.",
    answer: "泳げないくせに、プールへ行くと言った。",
    kana: "およげないくせに、ぷーるへいくといった。",
    keyVocab: [
      v("泳ぐ", "およぐ", "berenang"),
      v("プール", "プール", "kolam renang"),
    ],
  },
  {
    patternKey: "kuse-ni",
    prompt: "Padahal masih pelajar, dia punya mobil sendiri.",
    answer: "学生のくせに、自分の車を持っている。",
    kana: "がくせいのくせに、じぶんのくるまをもっている。",
    keyVocab: [
      v("学生", "がくせい", "pelajar"),
      v("車", "くるま", "mobil"),
    ],
  },
  {
    patternKey: "kuse-ni",
    prompt: "Padahal belum membaca bukunya, dia menjawab pertanyaan dengan yakin.",
    answer: "本を読んでいないくせに、自信を持って答えた。",
    kana: "ほんをよんでいないくせに、じしんをもってこたえた。",
    keyVocab: [
      v("自信", "じしん", "percaya diri"),
      v("答える", "こたえる", "menjawab"),
    ],
  },
  {
    patternKey: "kuse-ni",
    prompt: "Padahal dia bilang lelah, dia masih bermain game.",
    answer: "疲れたと言うくせに、まだゲームをしている。",
    kana: "つかれたというくせに、まだげーむをしている。",
    keyVocab: [
      v("疲れた", "つかれた", "lelah"),
      v("ゲーム", "ゲーム", "game"),
    ],
  },
  {
    patternKey: "kuse-ni",
    prompt: "Padahal kantornya dekat, dia selalu datang terlambat.",
    answer: "会社が近いくせに、彼は毎日遅刻する。",
    kana: "かいしゃがちかいくせに、かれはまいにちちこくする。",
    keyVocab: [
      v("近い", "ちかい", "dekat"),
      v("遅刻", "ちこく", "terlambat"),
    ],
  },

  // Pola 3 — にちがいない.
  {
    patternKey: "ni-chigai-nai",
    prompt: "Karena dia pergi ke perpustakaan setiap hari, dia pasti lulus ujian.",
    answer: "毎日図書館に通っているから、試験に合格するに違いない。",
    kana: "まいにちとしょかんにかよっているから、しけんにごうかくするにちがいない。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("合格", "ごうかく", "lulus"),
    ],
  },
  {
    patternKey: "ni-chigai-nai",
    prompt: "Karena telepon di kantor tidak diangkat, dia pasti sedang rapat.",
    answer: "会社の電話に出ないから、彼は会議中に違いない。",
    kana: "かいしゃのでんわにでないから、かれはかいぎちゅうにちがいない。",
    keyVocab: [
      v("電話", "でんわ", "telepon"),
      v("会議中", "かいぎちゅう", "sedang rapat"),
    ],
  },
  {
    patternKey: "ni-chigai-nai",
    prompt: "Karena hujannya sangat deras, pertandingan besok pasti dibatalkan.",
    answer: "雨がこんなに激しいから、明日の試合は中止になるに違いない。",
    kana: "あめがこんなにはげしいから、あしたのしあいはちゅうしになるにちがいない。",
    keyVocab: [
      v("激しい", "はげしい", "deras"),
      v("試合", "しあい", "pertandingan"),
    ],
  },
  {
    patternKey: "ni-chigai-nai",
    prompt: "Karena anak itu tersenyum terus, pasti ada sesuatu yang menyenangkan.",
    answer: "子供がずっと笑っているから、何かいいことがあったに違いない。",
    kana: "こどもがずっとわらっているから、なにかいいことがあったにちがいない。",
    keyVocab: [
      v("笑う", "わらう", "tersenyum"),
      v("いいこと", "いいこと", "hal baik"),
    ],
  },
  {
    patternKey: "ni-chigai-nai",
    prompt: "Orang yang memakai jas putih bersih itu pasti seorang dokter.",
    answer: "清潔な白い服を着ているあの人は、医者に違いない。",
    kana: "せいけつなしろいふくをきているあのひとは、いしゃにちがいない。",
    keyVocab: [
      v("清潔", "せいけつ", "bersih"),
      v("医者", "いしゃ", "dokter"),
    ],
  },

  // Pola 4 — にとって.
  {
    patternKey: "ni-totte",
    prompt: "Bagi seekor ikan, air bersih sangat penting.",
    answer: "魚にとって、きれいな水はとても大切だ。",
    kana: "さかなにとって、きれいなみずはとてもたいせつだ。",
    keyVocab: [
      v("魚", "さかな", "ikan"),
      v("水", "みず", "air"),
    ],
  },
  {
    patternKey: "ni-totte",
    prompt: "Bagi saya, waktu berharga lebih mahal daripada uang.",
    answer: "私にとって、お金より時間のほうが大切だ。",
    kana: "わたしにとって、おかねよりじかんのほうがたいせつだ。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "ni-totte",
    prompt: "Bagi orang tua, kesehatan anak adalah hal terpenting.",
    answer: "親にとって、子供の健康は何よりも大切だ。",
    kana: "おやにとって、こどものけんこうはなによりもたいせつだ。",
    keyVocab: [
      v("親", "おや", "orang tua"),
      v("健康", "けんこう", "kesehatan"),
    ],
  },
  {
    patternKey: "ni-totte",
    prompt: "Bagi siswa baru, kehidupan sekolah di Jepang sangat sulit.",
    answer: "新入生にとって、日本の学校生活はとても大変だ。",
    kana: "しんにゅうせいにとって、にほんのがっこうせいかつはとてもたいへんだ。",
    keyVocab: [
      v("新入生", "しんにゅうせい", "siswa baru"),
      v("学校生活", "がっこうせいかつ", "kehidupan sekolah"),
    ],
  },
  {
    patternKey: "ni-totte",
    prompt: "Bagi pegawai yang bekerja dari rumah, komputer adalah kebutuhan utama.",
    answer: "在宅勤務の人にとって、パソコンは大切な道具だ。",
    kana: "ざいたくきんむのひとにとって、ぱそこんはたいせつなどうぐだ。",
    keyVocab: [
      v("在宅勤務", "ざいたくきんむ", "kerja dari rumah"),
      v("道具", "どうぐ", "alat"),
    ],
  },

  // Pola 5 — っぱなし.
  {
    patternKey: "ppanashi",
    prompt: "Saya pergi keluar dengan jendela terbuka begitu saja.",
    answer: "窓を開けっぱなしで出かけてしまった。",
    kana: "まどをあけっぱなしででかけてしまった。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("出かける", "でかける", "pergi keluar"),
    ],
  },
  {
    patternKey: "ppanashi",
    prompt: "Saya tertidur tanpa sadar padahal televisi masih menyala.",
    answer: "テレビをつけっぱなしで、いつのまにか眠ってしまった。",
    kana: "てれびをつけっぱなしで、いつのまにかねむってしまった。",
    keyVocab: [
      v("テレビ", "テレビ", "televisi"),
      v("眠る", "ねむる", "tertidur"),
    ],
  },
  {
    patternKey: "ppanashi",
    prompt: "Saya membiarkan keran air menyala begitu saja sejak pagi.",
    answer: "朝から水道の水を出しっぱなしにしている。",
    kana: "あさからすいどうのみずをだしっぱなしにしている。",
    keyVocab: [
      v("水道", "すいどう", "keran air"),
      v("出す", "だす", "menyalakan/mengeluarkan"),
    ],
  },
  {
    patternKey: "ppanashi",
    prompt: "Karena kursinya penuh, saya terpaksa berdiri terus di kereta.",
    answer: "席が空いていなかったので、電車の中でずっと立ちっぱなしだった。",
    kana: "せきがあいていなかったので、でんしゃのなかでずっとたちっぱなしだった。",
    keyVocab: [
      v("席", "せき", "kursi"),
      v("立つ", "たつ", "berdiri"),
    ],
  },
  {
    patternKey: "ppanashi",
    prompt: "Dia membaca buku itu sampai halaman terakhir dalam sekali duduk.",
    answer: "彼は一晩中起きっぱなしで本を読んでいた。",
    kana: "かれはひとばんじゅうおきっぱなしでほんをよんでいた。",
    keyVocab: [
      v("一晩中", "ひとばんじゅう", "sepanjang malam"),
      v("起きる", "おきる", "bangun/tetap terjaga"),
    ],
  },

  // Pola 6 — 反面.
  {
    patternKey: "hanmen",
    prompt: "Pekerjaan ini membebaskan, tetapi di sisi lain sangat melelahkan.",
    answer: "この仕事は自由な反面、体力的にとても大変だ。",
    kana: "このしごとはじゆうなはんめん、たいりょくてきにとてもたいへんだ。",
    keyVocab: [
      v("自由", "じゆう", "bebas"),
      v("体力的", "たいりょくてき", "secara fisik"),
    ],
  },
  {
    patternKey: "hanmen",
    prompt: "Mobil pribadi memang praktis, tetapi di sisi lain membuat polusi udara.",
    answer: "車は便利な反面、大気汚染の原因になる。",
    kana: "くるまはべんりなはんめん、たいきおせんのげんいんになる。",
    keyVocab: [
      v("大気汚染", "たいきおせん", "polusi udara"),
      v("原因", "げんいん", "penyebab"),
    ],
  },
  {
    patternKey: "hanmen",
    prompt: "Dia ramah kepada siapa pun, tetapi di sisi lain tidak mudah percaya pada orang.",
    answer: "彼は優しい反面、人のことをすぐ疑ってしまう。",
    kana: "かれはやさしいはんめん、ひとのことをすぐうたがってしまう。",
    keyVocab: [
      v("優しい", "やさしい", "ramah"),
      v("疑う", "うたがう", "meragukan"),
    ],
  },
  {
    patternKey: "hanmen",
    prompt: "Belajar di luar negeri memperluas wawasan, tetapi di sisi lain membuat rindu rumah.",
    answer: "留学は視野を広げる反面、ホームシックになりやすい。",
    kana: "りゅうがくはしやをひろげるはんめん、ほーむしっくになりやすい。",
    keyVocab: [
      v("留学", "りゅうがく", "belajar di luar negeri"),
      v("視野", "しや", "wawasan"),
    ],
  },
  {
    patternKey: "hanmen",
    prompt: "Makan di luar memang praktis, tetapi di sisi lain biayanya boros.",
    answer: "外食は手軽な反面、お金がかかりやすい。",
    kana: "がいしょくはてがるなはんめん、おかねがかかりやすい。",
    keyVocab: [
      v("外食", "がいしょく", "makan di luar"),
      v("手軽", "てがる", "praktis"),
    ],
  },

  // Pola 7 — しかない.
  {
    patternKey: "shika-nai",
    prompt: "Karena tiket kereta sudah habis, saya terpaksa pergi dengan bus.",
    answer: "電車の切符が売り切れたので、バスで行くしかない。",
    kana: "でんしゃのきっぷがうりきれたので、ばすでいくしかない。",
    keyVocab: [
      v("売り切れる", "うりきれる", "habis"),
      v("バス", "バス", "bus"),
    ],
  },
  {
    patternKey: "shika-nai",
    prompt: "Karena tidak ada yang bisa membantu, saya harus melakukannya sendiri.",
    answer: "手伝ってくれる人がいないので、自分でやるしかない。",
    kana: "てつだってくれるひとがいないので、じぶんでやるしかない。",
    keyVocab: [
      v("手伝う", "てつだう", "membantu"),
      v("自分で", "じぶんで", "sendiri"),
    ],
  },
  {
    patternKey: "shika-nai",
    prompt: "Karena hari sudah malam, saya tidak punya pilihan selain menunggu dia pulang.",
    answer: "夜になったので、彼が帰ってくるのを待つしかない。",
    kana: "よるになったので、かれがかえってくるのをまつしかない。",
    keyVocab: [
      v("待つ", "まつ", "menunggu"),
      v("帰る", "かえる", "pulang"),
    ],
  },
  {
    patternKey: "shika-nai",
    prompt: "Karena uang saya hanya lima ribu yen, saya harus hemat.",
    answer: "お金が五千円しかないので、節約するしかない。",
    kana: "おかねがごせんえんしかないので、せつやくするしかない。",
    keyVocab: [
      v("五千円", "ごせんえん", "lima ribu yen"),
      v("節約", "せつやく", "hemat"),
    ],
  },
  {
    patternKey: "shika-nai",
    prompt: "Karena jalan buntu, kami harus kembali lewat jalan tadi.",
    answer: "道が行き止まりなので、来た道を戻るしかない。",
    kana: "みちがゆきどまりなので、きたみちをもどるしかない。",
    keyVocab: [
      v("行き止まり", "ゆきどまり", "jalan buntu"),
      v("戻る", "もどる", "kembali"),
    ],
  },

  // Pola 8 — っぽい.
  {
    patternKey: "ppoi",
    prompt: "Karena dia mudah tersinggung, dia sering marah karena hal kecil.",
    answer: "彼は怒りっぽいので、ちょっとしたことでよく怒る。",
    kana: "かれはおこりっぽいので、ちょっとしたことでよくおこる。",
    keyVocab: [
      v("怒る", "おこる", "marah"),
      v("ちょっとした", "ちょっとした", "hal kecil"),
    ],
  },
  {
    patternKey: "ppoi",
    prompt: "Teh ini terlalu encer sehingga rasanya kurang enak.",
    answer: "このお茶は水っぽくて、あまりおいしくない。",
    kana: "このおちゃはみずっぽくて、あまりおいしくない。",
    keyVocab: [
      v("お茶", "おちゃ", "teh"),
      v("水っぽい", "みずっぽい", "encer"),
    ],
  },
  {
    patternKey: "ppoi",
    prompt: "Karena pelupa, dia selalu menulis jadwal di buku agenda.",
    answer: "忘れっぽい彼女は、手帳に予定を書くようにしている。",
    kana: "わすれっぽいかのじょは、てちょうによていをかくようにしている。",
    keyVocab: [
      v("手帳", "てちょう", "buku agenda"),
      v("予定", "よてい", "jadwal"),
    ],
  },
  {
    patternKey: "ppoi",
    prompt: "Anak itu cepat bosan, jadi sulit belajar lama.",
    answer: "あの子は飽きっぽくて、なかなか長く勉強できない。",
    kana: "あのこはあきっぽくて、なかなかながくべんきょうできない。",
    keyVocab: [
      v("飽きる", "あきる", "bosan"),
      v("長く", "ながく", "lama"),
    ],
  },
  {
    patternKey: "ppoi",
    prompt: "Warna baju ini terlalu norak untukku.",
    answer: "この服の色は私には派手っぽい。",
    kana: "このふくのいろはわたしにははでっぽい。",
    keyVocab: [
      v("色", "いろ", "warna"),
      v("派手", "はで", "norak"),
    ],
  },

  // Pola 9 — がたい.
  {
    patternKey: "gatai",
    prompt: "Berita bencana yang begitu menyedihkan sulit dipercaya.",
    answer: "あんなに悲しい災害のニュースは信じがたい。",
    kana: "あんなにかなしいさいがいのにゅーすはしんじがたい。",
    keyVocab: [
      v("災害", "さいがい", "bencana"),
      v("信じる", "しんじる", "mempercayai"),
    ],
  },
  {
    patternKey: "gatai",
    prompt: "Kata-kata kasar seperti itu sulit dimaafkan.",
    answer: "あんな乱暴な言葉は許しがたい。",
    kana: "あんならんぼうなことばはゆるしがたい。",
    keyVocab: [
      v("乱暴", "らんぼう", "kasar"),
      v("許す", "ゆるす", "memaafkan"),
    ],
  },
  {
    patternKey: "gatai",
    prompt: "Perasaan saya saat melihat bunga sakura tidak bisa diungkapkan dengan kata-kata.",
    answer: "桜を見たときの気持ちは言葉で表しがたい。",
    kana: "さくらをみたときのきもちはことばであらわしがたい。",
    keyVocab: [
      v("気持ち", "きもち", "perasaan"),
      v("表す", "あらわす", "mengungkapkan"),
    ],
  },
  {
    patternKey: "gatai",
    prompt: "Keputusan pemerintah itu sulit diterima oleh warga.",
    answer: "政府の決定は住民にとって受け入れがたい。",
    kana: "せいふのけっていはじゅうみんにとってうけいれがたい。",
    keyVocab: [
      v("政府", "せいふ", "pemerintah"),
      v("住民", "じゅうみん", "warga"),
    ],
  },
  {
    patternKey: "gatai",
    prompt: "Dia adalah orang yang sulit didekati bagi saya.",
    answer: "彼は私にとって近づきがたい存在だ。",
    kana: "かれはわたしにとってちかづきがたいそんざいだ。",
    keyVocab: [
      v("近づく", "ちかづく", "mendekati"),
      v("存在", "そんざい", "keberadaan"),
    ],
  },
];

export { questions };