// Skenario latihan terjemahan bab 49 (bahasa hormat / sonkeigo).
// Format generik: bankInfo.patterns + questions lengkap (jawaban, kana, prompt).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 49,
  level: "N4",
  title: "Bahasa Hormat (Sonkeigo)",
  patterns: [
    { key: "sonkeigo", label: "尊敬語 (sonkeigo)", grammarIndex: 0 },
    { key: "rerareru", label: "Vれる／られる (pasif hormat)", grammarIndex: 1 },
    {
      key: "o-ni-narimasu",
      label: "お／ご + Vます + になります",
      grammarIndex: 2,
    },
    {
      key: "tokubetsu",
      label: "Kata kerja hormat khusus",
      grammarIndex: 3,
    },
    {
      key: "o-kudasai",
      label: "お／ご + Vます + ください",
      grammarIndex: 4,
    },
  ],
};

const questions = [
  // Pola 0 — fungsi dan pemilihan bentuk sonkeigo.
  {
    patternKey: "sonkeigo",
    prompt: "Direktur sedang berada di hotel.",
    answer: "社長はホテルにいらっしゃいます。",
    kana: "しゃちょうはほてるにいらっしゃいます。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("ホテル", "ホテル", "hotel"),
    ],
  },
  {
    patternKey: "sonkeigo",
    prompt: "Guru menuliskan nama di papan tulis.",
    answer: "先生は黒板に名前をお書きになります。",
    kana: "せんせいはこくばんになまえをおかきになります。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("黒板", "こくばん", "papan tulis"),
      v("名前", "なまえ", "nama"),
    ],
  },
  {
    patternKey: "sonkeigo",
    prompt: "Kepala bagian membaca dokumen itu.",
    answer: "部長は資料を読まれました。",
    kana: "ぶちょうはしりょうをよまれました。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("資料", "しりょう", "dokumen"),
    ],
  },
  {
    patternKey: "sonkeigo",
    prompt: "Tamu mengisi nama di resepsionis.",
    answer: "お客様は受付でお名前をご記入になりました。",
    kana: "おきゃくさまはうけつけでおなまえをごきにゅうになりました。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("受付", "うけつけ", "resepsionis"),
      v("名前", "なまえ", "nama"),
    ],
  },
  {
    patternKey: "sonkeigo",
    prompt: "Besok guru melakukan perjalanan dinas ke luar negeri.",
    answer: "先生は明日海外へ出張されます。",
    kana: "せんせいはあすかいがいへしゅっちょうされます。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("明日", "あす", "besok"),
      v("海外", "かいがい", "luar negeri"),
      v("出張", "しゅっちょう", "perjalanan dinas"),
    ],
  },
  {
    patternKey: "sonkeigo",
    prompt: "Direktur mengatakan hal penting dalam rapat.",
    answer: "社長は会議で大切なことをおっしゃいました。",
    kana: "しゃちょうはかいぎでたいせつなことをおっしゃいました。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("会議", "かいぎ", "rapat"),
      v("大切", "たいせつ", "penting"),
    ],
  },

  // Pola 1 — Vれる／られる sebagai sonkeigo.
  {
    patternKey: "rerareru",
    prompt: "Kemarin guru mengajarkan kosakata baru.",
    answer: "先生は昨日新しい単語を教えられました。",
    kana: "せんせいはきのうあたらしいたんごをおしえられました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("昨日", "きのう", "kemarin"),
      v("単語", "たんご", "kosakata"),
    ],
  },
  {
    patternKey: "rerareru",
    prompt: "Minggu depan kepala bagian berangkat ke Osaka.",
    answer: "部長は来週大阪へ行かれます。",
    kana: "ぶちょうはらいしゅうおおさかへいかれます。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("来週", "らいしゅう", "minggu depan"),
      v("大阪", "おおさか", "Osaka"),
    ],
  },
  {
    patternKey: "rerareru",
    prompt: "Minggu lalu direktur menandatangani surat kontrak ini.",
    answer: "社長は先週この契約書に署名されました。",
    kana: "しゃちょうはせんしゅうこのけいやくしょにしょめいされました。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("先週", "せんしゅう", "minggu lalu"),
      v("契約書", "けいやくしょ", "surat kontrak"),
      v("署名", "しょめい", "tanda tangan"),
    ],
  },
  {
    patternKey: "rerareru",
    prompt: "Manajer seksi sekarang sedang menelepon.",
    answer: "課長は今電話を掛けられています。",
    kana: "かちょうはいまでんわをかけられています。",
    keyVocab: [
      v("課長", "かちょう", "manajer seksi"),
      v("電話", "でんわ", "telepon"),
    ],
  },
  {
    patternKey: "rerareru",
    prompt: "Tamu meletakkan payungnya di pintu masuk.",
    answer: "お客様は入口で傘を置かれました。",
    kana: "おきゃくさまはいろぐちでかさをおかれました。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("入口", "いろぐち", "pintu masuk"),
      v("傘", "かさ", "payung"),
    ],
  },
  {
    patternKey: "rerareru",
    prompt: "Bulan lalu guru menerbitkan sebuah buku baru.",
    answer: "先生は先月新しい本を出版されました。",
    kana: "せんせいはせんげつあたらしいほんをしゅっぱんされました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("先月", "せんげつ", "bulan lalu"),
      v("出版", "しゅっぱん", "penerbitan"),
    ],
  },

  // Pola 2 — お／ご + Vます-stem + になります.
  {
    patternKey: "o-ni-narimasu",
    prompt: "Direktur menikmati golf setiap minggu.",
    answer: "社長は毎週ゴルフをお楽しみになります。",
    kana: "しゃちょうはまいしゅうごるふをおたのしみになります。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("毎週", "まいしゅう", "setiap minggu"),
      v("ゴルフ", "ゴルフ", "golf"),
    ],
  },
  {
    patternKey: "o-ni-narimasu",
    prompt: "Guru meminjam buku di perpustakaan.",
    answer: "先生は図書館で本をお借りになりました。",
    kana: "せんせいはとしょかんでほんをおかりになりました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("図書館", "としょかん", "perpustakaan"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "o-ni-narimasu",
    prompt: "Tamu sedang menunggu di lobi.",
    answer: "お客様はロビーでお待ちになっています。",
    kana: "おきゃくさまはろびーでおまちになっています。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("ロビー", "ロビー", "lobi"),
    ],
  },
  {
    patternKey: "o-ni-narimasu",
    prompt: "Kepala bagian memeriksa persiapan rapat.",
    answer: "部長は会議の準備をご確認になります。",
    kana: "ぶちょうはかいぎのじゅんびをごかくにんになります。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("会議", "かいぎ", "rapat"),
      v("準備", "じゅんび", "persiapan"),
      v("確認", "かくにん", "pemeriksaan"),
    ],
  },
  {
    patternKey: "o-ni-narimasu",
    prompt: "Guru akan kembali pada pukul tiga sore.",
    answer: "先生は午後三時にお戻りになります。",
    kana: "せんせいはごごさんじにおもどりになります。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("午後", "ごご", "sore"),
      v("三時", "さんじ", "pukul tiga"),
    ],
  },
  {
    patternKey: "o-ni-narimasu",
    prompt: "Bulan depan direktur hendak meninjau gedung kantor baru.",
    answer: "社長は来月新しい社屋をご視察になります。",
    kana: "しゃちょうはらいげつあたらしいしゃおくをごしさつになります。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("来月", "らいげつ", "bulan depan"),
      v("社屋", "しゃおく", "gedung kantor"),
      v("視察", "しさつ", "peninjauan"),
    ],
  },

  // Pola 3 — kata kerja hormat khusus.
  {
    patternKey: "tokubetsu",
    prompt: "Besok guru pergi ke Kyoto.",
    answer: "先生は明日京都へいらっしゃいます。",
    kana: "せんせいはあしたきょうとへいらっしゃいます。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("明日", "あした", "besok"),
      v("京都", "きょうと", "Kyoto"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Tamu makan masakan Prancis.",
    answer: "お客様はフランス料理を召し上がります。",
    kana: "おきゃくさまはふらんすりょうりをめしあがります。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("フランス料理", "フランスりょうり", "masakan Prancis"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Tadi kepala bagian mengatakan begitu lewat telepon.",
    answer: "部長はさっき電話でそうおっしゃいました。",
    kana: "ぶちょうはさっきでんわでそうおっしゃいました。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("電話", "でんわ", "telepon"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Tamu sedang melihat bunga di taman.",
    answer: "お客様は庭の花をご覧になっています。",
    kana: "おきゃくさまはにわのはなをごらんになっています。",
    keyVocab: [
      v("お客様", "おきゃくさま", "tamu"),
      v("庭", "にわ", "taman"),
      v("花", "はな", "bunga"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Apakah guru mengetahui ceramah bulan depan?",
    answer: "先生は来月の講演会をご存じですか。",
    kana: "せんせいはらいげつのこうえんかいをごぞんじですか。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("来月", "らいげつ", "bulan depan"),
      v("講演会", "こうえんかい", "ceramah"),
    ],
  },
  {
    patternKey: "tokubetsu",
    prompt: "Tadi malam kepala bagian tidur pukul sebelas.",
    answer: "部長は昨夜十一時にお休みになりました。",
    kana: "ぶちょうはさくやじゅういちじにおやすみになりました。",
    keyVocab: [
      v("部長", "ぶちょう", "kepala bagian"),
      v("昨夜", "さくや", "tadi malam"),
      v("十一時", "じゅういちじ", "pukul sebelas"),
    ],
  },

  // Pola 4 — お／ご + Vます-stem + ください.
  {
    patternKey: "o-kudasai",
    prompt: "Silakan lepas sepatu di pintu masuk.",
    answer: "入口で靴をお脱ぎください。",
    kana: "いりぐちでくつをおぬぎください。",
    keyVocab: [
      v("入口", "いりぐち", "pintu masuk"),
      v("靴", "くつ", "sepatu"),
    ],
  },
  {
    patternKey: "o-kudasai",
    prompt: "Silakan isi alamat pada formulir ini.",
    answer: "この用紙に住所をご記入ください。",
    kana: "このようしにじゅうしょをごきにゅうください。",
    keyVocab: [
      v("用紙", "ようし", "formulir"),
      v("住所", "じゅうしょ", "alamat"),
      v("記入", "きにゅう", "pengisian"),
    ],
  },
  {
    patternKey: "o-kudasai",
    prompt: "Silakan menghabiskan waktu dengan tenang di dalam gedung.",
    answer: "館内では静かにお過ごしください。",
    kana: "かんないではしずかにおすごしください。",
    keyVocab: [
      v("館内", "かんない", "di dalam gedung"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "o-kudasai",
    prompt: "Silakan ambil brosur di resepsionis.",
    answer: "受付でパンフレットをお受け取りください。",
    kana: "うけつけでぱんふれっとをおうけとりください。",
    keyVocab: [
      v("受付", "うけつけ", "resepsionis"),
      v("パンフレット", "パンフレット", "brosur"),
    ],
  },
  {
    patternKey: "o-kudasai",
    prompt: "Silakan duduk di kursi ini.",
    answer: "こちらの椅子にお掛けください。",
    kana: "こちらのいすにおかけください。",
    keyVocab: [
      v("椅子", "いす", "kursi"),
      v("掛けます", "かけます", "duduk"),
    ],
  },
  {
    patternKey: "o-kudasai",
    prompt: "Sebelum pulang, silakan mampir ke resepsionis.",
    answer: "お帰りの前にフロントへお寄りください。",
    kana: "おかえりのまえにふろんとへおよりください。",
    keyVocab: [
      v("帰り", "かえり", "kepulangan"),
      v("フロント", "フロント", "resepsionis"),
      v("寄ります", "よります", "mampir"),
    ],
  },
];

export { questions };