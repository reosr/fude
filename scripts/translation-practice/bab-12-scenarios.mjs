// Skenario latihan terjemahan bab 12 (perbandingan dan cuaca).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 12,
  level: "N5",
  title: "Perbandingan dan Cuaca",
  patterns: [
    { key: "lampau-positif-negatif", label: "Bentuk lampau positif dan negatif", grammarIndex: 0 },
    { key: "kb1-wa-kb2-yori", label: "KB1 は KB2 より Aです", grammarIndex: 1 },
    { key: "kb1-wa-kb2-hodo", label: "Pengayaan: KB1 は KB2 ほど Aくないです", grammarIndex: 2 },
    { key: "dochira-ga", label: "KB1 と KB2 と どちらが A ですか", grammarIndex: 3 },
    { key: "ichiban", label: "KB1 で KB2 が いちばん Aです", grammarIndex: 4 },
    { key: "mada", label: "Ungkapan pendukung: まだ", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — Bentuk lampau positif dan negatif.
  {
    patternKey: "lampau-positif-negatif",
    prompt: "Perjalanannya sangat menyenangkan.",
    answer: "旅行はとても楽しかったです。",
    kana: "りょこうはとてもたのしかったです。",
    keyVocab: [
      v("旅行", "りょこう", "perjalanan"),
      v("楽しい", "たのしい", "menyenangkan"),
    ],
  },
  {
    patternKey: "lampau-positif-negatif",
    prompt: "Waktu kecil, badan saya lemah.",
    answer: "子どものころ、体が弱かったです。",
    kana: "こどものころ、からだがよわかったです。",
    keyVocab: [
      v("子ども", "こども", "anak"),
      v("体", "からだ", "badan/tubuh"),
      v("弱い", "よわい", "lemah"),
    ],
  },
  {
    patternKey: "lampau-positif-negatif",
    prompt: "Pesta minggu lalu meriah.",
    answer: "先週のパーティーはにぎやかでした。",
    kana: "せんしゅうのぱーてぃーはにぎやかでした。",
    keyVocab: [
      v("先週", "せんしゅう", "minggu lalu"),
      v("パーティー", "パーティー", "pesta"),
      v("にぎやか", "にぎやか", "meriah/ramai"),
    ],
  },
  {
    patternKey: "lampau-positif-negatif",
    prompt: "Kamar sebelumnya tidak terlalu bersih.",
    answer: "前の部屋はあまりきれいじゃありませんでした。",
    kana: "まえのへやはあまりきれいじゃありませんでした。",
    keyVocab: [
      v("前", "まえ", "sebelumnya/depan"),
      v("部屋", "へや", "kamar"),
      v("きれい", "きれい", "bersih"),
    ],
  },
  {
    patternKey: "lampau-positif-negatif",
    prompt: "Ujian hari ini sulit.",
    answer: "今日のテストは難しかったです。",
    kana: "きょうのてすとはむずかしかったです。",
    keyVocab: [
      v("今日", "きょう", "hari ini"),
      v("テスト", "テスト", "ujian/tes"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },

  // Pola 1 — KB1 は KB2 より Aです.
  {
    patternKey: "kb1-wa-kb2-yori",
    prompt: "Sepeda ini lebih ringan daripada sepeda itu.",
    answer: "この自転車はあの自転車より軽いです。",
    kana: "このじてんしゃはあのじてんしゃよりかるいです。",
    keyVocab: [
      v("自転車", "じてんしゃ", "sepeda"),
      v("軽い", "かるい", "ringan"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-yori",
    prompt: "Tokyo lebih banyak orangnya daripada Osaka.",
    answer: "東京は大阪より人が多いです。",
    kana: "とうきょうはおおさかよりひとがおおいです。",
    keyVocab: [
      v("東京", "とうきょう", "Tokyo"),
      v("大阪", "おおさか", "Osaka"),
      v("人", "ひと", "orang"),
      v("多い", "おおい", "banyak"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-yori",
    prompt: "Anjing lebih aktif daripada kucing.",
    answer: "犬は猫より元気です。",
    kana: "いぬはねこよりげんきです。",
    keyVocab: [
      v("犬", "いぬ", "anjing"),
      v("猫", "ねこ", "kucing"),
      v("元気", "げんき", "sehat/bersemangat"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-yori",
    prompt: "Masakan ini lebih pedas daripada masakan itu.",
    answer: "この料理はあの料理より辛いです。",
    kana: "このりょうりはあのりょうりよりからいです。",
    keyVocab: [
      v("料理", "りょうり", "masakan"),
      v("辛い", "からい", "pedas"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-yori",
    prompt: "Kereta bawah tanah lebih praktis daripada bus.",
    answer: "地下鉄はバスより便利です。",
    kana: "ちかてつはばすよりべんりです。",
    keyVocab: [
      v("地下鉄", "ちかてつ", "kereta bawah tanah"),
      v("バス", "バス", "bus"),
      v("便利", "べんり", "praktis"),
    ],
  },

  // Pola 2 — KB1 は KB2 ほど Aくないです.
  {
    patternKey: "kb1-wa-kb2-hodo",
    prompt: "Kamar saya tidak seluas hotel.",
    answer: "私の部屋はホテルほど広くないです。",
    kana: "わたしのへやはほてるほどひろくないです。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("ホテル", "ホテル", "hotel"),
      v("広い", "ひろい", "luas"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-hodo",
    prompt: "Bahasa Jepang tidak semudah bahasa Inggris.",
    answer: "日本語は英語ほど簡単じゃありません。",
    kana: "にほんごはえいごほどかんたんじゃありません。",
    keyVocab: [
      v("日本語", "にほんご", "bahasa Jepang"),
      v("英語", "えいご", "bahasa Inggris"),
      v("簡単", "かんたん", "mudah"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-hodo",
    prompt: "Kakak laki-laki saya tidak se-awal ayah bangun.",
    answer: "兄は父ほど早く起きないです。",
    kana: "あにはちちほどはやくおきないです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("父", "ちち", "ayah"),
      v("早い", "はやい", "awal"),
      v("起きます", "おきます", "bangun"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-hodo",
    prompt: "Taman ini tidak setenang yang saya kira.",
    answer: "この公園は思ったほど静かじゃありません。",
    kana: "このこうえんはおもったほどしずかじゃありません。",
    keyVocab: [
      v("公園", "こうえん", "taman"),
      v("思った", "おもった", "yang saya kira/dipikirkan"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2-hodo",
    prompt: "Musim dingin tahun ini tidak sedingin tahun lalu.",
    answer: "今年の冬は去年ほど寒くないです。",
    kana: "ことしのふゆはきょねんほどさむくないです。",
    keyVocab: [
      v("今年", "ことし", "tahun ini"),
      v("冬", "ふゆ", "musim dingin"),
      v("去年", "きょねん", "tahun lalu"),
      v("寒い", "さむい", "dingin"),
    ],
  },

  // Pola 3 — どちらが.
  {
    patternKey: "dochira-ga",
    prompt: "Untuk peliharaan, mana yang lebih kamu sukai, anjing atau kucing? — Saya lebih suka anjing.",
    answer: "ペットは犬と猫とどちらが好きですか。私は犬のほうが好きです。",
    kana: "ぺっとはいぬとねことどちらがすきですか。わたしはいぬのほうがすきです。",
    keyVocab: [
      v("ペット", "ペット", "hewan peliharaan"),
      v("犬", "いぬ", "anjing"),
      v("猫", "ねこ", "kucing"),
      v("好き", "すき", "suka"),
    ],
  },
  {
    patternKey: "dochira-ga",
    prompt: "Mana yang lebih besar, Tokyo atau Osaka? — Tokyo lebih besar.",
    answer: "東京と大阪とどちらが大きいですか。東京のほうが大きいです。",
    kana: "とうきょうとおおさかとどちらがおおきいですか。とうきょうのほうがおおきいです。",
    keyVocab: [
      v("東京", "とうきょう", "Tokyo"),
      v("大阪", "おおさか", "Osaka"),
      v("大きい", "おおきい", "besar"),
    ],
  },
  {
    patternKey: "dochira-ga",
    prompt: "Di antara musim di Jepang, kamu lebih suka musim semi atau musim gugur? — Saya lebih suka musim gugur.",
    answer: "日本の季節では春と秋とどちらが好きですか。私は秋のほうが好きです。",
    kana: "にほんのきせつでははるとあきとどちらがすきですか。わたしはあきのほうがすきです。",
    keyVocab: [
      v("季節", "きせつ", "musim"),
      v("春", "はる", "musim semi"),
      v("秋", "あき", "musim gugur"),
    ],
  },
  {
    patternKey: "dochira-ga",
    prompt: "Mana yang lebih cepat, bus atau taksi? — Taksi lebih cepat.",
    answer: "バスとタクシーとどちらが速いですか。タクシーのほうが速いです。",
    kana: "ばすとたくしーとどちらがはやいですか。たくしーのほうがはやいです。",
    keyVocab: [
      v("バス", "バス", "bus"),
      v("タクシー", "タクシー", "taksi"),
      v("速い", "はやい", "cepat"),
    ],
  },
  {
    patternKey: "dochira-ga",
    prompt: "Mana yang lebih enak, toko ini atau toko itu? — Toko ini lebih enak.",
    answer: "この店とあの店とどちらがおいしいですか。この店のほうがおいしいです。",
    kana: "このみせとあのみせとどちらがおいしいですか。このみせのほうがおいしいです。",
    keyVocab: [
      v("店", "みせ", "toko/restoran"),
      v("おいしい", "おいしい", "enak"),
    ],
  },

  // Pola 4 — いちばん.
  {
    patternKey: "ichiban",
    prompt: "Di antara semua menu, mana yang paling mahal? — Steak paling mahal.",
    answer: "メニューの中でどれがいちばん高いですか。ステーキがいちばん高いです。",
    kana: "めにゅーのなかでどれがいちばんたかいですか。すてーきがいちばんたかいです。",
    keyVocab: [
      v("メニュー", "メニュー", "menu"),
      v("どれ", "どれ", "yang mana"),
      v("高い", "たかい", "mahal"),
      v("ステーキ", "ステーキ", "steak"),
    ],
  },
  {
    patternKey: "ichiban",
    prompt: "Di antara buah-buahan, apel paling murah.",
    answer: "果物の中でりんごがいちばん安いです。",
    kana: "くだもののなかでりんごがいちばんやすいです。",
    keyVocab: [
      v("果物", "くだもの", "buah"),
      v("りんご", "りんご", "apel"),
      v("安い", "やすい", "murah"),
    ],
  },
  {
    patternKey: "ichiban",
    prompt: "Di kelas ini siapa yang paling pandai menyanyi? — Yamaguchi paling pandai.",
    answer: "このクラスで誰がいちばん歌が上手ですか。山口さんがいちばん上手です。",
    kana: "このくらすでだれがいちばんうたがじょうずですか。やまぐちさんがいちばんじょうずです。",
    keyVocab: [
      v("誰", "だれ", "siapa"),
      v("歌", "うた", "lagu"),
      v("上手", "じょうず", "pandai"),
    ],
  },
  {
    patternKey: "ichiban",
    prompt: "Di kota ini toko ini paling tua.",
    answer: "この町でこの店がいちばん古いです。",
    kana: "このまちでこのみせがいちばんふるいです。",
    keyVocab: [
      v("町", "まち", "kota"),
      v("古い", "ふるい", "tua/lama"),
    ],
  },
  {
    patternKey: "ichiban",
    prompt: "Di antara musim, saya paling suka musim semi.",
    answer: "季節の中で私は春がいちばん好きです。",
    kana: "きせつのなかでわたしははるがいちばんすきです。",
    keyVocab: [
      v("季節", "きせつ", "musim"),
      v("春", "はる", "musim semi"),
    ],
  },

  // Pola 5 — まだ.
  {
    patternKey: "mada",
    prompt: "Kakak perempuan saya belum bangun.",
    answer: "姉はまだ起きていません。",
    kana: "あねはまだおきていません。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("まだ", "まだ", "belum/masih"),
      v("起きます", "おきます", "bangun"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Saya belum makan siang.",
    answer: "私はまだ昼ご飯を食べていません。",
    kana: "わたしはまだひるごはんをたべていません。",
    keyVocab: [
      v("昼ご飯", "ひるごはん", "makan siang"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "PR belum selesai.",
    answer: "宿題はまだ終わっていません。",
    kana: "しゅくだいはまだおわっていません。",
    keyVocab: [
      v("宿題", "しゅくだい", "PR"),
      v("終わります", "おわります", "selesai"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Hujan masih turun.",
    answer: "雨はまだ降っています。",
    kana: "あめはまだふっています。",
    keyVocab: [
      v("雨", "あめ", "hujan"),
      v("降ります", "ふります", "turun"),
    ],
  },
  {
    patternKey: "mada",
    prompt: "Ayah masih di kantor.",
    answer: "父はまだ会社にいます。",
    kana: "ちちはまだかいしゃにいます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("会社", "かいしゃ", "kantor"),
    ],
  },
];

export { questions };