// Skenario latihan terjemahan bab 14 (bentuk te: permintaan dan bantuan).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 14,
  level: "N5",
  title: "Bentuk Te: Permintaan dan Bantuan",
  patterns: [
    { key: "te-kei", label: "Bentuk て（て形）", grammarIndex: 0 },
    { key: "te-kudasai", label: "Vてください", grammarIndex: 1 },
    { key: "mashou-ka", label: "Vましょうか（menawarkan bantuan）", grammarIndex: 2 },
    { key: "te-imasu-progress", label: "Vています（sedang berlangsung）", grammarIndex: 3 },
    { key: "kata-cara", label: "Pengayaan: V方（かた）", grammarIndex: 4 },
    { key: "te-kudasaimasenka", label: "Pengayaan: Vてくださいませんか", grammarIndex: 5 },
  ],
};

const questions = [
  // Pola 0 — Bentuk て.
  {
    patternKey: "te-kei",
    prompt: "Kalimat て dari 作ります (membuat).",
    answer: "作って。",
    kana: "つくって。",
    keyVocab: [
      v("作ります", "つくります", "membuat"),
      v("作って", "つくって", "bentuk て dari 作ります"),
    ],
  },
  {
    patternKey: "te-kei",
    prompt: "Bentuk sambung て untuk 読みます (membaca).",
    answer: "読んで。",
    kana: "よんで。",
    keyVocab: [
      v("読みます", "よみます", "membaca"),
      v("読んで", "よんで", "bentuk て dari 読みます"),
    ],
  },
  {
    patternKey: "te-kei",
    prompt: "Tolong ubah 急ぎます (bergegas) ke て.",
    answer: "急いで。",
    kana: "いそいで。",
    keyVocab: [
      v("急ぎます", "いそぎます", "bergegas"),
      v("急いで", "いそいで", "bentuk て dari 急ぎます"),
    ],
  },
  {
    patternKey: "te-kei",
    prompt: "Bentuk て dari 消します (mematikan).",
    answer: "消して。",
    kana: "けして。",
    keyVocab: [
      v("消します", "けします", "mematikan"),
      v("消して", "けして", "bentuk て dari 消します"),
    ],
  },
  {
    patternKey: "te-kei",
    prompt: "Apa bentuk て dari 開けます (membuka)?",
    answer: "開けて。",
    kana: "あけて。",
    keyVocab: [
      v("開けます", "あけます", "membuka"),
      v("開けて", "あけて", "bentuk て dari 開けます"),
    ],
  },

  // Pola 1 — Vてください.
  {
    patternKey: "te-kudasai",
    prompt: "Tolong buka kotak ini.",
    answer: "この箱を開けてください。",
    kana: "このはこをあけてください。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("開けます", "あけます", "membuka"),
    ],
  },
  {
    patternKey: "te-kudasai",
    prompt: "Tolong tulis alamat dan nomor telepon di sini.",
    answer: "ここに住所と電話番号を書いてください。",
    kana: "ここにじゅうしょとでんわばんごうをかいてください。",
    keyVocab: [
      v("住所", "じゅうしょ", "alamat"),
      v("電話番号", "でんわばんごう", "nomor telepon"),
      v("書きます", "かきます", "menulis"),
    ],
  },
  {
    patternKey: "te-kudasai",
    prompt: "Tolong ambilkan garam.",
    answer: "塩を取ってください。",
    kana: "しおをとってください。",
    keyVocab: [
      v("塩", "しお", "garam"),
      v("取ります", "とります", "mengambil"),
    ],
  },
  {
    patternKey: "te-kudasai",
    prompt: "Tolong tunggu sedikit lagi.",
    answer: "もう少し待ってください。",
    kana: "もうすこしまってください。",
    keyVocab: [
      v("もう少し", "もうすこし", "sedikit lagi"),
      v("待ちます", "まちます", "menunggu"),
    ],
  },
  {
    patternKey: "te-kudasai",
    prompt: "Tolong matikan AC.",
    answer: "エアコンを消してください。",
    kana: "えあこんをけしてください。",
    keyVocab: [
      v("エアコン", "エアコン", "AC"),
      v("消します", "けします", "mematikan"),
    ],
  },

  // Pola 2 — Vましょうか (menawarkan bantuan).
  {
    patternKey: "mashou-ka",
    prompt: "Mau saya cuci piringnya?",
    answer: "お皿を洗いましょうか。",
    kana: "おさらをあらいましょうか。",
    keyVocab: [
      v("お皿", "おさら", "piring"),
      v("洗います", "あらいます", "mencuci"),
    ],
  },
  {
    patternKey: "mashou-ka",
    prompt: "Mau saya fotokopi dokumen ini?",
    answer: "この書類をコピーしましょうか。",
    kana: "このしょるいをこぴーしましょうか。",
    keyVocab: [
      v("書類", "しょるい", "dokumen"),
      v("コピー", "コピー", "fotokopi"),
    ],
  },
  {
    patternKey: "mashou-ka",
    prompt: "Mau saya panggilkan taksi?",
    answer: "タクシーを呼びましょうか。",
    kana: "たくしーをよびましょうか。",
    keyVocab: [
      v("タクシー", "タクシー", "taksi"),
      v("呼びます", "よびます", "memanggil"),
    ],
  },
  {
    patternKey: "mashou-ka",
    prompt: "Mau saya fotokan?",
    answer: "写真を撮りましょうか。",
    kana: "しゃしんをとりましょうか。",
    keyVocab: [
      v("写真", "しゃしん", "foto"),
      v("撮ります", "とります", "memotret"),
    ],
  },
  {
    patternKey: "mashou-ka",
    prompt: "Mau saya siapkan teh?",
    answer: "お茶を用意しましょうか。",
    kana: "おちゃをよういしましょうか。",
    keyVocab: [
      v("お茶", "おちゃ", "teh"),
      v("用意", "ようい", "persiapan"),
    ],
  },

  // Pola 3 — Vています (sedang berlangsung).
  {
    patternKey: "te-imasu-progress",
    prompt: "Ayah sekarang sedang mandi.",
    answer: "父は今、風呂に入っています。",
    kana: "ちちはいま、ふろにはいっています。",
    keyVocab: [
      v("父", "ちち", "ayah"),
      v("今", "いま", "sekarang"),
      v("風呂", "ふろ", "bak mandi/mandi"),
    ],
  },
  {
    patternKey: "te-imasu-progress",
    prompt: "Saya sedang mendengarkan musik di kamar.",
    answer: "私は部屋で音楽を聞いています。",
    kana: "わたしはへやでおんがくをきいています。",
    keyVocab: [
      v("部屋", "へや", "kamar"),
      v("音楽", "おんがく", "musik"),
      v("聞きます", "ききます", "mendengarkan"),
    ],
  },
  {
    patternKey: "te-imasu-progress",
    prompt: "Adik perempuan saya sedang mengerjakan PR.",
    answer: "妹は宿題をしています。",
    kana: "いもうとはしゅくだいをしています。",
    keyVocab: [
      v("妹", "いもうと", "adik perempuan"),
      v("宿題", "しゅくだい", "PR"),
    ],
  },
  {
    patternKey: "te-imasu-progress",
    prompt: "Adik laki-laki saya sekarang sedang mandi.",
    answer: "弟は今シャワーを浴びています。",
    kana: "おとうとはいましゃわーをあびています。",
    keyVocab: [
      v("弟", "おとうと", "adik laki-laki"),
      v("今", "いま", "sekarang"),
      v("シャワー", "シャワー", "shower/mandi"),
      v("浴びます", "あびます", "mandi/menyiram tubuh"),
    ],
  },
  {
    patternKey: "te-imasu-progress",
    prompt: "Dia sedang mengemudikan mobil.",
    answer: "彼は車を運転しています。",
    kana: "かれはくるまをうんてんしています。",
    keyVocab: [
      v("彼", "かれ", "dia"),
      v("車", "くるま", "mobil"),
      v("運転", "うんてん", "mengemudi"),
    ],
  },

  // Pola 4 — V方 (cara melakukan sesuatu).
  {
    patternKey: "kata-cara",
    prompt: "Saya ingin tahu cara memakai mesin ini.",
    answer: "この機械の使い方を教えてください。",
    kana: "このきかいのつかいかたをおしえてください。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("使い方", "つかいかた", "cara menggunakan"),
      v("教えます", "おしえます", "mengajarkan"),
    ],
  },
  {
    patternKey: "kata-cara",
    prompt: "Apakah kamu tahu cara makan ikan ini?",
    answer: "この魚の食べ方を知っていますか。",
    kana: "このさかなのたべかたをしっていますか。",
    keyVocab: [
      v("魚", "さかな", "ikan"),
      v("食べ方", "たべかた", "cara makan"),
    ],
  },
  {
    patternKey: "kata-cara",
    prompt: "Saya tidak tahu cara menghabiskan hari libur.",
    answer: "休みの日の過ごし方が分かりません。",
    kana: "やすみのひのすごしかたがわかりません。",
    keyVocab: [
      v("休みの日", "やすみのひ", "hari libur"),
      v("過ごし方", "すごしかた", "cara menghabiskan waktu"),
      v("分かります", "わかります", "mengerti"),
    ],
  },
  {
    patternKey: "kata-cara",
    prompt: "Tolong ajari saya cara memesan di toko ini.",
    answer: "この店の予約の仕方を教えてください。",
    kana: "このみせのよやくのしかたをおしえてください。",
    keyVocab: [
      v("予約", "よやく", "reservasi/pemesanan"),
      v("仕方", "しかた", "cara"),
    ],
  },
  {
    patternKey: "kata-cara",
    prompt: "Saya tidak tahu cara menghafal kosakata baru.",
    answer: "新しい単語の覚え方が分かりません。",
    kana: "あたらしいたんごのおぼえかたがわかりません。",
    keyVocab: [
      v("新しい", "あたらしい", "baru"),
      v("単語", "たんご", "kosakata"),
      v("覚え方", "おぼえかた", "cara menghafal"),
    ],
  },

  // Pola 5 — Vてくださいませんか.
  {
    patternKey: "te-kudasaimasenka",
    prompt: "Bisakah Anda menerjemahkan kalimat ini ke bahasa Inggris?",
    answer: "この文を英語に訳してくださいませんか。",
    kana: "このぶんをえいごにやくしてくださいませんか。",
    keyVocab: [
      v("文", "ぶん", "kalimat"),
      v("英語", "えいご", "bahasa Inggris"),
      v("訳します", "やくします", "menerjemahkan"),
    ],
  },
  {
    patternKey: "te-kudasaimasenka",
    prompt: "Bisakah Anda memberitahukan arti kata ini?",
    answer: "この単語の意味を教えてくださいませんか。",
    kana: "このたんごのいみをおしえてくださいませんか。",
    keyVocab: [
      v("単語", "たんご", "kata/kosakata"),
      v("意味", "いみ", "arti"),
      v("教えます", "おしえます", "memberitahukan"),
    ],
  },
  {
    patternKey: "te-kudasaimasenka",
    prompt: "Bisakah Anda membawakan kotak ini?",
    answer: "この箱を持ってくださいませんか。",
    kana: "このはこをもってくださいませんか。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("持ちます", "もちます", "membawa"),
    ],
  },
  {
    patternKey: "te-kudasaimasenka",
    prompt: "Bisakah Anda duduk di sini?",
    answer: "こちらに座ってくださいませんか。",
    kana: "こちらにすわってくださいませんか。",
    keyVocab: [
      v("こちら", "こちら", "sini (sopan)"),
      v("座ります", "すわります", "duduk"),
    ],
  },
  {
    patternKey: "te-kudasaimasenka",
    prompt: "Bisakah Anda menggambarkan peta sampai toko ini?",
    answer: "この店までの地図を書いてくださいませんか。",
    kana: "このみせまでのちずをかいてくださいませんか。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("地図", "ちず", "peta"),
      v("書きます", "かきます", "menulis/menggambar"),
    ],
  },
];

export { questions };