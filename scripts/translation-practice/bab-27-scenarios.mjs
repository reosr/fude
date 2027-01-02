// Skenario latihan terjemahan bab 27 (bentuk potensial).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 27,
  level: "N4",
  title: "Bentuk Potensial",
  patterns: [
    { key: "kanoukei", label: "可能形", grammarIndex: 0 },
    { key: "miemasu-kikoemasu", label: "N が 見えます／聞こえます", grammarIndex: 1 },
    { key: "dekimasu", label: "N が できます（dibangun／selesai）", grammarIndex: 2 },
    { key: "shika", label: "N しか + bentuk negatif", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — 可能形.
  {
    patternKey: "kanoukei",
    prompt: "Dia bisa memainkan gitar.",
    answer: "彼はギターが弾けます。",
    kana: "かれはぎたーがひけます。",
    keyVocab: [
      v("ギター", "ギター", "gitar"),
      v("弾けます", "ひけます", "bisa memainkan"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Saya tidak bisa minum obat pahit.",
    answer: "私は苦い薬が飲めません。",
    kana: "わたしはにがいくすりがのめません。",
    keyVocab: [
      v("苦い", "にがい", "pahit"),
      v("薬", "くすり", "obat"),
      v("飲めます", "のめます", "bisa minum"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Apakah kamu bisa menyelesaikan ini sendirian?",
    answer: "これ一人でできますか。",
    kana: "これひとりでできますか。",
    keyVocab: [
      v("一人", "ひとり", "sendiri"),
      v("できます", "できます", "bisa"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Di perpustakaan ini saya bisa meminjam sampai sepuluh buku.",
    answer: "この図書館では本を十冊まで借りられます。",
    kana: "このとしょかんではほんをじゅっさつまでかりられます。",
    keyVocab: [
      v("図書館", "としょかん", "perpustakaan"),
      v("十冊", "じゅっさつ", "sepuluh buku"),
      v("借りられます", "かりられます", "bisa meminjam"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Saya bisa membuat kue.",
    answer: "ケーキが作れます。",
    kana: "けーきがつくれます。",
    keyVocab: [
      v("ケーキ", "ケーキ", "kue"),
      v("作れます", "つくれます", "bisa membuat"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Karena kakinya cedera, dia tidak bisa berlari.",
    answer: "足を怪我したので、彼は走れません。",
    kana: "あしをけがしたので、かれははしれません。",
    keyVocab: [
      v("足", "あし", "kaki"),
      v("怪我", "けが", "cedera"),
      v("走れます", "はしれます", "bisa berlari"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Di taman ini kita bisa bermain bersama anak-anak.",
    answer: "この公園では子どもと一緒に遊べます。",
    kana: "このこうえんではこどもといっしょにあそべます。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("一緒に", "いっしょに", "bersama"),
      v("遊べます", "あそべます", "bisa bermain"),
    ],
  },
  {
    patternKey: "kanoukei",
    prompt: "Kemarin saya bisa tidur nyenyak.",
    answer: "昨日はぐっすり寝られました。",
    kana: "きのうはぐっすりねられました。",
    keyVocab: [
      v("ぐっすり", "ぐっすり", "nyenyak"),
      v("寝られます", "ねられます", "bisa tidur"),
    ],
  },

  // Pola 1 — 見えます／聞こえます.
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Dari kamar saya, gunung itu terlihat.",
    answer: "私の部屋からあの山が見えます。",
    kana: "わたしのへやからあのやまがみえます。",
    keyVocab: [
      v("山", "やま", "gunung"),
      v("見えます", "みえます", "terlihat"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Di langit malam, bintang-bintang terlihat indah.",
    answer: "夜空に星がきれいに見えます。",
    kana: "よぞらにほしがきれいにみえます。",
    keyVocab: [
      v("夜空", "よぞら", "langit malam"),
      v("星", "ほし", "bintang"),
      v("きれい", "きれい", "indah"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Dari dapur terdengar suara TV.",
    answer: "台所からテレビの音が聞こえます。",
    kana: "だいどころからてれびのおとがきこえます。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("音", "おと", "suara/bunyi"),
      v("聞こえます", "きこえます", "terdengar"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Dari luar terdengar suara hujan dengan pelan.",
    answer: "外から雨の音が静かに聞こえます。",
    kana: "そとからあめのおとがしずかにきこえます。",
    keyVocab: [
      v("外", "そと", "luar"),
      v("雨", "あめ", "hujan"),
      v("静か", "しずか", "pelan/tenang"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Dari beranda terlihat ombak laut.",
    answer: "ベランダから海の波が見えます。",
    kana: "べらんだからうみのなみがみえます。",
    keyVocab: [
      v("ベランダ", "ベランダ", "beranda"),
      v("海", "うみ", "laut"),
      v("波", "なみ", "ombak"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Dari jauh terdengar suara kembang api.",
    answer: "遠くから花火の音が聞こえます。",
    kana: "とおくからはなびのおとがきこえます。",
    keyVocab: [
      v("遠く", "とおく", "jauh"),
      v("花火", "はなび", "kembang api"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Karena kabut tebal, pemandangan gunung tidak terlihat.",
    answer: "霧が濃いので、山の景色が見えません。",
    kana: "きりがこいので、やまのけしきがみえません。",
    keyVocab: [
      v("霧", "きり", "kabut"),
      v("濃い", "こい", "tebal"),
      v("景色", "けしき", "pemandangan"),
    ],
  },
  {
    patternKey: "miemasu-kikoemasu",
    prompt: "Apakah suara saya terdengar jelas?",
    answer: "私の声がはっきり聞こえますか。",
    kana: "わたしのこえがはっきりきこえますか。",
    keyVocab: [
      v("声", "こえ", "suara"),
      v("はっきり", "はっきり", "jelas"),
    ],
  },

  // Pola 2 — N が できます.
  {
    patternKey: "dekimasu",
    prompt: "Di kantor pusat telah dibuat ruang rapat besar.",
    answer: "本社に大きい会議室ができました。",
    kana: "ほんしゃにおおきいかいぎしつができました。",
    keyVocab: [
      v("本社", "ほんしゃ", "kantor pusat"),
      v("会議室", "かいぎしつ", "ruang rapat"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Di lantai dua gedung itu akan dibuka toko buku.",
    answer: "あのビルの二階に本屋ができます。",
    kana: "あのびるのにかいにほんやができます。",
    keyVocab: [
      v("ビル", "ビル", "gedung"),
      v("二階", "にかい", "lantai dua"),
      v("本屋", "ほんや", "toko buku"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Di belakang rumah telah dibuat taman kecil.",
    answer: "家の後ろに小さい公園ができました。",
    kana: "いえのうしろにちいさいこうえんができました。",
    keyVocab: [
      v("後ろ", "うしろ", "belakang"),
      v("公園", "こうえん", "taman"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Di desa nenek telah dibuat jalan baru.",
    answer: "祖母の村に新しい道ができました。",
    kana: "そぼのむらにあたらしいみちができました。",
    keyVocab: [
      v("祖母", "そぼ", "nenek"),
      v("村", "むら", "desa"),
      v("道", "みち", "jalan"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Buku baru saya selesai bulan lalu.",
    answer: "私の新しい本が先月できました。",
    kana: "わたしのあたらしいほんがせんげつできました。",
    keyVocab: [
      v("先月", "せんげつ", "bulan lalu"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Rencana proyek akhirnya selesai juga.",
    answer: "プロジェクトの計画がやっとできました。",
    kana: "ぷろじぇくとのけいかくがやっとできました。",
    keyVocab: [
      v("プロジェクト", "プロジェクト", "proyek"),
      v("計画", "けいかく", "rencana"),
      v("やっと", "やっと", "akhirnya"),
    ],
  },
  {
    patternKey: "dekimasu",
    prompt: "Di lantai atas pusat perbelanjaan akan dibuat tempat bermain.",
    answer: "ショッピングセンターの上に遊び場ができます。",
    kana: "しょっぴんぐせんたーのうえにあそびばができます。",
    keyVocab: [
      v("ショッピングセンター", "ショッピングセンター", "pusat perbelanjaan"),
      v("上", "うえ", "atas"),
      v("遊び場", "あそびば", "tempat bermain"),
    ],
  },

  // Pola 3 — しか + negatif.
  {
    patternKey: "shika",
    prompt: "Saya hanya punya dua adik perempuan.",
    answer: "私には妹が二人しかいません。",
    kana: "わたしにはいもうとがふたりしかいません。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("二人", "ふたり", "dua orang"),
      v("しか", "しか", "hanya"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Kemarin saya hanya bisa tidur tiga jam.",
    answer: "昨日は三時間しか寝られませんでした。",
    kana: "きのうはさんじかんしかねられませんでした。",
    keyVocab: [
      v("三時間", "さんじかん", "tiga jam"),
      v("寝られます", "ねられます", "bisa tidur"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Di dompet hanya ada kartu identitas.",
    answer: "財布には身分証しか入っていません。",
    kana: "さいふにはみぶんしょうしかはいっていません。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("身分証", "みぶんしょう", "kartu identitas"),
      v("入っています", "はいっています", "berisi/ada"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Restoran itu hanya bisa membayar dengan tunai.",
    answer: "あの店では現金しか使えません。",
    kana: "あのみせではげんきんしかつかえません。",
    keyVocab: [
      v("店", "みせ", "toko/restoran"),
      v("現金", "げんきん", "tunai"),
      v("使えます", "つかえます", "bisa digunakan"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Saya hanya bisa berenang sedikit.",
    answer: "私は少ししか泳げません。",
    kana: "わたしはすこししかおよげません。",
    keyVocab: [
      v("少し", "すこし", "sedikit"),
      v("泳げます", "およげます", "bisa berenang"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Karena hanya lima menit tersisa, ayo cepat.",
    answer: "あと五分しかないから、急ぎましょう。",
    kana: "あとごふんしかないから、いそぎましょう。",
    keyVocab: [
      v("五分", "ごふん", "lima menit"),
      v("急ぎます", "いそぎます", "bergegas"),
    ],
  },
  {
    patternKey: "shika",
    prompt: "Anak itu hanya bisa membaca hiragana.",
    answer: "あの子はひらがなしか読めません。",
    kana: "あのこはひらがなしかよめません。",
    keyVocab: [
      v("子", "こ", "anak"),
      v("ひらがな", "ひらがな", "hiragana"),
      v("読めます", "よめます", "bisa membaca"),
    ],
  },
];

export { questions };