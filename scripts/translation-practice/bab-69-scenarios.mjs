// Skenario latihan terjemahan bab 69 (Kosakata N3 11).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 69,
  level: "N3",
  title: "Kosakata N3 11: Alam, Pekerjaan, dan Kehidupan Masyarakat",
  patterns: [
    { key: "lesson-0", label: "Usaha, manajemen, dan pekerjaan", grammarIndex: 0 },
    { key: "lesson-1", label: "Pasokan, penjualan, dan konsumsi", grammarIndex: 1 },
    { key: "lesson-2", label: "Cuaca, iklim, dan lingkungan", grammarIndex: 2 },
    { key: "lesson-3", label: "Bentang alam dan gejala alam", grammarIndex: 3 },
    { key: "lesson-4", label: "Bahan, zat, dan kegiatan memasak", grammarIndex: 4 },
    { key: "lesson-5", label: "Kehidupan sosial dan urusan publik", grammarIndex: 5 },
    { key: "lesson-6", label: "Penderitaan, perasaan, dan ungkapan kuat", grammarIndex: 6 },
  ],
};

const questions = [
  q("lesson-0", "Dia mempelajari pengelolaan perusahaan lalu memikirkan cara menjaga hartanya.", "彼は会社の経営を学び、財産を守る方法を考えた。", "かれはかいしゃのけいえいをまなび、ざいさんをまもるほうほうをかんがえた。", v("経営", "けいえい", "pengelolaan usaha"), v("財産", "ざいさん", "harta")),
  q("lesson-0", "Pedagang itu mengelola tokonya dengan baik.", "あの商人は店をうまく管理している。", "あのしょうにんはみせをうまくかんりしている。", v("商人", "しょうにん", "pedagang"), v("管理", "かんり", "pengelolaan")),
  q("lesson-0", "Setelah kehilangan pekerjaan, dia memulai usaha kecil.", "失業したあと、彼は小さな商売を始めた。", "しつぎょうしたあと、かれはちいさなしょうばいをはじめた。", v("失業", "しつぎょう", "pengangguran"), v("商売", "しょうばい", "usaha")),

  q("lesson-1", "Pasokan listrik tidak mencukupi konsumsi kota.", "町の消費に電力の供給が追いつかない。", "まちのしょうひにでんりょくのきょうきゅうがおいつかない。", v("消費", "しょうひ", "konsumsi"), v("供給", "きょうきゅう", "pasokan")),
  q("lesson-1", "Dia membantu pekerjaan pertanian lalu menjual beras yang sudah dipanen.", "農業の仕事を手伝い、採れた米を販売した。", "のうぎょうのしごとをてつだい、とれたこめをはんばいした。", v("農業", "のうぎょう", "pertanian"), v("販売", "はんばい", "penjualan")),

  q("lesson-2", "Selama musim hujan, suhu udara turun sedikit.", "梅雨の間は気温が少し下がる。", "つゆのあいだはきおんがすこしさがる。", v("梅雨", "つゆ", "musim hujan"), v("気温", "きおん", "suhu udara")),
  q("lesson-2", "Perubahan iklim dan pencemaran memengaruhi wilayah ini.", "気候の変化と汚染がこの地域に影響している。", "きこうのへんかとおせんがこのちいきにえいきょうしている。", v("気候", "きこう", "iklim"), v("汚染", "おせん", "pencemaran")),

  q("lesson-3", "Suara guntur bergema di lembah.", "雷の音が谷に響き渡った。", "かみなりのおとがたにひびきわたった。", v("雷", "かみなり", "guntur"), v("谷", "たに", "lembah")),
  q("lesson-3", "Di daerah tropis matahari terbenam perlahan di garis cakrawala.", "熱帯では太陽が地平線にゆっくり沈む。", "ねったいではたいようがちへいせんにゆっくりしずむ。", v("熱帯", "ねったい", "daerah tropis"), v("地平線", "ちへいせん", "garis cakrawala")),

  q("lesson-4", "Zat itu dimasukkan ke dalam panci lalu dipanaskan.", "あの物質を鍋に入れて温めた。", "あのぶっしつをなべにいれてあたためた。", v("物質", "ぶっしつ", "zat"), v("鍋", "なべ", "panci")),
  q("lesson-4", "Dia melelehkan keju di dalam panci.", "彼は鍋の中でチーズを溶かした。", "かれはなべのなかでちーずをとかした。", v("鍋", "なべ", "panci"), v("チーズ", "チーズ", "keju")),

  q("lesson-5", "Detektif itu mengawasi demonstrasi di depan gedung.", "刑事はビルの前のデモを見守っていた。", "けいじはびるのまえのでもをみまもっていた。", v("刑事", "けいじ", "detektif"), v("デモ", "デモ", "demonstrasi")),
  q("lesson-5", "Perdana menteri dan menteri kabinet mengadakan rapat.", "首相と大臣が会議を開いた。", "しゅしょうとだいじんがかいぎをひらいた。", v("首相", "しゅしょう", "perdana menteri"), v("大臣", "だいじん", "menteri kabinet")),

  q("lesson-6", "Dia menderita karena penyakitnya dan mengeluh tidak tertahankan sakitnya.", "彼は病気に苦しみ、痛くてたまらないと訴えた。", "かれはびょうきにくるしみ、いたくてたまらないとうったえた。", v("苦しむ", "くるしむ", "menderita"), v("たまらない", "たまらない", "tidak tertahankan")),
  q("lesson-6", "Mendengar cerita yang tidak masuk akal itu, dia sangat menderita.", "そんなとんでもない話を聞いて、彼はひどく苦しんだ。", "そんなとんでもないはなしをきいて、かれはひどくくるしんだ。", v("とんでもない", "とんでもない", "tidak masuk akal"), v("苦しむ", "くるしむ", "menderita")),
];

export { questions };