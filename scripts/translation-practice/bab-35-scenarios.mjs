// Skenario latihan terjemahan bab 35 (kondisional ba dan nara).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 35,
  level: "N4",
  title: "Kondisional Ba dan Nara",
  patterns: [
    { key: "ba-jouken", label: "V条件形（ば）", grammarIndex: 0 },
    { key: "nakereba", label: "Vない + なければ", grammarIndex: 1 },
    { key: "ks-nara", label: "KS ければ／なら／N なら", grammarIndex: 2 },
    { key: "ba-ii-desu-ka", label: "疑問詞 + Vば + いいですか", grammarIndex: 3 },
    { key: "ba-hodo", label: "～ば～ほど", grammarIndex: 4 },
  ],
};

const questions = [
  // Pola 0 — Vば.
  {
    patternKey: "ba-jouken",
    prompt: "Jika minum vitamin ini setiap hari, badan menjadi tidak mudah lelah.",
    answer: "このビタミンを毎日飲めば、疲れにくくなります。",
    kana: "このびたみんをまいにちのめば、つかれにくくなります。",
    keyVocab: [
      v("ビタミン", "ビタミン", "vitamin"),
      v("毎日", "まいにち", "setiap hari"),
      v("飲みます", "のみます", "minum"),
      v("疲れます", "つかれます", "lelah"),
    ],
  },
  {
    patternKey: "ba-jouken",
    prompt: "Kalau musim panas tiba, festival kembang api dimulai.",
    answer: "夏になれば、花火大会が始まります。",
    kana: "なつになれば、はなびたいかいがはじまります。",
    keyVocab: [
      v("夏", "なつ", "musim panas"),
      v("花火大会", "はなびたいかい", "festival kembang api"),
      v("始まります", "はじまります", "dimulai"),
    ],
  },
  {
    patternKey: "ba-jouken",
    prompt: "Jika menekan tombol merah, mesin berhenti.",
    answer: "赤いボタンを押せば、機械が止まります。",
    kana: "あかいぼたんをおせば、きかいがとまります。",
    keyVocab: [
      v("赤い", "あかい", "merah"),
      v("ボタン", "ボタン", "tombol"),
      v("押します", "おします", "menekan"),
      v("機械", "きかい", "mesin"),
      v("止まります", "とまります", "berhenti"),
    ],
  },
  {
    patternKey: "ba-jouken",
    prompt: "Kalau naik sepeda ke sekolah, waktunya kira-kira lima belas menit.",
    answer: "自転車で学校へ行けば、十五分ぐらいです。",
    kana: "じてんしゃでがっこうへいけば、じゅうごふんぐらいです。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("学校", "がっこう", "sekolah"),
      v("十五分", "じゅうごふん", "lima belas menit"),
    ],
  },
  {
    patternKey: "ba-jouken",
    prompt: "Jika membaca buku ini, kamu akan mengerti sejarah Jepang.",
    answer: "この本を読めば、日本の歴史が分かります。",
    kana: "このほんをよめば、にほんのれきしがわかります。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("読めます", "よめます", "bisa membaca"),
      v("歴史", "れきし", "sejarah"),
    ],
  },
  {
    patternKey: "ba-jouken",
    prompt: "Jika berangkat sekarang, mungkin bisa ikut kereta pertama.",
    answer: "今出れば、始発電車に間に合うかもしれません。",
    kana: "いまでれば、しはつでんしゃにまにあうかもしれません。",
    keyVocab: [
      v("今", "いま", "sekarang"),
      v("出ます", "でます", "berangkat"),
      v("始発電車", "しはつでんしゃ", "kereta pertama"),
      v("間に合います", "まにあいます", "sempat/ikut"),
    ],
  },

  // Pola 1 — なければ.
  {
    patternKey: "nakereba",
    prompt: "Jika tidak berolahraga, badan menjadi lemah.",
    answer: "運動しなければ、体が弱くなります。",
    kana: "うんどうしなければ、からだがよわくなります。",
    keyVocab: [
      v("運動", "うんどう", "olahraga"),
      v("体", "からだ", "badan"),
      v("弱い", "よわい", "lemah"),
    ],
  },
  {
    patternKey: "nakereba",
    prompt: "Jika tidak segera pergi, toko akan tutup.",
    answer: "すぐ出かけなければ、店は閉まってしまいます。",
    kana: "すぐでかけなければ、みせはしまってしまいます。",
    keyVocab: [
      v("すぐ", "すぐ", "segera"),
      v("出かけます", "でかけます", "pergi"),
      v("店", "みせ", "toko"),
      v("閉まります", "しまります", "tutup"),
    ],
  },
  {
    patternKey: "nakereba",
    prompt: "Jika tidak menabung, saya tidak bisa pergi liburan.",
    answer: "貯金しなければ、旅行に行けません。",
    kana: "ちょきんしなければ、りょこうにいけません。",
    keyVocab: [
      v("貯金", "ちょきん", "menabung"),
      v("旅行", "りょこう", "liburan"),
      v("行けます", "いけます", "bisa pergi"),
    ],
  },
  {
    patternKey: "nakereba",
    prompt: "Jika tidak minum air cukup, kepala jadi sakit.",
    answer: "水を十分飲まなければ、頭が痛くなります。",
    kana: "みずをじゅうぶんのまなければ、あたまがいたくなります。",
    keyVocab: [
      v("水", "みず", "air"),
      v("十分", "じゅうぶん", "cukup"),
      v("頭", "あたま", "kepala"),
      v("痛い", "いたい", "sakit"),
    ],
  },
  {
    patternKey: "nakereba",
    prompt: "Kalau tidak ada uang, saya akan memasak sendiri.",
    answer: "お金がなければ、自分で料理を作ります。",
    kana: "おかねがなければ、じぶんでりょうりをつくります。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("自分", "じぶん", "sendiri"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "nakereba",
    prompt: "Jika tidak mengantre dengan benar, tidak bisa masuk.",
    answer: "きちんと並ばなければ、入れません。",
    kana: "きちんとならばなければ、はいれません。",
    keyVocab: [
      v("きちんと", "きちんと", "dengan benar/tertib"),
      v("並びます", "ならびます", "mengantre"),
      v("入れます", "はいれます", "bisa masuk"),
    ],
  },

  // Pola 2 — KS ければ／なら／N なら.
  {
    patternKey: "ks-nara",
    prompt: "Kalau suhu ruangan dingin, tolong naikkan pemanas.",
    answer: "部屋の温度が低ければ、暖房を強くしてください。",
    kana: "へやのおんどがひくければ、だんぼうをつよくしてください。",
    keyVocab: [
      v("部屋", "へや", "ruangan"),
      v("温度", "おんど", "suhu"),
      v("低い", "ひくい", "dingin/rendah"),
      v("暖房", "だんぼう", "pemanas ruangan"),
    ],
  },
  {
    patternKey: "ks-nara",
    prompt: "Jika soalnya mudah, saya bisa mengerjakan dengan cepat.",
    answer: "問題がやさしければ、すぐ解けます。",
    kana: "もんだいがやさしければ、すぐとけます。",
    keyVocab: [
      v("問題", "もんだい", "soal"),
      v("やさしい", "やさしい", "mudah"),
      v("解けます", "とけます", "bisa menyelesaikan"),
    ],
  },
  {
    patternKey: "ks-nara",
    prompt: "Kalau mau pergi ke pantai, sebaiknya bawa topi.",
    answer: "海岸へ行くなら、帽子を持って行ったほうがいいです。",
    kana: "かいがんへいくなら、ぼうしをもっていったほうがいいです。",
    keyVocab: [
      v("海岸", "かいがん", "pantai"),
      v("帽子", "ぼうし", "topi"),
      v("持って行きます", "もっていきます", "membawa"),
    ],
  },
  {
    patternKey: "ks-nara",
    prompt: "Kalau kamarnya bersih, saya ingin langsung menyewa.",
    answer: "部屋がきれいなら、すぐ借りたいです。",
    kana: "へやがきれいなら、すぐかりたいです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("きれい", "きれい", "bersih"),
      v("借ります", "かります", "menyewa"),
    ],
  },
  {
    patternKey: "ks-nara",
    prompt: "Kalau hari libur nasional, bank dan kantor pos tutup.",
    answer: "祝日なら、銀行も郵便局も休みです。",
    kana: "しゅくじつなら、ぎんこうもゆうびんきょくもやすみです。",
    keyVocab: [
      v("祝日", "しゅくじつ", "hari libur nasional"),
      v("銀行", "ぎんこう", "bank"),
      v("郵便局", "ゆうびんきょく", "kantor pos"),
      v("休み", "やすみ", "tutup/libur"),
    ],
  },
  {
    patternKey: "ks-nara",
    prompt: "Kalau memang dokter, tolong lihat luka ini.",
    answer: "医者なら、この傷を見てください。",
    kana: "いしゃなら、このきずをみてください。",
    keyVocab: [
      v("医者", "いしゃ", "dokter"),
      v("傷", "きず", "luka"),
      v("見ます", "みます", "melihat"),
    ],
  },

  // Pola 3 — 疑問詞 + Vば + いいですか.
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Saya ingin membatalkan reservasi. Bagaimana sebaiknya caranya?",
    answer: "予約をキャンセルしたいんですが、どうすればいいですか。",
    kana: "よやくをきゃんせるしたいんですが、どうすればいいですか。",
    keyVocab: [
      v("予約", "よやく", "reservasi"),
      v("キャンセル", "キャンセル", "pembatalan"),
    ],
  },
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Untuk pergi ke pelabuhan, naik apa sebaiknya?",
    answer: "港まで何で行けばいいですか。",
    kana: "みなとまでなにでいけばいいですか。",
    keyVocab: [
      v("港", "みなと", "pelabuhan"),
      v("何で", "なにで", "naik apa/dengan apa"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Saya tidak tahu cara mengisi formulir ini. Bagaimana sebaiknya saya menulis?",
    answer: "この用紙の書き方が分からないんですが、どう書けばいいですか。",
    kana: "このようしのかきかたがわからないんですが、どうかけばいいですか。",
    keyVocab: [
      v("用紙", "ようし", "formulir"),
      v("書き方", "かきかた", "cara menulis"),
    ],
  },
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Kapan sebaiknya saya membayar biaya kursus?",
    answer: "学費はいつ払えばいいですか。",
    kana: "がくひはいつはらえばいいですか。",
    keyVocab: [
      v("学費", "がくひ", "biaya kursus/sekolah"),
      v("いつ", "いつ", "kapan"),
      v("払います", "はらいます", "membayar"),
    ],
  },
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Saya ingin berhenti menjadi anggota. Apa yang sebaiknya saya lakukan?",
    answer: "会員をやめたいんですが、何をすればいいですか。",
    kana: "かいいんをやめたいんですが、なにをすればいいですか。",
    keyVocab: [
      v("会員", "かいいん", "anggota"),
      v("やめます", "やめます", "berhenti"),
    ],
  },
  {
    patternKey: "ba-ii-desu-ka",
    prompt: "Kalau ingin naik ke atap gedung, tiket apa yang harus dibeli?",
    answer: "屋上に上りたければ、どのチケットを買えばいいですか。",
    kana: "おくじょうにのぼりたければ、どのちけっとをかえばいいですか。",
    keyVocab: [
      v("屋上", "おくじょう", "atap gedung"),
      v("上ります", "のぼります", "naik"),
      v("チケット", "チケット", "tiket"),
      v("買います", "かいます", "membeli"),
    ],
  },

  // Pola 4 — ～ば～ほど.
  {
    patternKey: "ba-hodo",
    prompt: "Semakin banyak membaca, semakin luas pengetahuanmu.",
    answer: "読めば読むほど、知識が広がります。",
    kana: "よめばよむほど、ちしきがひろがります。",
    keyVocab: [
      v("知識", "ちしき", "pengetahuan"),
      v("広がります", "ひろがります", "meluas"),
    ],
  },
  {
    patternKey: "ba-hodo",
    prompt: "Semakin mahal, semakin bagus kualitasnya.",
    answer: "高ければ高いほど、品質がいいです。",
    kana: "たかければたかいほど、ひんしつがいいです。",
    keyVocab: [
      v("高い", "たかい", "mahal"),
      v("品質", "ひんしつ", "kualitas"),
    ],
  },
  {
    patternKey: "ba-hodo",
    prompt: "Semakin banyak berolahraga, semakin sehat badan.",
    answer: "運動すればするほど、体が健康になります。",
    kana: "うんどうすればするほど、からだがけんこうになります。",
    keyVocab: [
      v("運動", "うんどう", "olahraga"),
      v("体", "からだ", "badan"),
      v("健康", "けんこう", "sehat"),
    ],
  },
  {
    patternKey: "ba-hodo",
    prompt: "Semakin banyak pengalaman, semakin pandai mengajar.",
    answer: "経験があればあるほど、教えるのが上手になります。",
    kana: "けいけんがあればあるほど、おしえるのがじょうずになります。",
    keyVocab: [
      v("経験", "けいけん", "pengalaman"),
      v("教えます", "おしえます", "mengajar"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "ba-hodo",
    prompt: "Semakin dekat jaraknya, semakin murah ongkosnya.",
    answer: "近ければ近いほど、送料が安くなります。",
    kana: "ちかければちかいほど、そうりょうがやすくなります。",
    keyVocab: [
      v("近い", "ちかい", "dekat"),
      v("送料", "そうりょう", "ongkos kirim"),
      v("安い", "やすい", "murah"),
    ],
  },
  {
    patternKey: "ba-hodo",
    prompt: "Semakin banyak orang berkumpul, semakin meriah festivalnya.",
    answer: "人が多ければ多いほど、祭りはにぎやかになります。",
    kana: "ひとがおおければおおいほど、まつりはにぎやかになります。",
    keyVocab: [
      v("人", "ひと", "orang"),
      v("多い", "おおい", "banyak"),
      v("祭り", "まつり", "festival"),
      v("にぎやか", "にぎやか", "meriah"),
    ],
  },
];

export { questions };