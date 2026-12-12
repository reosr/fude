import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import type { IrodoriRating } from "@/lib/irodori-progress";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

const speakers = IRODORI_SPEAKERS;

const priceConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。これ、いくらですか？</>,
    romaji: "Sumimasen. Kore, ikura desu ka?",
    translation: "Permisi. Yang ini harganya berapa?",
    audioFileName: "irodori-starter-16-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>380<ruby>円<rt>えん</rt></ruby>です。</>,
    romaji: "Sanbyaku hachijuu en desu.",
    translation: "Harganya 380 yen.",
    audioFileName: "irodori-starter-16-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、これをください。</>,
    romaji: "Jaa, kore o kudasai.",
    translation: "Kalau begitu, saya beli yang ini.",
    audioFileName: "irodori-starter-16-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-16-a01-l04.mp3",
  },
];

const demonstrativeConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>すみません。あのノートはいくらですか？</>,
    romaji: "Sumimasen. Ano nooto wa ikura desu ka?",
    translation: "Permisi. Berapa harga buku catatan yang di sana?",
    audioFileName: "irodori-starter-16-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>あちらのノートですね。420<ruby>円<rt>えん</rt></ruby>です。</>,
    romaji: "Achira no nooto desu ne. Yonhyaku nijuu en desu.",
    translation: "Yang di sana, ya? Harganya 420 yen.",
    audioFileName: "irodori-starter-16-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>そのノートを見せてください。</>,
    romaji: "Sono nooto o misete kudasai.",
    translation: "Boleh saya lihat buku catatan itu?",
    audioFileName: "irodori-starter-16-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい。こちらです。どうぞ。</>,
    romaji: "Hai. Kochira desu. Douzo.",
    translation: "Baik. Ini, silakan.",
    audioFileName: "irodori-starter-16-a02-l04.mp3",
  },
];

const quantityConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>いらっしゃいませ。何にしますか？</>,
    romaji: "Irasshaimase. Nani ni shimasu ka?",
    translation: "Selamat datang. Mau pesan apa?",
    audioFileName: "irodori-starter-16-a03-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>メロンパンを3つと、クッキーを5<ruby>個<rt>こ</rt></ruby>ください。</>,
    romaji: "Meronpan o mittsu to, kukkii o goko kudasai.",
    translation: "Tolong tiga melon pan dan lima cookies.",
    audioFileName: "irodori-starter-16-a03-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。メロンパンが3つ、クッキーが5<ruby>個<rt>こ</rt></ruby>ですね。</>,
    romaji: "Hai. Meronpan ga mittsu, kukkii ga goko desu ne.",
    translation: "Baik. Tiga melon pan dan lima cookies, ya.",
    audioFileName: "irodori-starter-16-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>それから、チョコレートケーキとチーズケーキを2<ruby>個<rt>こ</rt></ruby>ずつお願いします。</>,
    romaji: "Sore kara, chokoreeto keeki to chiizu keeki o niko zutsu onegai shimasu.",
    translation: "Lalu, dua kue cokelat dan dua kue keju, ya.",
    audioFileName: "irodori-starter-16-a03-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>かしこまりました。</>,
    romaji: "Kashikomarimashita.",
    translation: "Baik.",
    audioFileName: "irodori-starter-16-a03-l05.mp3",
  },
];

const checkoutConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>こちら、<ruby>温<rt>あたた</rt></ruby>めますか？</>,
    romaji: "Kochira, atatamemasu ka?",
    translation: "Mau dihangatkan?",
    audioFileName: "irodori-starter-16-a04-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい、お願いします。</>,
    romaji: "Hai, onegai shimasu.",
    translation: "Ya, tolong hangatkan.",
    audioFileName: "irodori-starter-16-a04-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>おはしは、おつけしますか？</>,
    romaji: "Ohashi wa, otsuke shimasu ka?",
    translation: "Perlu sumpit?",
    audioFileName: "irodori-starter-16-a04-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。1<ruby>膳<rt>ぜん</rt></ruby>お願いします。</>,
    romaji: "Hai. Ichi-zen onegai shimasu.",
    translation: "Ya, satu pasang.",
    audioFileName: "irodori-starter-16-a04-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>袋<rt>ふくろ</rt></ruby>は、どうしますか？</>,
    romaji: "Fukuro wa, dou shimasu ka?",
    translation: "Bagaimana dengan kantong belanja?",
    audioFileName: "irodori-starter-16-a04-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>だいじょうぶです。カードでお願いします。</>,
    romaji: "Daijoubu desu. Kaado de onegai shimasu.",
    translation: "Tidak perlu, terima kasih. Saya bayar dengan kartu.",
    audioFileName: "irodori-starter-16-a04-l06.mp3",
  },
];

const discountConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>このシャツ、<ruby>安<rt>やす</rt></ruby>くなっていますね。</>,
    romaji: "Kono shatsu, yasuku natte imasu ne.",
    translation: "Kemeja ini sedang didiskon, ya.",
    audioFileName: "irodori-starter-16-a05-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。2,000<ruby>円<rt>えん</rt></ruby>から20％<ruby>引<rt>び</rt></ruby>きです。</>,
    romaji: "Hai. Nisen-en kara nijuppaasento-biki desu.",
    translation: "Ya. Diskon 20 persen dari harga 2.000 yen.",
    audioFileName: "irodori-starter-16-a05-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、1,600<ruby>円<rt>えん</rt></ruby>ですね。</>,
    romaji: "Jaa, sen roppyaku en desu ne.",
    translation: "Kalau begitu, harganya 1.600 yen, ya.",
    audioFileName: "irodori-starter-16-a05-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そうです。レジでお<ruby>支払<rt>しはら</rt></ruby>いください。</>,
    romaji: "Sou desu. Reji de oshiharai kudasai.",
    translation: "Betul. Silakan bayar di kasir.",
    audioFileName: "irodori-starter-16-a05-l04.mp3",
  },
];

const canDos = [
  { id: "understand-prices", text: "Mendengarkan harga suatu produk dan memahami jumlah uang yang disebutkan." },
  { id: "ask-product-price", text: "Menanyakan harga barang kepada staf toko dan memahami jawabannya." },
  { id: "say-quantity", text: "Menyebutkan jumlah atau takaran barang yang ingin dibeli." },
  { id: "answer-checkout", text: "Menjawab pertanyaan staf di kasir, seperti perlu tidaknya makanan dihangatkan, alat makan, atau kantong." },
  { id: "read-discounts", text: "Membaca tanda diskon di toko dan memahami harga setelah potongan." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

const practiceTasks: Task[] = [
  {
    prompt: <>Bagaimana menanyakan harga barang yang sedang kamu pegang?</>,
    options: [
      { key: "a", label: "これ、いくらですか？" },
      { key: "b", label: "それ、どこですか？" },
      { key: "c", label: "あれ、なんですか？" },
    ],
    answer: "a",
    explanation: <>「これ、いくらですか？」 berarti berapa harga barang yang dekat dengan pembicara.</>,
  },
  {
    prompt: <>Barang berada dekat lawan bicara. Kata tunjuk yang tepat adalah …</>,
    options: [
      { key: "a", label: "これ" },
      { key: "b", label: "それ" },
      { key: "c", label: "あれ" },
    ],
    answer: "b",
    explanation: <>それ digunakan untuk benda yang dekat dengan lawan bicara. これ dekat dengan pembicara, sedangkan あれ jauh dari keduanya.</>,
  },
  {
    prompt: <>Bagaimana mengatakan membeli tiga melon pan?</>,
    options: [
      { key: "a", label: "メロンパンを三つください。" },
      { key: "b", label: "メロンパンを三人ください。" },
      { key: "c", label: "メロンパンを三階ください。" },
    ],
    answer: "a",
    explanation: <>Bentuk hitungan umum adalah 「みっつ」 untuk tiga buah: メロンパンを三つください.</>,
  },
  {
    prompt: <>Apa arti 「2個ずつ」?</>,
    options: [
      { key: "a", label: "Dua barang semuanya" },
      { key: "b", label: "Dua untuk masing-masing jenis" },
      { key: "c", label: "Dua jenis barang saja" },
    ],
    answer: "b",
    explanation: <>ずつ menunjukkan jumlah yang sama untuk setiap jenis barang: dua masing-masing.</>,
  },
  {
    prompt: <>Staf bertanya 「袋はどうしますか？」. Kamu tidak memerlukan kantong. Apa jawaban yang sesuai?</>,
    options: [
      { key: "a", label: "だいじょうぶです。" },
      { key: "b", label: "温めてください。" },
      { key: "c", label: "いくらですか？" },
    ],
    answer: "a",
    explanation: <>だいじょうぶです dapat digunakan untuk menolak tawaran dengan sopan, misalnya kantong yang tidak diperlukan.</>,
  },
  {
    prompt: <>Harga awal 500 yen mendapat diskon 20%. Berapa harga setelah diskon?</>,
    options: [
      { key: "a", label: "400円" },
      { key: "b", label: "450円" },
      { key: "c", label: "480円" },
    ],
    answer: "a",
    explanation: <>20% dari 500 yen adalah 100 yen. Harga setelah potongan: 500 − 100 = 400 yen.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Bacaan yang benar untuk 300円 adalah …</>,
    options: [
      { key: "a", label: "さんひゃくえん" },
      { key: "b", label: "さんびゃくえん" },
      { key: "c", label: "さんぜんえん" },
    ],
    answer: "b",
    explanation: <>300 dibaca さんびゃく, sehingga 300円 adalah さんびゃくえん.</>,
  },
  {
    prompt: <>Bacaan yang benar untuk 800円 adalah …</>,
    options: [
      { key: "a", label: "はっぴゃくえん" },
      { key: "b", label: "はちひゃくえん" },
      { key: "c", label: "はっせんえん" },
    ],
    answer: "a",
    explanation: <>800 dibaca はっぴゃく.</>,
  },
  {
    prompt: <>Bagaimana mengatakan 3.000 yen?</>,
    options: [
      { key: "a", label: "さんびゃくえん" },
      { key: "b", label: "さんぜんえん" },
      { key: "c", label: "さんまんえん" },
    ],
    answer: "b",
    explanation: <>3.000 dibaca さんぜん. Perhatikan bunyi khusus pada angka 3.000.</>,
  },
  {
    prompt: <>Bentuk kata tunjuk yang benar sebelum kata benda adalah …</>,
    options: [
      { key: "a", label: "これノート" },
      { key: "b", label: "このノート" },
      { key: "c", label: "このはノート" },
    ],
    answer: "b",
    explanation: <>Sebelum kata benda gunakan この, その, atau あの: このノート, そのシャツ, あのバッグ.</>,
  },
  {
    prompt: <>Jika ingin meminta dua buah buku catatan, pilihan yang tepat adalah …</>,
    options: [
      { key: "a", label: "ノートを二つください。" },
      { key: "b", label: "ノートを二人ください。" },
      { key: "c", label: "ノートを二階ください。" },
    ],
    answer: "a",
    explanation: <>二つ dibaca ふたつ dan dapat dipakai sebagai hitungan umum untuk dua benda.</>,
  },
  {
    prompt: <>Manakah hitungan 個 yang benar untuk enam buah?</>,
    options: [
      { key: "a", label: "ろくこ" },
      { key: "b", label: "ろっこ" },
      { key: "c", label: "むっつ" },
    ],
    answer: "b",
    explanation: <>6個 dibaca ろっこ. むっつ adalah bentuk hitungan umum dengan つ.</>,
  },
  {
    prompt: <>Apa arti 「2,000円から10％引き」?</>,
    options: [
      { key: "a", label: "Harga 2.000 yen ditambah 10 yen" },
      { key: "b", label: "Diskon 10 persen dari 2.000 yen" },
      { key: "c", label: "Harga menjadi 10.000 yen" },
    ],
    answer: "b",
    explanation: <>10％引き berarti potongan 10 persen dari harga yang tertera.</>,
  },
  {
    prompt: <>Harga 800 yen mendapat potongan 100 yen. Berapa harga akhirnya?</>,
    options: [
      { key: "a", label: "900円" },
      { key: "b", label: "700円" },
      { key: "c", label: "80円" },
    ],
    answer: "b",
    explanation: <>800 − 100 = 700 yen. Tanda 100円引き berarti dikurangi 100 yen.</>,
  },
  {
    prompt: <>Kasir bertanya 「こちら、温めますか？」. Apa yang sedang ditanyakan?</>,
    options: [
      { key: "a", label: "Apakah barang ini ingin dihangatkan?" },
      { key: "b", label: "Apakah barang ini ingin dibungkus?" },
      { key: "c", label: "Apakah barang ini ingin dikembalikan?" },
    ],
    answer: "a",
    explanation: <>温めますか menanyakan apakah makanan ingin dihangatkan.</>,
  },
  {
    prompt: <>Apa arti 「半額」 pada papan diskon?</>,
    options: [
      { key: "a", label: "Diskon 10 persen" },
      { key: "b", label: "Harga setengah dari harga awal" },
      { key: "c", label: "Semua barang seharga 100 yen" },
    ],
    answer: "b",
    explanation: <>半額 berarti setengah harga, atau diskon 50 persen.</>,
  },
];

const currencyWords = [
  ["1円", "いちえん · ichien", "1 yen"],
  ["5円", "ごえん · goen", "5 yen"],
  ["10円", "じゅうえん · juu en", "10 yen"],
  ["50円", "ごじゅうえん · gojuu en", "50 yen"],
  ["100円", "ひゃくえん · hyaku en", "100 yen"],
  ["500円", "ごひゃくえん · gohyaku en", "500 yen"],
  ["1,000円", "せんえん · sen en", "1.000 yen"],
  ["5,000円", "ごせんえん · gosen en", "5.000 yen"],
  ["10,000円", "いちまんえん · ichiman en", "10.000 yen"],
];

const numberWords = [
  ["100", "ひゃく · hyaku"],
  ["200", "にひゃく · nihyaku"],
  ["300", "さんびゃく · sanbyaku"],
  ["400", "よんひゃく · yonhyaku"],
  ["500", "ごひゃく · gohyaku"],
  ["600", "ろっぴゃく · roppyaku"],
  ["700", "ななひゃく · nanahyaku"],
  ["800", "はっぴゃく · happyaku"],
  ["900", "きゅうひゃく · kyuuhyaku"],
  ["1,000", "せん · sen"],
  ["2,000", "にせん · nisen"],
  ["3,000", "さんぜん · sanzen"],
  ["4,000", "よんせん · yonsen"],
  ["5,000", "ごせん · gosen"],
  ["6,000", "ろくせん · rokusen"],
  ["7,000", "ななせん · nanasen"],
  ["8,000", "はっせん · hassen"],
  ["9,000", "きゅうせん · kyuusen"],
  ["10,000", "いちまん · ichiman"],
];

const counterWords = [
  ["1つ", "ひとつ · hitotsu"],
  ["2つ", "ふたつ · futatsu"],
  ["3つ", "みっつ · mittsu"],
  ["4つ", "よっつ · yottsu"],
  ["5つ", "いつつ · itsutsu"],
  ["6つ", "むっつ · muttsu"],
  ["7つ", "ななつ · nanatsu"],
  ["8つ", "やっつ · yattsu"],
  ["9つ", "ここのつ · kokonotsu"],
  ["10", "とお · too"],
];

const itemWords = [
  ["ノート", "nooto", "Buku catatan"],
  ["シャツ", "shatsu", "Kemeja"],
  ["バッグ", "baggu", "Tas"],
  ["カレンダー", "karendaa", "Kalender"],
  ["お菓子", "おかし · okashi", "Camilan"],
  ["ケーキ", "keeki", "Kue"],
  ["メロンパン", "meronpan", "Melon pan (roti manis khas Jepang)"],
  ["クッキー", "kukkii", "Cookies"],
  ["お弁当", "おべんとう · obentou", "Bento (bekal khas Jepang)"],
  ["おはし", "ohashi", "Sumpit"],
  ["袋", "ふくろ · fukuro", "Kantong"],
  ["値段", "ねだん · nedan", "Harga"],
];

const discountSigns = [
  { id: "twenty", title: "Kemeja", original: 2000, sign: "20％引き", result: 1600, explanation: "Potongan 20% = 400 yen." },
  { id: "yen", title: "Buku catatan", original: 800, sign: "100円引き", result: 700, explanation: "Harga dikurangi 100 yen." },
  { id: "half", title: "Kotak bekal", original: 600, sign: "半額", result: 300, explanation: "Setengah dari 600 yen." },
  { id: "fixed", title: "Camilan", original: 150, sign: "50円均一", result: 50, explanation: "Semua barang pada rak ini seharga 50 yen." },
];



export const lessonData = {
  speakers,
  priceConversation,
  demonstrativeConversation,
  quantityConversation,
  checkoutConversation,
  discountConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  currencyWords,
  numberWords,
  counterWords,
  itemWords,
  discountSigns,
};

export type IrodoriStarterLesson16Data = typeof lessonData;
