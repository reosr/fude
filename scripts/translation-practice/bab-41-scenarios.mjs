// Skenario latihan terjemahan bab 41 (memberi, menerima, meminta bantuan sopan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 41,
  level: "N4",
  title: "Memberi, Menerima, dan Meminta Bantuan dengan Sopan",
  patterns: [
    { key: "itadakimasu", label: "KB に／から + いただきます", grammarIndex: 0 },
    { key: "kudasaimasu", label: "KB が + くださいます", grammarIndex: 1 },
    { key: "agemasu", label: "KB に + やります／あげます", grammarIndex: 2 },
    { key: "te-itadakimasu", label: "Vて いただきます／くださいます／やります", grammarIndex: 3 },
    { key: "kudasaimasenka", label: "Vて くださいませんか", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — いただきます.
  {
    patternKey: "itadakimasu",
    prompt: "Saya menerima kartu pos bergambar dari teman pena.",
    answer: "ペンフレンドから絵はがきをいただきました。",
    kana: "ぺんふれんどからえはがきをいただきました。",
    keyVocab: [
      v("絵はがき", "えはがき", "kartu pos bergambar"),
      v("いただきます", "いただきます", "menerima"),
    ],
  },
  {
    patternKey: "itadakimasu",
    prompt: "Waktu pulang kampung, saya mendapat oleh-oleh dari bibi saya.",
    answer: "帰省したとき、叔母にお土産をいただきました。",
    kana: "きせいしたとき、おばにおみやげをいただきました。",
    keyVocab: [
      v("帰省", "きせい", "pulang kampung"),
      v("叔母", "おば", "bibi sendiri"),
      v("お土産", "おみやげ", "oleh-oleh"),
    ],
  },
  {
    patternKey: "itadakimasu",
    prompt: "Kami menerima informasi penting dari pengurus gedung.",
    answer: "私たちは管理人から大切な情報をいただきました。",
    kana: "わたしたちはかんりにんからたいせつなじょうほうをいただきました。",
    keyVocab: [
      v("管理人", "かんりにん", "pengurus gedung"),
      v("大切", "たいせつ", "penting"),
      v("情報", "じょうほう", "informasi"),
    ],
  },
  {
    patternKey: "itadakimasu",
    prompt: "Saya menerima ucapan selamat dari senior di kantor.",
    answer: "会社の先輩からお祝いをいただきました。",
    kana: "かいしゃのせんぱいからおいわいをいただきました。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("先輩", "せんぱい", "senior"),
      v("お祝い", "おいわい", "ucapan selamat"),
    ],
  },
  {
    patternKey: "itadakimasu",
    prompt: "Saya menerima undangan pernikahan dari guru.",
    answer: "先生に結婚式の招待をいただきました。",
    kana: "せんせいにけっこんしきのしょうたいをいただきました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("結婚式", "けっこんしき", "pernikahan"),
      v("招待", "しょうたい", "undangan"),
    ],
  },
  {
    patternKey: "itadakimasu",
    prompt: "Saya tidak menerima balasan sama sekali dari perusahaan itu.",
    answer: "あの会社からは何の返事もいただきませんでした。",
    kana: "あのかいしゃからはなんのへんじもいただきませんでした。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("返事", "へんじ", "balasan"),
    ],
  },

  // Pola 1 — くださいます.
  {
    patternKey: "kudasaimasu",
    prompt: "Direktur berkenan memberi kami dukungan.",
    answer: "社長が私たちに励ましの言葉をくださいました。",
    kana: "しゃちょうがわたしたちにはげましのことばをくださいました。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("励まし", "はげまし", "dukungan"),
      v("言葉", "ことば", "kata"),
    ],
  },
  {
    patternKey: "kudasaimasu",
    prompt: "Guru bahasa Jepang berkenan memberikan saya buku latihan.",
    answer: "日本語の先生が私に練習帳をくださいました。",
    kana: "にほんごのせんせいがわたしにれんしゅうちょうをくださいました。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("先生", "せんせい", "guru"),
      v("練習帳", "れんしゅうちょう", "buku latihan"),
    ],
  },
  {
    patternKey: "kudasaimasu",
    prompt: "Pelanggan berkenan memberi kami makanan khas daerah.",
    answer: "お客様が私たちに地元の食べ物をくださいました。",
    kana: "おきゃくさまがわたしたちにじもとのたべものをくださいました。",
    keyVocab: [
      v("お客様", "おきゃくさま", "pelanggan"),
      v("地元", "じもと", "daerah sendiri"),
      v("食べ物", "たべもの", "makanan"),
    ],
  },
  {
    patternKey: "kudasaimasu",
    prompt: "Paman berkenan memberi adik saya mainan.",
    answer: "叔父が弟におもちゃをくださいました。",
    kana: "おじがおとうとにおもちゃをくださいました。",
    keyVocab: [
      v("叔父", "おじ", "paman sendiri"),
      v("弟", "おとうと", "adik laki-laki"),
      v("おもちゃ", "おもちゃ", "mainan"),
    ],
  },
  {
    patternKey: "kudasaimasu",
    prompt: "Manajer tidak memberikan kesempatan kepada kami.",
    answer: "課長は私たちにチャンスをくださいませんでした。",
    kana: "かちょうはわたしたちにちゃんすをくださいませんでした。",
    keyVocab: [
      v("課長", "かちょう", "manajer"),
      v("チャンス", "チャンス", "kesempatan"),
    ],
  },
  {
    patternKey: "kudasaimasu",
    prompt: "Senior itu berkenan memberi saya tiket konser.",
    answer: "先輩が私にコンサートのチケットをくださいました。",
    kana: "せんぱいがわたしにこんさーとのちけっとをくださいました。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("コンサート", "コンサート", "konser"),
      v("チケット", "チケット", "tiket"),
    ],
  },

  // Pola 2 — やります／あげます.
  {
    patternKey: "agemasu",
    prompt: "Saya memberi makan kelinci di kandang.",
    answer: "私は小屋の兎に餌をやります。",
    kana: "わたしはこやのうさぎにえさをやります。",
    keyVocab: [
      v("小屋", "こや", "kandang"),
      v("兎", "うさぎ", "kelinci"),
      v("餌", "えさ", "pakan"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Saya menyiram bunga di beranda setiap pagi.",
    answer: "私は毎朝ベランダの花に水をやります。",
    kana: "わたしはまいあさべらんどのはなにみずをやります。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("ベランダ", "ベランダ", "beranda"),
      v("花", "はな", "bunga"),
      v("水", "みず", "air"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Saya membuatkan sandwich untuk anak saya.",
    answer: "私は子どもにサンドイッチを作ってやりました。",
    kana: "わたしはこどもにさんどいっちをつくってやりました。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("サンドイッチ", "サンドイッチ", "sandwich"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Saya meminjamkan payung kepada teman yang kehujanan.",
    answer: "雨に濡れた友達に傘を貸してあげました。",
    kana: "あめにぬれたともだちにかさをかしてあげました。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("濡れます", "ぬれます", "basah/kehujanan"),
      v("友達", "ともだち", "teman"),
      v("傘", "かさ", "payung"),
      v("貸します", "かします", "meminjamkan"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Kakek memberi cucunya buku bergambar.",
    answer: "祖父は孫に絵本をあげました。",
    kana: "そふはまごにえほんをあげました。",
    keyVocab: [
      v("祖父", "そふ", "kakek sendiri"),
      v("孫", "まご", "cucu"),
      v("絵本", "えほん", "buku bergambar"),
    ],
  },
  {
    patternKey: "agemasu",
    prompt: "Saya memberi monyet di kebun binatang kacang.",
    answer: "動物園の猿にピーナッツをやりました。",
    kana: "どうぶつえんのさるにぴーなっつをやりました。",
    keyVocab: [
      v("動物園", "どうぶつえん", "kebun binatang"),
      v("猿", "さる", "monyet"),
      v("ピーナッツ", "ピーナッツ", "kacang"),
    ],
  },

  // Pola 3 — Vて いただきます／くださいます／やります.
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya meminta senior mengoreksi laporan saya.",
    answer: "私は先輩にレポートを直していただきました。",
    kana: "わたしはせんぱいにれぽーとをなおしていただきました。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("レポート", "レポート", "laporan"),
      v("直します", "なおします", "mengoreksi"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Ibu saya berkenan mengantarkan saya ke rumah sakit.",
    answer: "母が私を病院まで送ってくださいました。",
    kana: "ははがわたしをびょういんまでおくってくださいました。",
    keyVocab: [
      v("母", "はは", "ibu sendiri"),
      v("病院", "びょういん", "rumah sakit"),
      v("送ります", "おくります", "mengantar"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya membantu anak saya mengerjakan tugas kerajinan.",
    answer: "私は息子の工作を手伝ってやりました。",
    kana: "わたしはむすこのこうさくをてつだってやりました。",
    keyVocab: [
      v("息子", "むすこ", "anak laki-laki"),
      v("工作", "こうさく", "kerajinan tangan"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya membelikan obat untuk nenek saya.",
    answer: "私は祖母に薬を買ってあげました。",
    kana: "わたしはそぼにくすりをかってあげました。",
    keyVocab: [
      v("祖母", "そぼ", "nenek sendiri"),
      v("薬", "くすり", "obat"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya mendapat bantuan teman untuk memindahkan perabot.",
    answer: "私は友達に家具の移動を手伝っていただきました。",
    kana: "わたしはともだちにかぐのいどうをてつだっていただきました。",
    keyVocab: [
      v("友達", "ともだち", "teman"),
      v("家具", "かぐ", "perabot"),
      v("移動", "いどう", "pemindahan"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Direktur berkenan menjelaskan cara kerja mesin kepada saya.",
    answer: "社長が私に機械の使い方を説明してくださいました。",
    kana: "しゃちょうがわたしにきかいのつかいかたをせつめいしてくださいました。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("機械", "きかい", "mesin"),
      v("使い方", "つかいかた", "cara memakai"),
      v("説明", "せつめい", "penjelasan"),
    ],
  },

  // Pola 4 — Vて くださいませんか.
  {
    patternKey: "kudasaimasenka",
    prompt: "Maaf, bisakah Anda mengambilkan salinan dokumen ini?",
    answer: "すみませんが、この書類のコピーを取ってくださいませんか。",
    kana: "すみませんが、このしょるいのこぴーをとってくださいませんか。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("コピー", "コピー", "salinan"),
      v("取ります", "とります", "mengambil"),
    ],
  },
  {
    patternKey: "kudasaimasenka",
    prompt: "Bisakah Anda membantu saya mengisi formulir ini?",
    answer: "すみませんが、この用紙の記入を手伝ってくださいませんか。",
    kana: "すみませんが、このようしのきにゅうをてつだってくださいませんか。",
    keyVocab: [
      v("用紙", "ようし", "formulir"),
      v("記入", "きにゅう", "pengisian"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "kudasaimasenka",
    prompt: "Bisakah Anda menutup pintu sebentar?",
    answer: "ちょっとドアを閉めてくださいませんか。",
    kana: "ちょっとどあをしめてくださいませんか。",
    keyVocab: [
      v("ドア", "ドア", "pintu"),
      v("閉めます", "しめます", "menutup"),
    ],
  },
  {
    patternKey: "kudasaimasenka",
    prompt: "Bisakah Anda mengantar saya ke bandara besok pagi?",
    answer: "明日の朝、空港まで送ってくださいませんか。",
    kana: "あしたのあさ、くうこうまでおくってくださいませんか。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("朝", "あさ", "pagi"),
      v("空港", "くうこう", "bandara"),
      v("送ります", "おくります", "mengantar"),
    ],
  },
  {
    patternKey: "kudasaimasenka",
    prompt: "Maaf, bisakah Anda menyebutkan nama Anda dengan jelas?",
    answer: "すみませんが、お名前をはっきり言ってくださいませんか。",
    kana: "すみませんが、おなまえをはっきりいってくださいませんか。",
    keyVocab: [
      v("お名前", "おなまえ", "nama"),
      v("もう一度", "もういちど", "sekali lagi"),
      v("言います", "いいます", "mengucapkan"),
    ],
  },
  {
    patternKey: "kudasaimasenka",
    prompt: "Bisakah Anda memberi tahu saya alamat toko itu?",
    answer: "あの店の住所を教えてくださいませんか。",
    kana: "あのみせのじゅうしょをおしえてくださいませんか。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("住所", "じゅうしょ", "alamat"),
      v("教えます", "おしえます", "memberi tahu"),
    ],
  },
];

export { questions };