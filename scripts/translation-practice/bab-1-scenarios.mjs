// Skenario latihan terjemahan bab 1 (perkenalan dan identitas).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 1,
  level: "N5",
  title: "Perkenalan dan Identitas",
  patterns: [
    { key: "kb1-wa-kb2", label: "KB1 は KB2 です", grammarIndex: 0 },
    { key: "bukan-janai", label: "KB1 は KB2 じゃありません／ではありません", grammarIndex: 1 },
    { key: "desu-ka", label: "KB1 は KB2 ですか", grammarIndex: 2 },
    { key: "kb2-no-kb3", label: "KB1 は KB2 の KB3 です (asal)", grammarIndex: 3 },
    { key: "mo", label: "KB1 も KB2 です", grammarIndex: 4 },
    { key: "sai", label: "KB1 は angka + 歳です／何歳ですか", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — KB1 は KB2 です.
  {
    patternKey: "kb1-wa-kb2",
    prompt: "Saya orang Korea.",
    answer: "私は韓国人です。",
    kana: "わたしはかんこくじんです。",
    keyVocab: [
      v("私", "わたし", "saya"),
      v("韓国人", "かんこくじん", "orang Korea"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2",
    prompt: "Tn. Suzuki adalah pegawai bank.",
    answer: "鈴木さんは銀行員です。",
    kana: "すずきさんはぎんこういんです。",
    keyVocab: [
      v("鈴木さん", "すずきさん", "Tn. Suzuki"),
      v("銀行員", "ぎんこういん", "pegawai bank"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2",
    prompt: "Ibu saya perawat.",
    answer: "母は看護師です。",
    kana: "はははかんごしです。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("看護師", "かんごし", "perawat"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2",
    prompt: "Tuan Chen adalah orang Tiongkok.",
    answer: "チェンさんは中国人です。",
    kana: "ちぇんさんはちゅうごくじんです。",
    keyVocab: [
      v("チェンさん", "チェンさん", "Tuan Chen"),
      v("中国人", "ちゅうごくじん", "orang Tiongkok"),
    ],
  },
  {
    patternKey: "kb1-wa-kb2",
    prompt: "Adik laki-laki saya pelajar SMA.",
    answer: "弟は高校生です。",
    kana: "おとうとはこうこうせいです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("高校生", "こうこうせい", "pelajar SMA"),
    ],
  },

  // Pola 1 — KB1 は KB2 じゃありません／ではありません.
  {
    patternKey: "bukan-janai",
    prompt: "Saya bukan perawat.",
    answer: "私は看護師ではありません。",
    kana: "わたしはかんごしではありません。",
    keyVocab: [
      v("看護師", "かんごし", "perawat"),
      v("ではありません", "ではありません", "bukan (formal)"),
    ],
  },
  {
    patternKey: "bukan-janai",
    prompt: "Tn. Tanaka bukan pelajar.",
    answer: "田中さんは学生じゃありません。",
    kana: "たなかさんはがくせいじゃありません。",
    keyVocab: [
      v("田中さん", "たなかさん", "Tn. Tanaka"),
      v("学生", "がくせい", "pelajar"),
    ],
  },
  {
    patternKey: "bukan-janai",
    prompt: "Ayah saya bukan orang Jepang.",
    answer: "父は日本人じゃありません。",
    kana: "ちちはにほんじんじゃありません。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("日本人", "にほんじん", "orang Jepang"),
    ],
  },
  {
    patternKey: "bukan-janai",
    prompt: "Miller bukan orang Indonesia.",
    answer: "ミラーさんはインドネシア人じゃありません。",
    kana: "みらーさんはいんどねしあじんじゃありません。",
    keyVocab: [
      v("ミラーさん", "ミラーさん", "Miller"),
      v("インドネシア人", "インドネシアじん", "orang Indonesia"),
    ],
  },
  {
    patternKey: "bukan-janai",
    prompt: "Saya bukan orang Korea.",
    answer: "私は韓国人じゃありません。",
    kana: "わたしはかんこくじんじゃありません。",
    keyVocab: [
      v("韓国人", "かんこくじん", "orang Korea"),
      v("じゃありません", "じゃありません", "bukan"),
    ],
  },

  // Pola 2 — KB1 は KB2 ですか.
  {
    patternKey: "desu-ka",
    prompt: "Apakah Tuan Chen seorang dokter?",
    answer: "チェンさんは医者ですか。",
    kana: "ちぇんさんはいしゃですか。",
    keyVocab: [
      v("チェンさん", "チェンさん", "Tuan Chen"),
      v("医者", "いしゃ", "dokter"),
    ],
  },
  {
    patternKey: "desu-ka",
    prompt: "Apakah kamu orang Jepang? — Ya.",
    answer: "あなたは日本人ですか。はい、そうです。",
    kana: "あなたはにほんじんですか。はい、そうです。",
    keyVocab: [
      v("あなた", "あなた", "kamu"),
      v("日本人", "にほんじん", "orang Jepang"),
    ],
  },
  {
    patternKey: "desu-ka",
    prompt: "Apakah Miller seorang perawat?",
    answer: "ミラーさんは看護師ですか。",
    kana: "みらーさんはかんごしですか。",
    keyVocab: [
      v("ミラーさん", "ミラーさん", "Miller"),
      v("看護師", "かんごし", "perawat"),
    ],
  },
  {
    patternKey: "desu-ka",
    prompt: "Apakah ibu kamu seorang pegawai negeri?",
    answer: "お母さんは公務員ですか。",
    kana: "おかあさんはこうむいんですか。",
    keyVocab: [
      v("お母さん", "おかあさん", "ibu (sapaan)"),
      v("公務員", "こうむいん", "pegawai negeri"),
    ],
  },
  {
    patternKey: "desu-ka",
    prompt: "Apakah Santos seorang karyawan? — Bukan, dia bukan karyawan.",
    answer: "サントスさんは会社員ですか。いいえ、サントスさんは会社員ではありません。",
    kana: "さんとすさんはかいしゃいんですか。いいえ、さんとすさんはかいしゃいんではありません。",
    keyVocab: [
      v("サントスさん", "サントスさん", "Santos"),
      v("会社員", "かいしゃいん", "karyawan perusahaan"),
    ],
  },

  // Pola 3 — KB1 は KB2 の KB3 です (asal/afiliasi).
  {
    patternKey: "kb2-no-kb3",
    prompt: "Ibu saya dosen di universitas Waseda.",
    answer: "母は早稲田大学の先生です。",
    kana: "はははわせだだいがくのせんせいです。",
    keyVocab: [
      v("早稲田大学", "わせだだいがく", "Universitas Waseda"),
      v("先生", "せんせい", "dosen"),
    ],
  },
  {
    patternKey: "kb2-no-kb3",
    prompt: "Tuan Suzuki adalah staf di sebuah perusahaan.",
    answer: "鈴木さんは会社の社員です。",
    kana: "すずきさんはかいしゃのしゃいんです。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("社員", "しゃいん", "staf/karyawan"),
    ],
  },
  {
    patternKey: "kb2-no-kb3",
    prompt: "Saya mahasiswa fakultas teknik.",
    answer: "私は工学部の学生です。",
    kana: "わたしはこうがくぶのがくせいです。",
    keyVocab: [
      v("工学部", "こうがくぶ", "fakultas teknik"),
      v("学生", "がくせい", "mahasiswa"),
    ],
  },
  {
    patternKey: "kb2-no-kb3",
    prompt: "Tn. Tanaka adalah karyawan toko.",
    answer: "田中さんは店の社員です。",
    kana: "たなかさんはみせのしゃいんです。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("社員", "しゃいん", "karyawan"),
    ],
  },
  {
    patternKey: "kb2-no-kb3",
    prompt: "Kakak perempuan saya mahasiswa universitas di Jepang.",
    answer: "姉は日本の大学の学生です。",
    kana: "あねはにほんのだいがくのがくせいです。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("大学", "だいがく", "universitas"),
    ],
  },

  // Pola 4 — KB1 も KB2 です.
  {
    patternKey: "mo",
    prompt: "Kakak laki-laki saya juga orang Brasil.",
    answer: "兄もブラジル人です。",
    kana: "あにもぶらじるじんです。",
    keyVocab: [
      v("兄", "あに", "kakak laki-laki"),
      v("ブラジル人", "ブラジルじん", "orang Brasil"),
    ],
  },
  {
    patternKey: "mo",
    prompt: "Istri Tn. Tanaka juga guru.",
    answer: "田中さんの奥さんも先生です。",
    kana: "たなかさんのおくさんもせんせいです。",
    keyVocab: [
      v("奥さん", "おくさん", "istri (orang lain)"),
      v("先生", "せんせい", "guru"),
    ],
  },
  {
    patternKey: "mo",
    prompt: "Adik laki-laki saya juga pelajar.",
    answer: "弟も学生です。",
    kana: "おとうともがくせいです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("学生", "がくせい", "pelajar"),
    ],
  },
  {
    patternKey: "mo",
    prompt: "Miller adalah dosen. Santos juga dosen.",
    answer: "ミラーさんは先生です。サントスさんも先生です。",
    kana: "みらーさんはせんせいです。さんとすさんもせんせいです。",
    keyVocab: [
      v("先生", "せんせい", "dosen"),
      v("サントスさん", "サントスさん", "Santos"),
    ],
  },
  {
    patternKey: "mo",
    prompt: "Ayah saya juga pegawai negeri.",
    answer: "父も公務員です。",
    kana: "ちちもこうむいんです。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("公務員", "こうむいん", "pegawai negeri"),
    ],
  },

  // Pola 5 — KB1 は angka + 歳です／何歳ですか.
  {
    patternKey: "sai",
    prompt: "Adik laki-laki saya berumur dua belas tahun.",
    answer: "弟は十二歳です。",
    kana: "おとうとはじゅうにさいです。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("十二歳", "じゅうにさい", "dua belas tahun"),
    ],
  },
  {
    patternKey: "sai",
    prompt: "Berapa umur kakak perempuanmu?",
    answer: "姉は何歳ですか。",
    kana: "あねはなんさいですか。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("何歳", "なんさい", "berapa umur"),
    ],
  },
  {
    patternKey: "sai",
    prompt: "Kakek saya berumur tujuh puluh tahun.",
    answer: "祖父は七十歳です。",
    kana: "そふはななじゅっさいです。",
    keyVocab: [
      v("祖父", "そふ", "kakek"),
      v("七十歳", "ななじゅっさい", "tujuh puluh tahun"),
    ],
  },
  {
    patternKey: "sai",
    prompt: "Berapa umur istri Tn. Tanaka?",
    answer: "田中さんの奥さんは何歳ですか。",
    kana: "たなかさんのおくさんはなんさいですか。",
    keyVocab: [
      v("奥さん", "おくさん", "istri (orang lain)"),
      v("何歳", "なんさい", "berapa umur"),
    ],
  },
  {
    patternKey: "sai",
    prompt: "Anak itu berumur tiga tahun.",
    answer: "あの子は三歳です。",
    kana: "あのこはさんさいです。",
    keyVocab: [
      v("子", "こ", "anak"),
      v("三歳", "さんさい", "tiga tahun"),
    ],
  },
];

export { questions };