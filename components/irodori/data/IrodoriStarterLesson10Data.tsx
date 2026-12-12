import "server-only";
import type { ReactNode } from "react";
import type { IrodoriUtterance } from "@/components/IrodoriConversation";
import type { IrodoriRating } from "@/lib/irodori-progress";

type Task={prompt:ReactNode;options:{key:string;label:ReactNode}[];answer:string;explanation:ReactNode};

const dialogs: {title:string;desc:string;data:IrodoriUtterance[]}[] = [
{title:"01 · Meminta bantuan",desc:"Instruksi untuk meletakkan kotak dan menyusun kursi.",data:[
{speakerId:"akiko",japanese:<>ユイさん、ちょっと<ruby>手伝<rt>てつだ</rt></ruby>ってください。</>,romaji:"Yui-san, chotto tetsudatte kudasai.",translation:"Yui, tolong bantu sebentar.",audioFileName:"irodori-starter-10-a01-l01.mp3"},
{speakerId:"yui",japanese:<>はい。<ruby>何<rt>なに</rt></ruby>をしますか？</>,romaji:"Hai. Nani o shimasu ka?",translation:"Baik. Saya harus melakukan apa?",audioFileName:"irodori-starter-10-a01-l02.mp3"},
{speakerId:"akiko",japanese:<>この<ruby>箱<rt>はこ</rt></ruby>をあそこに<ruby>置<rt>お</rt></ruby>いてください。</>,romaji:"Kono hako o asoko ni oite kudasai.",translation:"Tolong letakkan kotak ini di sana.",audioFileName:"irodori-starter-10-a01-l03.mp3"},
{speakerId:"yui",japanese:<>わかりました。あとで、いすも<ruby>並<rt>なら</rt></ruby>べますか？</>,romaji:"Wakarimashita. Ato de, isu mo narabemasu ka?",translation:"Mengerti. Nanti kursinya juga saya susun?",audioFileName:"irodori-starter-10-a01-l04.mp3"},
{speakerId:"akiko",japanese:<>はい、お願いします。</>,romaji:"Hai, onegai shimasu.",translation:"Ya, tolong.",audioFileName:"irodori-starter-10-a01-l05.mp3"}]},
{title:"02 · Mengonfirmasi jumlah dan waktu",desc:"Mengulang jumlah salinan dan memastikan waktu kedatangan.",data:[
{speakerId:"kenji",japanese:<>コピーを30<ruby>枚<rt>まい</rt></ruby>、お願いします。</>,romaji:"Kopii o sanjuu-mai, onegai shimasu.",translation:"Tolong fotokopi 30 lembar.",audioFileName:"irodori-starter-10-a02-l01.mp3"},
{speakerId:"sota",japanese:<>はい、30<ruby>枚<rt>まい</rt></ruby>ですね。</>,romaji:"Hai, sanjuu-mai desu ne.",translation:"Baik, 30 lembar, ya.",audioFileName:"irodori-starter-10-a02-l02.mp3"},
{speakerId:"kenji",japanese:<>2<ruby>時<rt>じ</rt></ruby>までに<ruby>会議室<rt>かいぎしつ</rt></ruby>に<ruby>来<rt>き</rt></ruby>てください。</>,romaji:"Niji made ni kaigishitsu ni kite kudasai.",translation:"Tolong datang ke ruang rapat paling lambat pukul dua.",audioFileName:"irodori-starter-10-a02-l03.mp3"},
{speakerId:"sota",japanese:<>すみません。<ruby>何時<rt>なんじ</rt></ruby>ですか？</>,romaji:"Sumimasen. Nanji desu ka?",translation:"Maaf, pukul berapa?",audioFileName:"irodori-starter-10-a02-l04.mp3"},
{speakerId:"kenji",japanese:<>2<ruby>時<rt>じ</rt></ruby>です。</>,romaji:"Niji desu.",translation:"Pukul dua.",audioFileName:"irodori-starter-10-a02-l05.mp3"}]},
{title:"03 · Membaca memo kerja",desc:"Memahami pesan singkat tentang tindakan yang perlu dilakukan.",data:[
{speakerId:"yui",japanese:<>このメモは、だれからですか？</>,romaji:"Kono memo wa, dare kara desu ka?",translation:"Memo ini dari siapa?",audioFileName:"irodori-starter-10-a03-l01.mp3"},
{speakerId:"akiko",japanese:<>ミナさんからです。<ruby>今日<rt>きょう</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>ですよ。</>,romaji:"Mina-san kara desu. Kyou no shigoto desu yo.",translation:"Dari Mina. Ini tugas hari ini.",audioFileName:"irodori-starter-10-a03-l02.mp3"},
{speakerId:"yui",japanese:<>「すぐに<ruby>電話<rt>でんわ</rt></ruby>してください」と<ruby>書<rt>か</rt></ruby>いてあります。</>,romaji:"Sugu ni denwa shite kudasai to kaite arimasu.",translation:"Tertulis, “Tolong segera menelepon.”",audioFileName:"irodori-starter-10-a03-l03.mp3"}]},
{title:"04 · Meminjam perlengkapan",desc:"Meminta stapler dan mengembalikannya setelah digunakan.",data:[
{speakerId:"sota",japanese:<>すみません。ホチキス、<ruby>貸<rt>か</rt></ruby>してください。</>,romaji:"Sumimasen. Hochikisu, kashite kudasai.",translation:"Permisi. Tolong pinjamkan stapler.",audioFileName:"irodori-starter-10-a04-l01.mp3"},
{speakerId:"kenji",japanese:<>いいですよ。どうぞ。</>,romaji:"Ii desu yo. Douzo.",translation:"Boleh. Silakan.",audioFileName:"irodori-starter-10-a04-l02.mp3"},
{speakerId:"sota",japanese:<>ありがとうございます。あとで<ruby>返<rt>かえ</rt></ruby>します。</>,romaji:"Arigatou gozaimasu. Ato de kaeshimasu.",translation:"Terima kasih. Nanti saya kembalikan.",audioFileName:"irodori-starter-10-a04-l03.mp3"}]}
];
const canDos=[{id:"work-instructions",text:"Memahami instruksi singkat dan sederhana tentang tugas di tempat kerja."},{id:"confirm-details",text:"Mengonfirmasi jumlah atau waktu dan meminta pengulangan informasi penting."},{id:"read-work-memo",text:"Membaca memo sederhana dan memahami tindakan yang perlu dilakukan."},{id:"borrow-items",text:"Meminta izin atau meminjam perlengkapan yang dibutuhkan."},{id:"equipment-check",text:"Memeriksa daftar perlengkapan dan memastikan jumlah barang sudah sesuai."}];
const ratingOptions:{value:IrodoriRating;label:string}[]=[{value:1,label:"★☆☆ Masih perlu latihan"},{value:2,label:"★★☆ Sudah bisa"},{value:3,label:"★★★ Bisa dengan baik"}];
const vocab=[["手伝う","てつだう","Membantu"],["置く","おく","Meletakkan"],["取る","とる","Mengambil"],["並べる","ならべる","Menyusun"],["片付ける","かたづける","Merapikan"],["捨てる","すてる","Membuang"],["閉める","しめる","Menutup"],["貸す","かす","Meminjamkan"],["借りる","かりる","Meminjam"],["返す","かえす","Mengembalikan"],["ホチキス","ほちきす","Stapler"],["はさみ","はさみ","Gunting"],["クリップ","くりっぷ","Klip kertas"],["のり","のり","Lem"],["ペン","ぺん","Pena"],["充電器","じゅうでんき","Pengisi daya"]];
type Task={prompt:ReactNode;options:{key:string;label:ReactNode}[];answer:string;explanation:ReactNode};
const practice:Task[]=[
{prompt:"Akiko meminta Yui melakukan apa?",options:[{key:"a",label:"Merapikan meja"},{key:"b",label:"Meletakkan kotak"},{key:"c",label:"Membuang sampah"}],answer:"b",explanation:<>Instruksinya 「この<ruby>箱<rt>はこ</rt></ruby>をあそこに<ruby>置<rt>お</rt></ruby>いてください」.</>},
{prompt:"Berapa lembar dokumen yang harus difotokopi?",options:[{key:"a",label:"13 lembar"},{key:"b",label:"20 lembar"},{key:"c",label:"30 lembar"}],answer:"c",explanation:<>Sota mengulang 「30<ruby>枚<rt>まい</rt></ruby>ですね」 untuk memastikan jumlahnya.</>},
{prompt:"Apa arti 「すみません。<ruby>何時<rt>なんじ</rt></ruby>ですか？」?",options:[{key:"a",label:"Maaf, pukul berapa?"},{key:"b",label:"Maaf, berapa orang?"},{key:"c",label:"Maaf, di mana?"}],answer:"a",explanation:<>何時 berarti pukul berapa.</>},
{prompt:"Apa arti 「すぐに」?",options:[{key:"a",label:"Nanti"},{key:"b",label:"Segera"},{key:"c",label:"Besok"}],answer:"b",explanation:<>すぐに berarti segera atau langsung.</>},
{prompt:"Apa arti 「ホチキス、<ruby>貸<rt>か</rt></ruby>してください」?",options:[{key:"a",label:"Tolong pinjamkan stapler"},{key:"b",label:"Tolong beli stapler"},{key:"c",label:"Tolong perbaiki stapler"}],answer:"a",explanation:<>貸してください meminta orang lain meminjamkan barang.</>}
];
const quiz:Task[]=[
{prompt:"Apa arti 「<ruby>手伝<rt>てつだ</rt></ruby>ってください」?",options:[{key:"a",label:"Tolong bantu."},{key:"b",label:"Tolong pulang."},{key:"c",label:"Tolong tunggu."}],answer:"a",explanation:<>～てください meminta seseorang melakukan sesuatu dengan sopan.</>},
{prompt:"Bentuk て dari 「<ruby>置<rt>お</rt></ruby>く」 adalah…",options:[{key:"a",label:"おきて"},{key:"b",label:"おいて"},{key:"c",label:"おって"}],answer:"b",explanation:<>置く berubah menjadi 置いて (おいて).</>},
{prompt:"Apa arti 「<ruby>並<rt>なら</rt></ruby>べて」?",options:[{key:"a",label:"Menyusun"},{key:"b",label:"Menutup"},{key:"c",label:"Membuang"}],answer:"a",explanation:<>並べて adalah bentuk て dari 並べる.</>},
{prompt:"Ungkapan untuk memastikan jumlah delapan adalah…",options:[{key:"a",label:"8ですね。"},{key:"b",label:"8ですか、どこ？"},{key:"c",label:"8からです。"}],answer:"a",explanation:<>Nですね mengulang informasi untuk memastikan pemahaman.</>},
{prompt:"Bagaimana meminta pengulangan waktu?",options:[{key:"a",label:"何時ですか？"},{key:"b",label:"何がありますか？"},{key:"c",label:"だれですか？"}],answer:"a",explanation:<>何時ですか berarti “Pukul berapa?”.</>},
{prompt:"Apa arti 「すぐに」?",options:[{key:"a",label:"Nanti"},{key:"b",label:"Segera"},{key:"c",label:"Besok"}],answer:"b",explanation:<>すぐに berarti segera.</>},
{prompt:"Apa arti 「<ruby>貸<rt>か</rt></ruby>してください」?",options:[{key:"a",label:"Tolong pinjamkan"},{key:"b",label:"Tolong kembalikan"},{key:"c",label:"Tolong beli"}],answer:"a",explanation:<>貸す berarti meminjamkan kepada orang lain.</>},
{prompt:"Apa arti 「<ruby>借<rt>か</rt></ruby>りてもいいですか？」?",options:[{key:"a",label:"Boleh saya pinjam?"},{key:"b",label:"Boleh saya pulang?"},{key:"c",label:"Boleh saya meletakkannya?"}],answer:"a",explanation:<>借りてもいいですか meminta izin untuk meminjam.</>},
{prompt:"Penghitung lembar kertas adalah…",options:[{key:"a",label:"人（にん）"},{key:"b",label:"枚（まい）"},{key:"c",label:"本（ほん）"}],answer:"b",explanation:<>枚 dipakai untuk benda tipis dan pipih seperti kertas.</>},
{prompt:"Apa arti 「どうぞ」 ketika memberikan barang?",options:[{key:"a",label:"Silakan"},{key:"b",label:"Tidak ada"},{key:"c",label:"Sampai jumpa"}],answer:"a",explanation:<>どうぞ digunakan saat mempersilakan orang menerima sesuatu.</>}
];


export const lessonData = {
  dialogs,
  canDos,
  ratingOptions,
  vocab,
  practice,
  quiz,
};

export type IrodoriStarterLesson10Data = typeof lessonData;
