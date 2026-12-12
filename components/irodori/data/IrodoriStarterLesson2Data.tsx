import "server-only";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import type { IrodoriRating } from "@/lib/irodori-progress";



const yuiAndSota = [IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota];
const akikoAndKenji = [IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji];

const repeatConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。よくわかりません。</>,
    romaji: "Sumimasen. Yoku wakarimasen.",
    translation: "Maaf, saya kurang mengerti.",
    audioFileName: "irodori-starter-02-a01-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。</>,
    romaji: "Hai.",
    translation: "Ya.",
    audioFileName: "irodori-starter-02-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>もういちど、お願いします。</>,
    romaji: "Mou ichido, onegai shimasu.",
    translation: "Tolong ulangi sekali lagi.",
    audioFileName: "irodori-starter-02-a01-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。ゆっくり<ruby>言<rt>い</rt></ruby>います。</>,
    romaji: "Hai. Yukkuri iimasu.",
    translation: "Baik. Saya akan mengatakannya pelan-pelan.",
    audioFileName: "irodori-starter-02-a01-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>バスは３<ruby>時<rt>じ</rt></ruby>に<ruby>来<rt>き</rt></ruby>ます。</>,
    romaji: "Basu wa sanji ni kimasu.",
    translation: "Bus datang pukul tiga.",
    audioFileName: "irodori-starter-02-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>バスは３<ruby>時<rt>じ</rt></ruby>ですね。</>,
    romaji: "Basu wa sanji desu ne.",
    translation: "Bus-nya pukul tiga, ya.",
    audioFileName: "irodori-starter-02-a01-l06.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。わかりましたか？</>,
    romaji: "Hai. Wakarimashita ka?",
    translation: "Ya. Apakah sekarang sudah mengerti?",
    audioFileName: "irodori-starter-02-a01-l07.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、わかりました。</>,
    romaji: "Hai, wakarimashita.",
    translation: "Ya, saya mengerti.",
    audioFileName: "irodori-starter-02-a01-l08.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-02-a01-l09.mp3",
  },
];

const languageConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <><ruby>日本語<rt>にほんご</rt></ruby>、できますか？</>,
    romaji: "Nihongo, dekimasu ka?",
    translation: "Apakah kamu bisa berbahasa Jepang?",
    audioFileName: "irodori-starter-02-a02-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい、<ruby>少<rt>すこ</rt></ruby>しできます。</>,
    romaji: "Hai, sukoshi dekimasu.",
    translation: "Ya, bisa sedikit.",
    audioFileName: "irodori-starter-02-a02-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>英語<rt>えいご</rt></ruby>、できますか？</>,
    romaji: "Eigo, dekimasu ka?",
    translation: "Apakah kamu bisa berbahasa Inggris?",
    audioFileName: "irodori-starter-02-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、できます。</>,
    romaji: "Hai, dekimasu.",
    translation: "Ya, bisa.",
    audioFileName: "irodori-starter-02-a02-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>インドネシア<ruby>語<rt>ご</rt></ruby>、できますか？</>,
    romaji: "Indoneshia-go, dekimasu ka?",
    translation: "Apakah kamu bisa berbahasa Indonesia?",
    audioFileName: "irodori-starter-02-a02-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>いいえ、あまりできません。</>,
    romaji: "Iie, amari dekimasen.",
    translation: "Tidak, saya tidak begitu bisa.",
    audioFileName: "irodori-starter-02-a02-l06.mp3",
  },
];

const wordingConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>これは<ruby>日本語<rt>にほんご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と<ruby>言<rt>い</rt></ruby>いますか？</>,
    romaji: "Kore wa nihongo de nan to iimasu ka?",
    translation: "Apa bahasa Jepangnya ini?",
    audioFileName: "irodori-starter-02-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>「water」は<ruby>日本語<rt>にほんご</rt></ruby>で「<ruby>水<rt>みず</rt></ruby>」です。</>,
    romaji: "Water wa nihongo de mizu desu.",
    translation: "Kata “water” dalam bahasa Jepang adalah “mizu”.",
    audioFileName: "irodori-starter-02-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ああ、<ruby>水<rt>みず</rt></ruby>ですね。</>,
    romaji: "Aa, mizu desu ne.",
    translation: "Oh, mizu, ya.",
    audioFileName: "irodori-starter-02-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>では、「apple」は？</>,
    romaji: "De wa, apple wa?",
    translation: "Kalau begitu, bagaimana dengan “apple”?",
    audioFileName: "irodori-starter-02-a03-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>「apple」は<ruby>日本語<rt>にほんご</rt></ruby>で「りんご」です。</>,
    romaji: "Apple wa nihongo de ringo desu.",
    translation: "Kata “apple” dalam bahasa Jepang adalah “ringo”.",
    audioFileName: "irodori-starter-02-a03-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>りんご。わかりました。</>,
    romaji: "Ringo. Wakarimashita.",
    translation: "Ringo. Saya mengerti.",
    audioFileName: "irodori-starter-02-a03-l06.mp3",
  },
];

const situationQuestions = [
  {
    prompt: "Kamu ingin meminta teman mengulangi ucapannya karena belum paham. Ungkapan mana yang secara langsung meminta pengulangan?",
    options: ["もういちど、お願いします", "ゆっくり、お願いします", "はい、わかりました"],
    answer: "もういちど、お願いします",
    explanation: "もういちど berarti sekali lagi. Ungkapan ini meminta lawan bicara mengulangi ucapannya.",
  },
  {
    prompt: "Teman berbicara terlalu cepat. Kamu ingin ia berbicara lebih pelan. Apa yang kamu katakan?",
    options: ["もういちど、お願いします", "ゆっくり、お願いします", "はい、わかりました"],
    answer: "ゆっくり、お願いします",
    explanation: "ゆっくり berarti perlahan. Ungkapan ini meminta orang lain berbicara lebih pelan, bukan mengulangi seluruh ucapan.",
  },
  {
    prompt: "Seseorang bertanya apakah kamu bisa berbahasa Jepang. Kamu bisa sedikit. Apa jawaban yang paling sesuai?",
    options: ["はい、少しできます", "はい、できます", "いいえ、できません"],
    answer: "はい、少しできます",
    explanation: "少し berarti sedikit. Jawaban ini menyampaikan bahwa kamu bisa berbahasa Jepang, tetapi masih sedikit.",
  },
  {
    prompt: "Kamu ingin menanyakan apakah seseorang bisa berbahasa Inggris, bukan bahasa Jepang. Apa kalimatnya?",
    options: ["英語、できますか？", "日本語、できますか？", "英語で何と言いますか？"],
    answer: "英語、できますか？",
    explanation: "英語 berarti bahasa Inggris. 日本語 berarti bahasa Jepang, sedangkan 英語で何と言いますか menanyakan cara mengatakan sesuatu dalam bahasa Inggris.",
  },
  {
    prompt: "Kamu memegang sebuah benda dan ingin tahu cara menyebutnya dalam bahasa Jepang. Apa yang kamu tanyakan?",
    options: [
      "これは日本語で何と言いますか？",
      "これは何ですか？",
      "もういちど、お願いします",
    ],
    answer: "これは日本語で何と言いますか？",
    explanation: "これは日本語で何と言いますか？ menanyakan bagaimana mengatakan sesuatu dalam bahasa Jepang. これは何ですか？ hanya menanyakan benda itu apa.",
  },
  {
    prompt: "Teman menjawab bahwa kata “air” dalam bahasa Jepang adalah みず. Tulisan Jepang mana yang dimaksud?",
    options: ["水", "りんご", "ノート"],
    answer: "水",
    explanation: "水 dibaca みず, artinya air.",
  },
];



const canDos = [
  {
    id: "repeat",
    text: "Meminta lawan bicara mengulangi ucapan ketika belum paham.",
  },
  {
    id: "language",
    text: "Menjawab pertanyaan tentang kemampuan berbahasa Jepang dan menanyakan bahasa lain.",
  },
  {
    id: "wording",
    text: "Menanyakan cara mengatakan sesuatu dalam bahasa Jepang dan memahami jawabannya.",
  },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const katakanaWords = [
  { word: "コーヒー", romaji: "Koohii", meaning: "Kopi" },
  { word: "テレビ", romaji: "Terebi", meaning: "Televisi" },
  { word: "ノート", romaji: "Nooto", meaning: "Buku catatan" },
  { word: "バス", romaji: "Basu", meaning: "Bus" },
  { word: "ホテル", romaji: "Hoteru", meaning: "Hotel" },
  { word: "レストラン", romaji: "Resutoran", meaning: "Restoran" },
  { word: "コンビニ", romaji: "Konbini", meaning: "Toko serba ada / minimarket" },
  { word: "スマホ", romaji: "Sumaho", meaning: "Ponsel pintar (singkatan)" },
];



export const lessonData = {
  yuiAndSota,
  akikoAndKenji,
  repeatConversation,
  languageConversation,
  wordingConversation,
  situationQuestions,
  canDos,
  ratingOptions,
  katakanaWords,
};

export type IrodoriStarterLesson2Data = typeof lessonData;
