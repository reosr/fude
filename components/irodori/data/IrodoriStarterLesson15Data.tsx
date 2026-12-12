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

const storeConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。<ruby>電池<rt>でんち</rt></ruby>がほしいんですが、どこで<ruby>買<rt>か</rt></ruby>えますか？</>,
    romaji: "Sumimasen. Denchi ga hoshii n desu ga, doko de kaemasu ka?",
    translation: "Permisi. Saya membutuhkan baterai. Di mana saya bisa membelinya?",
    audioFileName: "irodori-starter-15-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>コンビニで<ruby>買<rt>か</rt></ruby>えますよ。100<ruby>円<rt>えん</rt></ruby>ショップにもあります。</>,
    romaji: "Konbini de kaemasu yo. Hyaku-en shoppu ni mo arimasu.",
    translation: "Bisa dibeli di minimarket. Ada juga di toko 100 yen.",
    audioFileName: "irodori-starter-15-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>そうですか。ありがとうございます。</>,
    romaji: "Sou desu ka. Arigatou gozaimasu.",
    translation: "Begitu, ya. Terima kasih.",
    audioFileName: "irodori-starter-15-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>どういたしまして。</>,
    romaji: "Dou itashimashite.",
    translation: "Sama-sama.",
    audioFileName: "irodori-starter-15-a01-l04.mp3",
  },
];

const floorGuideConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>このフロアガイドを<ruby>見<rt>み</rt></ruby>てください。ノートは<ruby>何階<rt>なんがい</rt></ruby>ですか？</>,
    romaji: "Kono furoa gaido o mite kudasai. Nooto wa nangai desu ka?",
    translation: "Tolong lihat panduan lantai ini. Buku catatan ada di lantai berapa?",
    audioFileName: "irodori-starter-15-a02-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>3<ruby>階<rt>がい</rt></ruby>です。<ruby>文房具<rt>ぶんぼうぐ</rt></ruby>の<ruby>売<rt>う</rt></ruby>り<ruby>場<rt>ば</rt></ruby>にありますよ。</>,
    romaji: "Sangai desu. Bunbougu no uriba ni arimasu yo.",
    translation: "Di lantai tiga. Ada di bagian alat tulis.",
    audioFileName: "irodori-starter-15-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>じゃあ、<ruby>電池<rt>でんち</rt></ruby>は<ruby>何階<rt>なんがい</rt></ruby>ですか？</>,
    romaji: "Jaa, denchi wa nangai desu ka?",
    translation: "Kalau begitu, baterai ada di lantai berapa?",
    audioFileName: "irodori-starter-15-a02-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>4<ruby>階<rt>かい</rt></ruby>です。<ruby>家電<rt>かでん</rt></ruby>のフロアです。</>,
    romaji: "Yonkai desu. Kaden no furoa desu.",
    translation: "Di lantai empat, di bagian elektronik rumah tangga.",
    audioFileName: "irodori-starter-15-a02-l04.mp3",
  },
];

const staffConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>すみません。かさがほしいんですが、どこにありますか？</>,
    romaji: "Sumimasen. Kasa ga hoshii n desu ga, doko ni arimasu ka?",
    translation: "Permisi, saya mau membeli payung. Ada di mana?",
    audioFileName: "irodori-starter-15-a03-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>2<ruby>階<rt>かい</rt></ruby>にございます。</>,
    romaji: "Nikai ni gozaimasu.",
    translation: "Ada di lantai dua.",
    audioFileName: "irodori-starter-15-a03-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ありがとうございます。</>,
    romaji: "Arigatou gozaimasu.",
    translation: "Terima kasih.",
    audioFileName: "irodori-starter-15-a03-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>こちらです。ご<ruby>案内<rt>あんない</rt></ruby>します。</>,
    romaji: "Kochira desu. Go-annai shimasu.",
    translation: "Lewat sini. Saya akan mengantarkan Anda.",
    audioFileName: "irodori-starter-15-a03-l04.mp3",
  },
];

const productConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>ねえ、<ruby>見<rt>み</rt></ruby>て。このバッグ。</>,
    romaji: "Nee, mite. Kono baggu.",
    translation: "Hei, lihat tas ini.",
    audioFileName: "irodori-starter-15-a04-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>わあ、かっこいいですね。</>,
    romaji: "Waa, kakkoii desu ne.",
    translation: "Wah, keren, ya.",
    audioFileName: "irodori-starter-15-a04-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>それに、<ruby>軽<rt>かる</rt></ruby>いですね。</>,
    romaji: "Sore ni, karui desu ne.",
    translation: "Tasnya juga ringan, ya.",
    audioFileName: "irodori-starter-15-a04-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>ほんとう！でも、ちょっと<ruby>高<rt>たか</rt></ruby>いですね。</>,
    romaji: "Hontou! Demo, chotto takai desu ne.",
    translation: "Iya juga! Tapi agak mahal, ya.",
    audioFileName: "irodori-starter-15-a04-l04.mp3",
  },
];

const signConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>お<ruby>客様<rt>きゃくさま</rt></ruby><ruby>用<rt>よう</rt></ruby>の<ruby>入口<rt>いりぐち</rt></ruby>は、あちらです。</>,
    romaji: "Okyakusama-you no iriguchi wa, achira desu.",
    translation: "Pintu masuk khusus pengunjung ada di sebelah sana.",
    audioFileName: "irodori-starter-15-a05-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>ドアは、どうしますか？</>,
    romaji: "Doa wa, dou shimasu ka?",
    translation: "Bagaimana cara membuka pintunya?",
    audioFileName: "irodori-starter-15-a05-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>「<ruby>押<rt>お</rt></ruby>す」と<ruby>書<rt>か</rt></ruby>いてあります。<ruby>押<rt>お</rt></ruby>してください。</>,
    romaji: "\"Osu\" to kaite arimasu. Oshite kudasai.",
    translation: "Tertulis \"DORONG\". Silakan dorong.",
    audioFileName: "irodori-starter-15-a05-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>わかりました。ありがとうございます。</>,
    romaji: "Wakarimashita. Arigatou gozaimasu.",
    translation: "Baik, saya mengerti. Terima kasih.",
    audioFileName: "irodori-starter-15-a05-l04.mp3",
  },
];

const canDos = [
  { id: "ask-where-to-buy", text: "Menanyakan kepada orang lain di mana bisa membeli barang yang dibutuhkan dan memahami jawabannya." },
  { id: "read-floor-guide", text: "Membaca panduan lantai toko untuk menemukan bagian tempat barang yang dicari." },
  { id: "ask-store-staff", text: "Menanyakan lokasi barang kepada staf pusat perbelanjaan dan memahami petunjuknya." },
  { id: "comment-on-products", text: "Bertukar komentar sederhana tentang produk saat berbelanja bersama teman." },
  { id: "understand-store-signs", text: "Memahami arti papan tanda yang umum ditemui di department store atau pusat perbelanjaan." },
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
    prompt: <>Ungkapan untuk bertanya di mana bisa membeli baterai adalah …</>,
    options: [
      { key: "a", label: <>電池がほしいんですが、どこで買えますか？</> },
      { key: "b", label: <>電池は何階ですか？</> },
      { key: "c", label: <>電池はかっこいいですね。</> },
    ],
    answer: "a",
    explanation: <>「<ruby>電池<rt>でんち</rt></ruby>がほしいんですが、どこで<ruby>買<rt>か</rt></ruby>えますか？」 digunakan untuk menyampaikan kebutuhan dan menanyakan tempat membeli barang.</>,
  },
  {
    prompt: <>Jika panduan lantai menunjukkan buku dan alat tulis di lantai 3, ke lantai berapa kamu pergi untuk mencari buku catatan?</>,
    options: [
      { key: "a", label: "1階（いっかい）" },
      { key: "b", label: "3階（さんがい）" },
      { key: "c", label: "4階（よんかい）" },
    ],
    answer: "b",
    explanation: <>Untuk lantai tiga, bacaannya adalah 「さんがい」 atau 「さんかい」. Pada panduan ini, alat tulis berada di lantai tiga.</>,
  },
  {
    prompt: <>Staf toko menjawab 「2階にございます」. Apa artinya?</>,
    options: [
      { key: "a", label: "Ada di lantai dua." },
      { key: "b", label: "Harganya dua yen." },
      { key: "c", label: "Toko tutup pukul dua." },
    ],
    answer: "a",
    explanation: <>「ございます」 adalah bentuk sangat sopan dari 「あります」. 「2<ruby>階<rt>かい</rt></ruby>にございます」 berarti barang tersebut berada di lantai dua.</>,
  },
  {
    prompt: <>Pilih komentar yang berarti tasnya keren.</>,
    options: [
      { key: "a", label: "このバッグ、かわいいですね。" },
      { key: "b", label: "このバッグ、かっこいいですね。" },
      { key: "c", label: "このバッグ、高いですね。" },
    ],
    answer: "b",
    explanation: <>「かっこいい」 berarti keren atau terlihat bagus. 「かわいい」 berarti imut, sedangkan 「<ruby>高<rt>たか</rt></ruby>い」 berarti mahal atau tinggi.</>,
  },
  {
    prompt: <>Apa arti tanda 「引く」 pada pintu?</>,
    options: [
      { key: "a", label: "Dorong" },
      { key: "b", label: "Tarik" },
      { key: "c", label: "Keluar" },
    ],
    answer: "b",
    explanation: <>「<ruby>引<rt>ひ</rt></ruby>く」 berarti tarik. Pasangannya adalah 「<ruby>押<rt>お</rt></ruby>す」 yang berarti dorong.</>,
  },
  {
    prompt: <>Tanda 「非常口」 menunjukkan …</>,
    options: [
      { key: "a", label: "Pintu keluar darurat" },
      { key: "b", label: "Pintu masuk pengunjung" },
      { key: "c", label: "Toilet" },
    ],
    answer: "a",
    explanation: <>「<ruby>非常口<rt>ひじょうぐち</rt></ruby>」 berarti pintu keluar darurat.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Dalam pola 「Nがほしいんですが」, partikel apa yang menandai barang yang diinginkan?</>,
    options: [
      { key: "a", label: "が" },
      { key: "b", label: "を" },
      { key: "c", label: "で" },
    ],
    answer: "a",
    explanation: <>Barang yang diinginkan memakai partikel が, misalnya 「<ruby>電池<rt>でんち</rt></ruby>がほしいんですが」.</>,
  },
  {
    prompt: <>Pertanyaan 「どこで買えますか？」 digunakan untuk menanyakan …</>,
    options: [
      { key: "a", label: "Di mana barang bisa dibeli?" },
      { key: "b", label: "Berapa harga barang?" },
      { key: "c", label: "Barang itu milik siapa?" },
    ],
    answer: "a",
    explanation: <>「どこで<ruby>買<rt>か</rt></ruby>えますか」 adalah ungkapan untuk menanyakan tempat membeli barang.</>,
  },
  {
    prompt: <>Bacaan yang benar untuk 「1階」 adalah …</>,
    options: [
      { key: "a", label: "いちかい" },
      { key: "b", label: "いっかい" },
      { key: "c", label: "ひとかい" },
    ],
    answer: "b",
    explanation: <>1階 memiliki bacaan khusus 「いっかい」.</>,
  },
  {
    prompt: <>Bacaan yang benar untuk 「6階」 adalah …</>,
    options: [
      { key: "a", label: "ろくかい" },
      { key: "b", label: "ろっかい" },
      { key: "c", label: "むっかい" },
    ],
    answer: "b",
    explanation: <>6階 dibaca 「ろっかい」.</>,
  },
  {
    prompt: <>Kalimat yang tepat untuk bertanya lantai tempat kamera berada adalah …</>,
    options: [
      { key: "a", label: <>カメラは<ruby>何階<rt>なんがい</rt></ruby>ですか？</> },
      { key: "b", label: <>カメラは<ruby>何時<rt>なんじ</rt></ruby>ですか？</> },
      { key: "c", label: <>カメラは<ruby>何人<rt>なんにん</rt></ruby>ですか？</> },
    ],
    answer: "a",
    explanation: <>「<ruby>何階<rt>なんがい</rt></ruby>ですか？」 menanyakan suatu barang berada di lantai berapa.</>,
  },
  {
    prompt: <>Manakah bentuk sopan yang dapat digunakan staf toko untuk mengatakan “Ada di lantai empat”?</>,
    options: [
      { key: "a", label: "4階でございます。" },
      { key: "b", label: "4階がほしいです。" },
      { key: "c", label: "4階を買います。" },
    ],
    answer: "a",
    explanation: <>「でございます」 merupakan bentuk yang lebih sopan dari 「です」.</>,
  },
  {
    prompt: <>Pilih bentuk kata sifat -na yang benar untuk menyampaikan kesan tentang toko yang indah.</>,
    options: [
      { key: "a", label: "きれいな店ですね。" },
      { key: "b", label: "きれいい店ですね。" },
      { key: "c", label: "きれいく店ですね。" },
    ],
    answer: "a",
    explanation: <>kata sifat -na memakai な sebelum kata benda: きれいな<ruby>店<rt>みせ</rt></ruby>.</>,
  },
  {
    prompt: <>Kalimat 「このバッグ、安いですね」 berarti …</>,
    options: [
      { key: "a", label: "Tas ini mahal, ya." },
      { key: "b", label: "Tas ini murah, ya." },
      { key: "c", label: "Tas ini besar, ya." },
    ],
    answer: "b",
    explanation: <>「<ruby>安<rt>やす</rt></ruby>い」 berarti murah. Lawan katanya adalah 「<ruby>高<rt>たか</rt></ruby>い」 untuk mahal.</>,
  },
  {
    prompt: <>Tanda 「入口」 dan 「出口」 berarti …</>,
    options: [
      { key: "a", label: "Pintu masuk dan pintu keluar" },
      { key: "b", label: "Dorong dan tarik" },
      { key: "c", label: "Naik dan turun" },
    ],
    answer: "a",
    explanation: <>「<ruby>入口<rt>いりぐち</rt></ruby>」 berarti pintu masuk dan 「<ruby>出口<rt>でぐち</rt></ruby>」 berarti pintu keluar.</>,
  },
  {
    prompt: <>Apa arti 「上りエスカレーター」?</>,
    options: [
      { key: "a", label: "Eskalator turun" },
      { key: "b", label: "Eskalator naik" },
      { key: "c", label: "Lift" },
    ],
    answer: "b",
    explanation: <>「<ruby>上<rt>のぼ</rt></ruby>り」 berarti naik atau arah ke atas. 「<ruby>下<rt>くだ</rt></ruby>り」 berarti turun atau arah ke bawah.</>,
  },
];

const storeTypes = [
  ["コンビニ", "konbini", "Minimarket"],
  ["スーパー", "suupaa", "Supermarket"],
  ["100円ショップ", "hyaku-en shoppu", "Toko serba 100 yen"],
  ["ホームセンター", "hoomu sentaa", "Toko perlengkapan rumah"],
  ["文房具店", "ぶんぼうぐてん · bunbougu-ten", "Toko alat tulis"],
  ["家電量販店", "かでんりょうはんてん · kaden ryouhanten", "Toko elektronik"],
  ["デパート", "depaato", "Department store"],
  ["ショッピングセンター", "shoppingu sentaa", "Pusat perbelanjaan"],
];

const itemWords = [
  ["電池", "でんち · denchi", "Baterai"],
  ["ノート", "nooto", "Buku catatan"],
  ["ボールペン", "boorupen", "Pulpen"],
  ["傘", "かさ · kasa", "Payung"],
  ["お弁当箱", "おべんとうばこ · obentoubako", "Kotak bekal"],
  ["懐中電灯", "かいちゅうでんとう · kaichuu dentou", "Senter"],
  ["延長コード", "えんちょうコード · enchou koodo", "Kabel ekstensi"],
  ["洗濯ばさみ", "せんたくばさみ · sentakubasami", "Jepitan jemuran"],
  ["くつ下", "くつした · kutsushita", "Kaos kaki"],
  ["バッグ", "baggu", "Tas"],
  ["帽子", "ぼうし · boushi", "Topi"],
  ["文房具", "ぶんぼうぐ · bunbougu", "Alat tulis"],
];

const floorGuide = [
  {
    floor: "Lantai 4",
    reading: "よんかい · yonkai",
    name: "家電・生活用品",
    nameRomaji: "Kaden・seikatsu youhin",
    meaning: "Elektronik rumah tangga dan perlengkapan sehari-hari",
    items: "電池・懐中電灯・延長コード・お弁当箱",
    itemsRomaji: "Denchi・kaichuu dentou・enchou koodo・obentoubako",
  },
  {
    floor: "Lantai 3",
    reading: "さんがい · sangai",
    name: "本・文房具・ホビー",
    nameRomaji: "Hon・bunbougu・hobii",
    meaning: "Buku, alat tulis, dan hobi",
    items: "ノート・ボールペン・本・おもちゃ",
    itemsRomaji: "Nooto・boorupen・hon・omocha",
  },
  {
    floor: "Lantai 2",
    reading: "にかい · nikai",
    name: "ファッション",
    nameRomaji: "Fasshon",
    meaning: "Pakaian dan aksesori",
    items: "傘・バッグ・帽子・くつ下",
    itemsRomaji: "Kasa・baggu・boushi・kutsushita",
  },
  {
    floor: "Lantai 1",
    reading: "いっかい · ikkai",
    name: "食品・サービス",
    nameRomaji: "Shokuhin・saabisu",
    meaning: "Makanan dan layanan",
    items: "食品・サービスカウンター",
    itemsRomaji: "Shokuhin・saabisu kauntaa",
  },
];

const productWords = [
  ["かっこいい", "kakkoii", "Keren"],
  ["かわいい", "kawaii", "Imut"],
  ["おもしろい", "omoshiroi", "Menarik / unik"],
  ["きれい（な）", "kirei (na)", "Indah / bersih"],
  ["すてき（な）", "suteki (na)", "Bagus / menawan"],
  ["おしゃれ（な）", "oshare (na)", "Modis"],
  ["安い", "やすい · yasui", "Murah"],
  ["高い", "たかい · takai", "Mahal / tinggi"],
  ["軽い", "かるい · karui", "Ringan"],
  ["便利（な）", "べんり（な） · benri (na)", "Praktis"],
];

const signWords = [
  ["入口", "いりぐち · iriguchi", "Pintu masuk"],
  ["出口", "でぐち · deguchi", "Pintu keluar"],
  ["お客様用の入口", "おきゃくさまようのいりぐち · okyakusamayou no iriguchi", "Pintu masuk khusus pengunjung"],
  ["化粧室", "けしょうしつ · keshoushitsu", "Toilet"],
  ["非常口", "ひじょうぐち · hijouguchi", "Pintu keluar darurat"],
  ["押す", "おす · osu", "Dorong"],
  ["引く", "ひく · hiku", "Tarik"],
  ["開く", "ひらく · hiraku", "Buka"],
  ["閉じる", "とじる · tojiru", "Tutup"],
  ["上り", "のぼり · nobori", "Naik"],
  ["下り", "くだり · kudari", "Turun"],
];



export const lessonData = {
  speakers,
  storeConversation,
  floorGuideConversation,
  staffConversation,
  productConversation,
  signConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  storeTypes,
  itemWords,
  floorGuide,
  productWords,
  signWords,
};

export type IrodoriStarterLesson15Data = typeof lessonData;
