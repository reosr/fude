// Skenario latihan terjemahan bab 18 (bentuk kamus dan kemampuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 18,
  level: "N5",
  title: "Bentuk Kamus dan Kemampuan",
  patterns: [
    { key: "n-ga-dekimasu", label: "N ができます／V ことができます（kemampuan）", grammarIndex: 0 },
    { key: "koto-ga-dekimasu-situasi", label: "V ことができます（situasional）", grammarIndex: 1 },
    { key: "shumi-wa-koto", label: "趣味は N／V ことです", grammarIndex: 2 },
    { key: "mae-ni", label: "V 前に／N の 前に／durasi 前に", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — N ができます／V ことができます (kemampuan).
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Kakak perempuan saya bisa berbahasa Prancis.",
    answer: "姉はフランス語ができます。",
    kana: "あねはふらんすごができます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("フランス語", "ふらんすご", "bahasa Prancis"),
      v("できます", "できます", "bisa/mampu"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Ayah bisa mengemudikan mobil.",
    answer: "父は車の運転ができます。",
    kana: "ちちはくるまのうんてんができます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("車", "くるま", "mobil"),
      v("運転", "うんてん", "mengemudi"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Saya bisa berenang.",
    answer: "私は水泳ができます。",
    kana: "わたしはすいえいができます。",
    keyVocab: [
      v("水泳", "すいえい", "renang"),
      v("できます", "できます", "bisa/mampu"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Kakak perempuan saya bisa bermain gitar.",
    answer: "姉はギターを弾くことができます。",
    kana: "あねはぎたーをひくことができます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("ギター", "ギター", "gitar"),
      v("弾きます", "ひきます", "memainkan (alat musik)"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Saya bisa mengendarai sepeda.",
    answer: "私は自転車に乗ることができます。",
    kana: "わたしはじてんしゃにのることができます。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("乗ります", "のります", "mengendarai/naik"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Adik laki-laki saya bisa membuat kari yang enak.",
    answer: "弟はおいしいカレーを作ることができます。",
    kana: "おとうとはおいしいかれーをつくることができます。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("カレー", "カレー", "kari"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Dia (perempuan) bisa menyanyikan lagu Jepang.",
    answer: "彼女は日本の歌を歌うことができます。",
    kana: "かのじょはにほんのうたをうたうことができます。",
    keyVocab: [
      v("彼女", "かのじょ", "dia (perempuan)"),
      v("歌", "うた", "lagu"),
      v("歌います", "うたいます", "bernyanyi"),
    ],
  },
  {
    patternKey: "n-ga-dekimasu",
    prompt: "Kakak laki-laki saya bisa menunggang kuda.",
    answer: "兄は馬に乗ることができます。",
    kana: "あにはうまにのることができます。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("馬", "うま", "kuda"),
      v("乗ります", "のります", "menunggang/naik"),
    ],
  },

  // Pola 1 — V ことができます (situasional).
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di tempat parkir ini kita bisa memarkir mobil.",
    answer: "この駐車場で車を止めることができます。",
    kana: "このちゅうしゃじょうでくるまをとめることができます。",
    keyVocab: [
      v("駐車場", "ちゅうしゃじょう", "tempat parkir"),
      v("車", "くるま", "mobil"),
      v("止めます", "とめます", "menghentikan/memarkir"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di taman itu kita bisa bermain tenis.",
    answer: "あの公園でテニスをすることができます。",
    kana: "あのこうえんでてにすをすることができます。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("テニス", "テニス", "tenis"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di toko ini kita bisa membeli oleh-oleh.",
    answer: "この店でお土産を買うことができます。",
    kana: "このみせでおみやげをかうことができます。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("お土産", "おみやげ", "oleh-oleh"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di museum seni ini kita bisa memotret.",
    answer: "この美術館で写真を撮ることができます。",
    kana: "このびじゅつかんでしゃしんをとることができます。",
    keyVocab: [
      v("美術館", "びじゅつかん", "museum seni"),
      v("写真", "しゃしん", "foto"),
      v("撮ります", "とります", "memotret"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di perpustakaan kita tidak bisa berbicara dengan suara keras.",
    answer: "図書館では大きな声で話すことができません。",
    kana: "としょかんではおおきなこえではなすことができません。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("大きな", "おおきな", "besar"),
      v("声", "こえ", "suara"),
      v("話します", "はなします", "berbicara"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di kafe ini kita bisa menggunakan laptop.",
    answer: "このカフェでパソコンを使うことができます。",
    kana: "このかふぇでぱそこんをつかうことができます。",
    keyVocab: [
      v("カフェ", "カフェ", "kafe"),
      v("パソコン", "パソコン", "laptop/komputer"),
      v("使います", "つかいます", "menggunakan"),
    ],
  },
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di dekat stasiun kita bisa menyewa sepeda.",
    answer: "駅の近くで自転車を借りることができます。",
    kana: "えきのちかくでじてんしゃをかりることができます。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("近く", "ちかく", "dekat"),
      v("自転車", "じてんしゃ", "sepeda"),
      v("借ります", "かります", "meminjam/menyewa"),
    ],
  },

  // Pola 2 — 趣味は N／V ことです.
  {
    patternKey: "koto-ga-dekimasu-situasi",
    prompt: "Di universitas ini kita bisa belajar bahasa Jepang.",
    answer: "この大学で日本語を勉強することができます。",
    kana: "このだいがくでにほんごをべんきょうすることができます。",
    keyVocab: [
      v("大学", "だいがく", "universitas"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },

  // Pola 2 — 趣味は N／V ことです.
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi saya adalah membaca buku.",
    answer: "私の趣味は本を読むことです。",
    kana: "わたしのしゅみはほんをよむことです。",
    keyVocab: [
      v("趣味", "しゅみ", "hobi"),
      v("本", "ほん", "buku"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi kakak perempuan saya adalah belajar bahasa Inggris.",
    answer: "姉の趣味は英語を勉強することです。",
    kana: "あねのしゅみはえいごをべんきょうすることです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("英語", "えいご", "bahasa Inggris"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi saya adalah menonton drama Jepang.",
    answer: "私の趣味は日本のドラマを見ることです。",
    kana: "わたしのしゅみはにほんのどらまをみることです。",
    keyVocab: [
      v("日本", "にほん", "Jepang"),
      v("ドラマ", "ドラマ", "drama"),
      v("見ます", "みます", "menonton"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi ayah adalah membuat kue yang enak.",
    answer: "父の趣味はおいしいお菓子を作ることです。",
    kana: "ちちのしゅみはおいしいおかしをつくることです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("お菓子", "おかし", "kue/makanan ringan"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi adik laki-laki saya adalah bermain sepak bola.",
    answer: "弟の趣味はサッカーをすることです。",
    kana: "おとうとのしゅみはさっかーをすることです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("サッカー", "サッカー", "sepak bola"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi saya adalah mencari restoran yang enak.",
    answer: "私の趣味はおいしいお店を探すことです。",
    kana: "わたしのしゅみはおいしいおみせをさがすことです。",
    keyVocab: [
      v("お店", "おみせ", "toko/restoran"),
      v("探します", "さがします", "mencari"),
    ],
  },
  {
    patternKey: "shumi-wa-koto",
    prompt: "Hobi ibu adalah mengunjungi kuil-kuil.",
    answer: "母の趣味はお寺を回ることです。",
    kana: "ははのしゅみはおてらをまわることです。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("お寺", "おてら", "kuil Buddha"),
      v("回ります", "まわります", "berkeliling/mengunjungi"),
    ],
  },

  // Pola 3 — V 前に／N の 前に／durasi 前に.
  {
    patternKey: "mae-ni",
    prompt: "Sebelum tidur, saya membaca buku sebentar.",
    answer: "寝る前に、少し本を読みます。",
    kana: "ねるまえに、すこしほんをよみます。",
    keyVocab: [
      v("寝ます", "ねます", "tidur"),
      v("少し", "すこし", "sebentar/sedikit"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Sebelum belanja, saya pergi ke bank.",
    answer: "買い物の前に、銀行へ行きます。",
    kana: "かいもののまえに、ぎんこうへいきます。",
    keyVocab: [
      v("買い物", "かいもの", "belanja"),
      v("銀行", "ぎんこう", "bank"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Sebelum makan pagi, saya mencuci muka.",
    answer: "朝ご飯を食べる前に、顔を洗います。",
    kana: "あさごはんをたべるまえに、かおをあらいます。",
    keyVocab: [
      v("朝ご飯", "あさごはん", "makan pagi"),
      v("顔", "かお", "muka/wajah"),
      v("洗います", "あらいます", "mencuci"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Satu jam yang lalu saya mengirim email ke teman.",
    answer: "一時間前に、友達にメールを送りました。",
    kana: "いちじかんまえに、ともだちにめーるをおくりました。",
    keyVocab: [
      v("一時間前", "いちじかんまえ", "satu jam yang lalu"),
      v("メール", "メール", "email"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Sebelum ujian, saya bertanya kepada guru.",
    answer: "試験の前に、先生に質問しました。",
    kana: "しけんのまえに、せんせいにしつもんしました。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("先生", "せんせい", "guru"),
      v("質問", "しつもん", "pertanyaan"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Sebelum perjalanan, saya memesan hotel.",
    answer: "旅行の前に、ホテルを予約します。",
    kana: "りょこうのまえに、ほてるをよやくします。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("ホテル", "ホテル", "hotel"),
      v("予約", "よやく", "reservasi/pemesanan"),
    ],
  },
  {
    patternKey: "mae-ni",
    prompt: "Sebelum menonton film, saya membeli oleh-oleh.",
    answer: "映画を見る前に、お土産を買いました。",
    kana: "えいがをみるまえに、おみやげをかいました。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("見ます", "みます", "menonton"),
      v("お土産", "おみやげ", "oleh-oleh"),
      v("買います", "かいます", "membeli"),
    ],
  },
];

export { questions };