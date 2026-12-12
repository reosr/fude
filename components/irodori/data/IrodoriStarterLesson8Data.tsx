import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const workplaceTourConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>こちらへどうぞ。<ruby>部屋<rt>へや</rt></ruby>を<ruby>案内<rt>あんない</rt></ruby>します。</>,
    romaji: "Kochira e douzo. Heya o annai shimasu.",
    translation: "Silakan lewat sini. Saya akan mengajak Anda melihat-lihat ruangan.",
    audioFileName: "irodori-starter-08-a01-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-08-a01-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ここは<ruby>会議室<rt>かいぎしつ</rt></ruby>です。ここで<ruby>会議<rt>かいぎ</rt></ruby>をします。</>,
    romaji: "Koko wa kaigishitsu desu. Koko de kaigi o shimasu.",
    translation: "Ini ruang rapat. Rapat dilakukan di sini.",
    audioFileName: "irodori-starter-08-a01-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>あちらは<ruby>何<rt>なん</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>ですか？</>,
    romaji: "Achira wa nan no heya desu ka?",
    translation: "Ruangan yang di sana itu ruangan apa?",
    audioFileName: "irodori-starter-08-a01-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>あそこは<ruby>休憩室<rt>きゅうけいしつ</rt></ruby>です。ここで<ruby>休<rt>やす</rt></ruby>みます。</>,
    romaji: "Asoko wa kyuukeishitsu desu. Koko de yasumimasu.",
    translation: "Itu ruang istirahat. Kita beristirahat di sini.",
    audioFileName: "irodori-starter-08-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>わかりました。ありがとうございます。</>,
    romaji: "Wakarimashita. Arigatou gozaimasu.",
    translation: "Saya mengerti. Terima kasih.",
    audioFileName: "irodori-starter-08-a01-l06.mp3",
  },
];

const personLocationConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。<ruby>山田<rt>やまだ</rt></ruby>さんは、どこにいますか？</>,
    romaji: "Sumimasen. Yamada-san wa, doko ni imasu ka?",
    translation: "Permisi. Yamada ada di mana?",
    audioFileName: "irodori-starter-08-a02-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>食堂<rt>しょくどう</rt></ruby>にいますよ。</>,
    romaji: "Shokudou ni imasu yo.",
    translation: "Ada di kantin.",
    audioFileName: "irodori-starter-08-a02-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>佐藤<rt>さとう</rt></ruby>さんは、いますか？</>,
    romaji: "Satou-san wa, imasu ka?",
    translation: "Apakah Sato ada?",
    audioFileName: "irodori-starter-08-a02-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>すみません。<ruby>今<rt>いま</rt></ruby>、いません。たぶん<ruby>会議室<rt>かいぎしつ</rt></ruby>です。</>,
    romaji: "Sumimasen. Ima, imasen. Tabun kaigishitsu desu.",
    translation: "Maaf, beliau sedang tidak ada di sini. Mungkin ada di ruang rapat.",
    audioFileName: "irodori-starter-08-a02-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。ありがとうございます。</>,
    romaji: "Sou desu ka. Arigatou gozaimasu.",
    translation: "Begitu ya. Terima kasih.",
    audioFileName: "irodori-starter-08-a02-l05.mp3",
  },
];

const equipmentLocationConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>あのう、はさみはどこにありますか？</>,
    romaji: "Anou, hasami wa doko ni arimasu ka?",
    translation: "Permisi, gunting ada di mana?",
    audioFileName: "irodori-starter-08-a03-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ここにあります。<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>です。</>,
    romaji: "Koko ni arimasu. Tsukue no ue desu.",
    translation: "Ada di sini. Di atas meja.",
    audioFileName: "irodori-starter-08-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>のりは、どこですか？</>,
    romaji: "Nori wa, doko desu ka?",
    translation: "Kalau lem, ada di mana?",
    audioFileName: "irodori-starter-08-a03-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>しの<ruby>中<rt>なか</rt></ruby>にあります。</>,
    romaji: "Hikidashi no naka ni arimasu.",
    translation: "Ada di dalam laci.",
    audioFileName: "irodori-starter-08-a03-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ごみ<ruby>箱<rt>ばこ</rt></ruby>は、どこですか？</>,
    romaji: "Gomibako wa, doko desu ka?",
    translation: "Tempat sampah ada di mana?",
    audioFileName: "irodori-starter-08-a03-l05.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>あそこです。<ruby>机<rt>つくえ</rt></ruby>の<ruby>下<rt>した</rt></ruby>にあります。</>,
    romaji: "Asoko desu. Tsukue no shita ni arimasu.",
    translation: "Di sana. Ada di bawah meja.",
    audioFileName: "irodori-starter-08-a03-l06.mp3",
  },
];

const roomSignConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>この<ruby>表示<rt>ひょうじ</rt></ruby>は、<ruby>何<rt>なん</rt></ruby>ですか？</>,
    romaji: "Kono hyouji wa, nan desu ka?",
    translation: "Tulisan penanda ini artinya apa?",
    audioFileName: "irodori-starter-08-a04-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>「<ruby>事務室<rt>じむしつ</rt></ruby>」です。</>,
    romaji: "Jimushitsu desu.",
    translation: "Itu “ruang kantor”.",
    audioFileName: "irodori-starter-08-a04-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ここで<ruby>何<rt>なに</rt></ruby>をしますか？</>,
    romaji: "Koko de nani o shimasu ka?",
    translation: "Apa yang dilakukan di sini?",
    audioFileName: "irodori-starter-08-a04-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ここで<ruby>仕事<rt>しごと</rt></ruby>をします。</>,
    romaji: "Koko de shigoto o shimasu.",
    translation: "Orang bekerja di sini.",
    audioFileName: "irodori-starter-08-a04-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>わかりました。ありがとうございます。</>,
    romaji: "Wakarimashita. Arigatou gozaimasu.",
    translation: "Saya mengerti. Terima kasih.",
    audioFileName: "irodori-starter-08-a04-l05.mp3",
  },
];

const canDos = [
  { id: "workplace-tour", text: "Memahami penjelasan sederhana ketika diajak melihat ruangan di tempat kerja." },
  { id: "person-location", text: "Menanyakan dan menjawab lokasi seseorang di dalam gedung." },
  { id: "equipment-location", text: "Menanyakan dan menjawab lokasi barang atau perlengkapan." },
  { id: "room-signs", text: "Mengenali nama ruangan dari papan atau tanda di pintu masuk." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const workplaceRooms = [
  { jp: <ruby>会議室<rt>かいぎしつ</rt></ruby>, reading: "kaigishitsu", meaning: "Ruang rapat", icon: "🗣️", activity: <>ここで<ruby>会議<rt>かいぎ</rt></ruby>をします。</> },
  { jp: <ruby>食堂<rt>しょくどう</rt></ruby>, reading: "shokudou", meaning: "Kantin", icon: "🍱", activity: <>ここで<ruby>ご飯<rt>ごはん</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。</> },
  { jp: <ruby>休憩室<rt>きゅうけいしつ</rt></ruby>, reading: "kyuukeishitsu", meaning: "Ruang istirahat", icon: "☕", activity: <>ここで<ruby>休<rt>やす</rt></ruby>みます。</> },
  { jp: <ruby>事務室<rt>じむしつ</rt></ruby>, reading: "jimushitsu", meaning: "Ruang kantor", icon: "💻", activity: <>ここで<ruby>仕事<rt>しごと</rt></ruby>をします。</> },
  { jp: <ruby>受付<rt>うけつけ</rt></ruby>, reading: "uketsuke", meaning: "Resepsionis", icon: "🛎️", activity: <>ここで<ruby>質問<rt>しつもん</rt></ruby>をします。</> },
  { jp: <ruby>倉庫<rt>そうこ</rt></ruby>, reading: "souko", meaning: "Gudang", icon: "📦", activity: <>ここに<ruby>道具<rt>どうぐ</rt></ruby>があります。</> },
  { jp: <ruby>更衣室<rt>こういしつ</rt></ruby>, reading: "kouishitsu", meaning: "Ruang ganti", icon: "👕", activity: <>ここで<ruby>着替<rt>きが</rt></ruby>えます。</> },
  { jp: <ruby>給湯室<rt>きゅうとうしつ</rt></ruby>, reading: "kyuutoushitsu", meaning: "Ruang membuat minuman", icon: "🍵", activity: <>ここでお<ruby>茶<rt>ちゃ</rt></ruby>をいれます。</> },
];

const officeItems = [
  { jp: "はさみ", reading: "hasami", meaning: "Gunting", icon: "✂️" },
  { jp: "のり", reading: "nori", meaning: "Lem", icon: "🧴" },
  { jp: <><ruby>机<rt>つくえ</rt></ruby></>, reading: "tsukue", meaning: "Meja", icon: "🪑" },
  { jp: <><ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>し</>, reading: "hikidashi", meaning: "Laci", icon: "🗄️" },
  { jp: <>ごみ<ruby>箱<rt>ばこ</rt></ruby></>, reading: "gomibako", meaning: "Tempat sampah", icon: "🗑️" },
  { jp: <ruby>複合機<rt>ふくごうき</rt></ruby>, reading: "fukugouki", meaning: "Mesin fotokopi / printer", icon: "🖨️" },
  { jp: <ruby>電話<rt>でんわ</rt></ruby>, reading: "denwa", meaning: "Telepon", icon: "☎️" },
  { jp: <ruby>書類<rt>しょるい</rt></ruby>, reading: "shorui", meaning: "Dokumen", icon: "📄" },
];

const positionWords = [
  { jp: <ruby>上<rt>うえ</rt></ruby>, reading: "ue", meaning: "Di atas", icon: "⬆️" },
  { jp: <ruby>下<rt>した</rt></ruby>, reading: "shita", meaning: "Di bawah", icon: "⬇️" },
  { jp: <ruby>中<rt>なか</rt></ruby>, reading: "naka", meaning: "Di dalam", icon: "📦" },
  { jp: <ruby>横<rt>よこ</rt></ruby>, reading: "yoko", meaning: "Di samping", icon: "↔️" },
];

const roomSigns = [
  { jp: <ruby>会議室<rt>かいぎしつ</rt></ruby>, meaning: "Ruang rapat", icon: "🗣️", detail: "Tempat orang berdiskusi dan mengadakan rapat." },
  { jp: <ruby>食堂<rt>しょくどう</rt></ruby>, meaning: "Kantin", icon: "🍱", detail: "Tempat orang makan." },
  { jp: <ruby>事務室<rt>じむしつ</rt></ruby>, meaning: "Ruang kantor", icon: "💻", detail: "Tempat staf mengerjakan pekerjaan administrasi." },
  { jp: <ruby>受付<rt>うけつけ</rt></ruby>, meaning: "Resepsionis", icon: "🛎️", detail: "Tempat pengunjung bertanya atau menyampaikan keperluan." },
  { jp: <ruby>倉庫<rt>そうこ</rt></ruby>, meaning: "Gudang", icon: "📦", detail: "Tempat menyimpan barang dan perlengkapan." },
  { jp: <ruby>更衣室<rt>こういしつ</rt></ruby>, meaning: "Ruang ganti", icon: "👕", detail: "Tempat berganti pakaian." },
];

const practiceTasks: {
  prompt: ReactNode;
  options: { value: string; label: string }[];
  answer: string;
  explanation: string;
}[] = [
  {
    prompt: <>Di manakah <ruby>山田<rt>やまだ</rt></ruby>さん berada?</>,
    options: [
      { value: "a", label: "かいぎしつ (ruang rapat)" },
      { value: "b", label: "しょくどう (kantin)" },
      { value: "c", label: "そうこ (gudang)" },
    ],
    answer: "b",
    explanation: "Dalam informasi latihan, Yamada berada di kantin: しょくどうにいます。",
  },
  {
    prompt: <>Jawaban yang tepat ketika <ruby>佐藤<rt>さとう</rt></ruby>さん sedang tidak ada di sini adalah…</>,
    options: [
      { value: "a", label: "います。" },
      { value: "b", label: "いません。" },
      { value: "c", label: "あります。" },
    ],
    answer: "b",
    explanation: "いません adalah bentuk negatif dari います untuk menyatakan seseorang tidak ada.",
  },
  {
    prompt: <>Di manakah gunting berada pada ilustrasi meja latihan?</>,
    options: [
      { value: "a", label: "つくえのうえ (di atas meja)" },
      { value: "b", label: "つくえのした (di bawah meja)" },
      { value: "c", label: "ひきだしのなか (di dalam laci)" },
    ],
    answer: "a",
    explanation: "Untuk benda, gunakan あります: はさみはつくえのうえにあります。",
  },
  {
    prompt: <>Di manakah lem disimpan?</>,
    options: [
      { value: "a", label: "つくえのよこ (di samping meja)" },
      { value: "b", label: "ひきだしのなか (di dalam laci)" },
      { value: "c", label: "食堂 (di kantin)" },
    ],
    answer: "b",
    explanation: "Posisi di dalam sesuatu dinyatakan dengan のなか: ひきだしのなかにあります。",
  },
  {
    prompt: <>Papan nama 「<ruby>会議室<rt>かいぎしつ</rt></ruby>」 menunjukkan ruangan untuk…</>,
    options: [
      { value: "a", label: "Makan bersama" },
      { value: "b", label: "Menyimpan barang" },
      { value: "c", label: "Rapat atau diskusi" },
    ],
    answer: "c",
    explanation: "会議室 berarti ruang rapat."
  },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: <>Partikel で pada kalimat 「ここで<ruby>会議<rt>かいぎ</rt></ruby>をします」 menunjukkan…</>,
    options: [
      { key: "a", label: "Tempat berlangsungnya suatu aktivitas." },
      { key: "b", label: "Pemilik suatu benda." },
      { key: "c", label: "Waktu suatu kejadian." },
    ],
    answer: "a",
    explanation: "で menandai tempat suatu tindakan dilakukan.",
  },
  {
    prompt: <>Bagaimana mengatakan “Yamada berada di kantin”?</>,
    options: [
      { key: "a", label: <><ruby>山田<rt>やまだ</rt></ruby>さんは<ruby>食堂<rt>しょくどう</rt></ruby>にあります。</> },
      { key: "b", label: <><ruby>山田<rt>やまだ</rt></ruby>さんは<ruby>食堂<rt>しょくどう</rt></ruby>にいます。</> },
      { key: "c", label: <><ruby>山田<rt>やまだ</rt></ruby>さんは<ruby>食堂<rt>しょくどう</rt></ruby>であります。</> },
    ],
    answer: "b",
    explanation: "います dipakai untuk menyatakan lokasi orang dan hewan.",
  },
  {
    prompt: <>Pertanyaan yang tepat untuk mencari seseorang adalah…</>,
    options: [
      { key: "a", label: <>どこにありますか？</> },
      { key: "b", label: <>どこにいますか？</> },
      { key: "c", label: <>どこでしますか？</> },
    ],
    answer: "b",
    explanation: "どこにいますか？ berarti “ada di mana?” ketika yang dicari adalah orang atau hewan.",
  },
  {
    prompt: <>Bentuk negatif dari います yang berarti “tidak ada (orang)” adalah…</>,
    options: [
      { key: "a", label: <>いません。</> },
      { key: "b", label: <>ありません。</> },
      { key: "c", label: <>いますです。</> },
    ],
    answer: "a",
    explanation: "いません adalah bentuk negatif sopan dari います. いないです juga memiliki arti yang sama.",
  },
  {
    prompt: <>Untuk menanyakan lokasi gunting, kalimat yang tepat adalah…</>,
    options: [
      { key: "a", label: <>はさみはどこにいますか？</> },
      { key: "b", label: <>はさみはどこにありますか？</> },
      { key: "c", label: <>はさみはどこでありますか？</> },
    ],
    answer: "b",
    explanation: "あります digunakan untuk benda, sedangkan います digunakan untuk orang dan hewan.",
  },
  {
    prompt: <>Kapan kata ここ digunakan untuk menunjukkan lokasi?</>,
    options: [
      { key: "a", label: "Untuk tempat yang dekat dengan pembicara." },
      { key: "b", label: "Untuk tempat yang dekat dengan pendengar." },
      { key: "c", label: "Untuk tempat yang jauh dari pembicara dan pendengar." },
    ],
    answer: "a",
    explanation: "ここ dekat dengan pembicara, そこ dekat dengan pendengar, dan あそこ jauh dari keduanya.",
  },
  {
    prompt: <>Arti dari 「<ruby>机<rt>つくえ</rt></ruby>の<ruby>下<rt>した</rt></ruby>」 adalah…</>,
    options: [
      { key: "a", label: "Di atas meja." },
      { key: "b", label: "Di dalam meja." },
      { key: "c", label: "Di bawah meja." },
    ],
    answer: "c",
    explanation: "Kata した berarti bagian bawah."
  },
  {
    prompt: <>「<ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>しの<ruby>中<rt>なか</rt></ruby>にあります」 berarti…</>,
    options: [
      { key: "a", label: "Ada di samping laci." },
      { key: "b", label: "Ada di dalam laci." },
      { key: "c", label: "Ada di atas laci." },
    ],
    answer: "b",
    explanation: "Pola N の中 berarti “di dalam N”.",
  },
  {
    prompt: <>Papan nama 「<ruby>食堂<rt>しょくどう</rt></ruby>」 menunjukkan…</>,
    options: [
      { key: "a", label: "Kantin atau ruang makan." },
      { key: "b", label: "Ruang ganti." },
      { key: "c", label: "Gudang." },
    ],
    answer: "a",
    explanation: "食堂 adalah tempat untuk makan."
  },
  {
    prompt: <>Pasangan kata kerja yang benar untuk membedakan orang dan benda adalah…</>,
    options: [
      { key: "a", label: "Orang: あります · Benda: います" },
      { key: "b", label: "Orang: います · Benda: あります" },
      { key: "c", label: "Orang dan benda selalu memakai います" },
    ],
    answer: "b",
    explanation: "います digunakan untuk orang/hewan, sedangkan あります untuk benda.",
  },
];



export const lessonData = {
  workplaceTourConversation,
  personLocationConversation,
  equipmentLocationConversation,
  roomSignConversation,
  canDos,
  ratingOptions,
  workplaceRooms,
  officeItems,
  positionWords,
  roomSigns,
  practiceTasks,
  quizQuestions,
};

export type IrodoriStarterLesson8Data = typeof lessonData;
