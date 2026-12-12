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

const facilityConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>すみません。この<ruby>近<rt>ちか</rt></ruby>くに、トイレはありますか？</>,
    romaji: "Sumimasen. Kono chikaku ni, toire wa arimasu ka?",
    translation: "Permisi. Apakah ada toilet di dekat sini?",
    audioFileName: "irodori-starter-14-a01-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>はい。この<ruby>先<rt>さき</rt></ruby>にありますよ。</>,
    romaji: "Hai. Kono saki ni arimasu yo.",
    translation: "Ya. Ada di depan sana.",
    audioFileName: "irodori-starter-14-a01-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>ありがとうございます。ATMはどこですか？</>,
    romaji: "Arigatou gozaimasu. ATM wa doko desu ka?",
    translation: "Terima kasih. ATM ada di mana?",
    audioFileName: "irodori-starter-14-a01-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>あちらです。エレベーターの<ruby>横<rt>よこ</rt></ruby>ですよ。</>,
    romaji: "Achira desu. Erebeetaa no yoko desu yo.",
    translation: "Di sana, di sebelah lift.",
    audioFileName: "irodori-starter-14-a01-l04.mp3",
  },
];

const phoneConversation: IrodoriUtterance[] = [
  {
    speakerId: "sota",
    japanese: <>もしもし。アキコさん、<ruby>今<rt>いま</rt></ruby>、どこにいますか？</>,
    romaji: "Moshi moshi. Akiko-san, ima doko ni imasu ka?",
    translation: "Akiko, sekarang kamu ada di mana?",
    audioFileName: "irodori-starter-14-a02-l01.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>インフォメーションの<ruby>前<rt>まえ</rt></ruby>にいます。</>,
    romaji: "Infomeeshon no mae ni imasu.",
    translation: "Saya berada di depan meja informasi.",
    audioFileName: "irodori-starter-14-a02-l02.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>インフォメーションの<ruby>前<rt>まえ</rt></ruby>ですね。わかりました。</>,
    romaji: "Infomeeshon no mae desu ne. Wakarimashita.",
    translation: "Oh, di depan meja informasi, ya. Baik.",
    audioFileName: "irodori-starter-14-a02-l03.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>はい。<ruby>大<rt>おお</rt></ruby>きな<ruby>時計<rt>とけい</rt></ruby>の<ruby>下<rt>した</rt></ruby>です。</>,
    romaji: "Hai. Ookina tokei no shita desu.",
    translation: "Ya. Tepat di bawah jam besar.",
    audioFileName: "irodori-starter-14-a02-l04.mp3",
  },
];

const positionConversation: IrodoriUtterance[] = [
  {
    speakerId: "kenji",
    japanese: <>ユイさん、<ruby>今<rt>いま</rt></ruby>、どこですか？</>,
    romaji: "Yui-san, ima doko desu ka?",
    translation: "Yui, sekarang kamu di mana?",
    audioFileName: "irodori-starter-14-a03-l01.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>コンビニの<ruby>中<rt>なか</rt></ruby>です。</>,
    romaji: "Konbini no naka desu.",
    translation: "Di dalam minimarket.",
    audioFileName: "irodori-starter-14-a03-l02.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>わかりました。すぐ、そっちに<ruby>行<rt>い</rt></ruby>きます。</>,
    romaji: "Wakarimashita. Sugu, socchi ni ikimasu.",
    translation: "Baik. Saya segera ke sana.",
    audioFileName: "irodori-starter-14-a03-l03.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。コンビニの<ruby>後<rt>うし</rt></ruby>ろで<ruby>待<rt>ま</rt></ruby>っています。</>,
    romaji: "Hai. Konbini no ushiro de matte imasu.",
    translation: "Baik. Saya menunggu di belakang minimarket.",
    audioFileName: "irodori-starter-14-a03-l04.mp3",
  },
];

const townConversation: IrodoriUtterance[] = [
  {
    speakerId: "akiko",
    japanese: <>ここは、あおば<ruby>公園<rt>こうえん</rt></ruby>です。</>,
    romaji: "Koko wa, Aoba kouen desu.",
    translation: "Ini Taman Aoba.",
    audioFileName: "irodori-starter-14-a04-l01.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>わあ、<ruby>広<rt>ひろ</rt></ruby>い<ruby>公園<rt>こうえん</rt></ruby>ですね。</>,
    romaji: "Waa, hiroi kouen desu ne.",
    translation: "Wah, tamannya luas, ya.",
    audioFileName: "irodori-starter-14-a04-l02.mp3",
  },
  {
    speakerId: "akiko",
    japanese: <>あの<ruby>建物<rt>たてもの</rt></ruby>は、まちの<ruby>図書館<rt>としょかん</rt></ruby>です。</>,
    romaji: "Ano tatemono wa, machi no toshokan desu.",
    translation: "Itu perpustakaan kota.",
    audioFileName: "irodori-starter-14-a04-l03.mp3",
  },
  {
    speakerId: "sota",
    japanese: <>きれいな<ruby>建物<rt>たてもの</rt></ruby>ですね。</>,
    romaji: "Kirei na tatemono desu ne.",
    translation: "Bangunannya indah, ya.",
    audioFileName: "irodori-starter-14-a04-l04.mp3",
  },
];

const streetConversation: IrodoriUtterance[] = [
  {
    speakerId: "yui",
    japanese: <>あれは、<ruby>駅<rt>えき</rt></ruby>の<ruby>近<rt>ちか</rt></ruby>くの<ruby>商店街<rt>しょうてんがい</rt></ruby>です。</>,
    romaji: "Are wa, eki no chikaku no shoutengai desu.",
    translation: "Itu kawasan pertokoan dekat stasiun.",
    audioFileName: "irodori-starter-14-a05-l01.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>にぎやかな<ruby>通<rt>とお</rt></ruby>りですね。</>,
    romaji: "Nigiyaka na toori desu ne.",
    translation: "Jalannya ramai, ya.",
    audioFileName: "irodori-starter-14-a05-l02.mp3",
  },
  {
    speakerId: "yui",
    japanese: <>はい。<ruby>古<rt>ふる</rt></ruby>い<ruby>店<rt>みせ</rt></ruby>も、<ruby>新<rt>あたら</rt></ruby>しい<ruby>店<rt>みせ</rt></ruby>もあります。</>,
    romaji: "Hai. Furui mise mo, atarashii mise mo arimasu.",
    translation: "Ya. Ada toko-toko lama dan juga toko baru.",
    audioFileName: "irodori-starter-14-a05-l03.mp3",
  },
  {
    speakerId: "kenji",
    japanese: <>いいですね。ゆっくり<ruby>見<rt>み</rt></ruby>たいです。</>,
    romaji: "Ii desu ne. Yukkuri mitai desu.",
    translation: "Menarik, ya. Saya ingin melihat-lihat dengan santai.",
    audioFileName: "irodori-starter-14-a05-l04.mp3",
  },
];

const canDos = [
  { id: "ask-facility-location", text: "Menanyakan letak toilet, ATM, atau fasilitas lain di tempat umum." },
  { id: "tell-current-location", text: "Memberi tahu posisi diri melalui telepon dengan memakai penanda tempat." },
  { id: "share-impressions", text: "Menyampaikan kesan sederhana tentang tempat atau bangunan yang dikunjungi." },
  { id: "read-opening-signs", text: "Membaca papan informasi toko dan memahami jam buka atau hari liburnya." },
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
    prompt: <>Ungkapan untuk bertanya apakah ada ATM di dekat sini adalah …</>,
    options: [
      { key: "a", label: <>この<ruby>近<rt>ちか</rt></ruby>くに、ATMはありますか？</> },
      { key: "b", label: <>ATMの<ruby>前<rt>まえ</rt></ruby>にいます。</> },
      { key: "c", label: <>ATMは<ruby>大<rt>おお</rt></ruby>きいですね。</> },
    ],
    answer: "a",
    explanation: <>「この<ruby>近<rt>ちか</rt></ruby>くに、～はありますか？」 digunakan untuk menanyakan apakah suatu fasilitas ada di dekat sini.</>,
  },
  {
    prompt: <>Apa arti 「この先です」 ketika menjelaskan lokasi?</>,
    options: [
      { key: "a", label: "Di belakang sini" },
      { key: "b", label: "Di depan sana / sedikit lebih jauh ke depan" },
      { key: "c", label: "Di dalam gedung ini" },
    ],
    answer: "b",
    explanation: <>「この<ruby>先<rt>さき</rt></ruby>」 menunjukkan tempat yang berada lebih jauh ke depan dari posisi pembicara.</>,
  },
  {
    prompt: <>Lengkapi: 今、インフォメーションの ___ にいます。 (Saya berada di depan meja informasi.)</>,
    options: [
      { key: "a", label: "前" },
      { key: "b", label: "中" },
      { key: "c", label: "後ろ" },
    ],
    answer: "a",
    explanation: <>「Nの<ruby>前<rt>まえ</rt></ruby>にいます」 berarti berada di depan suatu tempat atau benda.</>,
  },
  {
    prompt: <>Pilih ungkapan yang benar untuk “taman yang luas”.</>,
    options: [
      { key: "a", label: "広いな公園" },
      { key: "b", label: "広い公園" },
      { key: "c", label: "広く公園" },
    ],
    answer: "b",
    explanation: <>kata sifat -i langsung diikuti kata benda: <ruby>広<rt>ひろ</rt></ruby>い<ruby>公園<rt>こうえん</rt></ruby>.</>,
  },
  {
    prompt: <>Manakah yang merupakan na-adjective untuk “indah / bersih”?</>,
    options: [
      { key: "a", label: "きれい" },
      { key: "b", label: "高い" },
      { key: "c", label: "古い" },
    ],
    answer: "a",
    explanation: <>きれい adalah na-adjective. Sebelum kata benda bentuknya 「きれいなN」.</>,
  },
  {
    prompt: <>Apa arti papan 「定休日：水曜日」?</>,
    options: [
      { key: "a", label: "Buka setiap hari Rabu" },
      { key: "b", label: "Libur rutin setiap hari Rabu" },
      { key: "c", label: "Buka sampai Rabu" },
    ],
    answer: "b",
    explanation: <>「<ruby>定休日<rt>ていきゅうび</rt></ruby>」 adalah hari libur rutin suatu toko atau tempat.</>,
  },
];

const quizQuestions: Task[] = [
  {
    prompt: <>Apa fungsi partikel に dalam 「この近くに ATM がありますか？」?</>,
    options: [
      { key: "a", label: "Menandai tempat keberadaan sesuatu" },
      { key: "b", label: "Menandai objek yang dilihat" },
      { key: "c", label: "Menandai alat transportasi" },
    ],
    answer: "a",
    explanation: <>Pola 「tempat に benda が／は ありますか」 menanyakan keberadaan suatu benda atau fasilitas.</>,
  },
  {
    prompt: <>Manakah kalimat untuk bertanya langsung “Toilet ada di mana?”?</>,
    options: [
      { key: "a", label: <>トイレは、どこですか？</> },
      { key: "b", label: <>トイレにいますか？</> },
      { key: "c", label: <>トイレは、きれいですね。</> },
    ],
    answer: "a",
    explanation: <>「Nはどこですか？」 merupakan pertanyaan sederhana untuk menanyakan lokasi.</>,
  },
  {
    prompt: <>Apa arti 「横」 (よこ)?</>,
    options: [
      { key: "a", label: "Di atas" },
      { key: "b", label: "Di samping" },
      { key: "c", label: "Di bawah" },
    ],
    answer: "b",
    explanation: <>「<ruby>横<rt>よこ</rt></ruby>」 berarti di samping atau di sisi sesuatu.</>,
  },
  {
    prompt: <>Pilih kalimat yang berarti “Saya berada di dalam minimarket.”</>,
    options: [
      { key: "a", label: <>コンビニの<ruby>外<rt>そと</rt></ruby>にいます。</> },
      { key: "b", label: <>コンビニの<ruby>中<rt>なか</rt></ruby>にいます。</> },
      { key: "c", label: <>コンビニの<ruby>上<rt>うえ</rt></ruby>にいます。</> },
    ],
    answer: "b",
    explanation: <>「Nの<ruby>中<rt>なか</rt></ruby>にいます」 berarti berada di dalam N.</>,
  },
  {
    prompt: <>Bentuk na-adjective yang benar sebelum kata benda adalah …</>,
    options: [
      { key: "a", label: "にぎやかな通り" },
      { key: "b", label: "にぎやかい通り" },
      { key: "c", label: "にぎやか通り" },
    ],
    answer: "a",
    explanation: <>kata sifat -na memakai な sebelum kata benda: にぎやかな<ruby>通<rt>とお</rt></ruby>り.</>,
  },
  {
    prompt: <>Manakah pasangan bentuk yang benar untuk “bangunan besar”?</>,
    options: [
      { key: "a", label: "大きい建物 / 大きな建物" },
      { key: "b", label: "大きな建物 / 大きく建物" },
      { key: "c", label: "大きいな建物 / 大きくな建物" },
    ],
    answer: "a",
    explanation: <>大きい dan 小さい adalah i-adjective khusus yang dapat memakai bentuk 「～いN」 atau 「～なN」.</>,
  },
  {
    prompt: <>Apa arti papan 「準備中」?</>,
    options: [
      { key: "a", label: "Sedang buka" },
      { key: "b", label: "Sedang persiapan; belum melayani" },
      { key: "c", label: "Buka 24 jam" },
    ],
    answer: "b",
    explanation: <>「<ruby>準備中<rt>じゅんびちゅう</rt></ruby>」 berarti sedang bersiap atau belum mulai menerima pengunjung.</>,
  },
  {
    prompt: <>Apa arti 「年中無休」?</>,
    options: [
      { key: "a", label: "Libur setiap akhir pekan" },
      { key: "b", label: "Buka sepanjang tahun tanpa hari libur rutin" },
      { key: "c", label: "Buka hanya saat musim panas" },
    ],
    answer: "b",
    explanation: <>「<ruby>年中無休<rt>ねんじゅうむきゅう</rt></ruby>」 berarti buka sepanjang tahun tanpa hari libur rutin.</>,
  },
  {
    prompt: <>Jika sebuah toko buka pukul 9.00–18.00, apakah toko tersebut masih buka pada pukul 19.00?</>,
    options: [
      { key: "a", label: "Ya, masih buka" },
      { key: "b", label: "Tidak, sudah melewati jam tutup" },
      { key: "c", label: "Hanya jika hari Minggu" },
    ],
    answer: "b",
    explanation: <>Pukul 19.00 sudah melewati jam tutup pukul 18.00.</>,
  },
  {
    prompt: <>Kalimat 「きれいな建物ですね」 menunjukkan …</>,
    options: [
      { key: "a", label: "Menanyakan arah bangunan" },
      { key: "b", label: "Menyampaikan kesan bahwa bangunannya indah" },
      { key: "c", label: "Menanyakan jam buka bangunan" },
    ],
    answer: "b",
    explanation: <>「きれいな」 adalah na-adjective yang menerangkan 建物. 「ですね」 dipakai untuk menyampaikan kesan atau komentar.</>,
  },
];

const locationWords = [
  ["上", "うえ · ue", "Di atas"],
  ["下", "した · shita", "Di bawah"],
  ["前", "まえ · mae", "Di depan"],
  ["後ろ", "うしろ · ushiro", "Di belakang"],
  ["中", "なか · naka", "Di dalam"],
  ["横", "よこ · yoko", "Di samping"],
];

const facilityWords = [
  ["トイレ", "toire", "Toilet"],
  ["コインロッカー", "koin rokkaa", "Loker koin"],
  ["自動販売機", "じどうはんばいき · jidouhanbaiki", "Mesin penjual otomatis"],
  ["コンビニ", "konbini", "Minimarket"],
  ["ATM", "eetiiemu", "ATM"],
  ["インフォメーション", "infomeeshon", "Meja informasi"],
  ["エレベーター", "erebeetaa", "Lift"],
  ["改札", "かいさつ · kaisatsu", "Gerbang tiket"],
];

const adjectiveWords = [
  ["大きい", "おおきい · ookii", "Besar"],
  ["小さい", "ちいさい · chiisai", "Kecil"],
  ["高い", "たかい · takai", "Tinggi"],
  ["低い", "ひくい · hikui", "Rendah"],
  ["広い", "ひろい · hiroi", "Luas"],
  ["せまい", "semai", "Sempit"],
  ["古い", "ふるい · furui", "Lama / tua"],
  ["新しい", "あたらしい · atarashii", "Baru"],
  ["にぎやか", "nigiyaka", "Ramai"],
  ["静か", "しずか · shizuka", "Tenang"],
  ["きれい", "kirei", "Indah / bersih"],
  ["有名", "ゆうめい · yuumei", "Terkenal"],
];

const signWords = [
  ["営業時間", "えいぎょうじかん · eigyou jikan", "Jam operasional"],
  ["定休日", "ていきゅうび · teikyuu-bi", "Hari libur rutin"],
  ["営業中", "えいぎょうちゅう · eigyou-chuu", "Sedang buka"],
  ["準備中", "じゅんびちゅう · junbi-chuu", "Sedang persiapan"],
  ["休業", "きゅうぎょう · kyuugyou", "Tutup / tidak beroperasi"],
  ["年中無休", "ねんじゅうむきゅう · nenjuu mukyuu", "Buka sepanjang tahun"],
  ["午前", "ごぜん · gozen", "Sebelum pukul 12 siang"],
  ["午後", "ごご · gogo", "Setelah pukul 12 siang"],
];

const shopSigns = [
  {
    id: "aoba",
    name: "Pasar Aoba",
    hours: "毎日 9:00–21:00",
    reading: "Mainichi kuji kara nijuuichi-ji",
    meaning: "Setiap hari pukul 09.00–21.00",
    closed: "年中無休",
    closedRomaji: "Nenjuu mukyuu",
    closedMeaning: "Buka sepanjang tahun",
  },
  {
    id: "hana",
    name: "Kafe Hana",
    hours: "火〜日 10:00–18:00",
    reading: "Kayou kara nichiyou, juu-ji kara juuhachi-ji",
    meaning: "Selasa–Minggu pukul 10.00–18.00",
    closed: "月曜日 定休日",
    closedRomaji: "Getsuyoubi teikyuu-bi",
    closedMeaning: "Libur rutin hari Senin",
  },
  {
    id: "mori",
    name: "Pusat Informasi Mori",
    hours: "毎日 9:00–17:00",
    reading: "Mainichi ku-ji kara juu-shichi-ji",
    meaning: "Setiap hari pukul 09.00–17.00",
    closed: "年中無休",
    closedRomaji: "Nenjuu mukyuu",
    closedMeaning: "Buka setiap hari",
  },
];



export const lessonData = {
  speakers,
  facilityConversation,
  phoneConversation,
  positionConversation,
  townConversation,
  streetConversation,
  canDos,
  ratingOptions,
  practiceTasks,
  quizQuestions,
  locationWords,
  facilityWords,
  adjectiveWords,
  signWords,
  shopSigns,
};

export type IrodoriStarterLesson14Data = typeof lessonData;
