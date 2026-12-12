import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const favoriteFoodConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>ユイさん、<ruby>魚<rt>さかな</rt></ruby>は<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Yui-san, sakana wa suki desu ka?",
    translation: "Yui, apakah kamu suka ikan?",
    audioFileName: "irodori-starter-05-a01-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Hai, suki desu.",
    translation: "Ya, saya suka.",
    audioFileName: "irodori-starter-05-a01-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>じゃあ、<ruby>肉<rt>にく</rt></ruby>は？</>,
    romaji: "Jaa, niku wa?",
    translation: "Kalau daging?",
    audioFileName: "irodori-starter-05-a01-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>肉<rt>にく</rt></ruby>も<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Niku mo suki desu.",
    translation: "Saya juga suka daging.",
    audioFileName: "irodori-starter-05-a01-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>野菜<rt>やさい</rt></ruby>は<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Yasai wa suki desu ka?",
    translation: "Apakah kamu suka sayuran?",
    audioFileName: "irodori-starter-05-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>野菜<rt>やさい</rt></ruby>は、あまり<ruby>好<rt>す</rt></ruby>きじゃないです。</>,
    romaji: "Yasai wa, amari suki janai desu.",
    translation: "Saya tidak terlalu suka sayuran.",
    audioFileName: "irodori-starter-05-a01-l06.mp3",
  },
];

const japaneseFoodConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <><ruby>日本<rt>にほん</rt></ruby>の<ruby>食べ物<rt>たべもの</rt></ruby>、<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Nihon no tabemono, nani ga suki desu ka?",
    translation: "Makanan Jepang apa yang kamu suka?",
    audioFileName: "irodori-starter-05-a02-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>うどんが<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Udon ga suki desu.",
    translation: "Saya suka udon.",
    audioFileName: "irodori-starter-05-a02-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そばは？</>,
    romaji: "Soba wa?",
    translation: "Kalau soba?",
    audioFileName: "irodori-starter-05-a02-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そばも<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Soba mo suki desu.",
    translation: "Saya juga suka soba.",
    audioFileName: "irodori-starter-05-a02-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>納豆<rt>なっとう</rt></ruby>は、だいじょうぶですか？</>,
    romaji: "Nattou wa, daijoubu desu ka?",
    translation: "Kamu tidak keberatan makan natto?",
    audioFileName: "irodori-starter-05-a02-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>あ、<ruby>納豆<rt>なっとう</rt></ruby>は、ちょっと……。</>,
    romaji: "A, nattou wa, chotto...",
    translation: "Ah, kalau natto, sepertinya saya kurang cocok…",
    audioFileName: "irodori-starter-05-a02-l06.mp3",
  },
];

const drinkConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ソウタさん、お<ruby>茶<rt>ちゃ</rt></ruby>、<ruby>飲<rt>の</rt></ruby>みますか？</>,
    romaji: "Souta-san, ocha, nomimasu ka?",
    translation: "Sota, mau minum teh?",
    audioFileName: "irodori-starter-05-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>いえ、けっこうです。</>,
    romaji: "Ie, kekkou desu.",
    translation: "Tidak, terima kasih.",
    audioFileName: "irodori-starter-05-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、<ruby>何<rt>なに</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みますか？</>,
    romaji: "Jaa, nani o nomimasu ka?",
    translation: "Kalau begitu, kamu mau minum apa?",
    audioFileName: "irodori-starter-05-a03-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>水<rt>みず</rt></ruby>、お<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Mizu, onegai shimasu.",
    translation: "Air putih, tolong.",
    audioFileName: "irodori-starter-05-a03-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、どうぞ。</>,
    romaji: "Hai, douzo.",
    translation: "Silakan.",
    audioFileName: "irodori-starter-05-a03-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-05-a03-l06.mp3",
  },
];

const breakfastConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ケンジさん、<ruby>朝ご飯<rt>あさごはん</rt></ruby>、いつも<ruby>何<rt>なに</rt></ruby>を<ruby>食<rt>た</rt></ruby>べますか？</>,
    romaji: "Kenji-san, asagohan, itsumo nani o tabemasu ka?",
    translation: "Kenji, biasanya kamu makan apa untuk sarapan?",
    audioFileName: "irodori-starter-05-a04-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>パンと<ruby>卵<rt>たまご</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。</>,
    romaji: "Pan to tamago o tabemasu.",
    translation: "Saya makan roti dan telur.",
    audioFileName: "irodori-starter-05-a04-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>も<ruby>飲<rt>の</rt></ruby>みますか？</>,
    romaji: "Gyuunyuu mo nomimasu ka?",
    translation: "Apakah kamu juga minum susu?",
    audioFileName: "irodori-starter-05-a04-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>をよく<ruby>飲<rt>の</rt></ruby>みます。</>,
    romaji: "Hai. Gyuunyuu o yoku nomimasu.",
    translation: "Ya. Saya sering minum susu.",
    audioFileName: "irodori-starter-05-a04-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>ご飯<rt>ごはん</rt></ruby>は<ruby>食<rt>た</rt></ruby>べますか？</>,
    romaji: "Gohan wa tabemasu ka?",
    translation: "Apakah kamu makan nasi?",
    audioFileName: "irodori-starter-05-a04-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>ご飯<rt>ごはん</rt></ruby>は、あまり<ruby>食<rt>た</rt></ruby>べません。</>,
    romaji: "Gohan wa, amari tabemasen.",
    translation: "Saya tidak terlalu sering makan nasi.",
    audioFileName: "irodori-starter-05-a04-l06.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。<ruby>果物<rt>くだもの</rt></ruby>は？</>,
    romaji: "Sou desu ka. Kudamono wa?",
    translation: "Oh, begitu. Kalau buah?",
    audioFileName: "irodori-starter-05-a04-l07.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>果物<rt>くだもの</rt></ruby>もよく<ruby>食<rt>た</rt></ruby>べます。</>,
    romaji: "Kudamono mo yoku tabemasu.",
    translation: "Saya juga sering makan buah.",
    audioFileName: "irodori-starter-05-a04-l08.mp3",
  },
];

const canDos = [
  {
    id: "likes",
    text: "Menjawab pertanyaan sederhana tentang makanan yang disukai dan tidak disukai.",
  },
  {
    id: "japanese-food",
    text: "Menanyakan dan menjawab makanan Jepang yang disukai, termasuk menolak dengan halus.",
  },
  {
    id: "drink-offer",
    text: "Merespons tawaran minuman, menerima, menolak dengan sopan, atau memilih minuman.",
  },
  {
    id: "breakfast",
    text: "Menanyakan dan menjawab makanan serta minuman yang biasa dikonsumsi saat sarapan.",
  },
  {
    id: "food-post",
    text: "Memahami dan menulis keterangan singkat untuk unggahan tentang makanan.",
  },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: <>Kalimat 「<ruby>魚<rt>さかな</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです」 memiliki arti…</>,
    options: [
      { key: "a", label: "Saya suka ikan." },
      { key: "b", label: "Saya makan ikan." },
      { key: "c", label: "Saya tidak suka ikan." },
    ],
    answer: "a",
    explanation: <><ruby>好<rt>す</rt></ruby>きです berarti suka. Untuk menyatakan hal yang disukai, gunakan partikel が.</>,
  },
  {
    prompt: "Kalimat mana yang menyatakan “Saya tidak suka daging”?",
    options: [
      { key: "a", label: <><ruby>肉<rt>にく</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです。</> },
      { key: "b", label: <><ruby>肉<rt>にく</rt></ruby>は<ruby>好<rt>す</rt></ruby>きじゃないです。</> },
      { key: "c", label: <><ruby>肉<rt>にく</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。</> },
    ],
    answer: "b",
    explanation: <><ruby>肉<rt>にく</rt></ruby>は<ruby>好<rt>す</rt></ruby>きじゃないです menyatakan tidak suka daging.</>,
  },
  {
    prompt: "Saat ingin menyampaikan bahwa kamu kurang menyukai natto dengan halus, ungkapan mana yang cocok?",
    options: [
      { key: "a", label: <><ruby>納豆<rt>なっとう</rt></ruby>は、ちょっと……。</> },
      { key: "b", label: <><ruby>納豆<rt>なっとう</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。</> },
      { key: "c", label: <><ruby>納豆<rt>なっとう</rt></ruby>が<ruby>大<rt>おお</rt></ruby>きいです。</> },
    ],
    answer: "a",
    explanation: <>「Nは、ちょっと…」 adalah cara halus untuk menyampaikan bahwa sesuatu kurang cocok atau tidak disukai.</>,
  },
  {
    prompt: "Seseorang menawarkan teh. Bagaimana cara menerima tawaran dengan sopan?",
    options: [
      { key: "a", label: <>いえ、けっこうです。</> },
      { key: "b", label: <>はい、お<ruby>願<rt>ねが</rt></ruby>いします。</> },
      { key: "c", label: <>なんですか？</> },
    ],
    answer: "b",
    explanation: <>はい、<ruby>お願い<rt>おねが</rt></ruby> berarti “Ya, boleh/terima kasih”.</>,
  },
  {
    prompt: "Bagaimana cara menolak tawaran minuman dengan sopan?",
    options: [
      { key: "a", label: <>ありがとうございます。</> },
      { key: "b", label: <>はい、どうぞ。</> },
      { key: "c", label: <>いえ、けっこうです。</> },
    ],
    answer: "c",
    explanation: <>いえ、けっこうです berarti “Tidak, terima kasih” saat menolak tawaran.</>,
  },
  {
    prompt: <>Lengkapi kalimat: 「<ruby>水<rt>みず</rt></ruby>＿＿<ruby>飲<rt>の</rt></ruby>みます。」 Partikel yang tepat adalah…</>,
    options: [
      { key: "a", label: "が" },
      { key: "b", label: "を" },
      { key: "c", label: "に" },
    ],
    answer: "b",
    explanation: <>Partikel を menandai objek dari kata kerja. <ruby>水<rt>みず</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます berarti minum air.</>,
  },
  {
    prompt: <>「よく<ruby>食<rt>た</rt></ruby>べます」 menunjukkan kebiasaan yang bagaimana?</>,
    options: [
      { key: "a", label: "Sering makan." },
      { key: "b", label: "Tidak pernah makan." },
      { key: "c", label: "Jarang makan." },
    ],
    answer: "a",
    explanation: <>よく berarti sering. Kata ini diletakkan sebelum kata kerja.</>,
  },
  {
    prompt: <>「<ruby>朝ご飯<rt>あさごはん</rt></ruby>は、あまり<ruby>食<rt>た</rt></ruby>べません」 memiliki arti…</>,
    options: [
      { key: "a", label: "Saya selalu sarapan." },
      { key: "b", label: "Saya tidak terlalu sering makan sarapan." },
      { key: "c", label: "Saya suka sarapan." },
    ],
    answer: "b",
    explanation: <>あまり biasanya dipakai bersama bentuk negatif, seperti <ruby>食<rt>た</rt></ruby>べません, untuk menyatakan “tidak terlalu sering”.</>,
  },
  {
    prompt: <>Kanji 「<ruby>水<rt>みず</rt></ruby>」 dibaca dan berarti…</>,
    options: [
      { key: "a", label: "みず — air" },
      { key: "b", label: "たべます — makan" },
      { key: "c", label: "のみます — minum" },
    ],
    answer: "a",
    explanation: <><ruby>水<rt>みず</rt></ruby> dibaca mizu dan berarti air.</>,
  },
  {
    prompt: <>Kamu membaca unggahan: 「パンと<ruby>卵<rt>たまご</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。」 Apa yang dilakukan penulis?</>,
    options: [
      { key: "a", label: "Makan roti dan telur, lalu minum susu." },
      { key: "b", label: "Makan ikan dan minum teh." },
      { key: "c", label: "Tidak sarapan." },
    ],
    answer: "a",
    explanation: <>パンと<ruby>卵<rt>たまご</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます berarti makan roti dan telur. <ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます berarti minum susu.</>,
  },
];

const favoriteFoods = [
  { jp: <ruby>魚<rt>さかな</rt></ruby>, reading: "sakana", meaning: "Ikan", icon: "🐟" },
  { jp: <ruby>肉<rt>にく</rt></ruby>, reading: "niku", meaning: "Daging", icon: "🍗" },
  { jp: <ruby>野菜<rt>やさい</rt></ruby>, reading: "yasai", meaning: "Sayuran", icon: "🥬" },
  { jp: <ruby>果物<rt>くだもの</rt></ruby>, reading: "kudamono", meaning: "Buah-buahan", icon: "🍎" },
  { jp: "パン", reading: "pan", meaning: "Roti", icon: "🍞" },
  { jp: <ruby>卵<rt>たまご</rt></ruby>, reading: "tamago", meaning: "Telur", icon: "🥚" },
];

const japaneseFoods = [
  { jp: "うどん", reading: "udon", meaning: "Udon (mi tebal khas Jepang)", icon: "🍜" },
  { jp: "そば", reading: "soba", meaning: "Soba (mi khas Jepang)", icon: "🥢" },
  { jp: "すし", reading: "sushi", meaning: "Sushi (nasi berbumbu cuka dengan aneka lauk)", icon: "🍣" },
  { jp: <><ruby>天<rt>てん</rt></ruby>ぷら</>, reading: "tenpura", meaning: "Tempura (makanan berbalut tepung yang digoreng)", icon: "🍤" },
  { jp: "ラーメン", reading: "raamen", meaning: "Ramen (mi berkuah khas Jepang)", icon: "🍥" },
  { jp: "カレー", reading: "karee", meaning: "Kare (kari khas Jepang)", icon: "🍛" },
  { jp: <ruby>納豆<rt>なっとう</rt></ruby>, reading: "nattou", meaning: "Natto (kedelai fermentasi khas Jepang)", icon: "🫘" },
  { jp: <ruby>梅干し<rt>うめぼし</rt></ruby>, reading: "umeboshi", meaning: "Umeboshi (buah ume yang diasinkan dan bercita rasa asam)", icon: "🍑" },
];

const drinks = [
  { jp: <ruby>水<rt>みず</rt></ruby>, reading: "みず · mizu", meaning: "Air putih", icon: "💧" },
  { jp: <><ruby>お茶<rt>おちゃ</rt></ruby></>, reading: "おちゃ · ocha", meaning: "Teh", icon: "🍵" },
  { jp: "コーヒー", reading: "koohii", meaning: "Kopi", icon: "☕" },
  { jp: <ruby>紅茶<rt>こうちゃ</rt></ruby>, reading: "こうちゃ · koucha", meaning: "Teh hitam", icon: "🫖" },
  { jp: "ジュース", reading: "juusu", meaning: "Jus", icon: "🧃" },
];

const breakfastFoods = [
  { jp: <ruby>ご飯<rt>ごはん</rt></ruby>, reading: "ごはん · gohan", meaning: "Nasi", icon: "🍚" },
  { jp: "パン", reading: "pan", meaning: "Roti", icon: "🍞" },
  { jp: <ruby>卵<rt>たまご</rt></ruby>, reading: "たまご · tamago", meaning: "Telur", icon: "🥚" },
  { jp: "ヨーグルト", reading: "yooguruto", meaning: "Yoghurt", icon: "🥣" },
  { jp: <ruby>果物<rt>くだもの</rt></ruby>, reading: "くだもの · kudamono", meaning: "Buah", icon: "🍎" },
  { jp: "サラダ", reading: "sarada", meaning: "Salad", icon: "🥗" },
  { jp: <>みそ<ruby>汁<rt>しる</rt></ruby></>, reading: "みそしる · misoshiru", meaning: "Sup miso", icon: "🍲" },
  { jp: <ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>, reading: "ぎゅうにゅう · gyuunyuu", meaning: "Susu", icon: "🥛" },
];



export const lessonData = {
  favoriteFoodConversation,
  japaneseFoodConversation,
  drinkConversation,
  breakfastConversation,
  canDos,
  ratingOptions,
  quizQuestions,
  favoriteFoods,
  japaneseFoods,
  drinks,
  breakfastFoods,
};

export type IrodoriStarterLesson5Data = typeof lessonData;
