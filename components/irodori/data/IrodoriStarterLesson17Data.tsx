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

const weekendConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ケンジさん、<ruby>週末<rt>しゅうまつ</rt></ruby>は<ruby>何<rt>なに</rt></ruby>をしましたか？</>,
    romaji: "Kenji-san, shuumatsu wa nani o shimashita ka?",
    translation: "Kenji, apa yang kamu lakukan akhir pekan kemarin?",
    audioFileName: "irodori-starter-17-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>友<rt>とも</rt></ruby>だちと<ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>ました。</>,
    romaji: "Tomodachi to eiga o mimashita.",
    translation: "Saya menonton film bersama teman.",
    audioFileName: "irodori-starter-17-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。<ruby>日曜日<rt>にちようび</rt></ruby>は？</>,
    romaji: "Sou desu ka. Nichiyoubi wa?",
    translation: "Oh begitu. Kalau hari Minggu?",
    audioFileName: "irodori-starter-17-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <><ruby>家<rt>いえ</rt></ruby>でゆっくりしました。</>,
    romaji: "Ie de yukkuri shimashita.",
    translation: "Saya bersantai di rumah.",
    audioFileName: "irodori-starter-17-a01-l04.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>いい<ruby>週末<rt>しゅうまつ</rt></ruby>でしたね。</>,
    romaji: "Ii shuumatsu deshita ne.",
    translation: "Akhir pekan yang menyenangkan, ya.",
    audioFileName: "irodori-starter-17-a01-l05.mp3",
  },
];

const impressionConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <><ruby>映画<rt>えいが</rt></ruby>はどうでしたか？</>,
    romaji: "Eiga wa dou deshita ka?",
    translation: "Bagaimana filmnya?",
    audioFileName: "irodori-starter-17-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>とてもおもしろかったです。</>,
    romaji: "Totemo omoshirokatta desu.",
    translation: "Seru sekali.",
    audioFileName: "irodori-starter-17-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>よかったですね。<ruby>映画館<rt>えいがかん</rt></ruby>は<ruby>混<rt>こ</rt></ruby>んでいましたか？</>,
    romaji: "Yokatta desu ne. Eigakan wa konde imashita ka?",
    translation: "Wah, bagus, ya. Apakah bioskopnya ramai?",
    audioFileName: "irodori-starter-17-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>いいえ、あまり<ruby>混<rt>こ</rt></ruby>んでいませんでした。</>,
    romaji: "Iie, amari konde imasen deshita.",
    translation: "Tidak, bioskopnya tidak terlalu ramai.",
    audioFileName: "irodori-starter-17-a02-l04.mp3",
  },
];

const photoConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>アキコさんの<ruby>写真<rt>しゃしん</rt></ruby>を<ruby>見<rt>み</rt></ruby>ました。<ruby>水族館<rt>すいぞくかん</rt></ruby>に<ruby>行<rt>い</rt></ruby>きましたか？</>,
    romaji: "Akiko-san no shashin o mimashita. Suizokukan ni ikimashita ka?",
    translation: "Saya melihat foto Akiko. Apakah kamu pergi ke akuarium?",
    audioFileName: "irodori-starter-17-a03-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい。<ruby>家族<rt>かぞく</rt></ruby>で<ruby>行<rt>い</rt></ruby>きました。</>,
    romaji: "Hai. Kazoku de ikimashita.",
    translation: "Ya. Saya pergi bersama keluarga.",
    audioFileName: "irodori-starter-17-a03-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ペンギンは、かわいかったですか？</>,
    romaji: "Pengin wa, kawaikatta desu ka?",
    translation: "Apakah penguinnya lucu?",
    audioFileName: "irodori-starter-17-a03-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい、とてもかわいかったです。クラゲもきれいでした。</>,
    romaji: "Hai, totemo kawaikatta desu. Kurage mo kirei deshita.",
    translation: "Ya, sangat lucu. Ubur-uburnya juga indah.",
    audioFileName: "irodori-starter-17-a03-l04.mp3",
  },
];

const feeConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>この<ruby>科学館<rt>かがくかん</rt></ruby>の<ruby>料金<rt>りょうきん</rt></ruby>を<ruby>見<rt>み</rt></ruby>てください。</>,
    romaji: "Kono kagakukan no ryoukin o mite kudasai.",
    translation: "Coba lihat biaya masuk ke museum sains ini.",
    audioFileName: "irodori-starter-17-a04-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <><ruby>高校生<rt>こうこうせい</rt></ruby>は、いくらですか？</>,
    romaji: "Koukousei wa, ikura desu ka?",
    translation: "Berapa harga untuk siswa SMA?",
    audioFileName: "irodori-starter-17-a04-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>500<ruby>円<rt>えん</rt></ruby>です。</>,
    romaji: "Gohyaku en desu.",
    translation: "Harganya 500 yen.",
    audioFileName: "irodori-starter-17-a04-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>大人は800<ruby>円<rt>えん</rt></ruby>ですね。</>,
    romaji: "Otona wa happyaku en desu ne.",
    translation: "Untuk orang dewasa 800 yen, ya.",
    audioFileName: "irodori-starter-17-a04-l04.mp3",
  },
];

const messageConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <><ruby>今<rt>いま</rt></ruby>、<ruby>家<rt>いえ</rt></ruby>に<ruby>着<rt>つ</rt></ruby>きました。<ruby>今日<rt>きょう</rt></ruby>はありがとう！</>,
    romaji: "Ima, ie ni tsukimashita. Kyou wa arigatou!",
    translation: "Saya baru sampai rumah. Terima kasih untuk hari ini!",
    audioFileName: "irodori-starter-17-a05-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>こちらこそ。<ruby>映画<rt>えいが</rt></ruby>はとても<ruby>楽<rt>たの</rt></ruby>しかったです。</>,
    romaji: "Kochira koso. Eiga wa totemo tanoshikatta desu.",
    translation: "Sama-sama. Filmnya seru sekali.",
    audioFileName: "irodori-starter-17-a05-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>またいっしょに<ruby>行<rt>い</rt></ruby>きましょう！</>,
    romaji: "Mata issho ni ikimashou!",
    translation: "Ayo pergi bersama lagi!",
    audioFileName: "irodori-starter-17-a05-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。また<ruby>連絡<rt>れんらく</rt></ruby>します。</>,
    romaji: "Hai. Mata renraku shimasu.",
    translation: "Ya. Nanti saya hubungi lagi.",
    audioFileName: "irodori-starter-17-a05-l04.mp3",
  },
];

const canDos = [
  { id: "answer-weekend-activity", text: "Memberi jawaban sederhana ketika ditanya apa yang dilakukan pada hari libur." },
  { id: "ask-and-share-impressions", text: "Bertanya dan menjawab tentang kegiatan pada hari libur serta kesannya." },
  { id: "read-social-post", text: "Membaca unggahan media sosial sederhana dan memahami kegiatan seseorang dengan bantuan foto." },
  { id: "read-facility-fees", text: "Membaca daftar tarif fasilitas umum dan memahami jumlah yang perlu dibayar." },
  { id: "send-after-outing-message", text: "Mengirim pesan singkat berisi kesan setelah pergi bersama seseorang." },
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
    prompt: <>Pilih bentuk lampau dari 「見ます」 (menonton / melihat).</>,
    options: [
      { key: "a", label: "見ました" },
      { key: "b", label: "見ません" },
      { key: "c", label: "見ませんでした" },
    ],
    answer: "a",
    explanation: <>Bentuk positif lampau dibuat dengan mengganti ～ます menjadi ～ました: <ruby>見<rt>み</rt></ruby>ます → <ruby>見<rt>み</rt></ruby>ました.</>,
  },
  {
    prompt: <>Bagaimana mengatakan “Saya tidak pergi ke mana pun”?</>,
    options: [
      { key: "a", label: <>どこにも<ruby>行<rt>い</rt></ruby>きました。</> },
      { key: "b", label: <>どこにも<ruby>行<rt>い</rt></ruby>きませんでした。</> },
      { key: "c", label: <>どこも<ruby>行<rt>い</rt></ruby>きました。</> },
    ],
    answer: "b",
    explanation: <>どこにも dipakai bersama bentuk negatif untuk menyatakan tidak pergi ke mana pun.</>,
  },
  {
    prompt: <>Bentuk lampau dari kata sifat い 「楽しい」 adalah …</>,
    options: [
      { key: "a", label: "楽しいでした" },
      { key: "b", label: "楽しかったです" },
      { key: "c", label: "楽しくでした" },
    ],
    answer: "b",
    explanation: <>Untuk kata sifat い, ubah ～い menjadi ～かったです: <ruby>楽<rt>たの</rt></ruby>しい → <ruby>楽<rt>たの</rt></ruby>しかったです.</>,
  },
  {
    prompt: <>Bentuk lampau dari na-adjective 「静かです」 adalah …</>,
    options: [
      { key: "a", label: "静かかったです" },
      { key: "b", label: "静かでした" },
      { key: "c", label: "静かじゃなかったです" },
    ],
    answer: "b",
    explanation: <>Untuk na-adjective, ubah ～です menjadi ～でした: <ruby>静<rt>しず</rt></ruby>かです → <ruby>静<rt>しず</rt></ruby>かでした.</>,
  },
  {
    prompt: <>Apa arti 「何もしませんでした」?</>,
    options: [
      { key: "a", label: "Saya melakukan semuanya." },
      { key: "b", label: "Saya tidak melakukan apa pun." },
      { key: "c", label: "Saya melakukan sesuatu." },
    ],
    answer: "b",
    explanation: <>何も berarti tidak melakukan apa pun jika dipakai bersama kata kerja bentuk negatif.</>,
  },
  {
    prompt: <>Kata 「よかったです」 merupakan bentuk lampau khusus dari …</>,
    options: [
      { key: "a", label: "いいです" },
      { key: "b", label: "おもしろいです" },
      { key: "c", label: "静かです" },
    ],
    answer: "a",
    explanation: <>いい adalah bentuk khusus. Bentuk lampau positifnya adalah よかったです.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Apa bentuk lampau dari 「買います」?</>,
    options: [
      { key: "a", label: "買いました" },
      { key: "b", label: "買いませんでした" },
      { key: "c", label: "買いますでした" },
    ],
    answer: "a",
    explanation: <>買います → <ruby>買<rt>か</rt></ruby>いました. Bentuk lampau positif menggunakan ～ました.</>,
  },
  {
    prompt: <>Pilih kalimat yang berarti “Saya tidak belajar bahasa Jepang.”</>,
    options: [
      { key: "a", label: <>日本語を<ruby>勉強<rt>べんきょう</rt></ruby>しました。</> },
      { key: "b", label: <>日本語を<ruby>勉強<rt>べんきょう</rt></ruby>しませんでした。</> },
      { key: "c", label: <>日本語は<ruby>勉強<rt>べんきょう</rt></ruby>でした。</> },
    ],
    answer: "b",
    explanation: <>Bentuk negatif lampau: ～ませんでした. Contoh: <ruby>勉強<rt>べんきょう</rt></ruby>しませんでした.</>,
  },
  {
    prompt: <>Bagaimana menanyakan kesan seseorang tentang acara?</>,
    options: [
      { key: "a", label: "イベントはどこですか？" },
      { key: "b", label: "イベントはどうでしたか？" },
      { key: "c", label: "イベントは何時ですか？" },
    ],
    answer: "b",
    explanation: <>どうでしたか digunakan untuk menanyakan bagaimana pengalaman atau kesan tentang sesuatu yang sudah terjadi.</>,
  },
  {
    prompt: <>Bentuk lampau dari 「おもしろいです」 adalah …</>,
    options: [
      { key: "a", label: "おもしろでした" },
      { key: "b", label: "おもしろかったです" },
      { key: "c", label: "おもしろくでした" },
    ],
    answer: "b",
    explanation: <>おもしろい adalah i-adjective. Ganti い dengan かったです.</>,
  },
  {
    prompt: <>Apa bentuk lampau positif dari 「雨です」?</>,
    options: [
      { key: "a", label: "雨かったです" },
      { key: "b", label: "雨でした" },
      { key: "c", label: "雨じゃなかったです" },
    ],
    answer: "b",
    explanation: <>Kalimat nomina memakai bentuk ～でした untuk menyatakan keadaan lampau.</>,
  },
  {
    prompt: <>Apa arti 「映画はまあまあでした」?</>,
    options: [
      { key: "a", label: "Filmnya sangat buruk." },
      { key: "b", label: "Filmnya lumayan." },
      { key: "c", label: "Filmnya sangat panjang." },
    ],
    answer: "b",
    explanation: <>まあまあ berarti lumayan atau biasa saja.</>,
  },
  {
    prompt: <>Pilih bentuk negatif lampau yang benar untuk 「きれいです」.</>,
    options: [
      { key: "a", label: "きれいくなかったです。" },
      { key: "b", label: "きれいじゃなかったです。" },
      { key: "c", label: "きれいかったです。" },
    ],
    answer: "b",
    explanation: <>kata sifat -na memakai じゃなかったです untuk negatif lampau.</>,
  },
  {
    prompt: <>Bentuk negatif lampau dari 「高いです」 adalah …</>,
    options: [
      { key: "a", label: "高くなかったです。" },
      { key: "b", label: "高いじゃなかったです。" },
      { key: "c", label: "高いでした。" },
    ],
    answer: "a",
    explanation: <>kata sifat -i memakai ～くなかったです: <ruby>高<rt>たか</rt></ruby>い → <ruby>高<rt>たか</rt></ruby>くなかったです.</>,
  },
  {
    prompt: <>Jika tiket museum untuk satu orang dewasa 800 yen dan satu siswa SMA 500 yen, berapa totalnya?</>,
    options: [
      { key: "a", label: "1,000円" },
      { key: "b", label: "1,300円" },
      { key: "c", label: "1,500円" },
    ],
    answer: "b",
    explanation: <>800 + 500 = 1.300 yen. Baca kategori tiket dan harga sebelum menjumlahkan.</>,
  },
  {
    prompt: <>Kalimat yang cocok untuk pesan setelah jalan bersama adalah …</>,
    options: [
      { key: "a", label: <>今日はありがとう。とても<ruby>楽<rt>たの</rt></ruby>しかったです。</> },
      { key: "b", label: <>明日は<ruby>何<rt>なに</rt></ruby>をしますか？</> },
      { key: "c", label: <>ここはどこですか？</> },
    ],
    answer: "a",
    explanation: <>Ungkapan ini berterima kasih dan menyampaikan kesan positif setelah kegiatan bersama.</>,
  },
];

const activityWords = [
  ["映画を見る", "えいがをみる · eiga o miru", "Menonton film"],
  ["運動する", "うんどうする · undou suru", "Berolahraga"],
  ["服を買う", "ふくをかう · fuku o kau", "Membeli pakaian"],
  ["勉強する", "べんきょうする · benkyou suru", "Belajar"],
  ["掃除する", "そうじする · souji suru", "Membersihkan"],
  ["洗濯する", "せんたくする · sentaku suru", "Mencuci pakaian"],
  ["寝る", "ねる · neru", "Tidur"],
  ["ゆっくりする", "yukkuri suru", "Bersantai"],
  ["水族館に行く", "すいぞくかんにいく · suizokukan ni iku", "Pergi ke akuarium"],
  ["コンサートに行く", "konsaato ni iku", "Pergi ke konser"],
  ["家族", "かぞく · kazoku", "Keluarga"],
  ["週末", "しゅうまつ · shuumatsu", "Akhir pekan"],
];

const impressionWords = [
  ["楽しい", "たのしい · tanoshii", "Menyenangkan"],
  ["おもしろい", "omoshiroi", "Menarik"],
  ["いい", "ii", "Bagus"],
  ["すばらしい", "subarashii", "Hebat / luar biasa"],
  ["まあまあ", "maamaa", "Lumayan"],
  ["大変", "たいへん · taihen", "Berat / melelahkan"],
  ["つまらない", "tsumaranai", "Membosankan"],
  ["いまいち", "imaichi", "Kurang memuaskan"],
  ["きれい", "kirei", "Indah / bersih"],
  ["多い", "おおい · ooi", "Banyak"],
];

const numberWords = [
  ["100", "ひゃく · hyaku"],
  ["200", "にひゃく · nihyaku"],
  ["300", "さんびゃく · sanbyaku"],
  ["400", "よんひゃく · yonhyaku"],
  ["500", "ごひゃく · gohyaku"],
  ["600", "ろっぴゃく · roppyaku"],
  ["700", "ななひゃく · nanahyaku"],
  ["800", "はっぴゃく · happyaku"],
  ["900", "きゅうひゃく · kyuuhyaku"],
  ["1,000", "せん · sen"],
  ["2,000", "にせん · nisen"],
  ["3,000", "さんぜん · sanzen"],
  ["10,000", "いちまん · ichiman"],
];

const facilityFees = [
  {
    name: "Planetarium Aoba",
    jp: "あおばプラネタリウム",
    romaji: "Aoba puranetariumu",
    hours: "10:00–17:00",
    hoursRomaji: "Eigyou jikan wa juuji kara juushichiji desu.",
    fees: [
      ["大人", "おとな · otona", "800円"],
      ["高校生", "こうこうせい · koukousei", "500円"],
      ["小・中学生", "しょう・ちゅうがくせい", "300円"],
    ],
  },
  {
    name: "Akuarium Mori",
    jp: "もり水族館",
    romaji: "Mori suizokukan",
    hours: "9:30–18:00",
    hoursRomaji: "Eigyou jikan wa kuji han kara juuhachiji desu.",
    fees: [
      ["大人", "おとな · otona", "900円"],
      ["高校生", "こうこうせい · koukousei", "600円"],
      ["小・中学生", "しょう・ちゅうがくせい", "400円"],
    ],
  },
];



export const lessonData = {
  speakers,
  weekendConversation,
  impressionConversation,
  photoConversation,
  feeConversation,
  messageConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  activityWords,
  impressionWords,
  numberWords,
  facilityFees,
};

export type IrodoriStarterLesson17Data = typeof lessonData;
