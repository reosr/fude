// Skenario latihan terjemahan bab 6 (kegiatan dan objek).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 6,
  level: "N5",
  title: "Kegiatan dan Objek",
  patterns: [
    { key: "n-o-vmasu", label: "N を Vます／何をしますか", grammarIndex: 0 },
    { key: "n-o-shimasu", label: "N を します", grammarIndex: 1 },
    { key: "tempat-de-vmasu", label: "Tempat で Vます", grammarIndex: 2 },
    { key: "masen-ka", label: "Vませんか", grammarIndex: 3 },
    { key: "mashou", label: "Vましょう", grammarIndex: 4 },
    { key: "sorekara", label: "それから", grammarIndex: 5 },
    { key: "tanya-mo-negatif", label: "Kata tanya + も + predikat negatif", grammarIndex: 6 },
  ],
};

const questions = [
  // Pola 0 — N を Vます.
  {
    patternKey: "n-o-vmasu",
    prompt: "Saya minum teh setiap pagi.",
    answer: "毎朝お茶を飲みます。",
    kana: "まいあさおちゃをのみます。",
    keyVocab: [
      v("毎朝", "まいあさ", "setiap pagi"),
      v("お茶", "おちゃ", "teh"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "n-o-vmasu",
    prompt: "Ayah membaca koran.",
    answer: "父は新聞を読みます。",
    kana: "ちちはしんぶんをよみます。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("新聞", "しんぶん", "koran"),
      v("読みます", "よみます", "membaca"),
    ],
  },
  {
    patternKey: "n-o-vmasu",
    prompt: "Kakak perempuan saya membeli sayur.",
    answer: "姉は野菜を買います。",
    kana: "あねはやさいをかいます。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("野菜", "やさい", "sayur"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "n-o-vmasu",
    prompt: "Apa yang dilakukan adik perempuanmu?",
    answer: "妹さんは何をしますか。",
    kana: "いもうとさんはなにをしますか。",
    keyVocab: [
      v("妹さん", "いもうとさん", "adik perempuan (orang lain)"),
      v("何", "なに", "apa"),
    ],
  },
  {
    patternKey: "n-o-vmasu",
    prompt: "Saya makan ikan dan sayur.",
    answer: "魚と野菜を食べます。",
    kana: "さかなとやさいをたべます。",
    keyVocab: [
      v("魚", "さかな", "ikan"),
      v("野菜", "やさい", "sayur"),
      v("食べます", "たべます", "makan"),
    ],
  },

  // Pola 1 — N を します.
  {
    patternKey: "n-o-shimasu",
    prompt: "Minggu depan saya berenang bersama kakak.",
    answer: "来週、姉と水泳をします。",
    kana: "らいしゅう、あねとすいえいをします。",
    keyVocab: [
      v("来週", "らいしゅう", "minggu depan"),
      v("姉", "あね", "kakak perempuan"),
      v("水泳", "すいえい", "renang"),
    ],
  },
  {
    patternKey: "n-o-shimasu",
    prompt: "Setiap hari Sabtu saya bermain bulu tangkis.",
    answer: "土曜日にバドミントンをします。",
    kana: "どようびにばどみんとんをします。",
    keyVocab: [
      v("土曜日", "どようび", "hari Sabtu"),
      v("バドミントン", "バドミントン", "bulu tangkis"),
    ],
  },
  {
    patternKey: "n-o-shimasu",
    prompt: "Kemarin saya mengadakan pesta.",
    answer: "昨日、パーティーをしました。",
    kana: "きのう、ぱーてぃーをしました。",
    keyVocab: [
      v("昨日", "きのう", "kemarin"),
      v("パーティー", "パーティー", "pesta"),
    ],
  },
  {
    patternKey: "n-o-shimasu",
    prompt: "Saya kadang berkaraoke.",
    answer: "時々カラオケをします。",
    kana: "ときどきからおけをします。",
    keyVocab: [
      v("時々", "ときどき", "kadang-kadang"),
      v("カラオケ", "カラオケ", "karaoke"),
    ],
  },
  {
    patternKey: "n-o-shimasu",
    prompt: "Adik laki-laki saya bermain bisbol setiap hari.",
    answer: "弟は毎日野球をします。",
    kana: "おとうとはまいにちやきゅうをします。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("毎日", "まいにち", "setiap hari"),
      v("野球", "やきゅう", "bisbol"),
    ],
  },

  // Pola 2 — tempat で.
  {
    patternKey: "tempat-de-vmasu",
    prompt: "Saya membeli buku di toko itu.",
    answer: "あの店で本を買います。",
    kana: "あのみせでほんをかいます。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("本", "ほん", "buku"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "tempat-de-vmasu",
    prompt: "Ibu memasak di dapur.",
    answer: "母は台所で料理をします。",
    kana: "はははだいどころでりょうりをします。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("台所", "だいどころ", "dapur"),
      v("料理", "りょうり", "masakan/memasak"),
    ],
  },
  {
    patternKey: "tempat-de-vmasu",
    prompt: "Saya bertemu teman di stasiun.",
    answer: "駅で友達に会います。",
    kana: "えきでともだちにあいます。",
    keyVocab: [
      v("駅", "えき", "stasiun"),
      v("友達", "ともだち", "teman"),
      v("会います", "あいます", "bertemu"),
    ],
  },
  {
    patternKey: "tempat-de-vmasu",
    prompt: "Kemarin saya belajar bahasa Jepang di kamar.",
    answer: "昨日、部屋で日本語を勉強しました。",
    kana: "きのう、へやでにほんごをべんきょうしました。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("日本語", "にほんご", "bahasa Jepang"),
      v("勉強", "べんきょう", "belajar"),
    ],
  },
  {
    patternKey: "tempat-de-vmasu",
    prompt: "Kami makan malam di restoran.",
    answer: "レストランで晩ごはんを食べます。",
    kana: "れすとらんでばんごはんをたべます。",
    keyVocab: [
      v("レストラン", "レストラン", "restoran"),
      v("晩ごはん", "ばんごはん", "makan malam"),
    ],
  },

  // Pola 3 — Vませんか.
  {
    patternKey: "masen-ka",
    prompt: "Apakah kamu mau pergi ke Kyoto akhir pekan ini?",
    answer: "週末、京都へ行きませんか。",
    kana: "しゅうまつ、きょうとへいきませんか。",
    keyVocab: [
      v("週末", "しゅうまつ", "akhir pekan"),
      v("京都", "きょうと", "Kyoto"),
      v("行きます", "いきます", "pergi"),
    ],
  },
  {
    patternKey: "masen-ka",
    prompt: "Apakah kamu mau pergi makan malam bersama?",
    answer: "晩ごはんを食べに行きませんか。",
    kana: "ばんごはんをたべにいきませんか。",
    keyVocab: [
      v("晩ごはん", "ばんごはん", "makan malam"),
      v("食べます", "たべます", "makan"),
    ],
  },
  {
    patternKey: "masen-ka",
    prompt: "Maukah kamu menonton film di rumah saya?",
    answer: "私の家で映画を見ませんか。",
    kana: "わたしのいえでえいがをみませんか。",
    keyVocab: [
      v("家", "いえ", "rumah"),
      v("映画", "えいが", "film"),
      v("見ます", "みます", "menonton"),
    ],
  },
  {
    patternKey: "masen-ka",
    prompt: "Maukah kamu minum kopi di kedai itu?",
    answer: "あの喫茶店でコーヒーを飲みませんか。",
    kana: "あのきっさてんでこーひーをのみませんか。",
    keyVocab: [
      v("喫茶店", "きっさてん", "kedai kopi"),
      v("コーヒー", "コーヒー", "kopi"),
    ],
  },
  {
    patternKey: "masen-ka",
    prompt: "Maukah kamu ikut pergi ke pesta?",
    answer: "パーティーへ行きませんか。",
    kana: "ぱーてぃーへいきませんか。",
    keyVocab: [
      v("パーティー", "パーティー", "pesta"),
      v("行きます", "いきます", "pergi"),
    ],
  },

  // Pola 4 — Vましょう.
  {
    patternKey: "mashou",
    prompt: "Mari kita minum teh.",
    answer: "お茶を飲みましょう。",
    kana: "おちゃをのみましょう。",
    keyVocab: [
      v("お茶", "おちゃ", "teh"),
      v("飲みます", "のみます", "minum"),
    ],
  },
  {
    patternKey: "mashou",
    prompt: "Ayo pergi ke festival malam ini.",
    answer: "今夜、祭りへ行きましょう。",
    kana: "こんや、まつりへいきましょう。",
    keyVocab: [
      v("今夜", "こんや", "malam ini"),
      v("祭り", "まつり", "festival"),
    ],
  },
  {
    patternKey: "mashou",
    prompt: "Mari kita belajar bahasa Jepang di kelas.",
    answer: "教室で日本語を勉強しましょう。",
    kana: "きょうしつでにほんごをべんきょうしましょう。",
    keyVocab: [
      v("教室", "きょうしつ", "kelas/ruang kelas"),
      v("日本語", "にほんご", "bahasa Jepang"),
    ],
  },
  {
    patternKey: "mashou",
    prompt: "Mari kita membeli hadiah untuk ibu.",
    answer: "母にプレゼントを買いましょう。",
    kana: "ははにぷれぜんとをかいましょう。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },
  {
    patternKey: "mashou",
    prompt: "Ayo bermain tenis di sekolah.",
    answer: "学校でテニスをしましょう。",
    kana: "がっこうでてにすをしましょう。",
    keyVocab: [
      v("学校", "がっこう", "sekolah"),
      v("テニス", "テニス", "tenis"),
    ],
  },

  // Pola 5 — それから.
  {
    patternKey: "sorekara",
    prompt: "Saya minum kopi. Setelah itu, saya membaca buku.",
    answer: "コーヒーを飲みます。それから、本を読みます。",
    kana: "こーひーをのみます。それから、ほんをよみます。",
    keyVocab: [
      v("コーヒー", "コーヒー", "kopi"),
      v("それから", "それから", "setelah itu"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "sorekara",
    prompt: "Saya mengerjakan PR. Setelah itu, saya menonton film.",
    answer: "宿題をします。それから、映画を見ます。",
    kana: "しゅくだいをします。それから、えいがをみます。",
    keyVocab: [
      v("宿題", "しゅくだい", "PR"),
      v("映画", "えいが", "film"),
    ],
  },
  {
    patternKey: "sorekara",
    prompt: "Saya bangun pagi. Setelah itu, saya minum jus.",
    answer: "朝、起きます。それから、ジュースを飲みます。",
    kana: "あさ、おきます。それから、じゅーすをのみます。",
    keyVocab: [
      v("朝", "あさ", "pagi"),
      v("起きます", "おきます", "bangun"),
      v("ジュース", "ジュース", "jus"),
    ],
  },
  {
    patternKey: "sorekara",
    prompt: "Saya membeli tiket. Setelah itu, saya pergi ke konser.",
    answer: "切符を買います。それから、コンサートへ行きます。",
    kana: "きっぷをかいます。それから、こんさーとへいきます。",
    keyVocab: [
      v("切符", "きっぷ", "tiket"),
      v("コンサート", "コンサート", "konser"),
    ],
  },
  {
    patternKey: "sorekara",
    prompt: "Saya berolahraga. Setelah itu, saya minum air.",
    answer: "運動します。それから、水を飲みます。",
    kana: "うんどうします。それから、みずをのみます。",
    keyVocab: [
      v("運動", "うんどう", "olahraga"),
      v("水", "みず", "air"),
    ],
  },

  // Pola 6 — 何も／どこへも／だれも + negatif.
  {
    patternKey: "tanya-mo-negatif",
    prompt: "Saya tidak membeli apa pun di toko itu.",
    answer: "あの店では何も買いませんでした。",
    kana: "あのみせではなにもかいませんでした。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("何も", "なにも", "apa pun"),
      v("買います", "かいます", "membeli"),
    ],
  },
  {
    patternKey: "tanya-mo-negatif",
    prompt: "Selama libur musim panas, saya tidak ke mana-mana.",
    answer: "私は夏休みにどこへも行きません。",
    kana: "わたしはなつやすみにどこへもいきません。",
    keyVocab: [
      v("夏休み", "なつやすみ", "libur musim panas"),
      v("どこへも", "どこへも", "ke mana pun"),
    ],
  },
  {
    patternKey: "tanya-mo-negatif",
    prompt: "Saya tidak bertemu siapa pun.",
    answer: "だれにも会いませんでした。",
    kana: "だれにもあいませんでした。",
    keyVocab: [
      v("だれにも", "だれにも", "siapa pun"),
      v("会います", "あいます", "bertemu"),
    ],
  },
  {
    patternKey: "tanya-mo-negatif",
    prompt: "Selama libur saya tidak melakukan apa pun.",
    answer: "休みの間、何もしませんでした。",
    kana: "やすみのあいだ、なにもしませんでした。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("間", "あいだ", "selama/selama periode"),
      v("何も", "なにも", "apa pun"),
    ],
  },
  {
    patternKey: "tanya-mo-negatif",
    prompt: "Tas saya tidak berisi apa-apa.",
    answer: "私のかばんの中には何もありません。",
    kana: "わたしのかばんのなかにはなにもありません。",
    keyVocab: [
      v("かばん", "かばん", "tas"),
      v("中", "なか", "dalam"),
      v("何も", "なにも", "apa pun"),
    ],
  },
];

export { questions };