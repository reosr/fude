// Skenario latihan terjemahan bab 37 (kalimat pasif).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 37,
  level: "N4",
  title: "Kalimat Pasif (Ukemi)",
  patterns: [
    { key: "ukemi-chokusetsu", label: "KB は KB に V受身", grammarIndex: 0 },
    { key: "ukemi-mochimono", label: "KB は KB に KB を V受身", grammarIndex: 1 },
    { key: "ukemi-kansetsu", label: "Pasif tidak langsung", grammarIndex: 2 },
    { key: "ukemi-mono", label: "N が／は V受身", grammarIndex: 3 },
    { key: "ukemi-teimasu", label: "N が／は V受身ています", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — pasif langsung.
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Saya dipuji oleh pelanggan karena pelayanan saya.",
    answer: "私はお客様にサービスを褒められました。",
    kana: "わたしはおきゃくさまにさーびすをほめられました。",
    keyVocab: [
      v("お客様", "おきゃくさま", "pelanggan"),
      v("サービス", "サービス", "pelayanan"),
      v("褒めます", "ほめます", "memuji"),
    ],
  },
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Karena merusak jendela, anak itu dimarahi gurunya.",
    answer: "窓を壊したので、あの子は先生に叱られました。",
    kana: "まどをこわしたので、あのこはせんせいにしかられました。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("壊します", "こわします", "merusak"),
      v("子", "こ", "anak"),
      v("叱ります", "しかります", "memarahi"),
    ],
  },
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Saya diajak teman ke konser musik.",
    answer: "私は友達に音楽会に誘われました。",
    kana: "わたしはともだちにおんがくかいにさそわれました。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("音楽会", "おんがくかい", "konser musik"),
      v("誘います", "さそいます", "mengajak"),
    ],
  },
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Dia dipanggil manajer ke ruang rapat.",
    answer: "彼は部長に会議室へ呼ばれました。",
    kana: "かれはぶちょうにかいぎしつへよばれました。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("部長", "ぶちょう", "manajer/kepala bagian"),
      v("会議室", "かいぎしつ", "ruang rapat"),
      v("呼びます", "よびます", "memanggil"),
    ],
  },
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Kucing itu diperiksa oleh dokter hewan.",
    answer: "その猫は獣医に診られました。",
    kana: "そのねこはじゅういにみられました。",
    keyVocab: [
      v("猫", "ねこ", "kucing"),
      v("獣医", "じゅうい", "dokter hewan"),
      v("診ます", "みます", "memeriksa"),
    ],
  },
  {
    patternKey: "ukemi-chokusetsu",
    prompt: "Dia dikirim ke luar negeri oleh perusahaan.",
    answer: "彼は会社から海外へ派遣されました。",
    kana: "かれはかいしゃからかいがいへはけんされました。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("海外", "かいがい", "luar negeri"),
      v("派遣", "はけん", "pengiriman tugas"),
    ],
  },

  // Pola 1 — pasif kepemilikan.
  {
    patternKey: "ukemi-mochimono",
    prompt: "Cokelat saya dimakan adik perempuan saya.",
    answer: "私は妹にチョコレートを食べられました。",
    kana: "わたしはいもうとにちょこれーとをたべられました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "ukemi-mochimono",
    prompt: "Sepeda saya dicuri seseorang di depan toko.",
    answer: "私は誰かに店の前で自転車を盗まれました。",
    kana: "わたしはだれかにみせのまえでじてんしゃをぬすまれました。",
    keyVocab: [
      v("誰か", "だれか", "seseorang"),
      v("店", "みせ", "toko"),
      v("前", "まえ", "depan"),
      v("自転車", "じてんしゃ", "sepeda"),
      v("盗みます", "ぬすみます", "mencuri"),
    ],
  },
  {
    patternKey: "ukemi-mochimono",
    prompt: "Kacamata ayah dirusak adik kecil.",
    answer: "父は弟に眼鏡を壊されました。",
    kana: "ちちはおとうとにめがねをこわされました。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("弟", "おとうと", "adik laki-laki"),
      v("眼鏡", "めがね", "kacamata"),
    ],
  },
  {
    patternKey: "ukemi-mochimono",
    prompt: "Rencana rahasia saya dibocorkan rekan kerja.",
    answer: "私は同僚に秘密の計画を話されました。",
    kana: "わたしはどうりょうにひみつのけいかくをはなされました。",
    keyVocab: [
      v("同僚", "どうりょう", "rekan kerja"),
      v("秘密", "ひみつ", "rahasia"),
      v("計画", "けいかく", "rencana"),
    ],
  },
  {
    patternKey: "ukemi-mochimono",
    prompt: "Tas saya dikotori anak itu.",
    answer: "私はあの子に鞄を汚されました。",
    kana: "わたしはあのこにかばんをよごされました。",
    keyVocab: [
      v("鞄", "かばん", "tas"),
      v("汚します", "よごします", "mengotori"),
    ],
  },
  {
    patternKey: "ukemi-mochimono",
    prompt: "Adik perempuan saya merusak mainan saya.",
    answer: "私は妹におもちゃを壊されました。",
    kana: "わたしはいもうとにおもちゃをこわされました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("おもちゃ", "おもちゃ", "mainan"),
    ],
  },

  // Pola 2 — pasif tidak langsung.
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Karena teman tertidur di sofa, saya tidak bisa menonton TV.",
    answer: "友達にソファで寝られて、テレビが見られませんでした。",
    kana: "ともだちにそふぁでねられて、てれびがみられませんでした。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("寝ます", "ねます", "tidur"),
      v("見られます", "みられます", "bisa menonton"),
    ],
  },
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Karena adik laki-laki menangis sepanjang malam, saya tidak bisa belajar.",
    answer: "弟に夜中泣かれて、勉強できませんでした。",
    kana: "おとうとにやなかなかれて、べんきょうできませんでした。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("夜中", "よなか", "tengah malam"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Saya kerepotan karena tamu datang tiba-tiba.",
    answer: "お客さんに急に来られて、困りました。",
    kana: "おきゃくさんにきゅうにこられて、こまりました。",
    keyVocab: [
      v("お客さん", "おきゃくさん", "tamu"),
      v("急に", "きゅうに", "tiba-tiba"),
      v("困ります", "こまります", "kerepotan"),
    ],
  },
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Karena kehujanan saat berkemah, tenda kami basah.",
    answer: "キャンプ中に雨に降られて、テントが濡れました。",
    kana: "きゃんぷちゅうにあめにふられて、てんとがぬれました。",
    keyVocab: [
      v("中", "ちゅう", "saat/selama"),
      v("雨", "あめ", "hujan"),
      v("降ります", "ふります", "turun (hujan)"),
      v("濡れます", "ぬれます", "basah"),
    ],
  },
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Saya pusing karena anak-anak berisik.",
    answer: "子どもたちに騒がれて、頭が痛くなりました。",
    kana: "こどもたちにさわがれて、あたまがいたくなりました。",
    keyVocab: [
      v("騒ぎます", "さわぎます", "berisik"),
      v("頭", "あたま", "kepala"),
      v("痛い", "いたい", "sakit"),
    ],
  },
  {
    patternKey: "ukemi-kansetsu",
    prompt: "Karena angin kencang, payung saya rusak.",
    answer: "強い風に吹かれて、傘が壊れました。",
    kana: "つよいかぜにふかれて、かさがこわれました。",
    keyVocab: [
      v("強い", "つよい", "kencang"),
      v("風", "かぜ", "angin"),
      v("吹きます", "ふきます", "bertiup"),
      v("傘", "かさ", "payung"),
    ],
  },

  // Pola 3 — pasif benda/fakta.
  {
    patternKey: "ukemi-mono",
    prompt: "Jembatan ini dibangun seratus tahun lalu.",
    answer: "この橋は百年前に建てられました。",
    kana: "このはしはひゃくねんまえにたてられました。",
    keyVocab: [
      v("橋", "はし", "jembatan"),
      v("百年", "ひゃくねん", "seratus tahun"),
      v("建てます", "たてます", "membangun"),
    ],
  },
  {
    patternKey: "ukemi-mono",
    prompt: "Acara itu akan diadakan di aula sekolah.",
    answer: "そのイベントは学校のホールで行われます。",
    kana: "そのいべんとはがっこうのほーるでおこなわれます。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("ホール", "ホール", "aula"),
      v("行います", "おこないます", "mengadakan"),
    ],
  },
  {
    patternKey: "ukemi-mono",
    prompt: "Lagu ini dibuat oleh musisi muda.",
    answer: "この曲は若い音楽家によって作られました。",
    kana: "このきょくはわかいおんがくかによってつくられました。",
    keyVocab: [
      v("曲", "きょく", "lagu"),
      v("若い", "わかい", "muda"),
      v("音楽家", "おんがくか", "musisi"),
    ],
  },
  {
    patternKey: "ukemi-mono",
    prompt: "Stasiun lama itu akan dibongkar tahun depan.",
    answer: "古い駅は来年取り壊されます。",
    kana: "ふるいえきはらいねんとりこわされます。",
    keyVocab: [
      v("古い", "ふるい", "lama"),
      v("駅", "えき", "stasiun"),
      v("来年", "らいねん", "tahun depan"),
      v("取り壊します", "とりこわします", "membongkar"),
    ],
  },
  {
    patternKey: "ukemi-mono",
    prompt: "Buku ini diterjemahkan ke dalam bahasa Indonesia.",
    answer: "この本はインドネシア語に翻訳されました。",
    kana: "このほんはいんどねしあごにほんやくされました。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("インドネシア語", "いんどねしあご", "bahasa Indonesia"),
      v("翻訳", "ほんやく", "menerjemahkan"),
    ],
  },
  {
    patternKey: "ukemi-mono",
    prompt: "Pulau kecil itu ditemukan oleh nelayan.",
    answer: "小さな島は漁師によって発見されました。",
    kana: "ちいさなしまはりょうしによってはっけんされました。",
    keyVocab: [
      v("小さい", "ちいさい", "kecil"),
      v("島", "しま", "pulau"),
      v("漁師", "りょうし", "nelayan"),
      v("発見", "はっけん", "penemuan"),
    ],
  },

  // Pola 4 — pasif ています.
  {
    patternKey: "ukemi-teimasu",
    prompt: "Beras dari daerah ini diekspor ke luar negeri.",
    answer: "この地方のお米は海外へ輸出されています。",
    kana: "このちほうのおこめはかいがいへゆしゅつされています。",
    keyVocab: [
      v("地方", "ちほう", "daerah"),
      v("お米", "おこめ", "beras"),
      v("海外", "かいがい", "luar negeri"),
      v("輸出", "ゆしゅつ", "ekspor"),
    ],
  },
  {
    patternKey: "ukemi-teimasu",
    prompt: "Aplikasi ini digunakan oleh banyak pelajar.",
    answer: "このアプリは多くの学生に使われています。",
    kana: "このあぷりはおおくのがくせいにつかわれています。",
    keyVocab: [
      v("アプリ", "アプリ", "aplikasi"),
      v("多く", "おおく", "banyak"),
      v("学生", "がくせい", "pelajar"),
      v("使います", "つかいます", "menggunakan"),
    ],
  },
  {
    patternKey: "ukemi-teimasu",
    prompt: "Lagu daerah itu masih dinyanyikan sampai sekarang.",
    answer: "その地方の歌は今も歌われています。",
    kana: "そのちほうのうたはいまもうたわれています。",
    keyVocab: [
      v("地方", "ちほう", "daerah"),
      v("歌", "うた", "lagu"),
      v("今", "いま", "sekarang"),
      v("歌います", "うたいます", "menyanyikan"),
    ],
  },
  {
    patternKey: "ukemi-teimasu",
    prompt: "Drama itu ditonton oleh jutaan orang.",
    answer: "そのドラマは何百万人もの人に見られています。",
    kana: "そのどらまはなんびゃくまんにんものひとにみられています。",
    keyVocab: [
      v("ドラマ", "ドラマ", "drama"),
      v("何百万人", "なんびゃくまんにん", "jutaan orang"),
      v("見ます", "みます", "menonton"),
    ],
  },
  {
    patternKey: "ukemi-teimasu",
    prompt: "Bahasa Inggris digunakan di banyak negara.",
    answer: "英語は多くの国で話されています。",
    kana: "えいごはおおくのくにではなされています。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("国", "くに", "negara"),
      v("話します", "はなします", "berbicara"),
    ],
  },
  {
    patternKey: "ukemi-teimasu",
    prompt: "Novel itu sedang diterjemahkan ke bahasa Jepang.",
    answer: "あの小説は今日本語に翻訳されています。",
    kana: "あのしょうせつはいまにほんごにほんやくされています。",
    keyVocab: [
      v("小説", "しょうせつ", "novel"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("翻訳", "ほんやく", "menerjemahkan"),
    ],
  },
];

export { questions };