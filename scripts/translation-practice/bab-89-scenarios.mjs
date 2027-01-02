// Skenario latihan terjemahan bab 89 (N3 Bunpou 39).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 89,
  level: "N3",
  title: "N3 Bunpou 39: Adverbia dan Ungkapan Penegasan",
  patterns: [
    { key: "sasuga", label: "さすが", grammarIndex: 0 },
    { key: "yahari", label: "やはり／やっぱり", grammarIndex: 1 },
    { key: "nao", label: "なお", grammarIndex: 2 },
    { key: "sarani", label: "さらに", grammarIndex: 3 },
    { key: "semete", label: "せめて", grammarIndex: 4 },
    { key: "sekkaku", label: "せっかく", grammarIndex: 5 },
    { key: "wazawaza", label: "わざわざ", grammarIndex: 6 },
    { key: "wazato", label: "わざと", grammarIndex: 7 },
  ],
};

const questions = [
  // Pola 0 — さすが.
  {
    patternKey: "sasuga",
    prompt: "Memang berat menaiki tangga ini.",
    answer: "さすがにこの階段を上るのは大変だ。",
    kana: "さすがにこのかいだんをのぼるのはたいへんだ。",
    keyVocab: [
      v("階段", "かいだん", "tangga"),
      v("大変", "たいへん", "berat"),
    ],
  },
  {
    patternKey: "sasuga",
    prompt: "Memang pantas dia, main pianonya sangat hebat.",
    answer: "さすが彼女だ。ピアノがとても上手だ。",
    kana: "さすがかのじょだ。ぴあのがとてもじょうずだ。",
    keyVocab: [
      v("彼女", "かのじょ", "dia (perempuan)"),
      v("上手", "じょうず", "hebat/pandai"),
    ],
  },
  {
    patternKey: "sasuga",
    prompt: "Memang pantas toko kelas satu, rasa masakannya berbeda.",
    answer: "さすが一流の店だ。料理の味が違う。",
    kana: "さすがいちりゅうのみせだ。りょうりのあじがちがう。",
    keyVocab: [
      v("一流", "いちりゅう", "kelas satu"),
      v("味", "あじ", "rasa"),
    ],
  },
  {
    patternKey: "sasuga",
    prompt: "Memang proposalnya meyakinkan.",
    answer: "さすがに彼の提案は説得力がある。",
    kana: "さすがにかれのていあんはせっとくりょくがある。",
    keyVocab: [
      v("提案", "ていあん", "proposal"),
      v("説得力", "せっとくりょく", "daya yakinkan"),
    ],
  },
  {
    patternKey: "sasuga",
    prompt: "Memang pantas pengrajin, kerjanya cepat.",
    answer: "さすが職人だ。仕事が早い。",
    kana: "さすがしょくにんだ。しごとがはやい。",
    keyVocab: [
      v("職人", "しょくにん", "pengrajin"),
      v("早い", "はやい", "cepat"),
    ],
  },

  // Pola 1 — やはり／やっぱり.
  {
    patternKey: "yahari",
    prompt: "Ternyata apa yang dia katakan memang benar.",
    answer: "やはり彼女の言っていたことが正しかった。",
    kana: "やはりかのじょのいっていたことがただしかった。",
    keyVocab: [
      v("言う", "いう", "berkata"),
      v("正しい", "ただしい", "benar"),
    ],
  },
  {
    patternKey: "yahari",
    prompt: "Tetap saja istirahat santai di rumah yang terbaik.",
    answer: "やっぱり家でゆっくり休むのが一番だ。",
    kana: "やっぱりいえでゆっくりやすむのがいちばんだ。",
    keyVocab: [
      v("休む", "やすむ", "istirahat"),
      v("一番", "いちばん", "paling/terbaik"),
    ],
  },
  {
    patternKey: "yahari",
    prompt: "Sudah berkali-kali coba, tetap saja tidak berhasil.",
    answer: "何度も試したが、やはりうまくいかなかった。",
    kana: "なんどもためしたが、やはりうまくいかなかった。",
    keyVocab: [
      v("何度も", "なんども", "berkali-kali"),
      v("試す", "ためす", "mencoba"),
    ],
  },
  {
    patternKey: "yahari",
    prompt: "Ternyata hasilnya sesuai perkiraan.",
    answer: "やはり予想したとおりの結果になった。",
    kana: "やはりよそうしたとおりのけっかになった。",
    keyVocab: [
      v("予想", "よそう", "perkiraan"),
      v("結果", "けっか", "hasil"),
    ],
  },
  {
    patternKey: "yahari",
    prompt: "Tetap saja es di musim panas enak.",
    answer: "やっぱり夏はアイスがおいしい。",
    kana: "やっぱりなつはあいすがおいしい。",
    keyVocab: [
      v("夏", "なつ", "musim panas"),
      v("アイス", "アイス", "es"),
    ],
  },

  // Pola 2 — なお.
  {
    patternKey: "nao",
    prompt: "Selain itu, cara melamar silakan dicek di situs web.",
    answer: "なお、応募方法はホームページで確認してください。",
    kana: "なお、おうぼほうほうはほーむぺーじでかくにんしてください。",
    keyVocab: [
      v("応募", "おうぼ", "melamar"),
      v("確認", "かくにん", "memeriksa"),
    ],
  },
  {
    patternKey: "nao",
    prompt: "Selain itu, tempat berkumpul adalah pintu selatan stasiun.",
    answer: "なお、集合場所は駅の南口です。",
    kana: "なお、しゅうごうばしょはえきのみなみぐちです。",
    keyVocab: [
      v("集合", "しゅうごう", "berkumpul"),
      v("南口", "みなみぐち", "pintu selatan"),
    ],
  },
  {
    patternKey: "nao",
    prompt: "Selain itu, harga sudah termasuk pajak konsumsi.",
    answer: "なお、料金には消費税が含まれております。",
    kana: "なお、りょうきんにはしょうひぜいがふくまれております。",
    keyVocab: [
      v("料金", "りょうきん", "tarif"),
      v("消費税", "しょうひぜい", "pajak konsumsi"),
    ],
  },
  {
    patternKey: "nao",
    prompt: "Selain itu, jika ada pertanyaan silakan kirim lewat email.",
    answer: "なお、質問がある場合はメールでお送りください。",
    kana: "なお、しつもんがあるばあいはめーるでおおくりください。",
    keyVocab: [
      v("質問", "しつもん", "pertanyaan"),
      v("送る", "おくる", "mengirim"),
    ],
  },
  {
    patternKey: "nao",
    prompt: "Selain itu, tolong baca dokumen ini sebelum rapat.",
    answer: "なお、この資料は会議の前に読んでおいてください。",
    kana: "なお、このしりょうはかいぎのまえによんでおいてください。",
    keyVocab: [
      v("資料", "しりょう", "dokumen"),
      v("読む", "よむ", "membaca"),
    ],
  },

  // Pola 3 — さらに.
  {
    patternKey: "sarani",
    prompt: "Perlu melanjutkan penyelidikan lebih lanjut.",
    answer: "さらに調査を進める必要がある。",
    kana: "さらにちょうさをすすめるひつようがある。",
    keyVocab: [
      v("調査", "ちょうさ", "penyelidikan"),
      v("必要", "ひつよう", "perlu"),
    ],
  },
  {
    patternKey: "sarani",
    prompt: "Berkat obat baru, jadi semakin sehat.",
    answer: "新しい薬のおかげで、さらに元気になった。",
    kana: "あたらしいくすりのおかげで、さらにげんきになった。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("元気", "げんき", "sehat/bersemangat"),
    ],
  },
  {
    patternKey: "sarani",
    prompt: "Lebih lanjut, biaya transportasi juga ditanggung perusahaan.",
    answer: "さらに、交通費も会社が出してくれる。",
    kana: "さらに、こうつうひもかいしゃがだしてくれる。",
    keyVocab: [
      v("交通費", "こうつうひ", "biaya transportasi"),
      v("会社", "かいしゃ", "perusahaan"),
    ],
  },
  {
    patternKey: "sarani",
    prompt: "Hujan turun, jadi semakin dingin.",
    answer: "雨が降って、さらに寒くなった。",
    kana: "あめがふって、さらにさむくなった。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("寒い", "さむい", "dingin"),
    ],
  },
  {
    patternKey: "sarani",
    prompt: "Setelah mendengar penjelasannya, semakin tertarik.",
    answer: "彼の説明を聞いて、さらに興味がわいた。",
    kana: "かれのせつめいをきいて、さらにきょうみがわいた。",
    keyVocab: [
      v("説明", "せつめい", "penjelasan"),
      v("興味", "きょうみ", "minat"),
    ],
  },

  // Pola 4 — せめて.
  {
    patternKey: "semete",
    prompt: "Setidaknya rapikan kamarmu sendiri.",
    answer: "せめて自分の部屋だけは片付けなさい。",
    kana: "せめてじぶんのへやだけはかたづけなさい。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("片付ける", "かたづける", "merapikan"),
    ],
  },
  {
    patternKey: "semete",
    prompt: "Setidaknya sekali seminggu ingin olahraga.",
    answer: "せめて週に一度は運動したい。",
    kana: "せめてしゅうにいちどはうんどうしたい。",
    keyVocab: [
      v("週", "しゅう", "minggu"),
      v("運動", "うんどう", "olahraga"),
    ],
  },
  {
    patternKey: "semete",
    prompt: "Setidaknya kirim email ucapan terima kasih.",
    answer: "せめてお礼のメールだけでも送りなさい。",
    kana: "せめておれいのめーるだけでもおくりなさい。",
    keyVocab: [
      v("お礼", "おれい", "ucapan terima kasih"),
      v("メール", "メール", "email"),
    ],
  },
  {
    patternKey: "semete",
    prompt: "Setidaknya tolong jelaskan situasi kecelakaan secara detail.",
    answer: "せめて事故の詳しい状況を教えてください。",
    kana: "せめてじこのくわしいじょうきょうをおしえてください。",
    keyVocab: [
      v("事故", "じこ", "kecelakaan"),
      v("詳しい", "くわしい", "detail"),
    ],
  },
  {
    patternKey: "semete",
    prompt: "Setidaknya di depan anak-anak jangan marah.",
    answer: "せめて子供の前では怒らないでほしい。",
    kana: "せめてこどものまえではおこらないでほしい。",
    keyVocab: [
      v("子供", "こども", "anak"),
      v("怒る", "おこる", "marah"),
    ],
  },

  // Pola 5 — せっかく.
  {
    patternKey: "sekkaku",
    prompt: "Sudah susah payah janji dengan teman, tapi tiba-tiba ada pekerjaan.",
    answer: "せっかく友達と約束したのに、急に仕事が入った。",
    kana: "せっかくともだちとやくそくしたのに、きゅうにしごとがはいった。",
    keyVocab: [
      v("約束", "やくそく", "janji"),
      v("急に", "きゅうに", "tiba-tiba"),
    ],
  },
  {
    patternKey: "sekkaku",
    prompt: "Rencana perjalanan yang susah payah jadi batal karena sakit.",
    answer: "せっかくの旅行が病気でだめになった。",
    kana: "せっかくのりょこうがびょうきでだめになった。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("病気", "びょうき", "sakit"),
    ],
  },
  {
    patternKey: "sekkaku",
    prompt: "Sepatu baru yang susah payah dibeli ternyata tidak cocok.",
    answer: "せっかく買った新しい靴が合わなかった。",
    kana: "せっかくかったあたらしいくつがあわなかった。",
    keyVocab: [
      v("靴", "くつ", "sepatu"),
      v("合う", "あう", "cocok"),
    ],
  },
  {
    patternKey: "sekkaku",
    prompt: "Karena sudah repot-repot datang, silakan santai saja.",
    answer: "せっかく来てくれたのだから、ゆっくりしていってください。",
    kana: "せっかくきてくれたのだから、ゆっくりしていってください。",
    keyVocab: [
      v("来る", "くる", "datang"),
      v("ゆっくり", "ゆっくり", "santai"),
    ],
  },
  {
    patternKey: "sekkaku",
    prompt: "Sudah susah payah diajari, tapi cepat lupa.",
    answer: "せっかく教えてもらったのに、すぐ忘れてしまった。",
    kana: "せっかくおしえてもらったのに、すぐわすれてしまった。",
    keyVocab: [
      v("教える", "おしえる", "mengajari"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },

  // Pola 6 — わざわざ.
  {
    patternKey: "wazawaza",
    prompt: "Untuk buku ini saya tidak mau repot-repot pergi jauh.",
    answer: "この本のためにわざわざ遠くまで行きたくない。",
    kana: "このほんのためにわざわざとおくまでいきたくない。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("遠く", "とおく", "jauh"),
    ],
  },
  {
    patternKey: "wazawaza",
    prompt: "Saya senang dia repot-repot menulis surat.",
    answer: "わざわざ手紙を書いてくれて、うれしかった。",
    kana: "わざわざてがみをかいてくれて、うれしかった。",
    keyVocab: [
      v("手紙", "てがみ", "surat"),
      v("書く", "かく", "menulis"),
    ],
  },
  {
    patternKey: "wazawaza",
    prompt: "Tidak perlu repot-repot bangun pagi, masih bisa tepat waktu.",
    answer: "わざわざ早く起きなくても、間に合います。",
    kana: "わざわざはやくおきなくても、まにあいます。",
    keyVocab: [
      v("起きる", "おきる", "bangun"),
      v("間に合う", "まにあう", "tepat waktu"),
    ],
  },
  {
    patternKey: "wazawaza",
    prompt: "Dia repot-repot mengambil cuti untuk datang membantu.",
    answer: "彼はわざわざ休みを取って、手伝いに来た。",
    kana: "かれはわざわざやすみをとって、てつだいにきた。",
    keyVocab: [
      v("休み", "やすみ", "cuti"),
      v("手伝い", "てつだい", "bantuan"),
    ],
  },
  {
    patternKey: "wazawaza",
    prompt: "Keluar hanya untuk memanggil taksi itu merepotkan.",
    answer: "タクシーを呼ぶためにわざわざ外に出るのは面倒だ。",
    kana: "たくしーをよぶためにわざわざそとにでるのはめんどうだ。",
    keyVocab: [
      v("タクシー", "タクシー", "taksi"),
      v("面倒", "めんどう", "merepotkan"),
    ],
  },

  // Pola 7 — わざと.
  {
    patternKey: "wazato",
    prompt: "Adik sengaja memakan kue saya.",
    answer: "弟はわざと私のケーキを食べた。",
    kana: "おとうとはわざとわたしのけーきをたべた。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("ケーキ", "ケーキ", "kue"),
    ],
  },
  {
    patternKey: "wazato",
    prompt: "Dia sengaja berpura-pura kalah.",
    answer: "彼女はわざと負けたふりをした。",
    kana: "かのじょはわざとまけたふりをした。",
    keyVocab: [
      v("負ける", "まける", "kalah"),
      v("ふり", "ふり", "pura-pura"),
    ],
  },
  {
    patternKey: "wazato",
    prompt: "Bukan sengaja. Tolong maafkan.",
    answer: "わざとじゃなかったんだ。許してほしい。",
    kana: "わざとじゃなかったんだ。ゆるしてほしい。",
    keyVocab: [
      v("許す", "ゆるす", "memaafkan"),
      v("ほしい", "ほしい", "ingin"),
    ],
  },
  {
    patternKey: "wazato",
    prompt: "Dia sengaja berpura-pura tidak mendengar.",
    answer: "彼はわざと聞こえないふりをしている。",
    kana: "かれはわざときこえないふりをしている。",
    keyVocab: [
      v("聞こえる", "きこえる", "terdengar"),
      v("ふり", "ふり", "pura-pura"),
    ],
  },
  {
    patternKey: "wazato",
    prompt: "Anak sengaja menjatuhkan alat makan sehingga berisik.",
    answer: "子供がわざと食器を落として音を立てた。",
    kana: "こどもがわざとしょっきをおとしておとをたてた。",
    keyVocab: [
      v("食器", "しょっき", "alat makan"),
      v("音", "おと", "bunyi"),
    ],
  },
];

export { questions };