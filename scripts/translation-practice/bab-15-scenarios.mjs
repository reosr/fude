// Skenario latihan terjemahan bab 15 (izin, larangan, dan keadaan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 15,
  level: "N5",
  title: "Izin, Larangan, dan Keadaan",
  patterns: [
    { key: "temo-ii-desu-ka", label: "Vてもいいですか／Vてもいいです", grammarIndex: 0 },
    { key: "te-wa-ikemasen", label: "Vてはいけません", grammarIndex: 1 },
    { key: "te-imasu-joutai", label: "Vています（keadaan hasil）", grammarIndex: 2 },
    { key: "te-imasu-shigoto", label: "Vています（kebiasaan dan pekerjaan）", grammarIndex: 3 },
    { key: "shitte-imasu", label: "N を知っています／知りません", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Vてもいいですか／Vてもいいです.
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya membuka jendela ini?",
    answer: "この窓を開けてもいいですか。",
    kana: "このまどをあけてもいいですか。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya pulang cepat hari ini?",
    answer: "今日は早く帰ってもいいですか。",
    kana: "きょうははやくかえってもいいですか。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("早く", "はやく", "cepat/lebih awal"),
      v("帰ります", "かえります", "pulang"),
    ],
  },
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya menaruh barang bawaan di sini?",
    answer: "ここに荷物を置いてもいいですか。",
    kana: "ここにもつをおいてもいいですか。",
    keyVocab: [
      v("荷物", "にもつ", "barang bawaan"),
      v("置きます", "おきます", "menaruh"),
    ],
  },
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya memfotokopi bahan ini?",
    answer: "この資料をコピーしてもいいですか。",
    kana: "このしりょうをこぴーしてもいいですか。",
    keyVocab: [
      v("資料", "しりょう", "bahan/data"),
      v("コピー", "コピー", "fotokopi"),
    ],
  },
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya meminta peta ini?",
    answer: "この地図をもらってもいいですか。",
    kana: "このちずをもらってもいいですか。",
    keyVocab: [
      v("地図", "ちず", "peta"),
      v("もらいます", "もらいます", "menerima/meminta"),
    ],
  },
  {
    patternKey: "temo-ii-desu-ka",
    prompt: "Bolehkah saya istirahat sebentar di sini?",
    answer: "ここで少し休んでもいいですか。",
    kana: "ここですこしやすんでもいいですか。",
    keyVocab: [
      v("少し", "すこし", "sebentar/sedikit"),
      v("休みます", "やすみます", "beristirahat"),
    ],
  },

  // Pola 1 — Vてはいけません.
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh bermain bola di sini.",
    answer: "ここでボール遊びをしてはいけません。",
    kana: "ここでぼーるあそびをしてはいけません。",
    keyVocab: [
      v("ボール", "ボール", "bola"),
      v("遊び", "あそび", "bermain"),
    ],
  },
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh memasukkan ikan ke kolam ini.",
    answer: "この池に魚を入れてはいけません。",
    kana: "このいけにさかなをいれてはいけません。",
    keyVocab: [
      v("池", "いけ", "kolam"),
      v("魚", "さかな", "ikan"),
      v("入れます", "いれます", "memasukkan"),
    ],
  },
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh membuang sampah di lorong.",
    answer: "廊下にゴミを捨ててはいけません。",
    kana: "ろうかにごみをすててはいけません。",
    keyVocab: [
      v("廊下", "ろうか", "lorong"),
      v("ゴミ", "ゴミ", "sampah"),
      v("捨てます", "すてます", "membuang"),
    ],
  },
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh menyentuh mesin ini seenaknya.",
    answer: "この機械を勝手に触ってはいけません。",
    kana: "このきかいをかってにさわってはいけません。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("勝手に", "かってに", "seenaknya/semaunya"),
      v("触ります", "さわります", "menyentuh"),
    ],
  },
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh membaca surat orang lain.",
    answer: "人の手紙を読んではいけません。",
    kana: "ひとのてがみをよんではいけません。",
    keyVocab: [
      v("人", "ひと", "orang"),
      v("手紙", "てがみ", "surat"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "te-wa-ikemasen",
    prompt: "Tidak boleh makan makanan di perpustakaan.",
    answer: "図書館で食べ物を食べてはいけません。",
    kana: "としょかんでたべものをたべてはいけません。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("食べ物", "たべもの", "makanan"),
    ],
  },

  // Pola 2 — Vています (keadaan hasil).
  {
    patternKey: "te-imasu-joutai",
    prompt: "Lampu dapur menyala.",
    answer: "台所の電気はついています。",
    kana: "だいどころのでんきはついています。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("電気", "でんき", "lampu/listrik"),
      v("つきます", "つきます", "menyala"),
    ],
  },
  {
    patternKey: "te-imasu-joutai",
    prompt: "Toko ini masih buka.",
    answer: "この店はまだ開いています。",
    kana: "このみせはまだあいています。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("まだ", "まだ", "masih"),
      v("開きます", "あきます", "terbuka"),
    ],
  },
  {
    patternKey: "te-imasu-joutai",
    prompt: "Adik laki-laki saya sekarang tinggal di Tokyo.",
    answer: "弟は今、東京に住んでいます。",
    kana: "おとうとはいま、とうきょうにすんでいます。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("今", "いま", "sekarang"),
      v("東京", "とうきょう", "Tokyo"),
      v("住みます", "すみます", "tinggal"),
    ],
  },
  {
    patternKey: "te-imasu-joutai",
    prompt: "Kakak laki-laki saya sudah menikah.",
    answer: "兄はもう結婚しています。",
    kana: "あにはもうけっこんしています。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("もう", "もう", "sudah"),
      v("結婚", "けっこん", "menikah"),
    ],
  },
  {
    patternKey: "te-imasu-joutai",
    prompt: "Di kursi ada kucing duduk.",
    answer: "椅子に猫が座っています。",
    kana: "いすにねこがすわっています。",
    keyVocab: [
      v("椅子", "いす", "kursi"),
      v("猫", "ねこ", "kucing"),
      v("座ります", "すわります", "duduk"),
    ],
  },
  {
    patternKey: "te-imasu-joutai",
    prompt: "Sepeda saya rusak.",
    answer: "私の自転車は壊れています。",
    kana: "わたしのじてんしゃはこわれています。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("壊れます", "こわれます", "rusak"),
    ],
  },

  // Pola 3 — Vています (kebiasaan dan pekerjaan).
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Kakak laki-laki saya bekerja di perusahaan Jepang.",
    answer: "兄は日本の会社で働いています。",
    kana: "あにはにほんのかいしゃではたらいています。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("会社", "かいしゃ", "perusahaan"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Saya berlatih piano setiap hari Minggu.",
    answer: "私は毎週日曜日にピアノを練習しています。",
    kana: "わたしはまいしゅうにちようびにぴあのをれんしゅうしています。",
    keyVocab: [
      v("毎週", "まいしゅう", "setiap minggu"),
      v("日曜日", "にちようび", "hari Minggu"),
      v("ピアノ", "ピアノ", "piano"),
      v("練習", "れんしゅう", "latihan"),
    ],
  },
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Adik perempuan saya mengajar bahasa Inggris di SMA.",
    answer: "妹は高校で英語を教えています。",
    kana: "いもうとはこうこうでえいごをおしえています。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("高校", "こうこう", "SMA"),
      v("英語", "えいご", "bahasa Inggris"),
      v("教えます", "おしえます", "mengajar"),
    ],
  },
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Ayah berjalan-jalan di taman setiap pagi.",
    answer: "父は毎朝公園を散歩しています。",
    kana: "ちちはまいあさこうえんをさんぽしています。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("毎朝", "まいあさ", "setiap pagi"),
      v("公園", "こうえん", "taman"),
      v("散歩", "さんぽ", "jalan-jalan"),
    ],
  },
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Saya bekerja di toko roti dekat stasiun.",
    answer: "私は駅の近くのパン屋で働いています。",
    kana: "わたしはえきのちかくのぱんやではたらいています。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("パン屋", "ぱんや", "toko roti"),
    ],
  },
  {
    patternKey: "te-imasu-shigoto",
    prompt: "Ibu menonton TV setiap malam.",
    answer: "母は毎晩テレビを見ています。",
    kana: "はははまいばんてれびをみています。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("毎晩", "まいばん", "setiap malam"),
      v("テレビ", "テレビ", "TV"),
    ],
  },

  // Pola 4 — N を知っています／知りません.
  {
    patternKey: "shitte-imasu",
    prompt: "Saya tahu namanya.",
    answer: "私は彼の名前を知っています。",
    kana: "わたしはかれのなまえをしっています。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("名前", "なまえ", "nama"),
      v("知ります", "しります", "mengetahui/mengenal"),
    ],
  },
  {
    patternKey: "shitte-imasu",
    prompt: "Apakah kamu tahu restoran itu?",
    answer: "あのレストランを知っていますか。",
    kana: "あのれすとらんをしっていますか。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("知ります", "しります", "mengetahui/mengenal"),
    ],
  },
  {
    patternKey: "shitte-imasu",
    prompt: "Dia (perempuan) tidak tahu ulang tahun saya.",
    answer: "彼女は私の誕生日を知りません。",
    kana: "かのじょはわたしのたんじょうびをしりません。",
    keyVocab: [
      v("彼女", "かのじょ", "dia (perempuan)"),
      v("誕生日", "たんじょうび", "ulang tahun"),
    ],
  },
  {
    patternKey: "shitte-imasu",
    prompt: "Apakah kamu tahu taman terkenal di kota ini?",
    answer: "この町の有名な公園を知っていますか。",
    kana: "このまちのゆうめいなこうえんをしっていますか。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("有名", "ゆうめい", "terkenal"),
      v("公園", "こうえん", "taman"),
    ],
  },
  {
    patternKey: "shitte-imasu",
    prompt: "Saya tidak tahu nama guru baru.",
    answer: "私は新しい先生の名前を知りません。",
    kana: "わたしはあたらしいせんせいのなまえをしりません。",
    keyVocab: [
      v("新しい", "あたらしい", "baru"),
      v("先生", "せんせい", "guru"),
      v("名前", "なまえ", "nama"),
    ],
  },
  {
    patternKey: "shitte-imasu",
    prompt: "Kakak perempuan saya tahu nama toko itu.",
    answer: "姉はその店の名前を知っています。",
    kana: "あねはそのみせのなまえをしっています。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("店", "みせ", "toko"),
      v("名前", "なまえ", "nama"),
    ],
  },
];

export { questions };