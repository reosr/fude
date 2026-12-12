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

const busConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。このバスは<ruby>水族館<rt>すいぞくかん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか？</>,
    romaji: "Sumimasen. Kono basu wa suizokukan ni ikimasu ka?",
    translation: "Permisi. Apakah bus ini menuju akuarium?",
    audioFileName: "irodori-starter-13-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい、<ruby>行<rt>い</rt></ruby>きますよ。23<ruby>番<rt>ばん</rt></ruby>のバスです。</>,
    romaji: "Hai, ikimasu yo. Nijuu-san ban no basu desu.",
    translation: "Ya, bus ini menuju ke sana. Ini bus nomor 23.",
    audioFileName: "irodori-starter-13-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ありがとうございます。23<ruby>番<rt>ばん</rt></ruby>ですね。</>,
    romaji: "Arigatou gozaimasu. Nijuu-san ban desu ne.",
    translation: "Terima kasih. Nomor 23, ya.",
    audioFileName: "irodori-starter-13-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そうです。あのバス<ruby>停<rt>てい</rt></ruby>から<ruby>乗<rt>の</rt></ruby>ってください。</>,
    romaji: "Sou desu. Ano basutei kara notte kudasai.",
    translation: "Betul. Silakan naik dari halte itu.",
    audioFileName: "irodori-starter-13-a01-l04.mp3",
  },
];

const stationConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>すみません。ここは、どこですか？</>,
    romaji: "Sumimasen. Koko wa, doko desu ka?",
    translation: "Permisi. Sekarang kita berada di mana?",
    audioFileName: "irodori-starter-13-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>みどり<ruby>駅<rt>えき</rt></ruby>ですよ。</>,
    romaji: "Midori eki desu yo.",
    translation: "Ini Stasiun Midori.",
    audioFileName: "irodori-starter-13-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ありがとうございます。<ruby>次<rt>つぎ</rt></ruby>は、<ruby>中央<rt>ちゅうおう</rt></ruby><ruby>駅<rt>えき</rt></ruby>ですか？</>,
    romaji: "Arigatou gozaimasu. Tsugi wa, Chuuou eki desu ka?",
    translation: "Terima kasih. Apakah stasiun berikutnya Stasiun Chuo?",
    audioFileName: "irodori-starter-13-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>いいえ。<ruby>次<rt>つぎ</rt></ruby>は、<ruby>西<rt>にし</rt></ruby><ruby>町<rt>まち</rt></ruby><ruby>駅<rt>えき</rt></ruby>です。</>,
    romaji: "Iie. Tsugi wa, Nishimachi eki desu.",
    translation: "Bukan. Stasiun berikutnya adalah Stasiun Nishimachi.",
    audioFileName: "irodori-starter-13-a02-l04.mp3",
  },
];

const commuteConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>ユイさんは、<ruby>学校<rt>がっこう</rt></ruby>までどうやって<ruby>来<rt>き</rt></ruby>ますか？</>,
    romaji: "Yui-san wa, gakkou made dou yatte kimasu ka?",
    translation: "Yui, biasanya kamu ke sekolah naik apa?",
    audioFileName: "irodori-starter-13-a03-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>バスで<ruby>来<rt>き</rt></ruby>ます。20<ruby>分<rt>ぷん</rt></ruby>ぐらいかかります。</>,
    romaji: "Basu de kimasu. Nijuppun gurai kakarimasu.",
    translation: "Saya naik bus. Perjalanannya sekitar 20 menit.",
    audioFileName: "irodori-starter-13-a03-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そうですか。<ruby>近<rt>ちか</rt></ruby>いですね。</>,
    romaji: "Sou desu ka. Chikai desu ne.",
    translation: "Begitu, ya. Cukup dekat, ya.",
    audioFileName: "irodori-starter-13-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。でも、<ruby>雨<rt>あめ</rt></ruby>の<ruby>日<rt>ひ</rt></ruby>は40<ruby>分<rt>ぷん</rt></ruby>ぐらいです。</>,
    romaji: "Hai. Demo, ame no hi wa yonjuppun gurai desu.",
    translation: "Ya. Tetapi saat hujan, sekitar 40 menit.",
    audioFileName: "irodori-starter-13-a03-l04.mp3",
  },
];

const directionConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>すみません。ここから<ruby>図書館<rt>としょかん</rt></ruby>まで、どうやって<ruby>行<rt>い</rt></ruby>きますか？</>,
    romaji: "Sumimasen. Koko kara toshokan made, dou yatte ikimasu ka?",
    translation: "Permisi. Bagaimana cara pergi dari sini ke perpustakaan?",
    audioFileName: "irodori-starter-13-a04-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ここから、7<ruby>番<rt>ばん</rt></ruby>のバスに<ruby>乗<rt>の</rt></ruby>ります。</>,
    romaji: "Koko kara, nana-ban no basu ni norimasu.",
    translation: "Dari sini, naik bus nomor 7.",
    audioFileName: "irodori-starter-13-a04-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>どこで<ruby>降<rt>お</rt></ruby>りますか？</>,
    romaji: "Doko de orimasu ka?",
    translation: "Turun di mana?",
    audioFileName: "irodori-starter-13-a04-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>中央駅前<rt>ちゅうおうえきまえ</rt></ruby>で<ruby>降<rt>お</rt></ruby>りてください。そこから<ruby>歩<rt>ある</rt></ruby>いて5<ruby>分<rt>ふん</rt></ruby>ぐらいです。</>,
    romaji: "Chuuou-ekimae de orite kudasai. Soko kara aruite gofun gurai desu.",
    translation: "Silakan turun di depan Stasiun Chuo. Dari sana, berjalan kaki sekitar lima menit.",
    audioFileName: "irodori-starter-13-a04-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>わかりました。ありがとうございます。</>,
    romaji: "Wakarimashita. Arigatou gozaimasu.",
    translation: "Baik, saya mengerti. Terima kasih.",
    audioFileName: "irodori-starter-13-a04-l05.mp3",
  },
];

const signConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>あの<ruby>案内<rt>あんない</rt></ruby>を<ruby>見<rt>み</rt></ruby>てください。</>,
    romaji: "Ano annai o mite kudasai.",
    translation: "Tolong lihat papan petunjuk itu.",
    audioFileName: "irodori-starter-13-a05-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>東口<rt>ひがしぐち</rt></ruby>は、どちらですか？</>,
    romaji: "Higashiguchi wa, dochira desu ka?",
    translation: "Pintu keluar timur ada di sebelah mana?",
    audioFileName: "irodori-starter-13-a05-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>この<ruby>表示<rt>ひょうじ</rt></ruby>です。<ruby>左<rt>ひだり</rt></ruby>に<ruby>行<rt>い</rt></ruby>ってください。</>,
    romaji: "Kono hyouji desu. Hidari ni itte kudasai.",
    translation: "Petunjuk yang ini. Silakan ke arah kiri.",
    audioFileName: "irodori-starter-13-a05-l03.mp3",
  },
];

const speakers = IRODORI_SPEAKERS;

const canDos = [
  { id: "check-transport-destination", text: "Bertanya apakah bus atau kereta menuju tempat yang diinginkan, lalu memahami jawabannya." },
  { id: "ask-station-name", text: "Menanyakan nama stasiun atau posisi saat pengumuman di kendaraan kurang jelas." },
  { id: "explain-transport-time", text: "Menjelaskan cara bepergian dan perkiraan lama perjalanan." },
  { id: "ask-directions", text: "Menanyakan cara menuju tujuan dan memahami petunjuk perjalanan." },
  { id: "read-station-signs", text: "Membaca papan petunjuk umum di stasiun dan memahami artinya." },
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
    prompt: <>Kata bahasa Jepang untuk &quot;kereta&quot; adalah …</>,
    options: [
      { key: "a", label: <><ruby>電車<rt>でんしゃ</rt></ruby></> },
      { key: "b", label: "バス" },
      { key: "c", label: "タクシー" },
    ],
    answer: "a",
    explanation: <><ruby>電車<rt>でんしゃ</rt></ruby> berarti kereta.</>,
  },
  {
    prompt: <>Kalimat untuk bertanya apakah bus ini menuju akuarium adalah …</>,
    options: [
      { key: "a", label: <>このバスは<ruby>水族館<rt>すいぞくかん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか？</> },
      { key: "b", label: <>このバスは<ruby>水族館<rt>すいぞくかん</rt></ruby>で<ruby>乗<rt>の</rt></ruby>りますか？</> },
      { key: "c", label: <>このバスは<ruby>水族館<rt>すいぞくかん</rt></ruby>を<ruby>来<rt>き</rt></ruby>ますか？</> },
    ],
    answer: "a",
    explanation: <>Tujuan ditandai dengan partikel に: 「<ruby>水族館<rt>すいぞくかん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか？」.</>,
  },
  {
    prompt: <>Kamu ingin memastikan stasiun tempat kereta berhenti sekarang. Ungkapan yang tepat adalah …</>,
    options: [
      { key: "a", label: "ここは、どこですか？" },
      { key: "b", label: "次は、どこですか？" },
      { key: "c", label: "どのぐらいですか？" },
    ],
    answer: "a",
    explanation: <>「ここは、どこですか？」 menanyakan lokasi saat ini. 「<ruby>次<rt>つぎ</rt></ruby>は」 digunakan untuk menanyakan pemberhentian berikutnya.</>,
  },
  {
    prompt: <>Partikel untuk menyebut alat transportasi yang digunakan adalah …</>,
    options: [
      { key: "a", label: "を" },
      { key: "b", label: "で" },
      { key: "c", label: "が" },
    ],
    answer: "b",
    explanation: <>Contoh: バスで<ruby>来<rt>き</rt></ruby>ます berarti datang dengan bus.</>,
  },
  {
    prompt: <>Kalimat yang berarti &quot;perjalanannya sekitar 30 menit&quot; adalah …</>,
    options: [
      { key: "a", label: <>30<ruby>分<rt>ぷん</rt></ruby>ぐらいかかります。</> },
      { key: "b", label: <>30<ruby>分<rt>ぷん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きます。</> },
      { key: "c", label: <>30<ruby>分<rt>ぷん</rt></ruby>を<ruby>乗<rt>の</rt></ruby>ります。</> },
    ],
    answer: "a",
    explanation: <>「ぐらい」 berarti kira-kira, sedangkan 「かかります」 menyatakan waktu yang diperlukan.</>,
  },
  {
    prompt: <>Lengkapi kalimat: ここから、7番のバス ___ 乗ります。</>,
    options: [
      { key: "a", label: "を" },
      { key: "b", label: "が" },
      { key: "c", label: "に" },
    ],
    answer: "c",
    explanation: <>Kata kerja <ruby>乗<rt>の</rt></ruby>ります menggunakan partikel に untuk kendaraan yang dinaiki.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Apa arti 「この電車は空港に行きますか？」?</>,
    options: [
      { key: "a", label: "Apakah kereta ini menuju bandara?" },
      { key: "b", label: "Di mana bandara berada?" },
      { key: "c", label: "Apakah bandara dekat dengan stasiun?" },
    ],
    answer: "a",
    explanation: <>「<ruby>空港<rt>くうこう</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか」 menanyakan apakah kendaraan menuju bandara.</>,
  },
  {
    prompt: <>Apa jawaban yang menyatakan kendaraan tidak menuju tempat itu?</>,
    options: [
      { key: "a", label: "はい、行きますよ。" },
      { key: "b", label: "いいえ、行きません。" },
      { key: "c", label: "ここは、どこですか？" },
    ],
    answer: "b",
    explanation: <>「いいえ、<ruby>行<rt>い</rt></ruby>きません」 berarti tidak, kendaraan itu tidak menuju ke sana.</>,
  },
  {
    prompt: <>Untuk menanyakan posisi sekarang, kata yang tepat adalah …</>,
    options: [
      { key: "a", label: "ここ" },
      { key: "b", label: "次" },
      { key: "c", label: "先" },
    ],
    answer: "a",
    explanation: <>「ここ」 berarti di sini. 「<ruby>次<rt>つぎ</rt></ruby>」 berarti berikutnya.</>,
  },
  {
    prompt: <>Bagaimana mengatakan &quot;datang dengan kereta&quot;?</>,
    options: [
      { key: "a", label: <>電車を来ます。</> },
      { key: "b", label: <>電車で来ます。</> },
      { key: "c", label: <>電車に来ます。</> },
    ],
    answer: "b",
    explanation: <>Partikel で menandai sarana atau cara: <ruby>電車<rt>でんしゃ</rt></ruby>で<ruby>来<rt>き</rt></ruby>ます.</>,
  },
  {
    prompt: <>Apa arti 「どのぐらい、かかりますか？」?</>,
    options: [
      { key: "a", label: "Berapa lama waktu yang diperlukan?" },
      { key: "b", label: "Kendaraan apa yang digunakan?" },
      { key: "c", label: "Di stasiun mana harus turun?" },
    ],
    answer: "a",
    explanation: <>Ungkapan ini menanyakan durasi perjalanan.</>,
  },
  {
    prompt: <>Pilih kalimat yang berarti &quot;turun di Stasiun Midori&quot;.</>,
    options: [
      { key: "a", label: <>みどり<ruby>駅<rt>えき</rt></ruby>に<ruby>降<rt>お</rt></ruby>ります。</> },
      { key: "b", label: <>みどり<ruby>駅<rt>えき</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります。</> },
      { key: "c", label: <>みどり<ruby>駅<rt>えき</rt></ruby>を<ruby>降<rt>お</rt></ruby>ります。</> },
    ],
    answer: "b",
    explanation: <>Tempat turun memakai で: みどり<ruby>駅<rt>えき</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります. Kendaraan yang ditinggalkan memakai を, misalnya <ruby>電車<rt>でんしゃ</rt></ruby>を<ruby>降<rt>お</rt></ruby>ります.</>,
  },
  {
    prompt: <>Ungkapan 「乗り換えます」 berarti …</>,
    options: [
      { key: "a", label: "Berjalan kaki" },
      { key: "b", label: "Berganti kendaraan atau jalur" },
      { key: "c", label: "Membeli tiket" },
    ],
    answer: "b",
    explanation: <>「<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えます」 berarti berpindah kendaraan atau melakukan transit.</>,
  },
  {
    prompt: <>Pada pola 「ここから駅まで」, arti から dan まで adalah …</>,
    options: [
      { key: "a", label: "Di dalam dan di luar" },
      { key: "b", label: "Dari dan sampai" },
      { key: "c", label: "Sebelum dan sesudah" },
    ],
    answer: "b",
    explanation: <>から menunjukkan titik awal dan まで menunjukkan batas tujuan.</>,
  },
  {
    prompt: <>Papan 「東口」 menunjukkan …</>,
    options: [
      { key: "a", label: "Pintu keluar timur" },
      { key: "b", label: "Pintu keluar barat" },
      { key: "c", label: "Pintu keluar utara" },
    ],
    answer: "a",
    explanation: <>「<ruby>東口<rt>ひがしぐち</rt></ruby>」 berarti pintu keluar timur.</>,
  },
  {
    prompt: <>Kalimat 「ここから図書館まで、どうやって行きますか？」 digunakan untuk …</>,
    options: [
      { key: "a", label: "Menanyakan harga tiket" },
      { key: "b", label: "Menanyakan cara menuju perpustakaan dari sini" },
      { key: "c", label: "Menanyakan nama orang di stasiun" },
    ],
    answer: "b",
    explanation: <>「どうやって<ruby>行<rt>い</rt></ruby>きますか」 menanyakan cara mencapai suatu tujuan.</>,
  },
];

const transportWords = [
  ["電車", "でんしゃ · densha", "Kereta"],
  ["バス", "basu", "Bus"],
  ["タクシー", "takushii", "Taksi"],
  ["地下鉄", "ちかてつ · chikatetsu", "Kereta bawah tanah"],
  ["飛行機", "ひこうき · hikouki", "Pesawat"],
  ["船", "ふね · fune", "Kapal"],
];

const travelWords = [
  ["駅", "えき · eki", "Stasiun"],
  ["空港", "くうこう · kuukou", "Bandara"],
  ["学校", "がっこう · gakkou", "Sekolah"],
  ["会社", "かいしゃ · kaisha", "Kantor / perusahaan"],
  ["図書館", "としょかん · toshokan", "Perpustakaan"],
  ["市役所", "しやくしょ · shiyakusho", "Kantor pemerintah kota"],
  ["乗ります", "のります · norimasu", "Naik kendaraan"],
  ["降ります", "おります · orimasu", "Turun dari kendaraan"],
  ["乗り換えます", "のりかえます · norikaemasu", "Berganti kendaraan"],
  ["歩いて", "あるいて · aruite", "Dengan berjalan kaki"],
  ["行きます", "いきます · ikimasu", "Pergi"],
  ["来ます", "きます · kimasu", "Datang"],
];

const stationSigns = [
  { jp: "東口", reading: "ひがしぐち · higashiguchi", meaning: "Pintu keluar timur", symbol: "→" },
  { jp: "西口", reading: "にしぐち · nishiguchi", meaning: "Pintu keluar barat", symbol: "←" },
  { jp: "南口", reading: "みなみぐち · minamiguchi", meaning: "Pintu keluar selatan", symbol: "↓" },
  { jp: "北口", reading: "きたぐち · kitaguchi", meaning: "Pintu keluar utara", symbol: "↑" },
  { jp: "出口", reading: "でぐち · deguchi", meaning: "Pintu keluar", symbol: "↗" },
  { jp: "入口", reading: "いりぐち · iriguchi", meaning: "Pintu masuk", symbol: "↙" },
  { jp: "改札口", reading: "かいさつぐち · kaisatsuguchi", meaning: "Gerbang tiket", symbol: "▥" },
  { jp: "乗り換え", reading: "のりかえ · norikae", meaning: "Pindah kendaraan atau jalur", symbol: "⇄" },
  { jp: "案内所", reading: "あんないじょ · annaijo", meaning: "Pusat informasi", symbol: "i" },
  { jp: "ホーム", reading: "hoomu", meaning: "Peron", symbol: "▤" },
];



export const lessonData = {
  busConversation,
  stationConversation,
  commuteConversation,
  directionConversation,
  signConversation,
  speakers,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  transportWords,
  travelWords,
  stationSigns,
};

export type IrodoriStarterLesson13Data = typeof lessonData;
