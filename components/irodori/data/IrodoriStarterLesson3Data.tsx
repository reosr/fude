import "server-only";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const introductionConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>はじめまして。ユイです。</>,
    romaji: "Hajimemashite. Yui desu.",
    translation: "Salam kenal. Saya Yui.",
    audioFileName: "irodori-starter-03-a01-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はじめまして。ソウタです。</>,
    romaji: "Hajimemashite. Souta desu.",
    translation: "Salam kenal. Saya Sota.",
    audioFileName: "irodori-starter-03-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>インドネシアから<ruby>来<rt>き</rt></ruby>ました。</>,
    romaji: "Indonesia kara kimashita.",
    translation: "Saya berasal dari Indonesia.",
    audioFileName: "irodori-starter-03-a01-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>そうですか。どうぞよろしくお<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Sou desu ka. Douzo yoroshiku onegai shimasu.",
    translation: "Oh, begitu. Senang berkenalan denganmu.",
    audioFileName: "irodori-starter-03-a01-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こちらこそ、よろしくお<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Kochira koso, yoroshiku onegai shimasu.",
    translation: "Saya juga senang berkenalan denganmu.",
    audioFileName: "irodori-starter-03-a01-l05.mp3",
  },
];

const originConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>お<ruby>名前<rt>なまえ</rt></ruby>は？</>,
    romaji: "Onamae wa?",
    translation: "Siapa nama Anda?",
    audioFileName: "irodori-starter-03-a03-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ケンジです。</>,
    romaji: "Kenji desu.",
    translation: "Saya Kenji.",
    audioFileName: "irodori-starter-03-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ご<ruby>出身<rt>しゅっしん</rt></ruby>はどちらですか？</>,
    romaji: "Goshusshin wa dochira desu ka?",
    translation: "Anda berasal dari mana?",
    audioFileName: "irodori-starter-03-a03-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>インドネシアのバンドンです。</>,
    romaji: "Indonesia no Bandon desu.",
    translation: "Saya dari Bandung, Indonesia.",
    audioFileName: "irodori-starter-03-a03-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。よろしくお<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Sou desu ka. Yoroshiku onegai shimasu.",
    translation: "Oh, begitu. Senang berkenalan dengan Anda.",
    audioFileName: "irodori-starter-03-a03-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>こちらこそ、よろしくお<ruby>願<rt>ねが</rt></ruby>いします。</>,
    romaji: "Kochira koso, yoroshiku onegai shimasu.",
    translation: "Saya juga senang berkenalan dengan Anda.",
    audioFileName: "irodori-starter-03-a03-l06.mp3",
  },
];

const canDos = [
  {
    id: "self-introduction",
    text: "Memperkenalkan diri secara sederhana, misalnya menyebutkan nama dan negara atau kota asal.",
  },
  {
    id: "name-tag",
    text: "Menulis nama dan negara asal pada kartu nama sederhana.",
  },
  {
    id: "asking-origin",
    text: "Menanyakan dan menjawab nama serta negara atau kota asal saat pertama kali bertemu.",
  },
  {
    id: "application-form",
    text: "Menulis nama lengkap, kewarganegaraan, dan tanggal lahir pada formulir sederhana.",
  },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const vocabulary = [
  { word: "私", reading: "わたし · Watashi", meaning: "Saya" },
  { word: "名前", reading: "なまえ · Namae", meaning: "Nama" },
  { word: "国", reading: "くに · Kuni", meaning: "Negara" },
  { word: "出身", reading: "しゅっしん · Shusshin", meaning: "Tempat asal" },
];

const quizQuestions: {
  prompt: string;
  term?: string;
  options: string[];
  answer: string;
  explanation: string;
}[] = [
  {
    prompt: "Kamu bertemu seseorang untuk pertama kali. Ungkapan pembuka mana yang sesuai?",
    options: ["はじめまして", "おやすみなさい", "じゃあ、また"],
    answer: "はじめまして",
    explanation: "はじめまして digunakan saat berkenalan untuk pertama kali.",
  },
  {
    prompt: "Kalimat mana yang bisa kamu gunakan untuk memperkenalkan namamu?",
    options: ["ユイです", "どうぞよろしくお願いします", "さようなら"],
    answer: "ユイです",
    explanation: "Pola sederhana untuk memperkenalkan nama adalah 「Nama + です」.",
  },
  {
    prompt: "Kamu berasal dari Indonesia. Ungkapan mana yang sesuai?",
    options: [
      "インドネシアから来ました",
      "インドネシア語ができます",
      "インドネシアですか？",
    ],
    answer: "インドネシアから来ました",
    explanation: "から来ました berarti datang dari. Ungkapan ini bisa digunakan untuk menyebut negara atau kota asal.",
  },
  {
    prompt: "Kamu ingin menanyakan asal seseorang. Pertanyaan mana yang paling sesuai?",
    options: [
      "ご出身はどちらですか？",
      "お名前は？",
      "ありがとうございます",
    ],
    answer: "ご出身はどちらですか？",
    explanation: "Ungkapan ini digunakan untuk menanyakan tempat asal seseorang dengan sopan.",
  },
  {
    prompt: "Pada kartu nama, kolom ini digunakan untuk menulis nama lengkap:",
    term: "氏名",
    options: ["Nama lengkap", "Negara asal", "Tanggal lahir"],
    answer: "Nama lengkap",
    explanation: "Kolom ini meminta nama lengkap.",
  },
  {
    prompt: "Pada formulir, kolom ini menanyakan kewarganegaraan:",
    term: "国籍",
    options: ["Nama lengkap", "Kewarganegaraan", "Tempat tinggal"],
    answer: "Kewarganegaraan",
    explanation: "Kolom ini meminta kewarganegaraan.",
  },
  {
    prompt: "Pada formulir, kolom ini meminta tanggal lahir:",
    term: "生年月日",
    options: ["Tanggal lahir", "Nama", "Negara asal"],
    answer: "Tanggal lahir",
    explanation: "Kolom ini meminta tanggal lahir.",
  },
];





export const lessonData = {
  introductionConversation,
  originConversation,
  canDos,
  ratingOptions,
  vocabulary,
  quizQuestions,
};

export type IrodoriStarterLesson3Data = typeof lessonData;
