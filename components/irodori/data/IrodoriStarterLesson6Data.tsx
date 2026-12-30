import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const menuConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>このメニュー、<ruby>見<rt>み</rt></ruby>てもいいですか？</>,
    romaji: "Kono menyuu, mite mo ii desu ka?",
    translation: "Boleh saya melihat menu ini?",
    audioFileName: "irodori-starter-06-a01-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。どうぞ。</>,
    romaji: "Hai. Douzo.",
    translation: "Ya. Silakan.",
    audioFileName: "irodori-starter-06-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ハンバーガーのセットはありますか？</>,
    romaji: "Hanbaagaa no setto wa arimasu ka?",
    translation: "Apakah ada paket burger?",
    audioFileName: "irodori-starter-06-a01-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。ポテトとドリンクがつきます。</>,
    romaji: "Hai. Poteto to dorinku ga tsukimasu.",
    translation: "Ada. Paketnya termasuk kentang dan minuman.",
    audioFileName: "irodori-starter-06-a01-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>デザートもありますか？</>,
    romaji: "Dezaato mo arimasu ka?",
    translation: "Apakah ada hidangan penutup juga?",
    audioFileName: "irodori-starter-06-a01-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。アイスクリームとアップルパイがあります。</>,
    romaji: "Hai. Aisukuriimu to appurupai ga arimasu.",
    translation: "Ada. Tersedia es krim dan pai apel.",
    audioFileName: "irodori-starter-06-a01-l06.mp3",
  },
];

const fastFoodConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>いらっしゃいませ。ご<ruby>注文<rt>ちゅうもん</rt></ruby>は？</>,
    romaji: "Irasshaimase. Gochuumon wa?",
    translation: "Selamat datang. Mau pesan apa?",
    audioFileName: "irodori-starter-06-a02-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>チーズバーガーのセット、お<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Chiizubaagaa no setto, onegai shimasu.",
    translation: "Saya pesan paket burger keju.",
    audioFileName: "irodori-starter-06-a02-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ドリンクは<ruby>何<rt>なに</rt></ruby>になさいますか？</>,
    romaji: "Dorinku wa nani ni nasaimasu ka?",
    translation: "Untuk minumannya, pilih apa?",
    audioFileName: "irodori-starter-06-a02-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>オレンジジュースにします。</>,
    romaji: "Orenji juusu ni shimasu.",
    translation: "Saya pilih jus jeruk.",
    audioFileName: "irodori-starter-06-a02-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>こちらでおめしあがりですか？</>,
    romaji: "Kochira de omeshiagari desu ka?",
    translation: "Mau makan di sini?",
    audioFileName: "irodori-starter-06-a02-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>テイクアウトでお<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Teikuauto de onegai shimasu.",
    translation: "Dibungkus untuk dibawa pulang, ya.",
    audioFileName: "irodori-starter-06-a02-l06.mp3",
  },
];

const chooseMealConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ケンジさん、<ruby>何<rt>なに</rt></ruby>にしますか？</>,
    romaji: "Kenji-san, nani ni shimasu ka?",
    translation: "Kenji, mau pilih yang mana?",
    audioFileName: "irodori-starter-06-a03-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>うーん……。カレーにします。</>,
    romaji: "Uun... Karee ni shimasu.",
    translation: "Hmm… Saya pilih kare.",
    audioFileName: "irodori-starter-06-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ユイさんは？</>,
    romaji: "Yui-san wa?",
    translation: "Kalau Yui?",
    audioFileName: "irodori-starter-06-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>私<rt>わたし</rt></ruby>は、うどんにします。</>,
    romaji: "Watashi wa, udon ni shimasu.",
    translation: "Saya pilih udon.",
    audioFileName: "irodori-starter-06-a03-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>じゃあ、<ruby>私<rt>わたし</rt></ruby>はそばにします。</>,
    romaji: "Jaa, watashi wa soba ni shimasu.",
    translation: "Kalau begitu, saya pilih soba.",
    audioFileName: "irodori-starter-06-a03-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>いいですね。</>,
    romaji: "Ii desu ne.",
    translation: "Kedengarannya bagus.",
    audioFileName: "irodori-starter-06-a03-l06.mp3",
  },
];

const quantityConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。</>,
    romaji: "Sumimasen.",
    translation: "Permisi.",
    audioFileName: "irodori-starter-06-a04-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。</>,
    romaji: "Hai.",
    translation: "Ya, ada yang bisa dibantu?",
    audioFileName: "irodori-starter-06-a04-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>唐揚<rt>からあ</rt></ruby>げ、ふたつください。</>,
    romaji: "Karaage, futatsu kudasai.",
    translation: "Karaage dua porsi, tolong.",
    audioFileName: "irodori-starter-06-a04-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。</>,
    romaji: "Hai.",
    translation: "Baik.",
    audioFileName: "irodori-starter-06-a04-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>あと、<ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby>、ありますか？</>,
    romaji: "Ato, torizara, arimasu ka?",
    translation: "Lalu, apakah ada piring kecil?",
    audioFileName: "irodori-starter-06-a04-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい、お<ruby>持<rt>も</rt></ruby>ちします。</>,
    romaji: "Hai, omochi shimasu.",
    translation: "Baik, akan saya bawakan.",
    audioFileName: "irodori-starter-06-a04-l06.mp3",
  },
];

const canDos = [
  {
    id: "menu",
    text: "Membaca menu restoran cepat saji dan mengenali makanan, minuman, serta paket yang tersedia.",
  },
  {
    id: "fast-food-order",
    text: "Memesan makanan atau paket sederhana dan menjawab apakah makan di tempat atau dibawa pulang.",
  },
  {
    id: "choose-meal",
    text: "Menanyakan dan menjawab pilihan makanan ketika makan bersama orang lain.",
  },
  {
    id: "quantities-request",
    text: "Memesan beberapa porsi dan meminta barang tambahan seperti piring kecil atau sendok.",
  },
  {
    id: "restaurant-signs",
    text: "Mengenali jenis restoran dari tulisan atau papan nama di bagian depan.",
  },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const menuBurgers = [
  { jp: "ハンバーガー", reading: "hanbaagaa", meaning: "Burger", single: "¥210", set: "¥510", icon: "🍔" },
  { jp: "チーズバーガー", reading: "chiizubaagaa", meaning: "Burger keju", single: "¥260", set: "¥560", icon: "🧀" },
  { jp: "てりやきバーガー", reading: "teriyaki baagaa", meaning: "Burger teriyaki", single: "¥350", set: "¥650", icon: "🥬" },
  { jp: "フィッシュバーガー", reading: "fisshu baagaa", meaning: "Burger ikan", single: "¥310", set: "¥610", icon: "🐟" },
  { jp: "チキンバーガー", reading: "chikin baagaa", meaning: "Burger ayam", single: "¥310", set: "¥610", icon: "🍗" },
];

const sideMenu = [
  { jp: "フライドポテト", reading: "furaido poteto", meaning: "Kentang goreng", price: "S ¥180 · M ¥230 · L ¥260", icon: "🍟" },
  { jp: "サラダ", reading: "sarada", meaning: "Salad", price: "¥240", icon: "🥗" },
  { jp: "アップルパイ", reading: "appurupai", meaning: "Pai apel", price: "¥270", icon: "🥧" },
  { jp: "アイスクリーム", reading: "aisukuriimu", meaning: "Es krim", price: "¥260", icon: "🍦" },
];

const drinkMenu = [
  { jp: "オレンジジュース", reading: "orenji juusu", meaning: "Jus jeruk", price: "S ¥180 · M ¥230 · L ¥260", icon: "🧃" },
  { jp: "ウーロン茶", reading: "ウーロンちゃ · uuroncha", meaning: "Teh oolong", price: "S ¥180 · M ¥230 · L ¥260", icon: "🍵" },
  { jp: "ホットコーヒー", reading: "hotto koohii", meaning: "Kopi panas", price: "S ¥180 · M ¥230 · L ¥260", icon: "☕" },
  { jp: "アイスコーヒー", reading: "aisu koohii", meaning: "Kopi dingin", price: "S ¥180 · M ¥230 · L ¥260", icon: "🧋" },
  { jp: "水", reading: "みず · mizu", meaning: "Air putih", price: "無料 · gratis", icon: "💧" },
];

const mealChoices = [
  { jp: "カレー", reading: "karee", meaning: "Kare (kari khas Jepang)", icon: "🍛" },
  { jp: "うどん", reading: "udon", meaning: "Udon", icon: "🍜" },
  { jp: "そば", reading: "soba", meaning: "Soba", icon: "🥢" },
  { jp: "すし", reading: "sushi", meaning: "Sushi", icon: "🍣" },
];

const restaurantSigns = [
  { sign: "すし", reading: "sushi", meaning: "Restoran sushi", clue: "Ikan dan nasi", icon: "🍣" },
  { sign: "ラーメン", reading: "raamen", meaning: "Restoran ramen", clue: "Mi berkuah", icon: "🍜" },
  { sign: "カレー", reading: "karee", meaning: "Restoran kare", clue: "Nasi dengan saus kari", icon: "🍛" },
  { sign: "そば・うどん", reading: "soba · udon", meaning: "Restoran soba dan udon", clue: "Pilihan mi Jepang", icon: "🥢" },
  { sign: "焼肉", reading: "やきにく · yakiniku", meaning: "Restoran yakiniku", clue: "Daging panggang", icon: "🥩" },
  { sign: "パン", reading: "pan", meaning: "Toko roti", clue: "Roti dan pastry", icon: "🥐" },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: "Kamu membaca menu dan ingin membeli burger keju. Tulisan mana yang harus dicari?",
    options: [
      { key: "a", label: "チーズバーガー" },
      { key: "b", label: "フライドポテト" },
      { key: "c", label: "アップルパイ" },
    ],
    answer: "a",
    explanation: <>チーズバーガー berarti burger keju. フライドポテト adalah kentang goreng dan アップルパイ adalah pai apel.</>,
  },
  {
    prompt: "Kalimat mana yang paling tepat untuk memesan minuman dengan sopan?",
    options: [
      { key: "a", label: <>コーヒー、<ruby>好<rt>す</rt></ruby>きです。</> },
      { key: "b", label: <>コーヒー、お<ruby>願<rt>ねが</rt></ruby>いします。</> },
      { key: "c", label: <>コーヒー、どこですか？</> },
    ],
    answer: "b",
    explanation: <>Sebut nama pesanan, lalu tambahkan お願いします untuk meminta dengan sopan.</>,
  },
  {
    prompt: <>Apa arti 「テイクアウトでお<ruby>願<rt>ねが</rt></ruby>いします」?</>,
    options: [
      { key: "a", label: "Saya makan di sini." },
      { key: "b", label: "Saya ingin membatalkan pesanan." },
      { key: "c", label: "Tolong dibungkus untuk dibawa pulang." },
    ],
    answer: "c",
    explanation: <>テイクアウト berarti dibawa pulang. Untuk makan di tempat, kamu dapat mengatakan ここで.</>,
  },
  {
    prompt: <>Staf bertanya 「ドリンクは<ruby>何<rt>なに</rt></ruby>にしますか？」. Apa yang sedang ditanyakan?</>,
    options: [
      { key: "a", label: "Minuman apa yang kamu pilih?" },
      { key: "b", label: "Berapa harga minumannya?" },
      { key: "c", label: "Di mana tempat duduknya?" },
    ],
    answer: "a",
    explanation: <>「<ruby>何<rt>なに</rt></ruby>にしますか」 digunakan untuk menanyakan pilihan seseorang.</>,
  },
  {
    prompt: <>Lengkapi jawaban: 「<ruby>私<rt>わたし</rt></ruby>は、カレー＿＿します。」</>,
    options: [
      { key: "a", label: "を" },
      { key: "b", label: "に" },
      { key: "c", label: "で" },
    ],
    answer: "b",
    explanation: <>Pola Nにします menyatakan pilihan atau keputusan. カレーにします berarti memilih kari.</>,
  },
  {
    prompt: "Bagaimana mengatakan “dua porsi karaage, tolong”?",
    options: [
      { key: "a", label: <><ruby>唐揚<rt>からあ</rt></ruby>げ、ふたつください。</> },
      { key: "b", label: <>ふたつ、<ruby>唐揚<rt>からあ</rt></ruby>げください。</> },
      { key: "c", label: <><ruby>唐揚<rt>からあ</rt></ruby>げ、にこください。</> },
    ],
    answer: "a",
    explanation: <>Untuk menghitung benda atau porsi secara umum, gunakan ひとつ、ふたつ… dan sebutkan jumlah setelah nama benda.</>,
  },
  {
    prompt: "「みっつ」 berarti berapa?",
    options: [
      { key: "a", label: "Satu" },
      { key: "b", label: "Dua" },
      { key: "c", label: "Tiga" },
    ],
    answer: "c",
    explanation: <>みっつ adalah hitungan benda umum untuk tiga. Contohnya、りんごみっつ.</>,
  },
  {
    prompt: "Kamu ingin meminta piring kecil. Kalimat mana yang tepat?",
    options: [
      { key: "a", label: <><ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby>、ありますか？</> },
      { key: "b", label: <><ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby>、<ruby>食<rt>た</rt></ruby>べますか？</> },
      { key: "c", label: <><ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby>、<ruby>好<rt>す</rt></ruby>きですか？</> },
    ],
    answer: "a",
    explanation: <>Nはありますか digunakan untuk bertanya apakah suatu barang tersedia. Partikel は kadang dihilangkan dalam percakapan.</>,
  },
  {
    prompt: "Jika kamu melihat papan nama 「そば・うどん」, tempat apakah itu?",
    options: [
      { key: "a", label: "Toko roti" },
      { key: "b", label: "Restoran soba dan udon" },
      { key: "c", label: "Restoran sushi" },
    ],
    answer: "b",
    explanation: <>そば dan うどん adalah jenis mi Jepang. Papan itu menunjukkan restoran yang menyediakan keduanya.</>,
  },
  {
    prompt: <>Pada papan nama restoran tertulis 「<ruby>焼肉<rt>やきにく</rt></ruby>」. Makanan apa yang menjadi ciri tempat tersebut?</>,
    options: [
      { key: "a", label: "Daging panggang" },
      { key: "b", label: "Pai apel" },
      { key: "c", label: "Es krim" },
    ],
    answer: "a",
    explanation: <><ruby>焼肉<rt>やきにく</rt></ruby> berarti daging panggang.</>,
  },
];



export const lessonData = {
  menuConversation,
  fastFoodConversation,
  chooseMealConversation,
  quantityConversation,
  canDos,
  ratingOptions,
  menuBurgers,
  sideMenu,
  drinkMenu,
  mealChoices,
  restaurantSigns,
  quizQuestions,
};

export type IrodoriStarterLesson6Data = typeof lessonData;
