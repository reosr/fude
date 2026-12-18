import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import type { IrodoriRating } from "@/lib/irodori-progress";
import IrodoriElementaryOneLessonOneClient from "@/components/irodori/IrodoriElementaryOneLessonOneClient";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
const speakers = IRODORI_SPEAKERS;
const lessonId = "elementary1-01";

const greetingConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>あ、<ruby>久<rt>ひさ</rt></ruby>しぶりです。お<ruby>元気<rt>げんき</rt></ruby>ですか？</>,
    romaji: "A, hisashiburi desu. Ogenki desu ka?",
    translation: "Ah, sudah lama tidak bertemu. Apa kabar?",
    audioFileName: "irodori-elementary1-01-a01-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、<ruby>元気<rt>げんき</rt></ruby>です。ユイさんもお<ruby>元気<rt>げんき</rt></ruby>ですか？</>,
    romaji: "Hai, genki desu. Yui-san mo ogenki desu ka?",
    translation: "Ya, saya baik. Bagaimana dengan Yui?",
    audioFileName: "irodori-elementary1-01-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい、おかげさまで。</>,
    romaji: "Hai, okagesama de.",
    translation: "Ya, saya baik-baik saja, terima kasih.",
    audioFileName: "irodori-elementary1-01-a01-l03.mp3",
  },
];

const casualGreetingConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>あ、<ruby>久<rt>ひさ</rt></ruby>しぶり！</>,
    romaji: "A, hisashiburi!",
    translation: "Eh, sudah lama tidak bertemu!",
    audioFileName: "irodori-elementary1-01-a02-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>ああ、<ruby>久<rt>ひさ</rt></ruby>しぶり。<ruby>元気<rt>げんき</rt></ruby>？</>,
    romaji: "Aa, hisashiburi. Genki?",
    translation: "Iya, sudah lama. Apa kabar?",
    audioFileName: "irodori-elementary1-01-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>うん、<ruby>元気<rt>げんき</rt></ruby>だよ。</>,
    romaji: "Un, genki da yo.",
    translation: "Iya, aku baik.",
    audioFileName: "irodori-elementary1-01-a02-l03.mp3",
  },
];

const recentLifeConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ソウタさん、<ruby>日本<rt>にほん</rt></ruby>に<ruby>来<rt>き</rt></ruby>て、どのぐらいになりますか？</>,
    romaji: "Souta-san, Nihon ni kite, dono gurai ni narimasu ka?",
    translation: "Sota, sudah berapa lama kamu di Jepang?",
    audioFileName: "irodori-elementary1-01-a03-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ちょうど<ruby>一年<rt>いちねん</rt></ruby>になります。</>,
    romaji: "Choudo ichinen ni narimasu.",
    translation: "Tepat satu tahun.",
    audioFileName: "irodori-elementary1-01-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>そうですか。<ruby>日本<rt>にほん</rt></ruby>の<ruby>生活<rt>せいかつ</rt></ruby>に<ruby>慣<rt>な</rt></ruby>れましたか？</>,
    romaji: "Sou desu ka. Nihon no seikatsu ni naremashita ka?",
    translation: "Oh, begitu. Kamu sudah mulai terbiasa dengan kehidupan di Jepang?",
    audioFileName: "irodori-elementary1-01-a03-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>はい、だいぶ<ruby>慣<rt>な</rt></ruby>れました。</>,
    romaji: "Hai, daibu naremashita.",
    translation: "Ya, sekarang saya sudah cukup terbiasa.",
    audioFileName: "irodori-elementary1-01-a03-l04.mp3",
  },
];

const arrivalConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>アキコさんは、いつ<ruby>日本<rt>にほん</rt></ruby>に<ruby>来<rt>き</rt></ruby>ましたか？</>,
    romaji: "Akiko-san wa, itsu Nihon ni kimashita ka?",
    translation: "Akiko, kapan kamu datang ke Jepang?",
    audioFileName: "irodori-elementary1-01-a04-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <><ruby>去年<rt>きょねん</rt></ruby>の<ruby>四月<rt>しがつ</rt></ruby>に<ruby>来<rt>き</rt></ruby>ました。</>,
    romaji: "Kyonen no shigatsu ni kimashita.",
    translation: "Saya datang pada bulan April tahun lalu.",
    audioFileName: "irodori-elementary1-01-a04-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。もう<ruby>慣<rt>な</rt></ruby>れましたか？</>,
    romaji: "Sou desu ka. Mou naremashita ka?",
    translation: "Oh, begitu. Kamu sudah terbiasa?",
    audioFileName: "irodori-elementary1-01-a04-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、なんとか。</>,
    romaji: "Hai, nantoka.",
    translation: "Ya, sejauh ini saya bisa menyesuaikan diri.",
    audioFileName: "irodori-elementary1-01-a04-l04.mp3",
  },
];

const activityConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>ユイさん、<ruby>日本<rt>にほん</rt></ruby>では<ruby>何<rt>なに</rt></ruby>をしていますか？</>,
    romaji: "Yui-san, Nihon de wa nani o shite imasu ka?",
    translation: "Yui, sekarang kamu sedang melakukan apa di Jepang?",
    audioFileName: "irodori-elementary1-01-a05-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>レストランで<ruby>働<rt>はたら</rt></ruby>いています。</>,
    romaji: "Resutoran de hataraite imasu.",
    translation: "Saya bekerja di restoran.",
    audioFileName: "irodori-elementary1-01-a05-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>そうですか。<ruby>仕事<rt>しごと</rt></ruby>はどうですか？</>,
    romaji: "Sou desu ka. Shigoto wa dou desu ka?",
    translation: "Begitu, ya. Bagaimana pekerjaanmu?",
    audioFileName: "irodori-elementary1-01-a05-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>とても<ruby>忙<rt>いそが</rt></ruby>しいです。でも、みんな<ruby>親切<rt>しんせつ</rt></ruby>です。</>,
    romaji: "Totemo isogashii desu. Demo, minna shinsetsu desu.",
    translation: "Pekerjaannya sibuk sekali, tetapi orang-orangnya baik hati.",
    audioFileName: "irodori-elementary1-01-a05-l04.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>それはよかったですね。</>,
    romaji: "Sore wa yokatta desu ne.",
    translation: "Wah, syukurlah kalau begitu.",
    audioFileName: "irodori-elementary1-01-a05-l05.mp3",
  },
];

const canDos = [
  { id: "greet-after-time", text: "Menyapa seseorang yang sudah lama tidak ditemui dengan ungkapan yang sesuai." },
  { id: "share-recent-condition", text: "Menceritakan keadaan atau kabar terkini secara sederhana ketika ditanya orang yang dikenal." },
  { id: "describe-work-activity", text: "Menjelaskan secara sederhana kegiatan atau pekerjaan yang dilakukan di Jepang." },
  { id: "ask-duration", text: "Menanyakan dan menjawab berapa lama seseorang sudah tinggal di suatu tempat." },
  { id: "share-impression", text: "Menyampaikan kesan sederhana tentang kegiatan atau pekerjaan sehari-hari." },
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
    prompt: <>Ungkapan sopan untuk menyapa orang yang lama tidak ditemui adalah …</>,
    options: [
      { key: "a", label: "お久しぶりです。" },
      { key: "b", label: "おやすみなさい。" },
      { key: "c", label: "いただきます。" },
    ],
    answer: "a",
    explanation: <>お<ruby>久<rt>ひさ</rt></ruby>しぶりです adalah sapaan sopan saat bertemu kembali setelah cukup lama.</>,
  },
  {
    prompt: <>Kalimat 「元気？」 paling sesuai digunakan kepada …</>,
    options: [
      { key: "a", label: "Teman dekat." },
      { key: "b", label: "Orang yang baru dikenal dalam situasi resmi." },
      { key: "c", label: "Petugas yang belum dikenal." },
    ],
    answer: "a",
    explanation: <>元気？ merupakan bentuk kasual. Untuk orang yang belum dekat, gunakan お<ruby>元気<rt>げんき</rt></ruby>ですか？</>,
  },
  {
    prompt: <>Apa arti 「ちょうど一年になります」?</>,
    options: [
      { key: "a", label: "Sudah tepat satu tahun." },
      { key: "b", label: "Akan datang tahun depan." },
      { key: "c", label: "Satu tahun yang lalu." },
    ],
    answer: "a",
    explanation: <>一年になります menyatakan bahwa durasi waktu yang disebutkan sudah tercapai.</>,
  },
  {
    prompt: <>Pilih ungkapan yang benar untuk “Saya datang bulan lalu.”</>,
    options: [
      { key: "a", label: <>先月に<ruby>来<rt>き</rt></ruby>ました。</> },
      { key: "b", label: <>先月、<ruby>来<rt>き</rt></ruby>ました。</> },
      { key: "c", label: <>先月を<ruby>来<rt>き</rt></ruby>ました。</> },
    ],
    answer: "b",
    explanation: <>先月 dan 去年 adalah kata waktu yang tidak memerlukan partikel に pada pola ini.</>,
  },
  {
    prompt: <>Pilih bentuk ～ています dari 「働きます」.</>,
    options: [
      { key: "a", label: "働いています" },
      { key: "b", label: "働きています" },
      { key: "c", label: "働いてあります" },
    ],
    answer: "a",
    explanation: <><ruby>働<rt>はたら</rt></ruby>きます berubah menjadi bentuk て, yaitu <ruby>働<rt>はたら</rt></ruby>いて, lalu diikuti います.</>,
  },
  {
    prompt: <>Kalimat 「忙しいです。でも、楽しいです。」 menunjukkan …</>,
    options: [
      { key: "a", label: "Urutan waktu." },
      { key: "b", label: "Dua keadaan yang kontras." },
      { key: "c", label: "Tempat tujuan." },
    ],
    answer: "b",
    explanation: <>でも berarti “tetapi” dan menghubungkan dua informasi yang memiliki kontras.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Sapaan 「お久しぶりです」 digunakan ketika …</>,
    options: [
      { key: "a", label: "Bertemu seseorang setelah lama tidak bertemu." },
      { key: "b", label: "Akan tidur." },
      { key: "c", label: "Memulai makan." },
    ],
    answer: "a",
    explanation: <>Ungkapan ini digunakan saat bertemu kembali setelah cukup lama.</>,
  },
  {
    prompt: <>Mana pasangan yang menunjukkan bentuk sopan dan kasual?</>,
    options: [
      { key: "a", label: "お元気ですか？ ／ 元気？" },
      { key: "b", label: "おはようございます ／ さようなら" },
      { key: "c", label: "ありがとう ／ いただきます" },
    ],
    answer: "a",
    explanation: <>お<ruby>元気<rt>げんき</rt></ruby>ですか adalah bentuk sopan, sedangkan 元気？ adalah bentuk kasual.</>,
  },
  {
    prompt: <>Lengkapi: 「日本に来て、どのぐらい ___ か？」</>,
    options: [
      { key: "a", label: "なります" },
      { key: "b", label: "あります" },
      { key: "c", label: "します" },
    ],
    answer: "a",
    explanation: <>どのぐらいになりますか menanyakan durasi waktu yang telah berlalu.</>,
  },
  {
    prompt: <>Bagaimana mengatakan “Sudah enam bulan”?</>,
    options: [
      { key: "a", label: "六か月になります。" },
      { key: "b", label: "六か月に来ました。" },
      { key: "c", label: "六か月をいます。" },
    ],
    answer: "a",
    explanation: <>Durasi dapat dinyatakan dengan ～か月になります.</>,
  },
  {
    prompt: <>Pilih kalimat yang benar untuk “Saya datang tahun lalu.”</>,
    options: [
      { key: "a", label: <>去年に<ruby>来<rt>き</rt></ruby>ました。</> },
      { key: "b", label: <><ruby>去年<rt>きょねん</rt></ruby>、<ruby>来<rt>き</rt></ruby>ました。</> },
      { key: "c", label: <>去年で<ruby>来<rt>き</rt></ruby>ました。</> },
    ],
    answer: "b",
    explanation: <>去年 tidak diikuti に pada ungkapan waktu lampau seperti contoh ini.</>,
  },
  {
    prompt: <>Apa arti 「日本語学校に通っています」?</>,
    options: [
      { key: "a", label: "Saya bersekolah di sekolah bahasa Jepang." },
      { key: "b", label: "Saya sudah lulus sekolah bahasa Jepang." },
      { key: "c", label: "Saya akan membuka sekolah bahasa Jepang." },
    ],
    answer: "a",
    explanation: <>通っています menyatakan kegiatan yang sedang menjadi rutinitas atau keadaan saat ini.</>,
  },
  {
    prompt: <>Bentuk ～ています dari 「勉強します」 adalah …</>,
    options: [
      { key: "a", label: "勉強していました" },
      { key: "b", label: "勉強しています" },
      { key: "c", label: "勉強しっています" },
    ],
    answer: "b",
    explanation: <>します berubah menjadi して, kemudian ditambah います.</>,
  },
  {
    prompt: <>Pertanyaan 「仕事はどうですか？」 menanyakan …</>,
    options: [
      { key: "a", label: "Bagaimana pekerjaanmu?" },
      { key: "b", label: "Di mana tempat kerjanya?" },
      { key: "c", label: "Kapan mulai bekerja?" },
    ],
    answer: "a",
    explanation: <>どうですか menanyakan keadaan atau kesan tentang sesuatu.</>,
  },
  {
    prompt: <>Pilih tanggapan yang menyatakan kontras dengan alami.</>,
    options: [
      { key: "a", label: "忙しいです。でも、楽しいです。" },
      { key: "b", label: "忙しいです。それから、楽しいです。" },
      { key: "c", label: "忙しいです。どこですか？" },
    ],
    answer: "a",
    explanation: <>でも menghubungkan dua informasi yang kontras: sibuk, tetapi menyenangkan.</>,
  },
  {
    prompt: <>Apa informasi yang sesuai saat seseorang bertanya tentang keadaan terkini?</>,
    options: [
      { key: "a", label: "Kabar, kegiatan, atau keadaan sehari-hari." },
      { key: "b", label: "Hanya nomor telepon orang lain." },
      { key: "c", label: "Daftar kata tanpa konteks." },
    ],
    answer: "a",
    explanation: <>Kita bisa menjawab dengan kabar, kegiatan yang dilakukan, dan kesan sederhana.</>,
  },
];

const simulations = [
  {
    title: "01 · Memilih sapaan",
    heading: "Bertemu kembali dengan kenalan",
    prompt: "Yui bertemu kembali dengan seseorang yang belum terlalu dekat setelah beberapa bulan.",
    japanese: <>お<ruby>久<rt>ひさ</rt></ruby>しぶりですね。</>,
    translation: "Sudah lama tidak bertemu.",
    options: [
      { key: "polite", label: "お久しぶりです。お元気ですか？", meaning: "Sapaan sopan." },
      { key: "casual", label: "久しぶり！元気？", meaning: "Sapaan kasual untuk teman dekat." },
      { key: "sleep", label: "おやすみなさい。", meaning: "Ucapan sebelum tidur." },
    ],
    answer: "polite",
    explanation: "Karena lawan bicara belum terlalu dekat, bentuk sopan lebih sesuai.",
  },
  {
    title: "02 · Menjawab durasi",
    heading: "Sudah berapa lama?",
    prompt: "Akiko bertanya berapa lama Sota sudah tinggal di Jepang. Sota sudah tinggal tepat enam bulan.",
    japanese: <>日本に<ruby>来<rt>き</rt></ruby>て、どのぐらいになりますか？</>,
    translation: "Sudah berapa lama kamu di Jepang?",
    options: [
      { key: "duration", label: "ちょうど半年です。", meaning: "Tepat enam bulan." },
      { key: "arrival", label: "先月、来ました。", meaning: "Saya datang bulan lalu." },
      { key: "work", label: "レストランで働いています。", meaning: "Saya bekerja di restoran." },
    ],
    answer: "duration",
    explanation: "半年 adalah durasi enam bulan. Bentuk になります juga bisa digunakan untuk menyatakan durasi.",
  },
  {
    title: "03 · Menyebut waktu lampau",
    heading: "Kapan datang?",
    prompt: "Yui ingin mengatakan bahwa ia datang ke Jepang tahun lalu.",
    japanese: <>いつ<ruby>日本<rt>にほん</rt></ruby>に<ruby>来<rt>き</rt></ruby>ましたか？</>,
    translation: "Kapan kamu datang ke Jepang?",
    options: [
      { key: "lastyear", label: "去年、来ました。", meaning: "Saya datang tahun lalu." },
      { key: "wrongparticle", label: "去年に来ました。", meaning: "Partikel に tidak diperlukan pada contoh ini." },
      { key: "future", label: "来年、来ます。", meaning: "Saya akan datang tahun depan." },
    ],
    answer: "lastyear",
    explanation: "去年 tidak memerlukan partikel に pada pola waktu lampau ini.",
  },
  {
    title: "04 · Menjelaskan kegiatan",
    heading: "Apa yang dilakukan sekarang?",
    prompt: "Sota menjelaskan bahwa sekarang ia belajar bahasa Jepang di sekolah bahasa.",
    japanese: <>日本では、<ruby>何<rt>なに</rt></ruby>をしていますか？</>,
    translation: "Sekarang kamu sedang melakukan apa di Jepang?",
    options: [
      { key: "teiru", label: "日本語学校に通っています。", meaning: "Saya bersekolah di sekolah bahasa Jepang." },
      { key: "past", label: "日本語学校に通いました。", meaning: "Saya pernah bersekolah di sekolah bahasa Jepang." },
      { key: "place", label: "日本語学校はどこですか？", meaning: "Sekolah bahasa Jepangnya di mana?" },
    ],
    answer: "teiru",
    explanation: "V-ています dapat menjelaskan keadaan atau kegiatan yang berlangsung sebagai rutinitas saat ini.",
  },
  {
    title: "05 · Menyampaikan kesan",
    heading: "Bagaimana pekerjaanmu?",
    prompt: "Yui mengatakan bahwa pekerjaannya sibuk, tetapi rekan-rekannya baik hati.",
    japanese: <><ruby>仕事<rt>しごと</rt></ruby>はどうですか？</>,
    translation: "Bagaimana pekerjaanmu?",
    options: [
      { key: "impression", label: "忙しいです。でも、みんな親切です。", meaning: "Sibuk, tetapi semua orang baik hati." },
      { key: "sequence", label: "忙しいです。それから、駅です。", meaning: "Tidak sesuai konteks." },
      { key: "question", label: "どこで働いていますか？", meaning: "Di mana bekerja?" },
    ],
    answer: "impression",
    explanation: "でも digunakan untuk menghubungkan dua informasi yang kontras.",
  },
];

const vocabulary: [string, string, string][] = [
  ["久しぶり", "ひさしぶり · hisashiburi", "Sudah lama tidak bertemu"],
  ["お元気", "おげんき · ogenki", "Kabar / keadaan sehat (sopan)"],
  ["最近", "さいきん · saikin", "Akhir-akhir ini"],
  ["生活", "せいかつ · seikatsu", "Kehidupan"],
  ["慣れる", "なれる · nareru", "Menjadi terbiasa"],
  ["去年", "きょねん · kyonen", "Tahun lalu"],
  ["先月", "せんげつ · sengetsu", "Bulan lalu"],
  ["先週", "せんしゅう · senshuu", "Minggu lalu"],
  ["半年", "はんとし · hantoshi", "Setengah tahun"],
  ["一年", "いちねん · ichinen", "Satu tahun"],
  ["仕事", "しごと · shigoto", "Pekerjaan"],
  ["働く", "はたらく · hataraku", "Bekerja"],
  ["学校に通う", "がっこうにかよう", "Bersekolah / rutin pergi ke sekolah"],
  ["勉強する", "べんきょうする", "Belajar"],
  ["毎日", "まいにち · mainichi", "Setiap hari"],
  ["忙しい", "いそがしい · isogashii", "Sibuk"],
  ["親切", "しんせつ · shinsetsu", "Baik hati"],
  ["楽しい", "たのしい · tanoshii", "Menyenangkan"],
];

const kanjiWords: [string, string, string][] = [
  ["元気", "げんき · genki", "Sehat / baik"],
  ["去年", "きょねん · kyonen", "Tahun lalu"],
  ["生活", "せいかつ · seikatsu", "Kehidupan"],
  ["学校", "がっこう · gakkou", "Sekolah"],
  ["学生", "がくせい · gakusei", "Pelajar"],
  ["仕事", "しごと · shigoto", "Pekerjaan"],
  ["働く", "はたらく · hataraku", "Bekerja"],
  ["先週", "せんしゅう · senshuu", "Minggu lalu"],
  ["忙しい", "いそがしい · isogashii", "Sibuk"],
  ["作る", "つくる · tsukuru", "Membuat"],
];

const lessonData = {
  speakers,
  lessonId,
  greetingConversation,
  casualGreetingConversation,
  recentLifeConversation,
  arrivalConversation,
  activityConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  simulations,
  vocabulary,
  kanjiWords,
};

async function IrodoriElementaryOneLessonOneContent() {
  await connection();

  return <IrodoriElementaryOneLessonOneClient data={lessonData} />;
}

export default function IrodoriElementaryOneLessonOnePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriElementaryOneLessonOneContent />
    </Suspense>
  );
}
