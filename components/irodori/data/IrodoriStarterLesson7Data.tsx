import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const houseTourConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>どうぞ。<ruby>入<rt>はい</rt></ruby>ってください。</>,
    romaji: "Douzo. Haitte kudasai.",
    translation: "Silakan masuk.",
    audioFileName: "irodori-starter-07-a01-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-07-a01-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ここは<ruby>玄関<rt>げんかん</rt></ruby>です。くつを<ruby>脱<rt>ぬ</rt></ruby>いでください。</>,
    romaji: "Koko wa genkan desu. Kutsu o nuide kudasai.",
    translation: "Ini area pintu masuk. Silakan lepas sepatu.",
    audioFileName: "irodori-starter-07-a01-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、わかりました。</>,
    romaji: "Hai, wakarimashita.",
    translation: "Baik, saya mengerti.",
    audioFileName: "irodori-starter-07-a01-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ここは<ruby>台所<rt>だいどころ</rt></ruby>です。<ruby>一階<rt>いっかい</rt></ruby>に<ruby>部屋<rt>へや</rt></ruby>が<ruby>四<rt>よっ</rt></ruby>つあります。</>,
    romaji: "Koko wa daidokoro desu. Ikkai ni heya ga yottsu arimasu.",
    translation: "Ini dapur. Di lantai satu ada empat ruangan.",
    audioFileName: "irodori-starter-07-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>あそこは<ruby>何<rt>なん</rt></ruby>ですか？</>,
    romaji: "Asoko wa nan desu ka?",
    translation: "Tempat di sana itu apa?",
    audioFileName: "irodori-starter-07-a01-l06.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>あそこは<ruby>居間<rt>いま</rt></ruby>です。ここに<ruby>階段<rt>かいだん</rt></ruby>があります。</>,
    romaji: "Asoko wa ima desu. Koko ni kaidan ga arimasu.",
    translation: "Itu ruang keluarga. Di sini ada tangga.",
    audioFileName: "irodori-starter-07-a01-l07.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>二階<rt>にかい</rt></ruby>には<ruby>何<rt>なに</rt></ruby>がありますか？</>,
    romaji: "Nikai ni nani ga arimasu ka?",
    translation: "Apa yang ada di lantai dua?",
    audioFileName: "irodori-starter-07-a01-l08.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>二階<rt>にかい</rt></ruby>に<ruby>部屋<rt>へや</rt></ruby>が<ruby>二<rt>ふた</rt></ruby>つあります。</>,
    romaji: "Nikai ni heya ga futatsu arimasu.",
    translation: "Di lantai dua ada dua kamar.",
    audioFileName: "irodori-starter-07-a01-l09.mp3",
  },
];

const equipmentConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。<ruby>電子<rt>でんし</rt></ruby>レンジはありますか？</>,
    romaji: "Sumimasen. Denshi renji wa arimasu ka?",
    translation: "Permisi. Apakah ada microwave?",
    audioFileName: "irodori-starter-07-a02-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい、あります。<ruby>台所<rt>だいどころ</rt></ruby>にあります。</>,
    romaji: "Hai, arimasu. Daidokoro ni arimasu.",
    translation: "Ya, ada. Ada di dapur.",
    audioFileName: "irodori-starter-07-a02-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>トースターはありますか？</>,
    romaji: "Toosutaa wa arimasu ka?",
    translation: "Apakah ada pemanggang roti?",
    audioFileName: "irodori-starter-07-a02-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>トースターはありません。</>,
    romaji: "Toosutaa wa arimasen.",
    translation: "Tidak ada pemanggang roti.",
    audioFileName: "irodori-starter-07-a02-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>Wi-Fiはありますか？</>,
    romaji: "Waifai wa arimasu ka?",
    translation: "Apakah ada Wi-Fi?",
    audioFileName: "irodori-starter-07-a02-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい、ありますよ。</>,
    romaji: "Hai, arimasu yo.",
    translation: "Ya, ada.",
    audioFileName: "irodori-starter-07-a02-l06.mp3",
  },
];

const describeHouseConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ユイさんは、どこに<ruby>住<rt>す</rt></ruby>んでいますか？</>,
    romaji: "Yui-san wa, doko ni sunde imasu ka?",
    translation: "Yui, kamu tinggal di mana?",
    audioFileName: "irodori-starter-07-a03-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>あおば<ruby>町<rt>まち</rt></ruby>のアパートに<ruby>住<rt>す</rt></ruby>んでいます。</>,
    romaji: "Aoba-machi no apaato ni sunde imasu.",
    translation: "Saya tinggal di apartemen di daerah Aoba.",
    audioFileName: "irodori-starter-07-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>家<rt>いえ</rt></ruby>はどうですか？</>,
    romaji: "Ie wa dou desu ka?",
    translation: "Bagaimana rumahnya?",
    audioFileName: "irodori-starter-07-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ちょっとせまいです。でも、きれいです。</>,
    romaji: "Chotto semai desu. Demo, kirei desu.",
    translation: "Agak sempit. Tetapi, bersih.",
    audioFileName: "irodori-starter-07-a03-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。<ruby>静<rt>しず</rt></ruby>かですか？</>,
    romaji: "Sou desu ka. Shizuka desu ka?",
    translation: "Begitu ya. Apakah tenang?",
    audioFileName: "irodori-starter-07-a03-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいえ、あまり<ruby>静<rt>しず</rt></ruby>かじゃないです。<ruby>近<rt>ちか</rt></ruby>くに<ruby>学校<rt>がっこう</rt></ruby>があります。</>,
    romaji: "Iie, amari shizuka janai desu. Chikaku ni gakkou ga arimasu.",
    translation: "Tidak, tidak terlalu tenang. Di dekatnya ada sekolah.",
    audioFileName: "irodori-starter-07-a03-l06.mp3",
  },
];

const residenceConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>ソウタさんは、どんな<ruby>家<rt>いえ</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいますか？</>,
    romaji: "Souta-san wa, donna ie ni sunde imasu ka?",
    translation: "Sota, kamu tinggal di rumah seperti apa?",
    audioFileName: "irodori-starter-07-a04-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>会社<rt>かいしゃ</rt></ruby>の<ruby>寮<rt>りょう</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます。</>,
    romaji: "Kaisha no ryou ni sunde imasu.",
    translation: "Saya tinggal di asrama perusahaan.",
    audioFileName: "irodori-starter-07-a04-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>広<rt>ひろ</rt></ruby>いですか？</>,
    romaji: "Hiroi desu ka?",
    translation: "Apakah luas?",
    audioFileName: "irodori-starter-07-a04-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>いいえ、<ruby>広<rt>ひろ</rt></ruby>くないです。でも、とても<ruby>静<rt>しず</rt></ruby>かです。</>,
    romaji: "Iie, hirokunai desu. Demo, totemo shizuka desu.",
    translation: "Tidak, tidak luas. Tetapi sangat tenang.",
    audioFileName: "irodori-starter-07-a04-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そうですか。<ruby>近<rt>ちか</rt></ruby>くに<ruby>公園<rt>こうえん</rt></ruby>がありますか？</>,
    romaji: "Sou desu ka. Chikaku ni kouen ga arimasu ka?",
    translation: "Begitu ya. Apakah ada taman di dekatnya?",
    audioFileName: "irodori-starter-07-a04-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい、あります。</>,
    romaji: "Hai, arimasu.",
    translation: "Ya, ada.",
    audioFileName: "irodori-starter-07-a04-l06.mp3",
  },
];

const canDos = [
  { id: "house-tour", text: "Memahami penjelasan sederhana tentang bagian rumah dan letak ruangan saat mengikuti tur rumah." },
  { id: "room-equipment", text: "Menanyakan apakah fasilitas atau perlengkapan yang dibutuhkan tersedia di rumah atau kamar." },
  { id: "house-description", text: "Memberi jawaban singkat tentang lokasi tempat tinggal dan kondisi rumah." },
  { id: "house-types", text: "Menanyakan dan menjawab jenis tempat tinggal yang digunakan seseorang." },
  { id: "appliance-buttons", text: "Mengenali tulisan pada tombol mesin cuci dan remote AC, lalu memilih fungsi yang tepat." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const rooms = [
  { jp: <ruby>玄関<rt>げんかん</rt></ruby>, reading: "genkan", meaning: "Area pintu masuk", icon: "🚪" },
  { jp: <ruby>台所<rt>だいどころ</rt></ruby>, reading: "daidokoro", meaning: "Dapur", icon: "🍳" },
  { jp: <ruby>居間<rt>いま</rt></ruby>, reading: "ima", meaning: "Ruang keluarga", icon: "🛋️" },
  { jp: <ruby>食堂<rt>しょくどう</rt></ruby>, reading: "shokudou", meaning: "Ruang makan", icon: "🍽️" },
  { jp: <ruby>部屋<rt>へや</rt></ruby>, reading: "heya", meaning: "Kamar / ruangan", icon: "🛏️" },
  { jp: <ruby>風呂<rt>ふろ</rt></ruby>, reading: "furo", meaning: "Bak mandi", icon: "🛁" },
  { jp: "トイレ", reading: "toire", meaning: "Toilet", icon: "🚻" },
  { jp: <ruby>階段<rt>かいだん</rt></ruby>, reading: "kaidan", meaning: "Tangga", icon: "🪜" },
  { jp: <ruby>庭<rt>にわ</rt></ruby>, reading: "niwa", meaning: "Taman", icon: "🌿" },
];

const appliances = [
  { jp: "エアコン", reading: "eakon", meaning: "AC", icon: "❄️" },
  { jp: <ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>, reading: "reizouko", meaning: "Kulkas", icon: "🧊" },
  { jp: <><ruby>電子<rt>でんし</rt></ruby>レンジ</>, reading: "denshi renji", meaning: "Microwave", icon: "♨️" },
  { jp: <ruby>炊飯器<rt>すいはんき</rt></ruby>, reading: "suihanki", meaning: "Penanak nasi", icon: "🍚" },
  { jp: "トースター", reading: "toosutaa", meaning: "Pemanggang roti", icon: "🍞" },
  { jp: "ベッド", reading: "beddo", meaning: "Tempat tidur", icon: "🛏️" },
  { jp: "ふとん", reading: "futon", meaning: "Futon (alas tidur tradisional Jepang)", icon: "🛌" },
  { jp: "テーブル", reading: "teeburu", meaning: "Meja", icon: "🪑" },
  { jp: "いす", reading: "isu", meaning: "Kursi", icon: "🪑" },
  { jp: <ruby>洗濯機<rt>せんたくき</rt></ruby>, reading: "sentakuki", meaning: "Mesin cuci", icon: "🧺" },
  { jp: "テレビ", reading: "terebi", meaning: "Televisi", icon: "📺" },
  { jp: "Wi-Fi", reading: "waifai", meaning: "Wi-Fi", icon: "📶" },
];

const houseAdjectives = [
  { jp: <><ruby>広<rt>ひろ</rt></ruby>い</>, reading: "hiroi", meaning: "Luas", opposite: "せまい", type: "kata sifat -i" },
  { jp: "せまい", reading: "semai", meaning: "Sempit", opposite: "ひろい", type: "kata sifat -i" },
  { jp: <><ruby>大<rt>おお</rt></ruby>きい</>, reading: "ookii", meaning: "Besar", opposite: "ちいさい", type: "kata sifat -i" },
  { jp: <><ruby>小<rt>ちい</rt></ruby>さい</>, reading: "chiisai", meaning: "Kecil", opposite: "おおきい", type: "kata sifat -i" },
  { jp: <><ruby>新<rt>あたら</rt></ruby>しい</>, reading: "atarashii", meaning: "Baru", opposite: "ふるい", type: "kata sifat -i" },
  { jp: <><ruby>古<rt>ふる</rt></ruby>い</>, reading: "furui", meaning: "Lama / tua", opposite: "あたらしい", type: "kata sifat -i" },
  { jp: <><ruby>静<rt>しず</rt></ruby>か</>, reading: "shizuka", meaning: "Tenang", opposite: "うるさい", type: "kata sifat -na" },
  { jp: "うるさい", reading: "urusai", meaning: "Berisik", opposite: "しずか", type: "kata sifat -i" },
  { jp: "きれい", reading: "kirei", meaning: "Bersih / indah", opposite: "きたない", type: "kata sifat -na" },
  { jp: "きたない", reading: "kitanai", meaning: "Kotor", opposite: "きれい", type: "kata sifat -i" },
];

const residences = [
  { jp: "アパート", reading: "apaato", meaning: "Apartemen kecil / rumah susun sederhana", icon: "🏘️" },
  { jp: "マンション", reading: "manshon", meaning: "Kondominium / apartemen bertingkat", icon: "🏢" },
  { jp: <ruby>寮<rt>りょう</rt></ruby>, reading: "ryou", meaning: "Asrama", icon: "🏫" },
  { jp: "シェアハウス", reading: "sheahausu", meaning: "Rumah bersama", icon: "🏡" },
  { jp: <><ruby>一戸建<rt>いっこだ</rt></ruby>て</>, reading: "ikkodate", meaning: "Rumah tapak / rumah terpisah", icon: "🏠" },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: <>Kalimat 「ここは<ruby>台所<rt>だいどころ</rt></ruby>です」 berarti…</>,
    options: [
      { key: "a", label: "Ini dapur." },
      { key: "b", label: "Ada dapur." },
      { key: "c", label: "Dapur tidak ada." },
    ],
    answer: "a",
    explanation: <>「ここは～です」 digunakan untuk menjelaskan tempat yang sedang ditunjuk: “Di sini adalah …”.</>,
  },
  {
    prompt: <>「<ruby>一階<rt>いっかい</rt></ruby>に<ruby>部屋<rt>へや</rt></ruby>が<ruby>四<rt>よっ</rt></ruby>つあります」 artinya…</>,
    options: [
      { key: "a", label: "Ada empat kamar di lantai satu." },
      { key: "b", label: "Ada satu kamar di lantai empat." },
      { key: "c", label: "Ada empat rumah di lantai dua." },
    ],
    answer: "a",
    explanation: <>「Tempat に benda が jumlah あります」 menyatakan benda yang ada di suatu tempat dan jumlahnya.</>,
  },
  {
    prompt: <>Bagaimana bertanya “Apakah ada microwave?”</>,
    options: [
      { key: "a", label: <><ruby>電子<rt>でんし</rt></ruby>レンジはありますか？</> },
      { key: "b", label: <><ruby>電子<rt>でんし</rt></ruby>レンジは<ruby>好<rt>す</rt></ruby>きですか？</> },
      { key: "c", label: <><ruby>電子<rt>でんし</rt></ruby>レンジは<ruby>新<rt>あたら</rt></ruby>しいですか？</> },
    ],
    answer: "a",
    explanation: <>「Nはありますか？」 digunakan untuk menanyakan apakah suatu benda tersedia.</>,
  },
  {
    prompt: <>Jawaban negatif yang benar untuk 「ベッドはありますか？」 adalah…</>,
    options: [
      { key: "a", label: <>はい、あります。</> },
      { key: "b", label: <>ベッドはありません。</> },
      { key: "c", label: <>ベッドが<ruby>好<rt>す</rt></ruby>きです。</> },
    ],
    answer: "b",
    explanation: <>「ありません」 dan 「ないです」 dapat digunakan untuk menyatakan bahwa sesuatu tidak tersedia.</>,
  },
  {
    prompt: <>Kalimat 「<ruby>家<rt>いえ</rt></ruby>は<ruby>静<rt>しず</rt></ruby>かです」 memiliki arti…</>,
    options: [
      { key: "a", label: "Rumahnya luas." },
      { key: "b", label: "Rumahnya tenang." },
      { key: "c", label: "Rumahnya baru." },
    ],
    answer: "b",
    explanation: <>「<ruby>静<rt>しず</rt></ruby>か」 adalah na-adjective. Dalam kalimat, bentuknya 「<ruby>静<rt>しず</rt></ruby>かです」.</>,
  },
  {
    prompt: <>Bentuk negatif yang tepat dari 「<ruby>広<rt>ひろ</rt></ruby>いです」 adalah…</>,
    options: [
      { key: "a", label: <><ruby>広<rt>ひろ</rt></ruby>くないです。</> },
      { key: "b", label: <><ruby>広<rt>ひろ</rt></ruby>いじゃないです。</> },
      { key: "c", label: <><ruby>広<rt>ひろ</rt></ruby>くありませんです。</> },
    ],
    answer: "a",
    explanation: <>Untuk i-adjective, ubah akhiran 「～いです」 menjadi 「～くないです」.</>,
  },
  {
    prompt: <>Bentuk negatif dari na-adjective 「<ruby>静<rt>しず</rt></ruby>かです」 adalah…</>,
    options: [
      { key: "a", label: <><ruby>静<rt>しず</rt></ruby>かくないです。</> },
      { key: "b", label: <><ruby>静<rt>しず</rt></ruby>かじゃないです。</> },
      { key: "c", label: <><ruby>静<rt>しず</rt></ruby>かありません。</> },
    ],
    answer: "b",
    explanation: <>Untuk na-adjective, ubah 「です」 menjadi 「じゃないです」.</>,
  },
  {
    prompt: <>Dalam bahasa Jepang, 「マンション」 biasanya berarti…</>,
    options: [
      { key: "a", label: "Kondominium atau apartemen bertingkat." },
      { key: "b", label: "Rumah besar milik bangsawan." },
      { key: "c", label: "Kamar hotel." },
    ],
    answer: "a",
    explanation: <>「マンション」 dalam konteks tempat tinggal Jepang berarti hunian kolektif bertingkat, bukan mansion mewah dalam bahasa Inggris.</>,
  },
  {
    prompt: <>Tombol 「<ruby>入<rt>いり</rt></ruby>」 pada panel mesin cuci menunjukkan fungsi…</>,
    options: [
      { key: "a", label: "Mematikan daya." },
      { key: "b", label: "Menyalakan daya." },
      { key: "c", label: "Mengubah mode." },
    ],
    answer: "b",
    explanation: <>Tombol 「<ruby>入<rt>いり</rt></ruby>」 menandakan mesin menyala, sedangkan 「<ruby>切<rt>きり</rt></ruby>」 menandakan mesin mati.</>,
  },
  {
    prompt: <>Jika ruangan terasa panas dan ingin menyalakan AC untuk mendinginkan ruangan, tombol yang dipilih adalah…</>,
    options: [
      { key: "a", label: <><ruby>暖房<rt>だんぼう</rt></ruby></> },
      { key: "b", label: <><ruby>停止<rt>ていし</rt></ruby></> },
      { key: "c", label: <><ruby>冷房<rt>れいぼう</rt></ruby></> },
    ],
    answer: "c",
    explanation: <>「<ruby>冷房<rt>れいぼう</rt></ruby>」 adalah mode pendingin. 「<ruby>暖房<rt>だんぼう</rt></ruby>」 adalah mode pemanas dan 「<ruby>停止<rt>ていし</rt></ruby>」 berarti berhenti.</>,
  },
];



export const lessonData = {
  houseTourConversation,
  equipmentConversation,
  describeHouseConversation,
  residenceConversation,
  canDos,
  ratingOptions,
  rooms,
  appliances,
  houseAdjectives,
  residences,
  quizQuestions,
};

export type IrodoriStarterLesson7Data = typeof lessonData;
