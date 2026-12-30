"use client";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, FileText, RefreshCw, Users } from "lucide-react";
import IrodoriConversation, { type IrodoriUtterance } from "@/components/IrodoriConversation";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";

import { completeIrodoriLesson, saveIrodoriSelfEvaluation, useIrodoriProgress } from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import "../../../profil/fude-profile-themes.css";
import InFeedAd from "@/components/InFeedAd";

function getManualRomaji(reading: string): string | undefined {
  const parts = reading.split(/\s*[·•]\s*/u);
  if (parts.length > 1) {
    return parts.slice(1).join(" · ").trim() || undefined;
  }

  const value = (parts[0] ?? "").trim();
  return /^[A-Za-z][A-Za-z\s'-]*$/u.test(value) ? value : undefined;
}

const speakers = IRODORI_SPEAKERS;
const lessonId = "elementary1-14";

const phoneCallConversation: IrodoriUtterance[] = [
{speakerId:"yui",japanese:<>おはようございます。ユイです。電車が遅れていて、15分ぐらい遅れます。</>,romaji:"Ohayou gozaimasu. Yui desu. Densha ga okurete ite, juugo-fun gurai okuremasu.",translation:"Selamat pagi. Saya Yui. Kereta terlambat, jadi saya akan terlambat sekitar 15 menit.",audioFileName:"irodori-elementary1-14-a01-l01.mp3"},
{speakerId:"kenji",japanese:<>わかりました。気をつけて来てください。</>,romaji:"Wakarimashita. Ki o tsukete kite kudasai.",translation:"Baik, saya mengerti. Hati-hati di jalan.",audioFileName:"irodori-elementary1-14-a01-l02.mp3"},
{speakerId:"yui",japanese:<>すみません。みなさんに伝えていただけますか。</>,romaji:"Sumimasen. Minasan ni tsutaete itadakemasu ka?",translation:"Maaf. Bisa tolong sampaikan ke semua orang?",audioFileName:"irodori-elementary1-14-a01-l03.mp3"},
{speakerId:"kenji",japanese:<>はい、伝えておきます。</>,romaji:"Hai, tsutaete okimasu.",translation:"Ya, akan saya sampaikan.",audioFileName:"irodori-elementary1-14-a01-l04.mp3"},
];

const askingBriefPermissionConversation: IrodoriUtterance[] = [
{speakerId:"sota",japanese:<>あのう、すみません。少し休憩してもいいですか。</>,romaji:"Anou, sumimasen. Sukoshi kyuukei shite mo ii desu ka?",translation:"Permisi. Bolehkah saya beristirahat sebentar?",audioFileName:"irodori-elementary1-14-a02-l01.mp3"},
{speakerId:"akiko",japanese:<>はい、どうぞ。</>,romaji:"Hai, douzo.",translation:"Ya, silakan.",audioFileName:"irodori-elementary1-14-a02-l02.mp3"},
{speakerId:"sota",japanese:<>ありがとうございます。すぐ戻ります。</>,romaji:"Arigatou gozaimasu. Sugu modorimasu.",translation:"Terima kasih. Saya segera kembali.",audioFileName:"irodori-elementary1-14-a02-l03.mp3"},
{speakerId:"akiko",japanese:<>わかりました。</>,romaji:"Wakarimashita.",translation:"Baik.",audioFileName:"irodori-elementary1-14-a02-l04.mp3"},
];

const askingDayOffConversation: IrodoriUtterance[] = [
{speakerId:"yui",japanese:<>すみません。来週の月曜日、午後から休みを取ってもいいでしょうか。</>,romaji:"Sumimasen. Raishuu no getsuyoubi, gogo kara yasumi o totte mo ii deshou ka?",translation:"Permisi. Bolehkah saya mengambil cuti mulai Senin siang minggu depan?",audioFileName:"irodori-elementary1-14-a03-l01.mp3"},
{speakerId:"kenji",japanese:<>何か用事がありますか。</>,romaji:"Nanika youji ga arimasu ka?",translation:"Apakah ada keperluan?",audioFileName:"irodori-elementary1-14-a03-l02.mp3"},
{speakerId:"yui",japanese:<>市役所に行かなければならないんです。</>,romaji:"Shiyakusho ni ikanakereba naranai n desu.",translation:"Saya harus pergi ke kantor pemerintahan kota.",audioFileName:"irodori-elementary1-14-a03-l03.mp3"},
{speakerId:"kenji",japanese:<>わかりました。休暇届を出してください。</>,romaji:"Wakarimashita. Kyuuka todoke o dashite kudasai.",translation:"Baik. Tolong serahkan formulir cuti.",audioFileName:"irodori-elementary1-14-a03-l04.mp3"},
];

const fillingLeaveFormConversation: IrodoriUtterance[] = [
{speakerId:"sota",japanese:<>休暇届の書き方を教えてもらえませんか。</>,romaji:"Kyuuka todoke no kakikata o oshiete moraemasen ka?",translation:"Bisakah Anda menjelaskan cara mengisi formulir cuti?",audioFileName:"irodori-elementary1-14-a04-l01.mp3"},
{speakerId:"akiko",japanese:<>はい。ここに所属チームと氏名を書いてください。</>,romaji:"Hai. Koko ni shozoku chiimu to shimei o kaite kudasai.",translation:"Tentu. Tuliskan nama tim/bagian dan nama lengkap di sini.",audioFileName:"irodori-elementary1-14-a04-l02.mp3"},
{speakerId:"sota",japanese:<>休む期間は、どこに書きますか。</>,romaji:"Yasumu kikan wa, doko ni kakimasu ka?",translation:"Di mana saya menuliskan periode cutinya?",audioFileName:"irodori-elementary1-14-a04-l03.mp3"},
{speakerId:"akiko",japanese:<>この「期間」のところです。理由と休み中の連絡先も書いてください。</>,romaji:"Kono 'kikan' no tokoro desu. Riyuu to yasumi-chuu no renrakusaki mo kaite kudasai.",translation:"Isi bagian “periode” ini. Tulis juga alasan dan informasi kontak selama cuti.",audioFileName:"irodori-elementary1-14-a04-l04.mp3"},
{speakerId:"sota",japanese:<>わかりました。ありがとうございます。</>,romaji:"Wakarimashita. Arigatou gozaimasu.",translation:"Saya mengerti. Terima kasih.",audioFileName:"irodori-elementary1-14-a04-l05.mp3"},
];

const afterReturnConversation: IrodoriUtterance[] = [
{speakerId:"kenji",japanese:<>昨日はお休みでしたね。用事は済みましたか。</>,romaji:"Kinou wa oyasumi deshita ne. Youji wa sumimashita ka?",translation:"Kemarin kamu libur, ya. Urusannya sudah selesai?",audioFileName:"irodori-elementary1-14-a05-l01.mp3"},
{speakerId:"yui",japanese:<>はい。おかげさまで、終わりました。</>,romaji:"Hai. Okagesama de, owarimashita.",translation:"Ya, urusan saya sudah selesai. Terima kasih.",audioFileName:"irodori-elementary1-14-a05-l02.mp3"},
{speakerId:"kenji",japanese:<>それはよかったです。</>,romaji:"Sore wa yokatta desu.",translation:"Syukurlah kalau begitu.",audioFileName:"irodori-elementary1-14-a05-l03.mp3"},
{speakerId:"yui",japanese:<>昨日は、休んですみませんでした。ありがとうございました。</>,romaji:"Kinou wa, yasunde sumimasen deshita. Arigatou gozaimashita.",translation:"Maaf kemarin saya tidak masuk. Terima kasih atas pengertiannya.",audioFileName:"irodori-elementary1-14-a05-l04.mp3"},
];

const canDos=[
{id:"call-workplace-late-or-absent",text:"Menelepon tempat kerja untuk memberi kabar bahwa akan terlambat atau tidak masuk."},
{id:"ask-coworker-brief-permission",text:"Meminta izin kepada rekan kerja ketika perlu meninggalkan area kerja sebentar."},
{id:"request-leave-in-advance",text:"Meminta izin kepada atasan terlebih dahulu ketika ingin mengambil cuti atau pulang lebih awal."},
{id:"ask-how-to-fill-leave-form",text:"Menanyakan cara mengisi formulir cuti dan memahami penjelasan setiap bagiannya."},
{id:"confirm-leave-details",text:"Memastikan periode cuti, alasan, dan kontak yang ditulis pada formulir sudah benar."},
];

const reasonExamples=[
{id:"traffic",label:"Keterlambatan transportasi",sentence:"電車が遅れていて、少し遅れます。",reading:"Densha ga okurete ite, sukoshi okuremasu.",meaning:"Kereta terlambat, jadi saya akan sedikit terlambat."},
{id:"appointment",label:"Keperluan pribadi",sentence:"用事があって、午後から休みたいんです。",reading:"Youji ga atte, gogo kara yasumitai n desu.",meaning:"Ada keperluan, jadi saya ingin izin mulai siang."},
{id:"schedule",label:"Urusan administrasi",sentence:"市役所に行かなければならないんです。",reading:"Shiyakusho ni ikanakereba naranai n desu.",meaning:"Saya harus pergi ke kantor pemerintahan kota."},
];

const permissionExamples=[
{id:"break",request:"少し休憩してもいいですか。",meaning:"Bolehkah saya beristirahat sebentar?",reply:"はい、どうぞ。",replyMeaning:"Ya, silakan."},
{id:"water",request:"飲み物を買って来てもいいですか。",meaning:"Bolehkah saya pergi membeli minuman lalu kembali?",reply:"すみません。あとにしてください。",replyMeaning:"Maaf, tolong lakukan nanti."},
{id:"restroom",request:"トイレに行って来てもいいですか。",meaning:"Bolehkah saya pergi ke toilet lalu kembali?",reply:"もちろんです。",replyMeaning:"Tentu saja."},
];

const leaveFormFields=[
{label:"所属",reading:"しょぞく · shozoku",meaning:"Bagian / tim",example:"企画チーム"},
{label:"氏名",reading:"しめい · shimei",meaning:"Nama lengkap",example:"山田 ユイ"},
{label:"期間",reading:"きかん · kikan",meaning:"Periode cuti",example:"11月30日 午後から"},
{label:"理由",reading:"りゆう · riyuu",meaning:"Alasan",example:"私用"},
{label:"連絡先",reading:"れんらくさき · renrakusaki",meaning:"Kontak selama cuti",example:"メールアドレス"},
{label:"備考",reading:"びこう · bikou",meaning:"Catatan tambahan",example:"必要な場合のみ記入"},
];

const vocabRows=[
["用事","ようじ · youji","Keperluan / urusan"],
["氏名","しめい · shimei","Nama lengkap"],
["理由","りゆう · riyuu","Alasan"],
["連絡先","れんらくさき · renrakusaki","Kontak"],
["別に","べつに · betsuni","Tidak secara khusus / tidak masalah (sesuai konteks)"],
["早く","はやく · hayaku","Lebih awal / cepat"],
["休む","やすむ · yasumu","Beristirahat / tidak masuk"],
["取る","とる · toru","Mengambil"],
["帰る","かえる · kaeru","Pulang / kembali"],
["伝える","つたえる · tsutaeru","Menyampaikan"],
["休み","やすみ · yasumi","Libur / istirahat"],
["休暇","きゅうか · kyuuka","Cuti"],
["遅刻","ちこく · chikoku","Keterlambatan"],
["遅れる","おくれる · okureru","Terlambat"],
["早退","そうたい · soutai","Pulang lebih awal"],
["職場","しょくば · shokuba","Tempat kerja"],
["上司","じょうし · joushi","Atasan"],
["同僚","どうりょう · douryou","Rekan kerja"],
["電話","でんわ · denwa","Telepon"],
["連絡する","れんらくする · renraku suru","Menghubungi / memberi kabar"],
["休暇届","きゅうかとどけ · kyuuka todoke","Formulir permohonan cuti"],
["所属","しょぞく · shozoku","Bagian / tim"],
["期間","きかん · kikan","Periode"],
["私用","しよう · shiyou","Keperluan pribadi"],
["提出する","ていしゅつする · teishutsu suru","Menyerahkan / mengajukan"],
];

const kanjiWords=[
["用事","ようじ · youji","Keperluan / urusan"],
["氏名","しめい · shimei","Nama lengkap"],
["理由","りゆう · riyuu","Alasan"],
["連絡先","れんらくさき · renrakusaki","Kontak"],
["別に","べつに · betsuni","Tidak secara khusus / tidak masalah"],
["早く","はやく · hayaku","Lebih awal / cepat"],
["休む","やすむ · yasumu","Beristirahat / tidak masuk"],
["取る","とる · toru","Mengambil"],
["帰る","かえる · kaeru","Pulang / kembali"],
["伝える","つたえる · tsutaeru","Menyampaikan"],
];

const ratingOptions:{value:IrodoriRating;label:string}[]=[
{value:1,label:"★☆☆ Masih perlu latihan"},
{value:2,label:"★★☆ Sudah bisa"},
{value:3,label:"★★★ Bisa dengan baik"},
];

type Task={prompt:ReactNode;options:{key:string;label:ReactNode}[];answer:string;explanation:ReactNode};

const practiceTasks:Task[]=[
{prompt:<>Kalimat 「電車が遅れていて、少し遅れます」 memakai bentuk ～ていて untuk …</>,options:[{key:"a",label:"Menyatakan alasan keterlambatan."},{key:"b",label:"Meminta izin cuti."},{key:"c",label:"Menanyakan nama lengkap."}],answer:"a",explanation:<>Bentuk ～て、～ dapat menghubungkan dua kalimat. Bagian pertama menjelaskan alasan bagian kedua.</>},
{prompt:<>Fungsi 「それで」 dalam 「電車が遅れています。それで、遅刻します」 adalah …</>,options:[{key:"a",label:"Menghubungkan alasan dengan akibat."},{key:"b",label:"Menanyakan pilihan."},{key:"c",label:"Memberi perintah."}],answer:"a",explanation:<>それで berarti &quot;karena itu / jadi&quot; dan menghubungkan alasan dengan akibat.</>},
{prompt:<>Pilih bentuk yang tepat untuk meminta izin sebentar kepada rekan kerja.</>,options:[{key:"a",label:"少し休憩してもいいですか。"},{key:"b",label:"少し休憩しなければなりませんか。"},{key:"c",label:"少し休憩しましたか。"}],answer:"a",explanation:<>V-てもいいですか digunakan untuk meminta izin; kata kerja memakai bentuk て.</>},
{prompt:<>Bentuk yang lebih sopan untuk bertanya kepada atasan adalah …</>,options:[{key:"a",label:"休みを取ってもいいでしょうか。"},{key:"b",label:"休みを取ってもいいだろう。"},{key:"c",label:"休みを取りますか。"}],answer:"a",explanation:<>V-てもいいでしょうか adalah bentuk permintaan izin yang lebih sopan daripada V-てもいいですか.</>},
{prompt:<>「市役所に行かなければなりません」 berarti …</>,options:[{key:"a",label:"Harus pergi ke kantor pemerintahan kota."},{key:"b",label:"Boleh pergi ke kantor pemerintahan kota."},{key:"c",label:"Tidak jadi pergi ke kantor pemerintahan kota."}],answer:"a",explanation:<>V-なければなりません menyatakan sesuatu yang harus dilakukan.</>},
{prompt:<>Pada formulir cuti, bagian 「連絡先」 digunakan untuk menulis …</>,options:[{key:"a",label:"Informasi kontak."},{key:"b",label:"Nama tim."},{key:"c",label:"Alasan cuti."}],answer:"a",explanation:<>連絡先 berarti informasi atau alamat kontak yang dapat dihubungi.</>},
];

const quizQuestions:Task[]=[
{prompt:<>Apa arti 「遅刻」?</>,options:[{key:"a",label:"Terlambat."},{key:"b",label:"Cuti."},{key:"c",label:"Rekan kerja."}],answer:"a",explanation:<>遅刻（ちこく）berarti keterlambatan.</>},
{prompt:<>Pilih kalimat untuk memberi kabar bahwa kamu akan terlambat.</>,options:[{key:"a",label:"少し遅れます。"},{key:"b",label:"休暇届を書きます。"},{key:"c",label:"休憩してもいいですか。"}],answer:"a",explanation:<>少し遅れます berarti saya akan sedikit terlambat.</>},
{prompt:<>Apa arti 「用事があって、午後から休みたいんです」?</>,options:[{key:"a",label:"Ada keperluan, jadi saya ingin izin mulai siang."},{key:"b",label:"Saya sudah bekerja sejak siang."},{key:"c",label:"Saya akan menghubungi rekan kerja."}],answer:"a",explanation:<>用事があって menjelaskan alasan, sedangkan 午後から休みたいんです menyatakan ingin izin mulai siang.</>},
{prompt:<>Pilih pola untuk meminta izin kepada rekan kerja.</>,options:[{key:"a",label:"V-てもいいですか。"},{key:"b",label:"V-なければなりません。"},{key:"c",label:"V-ると。"}],answer:"a",explanation:<>V-てもいいですか digunakan untuk meminta izin melakukan sesuatu.</>},
{prompt:<>Apa perbedaan umum 「てもいいですか」 dan 「てもいいでしょうか」?</>,options:[{key:"a",label:"てもいいでしょうか lebih sopan."},{key:"b",label:"てもいいでしょうか adalah bentuk lampau."},{key:"c",label:"Keduanya berarti larangan."}],answer:"a",explanation:<>てもいいでしょうか adalah cara yang lebih sopan untuk meminta izin.</>},
{prompt:<>Kalimat 「休まなければなりません」 berarti …</>,options:[{key:"a",label:"Harus beristirahat / harus tidak masuk."},{key:"b",label:"Boleh beristirahat."},{key:"c",label:"Sudah beristirahat."}],answer:"a",explanation:<>なければなりません menyatakan kewajiban atau keharusan.</>},
{prompt:<>Pilih kalimat yang menyatakan penyebab keterlambatan dengan alami.</>,options:[{key:"a",label:"道が混んでいて、遅れます。"},{key:"b",label:"道が混みますと、遅れます。"},{key:"c",label:"道が混んだでしょうか。"}],answer:"a",explanation:<>混む berubah menjadi 混んでいる untuk menyatakan keadaan jalan yang padat. Bentuk て dari 混んでいる adalah 混んでいて, yang menghubungkan keadaan tersebut dengan akibatnya.</>},
{prompt:<>Apa arti 「それで」?</>,options:[{key:"a",label:"Karena itu / jadi."},{key:"b",label:"Namun demikian."},{key:"c",label:"Sebelum itu."}],answer:"a",explanation:<>それで menghubungkan alasan dengan akibat yang dijelaskan setelahnya.</>},
{prompt:<>Pada formulir cuti, bagian 「期間」 menunjukkan …</>,options:[{key:"a",label:"Periode tanggal cuti."},{key:"b",label:"Nama lengkap."},{key:"c",label:"Kontak darurat."}],answer:"a",explanation:<>期間 berarti rentang waktu atau periode.</>},
{prompt:<>Apa arti 「みなさんに伝えてください」?</>,options:[{key:"a",label:"Tolong sampaikan kepada semuanya."},{key:"b",label:"Tolong pulang lebih awal."},{key:"c",label:"Tolong isi nama tim."}],answer:"a",explanation:<>伝えてください adalah bentuk permintaan dari 伝える, menyampaikan atau memberitahu.</>},
];

const simulations=[
{title:"01 · Menelepon tempat kerja",heading:"Memberi kabar akan terlambat",prompt:"Kereta mengalami keterlambatan. Kamu perlu menelepon tempat kerja dan memberi tahu perkiraan keterlambatan dengan sopan.",japanese:<>電車が遅れていて、15分ぐらい遅れます。</>,translation:"Kereta terlambat, jadi saya akan terlambat sekitar 15 menit.",options:[{key:"a",label:"電車が遅れていて、15分ぐらい遅れます。",meaning:"Memberi alasan dan perkiraan keterlambatan."},{key:"b",label:"電車が遅れてもいいですか。",meaning:"Bukan ungkapan untuk melaporkan keterlambatan diri."},{key:"c",label:"電車を休みます。",meaning:"Susunan kata tidak tepat."}],answer:"a",explanation:"～ていて menghubungkan alasan (kereta terlambat) dengan akibat (saya akan terlambat)."},
{title:"02 · Meminta izin sebentar",heading:"Meminta izin mengambil istirahat singkat",prompt:"Kamu perlu beristirahat sebentar dan meminta izin kepada rekan kerja.",japanese:<>少し休憩してもいいですか。</>,translation:"Bolehkah saya beristirahat sebentar?",options:[{key:"a",label:"少し休憩してもいいですか。",meaning:"Meminta izin dengan V-てもいいですか."},{key:"b",label:"少し休憩しなければなりません。",meaning:"Menyatakan keharusan, bukan meminta izin."},{key:"c",label:"少し休憩しました。",meaning:"Menyatakan sudah beristirahat."}],answer:"a",explanation:"休憩する berubah menjadi 休憩して, lalu ditambah もいいですか untuk meminta izin."},
{title:"03 · Meminta izin cuti",heading:"Berbicara kepada atasan lebih dahulu",prompt:"Kamu perlu pergi ke kantor pemerintahan kota pada Senin siang minggu depan. Pilih permintaan izin yang sopan dan alasan yang sesuai.",japanese:<>来週の月曜日、午後から休みを取ってもいいでしょうか。市役所に行かなければならないんです。</>,translation:"Bolehkah saya cuti mulai Senin siang minggu depan? Saya harus pergi ke kantor pemerintahan kota.",options:[{key:"a",label:"休みを取ってもいいでしょうか。市役所に行かなければならないんです。",meaning:"Meminta izin dengan sopan dan menjelaskan alasan."},{key:"b",label:"休みを取ってください。市役所に行きますか。",meaning:"Memerintah orang lain dan bertanya."},{key:"c",label:"休みを取ると、いいです。",meaning:"Tidak membentuk permintaan izin yang tepat."}],answer:"a",explanation:"てもいいでしょうか adalah permintaan izin yang sopan; なければならないんです menjelaskan sesuatu yang harus dilakukan."},
{title:"04 · Memahami formulir cuti",heading:"Menemukan bagian yang benar",prompt:"Kamu perlu menuliskan alasan mengambil cuti. Bagian formulir mana yang harus diisi?",japanese:<>理由</>,translation:"Alasan.",options:[{key:"a",label:"理由",meaning:"Bagian untuk menuliskan alasan."},{key:"b",label:"氏名",meaning:"Bagian nama lengkap."},{key:"c",label:"期間",meaning:"Bagian periode cuti."}],answer:"a",explanation:"理由（りゆう）berarti alasan. Pastikan mengisi formulir sesuai aturan tempat kerja."},
{title:"05 · Menyampaikan pesan",heading:"Meminta rekan menyampaikan kabar",prompt:"Kamu sudah memberi kabar kepada satu rekan dan ingin memintanya menyampaikan informasi itu kepada seluruh tim.",japanese:<>みなさんに伝えていただけますか。</>,translation:"Bisa tolong sampaikan ke semua orang?",options:[{key:"a",label:"みなさんに伝えていただけますか。",meaning:"Meminta bantuan menyampaikan informasi dengan sopan."},{key:"b",label:"みなさんが帰ってもいいですか。",meaning:"Menanyakan izin orang lain untuk pulang."},{key:"c",label:"みなさんの理由を書きます。",meaning:"Mengatakan akan menulis alasan semua orang."}],answer:"a",explanation:"伝えていただけますか adalah permintaan sopan agar lawan bicara menyampaikan informasi."},
];

export default function IrodoriElementaryOneLessonFourteenPage() {
 const progress=useIrodoriProgress();
 const [practiceAnswers,setPracticeAnswers]=useState<Record<number,string>>({});
 const [practiceSubmitted,setPracticeSubmitted]=useState(false);
 const [answers,setAnswers]=useState<Record<number,string>>({});
 const [quizSubmitted,setQuizSubmitted]=useState(false);
 const [simulationChoices,setSimulationChoices]=useState<Record<number,string>>({});
 const [simulationChecked,setSimulationChecked]=useState<Record<number,boolean>>({});
 const [ratings,setRatings]=useState<Record<string,IrodoriRating>>({});
 const isCompleted=progress.completedLessons.includes(lessonId);
 const visibleRatings={...(progress.selfEvaluations[lessonId]??{}),...ratings};
 const practiceScore=practiceTasks.filter((task,index)=>practiceAnswers[index]===task.answer).length;
 const practiceIsCorrect=practiceSubmitted&&practiceScore===practiceTasks.length;
 const score=quizQuestions.filter((question,index)=>answers[index]===question.answer).length;
 const simulationsComplete=simulations.every((task,index)=>simulationChecked[index]&&simulationChoices[index]===task.answer);
 const canDosRated=canDos.every(item=>visibleRatings[item.id]!==undefined);
 const resetPractice=()=>{setPracticeAnswers({});setPracticeSubmitted(false);};
 const resetQuiz=()=>{setAnswers({});setQuizSubmitted(false);};

 return (
 <main className="mx-auto max-w-5xl space-y-7 pb-12">
  <Link href="/irodori/elementary-1" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"><ArrowLeft size={15}/> Kembali ke Dasar 1</Link>
  <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-accent)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-accent-deep))] via-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
   <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-accent)/0.08)]">休</div>
   <div className="relative z-10">
    <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-accent))]">IRODORI • DASAR 1 A2 • PELAJARAN 14</p>
    <h1 className="mt-4 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Bolehkah saya izin tidak masuk sehari?</h1>
    <p className="mt-2 text-sm font-semibold text-[rgb(var(--fp-accent))]">休みを取ってもいいでしょうか？</p>
    <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">Belajar memberi kabar saat terlambat atau tidak masuk, meminta izin singkat kepada rekan kerja, mengajukan cuti kepada atasan, dan memahami formulir permohonan cuti.</p>
    <div className="mt-5 flex flex-wrap gap-2">
     <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Users size={14} className="text-[rgb(var(--fp-accent))]"/>Komunikasi kerja</span>
     <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><Clock3 size={14} className="text-[rgb(var(--fp-accent))]"/>Izin dan waktu</span>
     <span className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]"><FileText size={14} className="text-[rgb(var(--fp-accent))]"/>Formulir cuti</span>
    </div>
   </div>
  </header>

  <section className="rounded-2xl border border-[rgb(var(--fp-accent)/0.2)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4 md:p-5">
   <div className="flex items-center gap-2"><CalendarDays size={16} className="text-[rgb(var(--fp-accent))]"/><h2 className="text-sm font-bold text-[rgb(var(--fp-gold-pale))]">Target komunikasi</h2></div>
   <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Empat target pertama mengikuti target komunikasi resmi Irodori. Target terakhir merupakan latihan penguatan Fude.</p>
   <div className="mt-3 grid gap-2 sm:grid-cols-2">{canDos.map((item,index)=><article key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-accent))]">{index<4?"CAN-DO UTAMA":"LATIHAN PENGUATAN"} · 0{index+1}</p><p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-text))]">{item.text}</p></article>)}</div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">KOSAKATA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Keterlambatan, izin, dan cuti</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Pelajari kosakata untuk memberi kabar, menjelaskan alasan, meminta izin, dan mengisi formulir.</p></div>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{vocabRows.map(([jp,reading,meaning])=><article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-accent))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-muted))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading></article>)}</div>
  </section>
<InFeedAd slot={1} />


  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Memberi kabar dan meminta izin</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Semua dialog ditulis orisinal oleh Fude. Perhatikan cara memberi alasan, meminta izin dengan sopan, dan memastikan informasi cuti dipahami.</p></div>
   <div className="space-y-4">
    <IrodoriConversation title="Menelepon karena akan terlambat" speakers={[speakers.yui,speakers.kenji]} utterances={phoneCallConversation}/>
    <IrodoriConversation title="Meminta izin istirahat sebentar" speakers={[speakers.sota,speakers.akiko]} utterances={askingBriefPermissionConversation}/>
    <IrodoriConversation title="Meminta izin cuti kepada atasan" speakers={[speakers.yui,speakers.kenji]} utterances={askingDayOffConversation}/>
    <IrodoriConversation title="Bertanya cara mengisi formulir cuti" speakers={[speakers.sota,speakers.akiko]} utterances={fillingLeaveFormConversation}/>
    <IrodoriConversation title="Kembali bekerja setelah mengambil cuti" speakers={[speakers.kenji,speakers.yui]} utterances={afterReturnConversation}/>
   </div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">MENJELASKAN ALASAN</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Alasan dan kabar disampaikan dengan jelas</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Bentuk ～で／～くて／～て menghubungkan alasan dengan informasi berikutnya. それで membantu menunjukkan akibatnya.</p></div>
   <div className="grid gap-3 sm:grid-cols-3">{reasonExamples.map(item=><article key={item.id} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-accent))]">{item.label}</p><p className="mt-3 font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]">{item.sentence}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-accent))]">{item.reading}</p><p className="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{item.meaning}</p></article>)}</div>
   <div className="rounded-xl border border-[rgb(var(--fp-accent)/0.2)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4"><p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-accent))]">S1。 それで、S2</p><p className="mt-2 font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]">電車が遅れています。それで、少し遅刻します。</p><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kereta terlambat. Karena itu, saya akan sedikit terlambat.</p></div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">MEMINTA IZIN SINGKAT</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Pilih ungkapan sesuai situasi</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Gunakan ～てもいいですか untuk meminta izin kepada rekan kerja. Jawaban dapat berupa persetujuan atau permintaan untuk menunggu.</p></div>
   <div className="grid gap-3 sm:grid-cols-3">{permissionExamples.map(item=><article key={item.id} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p className="font-mincho text-sm leading-6 text-[rgb(var(--fp-gold-pale))]">{item.request}</p><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">{item.meaning}</p><div className="mt-3 rounded-lg border border-[rgb(var(--fp-accent)/0.2)] bg-[rgb(var(--fp-card-deep))] p-3"><p className="font-mincho text-sm text-[rgb(var(--fp-accent))]">{item.reply}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{item.replyMeaning}</p></div></article>)}</div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">MENGAJUKAN CUTI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Meminta izin dengan lebih sopan kepada atasan</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Untuk meminta izin sebelumnya kepada atasan, gunakan ～てもいいでしょうか. Sertakan alasan secara singkat dan jelas.</p></div>
   <div className="rounded-xl border border-[rgb(var(--fp-accent)/0.2)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4"><p className="font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]">来週の月曜日、午後から休みを取ってもいいでしょうか。</p><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Bolehkah saya mengambil cuti mulai Senin siang minggu depan?</p><p className="mt-3 font-mincho text-base leading-7 text-[rgb(var(--fp-accent))]">市役所に行かなければならないんです。</p><p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya harus pergi ke kantor pemerintahan kota.</p><p className="mt-3 border-t border-white/[0.06] pt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Ketentuan persetujuan dan batas pengajuan cuti dapat berbeda di setiap tempat kerja. Ikuti aturan yang berlaku di tempat kerja masing-masing.</p></div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">MEMBACA FORMULIR CUTI</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kenali bagian-bagian 休暇届</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Formulir berikut adalah contoh fiktif untuk latihan membaca. Periksa nama bagian dan informasi yang perlu ditulis.</p></div>
   <article className="overflow-hidden rounded-2xl border border-[rgb(var(--fp-accent)/0.25)] bg-[rgb(var(--fp-card-deep))]">
    <div className="border-b border-white/[0.08] bg-[rgb(var(--fp-card))] px-4 py-3"><p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-accent))]">FORMULIR CONTOH · FIKTIF</p><h3 className="mt-1 font-mincho text-xl font-bold text-[rgb(var(--fp-gold-pale))]">休暇届</h3><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Permohonan cuti</p></div>
    <div className="grid gap-2 p-4 sm:grid-cols-2">{leaveFormFields.map(item=><div key={item.label} className="rounded-lg border border-white/[0.06] bg-black/15 p-3"><p className="text-[9px] font-bold text-[rgb(var(--fp-accent))]">{item.label} · {item.reading}</p><p className="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-pale))]"><JapaneseReading allowIndexFallback romaji={getManualRomaji(item.reading)} romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{item.example}</JapaneseReading></p><p className="mt-1 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{item.meaning}</p><IrodoriVocabularyAudioButton word={item.label} reading={item.reading} /></div>)}</div>
    <p className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Contoh ini untuk latihan bahasa. Isian dan proses pengajuan yang sebenarnya mengikuti ketentuan tempat kerja.</p>
   </article>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{[["いつから","Itsu kara","Mulai kapan"],["いつまで","Itsu made","Sampai kapan"],["何日間","Nannichikan","Berapa hari"],["所属","Shozoku","Bagian / tim"],["理由","Riyuu","Alasan"],["連絡先","Renrakusaki","Kontak"]].map(([jp,reading,meaning])=><article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">{jp}</p><p className="mt-1 text-[9px] text-[rgb(var(--fp-accent))]">{reading}</p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{meaning}</p><IrodoriVocabularyAudioButton word={jp} reading={reading} /></article>)}</div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Enam pola untuk memberi alasan dan meminta izin</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Pelajari cara menghubungkan alasan, meminta izin secara langsung atau lebih sopan, dan menjelaskan kewajiban.</p></div>
   {[
    {title:"01 · Menghubungkan sebab atau alasan",pattern:"Nで、～ ／ ナA-で、～ ／ イA-くて、～ ／ V-て、～",example:<>電車が遅れていて、少し遅れます。<br/>用事があって、午後から休みます。</>, romaji: "Densha ga okurete ite, sukoshi okuremasu. / Youji ga atte, gogo kara yasumimasu.",note:"Dua kalimat dapat dihubungkan dengan で／くて／て. Kalimat pertama menjelaskan sebab atau alasan untuk kalimat kedua. Untuk bentuk V-ている, gunakan V-ていて: 遅れている → 遅れていて."},
    {title:"02 · Menyatakan akibat dari alasan",pattern:"S1。それで、S2",example:<>市役所に行きます。それで、午後から休みます。</>, romaji: "Shiyakusho ni ikimasu. Sorede, gogo kara yasumimasu.",note:"それで berarti 'karena itu / jadi'. Kalimat pertama menyatakan alasan dan kalimat kedua menyatakan akibatnya."},
    {title:"03 · Meminta izin",pattern:"V-て ＋ もいいですか？",example:<>少し休憩してもいいですか。</>, romaji: "Sukoshi kyuukei shite mo ii desu ka?",note:"Gunakan bentuk て dari kata kerja sebelum もいいですか untuk meminta izin. Contoh: 休憩します → 休憩してもいいですか."},
    {title:"04 · Meminta izin dengan lebih sopan",pattern:"V-て ＋ もいいでしょうか？",example:<>明日の午後、早く帰ってもいいでしょうか。</>, romaji: "Ashita no gogo, hayaku kaette mo ii deshou ka?",note:"Pola ini lebih sopan daripada ～てもいいですか dan cocok untuk meminta izin kepada atasan. Contoh: 帰ります → 帰ってもいいでしょうか."},
    {title:"05 · Menyatakan sesuatu yang harus dilakukan",pattern:"V-なければなりません ／ V-なければならない",example:<>市役所に行かなければなりません。</>, romaji: "Shiyakusho ni ikanakereba narimasen.",note:"Ubah bentuk ない pada kata kerja menjadi なければなりません. Bentuk biasa adalah なければならない. Contoh: 行かない → 行かなければなりません."},
    {title:"06 · Menjelaskan situasi atau alasan",pattern:"V-る ＋ んです ／ V-なければならない ＋ んです",example:<>市役所に行くんです。<br/>用事があって、休まなければならないんです。</>, romaji: "Shiyakusho ni ikun desu. Youji ga atte, yasumanakereba naranai n desu.",note:"～んです digunakan untuk menjelaskan situasi atau alasan kepada lawan bicara. Dalam lesson ini, bentuknya dipelajari setelah kata kerja bentuk kamus dan setelah なければならない."},
   ].map(item=><article key={item.title} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p className="text-sm font-bold tracking-[0.02em] text-[rgb(var(--fp-accent))]">{item.title}</p><p className="mt-2 whitespace-pre-line font-mincho text-sm leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p><p className="mt-2 font-mincho text-base leading-7 text-[rgb(var(--fp-accent))]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold-bright))]">{item.example}</JapaneseReading></p><p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading></p></article>)}
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">KANJI DAN KATA PENTING</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Kenali tulisan pada komunikasi dan formulir</h2></div>
   <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">{kanjiWords.map(([jp,reading,meaning])=><article key={jp} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"><JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-lg leading-relaxed text-[rgb(var(--fp-gold-pale))]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-accent))]" romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-muted))]" translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">{jp}</JapaneseVocabularyReading></article>)}</div>
  </section>

  <InFeedAd slot={2} />
<section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">SIMULASI INTERAKTIF</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Gunakan bahasa Jepang dalam situasi sehari-hari</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Selesaikan lima situasi tentang memberi kabar, meminta izin, mengajukan cuti, membaca formulir, dan menyampaikan pesan.</p></div>
   {simulations.map((task,index)=>{const selected=simulationChoices[index];const isCorrect=simulationChecked[index]&&selected===task.answer;const isWrong=simulationChecked[index]&&selected!==task.answer;return <article key={task.title} className="space-y-3 rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 md:p-5">
    <div><p className="text-[9px] font-black tracking-[0.18em] text-[rgb(var(--fp-accent))]">{task.title}</p><h3 className="mt-1 text-base font-black text-[rgb(var(--fp-gold-pale))]">{task.heading}</h3><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></p></div>
    <div className="rounded-xl border border-[rgb(var(--fp-accent)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4"><p className="font-mincho text-base leading-7 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.japanese}</JapaneseReading></p><p className="mt-1 text-[10px] text-[rgb(var(--fp-accent))]">{task.translation}</p></div>
    <div className="grid gap-2">{task.options.map(option=><button key={option.key} type="button" disabled={Boolean(isCorrect)} aria-pressed={selected===option.key} onClick={()=>{setSimulationChoices(current=>({...current,[index]:option.key}));setSimulationChecked(current=>({...current,[index]:false}));}} className={"rounded-xl border p-3 text-left transition-colors "+(isCorrect&&option.key===task.answer?"border-emerald-500/50 bg-emerald-500/10":isWrong&&selected===option.key?"border-red-400/50 bg-red-400/10":selected===option.key?"border-[rgb(var(--fp-accent)/0.6)] bg-[rgb(var(--fp-accent)/0.15)]":"border-white/[0.07] bg-black/10")}><p className="font-mincho text-sm text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></p><p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">{option.meaning}</p></button>)}</div>
    <div className="flex flex-wrap items-center justify-between gap-3"><p role="status" aria-live="polite" className="text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{isCorrect?"Benar. "+task.explanation:isWrong?"Belum tepat. Coba pilih jawaban lain.":"Pilih satu jawaban, lalu periksa."}</p><button type="button" disabled={!selected||Boolean(isCorrect)} onClick={()=>setSimulationChecked(current=>({...current,[index]:true}))} className="rounded-lg bg-[rgb(var(--fp-accent))] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[rgb(var(--fp-accent))] disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]">{isCorrect?"Selesai":"Periksa"}</button></div>
   </article>})}
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">LATIHAN PRAKTIK</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Periksa pemahaman dasar</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab enam pertanyaan. Seluruh jawaban praktik harus benar untuk membuka evaluasi akhir.</p></div>
   <div className="space-y-3">{practiceTasks.map((task,index)=>{const selected=practiceAnswers[index];const isCorrect=selected===task.answer;return <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-accent))]">LATIHAN {String(index+1).padStart(2,"0")}</p><h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></h3><div className="mt-3 grid gap-2 sm:grid-cols-3">{task.options.map(option=><button key={option.key} type="button" disabled={practiceSubmitted} aria-pressed={selected===option.key} onClick={()=>setPracticeAnswers(current=>({...current,[index]:option.key}))} className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors "+(practiceSubmitted&&option.key===task.answer?"border-emerald-500/50 bg-emerald-500/10 text-emerald-200":practiceSubmitted&&selected===option.key?"border-red-400/50 bg-red-400/10 text-red-200":selected===option.key?"border-[rgb(var(--fp-accent)/0.6)] bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-gold-pale))]":"border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div>{practiceSubmitted&&<p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"><span className={isCorrect?"font-bold text-emerald-300":"font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect?"Benar. ":"Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading></p>}</article>})}</div>
   <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">{practiceSubmitted?"Hasil praktik: "+practiceScore+" dari "+practiceTasks.length+" benar.":Object.keys(practiceAnswers).length+" dari "+practiceTasks.length+" pertanyaan dijawab."}</p>{practiceSubmitted?<button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-accent)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-accent))]"><RefreshCw size={13}/> Ulangi praktik</button>:<button type="button" onClick={()=>setPracticeSubmitted(true)} disabled={Object.keys(practiceAnswers).length!==practiceTasks.length} className="rounded-lg bg-[rgb(var(--fp-accent))] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]">Periksa praktik</button>}</div>
  </section>

  <section className="space-y-4">
   <div><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">KUIS</p><h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">10 pertanyaan pemahaman</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Jawab seluruh pertanyaan sebelum memeriksa hasilnya.</p></div>
   <div className="space-y-3">{quizQuestions.map((question,index)=>{const selected=answers[index];const isCorrect=selected===question.answer;return <article key={index} className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-accent))]">SOAL {String(index+1).padStart(2,"0")}</p><h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading></h3><div className="mt-3 grid gap-2 sm:grid-cols-3">{question.options.map(option=><button key={option.key} type="button" disabled={quizSubmitted} aria-pressed={selected===option.key} onClick={()=>setAnswers(current=>({...current,[index]:option.key}))} className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors "+(quizSubmitted&&option.key===question.answer?"border-emerald-500/50 bg-emerald-500/10 text-emerald-200":quizSubmitted&&selected===option.key?"border-red-400/50 bg-red-400/10 text-red-200":selected===option.key?"border-[rgb(var(--fp-accent)/0.6)] bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-gold-pale))]":"border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div>{quizSubmitted&&<p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"><span className={isCorrect?"font-bold text-emerald-300":"font-bold text-[rgb(var(--fp-accent))]"}>{isCorrect?"Benar. ":"Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading></p>}</article>})}</div>
   <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"><p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">{quizSubmitted?"Nilai kuis: "+score+" dari "+quizQuestions.length+" benar.":Object.keys(answers).length+" dari "+quizQuestions.length+" pertanyaan dijawab."}</p>{quizSubmitted?<button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-accent)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-accent))]"><RefreshCw size={13}/> Ulangi kuis</button>:<button type="button" onClick={()=>setQuizSubmitted(true)} disabled={Object.keys(answers).length!==quizQuestions.length} className="rounded-lg bg-[rgb(var(--fp-accent))] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]">Periksa jawaban</button>}</div>
  </section>

  <section className="rounded-2xl border border-[rgb(var(--fp-accent)/0.25)] bg-gradient-to-br from-[rgb(var(--fp-card))] to-[rgb(var(--fp-bg))] p-5 md:p-6">
   <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-[rgb(var(--fp-accent))]"/><p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-accent))]">CEK TARGET KOMUNIKASI</p></div>
   <h2 className="mt-2 text-lg font-black text-[rgb(var(--fp-gold-pale))]">Nilai kemampuanmu</h2>
   <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">Selesaikan praktik, lima simulasi, dan kuis sebelum menilai kemampuan. </p>
   <div className="mt-4 space-y-3">{canDos.map((item,index)=><div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3"><p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]"><span className="mr-2 text-[rgb(var(--fp-accent))]">{String(index+1).padStart(2,"0")}</span>{item.text}</p><div className="mt-3 flex flex-wrap gap-2">{ratingOptions.map(option=><button key={option.value} type="button" disabled={!quizSubmitted||!practiceIsCorrect||!simulationsComplete} aria-pressed={visibleRatings[item.id]===option.value} onClick={()=>{const next={...visibleRatings,[item.id]:option.value};setRatings(next);saveIrodoriSelfEvaluation(lessonId,next);}} className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 "+(visibleRatings[item.id]===option.value?"border-[rgb(var(--fp-accent)/0.6)] bg-[rgb(var(--fp-accent)/0.2)] text-[rgb(var(--fp-accent))]":"border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div></div>)}</div>
   <div className="mt-5 flex flex-wrap items-center justify-between gap-3">{isCompleted?<span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200"><CheckCircle2 size={15}/> Pelajaran selesai</span>:<button type="button" onClick={()=>completeIrodoriLesson(lessonId)} disabled={!quizSubmitted||!practiceIsCorrect||!simulationsComplete||!canDosRated} className="inline-flex items-center gap-2 rounded-xl bg-[rgb(var(--fp-accent))] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[rgb(var(--fp-accent))] disabled:cursor-not-allowed disabled:bg-[rgb(var(--fp-card))] disabled:text-[rgb(var(--fp-muted))]"><CheckCircle2 size={15}/> Tandai pelajaran selesai</button>}
    <Link href="/irodori/elementary-1" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-accent)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran <ArrowLeft size={15} className="rotate-180"/></Link>
   </div>
   {(!quizSubmitted||!practiceIsCorrect||!simulationsComplete||!canDosRated)&&<p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Selesaikan kuis, jawab benar seluruh enam soal praktik, selesaikan kelima simulasi dengan tepat, lalu isi kelima penilaian target komunikasi.</p>}
  </section>
  <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">Dialog, formulir contoh, dan situasi latihan dibuat orisinal oleh Fude untuk melatih komunikasi tentang keterlambatan, izin, dan cuti.</p>
 </main>
 );
}
