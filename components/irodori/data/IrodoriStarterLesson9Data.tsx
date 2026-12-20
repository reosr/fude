import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";



const wakeSleepConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ユイさんは、<ruby>毎朝<rt>まいあさ</rt></ruby><ruby>何時<rt>なんじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きますか？</>,
    romaji: "Yui-san wa, maiasa nanji ni okimasu ka?",
    translation: "Yui, setiap pagi kamu bangun pukul berapa?",
    audioFileName: "irodori-starter-09-a01-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>7<ruby>時<rt>じ</rt></ruby>ごろ<ruby>起<rt>お</rt></ruby>きます。</>,
    romaji: "Shichiji goro okimasu.",
    translation: "Saya bangun sekitar pukul tujuh.",
    audioFileName: "irodori-starter-09-a01-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。<ruby>夜<rt>よる</rt></ruby>は、<ruby>何時<rt>なんじ</rt></ruby>に<ruby>寝<rt>ね</rt></ruby>ますか？</>,
    romaji: "Sou desu ka. Yoru wa, nanji ni nemasu ka?",
    translation: "Begitu ya. Kalau malam, kamu tidur pukul berapa?",
    audioFileName: "irodori-starter-09-a01-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>11<ruby>時半<rt>じはん</rt></ruby>に<ruby>寝<rt>ね</rt></ruby>ます。</>,
    romaji: "Juuichiji han ni nemasu.",
    translation: "Saya tidur pukul setengah dua belas malam.",
    audioFileName: "irodori-starter-09-a01-l04.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ときどき、<ruby>朝<rt>あさ</rt></ruby>、ジョギングをしますか？</>,
    romaji: "Tokidoki, asa, jogingu o shimasu ka?",
    translation: "Apakah kadang-kadang kamu jogging pada pagi hari?",
    audioFileName: "irodori-starter-09-a01-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。<ruby>毎朝<rt>まいあさ</rt></ruby>ではありません。<ruby>土曜日<rt>どようび</rt></ruby>にします。</>,
    romaji: "Hai. Maiasa de wa arimasen. Doyoubi ni shimasu.",
    translation: "Ya. Tidak setiap pagi. Saya melakukannya pada hari Sabtu.",
    audioFileName: "irodori-starter-09-a01-l06.mp3",
  },
];

const workScheduleConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>この<ruby>会社<rt>かいしゃ</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>は、<ruby>何時<rt>なんじ</rt></ruby>からですか？</>,
    romaji: "Kono kaisha no shigoto wa, nanji kara desu ka?",
    translation: "Pekerjaan di perusahaan ini mulai pukul berapa?",
    audioFileName: "irodori-starter-09-a02-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>朝<rt>あさ</rt></ruby>9<ruby>時<rt>じ</rt></ruby>からです。はじめに、<ruby>朝礼<rt>ちょうれい</rt></ruby>があります。</>,
    romaji: "Asa kuji kara desu. Hajime ni, chourei ga arimasu.",
    translation: "Mulai pukul sembilan pagi. Pertama, ada pengarahan pagi.",
    audioFileName: "irodori-starter-09-a02-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>午前<rt>ごぜん</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>は、<ruby>何時<rt>なんじ</rt></ruby>までですか？</>,
    romaji: "Gozen no shigoto wa, nanji made desu ka?",
    translation: "Jam kerja pagi sampai pukul berapa?",
    audioFileName: "irodori-starter-09-a02-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>12<ruby>時<rt>じ</rt></ruby>までです。</>,
    romaji: "Juuni-ji made desu.",
    translation: "Sampai pukul dua belas.",
    audioFileName: "irodori-starter-09-a02-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>昼休<rt>ひるやす</rt></ruby>みは、<ruby>何時<rt>なんじ</rt></ruby>から<ruby>何時<rt>なんじ</rt></ruby>までですか？</>,
    romaji: "Hiruyasumi wa, nanji kara nanji made desu ka?",
    translation: "Istirahat siang mulai pukul berapa sampai pukul berapa?",
    audioFileName: "irodori-starter-09-a02-l05.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>12<ruby>時<rt>じ</rt></ruby>から1<ruby>時<rt>じ</rt></ruby>までです。</>,
    romaji: "Juuni-ji kara ichiji made desu.",
    translation: "Dari pukul dua belas sampai pukul satu.",
    audioFileName: "irodori-starter-09-a02-l06.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>午後<rt>ごご</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>は、<ruby>何時<rt>なんじ</rt></ruby>までですか？</>,
    romaji: "Gogo no shigoto wa, nanji made desu ka?",
    translation: "Jam kerja setelah istirahat siang sampai pukul berapa?",
    audioFileName: "irodori-starter-09-a02-l07.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>6<ruby>時<rt>じ</rt></ruby>までです。ときどき、<ruby>残業<rt>ざんぎょう</rt></ruby>があります。</>,
    romaji: "Rokuji made desu. Tokidoki, zangyou ga arimasu.",
    translation: "Sampai pukul enam. Kadang-kadang ada lembur.",
    audioFileName: "irodori-starter-09-a02-l08.mp3",
  },
];

const scheduleBoardConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <><ruby>今<rt>いま</rt></ruby>、11<ruby>時半<rt>じはん</rt></ruby>です。<ruby>田中<rt>たなか</rt></ruby>さんは、いますか？</>,
    romaji: "Ima, juuichiji han desu. Tanaka-san wa, imasu ka?",
    translation: "Sekarang pukul setengah dua belas. Apakah Tanaka ada?",
    audioFileName: "irodori-starter-09-a03-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、います。<ruby>小林<rt>こばやし</rt></ruby>さんもいます。</>,
    romaji: "Hai, imasu. Kobayashi-san mo imasu.",
    translation: "Ya, ada. Kobayashi juga ada.",
    audioFileName: "irodori-starter-09-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ミナさんは、どこですか？</>,
    romaji: "Mina-san wa, doko desu ka?",
    translation: "Kalau Mina, di mana?",
    audioFileName: "irodori-starter-09-a03-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>銀行<rt>ぎんこう</rt></ruby>へ<ruby>外出<rt>がいしゅつ</rt></ruby>しています。12<ruby>時<rt>じ</rt></ruby>ごろ<ruby>戻<rt>もど</rt></ruby>ります。</>,
    romaji: "Ginkou e gaishutsu shite imasu. Juuniji goro modorimasu.",
    translation: "Dia sedang keluar ke bank. Akan kembali sekitar pukul dua belas.",
    audioFileName: "irodori-starter-09-a03-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>エマさんは？</>,
    romaji: "Ema-san wa?",
    translation: "Kalau Emma?",
    audioFileName: "irodori-starter-09-a03-l05.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>今日<rt>きょう</rt></ruby>は<ruby>休<rt>やす</rt></ruby>みです。ラウルさんは、<ruby>午後<rt>ごご</rt></ruby>1<ruby>時<rt>じ</rt></ruby>からです。</>,
    romaji: "Kyou wa yasumi desu. Rauru-san wa, gogo ichiji kara desu.",
    translation: "Hari ini dia libur. Raul mulai masuk pukul satu siang.",
    audioFileName: "irodori-starter-09-a03-l06.mp3",
  },
];

const availabilityConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <><ruby>映画<rt>えいが</rt></ruby>、いつがいいですか？</>,
    romaji: "Eiga, itsu ga ii desu ka?",
    translation: "Kapan waktu yang cocok untuk menonton film?",
    audioFileName: "irodori-starter-09-a04-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>土曜日<rt>どようび</rt></ruby>がいいです。</>,
    romaji: "Doyoubi ga ii desu.",
    translation: "Hari Sabtu cocok buat saya.",
    audioFileName: "irodori-starter-09-a04-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>すみません。<ruby>土曜日<rt>どようび</rt></ruby>は、ちょっと……。</>,
    romaji: "Sumimasen. Doyoubi wa, chotto...",
    translation: "Maaf. Hari Sabtu agak sulit bagi saya...",
    audioFileName: "irodori-starter-09-a04-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、<ruby>日曜日<rt>にちようび</rt></ruby>はどうですか？</>,
    romaji: "Jaa, nichiyoubi wa dou desu ka?",
    translation: "Kalau begitu, bagaimana hari Minggu?",
    audioFileName: "irodori-starter-09-a04-l04.mp3",
  },
  {
    speakerId: "sota",
    japanese: <><ruby>日曜日<rt>にちようび</rt></ruby>は、だいじょうぶです。</>,
    romaji: "Nichiyoubi wa, daijoubu desu.",
    translation: "Hari Minggu tidak masalah.",
    audioFileName: "irodori-starter-09-a04-l05.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>じゃあ、<ruby>日曜日<rt>にちようび</rt></ruby>にしましょう。</>,
    romaji: "Jaa, nichiyoubi ni shimashou.",
    translation: "Kalau begitu, kita pilih hari Minggu.",
    audioFileName: "irodori-starter-09-a04-l06.mp3",
  },
];

const canDos = [
  { id: "wake-sleep-time", text: "Menanyakan dan menjawab jam berapa biasanya bangun dan tidur." },
  { id: "workday-schedule", text: "Memahami penjelasan sederhana tentang jadwal kegiatan selama satu hari kerja." },
  { id: "schedule-board", text: "Membaca papan jadwal di tempat kerja dan memahami informasi kehadiran serta kegiatan orang lain." },
  { id: "arrange-availability", text: "Menanyakan waktu yang cocok dan menyepakati hari atau jam untuk membuat janji." },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Sudah bisa, masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];

const timeWords = [
  { jp: <><ruby>朝<rt>あさ</rt></ruby></>, reading: "asa", meaning: "Pagi", icon: "🌅" },
  { jp: <><ruby>昼<rt>ひる</rt></ruby></>, reading: "hiru", meaning: "Siang", icon: "☀️" },
  { jp: <><ruby>夜<rt>よる</rt></ruby></>, reading: "yoru", meaning: "Malam", icon: "🌙" },
  { jp: <><ruby>午前<rt>ごぜん</rt></ruby></>, reading: "gozen", meaning: "Sebelum pukul 12 siang", icon: "🌤️" },
  { jp: <><ruby>午後<rt>ごご</rt></ruby></>, reading: "gogo", meaning: "Setelah pukul 12 siang", icon: "🌆" },
  { jp: <><ruby>毎朝<rt>まいあさ</rt></ruby></>, reading: "maiasa", meaning: "Setiap pagi", icon: "🔁" },
  { jp: <><ruby>毎晩<rt>まいばん</rt></ruby></>, reading: "maiban", meaning: "Setiap malam", icon: "🌙" },
  { jp: <><ruby>毎日<rt>まいにち</rt></ruby></>, reading: "mainichi", meaning: "Setiap hari", icon: "📅" },
];

const clockExamples = [
  { time: "4:00", jp: <><ruby>4時<rt>よじ</rt></ruby></>, reading: "yoji", note: "Bukan yonji" },
  { time: "7:00", jp: <><ruby>7時<rt>しちじ</rt></ruby></>, reading: "shichiji", note: "Jam tujuh" },
  { time: "9:00", jp: <><ruby>9時<rt>くじ</rt></ruby></>, reading: "kuji", note: "Bukan kyuuji" },
  { time: "7:15", jp: <><ruby>7時15分<rt>しちじじゅうごふん</rt></ruby></>, reading: "shichiji juugofun", note: "Jam tujuh lewat lima belas" },
  { time: "8:30", jp: <><ruby>8時半<rt>はちじはん</rt></ruby></>, reading: "hachiji han", note: "Setengah sembilan" },
  { time: "10:45", jp: <><ruby>10時45分<rt>じゅうじよんじゅうごふん</rt></ruby></>, reading: "juuji yonjuugofun", note: "Jam sepuluh lewat empat puluh lima" },
];

const dailyActivities = [
  { time: "09.00", label: <><ruby>朝礼<rt>ちょうれい</rt></ruby></>, description: "Pengarahan pagi", icon: "🗣️", tone: "border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)]" },
  { time: "09.15–12.00", label: <><ruby>午前<rt>ごぜん</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby></>, description: "Pekerjaan pagi", icon: "💼", tone: "border-[rgb(var(--fp-info)/0.3)] bg-[rgb(var(--fp-info)/0.1)]" },
  { time: "12.00–13.00", label: <><ruby>昼休<rt>ひるやす</rt></ruby>み</>, description: "Istirahat siang", icon: "🍱", tone: "border-[rgb(var(--fp-success)/0.3)] bg-[rgb(var(--fp-success)/0.1)]" },
  { time: "13.00–15.00", label: <><ruby>午後<rt>ごご</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby></>, description: "Pekerjaan siang", icon: "🧑‍💻", tone: "border-[rgb(var(--fp-info)/0.3)] bg-[rgb(var(--fp-info)/0.1)]" },
  { time: "15.00–15.15", label: <><ruby>休憩時間<rt>きゅうけいじかん</rt></ruby></>, description: "Istirahat singkat", icon: "☕", tone: "border-[rgb(var(--fp-success)/0.3)] bg-[rgb(var(--fp-success)/0.1)]" },
  { time: "15.15–18.00", label: <><ruby>仕事<rt>しごと</rt></ruby></>, description: "Melanjutkan pekerjaan", icon: "🗂️", tone: "border-[rgb(var(--fp-info)/0.3)] bg-[rgb(var(--fp-info)/0.1)]" },
  { time: "18.00–", label: <><ruby>残業<rt>ざんぎょう</rt></ruby>（ときどき）</>, description: "Lembur (kadang-kadang)", icon: "🌙", tone: "border-[rgb(var(--fp-gold-bright)/0.3)] bg-[rgb(var(--fp-gold-bright)/0.1)]" },
];

const scheduleBoard = [
  { name: "Tanaka", status: "在", statusReading: "zai", note: "Di kantor", detail: "Sedang bekerja", color: "text-emerald-300" },
  { name: "Mina", status: "不在", statusReading: "fuzai", note: "外出 · 銀行", detail: "Kembali sekitar 12.00", color: "text-amber-300" },
  { name: "Erik", status: "不在", statusReading: "fuzai", note: "休み", detail: "Libur hari ini", color: "text-[rgb(var(--fp-muted))]" },
  { name: "Kobayashi", status: "在", statusReading: "zai", note: "早退 · 16.00", detail: "Pulang lebih awal pukul 16.00", color: "text-emerald-300" },
  { name: "Emma", status: "不在", statusReading: "fuzai", note: "休み", detail: "Libur hari ini", color: "text-[rgb(var(--fp-muted))]" },
  { name: "Sato", status: "在", statusReading: "zai", note: "会議中 · 10.30–11.30", detail: "Sedang rapat sampai 11.30", color: "text-emerald-300" },
];

const weekdays = [
  { key: "mon", jp: <ruby>月曜日<rt>げつようび</rt></ruby>, reading: "getsuyoubi", label: "Senin" },
  { key: "tue", jp: <ruby>火曜日<rt>かようび</rt></ruby>, reading: "kayoubi", label: "Selasa" },
  { key: "wed", jp: <ruby>水曜日<rt>すいようび</rt></ruby>, reading: "suiyoubi", label: "Rabu" },
  { key: "thu", jp: <ruby>木曜日<rt>もくようび</rt></ruby>, reading: "mokuyoubi", label: "Kamis" },
  { key: "fri", jp: <ruby>金曜日<rt>きんようび</rt></ruby>, reading: "kin'youbi", label: "Jumat" },
  { key: "sat", jp: <ruby>土曜日<rt>どようび</rt></ruby>, reading: "doyoubi", label: "Sabtu" },
  { key: "sun", jp: <ruby>日曜日<rt>にちようび</rt></ruby>, reading: "nichiyoubi", label: "Minggu" },
];

const availabilityRows = [
  { day: "金曜日", reading: "きんようび", yui: true, sota: false },
  { day: "土曜日", reading: "どようび", yui: true, sota: true },
  { day: "日曜日", reading: "にちようび", yui: false, sota: true },
];

const practiceTasks: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: <>Yui bangun sekitar pukul berapa?</>,
    options: [
      { key: "a", label: <><ruby>5時<rt>ごじ</rt></ruby>ごろ (sekitar pukul lima)</> },
      { key: "b", label: <><ruby>7時<rt>しちじ</rt></ruby>ごろ (sekitar pukul tujuh)</> },
      { key: "c", label: <><ruby>9時<rt>くじ</rt></ruby>ごろ (sekitar pukul sembilan)</> },
    ],
    answer: "b",
    explanation: <>Yui mengatakan 「<ruby>7時<rt>しちじ</rt></ruby>ごろ<ruby>起<rt>お</rt></ruby>きます」, artinya bangun sekitar pukul tujuh.</>,
  },
  {
    prompt: <>Pukul berapa pengarahan pagi dimulai?</>,
    options: [
      { key: "a", label: "8.00" },
      { key: "b", label: "9.00" },
      { key: "c", label: "10.00" },
    ],
    answer: "b",
    explanation: <>Jadwal dimulai pukul 9.00 dengan 「<ruby>朝礼<rt>ちょうれい</rt></ruby>」 atau pengarahan pagi.</>,
  },
  {
    prompt: <>Istirahat siang berlangsung dari jam berapa sampai jam berapa?</>,
    options: [
      { key: "a", label: "11.00–12.00" },
      { key: "b", label: "12.00–13.00" },
      { key: "c", label: "13.00–14.00" },
    ],
    answer: "b",
    explanation: <>「12<ruby>時<rt>じ</rt></ruby>から1<ruby>時<rt>じ</rt></ruby>まで」 berarti dari pukul dua belas sampai pukul satu.</>,
  },
  {
    prompt: <>Siapa yang sedang libur hari ini menurut papan jadwal?</>,
    options: [
      { key: "a", label: "Mina" },
      { key: "b", label: "Erik" },
      { key: "c", label: "Kobayashi" },
    ],
    answer: "b",
    explanation: <>Pada baris Erik tertulis 「<ruby>休<rt>やす</rt></ruby>み」, artinya libur.</>,
  },
  {
    prompt: <>Kapan Mina diperkirakan kembali ke kantor?</>,
    options: [
      { key: "a", label: "Sekitar 11.00" },
      { key: "b", label: "Sekitar 12.00" },
      { key: "c", label: "Sekitar 13.00" },
    ],
    answer: "b",
    explanation: <>Mina sedang keluar dan catatan jadwal menyebutkan akan kembali sekitar pukul dua belas.</>,
  },
  {
    prompt: <>Hari apa yang cocok untuk Yui dan Sota menonton film bersama?</>,
    options: [
      { key: "a", label: "Jumat" },
      { key: "b", label: "Sabtu" },
      { key: "c", label: "Minggu" },
    ],
    answer: "b",
    explanation: <>Sabtu adalah satu-satunya hari yang tersedia untuk Yui dan Sota pada tabel latihan.</>,
  },
];

const quizQuestions: {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
}[] = [
  {
    prompt: <>Bagaimana mengatakan “Saya bangun pukul tujuh” dengan waktu yang tepat?</>,
    options: [
      { key: "a", label: <><ruby>7時<rt>しちじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きます。</> },
      { key: "b", label: <><ruby>7時<rt>しちじ</rt></ruby>ごろに<ruby>起<rt>お</rt></ruby>きます。</> },
      { key: "c", label: <><ruby>7時<rt>しちじ</rt></ruby>から<ruby>起<rt>お</rt></ruby>きます。</> },
    ],
    answer: "a",
    explanation: <>Gunakan partikel に setelah waktu yang tepat: 「7<ruby>時<rt>しちじ</rt></ruby>に<ruby>起<rt>お</rt></ruby>きます」.</>,
  },
  {
    prompt: <>Apa perbedaan 「<ruby>7時<rt>しちじ</rt></ruby>に」 dan 「<ruby>7時<rt>しちじ</rt></ruby>ごろ」?</>,
    options: [
      { key: "a", label: "Keduanya hanya berarti tepat pukul tujuh." },
      { key: "b", label: "に menunjukkan waktu tertentu, ごろ menunjukkan sekitar waktu tersebut." },
      { key: "c", label: "ごろ dipakai untuk menunjukkan tempat." },
    ],
    answer: "b",
    explanation: <>に menyatakan waktu tertentu, sedangkan ごろ menyatakan perkiraan waktu.</>,
  },
  {
    prompt: <>Bacaan yang benar untuk 「<ruby>4時<rt>よじ</rt></ruby>」 adalah…</>,
    options: [
      { key: "a", label: "yonji" },
      { key: "b", label: "yoji" },
      { key: "c", label: "shichiji" },
    ],
    answer: "b",
    explanation: <>4<ruby>時<rt>よじ</rt></ruby> dibaca yoji, salah satu bacaan waktu yang perlu diingat.</>,
  },
  {
    prompt: <>「12<ruby>時<rt>じ</rt></ruby>から1<ruby>時<rt>じ</rt></ruby>まで」 berarti…</>,
    options: [
      { key: "a", label: "Sampai pukul dua belas dari pukul satu." },
      { key: "b", label: "Dari pukul dua belas sampai pukul satu." },
      { key: "c", label: "Sekitar pukul dua belas sampai satu." },
    ],
    answer: "b",
    explanation: <>から menandai waktu mulai dan まで menandai waktu selesai.</>,
  },
  {
    prompt: <>Kalimat 「<ruby>仕事<rt>しごと</rt></ruby>は6<ruby>時<rt>ろくじ</rt></ruby>までです」 berarti…</>,
    options: [
      { key: "a", label: "Pekerjaan dimulai pukul enam." },
      { key: "b", label: "Pekerjaan selesai pukul enam." },
      { key: "c", label: "Pekerjaan sekitar pukul enam." },
    ],
    answer: "b",
    explanation: <>まで menandai batas akhir, sehingga kalimat tersebut berarti pekerjaan sampai pukul enam.</>,
  },
  {
    prompt: <>Kata 「<ruby>昼休<rt>ひるやす</rt></ruby>み」 berarti…</>,
    options: [
      { key: "a", label: "Istirahat siang." },
      { key: "b", label: "Pengarahan pagi." },
      { key: "c", label: "Lembur." },
    ],
    answer: "a",
    explanation: <>昼休み (hiruyasumi) adalah waktu istirahat pada siang hari.</>,
  },
  {
    prompt: <>Apa arti 「<ruby>外出<rt>がいしゅつ</rt></ruby>」 pada papan jadwal?</>,
    options: [
      { key: "a", label: "Sedang libur." },
      { key: "b", label: "Sedang keluar / berada di luar kantor." },
      { key: "c", label: "Pulang lebih awal." },
    ],
    answer: "b",
    explanation: <><ruby>外出<rt>がいしゅつ</rt></ruby> berarti sedang keluar dari tempat kerja untuk suatu keperluan.</>,
  },
  {
    prompt: <>Bagaimana mengatakan “Hari Sabtu cocok untuk saya”?</>,
    options: [
      { key: "a", label: <><ruby>土曜日<rt>どようび</rt></ruby>がいいです。</> },
      { key: "b", label: <><ruby>土曜日<rt>どようび</rt></ruby>からです。</> },
      { key: "c", label: <><ruby>土曜日<rt>どようび</rt></ruby>までです。</> },
    ],
    answer: "a",
    explanation: <>Pola 「hari がいいです」 digunakan untuk menyebut hari atau waktu yang cocok.</>,
  },
  {
    prompt: <>Jika hari yang ditawarkan tidak cocok, ungkapan yang dapat digunakan adalah…</>,
    options: [
      { key: "a", label: <>だいじょうぶです。</> },
      { key: "b", label: <>すみません。<ruby>土曜日<rt>どようび</rt></ruby>はちょっと……。</> },
      { key: "c", label: <>じゃあ、そうしましょう。</> },
    ],
    answer: "b",
    explanation: <>「～はちょっと……」 adalah cara halus untuk menyatakan bahwa waktu tersebut kurang cocok.</>,
  },
  {
    prompt: <>Apa maksud 「じゃあ、<ruby>日曜日<rt>にちようび</rt></ruby>にしましょう」?</>,
    options: [
      { key: "a", label: "Kalau begitu, kita tetapkan hari Minggu." },
      { key: "b", label: "Hari Minggu tidak cocok." },
      { key: "c", label: "Hari Minggu sudah lewat." },
    ],
    answer: "a",
    explanation: <>「～にしましょう」 digunakan untuk menyepakati pilihan atau keputusan.</>,
  },
];



export const lessonData = {
  wakeSleepConversation,
  workScheduleConversation,
  scheduleBoardConversation,
  availabilityConversation,
  canDos,
  ratingOptions,
  timeWords,
  clockExamples,
  dailyActivities,
  scheduleBoard,
  weekdays,
  availabilityRows,
  practiceTasks,
  quizQuestions,
};

export type IrodoriStarterLesson9Data = typeof lessonData;
