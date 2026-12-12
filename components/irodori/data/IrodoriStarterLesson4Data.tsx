import "server-only";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const familyConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>これは、<ruby>家族<rt>かぞく</rt></ruby>の<ruby>写真<rt>しゃしん</rt></ruby>です。</>,
    romaji: "Kore wa, kazoku no shashin desu.",
    translation: "Ini foto keluarga saya.",
    audioFileName: "irodori-starter-04-a01-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こちらは、どなたですか？</>,
    romaji: "Kochira wa, donata desu ka?",
    translation: "Siapa orang ini?",
    audioFileName: "irodori-starter-04-a01-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>父<rt>ちち</rt></ruby>と<ruby>母<rt>はは</rt></ruby>です。</>,
    romaji: "Chichi to haha desu.",
    translation: "Ayah dan ibu saya.",
    audioFileName: "irodori-starter-04-a01-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こちらの<ruby>人<rt>ひと</rt></ruby>は？</>,
    romaji: "Kochira no hito wa?",
    translation: "Kalau orang yang ini?",
    audioFileName: "irodori-starter-04-a01-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>妹<rt>いもうと</rt></ruby>です。<ruby>父<rt>ちち</rt></ruby>と<ruby>母<rt>はは</rt></ruby>と<ruby>妹<rt>いもうと</rt></ruby>です。</>,
    romaji: "Imouto desu. Chichi to haha to imouto desu.",
    translation: "Adik perempuan saya. Ini ayah, ibu, dan adik perempuan saya.",
    audioFileName: "irodori-starter-04-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。すてきな<ruby>写真<rt>しゃしん</rt></ruby>ですね。</>,
    romaji: "Sou desu ka. Sutekina shashin desu ne.",
    translation: "Oh, begitu. Foto yang bagus, ya.",
    audioFileName: "irodori-starter-04-a01-l06.mp3",
  },
];

const ageResidenceConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ミナさんは、<ruby>何歳<rt>なんさい</rt></ruby>ですか？</>,
    romaji: "Mina-san wa, nansai desu ka?",
    translation: "Mina, berapa usiamu?",
    audioFileName: "irodori-starter-04-a02-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>２５<ruby>歳<rt>さい</rt></ruby>です。</>,
    romaji: "Nijuu-go sai desu.",
    translation: "Saya berusia 25 tahun.",
    audioFileName: "irodori-starter-04-a02-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。どこに<ruby>住<rt>す</rt></ruby>んでいますか？</>,
    romaji: "Sou desu ka. Doko ni sunde imasu ka?",
    translation: "Oh, begitu. Kamu tinggal di mana?",
    audioFileName: "irodori-starter-04-a02-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>名古屋<rt>なごや</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます。</>,
    romaji: "Nagoya ni sunde imasu.",
    translation: "Saya tinggal di Nagoya.",
    audioFileName: "irodori-starter-04-a02-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ご<ruby>家族<rt>かぞく</rt></ruby>はどこに<ruby>住<rt>す</rt></ruby>んでいますか？</>,
    romaji: "Gokazoku wa doko ni sunde imasu ka?",
    translation: "Keluarga Anda tinggal di mana?",
    audioFileName: "irodori-starter-04-a02-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>家族<rt>かぞく</rt></ruby>は、インドネシアに<ruby>住<rt>す</rt></ruby>んでいます。</>,
    romaji: "Kazoku wa, Indonesia ni sunde imasu.",
    translation: "Keluarga saya tinggal di Indonesia.",
    audioFileName: "irodori-starter-04-a02-l06.mp3",
  },
];

const photoConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>これ、だれですか？</>,
    romaji: "Kore, dare desu ka?",
    translation: "Ini siapa?",
    audioFileName: "irodori-starter-04-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>私<rt>わたし</rt></ruby>の<ruby>母<rt>はは</rt></ruby>です。</>,
    romaji: "Watashi no haha desu.",
    translation: "Ini ibu saya.",
    audioFileName: "irodori-starter-04-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こちらは？</>,
    romaji: "Kochira wa?",
    translation: "Kalau yang ini?",
    audioFileName: "irodori-starter-04-a03-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>姉<rt>あね</rt></ruby>の<ruby>子<rt>こ</rt></ruby>どもです。</>,
    romaji: "Ane no kodomo desu.",
    translation: "Ini anak kakak perempuan saya.",
    audioFileName: "irodori-starter-04-a03-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>かわいいですね。</>,
    romaji: "Kawaii desu ne.",
    translation: "Lucu, ya.",
    audioFileName: "irodori-starter-04-a03-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい。それから、ペットのジョンです。</>,
    romaji: "Hai. Sorekara, petto no Jon desu.",
    translation: "Iya. Lalu, ini hewan peliharaan saya, John.",
    audioFileName: "irodori-starter-04-a03-l06.mp3",
  },
];

const canDos = [
  {
    id: "family",
    text: "Memahami siapa anggota keluarga ketika seseorang memperkenalkan keluarganya.",
  },
  {
    id: "age-residence",
    text: "Menanyakan dan menjawab pertanyaan sederhana tentang usia serta tempat tinggal.",
  },
  {
    id: "photo",
    text: "Menanyakan dan menjawab siapa orang atau hewan dalam sebuah foto.",
  },
  {
    id: "social-post",
    text: "Memahami topik unggahan singkat teman dengan bantuan foto.",
  },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const ageExamples = [
  { age: "1", reading: "いっさい", note: "issai" },
  { age: "2", reading: "にさい", note: "nisai" },
  { age: "3", reading: "さんさい", note: "sansai" },
  { age: "4", reading: "よんさい", note: "yonsai" },
  { age: "5", reading: "ごさい", note: "gosai" },
  { age: "6", reading: "ろくさい", note: "rokusai" },
  { age: "7", reading: "ななさい", note: "nanasai" },
  { age: "8", reading: "はっさい", note: "hassai" },
  { age: "9", reading: "きゅうさい", note: "kyuusai" },
  { age: "10", reading: "じゅっさい", note: "jussai" },
  { age: "18", reading: "じゅうはっさい", note: "juuhassai" },
  { age: "20", reading: "はたち", note: "hatachi" },
];

const quizQuestions: {
  prompt: string;
  term?: string;
  options: string[];
  answer: string;
  explanation: string;
}[] = [
  {
    prompt: "Dalam sebuah foto keluarga, seseorang memperkenalkan ayah dan ibunya. Kata penghubung apa yang berarti “dan”?",
    options: ["と", "の", "に"],
    answer: "と",
    explanation: "と menghubungkan dua kata benda, seperti ayah dan ibu.",
  },
  {
    prompt: "Ungkapan manakah yang berarti “adik perempuan saya”?",
    options: ["妹", "姉", "兄"],
    answer: "妹",
    explanation: "妹 dibaca imouto dan berarti adik perempuan.",
  },
  {
    prompt: "Seorang tokoh fiktif berusia 20 tahun. Bagaimana menyebut usianya?",
    options: ["二十歳（はたち）", "二十歳（にじゅっさい）", "二十日（はつか）"],
    answer: "二十歳（はたち）",
    explanation: "Usia 20 tahun memiliki bacaan khusus, yaitu はたち.",
  },
  {
    prompt: "Kamu ingin bertanya tempat tinggal seseorang. Kalimat mana yang tepat?",
    options: ["どこに住んでいますか？", "何歳ですか？", "これ、だれですか？"],
    answer: "どこに住んでいますか？",
    explanation: "Pilih pertanyaan yang menanyakan lokasi tempat tinggal.",
  },
  {
    prompt: "Kamu menjawab bahwa kamu tinggal di Nagoya. Pilih kalimat yang benar.",
    options: ["名古屋に住んでいます", "名古屋の住んでいます", "名古屋と住んでいます"],
    answer: "名古屋に住んでいます",
    explanation: "Gunakan partikel に setelah nama tempat untuk menyebut lokasi tinggal.",
  },
  {
    prompt: "Dalam sebuah foto, kamu ingin menyebut bahwa orang itu adalah ibumu. Pola mana yang tepat?",
    options: ["私の母です", "母と私ですか", "母に住んでいます"],
    answer: "私の母です",
    explanation: "の menghubungkan dua kata benda untuk menunjukkan hubungan atau kepemilikan.",
  },
  {
    prompt: "Ungkapan mana yang cocok untuk memperkenalkan hewan peliharaan bernama John?",
    options: ["ペットのジョンです", "ジョンに住んでいます", "ジョンは何歳ですか"],
    answer: "ペットのジョンです",
    explanation: "ペットのジョン berarti hewan peliharaan bernama John.",
  },
  {
    prompt: "Sebuah unggahan menampilkan sekelompok teman di tepi pantai. Apa topik utama unggahan itu?",
    options: ["Teman-teman di pantai", "Ulang tahun keluarga", "Foto hewan peliharaan"],
    answer: "Teman-teman di pantai",
    explanation: "Gunakan petunjuk gambar dan kalimat pendek untuk menemukan topik utama.",
  },
];







export const lessonData = {
  familyConversation,
  ageResidenceConversation,
  photoConversation,
  canDos,
  ratingOptions,
  ageExamples,
  quizQuestions,
};

export type IrodoriStarterLesson4Data = typeof lessonData;
