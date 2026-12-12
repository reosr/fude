import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

const noticeConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>この<ruby>案内<rt>あんない</rt></ruby>を<ruby>見<rt>み</rt></ruby>てください。<ruby>来週<rt>らいしゅう</rt></ruby>、イベントがあります。</>,
    romaji: "Kono annai o mite kudasai. Raishuu, ibento ga arimasu.",
    translation: "Tolong lihat pengumuman ini. Minggu depan ada acara.",
    audioFileName: "irodori-starter-12-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>いつですか？</>,
    romaji: "Itsu desu ka?",
    translation: "Kapan acaranya?",
    audioFileName: "irodori-starter-12-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>5<ruby>月<rt>がつ</rt></ruby>17<ruby>日<rt>にち</rt></ruby>、<ruby>日曜日<rt>にちようび</rt></ruby>です。</>,
    romaji: "Gogatsu juushichinichi, nichiyoubi desu.",
    translation: "Tanggal 17 Mei, hari Minggu.",
    audioFileName: "irodori-starter-12-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>どこですか？</>,
    romaji: "Doko desu ka?",
    translation: "Di mana acaranya?",
    audioFileName: "irodori-starter-12-a01-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>青葉<rt>あおば</rt></ruby><ruby>公園<rt>こうえん</rt></ruby>です。<ruby>入場<rt>にゅうじょう</rt></ruby><ruby>無料<rt>むりょう</rt></ruby>ですよ。</>,
    romaji: "Aoba kouen desu. Nyuujou muryou desu yo.",
    translation: "Di Taman Aoba. Masuknya gratis.",
    audioFileName: "irodori-starter-12-a01-l05.mp3",
  },
];

const attendanceConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ユイさん、5<ruby>月<rt>がつ</rt></ruby>17<ruby>日<rt>にち</rt></ruby>の<ruby>本<rt>ほん</rt></ruby>のイベントに<ruby>行<rt>い</rt></ruby>きますか？</>,
    romaji: "Yui-san, gogatsu juushichinichi no hon no ibento ni ikimasu ka?",
    translation: "Yui, apakah kamu akan pergi ke acara buku tanggal 17 Mei?",
    audioFileName: "irodori-starter-12-a02-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、<ruby>行<rt>い</rt></ruby>きます。とても<ruby>楽<rt>たの</rt></ruby>しみです。</>,
    romaji: "Hai, ikimasu. Totemo tanoshimi desu.",
    translation: "Ya, saya akan pergi. Saya sangat menantikannya.",
    audioFileName: "irodori-starter-12-a02-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。わたしも<ruby>行<rt>い</rt></ruby>きます。</>,
    romaji: "Sou desu ka. Watashi mo ikimasu.",
    translation: "Begitu ya. Saya juga akan pergi.",
    audioFileName: "irodori-starter-12-a02-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、<ruby>会場<rt>かいじょう</rt></ruby>で<ruby>会<rt>あ</rt></ruby>いましょう。</>,
    romaji: "Jaa, kaijou de aimashou.",
    translation: "Kalau begitu, kita bertemu di lokasi acara, ya.",
    audioFileName: "irodori-starter-12-a02-l04.mp3",
  },
];

const invitationConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>土曜日に、いっしょに<ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>に<ruby>行<rt>い</rt></ruby>きませんか？</>,
    romaji: "Doyoubi ni, issho ni eiga o mi ni ikimasen ka?",
    translation: "Mau pergi menonton film bersama hari Sabtu?",
    audioFileName: "irodori-starter-12-a03-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>いいですね。<ruby>何時<rt>なんじ</rt></ruby>からですか？</>,
    romaji: "Ii desu ne. Nanji kara desu ka?",
    translation: "Boleh juga. Mulai pukul berapa?",
    audioFileName: "irodori-starter-12-a03-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>2<ruby>時<rt>じ</rt></ruby>からです。</>,
    romaji: "Niji kara desu.",
    translation: "Mulai pukul dua.",
    audioFileName: "irodori-starter-12-a03-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、だいじょうぶです。いっしょに<ruby>行<rt>い</rt></ruby>きましょう。</>,
    romaji: "Hai, daijoubu desu. Issho ni ikimashou.",
    translation: "Ya, saya bisa. Ayo pergi bersama.",
    audioFileName: "irodori-starter-12-a03-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>よかったです。じゃあ、<ruby>土曜日<rt>どようび</rt></ruby>に。</>,
    romaji: "Yokatta desu. Jaa, doyoubi ni.",
    translation: "Syukurlah. Kalau begitu, sampai hari Sabtu.",
    audioFileName: "irodori-starter-12-a03-l05.mp3",
  },
];

const messageConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>アキコさんからメッセージです。「<ruby>明日<rt>あした</rt></ruby>、みんなで<ruby>公園<rt>こうえん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きませんか？」</>,
    romaji: "Akiko-san kara messeeji desu. Ashita, minna de kouen ni ikimasen ka?",
    translation: "Ada pesan dari Akiko: “Besok, mau pergi ke taman bersama-sama?”",
    audioFileName: "irodori-starter-12-a04-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いいですね。わたしも<ruby>行<rt>い</rt></ruby>きます。</>,
    romaji: "Ii desu ne. Watashi mo ikimasu.",
    translation: "Boleh juga. Saya ikut.",
    audioFileName: "irodori-starter-12-a04-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>もし<ruby>行<rt>い</rt></ruby>けないときは、どう<ruby>返事<rt>へんじ</rt></ruby>しますか？</>,
    romaji: "Moshi ikenai toki wa, dou henji shimasu ka?",
    translation: "Kalau tidak bisa ikut, bagaimana cara membalasnya?",
    audioFileName: "irodori-starter-12-a04-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>「ごめんなさい。<ruby>明日<rt>あした</rt></ruby>はちょっと……。また<ruby>今度<rt>こんど</rt></ruby>おねがいします。」</>,
    romaji: "Gomennasai. Ashita wa chotto... Mata kondo onegai shimasu.",
    translation: "“Maaf, besok agak sulit. Lain kali, ya.”",
    audioFileName: "irodori-starter-12-a04-l04.mp3",
  },
];

const canDos = [
  { id: "read-event-notice", text: "Membaca pengumuman acara dan menemukan informasi penting seperti tanggal, waktu, dan tempat." },
  { id: "ask-event-attendance", text: "Bertanya dan menjawab apakah seseorang akan pergi ke suatu acara." },
  { id: "invite-and-availability", text: "Mengajak seseorang melakukan kegiatan bersama dan menyampaikan apakah waktunya cocok." },
  { id: "reply-to-invitation", text: "Membaca undangan singkat dari teman dan menulis balasan yang sesuai." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const eventNotices = [
  {
    id: "book",
    title: "Pameran Buku Aoba",
    date: "5月17日",
    reading: "Gogatsu juushichinichi",
    time: "10.00–15.00",
    place: "青葉公園（Aoba Park）",
    fee: "入場無料 · Gratis",
    description: "Bazar buku dan kegiatan membaca",
  },
  {
    id: "film",
    title: "Hari Film Komunitas",
    date: "6月8日（月）",
    reading: "Rokugatsu youka · Getsuyoubi",
    time: "13.30–16.00",
    place: "中央ホール（Aula Chuo）",
    fee: "300円 · 300 yen",
    description: "Pemutaran film dan diskusi",
  },
  {
    id: "culture",
    title: "Festival Budaya",
    date: "7月19日（日）",
    reading: "Shichigatsu juukunichi · Nichiyoubi",
    time: "11.00–17.00",
    place: "みどり広場（Lapangan Midori）",
    fee: "入場無料 · Gratis",
    description: "Pameran seni, permainan, dan pertunjukan",
  },
];

const monthWords = [
  ["1月", "いちがつ", "ichigatsu"],
  ["2月", "にがつ", "nigatsu"],
  ["3月", "さんがつ", "sangatsu"],
  ["4月", "しがつ", "shigatsu"],
  ["5月", "ごがつ", "gogatsu"],
  ["6月", "ろくがつ", "rokugatsu"],
  ["7月", "しちがつ", "shichigatsu"],
  ["8月", "はちがつ", "hachigatsu"],
  ["9月", "くがつ", "kugatsu"],
  ["10月", "じゅうがつ", "juugatsu"],
  ["11月", "じゅういちがつ", "juuichigatsu"],
  ["12月", "じゅうにがつ", "juunigatsu"],
];

const dateWords = [
  ["1日", "ついたち", "tsuitachi"],
  ["2日", "ふつか", "futsuka"],
  ["3日", "みっか", "mikka"],
  ["4日", "よっか", "yokka"],
  ["5日", "いつか", "itsuka"],
  ["6日", "むいか", "muika"],
  ["7日", "なのか", "nanoka"],
  ["8日", "ようか", "youka"],
  ["9日", "ここのか", "kokonoka"],
  ["10日", "とおか", "tooka"],
  ["14日", "じゅうよっか", "juuyokka"],
  ["20日", "はつか", "hatsuka"],
  ["24日", "にじゅうよっか", "nijuyokka"],
];

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

const practiceTasks: Task[] = [
  {
    prompt: "Pada hari apa Pameran Buku Aoba diadakan?",
    options: [
      { key: "a", label: "Minggu, 17 Mei" },
      { key: "b", label: "Senin, 8 Juni" },
      { key: "c", label: "Minggu, 19 Juli" },
    ],
    answer: "a",
    explanation: <>Pada pengumuman pertama tertulis 「5<ruby>月<rt>がつ</rt></ruby>17<ruby>日<rt>にち</rt></ruby>」.</>,
  },
  {
    prompt: "Di mana Hari Film Komunitas berlangsung?",
    options: [
      { key: "a", label: "Taman Aoba" },
      { key: "b", label: "Aula Chuo" },
      { key: "c", label: "Lapangan Midori" },
    ],
    answer: "b",
    explanation: <>Lokasinya tertulis 「<ruby>中央<rt>ちゅうおう</rt></ruby>ホール」.</>,
  },
  {
    prompt: "Berapa biaya masuk Festival Budaya?",
    options: [
      { key: "a", label: "Gratis" },
      { key: "b", label: "300 yen" },
      { key: "c", label: "500 yen" },
    ],
    answer: "a",
    explanation: <>「<ruby>入場<rt>にゅうじょう</rt></ruby><ruby>無料<rt>むりょう</rt></ruby>」 berarti masuk gratis.</>,
  },
  {
    prompt: "Akiko bertanya apakah Yui akan datang ke acara buku. Yui menjawab 「はい、行きます」. Apa artinya?",
    options: [
      { key: "a", label: "Ya, saya akan pergi." },
      { key: "b", label: "Tidak, saya tidak pergi." },
      { key: "c", label: "Saya belum tahu." },
    ],
    answer: "a",
    explanation: <>「はい、<ruby>行<rt>い</rt></ruby>きます」 menyatakan bahwa Yui akan datang.</>,
  },
  {
    prompt: "Apa arti 「まだわかりません」?",
    options: [
      { key: "a", label: "Tentu saja pergi." },
      { key: "b", label: "Belum tahu." },
      { key: "c", label: "Tidak tertarik." },
    ],
    answer: "b",
    explanation: <>まだわかりません berarti belum tahu atau belum bisa memastikan.</>,
  },
  {
    prompt: "Sota mengajak Akiko menonton film hari Sabtu. Akiko menjawab 「いいですね」. Bagaimana respons ini?",
    options: [
      { key: "a", label: "Menolak ajakan dengan tegas." },
      { key: "b", label: "Menerima atau menyambut ajakan." },
      { key: "c", label: "Menanyakan tempat tinggal." },
    ],
    answer: "b",
    explanation: <>「いいですね」 berarti “Boleh juga” atau “Kedengarannya bagus”.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: "Partikel apa yang menandai tanggal atau waktu suatu acara?",
    options: [
      { key: "a", label: "に" },
      { key: "b", label: "で" },
      { key: "c", label: "を" },
    ],
    answer: "a",
    explanation: <>Contoh: 「<ruby>日曜日<rt>にちようび</rt></ruby>に」 menunjukkan hari atau tanggal acara.</>,
  },
  {
    prompt: "Partikel apa yang menandai tempat berlangsungnya acara?",
    options: [
      { key: "a", label: "へ" },
      { key: "b", label: "で" },
      { key: "c", label: "が" },
    ],
    answer: "b",
    explanation: <>Contoh: 「<ruby>公園<rt>こうえん</rt></ruby>で」 berarti di taman sebagai tempat acara berlangsung.</>,
  },
  {
    prompt: "Apa arti 「明日、映画があります」?",
    options: [
      { key: "a", label: "Besok ada pemutaran film." },
      { key: "b", label: "Kemarin saya menonton film." },
      { key: "c", label: "Filmnya ada di mana?" },
    ],
    answer: "a",
    explanation: <>「<ruby>明日<rt>あした</rt></ruby>」 berarti besok dan 「あります」 menyatakan ada acara.</>,
  },
  {
    prompt: "Bagaimana menanyakan apakah seseorang akan pergi ke acara?",
    options: [
      { key: "a", label: <>イベントに<ruby>行<rt>い</rt></ruby>きますか？</> },
      { key: "b", label: <>イベントをありますか？</> },
      { key: "c", label: <>イベントでしますか？</> },
    ],
    answer: "a",
    explanation: <>Gunakan pola 「Nに<ruby>行<rt>い</rt></ruby>きますか？」 untuk bertanya apakah seseorang pergi ke acara atau kegiatan tersebut.</>,
  },
  {
    prompt: "Bacaan yang benar untuk 「4月」 adalah…",
    options: [
      { key: "a", label: "よんがつ" },
      { key: "b", label: "しがつ" },
      { key: "c", label: "よがつ" },
    ],
    answer: "b",
    explanation: <>Bulan April dibaca 「しがつ」, bukan よんがつ.</>,
  },
  {
    prompt: "Bacaan yang benar untuk 「20日」 adalah…",
    options: [
      { key: "a", label: "にじゅうにち" },
      { key: "b", label: "はつか" },
      { key: "c", label: "にじゅうよっか" },
    ],
    answer: "b",
    explanation: <>Tanggal 20 memiliki bacaan khusus yaitu 「はつか」.</>,
  },
  {
    prompt: "Apa fungsi 「V-ませんか？」?",
    options: [
      { key: "a", label: "Mengundang seseorang melakukan sesuatu bersama." },
      { key: "b", label: "Meminta informasi tempat." },
      { key: "c", label: "Menyatakan bahwa acara sudah selesai." },
    ],
    answer: "a",
    explanation: <>「<ruby>行<rt>い</rt></ruby>きませんか？」 adalah bentuk ajakan yang sopan.</>,
  },
  {
    prompt: "Apa arti 「また今度行きましょう」?",
    options: [
      { key: "a", label: "Ayo pergi lain kali." },
      { key: "b", label: "Jangan pergi lagi." },
      { key: "c", label: "Saya sudah pernah pergi." },
    ],
    answer: "a",
    explanation: <>「V-ましょう」 dapat menyatakan ajakan atau usulan untuk melakukan sesuatu bersama.</>,
  },
  {
    prompt: "Bentuk yang tepat untuk “pergi menonton film” adalah…",
    options: [
      { key: "a", label: <><ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>に<ruby>行<rt>い</rt></ruby>きます。</> },
      { key: "b", label: <><ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>ますに<ruby>行<rt>い</rt></ruby>きます。</> },
      { key: "c", label: <><ruby>映画<rt>えいが</rt></ruby>に<ruby>見<rt>み</rt></ruby>ます。</> },
    ],
    answer: "a",
    explanation: <>Hilangkan ます dari bentuk ます lalu tambahkan に: 「<ruby>見<rt>み</rt></ruby>ます」 menjadi 「<ruby>見<rt>み</rt></ruby>に<ruby>行<rt>い</rt></ruby>きます」.</>,
  },
  {
    prompt: "Teman mengajakmu pada hari yang tidak cocok. Balasan yang halus adalah…",
    options: [
      { key: "a", label: <>すみません。その<ruby>日<rt>ひ</rt></ruby>はちょっと……。</> },
      { key: "b", label: <>はい、<ruby>行<rt>い</rt></ruby>きます。</> },
      { key: "c", label: <>どこですか？</> },
    ],
    answer: "a",
    explanation: <>「その<ruby>日<rt>ひ</rt></ruby>はちょっと……」 adalah cara halus untuk menyatakan bahwa hari tersebut kurang cocok.</>,
  },
];



export const lessonData = {
  noticeConversation,
  attendanceConversation,
  invitationConversation,
  messageConversation,
  canDos,
  ratingOptions,
  eventNotices,
  monthWords,
  dateWords,
  practiceTasks,
  quizQuestions,
};

export type IrodoriStarterLesson12Data = typeof lessonData;
