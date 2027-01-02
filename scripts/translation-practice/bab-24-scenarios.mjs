// Skenario latihan terjemahan bab 24 (memberi dan menerima bantuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 24,
  level: "N5",
  title: "Memberi dan Menerima Bantuan",
  patterns: [
    { key: "kuremasu", label: "N を くれます", grammarIndex: 0 },
    { key: "te-moraimasu", label: "Vて もらいます", grammarIndex: 1 },
    { key: "te-kuremasu", label: "Vて くれます", grammarIndex: 2 },
    { key: "te-agemasu", label: "Vて あげます", grammarIndex: 3 },
    { key: "te-itadakimasu", label: "Vて いただきます／くださいます", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — N を くれます.
  {
    patternKey: "kuremasu",
    prompt: "Kakek memberi saya uang saku.",
    answer: "祖父は私にお小遣いをくれました。",
    kana: "そふはわたしにおこづかいをくれました。",
    keyVocab: [
      v("祖父", "そふ", "kakek"),
      v("私", "わたし", "saya"),
      v("お小遣い", "おこづかい", "uang saku"),
    ],
  },
  {
    patternKey: "kuremasu",
    prompt: "Bibi memberi adik perempuan saya boneka.",
    answer: "叔母は妹に人形をくれました。",
    kana: "おばはいもうとににんぎょうをくれました。",
    keyVocab: [
      v("叔母", "おば", "bibi"),
      v("妹", "いもうと", "adik perempuan"),
      v("人形", "にんぎょう", "boneka"),
    ],
  },
  {
    patternKey: "kuremasu",
    prompt: "Teman sekelas memberi saya novel.",
    answer: "クラスメイトが私に小説をくれました。",
    kana: "くらすめいとがわたしにしょうせつをくれました。",
    keyVocab: [
      v("クラスメイト", "クラスメイト", "teman sekelas"),
      v("小説", "しょうせつ", "novel"),
    ],
  },
  {
    patternKey: "kuremasu",
    prompt: "Paman akan memberi kami tiket pertandingan.",
    answer: "叔父は私たちに試合のチケットをくれます。",
    kana: "おじはわたしたちにしあいのちけっとをくれます。",
    keyVocab: [
      v("叔父", "おじ", "paman"),
      v("試合", "しあい", "pertandingan"),
      v("チケット", "チケット", "tiket"),
    ],
  },
  {
    patternKey: "kuremasu",
    prompt: "Nenek memberi saya syal.",
    answer: "祖母は私にマフラーをくれました。",
    kana: "そぼはわたしにまふらーをくれました。",
    keyVocab: [
      v("祖母", "そぼ", "nenek"),
      v("マフラー", "マフラー", "syal"),
    ],
  },
  {
    patternKey: "kuremasu",
    prompt: "Teman kantor memberi saya tiket bioskop.",
    answer: "会社の友達が私に映画の券をくれました。",
    kana: "かいしゃのともだちがわたしにえいがのけんをくれました。",
    keyVocab: [
      v("会社", "かいしゃ", "kantor"),
      v("友達", "ともだち", "teman"),
      v("映画", "えいが", "film"),
      v("券", "けん", "tiket/kupon"),
    ],
  },

  // Pola 1 — Vて もらいます.
  {
    patternKey: "te-moraimasu",
    prompt: "Saya dibantu teman mengerjakan PR matematika.",
    answer: "私は友達に数学の宿題を手伝ってもらいました。",
    kana: "わたしはともだちにすうがくのしゅくだいをてつだってもらいました。",
    keyVocab: [
      v("数学", "すうがく", "matematika"),
      v("宿題", "しゅくだい", "PR"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "te-moraimasu",
    prompt: "Saya minta kakak perempuan membelikan obat.",
    answer: "私は姉に薬を買ってもらいました。",
    kana: "わたしはあねにくすりをかってもらいました。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("薬", "くすり", "obat"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "te-moraimasu",
    prompt: "Saya minta teman memesan tiket pesawat.",
    answer: "私は友達に飛行機のチケットを予約してもらいました。",
    kana: "わたしはともだちにひこうきのちけっとをよやくしてもらいました。",
    keyVocab: [
      v("飛行機", "ひこうき", "pesawat terbang"),
      v("チケット", "チケット", "tiket"),
      v("予約", "よやく", "reservasi/pemesanan"),
    ],
  },
  {
    patternKey: "te-moraimasu",
    prompt: "Saya dibantu tetangga memindahkan barang.",
    answer: "私は隣の人に荷物を運んでもらいました。",
    kana: "わたしはとなりのひとににもつをはこんでもらいました。",
    keyVocab: [
      v("隣", "となり", "sebelah/tetangga"),
      v("荷物", "にもつ", "barang"),
      v("運びます", "はこびます", "memindahkan/mengangkut"),
    ],
  },
  {
    patternKey: "te-moraimasu",
    prompt: "Saya dibantu adik laki-laki merapikan kamar.",
    answer: "私は弟に部屋を片づけてもらいました。",
    kana: "わたしはおとうとにへやをかたづけてもらいました。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("部屋", "へや", "kamar"),
      v("片づけます", "かたづけます", "merapikan"),
    ],
  },
  {
    patternKey: "te-moraimasu",
    prompt: "Saya minta senior memeriksa laporan saya.",
    answer: "私は先輩にレポートを確認してもらいました。",
    kana: "わたしはせんぱいにれぽーとをかくにんしてもらいました。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("レポート", "レポート", "laporan"),
      v("確認", "かくにん", "pemeriksaan/konfirmasi"),
    ],
  },

  // Pola 2 — Vて くれます.
  {
    patternKey: "te-kuremasu",
    prompt: "Adik perempuan membelikan saya minuman.",
    answer: "妹が私に飲み物を買ってくれました。",
    kana: "いもうとがわたしにのみものをかってくれました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("飲み物", "のみもの", "minuman"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "te-kuremasu",
    prompt: "Ibu merajutkan saya sweter.",
    answer: "母がセーターを編んでくれました。",
    kana: "ははがせーたーをあんでくれました。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("セーター", "セーター", "sweter"),
      v("編みます", "あみます", "merajut"),
    ],
  },
  {
    patternKey: "te-kuremasu",
    prompt: "Guru membetulkan kesalahan saya.",
    answer: "先生が私の間違いを直してくれました。",
    kana: "せんせいがわたしのまちがいをなおしてくれました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("間違い", "まちがい", "kesalahan"),
      v("直します", "なおします", "membetulkan"),
    ],
  },
  {
    patternKey: "te-kuremasu",
    prompt: "Teman sekelas meminjamkan saya catatan.",
    answer: "クラスメイトが私にノートを貸してくれました。",
    kana: "くらすめいとがわたしにのーとをかしてくれました。",
    keyVocab: [
      v("クラスメイト", "クラスメイト", "teman sekelas"),
      v("ノート", "ノート", "catatan/buku tulis"),
      v("貸します", "かします", "meminjamkan"),
    ],
  },
  {
    patternKey: "te-kuremasu",
    prompt: "Tetangga menggantikan bola lampu kami.",
    answer: "隣の人が電球を替えてくれました。",
    kana: "となりのひとがでんきゅうをかえてくれました。",
    keyVocab: [
      v("隣", "となり", "tetangga/sebelah"),
      v("電球", "でんきゅう", "bola lampu"),
      v("替えます", "かえます", "mengganti"),
    ],
  },
  {
    patternKey: "te-kuremasu",
    prompt: "Kakak laki-laki mengajari saya cara berenang.",
    answer: "兄が私に泳ぎ方を教えてくれました。",
    kana: "あにがわたしにおよぎかたをおしえてくれました。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("泳ぎ方", "およぎかた", "cara berenang"),
      v("教えます", "おしえます", "mengajari"),
    ],
  },

  // Pola 3 — Vて あげます.
  {
    patternKey: "te-agemasu",
    prompt: "Saya membantu adik perempuan berlatih piano.",
    answer: "私は妹のピアノの練習を手伝ってあげました。",
    kana: "わたしはいもうとのぴあののれんしゅうをてつだってあげました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("ピアノ", "ピアノ", "piano"),
      v("練習", "れんしゅう", "latihan"),
      v("手伝います", "てつだいます", "membantu"),
    ],
  },
  {
    patternKey: "te-agemasu",
    prompt: "Saya membawakan minuman untuk ibu.",
    answer: "私は母に飲み物を持ってあげました。",
    kana: "わたしはははにのみものをもってあげました。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("飲み物", "のみもの", "minuman"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "te-agemasu",
    prompt: "Saya memijatkan bahu ayah.",
    answer: "私は父の肩を揉んであげました。",
    kana: "わたしはちちのかたをもんであげました。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("肩", "かた", "bahu"),
      v("揉みます", "もみます", "memijat"),
    ],
  },
  {
    patternKey: "te-agemasu",
    prompt: "Saya membacakan buku cerita untuk adik perempuan.",
    answer: "私は妹に絵本を読んであげました。",
    kana: "わたしはいもうとにえほんをよんであげました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("絵本", "えほん", "buku cerita bergambar"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "te-agemasu",
    prompt: "Saya mengantar teman yang sakit pulang ke rumahnya.",
    answer: "私は病気の友達を家まで送ってあげました。",
    kana: "わたしはびょうきのともだちをいえまでおくってあげました。",
    keyVocab: [
      v("病気", "びょうき", "sakit"),
      v("友達", "ともだち", "teman"),
      v("家", "いえ", "rumah"),
      v("送ります", "おくります", "mengantar"),
    ],
  },
  {
    patternKey: "te-agemasu",
    prompt: "Saya membuatkan kopi untuk tamu.",
    answer: "私はお客さんにコーヒーを入れてあげました。",
    kana: "わたしはおきゃくさんにこーひーをいれてあげました。",
    keyVocab: [
      v("お客さん", "おきゃくさん", "tamu"),
      v("コーヒー", "コーヒー", "kopi"),
      v("いれます", "いれます", "membuat (kopi)"),
    ],
  },

  // Pola 4 — Vて いただきます／くださいます.
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya mendapat bantuan profesor menerjemahkan surat ini.",
    answer: "教授にこの手紙を訳していただきました。",
    kana: "きょうじゅにこのてがみをやくしていただきました。",
    keyVocab: [
      v("教授", "きょうじゅ", "profesor"),
      v("手紙", "てがみ", "surat"),
      v("訳します", "やくします", "menerjemahkan"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya dibantu manajer memeriksa anggaran.",
    answer: "課長に予算書をチェックしていただきました。",
    kana: "かちょうによさんしょをちぇっくしていただきました。",
    keyVocab: [
      v("課長", "かちょう", "kepala seksi/manajer"),
      v("予算書", "よさんしょ", "anggaran"),
      v("チェック", "チェック", "pemeriksaan/cek"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Saya mendapat bantuan pelanggan mengisi kuesioner.",
    answer: "お客様にアンケートに答えていただきました。",
    kana: "おきゃくさまにアンケートにおこたえていただきました。",
    keyVocab: [
      v("お客様", "おきゃくさま", "pelanggan"),
      v("アンケート", "アンケート", "kuesioner"),
      v("答えます", "こたえます", "menjawab"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Direktur berkenan menandatangani dokumen ini.",
    answer: "社長がこの書類にサインしてくださいました。",
    kana: "しゃちょうがこのしょるいにさいんしてくださいました。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("書類", "しょるい", "dokumen"),
      v("サイン", "サイン", "tanda tangan"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Guru berkenan meminjamkan kamus kepada saya.",
    answer: "先生が私に辞書を貸してくださいました。",
    kana: "せんせいがわたしにじしょをかしてくださいました。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("辞書", "じしょ", "kamus"),
      v("貸します", "かします", "meminjamkan"),
    ],
  },
  {
    patternKey: "te-itadakimasu",
    prompt: "Kepala desa berkenan menunjukkan jalan kepada kami.",
    answer: "村長さんが私たちに道を案内してくださいました。",
    kana: "そんちょうさんがわたしたちにみちをあんないしてくださいました。",
    keyVocab: [
      v("村長", "そんちょう", "kepala desa"),
      v("道", "みち", "jalan"),
      v("案内", "あんない", "memandu/menunjukkan jalan"),
    ],
  },
];

export { questions };