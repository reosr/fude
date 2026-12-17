import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import type { IrodoriRating } from "@/lib/irodori-progress";
import IrodoriPreIntermediateLessonOneClient from "@/components/irodori/IrodoriPreIntermediateLessonOneClient";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
const speakers = IRODORI_SPEAKERS;
const friendYui = { ...speakers.yui, name: "Yui", role: "Teman" };
const friendSota = { ...speakers.sota, name: "Sota", role: "Teman" };
const friendAkiko = { ...speakers.akiko, name: "Akiko", role: "Teman" };
const friendKenji = { ...speakers.kenji, name: "Kenji", role: "Teman" };
const lessonId = "preintermediate-01";

const favoriteSportsConversation: IrodoriUtterance[] = [
  { speakerId: "yui", japanese: <>休みの日は、何をして過ごしていますか。</>, romaji: "Yasumi no hi wa, nani o shite sugoshite imasu ka?", translation: "Apa yang biasanya kamu lakukan saat hari libur?", audioFileName: "irodori-preintermediate-01-a01-l01.mp3" },
  { speakerId: "sota", japanese: <>最近は、友達とバドミントンの試合を見るのが好きです。</>, romaji: "Saikin wa, tomodachi to badominton no shiai o miru no ga suki desu.", translation: "Akhir-akhir ini saya suka menonton pertandingan bulu tangkis bersama teman.", audioFileName: "irodori-preintermediate-01-a01-l02.mp3" },
  { speakerId: "yui", japanese: <>自分でスポーツをするのも好きですか。</>, romaji: "Jibun de supootsu o suru no mo suki desu ka?", translation: "Apakah kamu juga suka berolahraga sendiri?", audioFileName: "irodori-preintermediate-01-a01-l03.mp3" },
  { speakerId: "sota", japanese: <>運動はあまり得意じゃないんですが、試合を見るとわくわくします。</>, romaji: "Undou wa amari tokui janai n desu ga, shiai o miru to wakuwaku shimasu.", translation: "Saya tidak terlalu jago olahraga, tetapi kalau menonton pertandingan, saya jadi ikut bersemangat.", audioFileName: "irodori-preintermediate-01-a01-l04.mp3" },
];
const explainFavoriteConversation: IrodoriUtterance[] = [
  { speakerId: "akiko", japanese: <>ソウタさんは、どんなところが好きなんですか。</>, romaji: "Souta-san wa, donna tokoro ga suki na n desu ka?", translation: "Apa yang paling kamu sukai dari olahraga itu?", audioFileName: "irodori-preintermediate-01-a02-l01.mp3" },
  { speakerId: "sota", japanese: <>最後まで結果がわからないところです。どちらのチームもよく頑張るので。</>, romaji: "Saigo made kekka ga wakaranai tokoro desu. Dochira no chiimu mo yoku ganbaru node.", translation: "Saya suka karena kita tidak tahu siapa yang akan menang sampai pertandingan berakhir. Kedua tim sama-sama berjuang keras.", audioFileName: "irodori-preintermediate-01-a02-l02.mp3" },
  { speakerId: "akiko", japanese: <>なるほど。私は、みんなで応援する雰囲気が好きです。</>, romaji: "Naruhodo. Watashi wa, minna de ouen suru fun'iki ga suki desu.", translation: "Oh, begitu. Saya suka suasana saat semua orang saling memberi semangat.", audioFileName: "irodori-preintermediate-01-a02-l03.mp3" },
  { speakerId: "sota", japanese: <>一緒に見ると、もっと楽しいですよね。</>, romaji: "Issho ni miru to, motto tanoshii desu yo ne.", translation: "Kalau menonton bersama, rasanya lebih menyenangkan, ya.", audioFileName: "irodori-preintermediate-01-a02-l04.mp3" },
];
const inviteToEventConversation: IrodoriUtterance[] = [
  { speakerId: "kenji", japanese: <>来週の日曜日、町のスポーツイベントに行くことになったんです。</>, romaji: "Raishuu no nichiyoubi, machi no supootsu ibento ni iku koto ni natta n desu.", translation: "Minggu depan, saya jadi ikut acara olahraga di kota.", audioFileName: "irodori-preintermediate-01-a03-l01.mp3" },
  { speakerId: "yui", japanese: <>どこでありますか。</>, romaji: "Doko de arimasu ka?", translation: "Acaranya diadakan di mana?", audioFileName: "irodori-preintermediate-01-a03-l02.mp3" },
  { speakerId: "kenji", japanese: <>中央公園です。いろいろなスポーツを見られるそうですよ。</>, romaji: "Chuuou kouen desu. Iroiro na supootsu o mirareru sou desu yo.", translation: "Di Taman Chuo. Katanya ada berbagai cabang olahraga yang bisa ditonton.", audioFileName: "irodori-preintermediate-01-a03-l03.mp3" },
  { speakerId: "yui", japanese: <>おもしろそうですね。よかったら、いっしょに行ってくれませんか。</>, romaji: "Omoshirosou desu ne. Yokattara, issho ni itte kuremasen ka?", translation: "Kedengarannya menarik. Kalau kamu tidak keberatan, mau pergi bersama saya?", audioFileName: "irodori-preintermediate-01-a03-l04.mp3" },
];
const respondToInvitationConversation: IrodoriUtterance[] = [
  { speakerId: "sota", japanese: <>イベントは何時からでしたっけ。</>, romaji: "Ibento wa nanji kara deshita kke?", translation: "Acaranya mulai pukul berapa, ya?", audioFileName: "irodori-preintermediate-01-a04-l01.mp3" },
  { speakerId: "kenji", japanese: <>午後二時からですよ。入口の前で待ち合わせましょう。</>, romaji: "Gogo niji kara desu yo. Iriguchi no mae de machiawasemashou.", translation: "Mulai pukul dua siang. Kita bertemu di depan pintu masuk, ya.", audioFileName: "irodori-preintermediate-01-a04-l02.mp3" },
  { speakerId: "sota", japanese: <>わかりました。日曜日は、家族と出かけないことになりました。</>, romaji: "Wakarimashita. Nichiyoubi wa, kazoku to dekakenai koto ni narimashita.", translation: "Oke. Berarti hari Minggu saya tidak jadi pergi bersama keluarga.", audioFileName: "irodori-preintermediate-01-a04-l03.mp3" },
  { speakerId: "kenji", japanese: <>それなら、いっしょに行けますね。</>, romaji: "Sore nara, issho ni ikemasu ne.", translation: "Kalau begitu, kita bisa pergi bersama, ya.", audioFileName: "irodori-preintermediate-01-a04-l04.mp3" },
];
const cancelPlansConversation: IrodoriUtterance[] = [
  { speakerId: "akiko", japanese: <>土曜日のイベントですが、行けなくなってしまいました。</>, romaji: "Doyoubi no ibento desu ga, ikenaku natte shimaimashita.", translation: "Soal acara hari Sabtu, ternyata saya tidak bisa datang.", audioFileName: "irodori-preintermediate-01-a05-l01.mp3" },
  { speakerId: "yui", japanese: <>そうなんですか。何か予定ができたんですか。</>, romaji: "Sou nan desu ka. Nanika yotei ga dekita n desu ka?", translation: "Oh, begitu. Ada rencana lain, ya?", audioFileName: "irodori-preintermediate-01-a05-l02.mp3" },
  { speakerId: "akiko", japanese: <>家族と出かけることになったんです。直前に連絡して、ごめんなさい。</>, romaji: "Kazoku to dekakeru koto ni natta n desu. Chokuzen ni renraku shite, gomen nasai.", translation: "Saya jadi harus pergi bersama keluarga. Maaf baru memberi kabar mendadak seperti ini.", audioFileName: "irodori-preintermediate-01-a05-l03.mp3" },
  { speakerId: "yui", japanese: <>わかりました。また都合がいいときに行きましょう。</>, romaji: "Wakarimashita. Mata tsugou ga ii toki ni ikimashou.", translation: "Tidak apa-apa. Kita pergi lain kali saja, saat sama-sama ada waktu.", audioFileName: "irodori-preintermediate-01-a05-l04.mp3" },
];

const canDos = [
  { id: "listen-favorite-sports", source: "TARGET KOMUNIKASI 01 · A2", text: "Mendengarkan teman bercerita tentang olahraga yang disukainya, lalu memahami alasan dan hal yang membuat olahraga itu menarik." },
  { id: "invite-or-respond-to-event", source: "TARGET KOMUNIKASI 02 · A2", text: "Membahas detail acara saat mengundang teman atau menanggapi undangan." },
  { id: "write-cancellation-message", source: "TARGET KOMUNIKASI 03 · A2", text: "Menulis pesan singkat kepada teman atau rekan untuk membatalkan janji dan menjelaskan alasannya." },
];

const vocabRows: [string, string, string][] = [
  ["フットサル", "フットサル · futtosaru", "Futsal"],
  ["スポーツ", "スポーツ · supootsu", "Olahraga"],
  ["野球", "やきゅう · yakyuu", "Bisbol"],
  ["相撲", "すもう · sumou", "Sumo"],
  ["登山", "とざん · tozan", "Mendaki gunung"],
  ["サッカー", "サッカー · sakkaa", "Sepak bola"],
  ["運動", "うんどう · undou", "Olahraga atau aktivitas fisik"],
  ["試合", "しあい · shiai", "Pertandingan"],
  ["チーム", "チーム · chiimu", "Tim"],
  ["選手", "せんしゅ · senshu", "Atlet atau pemain"],
  ["応援", "おうえん · ouen", "Dukungan; sorakan untuk memberi semangat."],
  ["観客", "かんきゃく · kankyaku", "Penonton"],
  ["得意（な）", "とくい（な） · tokui (na)", "Mahir; pandai dalam hal tertentu."],
  ["苦手（な）", "にがて（な） · nigate (na)", "Kurang mahir; tidak begitu suka."],
  ["伝統的（な）", "でんとうてき（な） · dentouteki (na)", "Tradisional"],
  ["強い", "つよい · tsuyoi", "Kuat"],
  ["弱い", "よわい · yowai", "Lemah"],
  ["勝つ", "かつ · katsu", "Menang"],
  ["負ける", "まける · makeru", "Kalah"],
  ["競争", "きょうそう · kyousou", "Persaingan"],
  ["ルール", "ルール · ruuru", "Aturan"],
  ["コート", "コート · kooto", "Lapangan"],
  ["人数", "にんずう · ninzuu", "Jumlah orang"],
  ["ペース", "ペース · peesu", "Kecepatan; tempo."],
  ["気軽（な）", "きがる（な） · kigaru (na)", "Santai; tidak perlu sungkan."],
  ["健康", "けんこう · kenkou", "Kesehatan"],
  ["景色", "けしき · keshiki", "Pemandangan"],
  ["山頂", "さんちょう · sanchou", "Puncak gunung"],
  ["興奮する", "こうふんする · koufun suru", "Merasa sangat bersemangat."],
  ["約束", "やくそく · yakusoku", "Janji"],
  ["誘う", "さそう · sasou", "Mengajak"],
  ["誘われる", "さそわれる · sasowareru", "Diajak"],
  ["イベント", "イベント · ibento", "Acara"],
  ["お祭り", "おまつり · omatsuri", "Festival"],
  ["公園", "こうえん · kouen", "Taman"],
  ["開催する", "かいさいする · kaisai suru", "Menyelenggarakan"],
  ["参加する", "さんかする · sanka suru", "Berpartisipasi"],
  ["見に行く", "みにいく · mi ni iku", "Pergi menonton."],
  ["予定", "よてい · yotei", "Rencana atau jadwal"],
  ["決まる", "きまる · kimaru", "Ditetapkan; diputuskan."],
  ["ことになる", "ことになる · koto ni naru", "Diputuskan bahwa ..."],
  ["座る", "すわる · suwaru", "Duduk"],
  ["落語", "らくご · rakugo", "Rakugo (seni bercerita tradisional)"],
  ["演劇", "えんげき · engeki", "Drama; pertunjukan teater."],
  ["舞踊", "ぶよう · buyou", "Tarian; seni tari."],
  ["連絡する", "れんらくする · renraku suru", "Menghubungi; memberi kabar."],
  ["都合", "つごう · tsugou", "Waktu yang cocok; keadaan yang memungkinkan."],
  ["残念（な）", "ざんねん（な） · zannen (na)", "Sayang sekali; mengecewakan."],
  ["キャンセルする", "キャンセルする · kyanseru suru", "Membatalkan"],
  ["理由", "りゆう · riyuu", "Alasan"],
];

const kanjiWords = [
  ["野球", "やきゅう · yakyuu", "Bisbol"],
  ["応援", "おうえん · ouen", "Dukungan; sorakan untuk memberi semangat."],
  ["約束", "やくそく · yakusoku", "Janji"],
  ["得意（な）", "とくい（な） · tokui (na)", "Mahir; pandai dalam hal tertentu."],
  ["伝統的（な）", "でんとうてき（な） · dentouteki (na)", "Tradisional"],
  ["弱い", "よわい · yowai", "Lemah"],
  ["勝つ", "かつ · katsu", "Menang"],
  ["負ける", "まける · makeru", "Kalah"],
  ["誘う", "さそう · sasou", "Mengajak"],
  ["座る", "すわる · suwaru", "Duduk"],
];

const grammarNotes = [
  { title: "01 · Memastikan kembali informasi yang mulai terlupa", pattern: "N でしたっけ？／S（普通形）んでしたっけ？", example: <>フットサルって、何でしたっけ？<br />イベントは、日曜日でしたっけ？</>, translation: <>Futsal itu apa, ya?<br />Acaranya hari Minggu, ya?</>, romaji: "Futtosaru tte, nan deshita kke? / Ibento wa, nichiyoubi deshita kke?", note: "Pola ini dipakai saat kamu pernah mendengar atau mengetahui sesuatu, tetapi ingin memastikannya lagi karena sudah agak lupa atau belum yakin. 何ですか digunakan untuk menanyakan sesuatu yang belum diketahui. Sementara itu, 何でしたっけ？ digunakan saat kamu mencoba mengingat sesuatu yang pernah kamu dengar atau ketahui. Kata って bisa dipakai untuk menyebut topik yang ingin ditanyakan, dengan kesan santai." },
  { title: "02 · Menyampaikan rencana yang sudah diputuskan", pattern: "V-ることになりました／V-ないことになりました", example: <>来月、学校のイベントに参加することになりました。<br />雨のため、試合は行わないことになりました。</>, translation: <>Bulan depan saya jadi ikut acara sekolah.<br />Karena hujan, pertandingan diputuskan tidak diadakan.</>, romaji: "Raigetsu, gakkou no ibento ni sanka suru koto ni narimashita. / Ame no tame, shiai wa okonawanai koto ni narimashita.", note: "Pola ini digunakan untuk menyampaikan rencana atau keputusan yang sudah ditetapkan, misalnya karena keadaan atau kesepakatan bersama. Jadi, belum tentu pembicara sendiri yang mengambil keputusan. Bentuk negatif V-ないことになりました menyatakan bahwa sesuatu diputuskan untuk tidak dilakukan." },
  { title: "03 · Meminta seseorang melakukan sesuatu dengan sopan", pattern: "V-てくれませんか？", example: <>よかったら、いっしょに見に来てくれませんか？<br />イベントの時間を教えてくれませんか？</>, translation: <>Kalau berkenan, maukah kamu datang menonton bersama saya?<br />Bisakah kamu memberi tahu saya waktu acaranya?</>, romaji: "Yokattara, issho ni mi ni kite kuremasen ka? / Ibento no jikan o oshiete kuremasen ka?", note: "Pola ini digunakan untuk meminta bantuan atau mengajak seseorang melakukan sesuatu. Dalam pelajaran ini, pola ini digunakan untuk mengundang teman ke acara. Saat berbicara santai dengan teman, kamu juga bisa menggunakan bentuk V-てくれない？." },
];

type Task = { prompt: ReactNode; options: { key: string; label: ReactNode }[]; answer: string; explanation: ReactNode; };
type Simulation = { title: string; heading: string; prompt: string; japanese: ReactNode; translation: string; options: { key: string; label: string; meaning: string }[]; answer: string; explanation: string; };

const simulations: Simulation[] = [
  { title: "01 · Memahami alasan menyukai olahraga", heading: "Memahami alasan teman menyukai olahraga", prompt: "Temanmu berkata bahwa ia suka mendaki gunung karena bisa menikmati pemandangan indah dari atas. Apa alasan ia menyukai kegiatan itu?", japanese: <>山に登ると、きれいな景色が見られるので、登山が好きです。</>, translation: "Saya suka mendaki karena bisa melihat pemandangan yang indah.", options: [
    { key: "a", label: "Ia menyukai pemandangan yang dapat dilihat saat mendaki.", meaning: "景色が見られるので menyatakan alasan menyukai kegiatan tersebut." },
    { key: "b", label: "Ia ingin mengikuti pertandingan sepak bola.", meaning: "Tidak ada informasi tentang sepak bola atau pertandingan." },
    { key: "c", label: "Ia tidak suka pergi ke luar rumah.", meaning: "Kalimat justru menjelaskan alasan ia menyukai mendaki." },
  ], answer: "a", explanation: "Perhatikan bagian yang diikuti ので karena bagian itu menjelaskan alasannya: ia bisa menikmati pemandangan." },
  { title: "02 · Memastikan kembali detail acara", heading: "Menggunakan でしたっけ？", prompt: "Kamu pernah mendengar jadwal acara, tetapi lupa hari pelaksanaannya. Ungkapan mana yang tepat?", japanese: <>イベントは、土曜日でしたっけ？</>, translation: "Acaranya hari Sabtu, ya?", options: [
    { key: "a", label: "イベントは、土曜日ですか？", meaning: "Ini pertanyaan biasa dan tidak secara khusus menunjukkan bahwa kamu sedang berusaha mengingat sesuatu." },
    { key: "b", label: "イベントは、土曜日でしたっけ？", meaning: "でしたっけ？ dipakai untuk memastikan kembali hal yang pernah didengar atau diketahui." },
    { key: "c", label: "イベントは、土曜日になりました。", meaning: "Kalimat ini menyatakan bahwa acara sudah diputuskan akan berlangsung pada hari Sabtu." },
  ], answer: "b", explanation: "でしたっけ？ cocok untuk mengonfirmasi kembali informasi yang samar diingat." },
  { title: "03 · Mengundang teman ke acara", heading: "Meminta seseorang datang bersama", prompt: "Kamu ingin mengundang teman datang menonton acara. Pilih ungkapan yang sopan dan sesuai.", japanese: <>よかったら、いっしょに見に来てくれませんか？</>, translation: "Kalau tidak keberatan, mau datang menonton bersama saya?", options: [
    { key: "a", label: "いっしょに見に来てくれませんか？", meaning: "V-てくれませんか？ digunakan untuk meminta seseorang melakukan sesuatu atau mengundangnya." },
    { key: "b", label: "いっしょに見に来ることになりました。", meaning: "Ini menyampaikan keputusan, bukan mengundang atau meminta." },
    { key: "c", label: "いっしょに見に来ましたっけ？", meaning: "Bentuk ini tidak digunakan untuk mengundang seseorang." },
  ], answer: "a", explanation: "V-てくれませんか？ adalah ungkapan permintaan yang dapat digunakan untuk mengundang." },
  { title: "04 · Menjelaskan keputusan yang sudah ditetapkan", heading: "Membedakan keputusan dan niat pribadi", prompt: "Sekolah sudah menetapkan bahwa klub akan tampil pada festival. Kalimat mana yang sesuai?", japanese: <>クラブは、フェスティバルで発表することになりました。</>, translation: "Sudah diputuskan bahwa klub akan tampil di festival.", options: [
    { key: "a", label: "クラブは、フェスティバルで発表したいです。", meaning: "たいです menyatakan keinginan pribadi, bukan keputusan yang telah ditetapkan." },
    { key: "b", label: "クラブは、フェスティバルで発表することになりました。", meaning: "V-ることになりました menyatakan keputusan atau rencana yang sudah ditetapkan." },
    { key: "c", label: "クラブは、フェスティバルで発表してください。", meaning: "ください adalah permintaan atau instruksi, bukan laporan keputusan." },
  ], answer: "b", explanation: "Pola ことになりました cocok untuk keputusan yang muncul dari penetapan atau pembicaraan." },
  { title: "05 · Membatalkan janji dengan sopan", heading: "Menulis pesan pembatalan", prompt: "Kamu tidak bisa datang karena ada urusan keluarga. Pesan mana yang paling sesuai untuk dikirim kepada teman?", japanese: <>ごめんなさい。家族の予定ができて、明日のイベントに行けなくなりました。また今度誘ってください。</>, translation: "Maaf. Ada rencana keluarga, jadi saya tidak bisa datang ke acara besok. Ajak saya lagi lain kali, ya.", options: [
    { key: "a", label: "Pesan yang hanya meminta teman menunggu tanpa memberi penjelasan.", meaning: "Pesan pembatalan sebaiknya menyebutkan bahwa kamu tidak bisa datang dan memberi alasan sederhana." },
    { key: "b", label: "Pesan yang menjelaskan bahwa ia tidak bisa datang, menyebutkan alasannya, meminta maaf, dan mengajak bertemu lain kali.", meaning: "Struktur ini jelas, sopan, dan sesuai dengan tujuan membatalkan janji." },
    { key: "c", label: "Pesan yang hanya membahas acara lain.", meaning: "Isi tersebut tidak menyampaikan pembatalan janji yang sedang dibicarakan." },
  ], answer: "b", explanation: "Pesan pembatalan yang baik menjelaskan bahwa kita tidak bisa datang, menyebutkan alasannya, dan meminta maaf. Kita juga bisa mengajak bertemu lain kali." },
];

const practiceTasks: Task[] = [
  { prompt: <>Pola 「Nでしたっけ？」 paling tepat digunakan ketika ...</>, options: [{ key: "a", label: "Memastikan kembali sesuatu yang pernah diketahui." }, { key: "b", label: "Memperkenalkan sesuatu yang sama sekali baru." }, { key: "c", label: "Memberi perintah." }], answer: "a", explanation: <>でしたっけ？ digunakan ketika ingin mengonfirmasi kembali informasi yang samar diingat.</> },
  { prompt: <>Lengkapi: 「来週、発表する＿＿＿＿なりました。」</>, options: [{ key: "a", label: "ことに" }, { key: "b", label: "ために" }, { key: "c", label: "ように" }], answer: "a", explanation: <>Bentuk yang tepat adalah V-ることになりました.</> },
  { prompt: <>Manakah bentuk yang benar untuk meminta teman datang menonton?</>, options: [{ key: "a", label: "見に来てくれませんか？" }, { key: "b", label: "見に来るでしたっけ？" }, { key: "c", label: "見に来ることなりました？" }], answer: "a", explanation: <>V-てくれませんか？ digunakan untuk membuat permintaan atau undangan.</> },
  { prompt: <>Apa arti 「得意（な）」?</>, options: [{ key: "a", label: "Mahir; pandai dalam hal tertentu.." }, { key: "b", label: "Lemah." }, { key: "c", label: "Membatalkan." }], answer: "a", explanation: <>得意（な） berarti mahir atau memiliki kelebihan dalam sesuatu.</> },
  { prompt: <>Apa arti 「誘う」?</>, options: [{ key: "a", label: "Mengajak." }, { key: "b", label: "Duduk." }, { key: "c", label: "Kalah." }], answer: "a", explanation: <>誘う berarti mengajak seseorang untuk melakukan sesuatu atau menghadiri acara.</> },
  { prompt: <>Kalimat 「雨のため、イベントを行わないことになりました」 berarti ...</>, options: [{ key: "a", label: "Diputuskan bahwa acara tidak akan diadakan karena hujan." }, { key: "b", label: "Pembicara ingin mengadakan acara saat hujan." }, { key: "c", label: "Acara sudah selesai dan berjalan lancar." }], answer: "a", explanation: <>V-ないことになりました menyatakan keputusan untuk tidak melakukan sesuatu.</> },
];

const quizQuestions: Task[] = [
  { prompt: <>Apa arti 「野球」?</>, options: [{ key: "a", label: "Bisbol." }, { key: "b", label: "Sumo." }, { key: "c", label: "Mendaki gunung." }], answer: "a", explanation: <>野球（やきゅう） berarti bisbol.</> },
  { prompt: <>Apa arti 「応援」?</>, options: [{ key: "a", label: "Dukungan; sorakan untuk memberi semangat.." }, { key: "b", label: "Pemandangan." }, { key: "c", label: "Peraturan." }], answer: "a", explanation: <>応援（おうえん） berarti mendukung atau memberi semangat.</> },
  { prompt: <>Apa makna 「伝統的（な）」?</>, options: [{ key: "a", label: "Tradisional." }, { key: "b", label: "Modern." }, { key: "c", label: "Pribadi." }], answer: "a", explanation: <>伝統的（な） berarti bersifat tradisional.</> },
  { prompt: <>Apa arti 「負ける」?</>, options: [{ key: "a", label: "Kalah." }, { key: "b", label: "Menang." }, { key: "c", label: "Mengajak." }], answer: "a", explanation: <>負ける berarti kalah.</> },
  { prompt: <>Apa fungsi 「Nでしたっけ？」?</>, options: [{ key: "a", label: "Memastikan kembali informasi." }, { key: "b", label: "Menyatakan kemampuan." }, { key: "c", label: "Mengungkapkan larangan." }], answer: "a", explanation: <>Ungkapan ini membantu memastikan kembali hal yang pernah diketahui.</> },
  { prompt: <>Pola 「V-ることになりました」 menyampaikan ...</>, options: [{ key: "a", label: "Rencana atau keputusan yang sudah ditetapkan." }, { key: "b", label: "Perintah kepada orang lain." }, { key: "c", label: "Keinginan yang belum diputuskan." }], answer: "a", explanation: <>Pola ini melaporkan keputusan atau rencana yang ditetapkan melalui keadaan atau pembicaraan.</> },
  { prompt: <>Apa fungsi 「V-てくれませんか？」?</>, options: [{ key: "a", label: "Meminta seseorang melakukan sesuatu atau mengundangnya." }, { key: "b", label: "Melaporkan sesuatu yang sudah terjadi." }, { key: "c", label: "Menyatakan sesuatu yang dilarang." }], answer: "a", explanation: <>Pola ini merupakan ungkapan permintaan yang sopan.</> },
  { prompt: <>Apa arti 「約束」?</>, options: [{ key: "a", label: "Janji." }, { key: "b", label: "Pertandingan." }, { key: "c", label: "Taman." }], answer: "a", explanation: <>約束（やくそく） berarti janji atau kesepakatan.</> },
  { prompt: <>Apa arti 「座る」?</>, options: [{ key: "a", label: "Duduk." }, { key: "b", label: "Berlari." }, { key: "c", label: "Membatalkan." }], answer: "a", explanation: <>座る（すわる） berarti duduk.</> },
  { prompt: <>Informasi apa yang baik dicantumkan dalam pesan pembatalan?</>, options: [{ key: "a", label: "Tidak bisa hadir, alasan singkat, dan permintaan maaf." }, { key: "b", label: "Hanya mengirim tanda baca." }, { key: "c", label: "Membagikan informasi pribadi orang lain." }], answer: "a", explanation: <>Pesan yang jelas membantu penerima memahami bahwa rencana berubah dan alasannya.</> },
];

const ratingOptions: { value: IrodoriRating; label: string }[] = [
  { value: 1, label: "★☆☆ Masih perlu latihan" },
  { value: 2, label: "★★☆ Sudah bisa" },
  { value: 3, label: "★★★ Bisa dengan baik" },
];


const lessonData = {
  speakers,
  friendYui,
  friendSota,
  friendAkiko,
  friendKenji,
  lessonId,
  favoriteSportsConversation,
  explainFavoriteConversation,
  inviteToEventConversation,
  respondToInvitationConversation,
  cancelPlansConversation,
  canDos,
  vocabRows,
  kanjiWords,
  grammarNotes,
  simulations,
  practiceTasks,
  quizQuestions,
  ratingOptions,
};

async function IrodoriPreIntermediateLessonOneContent() {
  await connection();

  return <IrodoriPreIntermediateLessonOneClient data={lessonData} />;
}

export default function IrodoriPreIntermediateLessonOnePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonOneContent />
    </Suspense>
  );
}
