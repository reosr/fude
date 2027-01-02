// Skenario latihan terjemahan bab 34 (cara, urutan, kondisi tanpa melakukan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 34,
  level: "N4",
  title: "Cara, Urutan, dan Kondisi Tanpa Melakukan",
  patterns: [
    { key: "toori-ni", label: "Vた形／Nの + とおりに", grammarIndex: 0 },
    { key: "ato-de", label: "Vた形／Nの + あとで", grammarIndex: 1 },
    { key: "te-houhou", label: "Vて + V2（cara／keadaan）", grammarIndex: 2 },
    { key: "naide", label: "Vないで + V2", grammarIndex: 3 },
    { key: "toori-ni-ruikei", label: "V辞書形／Vてある + とおりに", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Vた形／Nの + とおりに.
  {
    patternKey: "toori-ni",
    prompt: "Tolong isi formulir sesuai penjelasan petugas.",
    answer: "係の人の説明のとおりに、用紙に記入してください。",
    kana: "かかりのひとのせつめいのとおりに、ようしにきにゅうしてください。",
    keyVocab: [
      v("係", "かかり", "petugas"),
      v("説明", "せつめい", "penjelasan"),
      v("用紙", "ようし", "formulir"),
      v("記入", "きにゅう", "mengisi"),
    ],
  },
  {
    patternKey: "toori-ni",
    prompt: "Saya membuat kue sesuai resep nenek.",
    answer: "祖母のレシピのとおりに、ケーキを作りました。",
    kana: "そぼのれしぴのとおりに、けーきをつくりました。",
    keyVocab: [
      v("祖母", "そぼ", "nenek"),
      v("作ります", "つくります", "membuat"),
    ],
  },
  {
    patternKey: "toori-ni",
    prompt: "Sesuai jadwal, bus tiba jam enam.",
    answer: "時刻表のとおりに、バスは六時に来ました。",
    kana: "じこくひょうのとおりに、ばすはろくじにきました。",
    keyVocab: [
      v("時刻表", "じこくひょう", "jadwal keberangkatan"),
      v("六時", "ろくじ", "jam enam"),
    ],
  },
  {
    patternKey: "toori-ni",
    prompt: "Tolong lipat baju sesuai yang diajarkan ibu.",
    answer: "母が教えたとおりに、服を折ってください。",
    kana: "ははがおしえたとおりに、ふくをおってください。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("服", "ふく", "baju"),
      v("折ります", "おります", "melipat"),
    ],
  },
  {
    patternKey: "toori-ni",
    prompt: "Tolong susun kursi sesuai gambar yang saya tunjukkan.",
    answer: "私が見せた図のとおりに、椅子を並べてください。",
    kana: "わたしがみせたずのとおりに、いすをならべてください。",
    keyVocab: [
      v("図", "ず", "gambar"),
      v("椅子", "いす", "kursi"),
      v("並べます", "ならべます", "menyusun"),
    ],
  },
  {
    patternKey: "toori-ni",
    prompt: "Saya meminum obat ini sesuai yang tertulis di kotak.",
    answer: "箱に書かれたとおりに、この薬を飲みました。",
    kana: "はこにかかれたとおりに、このくすりをのみました。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("薬", "くすり", "obat"),
    ],
  },

  // Pola 1 — Vた形／Nの + あとで.
  {
    patternKey: "ato-de",
    prompt: "Setelah makan siang, kami berdiskusi tentang proyek.",
    answer: "昼ご飯を食べたあとで、プロジェクトについて話し合いました。",
    kana: "ひるごはんをたべたあとで、ぷろじぇくとについてはなしあいました。",
    keyVocab: [
      v("昼ご飯", "ひるごはん", "makan siang"),
      v("話し合います", "はなしあいます", "berdiskusi"),
    ],
  },
  {
    patternKey: "ato-de",
    prompt: "Setelah pulang sekolah, saya berlatih piano.",
    answer: "学校から帰ったあとで、ピアノを練習しました。",
    kana: "がっこうからかえったあとで、ぴあのをれんしゅうしました。",
    keyVocab: [
      v("帰ります", "かえります", "pulang"),
      v("ピアノ", "ピアノ", "piano"),
    ],
  },
  {
    patternKey: "ato-de",
    prompt: "Setelah film berakhir, kami pergi makan malam.",
    answer: "映画が終わったあとで、晩ご飯を食べに行きました。",
    kana: "えいががおわったあとで、ばんごはんをたべにいきました。",
    keyVocab: [
      v("映画", "えいが", "film"),
      v("終わります", "おわります", "berakhir"),
      v("晩ご飯", "ばんごはん", "makan malam"),
    ],
  },
  {
    patternKey: "ato-de",
    prompt: "Setelah pekerjaan selesai, saya berencana berenang.",
    answer: "仕事のあとで、プールへ泳ぎに行くつもりです。",
    kana: "しごとのあとで、ぷーるへおよぎにいくつもりです。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("泳ぎます", "およぎます", "berenang"),
      v("つもり", "つもり", "berencana"),
    ],
  },
  {
    patternKey: "ato-de",
    prompt: "Setelah meminum obat, saya langsung tidur.",
    answer: "薬を飲んだあとで、すぐ寝ました。",
    kana: "くすりをのんだあとで、すぐねました。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("すぐ", "すぐ", "langsung/segera"),
    ],
  },
  {
    patternKey: "ato-de",
    prompt: "Setelah rapat pagi, direktur mengunjungi pabrik.",
    answer: "朝の会議のあとで、社長は工場を訪ねました。",
    kana: "あさのかいぎのあとで、しゃちょうはこうじょうをおとずねました。",
    keyVocab: [
      v("会議", "かいぎ", "rapat"),
      v("社長", "しゃちょう", "direktur"),
      v("工場", "こうじょう", "pabrik"),
      v("訪ねます", "おとずねます", "mengunjungi"),
    ],
  },

  // Pola 2 — Vて + V2 (cara/keadaan).
  {
    patternKey: "te-houhou",
    prompt: "Tolong buka kaleng ini dengan memakai gunting.",
    answer: "はさみを使って、この缶を開けてください。",
    kana: "はさみをつかって、このかんをあけてください。",
    keyVocab: [
      v("はさみ", "はさみ", "gunting"),
      v("缶", "かん", "kaleng"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "te-houhou",
    prompt: "Ibu memasak sambil mendengarkan radio.",
    answer: "母はラジオを聞いて、料理を作っています。",
    kana: "はははらじおをきいて、りょうりをつくっています。",
    keyVocab: [
      v("ラジオ", "ラジオ", "radio"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "te-houhou",
    prompt: "Saya pergi ke sekolah dengan naik bus.",
    answer: "バスに乗って、学校へ行きます。",
    kana: "ばすにのって、がっこうへいきます。",
    keyVocab: [
      v("乗ります", "のります", "naik"),
      v("学校", "がっこう", "sekolah"),
    ],
  },
  {
    patternKey: "te-houhou",
    prompt: "Ibu menggendong bayi sambil bernyanyi.",
    answer: "赤ちゃんを抱いて、歌を歌っていました。",
    kana: "あかちゃんをだいて、うたをうたっていました。",
    keyVocab: [
      v("赤ちゃん", "あかちゃん", "bayi"),
      v("抱きます", "だきます", "menggendong"),
      v("歌います", "うたいます", "bernyanyi"),
    ],
  },
  {
    patternKey: "te-houhou",
    prompt: "Saya mencari alamat dengan membuka peta di ponsel.",
    answer: "携帯で地図を開いて、住所を探しました。",
    kana: "けいたいでちずをひらいて、じゅうしょをさがしました。",
    keyVocab: [
      v("携帯", "けいたい", "ponsel"),
      v("地図", "ちず", "peta"),
      v("住所", "じゅうしょ", "alamat"),
      v("探します", "さがします", "mencari"),
    ],
  },
  {
    patternKey: "te-houhou",
    prompt: "Saya memakai mantel lalu keluar rumah.",
    answer: "コートを着て、外へ出ました。",
    kana: "こーとをきて、そとへでました。",
    keyVocab: [
      v("コート", "コート", "mantel"),
      v("着ます", "きます", "memakai"),
      v("外", "そと", "luar"),
    ],
  },

  // Pola 3 — Vないで + V2.
  {
    patternKey: "naide",
    prompt: "Dia meninggalkan rumah tanpa mengunci pintu.",
    answer: "彼は鍵をかけないで、家を出ました。",
    kana: "かれはかぎをかけないで、いえをでました。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("かけます", "かけます", "mengunci"),
      v("家", "いえ", "rumah"),
    ],
  },
  {
    patternKey: "naide",
    prompt: "Saya menyelesaikan soal tanpa melihat buku.",
    answer: "本を見ないで、問題を解きました。",
    kana: "ほんをみないで、もんだいをときました。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("問題", "もんだい", "soal"),
      v("解きます", "ときます", "menyelesaikan"),
    ],
  },
  {
    patternKey: "naide",
    prompt: "Anak itu tidur tanpa menggosok gigi.",
    answer: "あの子は歯を磨かないで、寝てしまいました。",
    kana: "あのこははをみがかないで、ねてしまいました。",
    keyVocab: [
      v("歯", "は", "gigi"),
      v("磨きます", "みがきます", "menggosok"),
    ],
  },
  {
    patternKey: "naide",
    prompt: "Saya makan siang tanpa mencuci tangan.",
    answer: "手を洗わないで、昼ご飯を食べました。",
    kana: "てをあらわないで、ひるごはんをたべました。",
    keyVocab: [
      v("手", "て", "tangan"),
      v("洗います", "あらいます", "mencuci"),
    ],
  },
  {
    patternKey: "naide",
    prompt: "Dia keluar ruangan tanpa mematikan AC.",
    answer: "彼はエアコンを消さないで、部屋を出ました。",
    kana: "かれはえあこんをけさないで、へやをでました。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("消します", "けします", "mematikan"),
      v("部屋", "へや", "ruangan"),
    ],
  },
  {
    patternKey: "naide",
    prompt: "Dia menjawab tanpa berpikir lama.",
    answer: "彼は長く考えないで、答えました。",
    kana: "かれはながくかんがえないで、こたえました。",
    keyVocab: [
      v("長く", "ながく", "lama"),
      v("考えます", "かんがえます", "berpikir"),
      v("答えます", "こたえます", "menjawab"),
    ],
  },

  // Pola 4 — V辞書形／Vてある + とおりに.
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Saya menggunakan komputer sesuai yang diajarkan senior.",
    answer: "先輩が教えるとおりに、パソコンを使っています。",
    kana: "せんぱいがおしえるとおりに、ぱそこんをつかっています。",
    keyVocab: [
      v("先輩", "せんぱい", "senior"),
      v("教えます", "おしえます", "mengajarkan"),
      v("パソコン", "パソコン", "komputer"),
    ],
  },
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Saya berolahraga setiap pagi sesuai yang dikatakan dokter.",
    answer: "医者が言うとおりに、毎朝運動しています。",
    kana: "いしゃがいうとおりに、まいあさうんどうしています。",
    keyVocab: [
      v("医者", "いしゃ", "dokter"),
      v("毎朝", "まいあさ", "setiap pagi"),
      v("運動", "うんどう", "olahraga"),
    ],
  },
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Tolong nyanyikan lagu ini sesuai yang tertulis di lirik.",
    answer: "歌詞に書いてあるとおりに、この歌を歌ってください。",
    kana: "かしにかいてあるとおりに、このうたをうたってください。",
    keyVocab: [
      v("歌詞", "かし", "lirik"),
      v("歌", "うた", "lagu"),
      v("歌います", "うたいます", "menyanyikan"),
    ],
  },
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Tolong ikuti urutan sesuai yang tertulis di papan pengumuman.",
    answer: "掲示板に書いてあるとおりに、順番を守ってください。",
    kana: "けいじばんにかいてあるとおりに、じゅんばんをまもってください。",
    keyVocab: [
      v("掲示板", "けいじばん", "papan pengumuman"),
      v("順番", "じゅんばん", "urutan"),
      v("守ります", "まもります", "menaati/menjaga"),
    ],
  },
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Tolong masukkan angka sesuai yang tertulis di layar.",
    answer: "画面に書いてあるとおりに、数字を入れてください。",
    kana: "がめんにかいてあるとおりに、すうじをいれてください。",
    keyVocab: [
      v("画面", "がめん", "layar"),
      v("数字", "すうじ", "angka"),
      v("入れます", "いれます", "memasukkan"),
    ],
  },
  {
    patternKey: "toori-ni-ruikei",
    prompt: "Saya bermain gitar sesuai yang diajarkan kakak perempuan.",
    answer: "姉が教えるとおりに、ギターを弾いています。",
    kana: "あねがおしえるとおりに、ぎたーをひいています。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("ギター", "ギター", "gitar"),
      v("弾きます", "ひきます", "memainkan"),
    ],
  },
];

export { questions };