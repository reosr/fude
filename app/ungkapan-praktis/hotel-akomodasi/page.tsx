"use client";

import { useState } from "react";
import { completePracticalCategory } from "@/lib/study-progress";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  MessagesSquare,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import PracticalAudioButton from "@/components/PracticalAudioButton";
import practicalVocabData from "@/data/practical-vocab.json";
import "../../profil/fude-profile-themes.css";

type Phrase = {
  jp: string;
  romaji: string;
  id: string;
  note?: string;
  tone?: string;
};

function PhraseCard({ phrase, audioSrc }: { phrase: Phrase; audioSrc: string }) {
  return (
    <div className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-deep)/0.9)] p-3 sm:p-4">
      {phrase.tone && (
        <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[rgb(var(--fp-gold))]">
          {phrase.tone}
        </p>
      )}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <JapaneseReading
            html={phrase.jp}
            romaji={phrase.romaji}
            translation={phrase.id}
            contentClassName="font-mincho text-lg leading-[2.1] text-[rgb(var(--fp-text))] sm:text-xl"
            kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]"
            romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
            translationClassName="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-muted))]"
          />
        </div>
        <PracticalAudioButton src={audioSrc} label="Dengarkan" />
      </div>
      {phrase.note && (
        <JapaneseReading
          html={phrase.note}
          showKana={false}
          showRomaji={false}
          showTranslation={false}
          contentClassName="mt-3 border-t border-[rgb(var(--fp-line)/0.10)] pt-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]"
        />
      )}
    </div>
  );
}

type DialogueLine = Phrase & { speaker: string };

function Dialogue({ title, context, lines, audioPrefix }: { title: string; context: string; lines: DialogueLine[]; audioPrefix: string }) {
  return (
    <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-bold text-[rgb(var(--fp-text))]">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">{context}</p>
        </div>
        <PracticalAudioButton sources={lines.map((_, index) => `${audioPrefix}-${String(index + 1).padStart(2, "0")}.mp3`)} label="Putar semua" />
      </div>
      <div className="space-y-3">
        {lines.map((line, index) => (
          <div key={title + "-" + index} className="grid grid-cols-[74px_minmax(0,1fr)] gap-2 sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-3">
            <span className="pt-1 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))] sm:text-xs" dangerouslySetInnerHTML={{ __html: line.speaker }} />
            <div className="min-w-0 rounded-xl border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-bg)/0.7)] p-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <JapaneseReading
                    html={line.jp}
                    romaji={line.romaji}
                    translation={line.id}
                    contentClassName="font-mincho text-base leading-[2] text-[rgb(var(--fp-text))] sm:text-lg"
                    kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-bright))]"
                    romajiClassName="mt-1 text-[11px] italic text-[rgb(var(--fp-muted))]"
                    translationClassName="mt-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]"
                  />
                </div>
                <PracticalAudioButton src={`${audioPrefix}-${String(index + 1).padStart(2, "0")}.mp3`} label="Putar" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const phrases: { title: string; description: string; items: Phrase[] }[] = [
  {
    title: "A. Reservasi dan check-in",
    description: "Ungkapan untuk menyampaikan reservasi, menyebutkan nama, dan menanyakan waktu layanan hotel.",
    items: [
      { jp: "チェックインをお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Chekkuin o onegaishimasu.", id: "Saya ingin check-in.", tone: "Tamu · check-in" },
      { jp: "<ruby>予約<rt>よやく</rt></ruby>しています。", romaji: "Yoyaku shite imasu.", id: "Saya sudah membuat reservasi.", tone: "Tamu · dengan reservasi" },
      { jp: "<ruby>予約<rt>よやく</rt></ruby>していません。", romaji: "Yoyaku shite imasen.", id: "Saya tidak membuat reservasi.", tone: "Tamu · tanpa reservasi" },
      { jp: "ご<ruby>予約<rt>よやく</rt></ruby>のお<ruby>名前<rt>なまえ</rt></ruby>をお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Goyoyaku no onamae o onegaishimasu.", id: "Boleh tahu nama yang digunakan untuk reservasi?", tone: "Petugas · memastikan nama" },
      { jp: "<ruby>朝食<rt>ちょうしょく</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>からですか。", romaji: "Choushoku wa nanji kara desu ka.", id: "Sarapan mulai pukul berapa?", tone: "Menanyakan fasilitas makan" },
      { jp: "チェックアウトは<ruby>何時<rt>なんじ</rt></ruby>ですか。", romaji: "Chekkuauto wa nanji desu ka.", id: "Check-out pukul berapa?", tone: "Menanyakan waktu check-out" },
    ],
  },
  {
    title: "B. Fasilitas kamar dan layanan hotel",
    description: "Gunakan ungkapan ini untuk menanyakan fasilitas atau meminta bantuan selama menginap.",
    items: [
      { jp: "Wi-Fiのパスワードは<ruby>何<rt>なん</rt></ruby>ですか。", romaji: "Waifai no pasuwaado wa nan desu ka.", id: "Apa kata sandi Wi-Fi-nya?", tone: "Menanyakan akses internet" },
      { jp: "タオルをもう<ruby>一枚<rt>いちまい</rt></ruby>いただけますか。", romaji: "Taoru o mou ichimai itadakemasu ka.", id: "Bolehkah saya meminta satu handuk lagi?", tone: "Meminta perlengkapan tambahan" },
      { jp: "<ruby>部屋<rt>へや</rt></ruby>に<ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>はありますか。", romaji: "Heya ni reizouko wa arimasu ka.", id: "Apakah ada kulkas di kamar?", tone: "Menanyakan fasilitas kamar" },
      { jp: "エレベーターはどこですか。", romaji: "Erebeetaa wa doko desu ka.", id: "Lift ada di mana?", tone: "Mencari fasilitas hotel" },
      { jp: "<ruby>荷物<rt>にもつ</rt></ruby>を<ruby>預<rt>あず</rt></ruby>かっていただけますか。", romaji: "Nimotsu o azukatte itadakemasu ka.", id: "Bisakah saya menitipkan barang bawaan?", tone: "Meminta penitipan bagasi" },
    ],
  },
  {
    title: "C. Menyampaikan masalah di kamar",
    description: "Kalimat sederhana untuk melaporkan fasilitas yang bermasalah dan meminta bantuan petugas.",
    items: [
      { jp: "エアコンが<ruby>動<rt>うご</rt></ruby>きません。", romaji: "Eakon ga ugokimasen.", id: "AC-nya tidak berfungsi.", tone: "Melaporkan kerusakan" },
      { jp: "シャワーのお<ruby>湯<rt>ゆ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ません。", romaji: "Shawaa no oyu ga demasen.", id: "Air panas di shower tidak keluar.", tone: "Masalah air panas" },
      { jp: "<ruby>隣<rt>となり</rt></ruby>の<ruby>部屋<rt>へや</rt></ruby>が<ruby>少<rt>すこ</rt></ruby>しうるさいです。", romaji: "Tonari no heya ga sukoshi urusai desu.", id: "Kamar sebelah agak berisik.", tone: "Menyampaikan gangguan" },
      { jp: "<ruby>部屋<rt>へや</rt></ruby>を<ruby>変<rt>か</rt></ruby>えていただけますか。", romaji: "Heya o kaete itadakemasu ka.", id: "Bisakah saya pindah kamar?", tone: "Meminta solusi" },
      { jp: "<ruby>部屋<rt>へや</rt></ruby>の<ruby>鍵<rt>かぎ</rt></ruby>をなくしてしまいました。", romaji: "Heya no kagi o nakushite shimaimashita.", id: "Saya kehilangan kunci kamar.", tone: "Melaporkan masalah kunci" },
      { jp: "すぐに<ruby>確認<rt>かくにん</rt></ruby>いたします。", romaji: "Sugu ni kakunin itashimasu.", id: "Kami akan segera memeriksanya.", tone: "Petugas · menanggapi keluhan" },
    ],
  },
  {
    title: "D. Check-out dan mengurus bagasi",
    description: "Ungkapan untuk menyelesaikan pembayaran, meminta bukti pembayaran, dan mengatur perjalanan setelah menginap.",
    items: [
      { jp: "チェックアウトをお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Chekkuauto o onegaishimasu.", id: "Saya ingin check-out.", tone: "Menyelesaikan masa menginap" },
      { jp: "<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>をいただけますか。", romaji: "Ryoushuusho o itadakemasu ka.", id: "Bolehkah saya meminta kuitansi?", tone: "Meminta bukti pembayaran" },
      { jp: "<ruby>別々<rt>べつべつ</rt></ruby>に<ruby>払<rt>はら</rt></ruby>えますか。", romaji: "Betsubetsu ni haraemasu ka.", id: "Bisakah kami membayar secara terpisah?", tone: "Pembayaran terpisah" },
      { jp: "タクシーを<ruby>呼<rt>よ</rt></ruby>んでいただけますか。", romaji: "Takushii o yonde itadakemasu ka.", id: "Bisakah Anda memanggilkan taksi?", tone: "Meminta bantuan transportasi" },
      { jp: "お<ruby>世話<rt>せわ</rt></ruby>になりました。", romaji: "Osewa ni narimashita.", id: "Terima kasih atas pelayanan dan bantuannya selama saya menginap.", tone: "Ucapan saat akan pergi", note: "Ungkapan sopan untuk menyampaikan terima kasih atas bantuan atau pelayanan yang diterima." },
    ],
  },
];

const dialogues: { title: string; context: string; lines: DialogueLine[] }[] = [
  {
    title: "Percakapan 1 · Check-in dengan reservasi",
    context: "Kamu tiba di hotel dan ingin melakukan check-in menggunakan nama reservasi.",
    lines: [
      { speaker: "フロント", jp: "いらっしゃいませ。ご<ruby>予約<rt>よやく</rt></ruby>のお<ruby>名前<rt>なまえ</rt></ruby>をお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Irasshaimase. Goyoyaku no onamae o onegaishimasu.", id: "Selamat datang. Boleh tahu nama yang digunakan untuk reservasi?" },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "<ruby>田中<rt>たなか</rt></ruby>です。<ruby>予約<rt>よやく</rt></ruby>しています。", romaji: "Tanaka desu. Yoyaku shite imasu.", id: "Atas nama Tanaka. Saya sudah membuat reservasi." },
      { speaker: "フロント", jp: "ありがとうございます。こちらが<ruby>部屋<rt>へや</rt></ruby>のカードキーです。", romaji: "Arigatou gozaimasu. Kochira ga heya no kaado kii desu.", id: "Terima kasih. Ini kartu kunci kamar Anda." },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "<ruby>朝食<rt>ちょうしょく</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>からですか。", romaji: "Choushoku wa nanji kara desu ka.", id: "Sarapan mulai pukul berapa?" },
      { speaker: "フロント", jp: "<ruby>朝<rt>あさ</rt></ruby><ruby>七時<rt>しちじ</rt></ruby>からです。", romaji: "Asa shichi-ji kara desu.", id: "Mulai pukul tujuh pagi." },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "わかりました。ありがとうございます。", romaji: "Wakarimashita. Arigatou gozaimasu.", id: "Baik, saya mengerti. Terima kasih." },
    ],
  },
  {
    title: "Percakapan 2 · Melaporkan masalah kamar",
    context: "Setelah masuk kamar, kamu mendapati AC tidak berfungsi dan menghubungi petugas hotel.",
    lines: [
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "すみません。エアコンが<ruby>動<rt>うご</rt></ruby>きません。", romaji: "Sumimasen. Eakon ga ugokimasen.", id: "Permisi. AC-nya tidak berfungsi." },
      { speaker: "フロント", jp: "ご<ruby>不便<rt>ふべん</rt></ruby>をおかけして<ruby>申<rt>もう</rt></ruby>し<ruby>訳<rt>わけ</rt></ruby>ございません。すぐに<ruby>確認<rt>かくにん</rt></ruby>いたします。", romaji: "Gofuben o okake shite moushiwake gozaimasen. Sugu ni kakunin itashimasu.", id: "Mohon maaf atas ketidaknyamanannya. Kami akan segera memeriksanya." },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "もし<ruby>直<rt>なお</rt></ruby>らない<ruby>場合<rt>ばあい</rt></ruby>、<ruby>部屋<rt>へや</rt></ruby>を<ruby>変<rt>か</rt></ruby>えていただけますか。", romaji: "Moshi naoranai baai, heya o kaete itadakemasu ka.", id: "Jika tidak bisa diperbaiki, bisakah saya pindah kamar?" },
      { speaker: "フロント", jp: "はい。<ruby>別<rt>べつ</rt></ruby>のお<ruby>部屋<rt>へや</rt></ruby>をご<ruby>用意<rt>ようい</rt></ruby>いたします。", romaji: "Hai. Betsu no oheya o go-youi itashimasu.", id: "Baik. Kami akan menyiapkan kamar lain." },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "ありがとうございます。", romaji: "Arigatou gozaimasu.", id: "Terima kasih." },
    ],
  },
  {
    title: "Percakapan 3 · Check-out dan meminta kuitansi",
    context: "Kamu sudah selesai menginap dan ingin menyelesaikan pembayaran sebelum pergi.",
    lines: [
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "チェックアウトをお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Chekkuauto o onegaishimasu.", id: "Saya ingin check-out." },
      { speaker: "フロント", jp: "かしこまりました。お<ruby>支払<rt>しはら</rt></ruby>いはカードですか、<ruby>現金<rt>げんきん</rt></ruby>ですか。", romaji: "Kashikomarimashita. Oshiharai wa kaado desu ka, genkin desu ka.", id: "Baik. Pembayarannya dengan kartu atau uang tunai?" },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "カードでお<ruby>願<rt>ねが</rt></ruby>いします。<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>もいただけますか。", romaji: "Kaado de onegaishimasu. Ryoushuusho mo itadakemasu ka.", id: "Dengan kartu, ya. Bolehkah saya meminta kuitansinya juga?" },
      { speaker: "フロント", jp: "もちろんです。こちらが<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>です。", romaji: "Mochiron desu. Kochira ga ryoushuusho desu.", id: "Tentu. Ini kuitansinya." },
      { speaker: "お<ruby>客様<rt>きゃくさま</rt></ruby>", jp: "お<ruby>世話<rt>せわ</rt></ruby>になりました。", romaji: "Osewa ni narimashita.", id: "Terima kasih atas pelayanan dan bantuannya selama saya menginap." },
    ],
  },
];

const practicalCategory = practicalVocabData.find((category) => category.id === "hotel-akomodasi")!;
const vocabulary = practicalCategory.vocab;

const quiz = [
  {
    question: "Kamu sudah memesan kamar dan tiba di hotel. Petugas meminta nama reservasi. Apa jawaban yang sesuai?",
    options: [
      { label: "<ruby>田中<rt>たなか</rt></ruby>です。<ruby>予約<rt>よやく</rt></ruby>しています。", correct: true, feedback: "Benar. Kamu menyebutkan nama dan memberi tahu bahwa sudah memiliki reservasi." },
      { label: "<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>をいただけますか。", correct: false, feedback: "Kalimat ini digunakan untuk meminta kuitansi, biasanya saat check-out." },
      { label: "<ruby>部屋<rt>へや</rt></ruby>を<ruby>変<rt>か</rt></ruby>えていただけますか。", correct: false, feedback: "Kalimat ini digunakan untuk meminta pindah kamar." },
    ],
  },
  {
    question: "AC kamar tidak berfungsi. Bagaimana cara menyampaikan masalah itu kepada petugas hotel?",
    options: [
      { label: "<ruby>朝食<rt>ちょうしょく</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>からですか。", correct: false, feedback: "Kalimat ini menanyakan waktu mulai sarapan." },
      { label: "エアコンが<ruby>動<rt>うご</rt></ruby>きません。", correct: true, feedback: "Tepat. Kalimat ini menyampaikan bahwa AC tidak berfungsi." },
      { label: "チェックアウトをお<ruby>願<rt>ねが</rt></ruby>いします。", correct: false, feedback: "Kalimat ini digunakan untuk meminta check-out." },
    ],
  },
  {
    question: "Kamu ingin meminta kuitansi setelah menyelesaikan pembayaran. Ungkapan mana yang tepat?",
    options: [
      { label: "<ruby>荷物<rt>にもつ</rt></ruby>を<ruby>預<rt>あず</rt></ruby>かっていただけますか。", correct: false, feedback: "Kalimat ini meminta petugas untuk menyimpan bagasi." },
      { label: "タオルをもう<ruby>一枚<rt>いちまい</rt></ruby>いただけますか。", correct: false, feedback: "Kalimat ini meminta satu handuk tambahan." },
      { label: "<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>をいただけますか。", correct: true, feedback: "Benar. <ruby>領収書<rt>りょうしゅうしょ</rt></ruby> berarti kuitansi atau bukti pembayaran." },
    ],
  },
];

const simulation = [
  {
    prompt: "Kamu baru tiba di hotel. Petugas menyambutmu dan bertanya:",
    japanese: "ご<ruby>予約<rt>よやく</rt></ruby>のお<ruby>名前<rt>なまえ</rt></ruby>をお<ruby>願<rt>ねが</rt></ruby>いします。",
    romaji: "Goyoyaku no onamae o onegaishimasu.",
    translation: "Boleh tahu nama yang digunakan untuk reservasi?",
    task: "Jawab bahwa namamu Tanaka dan kamu sudah membuat reservasi.",
    options: [
      { label: "<ruby>田中<rt>たなか</rt></ruby>です。<ruby>予約<rt>よやく</rt></ruby>しています。", correct: true, feedback: "Tepat. Kamu memberikan nama dan mengonfirmasi reservasi." },
      { label: "<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>をいただけますか。", correct: false, feedback: "Kalimat ini digunakan untuk meminta kuitansi." },
      { label: "エアコンが<ruby>動<rt>うご</rt></ruby>きません。", correct: false, feedback: "Kalimat ini melaporkan AC yang tidak berfungsi." },
    ],
  },
  {
    prompt: "Kamu berada di kamar dan AC tidak berfungsi. Petugas bertanya:",
    japanese: "どうされましたか。",
    romaji: "Dou saremashita ka.",
    translation: "Ada masalah apa?",
    task: "Jelaskan bahwa AC tidak berfungsi.",
    options: [
      { label: "エアコンが<ruby>動<rt>うご</rt></ruby>きません。", correct: true, feedback: "Benar. Kamu menjelaskan masalah pada AC." },
      { label: "<ruby>朝食<rt>ちょうしょく</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>からですか。", correct: false, feedback: "Kalimat ini menanyakan waktu mulai sarapan." },
      { label: "お<ruby>世話<rt>せわ</rt></ruby>になりました。", correct: false, feedback: "Ungkapan ini merupakan ucapan terima kasih saat akan pergi." },
    ],
  },
  {
    prompt: "Kamu sudah selesai menginap dan akan meninggalkan hotel. Petugas bertanya:",
    japanese: "ほかにお<ruby>手伝<rt>てつだ</rt></ruby>いできることはありますか。",
    romaji: "Hoka ni otetsudai dekiru koto wa arimasu ka.",
    translation: "Apakah ada hal lain yang bisa kami bantu?",
    task: "Minta kuitansi untuk pembayaranmu.",
    options: [
      { label: "<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>をいただけますか。", correct: true, feedback: "Tepat. Kamu meminta kuitansi setelah pembayaran." },
      { label: "<ruby>部屋<rt>へや</rt></ruby>に<ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>はありますか。", correct: false, feedback: "Kalimat ini menanyakan apakah kamar memiliki kulkas." },
      { label: "タオルをもう<ruby>一枚<rt>いちまい</rt></ruby>いただけますか。", correct: false, feedback: "Kalimat ini meminta handuk tambahan." },
    ],
  },
];

export default function HotelAkomodasiPage() {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [simulationStep, setSimulationStep] = useState(0);
  const [simulationAnswer, setSimulationAnswer] = useState<number | null>(null);

  const answerQuiz = (questionIndex: number, optionIndex: number) => {
    const nextAnswers = { ...quizAnswers, [questionIndex]: optionIndex };
    setQuizAnswers(nextAnswers);

    if (
      Object.keys(nextAnswers).length >= quiz.length &&
      simulationStep === simulation.length - 1 &&
      simulationAnswer !== null
    ) {
      completePracticalCategory("hotel-akomodasi");
    }
  };

  const answerSimulation = (optionIndex: number) => {
    setSimulationAnswer(optionIndex);

    if (
      Object.keys(quizAnswers).length >= quiz.length &&
      simulationStep === simulation.length - 1
    ) {
      completePracticalCategory("hotel-akomodasi");
    }
  };

  const resetSimulation = () => {
    setSimulationStep(0);
    setSimulationAnswer(null);
  };

  const currentSimulation = simulation[simulationStep];

  return (
    <div className="fude-practical-page relative mx-auto max-w-5xl space-y-7 pb-12">
      <Link href="/ungkapan-praktis" className="inline-flex items-center gap-2 text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]">
        <ArrowLeft size={15} /> Kembali ke kategori
      </Link>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-7" style={{ backgroundImage: "radial-gradient(circle at 88% 12%, rgb(var(--fp-accent) / 0.16), transparent 36%), radial-gradient(circle at 8% 110%, rgb(var(--fp-gold-bright) / 0.09), transparent 42%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 68%)" }}>
        <span aria-hidden="true" className="pointer-events-none absolute -top-3 right-4 select-none font-serif text-[104px] leading-none text-[rgb(var(--fp-gold)/0.10)]">話</span>
        <div className="relative">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">KATEGORI 09 · MATERI 1</p>
        <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">Hotel dan Akomodasi</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          Pelajari cara melakukan check-in, menanyakan fasilitas, meminta bantuan saat ada masalah di kamar,
          dan menyelesaikan check-out dengan ungkapan yang sopan.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-bold">
          <span className="rounded-full border border-[rgb(var(--fp-success-border)/0.4)] bg-[#269B70]/10 px-3 py-1 text-[rgb(var(--fp-success))]">Dasar · A1–A2</span>
          <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">3 dialog</span>
          <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] px-3 py-1 text-[rgb(var(--fp-muted))]">8 kosakata inti</span>
        </div>
              </div>
      </header>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[rgb(var(--fp-gold-bright))]">
          <Sparkles size={17} />
          <h2 className="text-sm font-bold">Target belajar</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          Setelah materi ini, kamu diharapkan bisa melakukan check-in dan check-out,
          menanyakan fasilitas hotel, meminta bantuan untuk masalah kamar, serta mengurus bagasi dan kuitansi.
        </p>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[rgb(var(--fp-text))]">Ungkapan penting</h2>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Pelajari ungkapan yang bisa digunakan oleh tamu maupun petugas hotel.</p>
        </div>
        {phrases.map((group, groupIndex) => (
          <div key={group.title} className="space-y-3">
            <div>
              <h3 className="font-bold text-[rgb(var(--fp-gold-bright))]">{group.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">{group.description}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {group.items.map((phrase, index) => (
                <PhraseCard key={group.title + "-" + index} phrase={phrase} audioSrc={`/audio/praktis/${practicalCategory.id}-phrase-${String(groupIndex + 1).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}.mp3`} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[rgb(var(--fp-text))]">Contoh percakapan</h2>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Dialog orisinal Fude tentang check-in, masalah kamar, dan check-out.</p>
        </div>
        {dialogues.map((dialogue, dialogueIndex) => (
          <Dialogue key={dialogue.title} {...dialogue} audioPrefix={`/audio/praktis/${practicalCategory.id}-dialogue-${String(dialogueIndex + 1).padStart(2, "0")}`} />
        ))}
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Kebiasaan dan tips saat menginap</h2>
        </div>
        <ul className="mt-3 space-y-3 text-sm leading-relaxed text-[rgb(var(--fp-muted))] furigana-inline">
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Siapkan nama reservasi.</span> Saat check-in, petugas biasanya akan meminta nama pemesan. Jika reservasi dibuat oleh orang lain, sebutkan nama yang tercantum pada pemesanan.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Perhatikan jam layanan.</span> Jam sarapan dan check-out berbeda di setiap penginapan. Periksa informasi hotel atau tanyakan langsung kepada petugas.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Tanyakan layanan penitipan bagasi.</span> Sebagian hotel dapat menyimpan barang sebelum check-in atau setelah check-out, tetapi kebijakan dan waktunya berbeda-beda.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Laporkan masalah kamar kepada resepsionis.</span> Jelaskan fasilitas yang bermasalah dan nomor kamar. Petugas dapat membantu memeriksa atau menawarkan solusi sesuai kondisi hotel.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Simpan bukti pembayaran.</span> Jika memerlukan kuitansi, minta <ruby>領収書<rt>りょうしゅうしょ</rt></ruby> saat pembayaran atau check-out. Pastikan nama dan informasi yang tercetak sudah sesuai kebutuhan.</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Kosakata inti</h2>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {vocabulary.map((item) => (
            <div key={item.word} className="flex items-center justify-between gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] p-3">
              <div className="min-w-0">
                <p className="font-mincho text-lg text-[rgb(var(--fp-text))]" dangerouslySetInnerHTML={{ __html: item.word }} />
                <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-muted))]">{item.reading} · {item.romaji}</p>
              </div>
              <p className="text-right text-xs text-[rgb(var(--fp-muted))]">{item.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[rgb(var(--fp-text))]">Latihan memilih ungkapan</h2>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Pilih jawaban yang paling sesuai dengan situasi. Pembahasan muncul setelah kamu memilih.</p>
        </div>
        {quiz.map((item, questionIndex) => {
          const selected = quizAnswers[questionIndex];
          return (
            <div key={questionIndex} className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
              <div className="text-sm font-semibold leading-relaxed text-[rgb(var(--fp-text))]">
                  {questionIndex + 1}. <JapaneseReading html={item.question} showKana={false} showRomaji={false} showTranslation={false} contentClassName="text-sm font-semibold leading-relaxed text-[rgb(var(--fp-text))]" />
                </div>
              <div className="mt-3 grid gap-2">
                {item.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const showResult = selected !== undefined;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      onClick={() => answerQuiz(questionIndex, optionIndex)}
                      className={"rounded-xl border px-3 py-3 text-left text-sm transition-colors " + (
                        showResult && isSelected
                          ? option.correct ? "border-[rgb(var(--fp-success-border)/0.75)] bg-[#269B70]/10 text-[rgb(var(--fp-success))]" : "border-[rgb(var(--fp-accent)/0.7)] bg-[#C93438]/10 text-[rgb(var(--fp-accent))]"
                          : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-gold)/0.6)]"
                      )}
                    >
                      <JapaneseReading
                        html={option.label}
                        showKana={false}
                        showRomaji={false}
                        showTranslation={false}
                        contentClassName="font-mincho text-base leading-relaxed text-inherit"
                      />
                    </button>
                  );
                })}
              </div>
              {selected !== undefined && (
                <JapaneseReading
                  html={item.options[selected].feedback}
                  showKana={false}
                  showRomaji={false}
                  showTranslation={false}
                  contentClassName={"mt-3 text-xs leading-relaxed " + (item.options[selected].correct ? "text-[rgb(var(--fp-success))]" : "text-[rgb(var(--fp-accent))]")}
                />
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => setQuizAnswers({})}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-muted))] transition-colors hover:border-[rgb(var(--fp-gold)/0.5)] hover:text-[rgb(var(--fp-text))]"
        >
          <RotateCcw size={14} /> Ulangi latihan
        </button>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.32)] bg-gradient-to-br from-[rgb(var(--fp-card-raised))] to-[rgb(var(--fp-card-deep))] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <MessagesSquare size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Simulasi percakapan</h2>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
          Hadapi tiga situasi selama menginap. Pilih respons yang sesuai agar komunikasi dengan petugas hotel berjalan lancar.
        </p>

        <div className="mt-4 rounded-xl border border-[rgb(var(--fp-gold-dark)/0.5)] bg-[rgb(var(--fp-bg)/0.7)] p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[rgb(var(--fp-gold))]">LANGKAH {simulationStep + 1} DARI {simulation.length}</p>
          <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-text))]">{currentSimulation.prompt}</p>
          <div className="mt-3 rounded-lg border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] p-3">
            <JapaneseReading
              html={currentSimulation.japanese}
              romaji={currentSimulation.romaji}
              translation={currentSimulation.translation}
              contentClassName="font-mincho text-base leading-[2] text-[rgb(var(--fp-text))]"
              kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-bright))]"
              romajiClassName="mt-1 text-[11px] italic text-[rgb(var(--fp-muted))]"
              translationClassName="mt-2 text-xs text-[rgb(var(--fp-muted))]"
            />
          </div>
          <p className="mt-3 text-xs font-semibold text-[rgb(var(--fp-gold-bright))]">{currentSimulation.task}</p>
          <div className="mt-3 grid gap-2">
            {currentSimulation.options.map((option, index) => (
              <button
                key={index}
                type="button"
                disabled={simulationAnswer !== null}
                onClick={() => answerSimulation(index)}
                className={"rounded-xl border px-3 py-3 text-left text-sm transition-colors " + (
                  simulationAnswer === index
                    ? option.correct
                      ? "border-[rgb(var(--fp-success-border)/0.75)] bg-[#269B70]/10 text-[rgb(var(--fp-success))]"
                      : "border-[rgb(var(--fp-accent)/0.7)] bg-[#C93438]/10 text-[rgb(var(--fp-accent))]"
                    : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card))] text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-gold)/0.6)] disabled:opacity-60"
                )}
              >
                <JapaneseReading
                  html={option.label}
                  showKana={false}
                  showRomaji={false}
                  showTranslation={false}
                  contentClassName="font-mincho text-base leading-relaxed text-inherit"
                />
              </button>
            ))}
          </div>
          {simulationAnswer !== null && (
            <div className="mt-3 rounded-lg bg-[rgb(var(--fp-card))] p-3">
              <p className={"text-xs leading-relaxed " + (currentSimulation.options[simulationAnswer].correct ? "text-[rgb(var(--fp-success))]" : "text-[rgb(var(--fp-accent))]")}>
                {currentSimulation.options[simulationAnswer].feedback}
              </p>
              <div className="mt-3 flex justify-end">
                {simulationStep < simulation.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => { setSimulationStep((step) => step + 1); setSimulationAnswer(null); }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[rgb(var(--fp-gold))] px-3 py-2 text-xs font-bold text-[rgb(var(--fp-bg))] hover:bg-[rgb(var(--fp-gold-bright))]"
                  >
                    Lanjut <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetSimulation}
                    className="inline-flex items-center gap-2 rounded-lg bg-[rgb(var(--fp-gold))] px-3 py-2 text-xs font-bold text-[rgb(var(--fp-bg))] hover:bg-[rgb(var(--fp-gold-bright))]"
                  >
                    <RotateCcw size={14} /> Ulangi simulasi
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.32)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Lanjutkan latihan</h2>
          <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
            Kosakata kategori ini juga tersedia di modul Kosakata dan Flashcard. Cerita terkait bisa dibaca kembali di Latihan Baca.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/kosakata?category=${practicalCategory.id}`}
            className="rounded-xl border border-[rgb(var(--fp-gold)/0.40)] bg-[rgb(var(--fp-gold)/0.12)] px-3 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-gold)/0.22)]"
          >
            Buka Kosakata
          </Link>
          <Link
            href={`/flashcard?category=${practicalCategory.id}`}
            className="rounded-xl border border-[rgb(var(--fp-gold)/0.40)] bg-[rgb(var(--fp-gold)/0.12)] px-3 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] transition-colors hover:bg-[rgb(var(--fp-gold)/0.22)]"
          >
            Latihan Flashcard
          </Link>
          {practicalCategory.relatedStories.length > 0 ? (
            practicalCategory.relatedStories.map((story) => (
              <Link
                key={story.id}
                href={`/baca?story=${story.id}`}
                className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-3 py-2 text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:border-[rgb(var(--fp-gold)/0.40)] hover:text-[rgb(var(--fp-text))]"
              >
                Baca: {story.title}
              </Link>
            ))
          ) : (
            <Link
              href="/baca"
              className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] px-3 py-2 text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:border-[rgb(var(--fp-gold)/0.40)] hover:text-[rgb(var(--fp-text))]"
            >
              Buka Latihan Baca
            </Link>
          )}
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-[rgb(var(--fp-line)/0.10)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/ungkapan-praktis" className="text-xs font-semibold text-[rgb(var(--fp-muted))] transition-colors hover:text-[rgb(var(--fp-text))]">
          <ArrowLeft className="mr-1 inline" size={14} /> Daftar kategori
        </Link>
        <p className="text-xs text-[rgb(var(--fp-dim))]">Seluruh 10 kategori Ungkapan Praktis sudah tersedia.</p>
      </div>
    </div>
  );
}
