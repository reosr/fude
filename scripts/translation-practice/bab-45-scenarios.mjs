// Skenario latihan terjemahan bab 45 (keadaan tertentu dan pertentangan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 45,
  level: "N4",
  title: "Keadaan Tertentu dan Pertentangan",
  patterns: [
    { key: "baai", label: "普通形 + 場合は", grammarIndex: 0 },
    { key: "noni", label: "普通形 + のに", grammarIndex: 1 },
    { key: "dou-shitara", label: "どうしたらいいですか", grammarIndex: 2 },
  ],
};

const questions = [
  // Pola 0 — 場合は.
  {
    patternKey: "baai",
    prompt: "Jika dompet jatuh, segera pergi ke pos polisi.",
    answer: "財布を落とした場合は、すぐ交番に行ってください。",
    kana: "さいふをおとしたばあいは、すぐこうばんにいってください。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("交番", "こうばん", "pos polisi"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika terjadi kebakaran, evakuasi lewat pintu darurat.",
    answer: "火事の場合は、非常口から避難してください。",
    kana: "かじのばあいは、ひじょうぐちからひなんしてください。",
    keyVocab: [
      v("火事", "かじ", "kebakaran"),
      v("非常口", "ひじょうぐち", "pintu darurat"),
      v("避難", "ひなん", "evakuasi"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika kehilangan paspor, hubungi kedutaan.",
    answer: "パスポートをなくした場合は、大使館に連絡してください。",
    kana: "ぱすぽーとをなくしたばあいは、たいしかんにれんらくしてください。",
    keyVocab: [
      v("パスポート", "パスポート", "paspor"),
      v("大使館", "たいしかん", "kedutaan"),
      v("連絡", "れんらく", "kontak"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika kereta terlambat, tolong telepon kantor.",
    answer: "電車が遅れた場合は、会社に電話してください。",
    kana: "でんしゃがおくれたばあいは、かいしゃにでんわしてください。",
    keyVocab: [
      v("電車", "でんしゃ", "kereta"),
      v("遅れます", "おくれます", "terlambat"),
      v("会社", "かいしゃ", "kantor"),
      v("電話", "でんわ", "telepon"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika kondisi badan tidak enak, segeralah pulang.",
    answer: "体調が悪い場合は、早めに帰宅してください。",
    kana: "たいちょうがわるいばあいは、はやめにきたくしてください。",
    keyVocab: [
      v("体調", "たいちょう", "kondisi badan"),
      v("早め", "はやめ", "lebih awal"),
      v("帰宅", "きたく", "pulang"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika membatalkan reservasi, telepon paling lambat sehari sebelumnya.",
    answer: "予約をキャンセルする場合は、前の日までに電話してください。",
    kana: "よやくをきゃんせるするばあいは、まえのひまでにでんわしてください。",
    keyVocab: [
      v("予約", "よやく", "reservasi"),
      v("キャンセル", "キャンセル", "pembatalan"),
      v("前の日", "まえのひ", "sehari sebelumnya"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika tiba-tiba hujan, tolong masukkan cucian.",
    answer: "急に雨が降った場合は、洗濯物を取り込んでください。",
    kana: "きゅうにあめがふったばあいは、せんたくものをとりこんでください。",
    keyVocab: [
      v("急に", "きゅうに", "tiba-tiba"),
      v("雨", "あめ", "hujan"),
      v("洗濯物", "せんたくもの", "cucian"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika akan terlambat rapat, kabari lewat email.",
    answer: "会議に遅れる場合は、メールで知らせてください。",
    kana: "かいぎにおくれるばあいは、めーるでしらせてください。",
    keyVocab: [
      v("会議", "かいぎ", "rapat"),
      v("メール", "メール", "email"),
      v("知らせます", "しらせます", "memberi tahu"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika AC rusak, laporkan ke resepsionis.",
    answer: "エアコンが故障した場合は、受付に申し出てください。",
    kana: "えあこんがこしょうしたばあいは、うけつけにもうしでてください。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("故障", "こしょう", "kerusakan"),
      v("受付", "うけつけ", "resepsionis"),
      v("申し出ます", "もうしでます", "melaporkan"),
    ],
  },
  {
    patternKey: "baai",
    prompt: "Jika terjadi gempa, matikan api gas.",
    answer: "地震が起きた場合は、ガスの火を消してください。",
    kana: "じしんがおきたばあいは、がすのひをけしてください。",
    keyVocab: [
      v("地震", "じしん", "gempa bumi"),
      v("起きます", "おきます", "terjadi"),
      v("ガス", "ガス", "gas"),
      v("火", "ひ", "api"),
    ],
  },

  // Pola 1 — のに.
  {
    patternKey: "noni",
    prompt: "Padahal sudah mencari sejak pagi, kuncinya tidak ditemukan.",
    answer: "朝から探したのに、鍵が見つかりません。",
    kana: "あさからさがしたのに、かぎがみつかりません。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("探します", "さがします", "mencari"),
      v("鍵", "かぎ", "kunci"),
      v("見つかります", "みつかります", "ditemukan"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal dia baru dua puluh tahun, dia sangat tenang.",
    answer: "彼はまだ二十歳なのに、とても落ち着いています。",
    kana: "かれははたちなのに、とてもおちついています。",
    keyVocab: [
      v("彼", "かれ", "dia laki-laki"),
      v("二十歳", "はたち", "dua puluh tahun"),
      v("落ち着きます", "おちつきます", "tenang"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal hari ini Minggu, saya bekerja sejak pagi.",
    answer: "今日は日曜日なのに、朝から働いています。",
    kana: "きょうはにちようびなのに、あさからはたらいています。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("日曜日", "にちようび", "hari Minggu"),
      v("働きます", "はたらきます", "bekerja"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah menjelaskan dengan sungguh-sungguh, tidak ada yang mengerti.",
    answer: "一生懸命説明したのに、誰も分かってくれませんでした。",
    kana: "いっしょうけんめいせつめいしたのに、だれもわかってくれませんでした。",
    keyVocab: [
      v("一生懸命", "いっしょうけんめい", "sungguh-sungguh"),
      v("説明", "せつめい", "penjelasan"),
      v("分かります", "わかります", "mengerti"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal toko ini jauh dari stasiun, selalu penuh pengunjung.",
    answer: "この店は駅から遠いのに、いつもお客さんでいっぱいです。",
    kana: "このみせはえきからとおいのに、いつもおきゃくさんでいっぱいです。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("駅", "えき", "stasiun"),
      v("遠い", "とおい", "jauh"),
      v("お客さん", "おきゃくさん", "pengunjung"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah susah payah membuatnya, tidak ada keluarga yang mau makan.",
    answer: "せっかく作ったのに、家族は誰も食べてくれませんでした。",
    kana: "せっかくつくったのに、かぞくはだれもたべてくれませんでした。",
    keyVocab: [
      v("せっかく", "せっかく", "susah payah"),
      v("作ります", "つくります", "membuat"),
      v("家族", "かぞく", "keluarga"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal besok ujian, saya sama sekali belum belajar.",
    answer: "明日は試験なのに、全然勉強していません。",
    kana: "あしたはしけんなのに、ぜんぜんべんきょうしていません。",
    keyVocab: [
      v("明日", "あした", "besok"),
      v("試験", "しけん", "ujian"),
      v("全然", "ぜんぜん", "sama sekali"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal dingin, dia tidak memakai mantel.",
    answer: "寒いのに、彼はコートを着ていません。",
    kana: "さむいのに、かれはこーとをきていません。",
    keyVocab: [
      v("寒い", "さむい", "dingin"),
      v("彼", "かれ", "dia laki-laki"),
      v("コート", "コート", "mantel"),
      v("着ます", "きます", "memakai"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal sudah membayar, barangnya belum juga datang.",
    answer: "お金を払ったのに、商品がまだ届きません。",
    kana: "おかねをはらったのに、しょうひんがまだとどきません。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("払います", "はらいます", "membayar"),
      v("商品", "しょうひん", "barang"),
      v("届きます", "とどきます", "tiba"),
    ],
  },
  {
    patternKey: "noni",
    prompt: "Padahal setiap hari membersihkan, kamar cepat kotor.",
    answer: "毎日掃除しているのに、部屋がすぐ汚くなります。",
    kana: "まいにちそうじしているのに、へやがすぐきたなくなります。",
    keyVocab: [
      v("毎日", "まいにち", "setiap hari"),
      v("掃除", "そうじ", "pembersihan"),
      v("部屋", "へや", "kamar"),
      v("汚い", "きたない", "kotor"),
    ],
  },

  // Pola 2 — どうしたらいいですか dan variannya.
  {
    patternKey: "dou-shitara",
    prompt: "Kunci tidak ketemu. Di mana sebaiknya saya mencari?",
    answer: "鍵が見つからないんですが、どこを探したらいいですか。",
    kana: "かぎがみつからないんですが、どこをさがしたらいいですか。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("見つかります", "みつかります", "ditemukan"),
      v("探します", "さがします", "mencari"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Dompet tertinggal di rumah. Apakah sebaiknya saya pulang mengambilnya sekarang?",
    answer: "財布を家に置いてきたんですが、今から取りに帰ったらいいですか。",
    kana: "さいふをいえにおいてきたんですが、いまからとりにかえったらいいですか。",
    keyVocab: [
      v("財布", "さいふ", "dompet"),
      v("家", "いえ", "rumah"),
      v("忘れます", "わすれます", "lupa/tertinggal"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Saya tidak paham cara memakai mesin ini. Apakah sebaiknya bertanya kepada petugas?",
    answer: "この機械の使い方が分からないので、係の人に聞いたらいいですか。",
    kana: "このきかいのつかいかたがわからないので、かかりのひとにきいたらいいですか。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("使い方", "つかいかた", "cara memakai"),
      v("聞きます", "ききます", "bertanya"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Printer bermasalah. Di mana sebaiknya saya memperbaikinya?",
    answer: "プリンターの調子が悪いんですが、どこで直したらいいですか。",
    kana: "ぷりんたーのちょうしがわるいんですが、どこでなおしたらいいですか。",
    keyVocab: [
      v("プリンター", "プリンター", "printer"),
      v("調子", "ちょうし", "kondisi"),
      v("直します", "なおします", "memperbaiki"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Saya ketinggalan bus terakhir. Bagaimana kalau saya naik taksi?",
    answer: "終電に乗り遅れたんですが、タクシーに乗ったらいいですか。",
    kana: "しゅうでんにのりおくれたんですが、たくしーにのったらいいですか。",
    keyVocab: [
      v("終電", "しゅうでん", "kereta terakhir"),
      v("乗り遅れます", "のりおくれます", "ketinggalan"),
      v("タクシー", "タクシー", "taksi"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Saya sulit tidur karena cemas. Apakah sebaiknya saya berkonsultasi ke dokter?",
    answer: "心配で眠れないんですが、病院で相談したらいいですか。",
    kana: "しんぱいでねむれないんですが、びょういんでそうだんしたらいいですか。",
    keyVocab: [
      v("心配", "しんぱい", "kekhawatiran"),
      v("眠れます", "ねむれます", "bisa tidur"),
      v("病院", "びょういん", "rumah sakit"),
      v("相談", "そうだん", "berkonsultasi"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Jam weker tidak berbunyi. Apa yang sebaiknya saya lakukan?",
    answer: "目覚ましが鳴らないんですが、どうすればいいですか。",
    kana: "めざましがならないんですが、どうすればいいですか。",
    keyVocab: [
      v("目覚まし", "めざまし", "jam weker"),
      v("鳴ります", "なります", "berbunyi"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Lalu lintas macet. Bagaimana kalau saya berangkat lebih awal?",
    answer: "道が込んでいるんですが、早く出たらいいですか。",
    kana: "みちがこんでいるんですが、はやくでたらいいですか。",
    keyVocab: [
      v("道", "みち", "jalan"),
      v("込んでいます", "こんでいます", "macet"),
      v("早く", "はやく", "lebih awal"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Saya bingung memilih hotel. Hotel mana sebaiknya saya pilih?",
    answer: "ホテルを迷っているんですが、どのホテルを選んだらいいですか。",
    kana: "ほてるをまよっているんですが、どのほてるをえらんだらいいですか。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("迷います", "まよいます", "bingung"),
      v("選びます", "えらびます", "memilih"),
    ],
  },
  {
    patternKey: "dou-shitara",
    prompt: "Koper saya hilang di bandara. Apakah sebaiknya saya lapor polisi?",
    answer: "空港でスーツケースをなくしたんですが、警察に届け出たらいいですか。",
    kana: "くうこうですーつけーすをなくしたんですが、けいさつにとどけでたらいいですか。",
    keyVocab: [
      v("空港", "くうこう", "bandara"),
      v("スーツケース", "スーツケース", "koper"),
      v("なくなります", "なくなります", "hilang"),
      v("警察", "けいさつ", "polisi"),
      v("届け出ます", "とどけでます", "melapor"),
    ],
  },
];

export { questions };