// Skenario latihan terjemahan bab 36 (tujuan dan perubahan kebiasaan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 36,
  level: "N4",
  title: "Tujuan dan Perubahan Kebiasaan",
  patterns: [
    { key: "you-ni-mokuteki", label: "V辞書形／Vない + ように", grammarIndex: 0 },
    { key: "you-ni-narimashita", label: "V可能形／V辞書形 + ようになりました", grammarIndex: 1 },
    { key: "you-ni-shiteimasu", label: "V辞書形／Vない + ようにしています", grammarIndex: 2 },
    { key: "you-ni-shitekudasai", label: "V辞書形／Vない + ようにしてください", grammarIndex: 3 },
  ],
};

const questions = [
  // Pola 0 — ように (tujuan).
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar bisa berenang lebih jauh, saya berlatih di kolam setiap minggu.",
    answer: "もっと長く泳げるように、毎週プールで練習しています。",
    kana: "もっとながくおよげるように、まいしゅうぷーるでれんしゅうしています。",
    keyVocab: [
      v("長い", "ながい", "jauh/panjang"),
      v("泳げます", "およげます", "bisa berenang"),
      v("毎週", "まいしゅう", "setiap minggu"),
      v("プール", "プール", "kolam renang"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar tidak salah alamat, saya mengecek peta di ponsel.",
    answer: "住所を間違えないように、携帯で地図を確認しました。",
    kana: "じゅうしょをまちがえないように、けいたいでちずをかくにんしました。",
    keyVocab: [
      v("住所", "じゅうしょ", "alamat"),
      v("間違えます", "まちがえます", "salah"),
      v("携帯", "けいたい", "ponsel"),
      v("地図", "ちず", "peta"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Tolong berbicara pelan agar anak-anak bisa tidur.",
    answer: "子どもが眠れるように、小さな声で話してください。",
    kana: "こどもがねむれるように、ちいさなこえではなしてください。",
    keyVocab: [
      v("子ども", "こども", "anak-anak"),
      v("眠れます", "ねむれます", "bisa tidur"),
      v("声", "こえ", "suara"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar semua orang bisa ikut, rapat dimulai malam hari.",
    answer: "みんなが参加できるように、会議は夜に始めます。",
    kana: "みんながさんかできるように、かいぎはよるにはじめます。",
    keyVocab: [
      v("参加", "さんか", "ikut serta"),
      v("会議", "かいぎ", "rapat"),
      v("夜", "よる", "malam"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar tidak lupa kata-kata baru, saya membuat kartu kosakata.",
    answer: "新しい言葉を忘れないように、単語カードを作っています。",
    kana: "あたらしいことばをわすれないように、たんごかーどをつくっています。",
    keyVocab: [
      v("言葉", "ことば", "kata"),
      v("単語", "たんご", "kosakata"),
      v("カード", "カード", "kartu"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar bisa mengemudikan mobil, dia kursus setiap Minggu.",
    answer: "車を運転できるように、彼は日曜ごとに教習所へ通っています。",
    kana: "くるまをうんてんできるように、かれはにちようごとにきょうしゅうじょにかよっています。",
    keyVocab: [
      v("車", "くるま", "mobil"),
      v("運転", "うんてん", "mengemudikan"),
      v("日曜", "にちよう", "hari Minggu"),
      v("教習所", "きょうしゅうじょ", "tempat kursus"),
    ],
  },

  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar semua siswa bisa mendengar, guru memakai mikrofon.",
    answer: "学生全員に聞こえるように、先生はマイクを使っています。",
    kana: "がくせいぜんいんにきこえるように、せんせいはまいくをつかっています。",
    keyVocab: [
      v("学生", "がくせい", "siswa"),
      v("全員", "ぜんいん", "semua"),
      v("聞こえます", "きこえます", "terdengar"),
      v("マイク", "マイク", "mikrofon"),
    ],
  },
  {
    patternKey: "you-ni-mokuteki",
    prompt: "Agar tidak lupa mengunci pintu, saya memasang catatan di pintu.",
    answer: "ドアの鍵を忘れないように、玄関にメモを貼っています。",
    kana: "どあのかぎをわすれないように、げんかんにめもをはっています。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("玄関", "げんかん", "pintu masuk"),
      v("メモ", "メモ", "catatan"),
      v("貼ります", "はります", "menempel"),
    ],
  },

  // Pola 1 — ようになりました.
  {
    patternKey: "you-ni-narimashita",
    prompt: "Sekarang adik saya sudah bisa menulis kanji sederhana.",
    answer: "妹は簡単な漢字が書けるようになりました。",
    kana: "いもうとはかんたんなかんじがかけるようになりました。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("簡単", "かんたん", "sederhana"),
      v("漢字", "かんじ", "kanji"),
      v("書けます", "かけます", "bisa menulis"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Akhir-akhir ini ayah berhenti merokok.",
    answer: "父はこの頃、たばこを吸わないようになりました。",
    kana: "ちちはこのごろ、たばこをすわないようになりました。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("この頃", "このごろ", "akhir-akhir ini"),
      v("吸います", "すいます", "menghisap/merokok"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Setelah pindah ke Jepang, dia menjadi bisa makan natto.",
    answer: "日本へ引っ越してから、納豆が食べられるようになりました。",
    kana: "にほんへひっこしてから、なっとうがたべられるようになりました。",
    keyVocab: [
      v("引っ越します", "ひっこします", "pindah"),
      v("納豆", "なっとう", "natto"),
      v("食べられます", "たべられます", "bisa makan"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Sekarang saya bisa bangun sendiri jam enam pagi.",
    answer: "今は一人で朝六時に起きられるようになりました。",
    kana: "いまはひとりであさろくじにおきられるようになりました。",
    keyVocab: [
      v("一人", "ひとり", "sendiri"),
      v("朝", "あさ", "pagi"),
      v("六時", "ろくじ", "jam enam"),
      v("起きられます", "おきられます", "bisa bangun"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Karena sering berlatih, dia menjadi pandai bermain gitar.",
    answer: "よく練習したので、ギターが上手に弾けるようになりました。",
    kana: "よくれんしゅうしたので、ぎたーがじょうずにひけるようになりました。",
    keyVocab: [
      v("練習", "れんしゅう", "latihan"),
      v("ギター", "ギター", "gitar"),
      v("上手", "じょうず", "pandai"),
      v("弾けます", "ひけます", "bisa memainkan"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Akhir-akhir ini saya menjadi jarang minum kopi.",
    answer: "最近、コーヒーをあまり飲まないようになりました。",
    kana: "さいきん、こーひーをあまりのまないようになりました。",
    keyVocab: [
      v("最近", "さいきん", "akhir-akhir ini"),
      v("コーヒー", "コーヒー", "kopi"),
      v("あまり", "あまり", "jarang/tidak terlalu"),
    ],
  },

  {
    patternKey: "you-ni-narimashita",
    prompt: "Sekarang saya sudah bisa membuat masakan Jepang sendiri.",
    answer: "今は自分で日本料理を作れるようになりました。",
    kana: "いまはじぶんにほんりょうりをつくれるようになりました。",
    keyVocab: [
      v("自分", "じぶん", "sendiri"),
      v("日本料理", "にほんりょうり", "masakan Jepang"),
      v("作れます", "つくれます", "bisa membuat"),
    ],
  },
  {
    patternKey: "you-ni-narimashita",
    prompt: "Karena sering mendengar bahasa Jepang, saya menjadi paham sedikit-sedikit.",
    answer: "日本語をよく聞くので、少しずつ分かるようになりました。",
    kana: "にほんごをよくきくので、すこしずつわかるようになりました。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("聞きます", "ききます", "mendengar"),
      v("少しずつ", "すこしずつ", "sedikit-sedikit"),
      v("分かります", "わかります", "memahami"),
    ],
  },

  // Pola 2 — ようにしています.
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha tidur sebelum jam sebelas malam.",
    answer: "夜十一時前に寝るようにしています。",
    kana: "よるじゅういちじまえにねるようにしています。",
    keyVocab: [
      v("夜", "よる", "malam"),
      v("十一時", "じゅういちじ", "jam sebelas"),
      v("前", "まえ", "sebelum"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha menggunakan tangga sebisa mungkin.",
    answer: "できるだけ階段を使うようにしています。",
    kana: "できるだけかいだんをつかうようにしています。",
    keyVocab: [
      v("できるだけ", "できるだけ", "sebisa mungkin"),
      v("階段", "かいだん", "tangga"),
      v("使います", "つかいます", "menggunakan"),
    ],
  },
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha menyiapkan baju besok sejak malam.",
    answer: "翌日の服は前の晩に用意するようにしています。",
    kana: "よくじつのふくはまえのばんによういするようにしています。",
    keyVocab: [
      v("翌日", "よくじつ", "hari berikutnya"),
      v("服", "ふく", "baju"),
      v("晩", "ばん", "malam"),
      v("用意", "ようい", "menyiapkan"),
    ],
  },
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha mematikan AC sebelum keluar rumah.",
    answer: "出かける前にエアコンを消すようにしています。",
    kana: "でかけるまえにえあこんをけすようにしています。",
    keyVocab: [
      v("出かけます", "でかけます", "keluar/berangkat"),
      v("エアコン", "エアコン", "AC"),
      v("消します", "けします", "mematikan"),
    ],
  },
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha membaca berita bahasa Jepang setiap pagi.",
    answer: "毎朝日本語のニュースを読むようにしています。",
    kana: "まいあさにほんごのにゅーすをよむようにしています。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("ニュース", "ニュース", "berita"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha tidak minum minuman manis setelah makan malam.",
    answer: "夜ご飯の後は甘い飲み物を飲まないようにしています。",
    kana: "よるごはんのあとはあまいのみものをのまないようにしています。",
    keyVocab: [
      v("夜ご飯", "よるごはん", "makan malam"),
      v("後", "あと", "setelah"),
      v("甘い", "あまい", "manis"),
      v("飲み物", "のみもの", "minuman"),
    ],
  },

  {
    patternKey: "you-ni-shiteimasu",
    prompt: "Saya berusaha menyapa tetangga setiap pagi.",
    answer: "毎朝、近所の人にあいさつするようにしています。",
    kana: "まいあさ、きんじょのひとにあいさつするようにしています。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("近所", "きんじょ", "tetangga sekitar"),
      v("あいさつ", "あいさつ", "menyapa"),
    ],
  },

  // Pola 3 — ようにしてください.
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong usahakan memeriksa email setiap pagi.",
    answer: "毎朝メールをチェックするようにしてください。",
    kana: "まいあさめーるをちぇっくするようにしてください。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("メール", "メール", "email"),
      v("チェック", "チェック", "memeriksa"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong usahakan menghafal kosakata baru setiap hari.",
    answer: "毎日新しい単語を覚えるようにしてください。",
    kana: "まいにちあたらしいたんごをおぼえるようにしてください。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("単語", "たんご", "kosakata"),
      v("覚えます", "おぼえます", "menghafal"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong pastikan membawa tiket.",
    answer: "チケットを必ず持ってくるようにしてください。",
    kana: "ちけっとをかならずもってくるようにしてください。",
    keyVocab: [
      v("チケット", "チケット", "tiket"),
      v("必ず", "かならず", "pasti"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong usahakan tidur paling lambat jam dua belas.",
    answer: "十二時までに寝るようにしてください。",
    kana: "じゅうにじまでにねるようにしてください。",
    keyVocab: [
      v("十二時", "じゅうにじ", "jam dua belas"),
      v("寝ます", "ねます", "tidur"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong pastikan membayar uang sekolah setiap akhir bulan.",
    answer: "月末までに学費を払うようにしてください。",
    kana: "げつまつまでにがくひをはらうようにしてください。",
    keyVocab: [
      v("月末", "げつまつ", "akhir bulan"),
      v("学費", "がくひ", "uang sekolah"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong usahakan mengirim jadwal kerja setiap hari Jumat.",
    answer: "金曜日には仕事の予定を送るようにしてください。",
    kana: "きんようびにはしごとのよていをおくるようにしてください。",
    keyVocab: [
      v("金曜日", "きんようび", "hari Jumat"),
      v("仕事", "しごと", "pekerjaan"),
      v("予定", "よてい", "jadwal/rencana"),
      v("送ります", "おくります", "mengirim"),
    ],
  },
  {
    patternKey: "you-ni-shitekudasai",
    prompt: "Tolong usahakan tidak memakai listrik secara boros.",
    answer: "電気を無駄に使わないようにしてください。",
    kana: "でんきをむだにつかわないようにしてください。",
    keyVocab: [
      v("電気", "でんき", "listrik"),
      v("無駄", "むだ", "boros/sia-sia"),
      v("使います", "つかいます", "memakai"),
    ],
  },
];

export { questions };