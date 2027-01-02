// Skenario latihan terjemahan bab 7 (sarana, bahasa, dan pemberian).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 7,
  level: "N5",
  title: "Sarana, Bahasa, dan Pemberian",
  patterns: [
    { key: "alat-de", label: "Alat/sarana で Vます", grammarIndex: 0 },
    { key: "bahasa-de", label: "Bahasa で Vます", grammarIndex: 1 },
    { key: "kb1-wa-bahasa-de-kb2", label: "KB1 は [bahasa] で KB2 です", grammarIndex: 2 },
    { key: "agemasu", label: "A は B に N を あげます", grammarIndex: 3 },
    { key: "moraimasu", label: "A は B に／から N を もらいます", grammarIndex: 4 },
    { key: "mou-mashita-ka", label: "もう Vました／まだです", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — alat/sarana で.
  {
    patternKey: "alat-de",
    prompt: "Saya memotong kertas dengan gunting.",
    answer: "はさみで紙を切ります。",
    kana: "はさみでかみをきります。",
    keyVocab: [
      v("はさみ", "はさみ", "gunting"),
      v("紙", "かみ", "kertas"),
      v("切ります", "きります", "memotong"),
    ],
  },
  {
    patternKey: "alat-de",
    prompt: "Saya makan nasi dengan sendok.",
    answer: "スプーンでご飯を食べます。",
    kana: "すぷーんでごはんをたべます。",
    keyVocab: [
      v("スプーン", "スプーン", "sendok"),
      v("ご飯", "ごはん", "nasi"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "alat-de",
    prompt: "Saya mengirim foto dengan ponsel.",
    answer: "ケータイで写真を送ります。",
    kana: "けーたいでしゃしんをおくります。",
    keyVocab: [
      v("ケータイ", "ケータイ", "ponsel"),
      v("写真", "しゃしん", "foto"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "alat-de",
    prompt: "Saya menggambar dengan pensil.",
    answer: "鉛筆で絵を描きます。",
    kana: "えんぴつでえをかきます。",
    keyVocab: [
      v("鉛筆", "えんぴつ", "pensil"),
      v("絵", "え", "gambar/lukisan"),
      v("描きます", "かきます", "menggambar"),
    ],
  },
  {
    patternKey: "alat-de",
    prompt: "Saya makan kue dengan garpu.",
    answer: "フォークでケーキを食べます。",
    kana: "ふぉーくでけーきをたべます。",
    keyVocab: [
      v("フォーク", "フォーク", "garpu"),
      v("ケーキ", "ケーキ", "kue"),
    ],
  },

  // Pola 1 — bahasa で.
  {
    patternKey: "bahasa-de",
    prompt: "Saya mendengarkan berita dalam bahasa Inggris.",
    answer: "英語でニュースを聞きます。",
    kana: "えいごでにゅーすをききます。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("ニュース", "ニュース", "berita"),
      v("聞きます", "ききます", "mendengarkan"),
    ],
  },
  {
    patternKey: "bahasa-de",
    prompt: "Saya berbicara dalam bahasa Jepang dengan keluarga.",
    answer: "私は家族と日本語で話します。",
    kana: "わたしはかぞくと にほんごではなします。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("話します", "はなします", "berbicara"),
    ],
  },
  {
    patternKey: "bahasa-de",
    prompt: "Saya menjawab dalam bahasa Inggris.",
    answer: "英語で答えます。",
    kana: "えいごでこたえます。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("答えます", "こたえます", "menjawab"),
    ],
  },
  {
    patternKey: "bahasa-de",
    prompt: "Saya mengirim surat dalam bahasa Inggris.",
    answer: "英語で手紙を送ります。",
    kana: "えいごでてがみをおくります。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("手紙", "てがみ", "surat"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "bahasa-de",
    prompt: "Saya bernyanyi dalam bahasa Inggris.",
    answer: "英語で歌を歌います。",
    kana: "えいごでうたをうたいます。",
    keyVocab: [
      v("英語", "えいご", "bahasa Inggris"),
      v("歌", "うた", "lagu"),
      v("歌います", "うたいます", "bernyanyi"),
    ],
  },

  // Pola 2 — KB1 は [bahasa] で KB2 です.
  {
    patternKey: "kb1-wa-bahasa-de-kb2",
    prompt: "Apa arti kata 「水」 dalam bahasa Indonesia?",
    answer: "「水」はインドネシア語で「air」です。",
    kana: "みずはいんどねしあごで「あいる」です。",
    keyVocab: [
      v("水", "みず", "air"),
      v("インドネシア語", "インドネシアご", "bahasa Indonesia"),
    ],
  },
  {
    patternKey: "kb1-wa-bahasa-de-kb2",
    prompt: "Kata 「山」 dalam bahasa Inggris disebut apa?",
    answer: "「山」は英語で「mountain」です。",
    kana: "やまはえいごで「まうんてん」です。",
    keyVocab: [
      v("山", "やま", "gunung"),
      v("英語", "えいご", "bahasa Inggris"),
    ],
  },
  {
    patternKey: "kb1-wa-bahasa-de-kb2",
    prompt: "Bagaimana menyebut 「友達」 dalam bahasa Inggris?",
    answer: "「友達」は英語で「friend」です。",
    kana: "ともだちはえいごで「ふれんど」です。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("英語", "えいご", "bahasa Inggris"),
    ],
  },
  {
    patternKey: "kb1-wa-bahasa-de-kb2",
    prompt: "Apa bahasa Indonesia dari 「先生」?",
    answer: "「先生」はインドネシア語で「guru」です。",
    kana: "せんせいはインドネシアごで「ぐる」です。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("インドネシア語", "インドネシアご", "bahasa Indonesia"),
    ],
  },
  {
    patternKey: "kb1-wa-bahasa-de-kb2",
    prompt: "Bagaimana cara mengatakan 「花」 dalam bahasa Inggris?",
    answer: "「花」は英語で「flower」です。",
    kana: "はなはえいごで「ふらわー」です。",
    keyVocab: [
      v("花", "はな", "bunga"),
      v("英語", "えいご", "bahasa Inggris"),
    ],
  },

  // Pola 3 — あげます.
  {
    patternKey: "agemasu",
    prompt: "Saya memberikan CD kepada adik laki-laki.",
    answer: "私は弟にCDをあげました。",
    kana: "わたしはおとうとにしーでぃーをあげました。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("CD", "シーディー", "CD"),
      v("あげます", "あげます", "memberi"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Kakak laki-laki saya memberikan hadiah kepada pacarnya.",
    answer: "兄は彼女にプレゼントをあげました。",
    kana: "あにはかのじょにぷれぜんとをあげました。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("彼女", "かのじょ", "pacar perempuan/dia (perempuan)"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Guru memberikan buku kepada siswa.",
    answer: "先生は学生に本をあげました。",
    kana: "せんせいはがくせいにほんをあげました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("学生", "がくせい", "siswa"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Saya memberikan oleh-oleh kepada keluarga.",
    answer: "私は家族にお土産をあげました。",
    kana: "わたしはかぞくにおみやげをあげました。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("お土産", "おみやげ", "oleh-oleh"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Dia memberikan kartu pos kepada guru.",
    answer: "彼は先生に葉書をあげました。",
    kana: "かれはせんせいにはがきをあげました。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("葉書", "はがき", "kartu pos"),
    ],
  },

  // Pola 4 — もらいます.
  {
    patternKey: "moraimasu",
    prompt: "Saya menerima ponsel dari ayah.",
    answer: "私は父からケータイをもらいました。",
    kana: "わたしはちちからけーたいをもらいました。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("ケータイ", "ケータイ", "ponsel"),
      v("もらいます", "もらいます", "menerima"),
    ],
  },
  {
    patternKey: "moraimasu",
    prompt: "Kakak perempuan saya menerima buku dari seniornya.",
    answer: "姉は先輩から本をもらいました。",
    kana: "あねはせんぱいからほんをもらいました。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("先輩", "せんぱい", "senior"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "moraimasu",
    prompt: "Kakak laki-laki saya menerima tiket dari paman.",
    answer: "兄は叔父から切符をもらいました。",
    kana: "あにはおじからきっぷをもらいました。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("叔父", "おじ", "paman"),
      v("切符", "きっぷ", "tiket"),
    ],
  },
  {
    patternKey: "moraimasu",
    prompt: "Ibu menerima kue dari tetangga.",
    answer: "母は隣の人からケーキをもらいました。",
    kana: "はははとなりのひとからけーきをもらいました。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("隣の人", "となりのひと", "tetangga"),
      v("ケーキ", "ケーキ", "kue"),
    ],
  },
  {
    patternKey: "moraimasu",
    prompt: "Adik perempuan saya menerima lukisan dari kakak perempuan.",
    answer: "妹は姉から絵をもらいました。",
    kana: "いもうとはあねからえをもらいました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("姉", "あね", "kakak perempuan"),
      v("絵", "え", "lukisan/gambar"),
    ],
  },

  // Pola 5 — もう Vました／まだです.
  {
    patternKey: "mou-mashita-ka",
    prompt: "Apakah kamu sudah membaca buku itu?",
    answer: "もうその本を読みましたか。",
    kana: "もうそのほんをよみましたか。",
    keyVocab: [
      v("もう", "もう", "sudah"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "mou-mashita-ka",
    prompt: "Apakah kamu sudah mengirim email?",
    answer: "もうメールを送りましたか。",
    kana: "もうめーるをおくりましたか。",
    keyVocab: [
      v("メール", "メール", "email"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "mou-mashita-ka",
    prompt: "Sudah, saya sudah minum obat.",
    answer: "はい、もう薬を飲みました。",
    kana: "はい、もうくすりをのみました。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "mou-mashita-ka",
    prompt: "Apakah kamu sudah membeli hadiah?",
    answer: "もうプレゼントを買いましたか。",
    kana: "もうぷれぜんとをかいましたか。",
    keyVocab: [
      v("プレゼント", "プレゼント", "hadiah"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "mou-mashita-ka",
    prompt: "Apakah kamu sudah memesan tiket? — Tidak, belum.",
    answer: "もう切符を予約しましたか。いいえ、まだです。",
    kana: "もうきっぷをよやくしましたか。いいえ、まだです。",
    keyVocab: [
      v("切符", "きっぷ", "tiket"),
      v("予約", "よやく", "pemesanan/reservasi"),
      v("まだ", "まだ", "belum"),
    ],
  },
];

export { questions };