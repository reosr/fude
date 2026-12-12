import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const hobbyConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ケンジさんの<ruby>趣味<rt>しゅみ</rt></ruby>は、<ruby>何<rt>なん</rt></ruby>ですか？</>,
    romaji: "Kenji-san no shumi wa, nan desu ka?",
    translation: "Kenji, apa hobimu?",
    audioFileName: "irodori-starter-11-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ええと、<ruby>読書<rt>どくしょ</rt></ruby>です。</>,
    romaji: "Eeto, dokusho desu.",
    translation: "Hmm, membaca buku.",
    audioFileName: "irodori-starter-11-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。どんな<ruby>本<rt>ほん</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Sou desu ka. Donna hon ga suki desu ka?",
    translation: "Begitu ya. Buku seperti apa yang kamu suka?",
    audioFileName: "irodori-starter-11-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ミステリーが<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Misuteri ga suki desu.",
    translation: "Saya suka cerita misteri.",
    audioFileName: "irodori-starter-11-a01-l04.mp3",
  },
];

const favoriteConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>アキコさんは、マンガが<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Akiko-san wa, manga ga suki desu ka?",
    translation: "Akiko, apakah kamu suka manga?",
    audioFileName: "irodori-starter-11-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、<ruby>好<rt>す</rt></ruby>きです。マンガが<ruby>大好<rt>だいす</rt></ruby>きです。</>,
    romaji: "Hai, suki desu. Manga ga daisuki desu.",
    translation: "Ya, saya suka. Saya sangat suka manga.",
    audioFileName: "irodori-starter-11-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>どんなマンガが<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Donna manga ga suki desu ka?",
    translation: "Manga seperti apa yang kamu suka?",
    audioFileName: "irodori-starter-11-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ファンタジーのマンガが<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Fantajii no manga ga suki desu.",
    translation: "Saya suka manga fantasi.",
    audioFileName: "irodori-starter-11-a02-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>スポーツは、<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Supootsu wa, suki desu ka?",
    translation: "Apakah kamu suka olahraga?",
    audioFileName: "irodori-starter-11-a02-l05.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>スポーツは、あまり<ruby>好<rt>す</rt></ruby>きじゃないです。</>,
    romaji: "Supootsu wa, amari suki janai desu.",
    translation: "Saya tidak terlalu suka olahraga.",
    audioFileName: "irodori-starter-11-a02-l06.mp3",
  },
];

const daysOffConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>ユイさんは、<ruby>休<rt>やす</rt></ruby>みの<ruby>日<rt>ひ</rt></ruby>は、いつも<ruby>何<rt>なに</rt></ruby>をしますか？</>,
    romaji: "Yui-san wa, yasumi no hi wa, itsumo nani o shimasu ka?",
    translation: "Yui, apa yang biasanya kamu lakukan saat hari libur?",
    audioFileName: "irodori-starter-11-a03-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>たいてい、うちで<ruby>音楽<rt>おんがく</rt></ruby>を<ruby>聞<rt>き</rt></ruby>きます。</>,
    romaji: "Taitei, uchi de ongaku o kikimasu.",
    translation: "Biasanya, saya mendengarkan musik di rumah.",
    audioFileName: "irodori-starter-11-a03-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ときどき、<ruby>友<rt>とも</rt></ruby>だちと<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>をしますか？</>,
    romaji: "Tokidoki, tomodachi to kaimono o shimasu ka?",
    translation: "Apakah kadang-kadang kamu berbelanja dengan teman?",
    audioFileName: "irodori-starter-11-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。ときどき、<ruby>町<rt>まち</rt></ruby>で<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>をします。</>,
    romaji: "Hai. Tokidoki, machi de kaimono o shimasu.",
    translation: "Ya. Kadang-kadang saya berbelanja di kota.",
    audioFileName: "irodori-starter-11-a03-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>スポーツもしますか？</>,
    romaji: "Supootsu mo shimasu ka?",
    translation: "Apakah kamu juga berolahraga?",
    audioFileName: "irodori-starter-11-a03-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいえ、スポーツはあまりしません。</>,
    romaji: "Iie, supootsu wa amari shimasen.",
    translation: "Tidak, saya tidak terlalu sering berolahraga.",
    audioFileName: "irodori-starter-11-a03-l06.mp3",
  },
];

const profileConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>このプロフィールを<ruby>見<rt>み</rt></ruby>てください。</>,
    romaji: "Kono purofiiru o mite kudasai.",
    translation: "Tolong lihat profil ini.",
    audioFileName: "irodori-starter-11-a04-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ハナさんは、<ruby>何<rt>なに</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？</>,
    romaji: "Hana-san wa, nani ga suki desu ka?",
    translation: "Apa yang disukai Hana?",
    audioFileName: "irodori-starter-11-a04-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>マンガと<ruby>読書<rt>どくしょ</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです。</>,
    romaji: "Manga to dokusho ga suki desu.",
    translation: "Dia suka manga dan membaca.",
    audioFileName: "irodori-starter-11-a04-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。<ruby>休<rt>やす</rt></ruby>みの<ruby>日<rt>ひ</rt></ruby>は、よく<ruby>本<rt>ほん</rt></ruby>を<ruby>読<rt>よ</rt></ruby>みますね。</>,
    romaji: "Sou desu ka. Yasumi no hi wa, yoku hon o yomimasu ne.",
    translation: "Begitu ya. Saat hari libur, dia sering membaca buku, ya.",
    audioFileName: "irodori-starter-11-a04-l04.mp3",
  },
];

const canDos = [
  { id: "simple-hobby-answer", text: "Memberikan jawaban sederhana ketika ditanya tentang hobi." },
  { id: "hobbies-and-favorites", text: "Bertanya dan menjawab tentang hobi serta hal-hal yang disukai." },
  { id: "days-off-activities", text: "Bertanya dan menjawab tentang kegiatan yang dilakukan saat hari libur." },
  { id: "read-social-profile", text: "Membaca profil media sosial sederhana dan memahami hal-hal yang disukai pemiliknya." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const hobbyVocabulary: { jp: ReactNode; reading: string; meaning: string }[] = [
  { jp: <ruby>趣味<rt>しゅみ</rt></ruby>, reading: "shumi", meaning: "Hobi" },
  { jp: "マンガ", reading: "manga", meaning: "Manga (komik Jepang)" },
  { jp: <ruby>読書<rt>どくしょ</rt></ruby>, reading: "dokusho", meaning: "Membaca buku" },
  { jp: <ruby>音楽<rt>おんがく</rt></ruby>, reading: "ongaku", meaning: "Musik" },
  { jp: <ruby>映画<rt>えいが</rt></ruby>, reading: "eiga", meaning: "Film" },
  { jp: <><ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby></>, reading: "kaimono", meaning: "Belanja" },
  { jp: <ruby>料理<rt>りょうり</rt></ruby>, reading: "ryouri", meaning: "Memasak" },
  { jp: "ゲーム", reading: "geemu", meaning: "Game" },
  { jp: "スポーツ", reading: "supootsu", meaning: "Olahraga" },
  { jp: <ruby>散歩<rt>さんぽ</rt></ruby>, reading: "sanpo", meaning: "Jalan santai" },
  { jp: <ruby>掃除<rt>そうじ</rt></ruby>, reading: "souji", meaning: "Membersihkan" },
  { jp: <ruby>洗濯<rt>せんたく</rt></ruby>, reading: "sentaku", meaning: "Mencuci pakaian" },
  { jp: <ruby>勉強<rt>べんきょう</rt></ruby>, reading: "benkyou", meaning: "Belajar" },
  { jp: <><ruby>友<rt>とも</rt></ruby>だち</>, reading: "tomodachi", meaning: "Teman" },
  { jp: <><ruby>休<rt>やす</rt></ruby>みの<ruby>日<rt>ひ</rt></ruby></>, reading: "yasumi no hi", meaning: "Hari libur" },
  { jp: <ruby>公園<rt>こうえん</rt></ruby>, reading: "kouen", meaning: "Taman" },
];

const activityWords: { jp: ReactNode; reading: string; meaning: string }[] = [
  { jp: <><ruby>読<rt>よ</rt></ruby>みます</>, reading: "yomimasu", meaning: "Membaca" },
  { jp: <><ruby>聞<rt>き</rt></ruby>きます</>, reading: "kikimasu", meaning: "Mendengarkan" },
  { jp: <><ruby>見<rt>み</rt></ruby>ます</>, reading: "mimasu", meaning: "Menonton / melihat" },
  { jp: "します", reading: "shimasu", meaning: "Melakukan" },
  { jp: <><ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>をします</>, reading: "kaimono o shimasu", meaning: "Berbelanja" },
  { jp: <><ruby>料理<rt>りょうり</rt></ruby>をします</>, reading: "ryouri o shimasu", meaning: "Memasak" },
  { jp: <><ruby>散歩<rt>さんぽ</rt></ruby>します</>, reading: "sanpo shimasu", meaning: "Berjalan-jalan" },
  { jp: <><ruby>勉強<rt>べんきょう</rt></ruby>します</>, reading: "benkyou shimasu", meaning: "Belajar" },
];

const practiceTasks: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: "Apa hobi Kenji dalam dialog pertama?",
    options: [
      { key: "a", label: "Olahraga" },
      { key: "b", label: "Membaca buku" },
      { key: "c", label: "Memasak" },
    ],
    answer: "b",
    explanation: <>Kenji menjawab 「<ruby>読書<rt>どくしょ</rt></ruby>です」, yaitu membaca buku.</>,
  },
  {
    prompt: "Manga seperti apa yang disukai Akiko?",
    options: [
      { key: "a", label: "Fantasi" },
      { key: "b", label: "Misteri" },
      { key: "c", label: "Komedi" },
    ],
    answer: "a",
    explanation: <>Akiko mengatakan 「ファンタジーのマンガが<ruby>好<rt>す</rt></ruby>きです」.</>,
  },
  {
    prompt: "Apa arti 「あまり好きじゃないです」?",
    options: [
      { key: "a", label: "Sangat suka" },
      { key: "b", label: "Tidak terlalu suka" },
      { key: "c", label: "Tidak tahu" },
    ],
    answer: "b",
    explanation: <>あまり dipakai bersama bentuk negatif untuk menyatakan tingkat kesukaan yang rendah.</>,
  },
  {
    prompt: "Apa yang biasanya Yui lakukan saat hari libur?",
    options: [
      { key: "a", label: "Mendengarkan musik di rumah" },
      { key: "b", label: "Bekerja di kantor" },
      { key: "c", label: "Menonton pertandingan" },
    ],
    answer: "a",
    explanation: <>Yui berkata 「たいてい、うちで<ruby>音楽<rt>おんがく</rt></ruby>を<ruby>聞<rt>き</rt></ruby>きます」.</>,
  },
  {
    prompt: "Apa kegiatan yang kadang-kadang dilakukan Yui bersama temannya?",
    options: [
      { key: "a", label: "Belajar di perpustakaan" },
      { key: "b", label: "Berbelanja di kota" },
      { key: "c", label: "Memasak di rumah" },
    ],
    answer: "b",
    explanation: <>Yui mengatakan 「ときどき、<ruby>町<rt>まち</rt></ruby>で<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>をします」.</>,
  },
  {
    prompt: "Apa hobi Hana yang tertulis pada profil fiktif?",
    options: [
      { key: "a", label: "Manga dan membaca" },
      { key: "b", label: "Memasak dan olahraga" },
      { key: "c", label: "Musik dan belanja" },
    ],
    answer: "a",
    explanation: <>Di profil tertulis 「マンガと<ruby>読書<rt>どくしょ</rt></ruby>が<ruby>好<rt>す</rt></ruby>きです」.</>,
  },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: "Bagaimana menanyakan hobi seseorang?",
    options: [
      { key: "a", label: <><ruby>趣味<rt>しゅみ</rt></ruby>は<ruby>何<rt>なん</rt></ruby>ですか？</> },
      { key: "b", label: <><ruby>趣味<rt>しゅみ</rt></ruby>はどこですか？</> },
      { key: "c", label: <><ruby>趣味<rt>しゅみ</rt></ruby>はいつですか？</> },
    ],
    answer: "a",
    explanation: <>「Nは<ruby>何<rt>なん</rt></ruby>ですか？」 digunakan untuk menanyakan informasi tentang topik N.</>,
  },
  {
    prompt: "Apa arti 「どんなマンガが好きですか？」?",
    options: [
      { key: "a", label: "Apakah kamu membaca manga?" },
      { key: "b", label: "Manga seperti apa yang kamu suka?" },
      { key: "c", label: "Di mana kamu membeli manga?" },
    ],
    answer: "b",
    explanation: <>どんな diletakkan sebelum kata benda untuk menanyakan jenis atau karakteristiknya.</>,
  },
  {
    prompt: "Pilih jawaban yang berarti “Saya sangat suka musik.”",
    options: [
      { key: "a", label: <><ruby>音楽<rt>おんがく</rt></ruby>が<ruby>大好<rt>だいす</rt></ruby>きです。</> },
      { key: "b", label: <><ruby>音楽<rt>おんがく</rt></ruby>はあまり<ruby>好<rt>す</rt></ruby>きじゃないです。</> },
      { key: "c", label: <><ruby>音楽<rt>おんがく</rt></ruby>をぜんぜん<ruby>聞<rt>き</rt></ruby>きません。</> },
    ],
    answer: "a",
    explanation: <>大好きです menyatakan sangat suka.</>,
  },
  {
    prompt: "Ungkapan mana yang berarti “tidak terlalu suka”?",
    options: [
      { key: "a", label: "とても好きです。" },
      { key: "b", label: "あまり好きじゃないです。" },
      { key: "c", label: "大好きです。" },
    ],
    answer: "b",
    explanation: <>あまり diikuti bentuk negatif, misalnya 好きじゃないです.</>,
  },
  {
    prompt: "Kata keterangan frekuensi yang berarti “kadang-kadang” adalah…",
    options: [
      { key: "a", label: "いつも" },
      { key: "b", label: "ときどき" },
      { key: "c", label: "ぜんぜん" },
    ],
    answer: "b",
    explanation: <>ときどき menunjukkan kegiatan yang dilakukan sesekali.</>,
  },
  {
    prompt: "Kata keterangan mana yang biasanya dipakai bersama kata kerja negatif untuk berarti “sama sekali tidak”?",
    options: [
      { key: "a", label: "ぜんぜん" },
      { key: "b", label: "たいてい" },
      { key: "c", label: "よく" },
    ],
    answer: "a",
    explanation: <>ぜんぜん dipakai bersama bentuk negatif, misalnya ぜんぜんしません.</>,
  },
  {
    prompt: "Partikel と pada 「友だちと買い物をします」 menunjukkan…",
    options: [
      { key: "a", label: "Tempat kegiatan" },
      { key: "b", label: "Orang yang melakukan kegiatan bersama" },
      { key: "c", label: "Waktu kegiatan" },
    ],
    answer: "b",
    explanation: <>と setelah nama orang menunjukkan dengan siapa kegiatan dilakukan.</>,
  },
  {
    prompt: "Partikel で pada 「公園で散歩します」 menunjukkan…",
    options: [
      { key: "a", label: "Tempat kegiatan" },
      { key: "b", label: "Orang yang menemani" },
      { key: "c", label: "Hal yang disukai" },
    ],
    answer: "a",
    explanation: <>で setelah kata tempat menunjukkan lokasi suatu kegiatan.</>,
  },
  {
    prompt: "Bentuk negatif yang tepat dari 「テレビを見ます」 adalah…",
    options: [
      { key: "a", label: "テレビを見ません。" },
      { key: "b", label: "テレビを見ないですか。" },
      { key: "c", label: "テレビを見じゃないです。" },
    ],
    answer: "a",
    explanation: <>Bentuk negatif sopan dari kata kerja ～ます adalah ～ません.</>,
  },
  {
    prompt: "Hana sering membaca buku. Kata yang paling sesuai untuk “sering” adalah…",
    options: [
      { key: "a", label: "あまり" },
      { key: "b", label: "よく" },
      { key: "c", label: "ぜんぜん" },
    ],
    answer: "b",
    explanation: <>よく berarti sering dan digunakan dengan kata kerja bentuk positif.</>,
  },
];



export const lessonData = {
  hobbyConversation,
  favoriteConversation,
  daysOffConversation,
  profileConversation,
  canDos,
  ratingOptions,
  hobbyVocabulary,
  activityWords,
  practiceTasks,
  quizQuestions,
};

export type IrodoriStarterLesson11Data = typeof lessonData;
