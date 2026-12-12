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

const speakers = IRODORI_SPEAKERS;

const holidayPlanConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ケンジさん、<ruby>今度<rt>こんど</rt></ruby>の<ruby>休<rt>やす</rt></ruby>みはどうしますか？</>,
    romaji: "Kenji-san, kondo no yasumi wa dou shimasu ka?",
    translation: "Kenji, apa rencanamu untuk libur berikutnya?",
    audioFileName: "irodori-starter-18-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>どこか<ruby>旅行<rt>りょこう</rt></ruby>したいです。</>,
    romaji: "Dokoka ryokou shitai desu.",
    translation: "Saya ingin bepergian ke suatu tempat.",
    audioFileName: "irodori-starter-18-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいですね。どこへ<ruby>行<rt>い</rt></ruby>きたいですか？</>,
    romaji: "Ii desu ne. Doko e ikitai desu ka?",
    translation: "Wah, bagus. Kamu ingin pergi ke mana?",
    audioFileName: "irodori-starter-18-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>山<rt>やま</rt></ruby>の<ruby>近<rt>ちか</rt></ruby>くへ<ruby>行<rt>い</rt></ruby>きたいです。ゆっくりしたいです。</>,
    romaji: "Yama no chikaku e ikitai desu. Yukkuri shitai desu.",
    translation: "Saya ingin pergi ke daerah pegunungan. Saya ingin bersantai.",
    audioFileName: "irodori-starter-18-a01-l04.mp3",
  },
];

const japanWishConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>アキコさん、<ruby>日本<rt>にほん</rt></ruby>で<ruby>何<rt>なに</rt></ruby>がしたいですか？</>,
    romaji: "Akiko-san, Nihon de nani ga shitai desu ka?",
    translation: "Akiko, apa yang ingin kamu lakukan di Jepang?",
    audioFileName: "irodori-starter-18-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>新幹線<rt>しんかんせん</rt></ruby>に<ruby>乗<rt>の</rt></ruby>りたいです。</>,
    romaji: "Shinkansen ni noritai desu.",
    translation: "Saya ingin naik Shinkansen.",
    audioFileName: "irodori-starter-18-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>そうですか。ほかに、<ruby>何<rt>なに</rt></ruby>がしたいですか？</>,
    romaji: "Sou desu ka. Hoka ni, nani ga shitai desu ka?",
    translation: "Begitu, ya. Selain itu, apa lagi yang ingin kamu lakukan?",
    audioFileName: "irodori-starter-18-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>おいしいお<ruby>菓子<rt>かし</rt></ruby>が<ruby>食<rt>た</rt></ruby>べたいです。あと、<ruby>雪<rt>ゆき</rt></ruby>も<ruby>見<rt>み</rt></ruby>たいです。</>,
    romaji: "Oishii okashi ga tabetai desu. Ato, yuki mo mitai desu.",
    translation: "Saya ingin makan camilan yang enak. Selain itu, saya juga ingin melihat salju.",
    audioFileName: "irodori-starter-18-a02-l04.mp3",
  },
];

const tripConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ソウタさん、<ruby>週末<rt>しゅうまつ</rt></ruby>はどこへ<ruby>行<rt>い</rt></ruby>きましたか？</>,
    romaji: "Souta-san, shuumatsu wa doko e ikimashita ka?",
    translation: "Sota, akhir pekan kemarin pergi ke mana?",
    audioFileName: "irodori-starter-18-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>海<rt>うみ</rt></ruby>の<ruby>近<rt>ちか</rt></ruby>くへ<ruby>行<rt>い</rt></ruby>きました。</>,
    romaji: "Umi no chikaku e ikimashita.",
    translation: "Saya pergi ke kawasan pantai.",
    audioFileName: "irodori-starter-18-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そこで、<ruby>何<rt>なに</rt></ruby>をしましたか？</>,
    romaji: "Soko de, nani o shimashita ka?",
    translation: "Di sana, apa yang kamu lakukan?",
    audioFileName: "irodori-starter-18-a03-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>まず、<ruby>船<rt>ふね</rt></ruby>に<ruby>乗<rt>の</rt></ruby>りました。それから、<ruby>海<rt>うみ</rt></ruby>の<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>撮<rt>と</rt></ruby>りました。</>,
    romaji: "Mazu, fune ni norimashita. Sorekara, umi no shashin o torimashita.",
    translation: "Pertama, saya naik kapal. Setelah itu, saya mengambil foto laut.",
    audioFileName: "irodori-starter-18-a03-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>どうでしたか？</>,
    romaji: "Dou deshita ka?",
    translation: "Bagaimana perjalanannya?",
    audioFileName: "irodori-starter-18-a03-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>とても<ruby>楽<rt>たの</rt></ruby>しかったです。それに、<ruby>景色<rt>けしき</rt></ruby>もきれいでした。</>,
    romaji: "Totemo tanoshikatta desu. Sore ni, keshiki mo kirei deshita.",
    translation: "Sangat menyenangkan. Pemandangannya juga indah.",
    audioFileName: "irodori-starter-18-a03-l06.mp3",
  },
];

const socialPostConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ユイさん、<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>見<rt>み</rt></ruby>ました。どこへ<ruby>行<rt>い</rt></ruby>きましたか？</>,
    romaji: "Yui-san, shashin o mimashita. Doko e ikimashita ka?",
    translation: "Yui, saya melihat fotomu. Kamu pergi ke mana?",
    audioFileName: "irodori-starter-18-a04-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>日曜日<rt>にちようび</rt></ruby>に、<ruby>公園<rt>こうえん</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きました。</>,
    romaji: "Nichiyoubi ni, kouen e ikimashita.",
    translation: "Hari Minggu saya pergi ke taman.",
    audioFileName: "irodori-starter-18-a04-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そこで、<ruby>何<rt>なに</rt></ruby>をしましたか？</>,
    romaji: "Soko de, nani o shimashita ka?",
    translation: "Di sana, apa yang kamu lakukan?",
    audioFileName: "irodori-starter-18-a04-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>お<ruby>弁当<rt>べんとう</rt></ruby>を<ruby>食<rt>た</rt></ruby>べました。とてもおいしかったです。</>,
    romaji: "Obentou o tabemashita. Totemo oishikatta desu.",
    translation: "Saya makan bento. Rasanya enak sekali.",
    audioFileName: "irodori-starter-18-a04-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>いいですね。<ruby>次<rt>つぎ</rt></ruby>は、<ruby>何<rt>なに</rt></ruby>をしたいですか？</>,
    romaji: "Ii desu ne. Tsugi wa, nani o shitai desu ka?",
    translation: "Wah, seru, ya. Lain kali, kamu ingin melakukan apa?",
    audioFileName: "irodori-starter-18-a04-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こんどは、<ruby>海<rt>うみ</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きたいです。</>,
    romaji: "Kondo wa, umi e ikitai desu.",
    translation: "Lain kali, saya ingin pergi ke laut.",
    audioFileName: "irodori-starter-18-a04-l06.mp3",
  },
];

const invitationConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>らいしゅうの<ruby>休<rt>やす</rt></ruby>み、いっしょにどこか<ruby>行<rt>い</rt></ruby>きませんか？</>,
    romaji: "Raishuu no yasumi, issho ni dokoka ikimasen ka?",
    translation: "Libur minggu depan, mau pergi ke suatu tempat bersama?",
    audioFileName: "irodori-starter-18-a05-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいですね。どこへ<ruby>行<rt>い</rt></ruby>きたいですか？</>,
    romaji: "Ii desu ne. Doko e ikitai desu ka?",
    translation: "Boleh juga. Kamu ingin pergi ke mana?",
    audioFileName: "irodori-starter-18-a05-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>みどり<ruby>公園<rt>こうえん</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きたいです。</>,
    romaji: "Midori kouen e ikitai desu.",
    translation: "Saya ingin pergi ke Taman Midori.",
    audioFileName: "irodori-starter-18-a05-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいですね。いっしょに<ruby>行<rt>い</rt></ruby>きましょう。</>,
    romaji: "Ii desu ne. Issho ni ikimashou.",
    translation: "Boleh juga. Ayo kita pergi bersama.",
    audioFileName: "irodori-starter-18-a05-l04.mp3",
  },
];

const canDos = [
  { id: "ask-answer-holiday-wishes", text: "Bertanya dan menjawab tentang hal yang ingin dilakukan pada hari libur." },
  { id: "answer-japan-wishes", text: "Memberi jawaban sederhana tentang hal yang ingin dilakukan di Jepang." },
  { id: "write-holiday-post", text: "Menulis unggahan singkat tentang kegiatan pada hari libur." },
  { id: "describe-trip-sequence", text: "Menceritakan dua kegiatan dalam perjalanan secara berurutan dengan それから." },
  { id: "share-trip-impressions", text: "Menyampaikan beberapa kesan tentang perjalanan dengan それに dan でも." },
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
    prompt: <>Pilih bentuk ～たいです dari 「行きます」 (pergi).</>,
    options: [
      { key: "a", label: "行きたいです" },
      { key: "b", label: "行きますたいです" },
      { key: "c", label: "行きてたいです" },
    ],
    answer: "a",
    explanation: <>Lepaskan ます dari <ruby>行<rt>い</rt></ruby>きます, lalu tambahkan たいです: <ruby>行<rt>い</rt></ruby>きたいです.</>,
  },
  {
    prompt: <>Lengkapi kalimat: 「温泉 ___ 入りたいです。」</>,
    options: [
      { key: "a", label: "が" },
      { key: "b", label: "に" },
      { key: "c", label: "で" },
    ],
    answer: "b",
    explanation: <>Untuk menyatakan kegiatan berendam di onsen, 温泉に<ruby>入<rt>はい</rt></ruby>ります adalah pola yang dipakai. Partikel に menunjukkan tujuan / tempat masuk pada ungkapan ini.</>,
  },
  {
    prompt: <>Apa arti 「どこか旅行したいです」?</>,
    options: [
      { key: "a", label: "Saya tidak ingin bepergian ke mana pun." },
      { key: "b", label: "Saya ingin bepergian ke suatu tempat." },
      { key: "c", label: "Saya sedang mencari alamat." },
    ],
    answer: "b",
    explanation: <>どこか berarti suatu tempat yang belum ditentukan.</>,
  },
  {
    prompt: <>Pilih partikel penunjuk arah yang dibaca “e”.</>,
    options: [
      { key: "a", label: "へ" },
      { key: "b", label: "で" },
      { key: "c", label: "と" },
    ],
    answer: "a",
    explanation: <>Partikel へ ditulis へ tetapi dibaca “e”. Partikel ini dapat dipakai bersama kata kerja perpindahan seperti <ruby>行<rt>い</rt></ruby>きます.</>,
  },
  {
    prompt: <>Kata penghubung yang menambahkan keinginan lain, seperti “selain itu”, adalah …</>,
    options: [
      { key: "a", label: "でも" },
      { key: "b", label: "あと" },
      { key: "c", label: "それから" },
    ],
    answer: "b",
    explanation: <>あと menambahkan informasi atau keinginan lain. Contoh: <ruby>雪<rt>ゆき</rt></ruby>が<ruby>見<rt>み</rt></ruby>たいです。あと、<ruby>温泉<rt>おんせん</rt></ruby>にも<ruby>入<rt>はい</rt></ruby>りたいです.</>,
  },
  {
    prompt: <>Urutan dua kegiatan “naik kapal, setelah itu mengambil foto” memakai …</>,
    options: [
      { key: "a", label: "それに" },
      { key: "b", label: "でも" },
      { key: "c", label: "それから" },
    ],
    answer: "c",
    explanation: <>それから menghubungkan dua kejadian yang diceritakan sesuai urutan waktu.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Apa bentuk ～たいです dari 「食べます」?</>,
    options: [
      { key: "a", label: "食べたいです" },
      { key: "b", label: "食べますたいです" },
      { key: "c", label: "食べたいます" },
    ],
    answer: "a",
    explanation: <>Ambil bentuk masu <ruby>食<rt>た</rt></ruby>べます, lepaskan ます, lalu tambahkan たいです.</>,
  },
  {
    prompt: <>Pilih kalimat yang berarti “Saya ingin melihat salju.”</>,
    options: [
      { key: "a", label: <>雪を見ました。</> },
      { key: "b", label: <>雪が見たいです。</> },
      { key: "c", label: <>雪に見ます。</> },
    ],
    answer: "b",
    explanation: <>Untuk menyatakan keinginan, gunakan <ruby>見<rt>み</rt></ruby>たいです. Partikel が sering dipakai untuk objek pada pola ～たいです.</>,
  },
  {
    prompt: <>Apa arti 「どこか行きたいです」?</>,
    options: [
      { key: "a", label: "Saya ingin pergi ke suatu tempat." },
      { key: "b", label: "Saya tahu tempat itu." },
      { key: "c", label: "Saya tidak pergi ke mana pun." },
    ],
    answer: "a",
    explanation: <>どこか berarti suatu tempat yang belum ditentukan.</>,
  },
  {
    prompt: <>Kalimat yang benar untuk “Saya ingin pergi ke Kyoto” adalah …</>,
    options: [
      { key: "a", label: <>京都で<ruby>行<rt>い</rt></ruby>きたいです。</> },
      { key: "b", label: <>京都へ<ruby>行<rt>い</rt></ruby>きたいです。</> },
      { key: "c", label: <>京都を<ruby>行<rt>い</rt></ruby>きたいです。</> },
    ],
    answer: "b",
    explanation: <>へ menunjukkan arah setelah nama tempat dan dibaca “e”. 京都に<ruby>行<rt>い</rt></ruby>きたいです juga benar.</>,
  },
  {
    prompt: <>Kalimat 「あと、雪も見たいです」 menyatakan …</>,
    options: [
      { key: "a", label: "Keinginan tambahan." },
      { key: "b", label: "Urutan kegiatan yang telah selesai." },
      { key: "c", label: "Pertentangan pendapat." },
    ],
    answer: "a",
    explanation: <>あと dipakai untuk menambahkan informasi atau keinginan lain.</>,
  },
  {
    prompt: <>Penghubung yang cocok untuk urutan “Pertama pergi ke taman. Setelah itu makan bento.” adalah …</>,
    options: [
      { key: "a", label: "でも" },
      { key: "b", label: "それから" },
      { key: "c", label: "それに" },
    ],
    answer: "b",
    explanation: <>それから menghubungkan dua tindakan secara kronologis.</>,
  },
  {
    prompt: <>Penghubung untuk menambahkan kesan lain yang searah adalah …</>,
    options: [
      { key: "a", label: "それに" },
      { key: "b", label: "でも" },
      { key: "c", label: "どこか" },
    ],
    answer: "a",
    explanation: <>それに berarti selain itu / ditambah lagi dan menghubungkan dua kesan yang saling melengkapi.</>,
  },
  {
    prompt: <>Pilih kalimat yang menunjukkan pertentangan “Makanannya enak, tetapi agak mahal.”</>,
    options: [
      { key: "a", label: "おいしかったです。それから、高かったです。" },
      { key: "b", label: "おいしかったです。でも、ちょっと高かったです。" },
      { key: "c", label: "おいしかったです。それに、安かったです。" },
    ],
    answer: "b",
    explanation: <>でも menghubungkan dua kalimat yang maknanya berlawanan atau kontras.</>,
  },
  {
    prompt: <>Ungkapan sopan untuk mengajak teman pergi ke suatu tempat bersama adalah …</>,
    options: [
      { key: "a", label: <>いっしょにどこか<ruby>行<rt>い</rt></ruby>きませんか？</> },
      { key: "b", label: <>どこにも<ruby>行<rt>い</rt></ruby>きません。</> },
      { key: "c", label: <>どこで<ruby>行<rt>い</rt></ruby>きますか？</> },
    ],
    answer: "a",
    explanation: <>いっしょにどこか<ruby>行<rt>い</rt></ruby>きませんか？ adalah ajakan untuk pergi ke suatu tempat bersama.</>,
  },
  {
    prompt: <>Apa informasi yang cocok ditulis pada unggahan tentang hari libur?</>,
    options: [
      { key: "a", label: "Tempat yang dikunjungi, kegiatan, kesan, dan keinginan berikutnya." },
      { key: "b", label: "Hanya daftar angka tanpa penjelasan." },
      { key: "c", label: "Hanya nama orang tanpa cerita." },
    ],
    answer: "a",
    explanation: <>Unggahan sederhana bisa berisi ke mana pergi, apa yang dilakukan, bagaimana kesannya, dan apa yang ingin dilakukan selanjutnya.</>,
  },
];

const holidayWords = [
  ["休み", "やすみ · yasumi", "Hari libur"],
  ["今度", "こんど · kondo", "Lain kali / mendatang"],
  ["予定", "よてい · yotei", "Rencana"],
  ["連休", "れんきゅう · renkyuu", "Libur berurutan"],
  ["夏休み", "なつやすみ · natsuyasumi", "Libur musim panas"],
  ["旅行", "りょこう · ryokou", "Perjalanan"],
  ["どこか", "dokoka", "Suatu tempat"],
  ["ゆっくりする", "yukkuri suru", "Bersantai"],
  ["友だちに会う", "ともだちにあう", "Bertemu teman"],
  ["買い物する", "かいものする", "Berbelanja"],
];

const wishWords = [
  ["温泉に入る", "おんせんにはいる", "Berendam di onsen (pemandian air panas khas Jepang)"],
  ["雪を見る", "ゆきをみる", "Melihat salju"],
  ["新幹線に乗る", "しんかんせんにのる", "Naik Shinkansen"],
  ["富士山に登る", "ふじさんにのぼる", "Mendaki Gunung Fuji"],
  ["京都へ行く", "きょうとへいく", "Pergi ke Kyoto"],
  ["船に乗る", "ふねにのる", "Naik kapal"],
  ["写真を撮る", "しゃしんをとる", "Mengambil foto"],
  ["お菓子を食べる", "おかしをたべる", "Makan kue / camilan"],
  ["景色を見る", "けしきをみる", "Melihat pemandangan"],
  ["家で休む", "いえでやすむ", "Beristirahat di rumah"],
];

const connectors = [
  ["あと", "selain itu / juga", "Menambahkan rencana atau keinginan lain.", "Ato"],
  ["それから", "setelah itu", "Mengurutkan dua kegiatan berdasarkan waktu.", "Sorekara"],
  ["それに", "ditambah lagi", "Menambahkan kesan lain yang searah.", "Sore ni"],
  ["でも", "tetapi", "Menghubungkan dua kesan yang berlawanan.", "Demo"],
];

const kanjiWords = [
  ["温泉", "おんせん · onsen", "Onsen (pemandian air panas khas Jepang)"],
  ["旅行", "りょこう · ryokou", "Perjalanan"],
  ["家族", "かぞく · kazoku", "Keluarga"],
  ["友だち", "ともだち · tomodachi", "Teman"],
  ["予定", "よてい · yotei", "Rencana"],
  ["週末", "しゅうまつ · shuumatsu", "Akhir pekan"],
  ["連休", "れんきゅう · renkyuu", "Libur berurutan"],
  ["景色", "けしき · keshiki", "Pemandangan"],
];



export const lessonData = {
  speakers,
  holidayPlanConversation,
  japanWishConversation,
  tripConversation,
  socialPostConversation,
  invitationConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  holidayWords,
  wishWords,
  connectors,
  kanjiWords,
};

export type IrodoriStarterLesson18Data = typeof lessonData;
