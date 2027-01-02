// Skenario latihan terjemahan bab 29 (keadaan hasil dan kata kerja berpasangan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 29,
  level: "N4",
  title: "Keadaan Hasil dan Kata Kerja Berpasangan",
  patterns: [
    { key: "ga-te-imasu", label: "N が Vて います（keadaan hasil）", grammarIndex: 0 },
    { key: "wa-te-imasu", label: "N は Vて います（topik）", grammarIndex: 1 },
    { key: "te-shimaimasu", label: "Vて しまいます（menuntaskan）", grammarIndex: 2 },
    { key: "te-shimaimashita", label: "Vて しまいました（penyesalan）", grammarIndex: 3 },
    { key: "tadoushi-jidoushi", label: "Transitif dan intransitif", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — N が Vて います.
  {
    patternKey: "ga-te-imasu",
    prompt: "Gelas itu sudah pecah.",
    answer: "コップが割れています。",
    kana: "こっぷがわれています。",
    keyVocab: [
      v("コップ", "コップ", "gelas"),
      v("割れます", "われます", "pecah"),
    ],
  },
  {
    patternKey: "ga-te-imasu",
    prompt: "Payung itu patah.",
    answer: "傘が折れています。",
    kana: "かさがおれています。",
    keyVocab: [
      v("傘", "かさ", "payung"),
      v("折れます", "おれます", "patah"),
    ],
  },
  {
    patternKey: "ga-te-imasu",
    prompt: "Kantong baju ini sudah robek.",
    answer: "この服のポケットが破れています。",
    kana: "このふくのぽけっとがやぶれています。",
    keyVocab: [
      v("服", "ふく", "baju"),
      v("ポケット", "ポケット", "kantong"),
      v("破れます", "やぶれます", "robek"),
    ],
  },
  {
    patternKey: "ga-te-imasu",
    prompt: "Lampu kamar masih menyala.",
    answer: "部屋の電気がついています。",
    kana: "へやのでんきがついています。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("電気", "でんき", "lampu/listrik"),
      v("つきます", "つきます", "menyala"),
    ],
  },
  {
    patternKey: "ga-te-imasu",
    prompt: "Pintu pagar sudah terkunci.",
    answer: "門に鍵が掛かっています。",
    kana: "もんにかぎがかかっています。",
    keyVocab: [
      v("門", "もん", "pintu pagar/gerbang"),
      v("鍵", "かぎ", "kunci"),
      v("掛かります", "かかります", "terkunci/terpasang"),
    ],
  },
  {
    patternKey: "ga-te-imasu",
    prompt: "Baju ini sudah kotor.",
    answer: "服が汚れています。",
    kana: "ふくがよごれています。",
    keyVocab: [
      v("服", "ふく", "baju"),
      v("汚れます", "よごれます", "kotor"),
    ],
  },

  // Pola 1 — N は Vて います.
  {
    patternKey: "wa-te-imasu",
    prompt: "Jalan ini sudah kotor, tetapi taman itu bersih.",
    answer: "この道は汚れていますが、公園はきれいです。",
    kana: "このみちはよごれていますが、こうえんはきれいです。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("公園", "こうえん", "taman"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "wa-te-imasu",
    prompt: "Bus itu masih berhenti di halte.",
    answer: "バスはまだ停留所に止まっています。",
    kana: "ばすはまだていりゅうじょにとまっています。",
    keyVocab: [
      v("バス", "バス", "bus"),
      v("停留所", "ていりゅうじょ", "halte"),
      v("止まります", "とまります", "berhenti"),
    ],
  },
  {
    patternKey: "wa-te-imasu",
    prompt: "Pendingin ruangan itu sudah rusak.",
    answer: "そのエアコンは壊れています。",
    kana: "そのえあこんはこわれています。",
    keyVocab: [
      v("エアコン", "エアコン", "pendingin ruangan"),
      v("壊れます", "こわれます", "rusak"),
    ],
  },
  {
    patternKey: "wa-te-imasu",
    prompt: "Ponsel itu sudah mati, tetapi lampu kamar masih menyala.",
    answer: "携帯の電源は切れていますが、部屋の電気はついています。",
    kana: "けいたいのでんげんはきれていますが、へやのでんきはついています。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("電源", "でんげん", "daya/listrik"),
      v("切れます", "きれます", "habis/mati"),
    ],
  },
  {
    patternKey: "wa-te-imasu",
    prompt: "Poster itu sudah lepas dari dinding.",
    answer: "ポスターは壁から外れています。",
    kana: "ぽすたーはかべからはずれています。",
    keyVocab: [
      v("ポスター", "ポスター", "poster"),
      v("壁", "かべ", "dinding"),
      v("外れます", "はずれます", "terlepas"),
    ],
  },
  {
    patternKey: "wa-te-imasu",
    prompt: "Lampu lobi sudah padam.",
    answer: "ロビーの明かりは消えています。",
    kana: "ろびーのあかりはきえています。",
    keyVocab: [
      v("ロビー", "ロビー", "lobi"),
      v("明かり", "あかり", "lampu/cahaya"),
      v("消えます", "きえます", "padam"),
    ],
  },

  // Pola 2 — Vて しまいます.
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya akan menyelesaikan PR matematika sebelum makan malam.",
    answer: "晩ご飯の前に数学の宿題をやってしまいます。",
    kana: "ばんごはんのまえにすうがくのしゅくだいをやってしまいます。",
    keyVocab: [
      v("数学", "すうがく", "matematika"),
      v("宿題", "しゅくだい", "PR"),
      v("やります", "やります", "mengerjakan"),
    ],
  },
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya akan menghabiskan kue ini sebelum basi.",
    answer: "このケーキは腐る前に食べてしまいます。",
    kana: "このけーきはくさるまえにたべてしまいます。",
    keyVocab: [
      v("腐ります", "くさります", "basi/membusuk"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya sudah memfotokopi semua dokumen ini.",
    answer: "この書類は全部コピーしてしまいました。",
    kana: "このしょるいはぜんぶこぴーしてしまいました。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("全部", "ぜんぶ", "semua"),
      v("コピー", "コピー", "memfotokopi"),
    ],
  },
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya sudah menulis semua kartu tahun baru.",
    answer: "年賀状を全部書いてしまいました。",
    kana: "ねんがじょうをぜんぶかいてしまいました。",
    keyVocab: [
      v("年賀状", "ねんがじょう", "kartu tahun baru"),
      v("書きます", "かきます", "menulis"),
    ],
  },
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya akan membereskan kamar sebelum tamu datang.",
    answer: "お客さんが来る前に部屋を片づけてしまいます。",
    kana: "おきゃくさんがくるまえにへやをかたづけてしまいます。",
    keyVocab: [
      v("お客さん", "おきゃくさん", "tamu"),
      v("片づけます", "かたづけます", "membereskan"),
    ],
  },
  {
    patternKey: "te-shimaimasu",
    prompt: "Saya sudah mengganti lampu kamar.",
    answer: "部屋の電球を取り替えてしまいました。",
    kana: "へやのでんきゅうをとりかえてしまいました。",
    keyVocab: [
      v("電球", "でんきゅう", "bola lampu"),
      v("取り替えます", "とりかえます", "mengganti"),
    ],
  },

  // Pola 3 — Vて しまいました (penyesalan).
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya tidak sengaja merusak jam tangan kakak perempuan.",
    answer: "姉の時計を壊してしまいました。",
    kana: "あねのとけいをこわしてしまいました。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("時計", "とけい", "jam tangan"),
      v("壊します", "こわします", "merusak"),
    ],
  },
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya lupa membawa kartu identitas.",
    answer: "身分証を持ってくるのを忘れてしまいました。",
    kana: "みぶんしょうをもってくるのをわすれてしまいました。",
    keyVocab: [
      v("身分証", "みぶんしょう", "kartu identitas"),
      v("忘れます", "わすれます", "lupa"),
    ],
  },
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya tidak sengaja menumpahkan air ke buku catatan.",
    answer: "ノートに水をこぼしてしまいました。",
    kana: "のーとにみずをこぼしてしまいました。",
    keyVocab: [
      v("水", "みず", "air"),
      v("こぼします", "こぼします", "menumpahkan"),
    ],
  },
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya salah mengirim pesan ke orang lain.",
    answer: "間違えて違う人にメッセージを送ってしまいました。",
    kana: "まちがえてちがうひとにめっせーじをおくってしまいました。",
    keyVocab: [
      v("間違えて", "まちがえて", "salah/keliru"),
      v("違う", "ちがう", "berbeda/lain"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya salah mengingat waktu janji.",
    answer: "待ち合わせの時間を間違えてしまいました。",
    kana: "まちあわせのじかんをまちがえてしまいました。",
    keyVocab: [
      v("待ち合わせ", "まちあわせ", "janji bertemu"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "te-shimaimashita",
    prompt: "Saya tidak sengaja mematahkan pensil pinjaman teman.",
    answer: "友達に借りた鉛筆を折ってしまいました。",
    kana: "ともだちにかりたえんぴつをおってしまいました。",
    keyVocab: [
      v("借ります", "かります", "meminjam"),
      v("鉛筆", "えんぴつ", "pensil"),
      v("折ります", "おります", "mematahkan"),
    ],
  },

  // Pola 4 — Transitif dan intransitif.
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Anak itu mengotori dinding dengan tangan.",
    answer: "子どもが手で壁を汚しました。",
    kana: "こどもがてでかべをよごしました。",
    keyVocab: [
      v("手", "て", "tangan"),
      v("壁", "かべ", "dinding"),
      v("汚します", "よごします", "mengotori"),
    ],
  },
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Adik laki-laki memecahkan piring.",
    answer: "弟がお皿を割りました。",
    kana: "おとうとがおさらをわりました。",
    keyVocab: [
      v("お皿", "おさら", "piring"),
      v("割ります", "わります", "memecahkan"),
    ],
  },
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Karena angin, daun-daun berjatuhan.",
    answer: "風で木の葉が落ちました。",
    kana: "かぜでこのはがおちました。",
    keyVocab: [
      v("風", "かぜ", "angin"),
      v("木の葉", "このは", "daun pohon"),
      v("落ちます", "おちます", "jatuh"),
    ],
  },
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Seseorang mematikan lampu lorong.",
    answer: "誰かが廊下の電気を消しました。",
    kana: "だれかがろうかのでんきをけしました。",
    keyVocab: [
      v("誰か", "だれか", "seseorang"),
      v("廊下", "ろうか", "lorong/koridor"),
      v("消します", "けします", "mematikan"),
    ],
  },
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Karena angin kencang, pohon di depan jatuh.",
    answer: "強い風で前の木が倒れました。",
    kana: "つよいかぜでまえのきがたおれました。",
    keyVocab: [
      v("倒れます", "たおれます", "jatuh/roboh"),
      v("木", "き", "pohon"),
    ],
  },
  {
    patternKey: "tadoushi-jidoushi",
    prompt: "Ibu menyalakan lampu dapur.",
    answer: "母が台所の電気をつけました。",
    kana: "ははがだいどころのでんきをつけました。",
    keyVocab: [
      v("台所", "だいどころ", "dapur"),
      v("つけます", "つけます", "menyalakan"),
    ],
  },
];

export { questions };