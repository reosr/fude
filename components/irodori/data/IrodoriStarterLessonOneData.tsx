import "server-only";

import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import type { IrodoriRating } from "@/lib/irodori-progress";

const speakers = [IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota];

const morningGreetings: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>おはようございます。</>,
    romaji: "Ohayou gozaimasu.",
    translation: "Selamat pagi (sopan).",
    audioFileName: "irodori-starter-01-a01-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>おはようございます。</>,
    romaji: "Ohayou gozaimasu.",
    translation: "Selamat pagi (sopan).",
    audioFileName: "irodori-starter-01-a01-l02.mp3",
  },
];

const casualMorningGreetings: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>おはよう。</>,
    romaji: "Ohayou.",
    translation: "Pagi! (akrab).",
    audioFileName: "irodori-starter-01-a01-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>おはよう。</>,
    romaji: "Ohayou.",
    translation: "Pagi! (akrab).",
    audioFileName: "irodori-starter-01-a01-l04.mp3",
  },
];

const daytimeGreetings: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>こんにちは。</>,
    romaji: "Konnichiwa.",
    translation: "Halo. / Selamat siang.",
    audioFileName: "irodori-starter-01-a01-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>こんにちは。</>,
    romaji: "Konnichiwa.",
    translation: "Halo. / Selamat siang.",
    audioFileName: "irodori-starter-01-a01-l06.mp3",
  },
];

const eveningGreetings: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>こんばんは。</>,
    romaji: "Konbanwa.",
    translation: "Selamat malam (sapaan saat bertemu).",
    audioFileName: "irodori-starter-01-a01-l07.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>こんばんは。</>,
    romaji: "Konbanwa.",
    translation: "Selamat malam (sapaan saat bertemu).",
    audioFileName: "irodori-starter-01-a01-l08.mp3",
  },
];

const leavingConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>お<ruby>先<rt>さき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します。</>,
    romaji: "Osaki ni shitsurei shimasu.",
    translation: "Permisi, saya pamit lebih dahulu.",
    audioFileName: "irodori-starter-01-a02-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>お<ruby>疲<rt>つか</rt></ruby>れさまでした。</>,
    romaji: "Otsukaresama deshita.",
    translation: "Terima kasih atas kerja keras hari ini.",
    audioFileName: "irodori-starter-01-a02-l02.mp3",
  },
];

const friendFarewellConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>じゃあ、また。</>,
    romaji: "Jaa, mata.",
    translation: "Kalau begitu, sampai jumpa lagi.",
    audioFileName: "irodori-starter-01-a02-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>またね。</>,
    romaji: "Mata ne.",
    translation: "Sampai jumpa, ya.",
    audioFileName: "irodori-starter-01-a02-l04.mp3",
  },
];

const nightFarewellConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>おやすみなさい。</>,
    romaji: "Oyasumi nasai.",
    translation: "Selamat malam (sebelum tidur).",
    audioFileName: "irodori-starter-01-a02-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>おやすみなさい。</>,
    romaji: "Oyasumi nasai.",
    translation: "Selamat tidur.",
    audioFileName: "irodori-starter-01-a02-l06.mp3",
  },
];

const thanksConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>これ、どうぞ。</>,
    romaji: "Kore, douzo.",
    translation: "Ini, silakan.",
    audioFileName: "irodori-starter-01-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>あ、ありがとうございます。</>,
    romaji: "A, arigatou gozaimasu.",
    translation: "Oh, terima kasih.",
    audioFileName: "irodori-starter-01-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いえいえ。</>,
    romaji: "Ie ie.",
    translation: "Tidak apa-apa. / Sama-sama.",
    audioFileName: "irodori-starter-01-a03-l03.mp3",
  },
];

const thanksWithSumimasenConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>どうぞ。</>,
    romaji: "Douzo.",
    translation: "Silakan.",
    audioFileName: "irodori-starter-01-a03-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>すみません。ありがとうございます。</>,
    romaji: "Sumimasen. Arigatou gozaimasu.",
    translation: "Wah, terima kasih. (Ungkapan sopan saat menerima bantuan.)",
    audioFileName: "irodori-starter-01-a03-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いえいえ。</>,
    romaji: "Ie ie.",
    translation: "Tidak apa-apa. / Sama-sama.",
    audioFileName: "irodori-starter-01-a03-l06.mp3",
  },
];

const apologyConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>あっ、すみません。</>,
    romaji: "A, sumimasen.",
    translation: "Ah, maaf.",
    audioFileName: "irodori-starter-01-a03-l07.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>大丈夫<rt>だいじょうぶ</rt></ruby>ですよ。</>,
    romaji: "Daijoubu desu yo.",
    translation: "Tidak apa-apa.",
    audioFileName: "irodori-starter-01-a03-l08.mp3",
  },
];

const casualApologyConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ごめんね。</>,
    romaji: "Gomen ne.",
    translation: "Maaf, ya. (Akrab.)",
    audioFileName: "irodori-starter-01-a03-l09.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ううん、<ruby>大丈夫<rt>だいじょうぶ</rt></ruby>。</>,
    romaji: "Uun, daijoubu.",
    translation: "Tidak, tidak apa-apa. (Akrab.)",
    audioFileName: "irodori-starter-01-a03-l10.mp3",
  },
];

const situationQuestions = [
  {
    prompt: "Pukul 07.30. Kamu bertemu guru di sekolah. Apa sapaan yang sesuai?",
    options: ["おはようございます", "こんにちは", "こんばんは"],
    answer: "おはようございます",
    explanation: "おはようございます adalah sapaan pagi yang sopan dan sesuai untuk guru.",
  },
  {
    prompt: "Pagi hari, kamu bertemu teman dekat. Apa yang bisa kamu ucapkan?",
    options: ["おやすみなさい", "おはよう", "お先に失礼します"],
    answer: "おはよう",
    explanation: "おはよう adalah bentuk akrab dari sapaan pagi.",
  },
  {
    prompt: "Pukul 14.00, kamu bertemu tetangga. Apa sapaannya?",
    options: ["こんばんは", "おはようございます", "こんにちは"],
    answer: "こんにちは",
    explanation: "こんにちは umum digunakan sebagai sapaan pada siang hari.",
  },
  {
    prompt: "Pukul 19.00, kamu bertemu kenalan di depan rumah. Apa sapaannya?",
    options: ["こんばんは", "おやすみなさい", "じゃあ、また"],
    answer: "こんばんは",
    explanation: "こんばんは digunakan saat bertemu seseorang pada malam hari. おやすみなさい diucapkan sebelum tidur.",
  },
  {
    prompt: "Kamu sudah selesai bekerja dan akan pulang lebih dulu daripada rekan kerja. Apa yang kamu katakan?",
    options: ["お疲れさまでした", "お先に失礼します", "おはようございます"],
    answer: "お先に失礼します",
    explanation: "Orang yang pulang lebih dahulu mengucapkan ungkapan pamit. Rekan yang masih bekerja biasanya membalas dengan ungkapan terima kasih atas kerja keras hari itu.",
  },
  {
    prompt: "Seorang tetangga menahan pintu agar kamu bisa lewat. Ungkapan sopan apa yang juga dapat menyampaikan terima kasih?",
    options: ["すみません", "おやすみなさい", "じゃあ、また"],
    answer: "すみません",
    explanation: "すみません dapat dipakai untuk menyampaikan terima kasih saat menerima bantuan kecil. Dalam situasi lain, ありがとうございます juga merupakan pilihan yang sopan.",
  },
  {
    prompt: "Kamu tidak sengaja menyenggol teman dekat. Ungkapan akrab apa yang bisa kamu gunakan untuk meminta maaf?",
    options: ["ごめんね", "こんばんは", "お先に失礼します"],
    answer: "ごめんね",
    explanation: "ごめんね adalah permintaan maaf yang akrab. Untuk orang yang belum dikenal atau situasi lebih sopan, gunakan すみません.",
  },
];



const stickerQuestions = [
  {
    sticker: "おはようございます",
    reading: "Ohayou gozaimasu",
    question: "Stiker ini paling sesuai dikirim ketika ...",
    options: [
      "Mengirim pesan pada pagi hari",
      "Akan tidur malam",
      "Mengucapkan selamat tinggal setelah bekerja",
    ],
    answer: "Mengirim pesan pada pagi hari",
    explanation: "おはようございます adalah sapaan sopan yang umum dipakai pada pagi hari.",
  },
  {
    sticker: "ありがとう",
    reading: "Arigatou",
    question: "Apa maksud stiker ini?",
    options: ["Maaf ya", "Terima kasih", "Sampai jumpa"],
    answer: "Terima kasih",
    explanation: "ありがとう adalah ungkapan terima kasih yang akrab.",
  },
  {
    sticker: "おやすみなさい",
    reading: "Oyasumi nasai",
    question: "Kapan stiker ini cocok dikirim?",
    options: [
      "Saat bertemu pada siang hari",
      "Saat akan tidur",
      "Saat menerima hadiah pada pagi hari",
    ],
    answer: "Saat akan tidur",
    explanation: "おやすみなさい adalah ucapan sebelum tidur atau selamat tidur.",
  },
  {
    sticker: "じゃあ、また",
    reading: "Jaa, mata",
    question: "Apa maksud pesan ini?",
    options: ["Sampai jumpa lagi", "Selamat pagi", "Terima kasih banyak"],
    answer: "Sampai jumpa lagi",
    explanation: "じゃあ、また adalah ungkapan perpisahan santai.",
  },
  {
    sticker: "すみません",
    reading: "Sumimasen",
    question: "Ungkapan ini dapat digunakan untuk ...",
    options: [
      "Meminta maaf atau menarik perhatian",
      "Mengucapkan selamat tidur",
      "Menyapa teman pada pagi hari",
    ],
    answer: "Meminta maaf atau menarik perhatian",
    explanation: "すみません dapat berarti maaf atau permisi, tergantung situasinya.",
  },
];

const vocabulary = [
  { jp: <>おはようございます</>, romaji: "Ohayou gozaimasu", meaning: "Selamat pagi (sopan)" },
  { jp: <>おはよう</>, romaji: "Ohayou", meaning: "Selamat pagi (akrab)" },
  { jp: <>こんにちは</>, romaji: "Konnichiwa", meaning: "Halo / selamat siang" },
  { jp: <>こんばんは</>, romaji: "Konbanwa", meaning: "Selamat malam (sapaan)" },
  { jp: <>じゃあ、また</>, romaji: "Jaa, mata", meaning: "Kalau begitu, sampai jumpa lagi" },
  { jp: <>またね</>, romaji: "Mata ne", meaning: "Sampai jumpa (akrab)" },
  { jp: <>おやすみなさい</>, romaji: "Oyasumi nasai", meaning: "Selamat tidur" },
  { jp: <>お<ruby>先<rt>さき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します</>, romaji: "Osaki ni shitsurei shimasu", meaning: "Permisi, saya pamit lebih dahulu" },
  { jp: <>お<ruby>疲<rt>つか</rt></ruby>れさまでした</>, romaji: "Otsukaresama deshita", meaning: "Terima kasih atas kerja keras hari ini" },
  { jp: <>ありがとうございます</>, romaji: "Arigatou gozaimasu", meaning: "Terima kasih (sopan)" },
  { jp: <>どうもありがとう</>, romaji: "Doumo arigatou", meaning: "Terima kasih banyak (akrab)" },
  { jp: <>すみません</>, romaji: "Sumimasen", meaning: "Maaf / permisi" },
  { jp: <>ごめんね</>, romaji: "Gomen ne", meaning: "Maaf ya (akrab)" },
  { jp: <>どうぞ</>, romaji: "Douzo", meaning: "Silakan / ini" },
  { jp: <>いえいえ</>, romaji: "Ie ie", meaning: "Tidak apa-apa / sama-sama" },
];

const canDos = [
  {
    id: "greetings",
    text: "Bertukar sapaan saat bertemu seseorang.",
  },
  {
    id: "leave-taking",
    text: "Berpamitan ketika akan meninggalkan tempat.",
  },
  {
    id: "thanks-apology",
    text: "Mengucapkan terima kasih atau meminta maaf.",
  },
  {
    id: "message-stickers",
    text: "Memahami pesan singkat seperti selamat pagi dan terima kasih.",
  },
];

const canDoRatingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const hiraganaWords = [
  { word: "おはよう", romaji: "Ohayou", meaning: "Selamat pagi (akrab)" },
  { word: "ありがとう", romaji: "Arigatou", meaning: "Terima kasih (akrab)" },
  { word: "ごめんね", romaji: "Gomen ne", meaning: "Maaf ya (akrab)" },
  { word: "またね", romaji: "Mata ne", meaning: "Sampai jumpa (akrab)" },
  { word: "こんにちは", romaji: "Konnichiwa", meaning: "Halo / selamat siang" },
  { word: "こんばんは", romaji: "Konbanwa", meaning: "Selamat malam (sapaan)" },
  { word: "おやすみなさい", romaji: "Oyasumi nasai", meaning: "Selamat tidur" },
];



export const lessonData = {
  speakers,
  morningGreetings,
  casualMorningGreetings,
  daytimeGreetings,
  eveningGreetings,
  leavingConversation,
  friendFarewellConversation,
  nightFarewellConversation,
  thanksConversation,
  thanksWithSumimasenConversation,
  apologyConversation,
  casualApologyConversation,
  situationQuestions,
  stickerQuestions,
  vocabulary,
  canDos,
  canDoRatingOptions,
  hiraganaWords,
};

export type IrodoriStarterLessonOneData = typeof lessonData;
