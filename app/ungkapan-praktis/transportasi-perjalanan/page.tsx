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
    title: "A. Membeli tiket dan menggunakan kartu IC",
    description: "Ungkapan untuk membeli tiket, memilih perjalanan satu arah atau pulang-pergi, serta menggunakan kartu transportasi.",
    items: [
      { jp: "<ruby>京都<rt>きょうと</rt></ruby>までの<ruby>切符<rt>きっぷ</rt></ruby>を<ruby>一枚<rt>いちまい</rt></ruby>お<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Kyouto made no kippu o ichimai onegaishimasu.", id: "Tolong satu tiket sampai Kyoto.", tone: "Membeli tiket" },
      { jp: "<ruby>片道<rt>かたみち</rt></ruby>でお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Katamichi de onegaishimasu.", id: "Untuk sekali jalan, ya.", tone: "Tiket satu arah" },
      { jp: "<ruby>往復<rt>おうふく</rt></ruby>でお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Oufuku de onegaishimasu.", id: "Untuk pulang-pergi, ya.", tone: "Tiket pulang-pergi" },
      { jp: "<ruby>交通系<rt>こうつうけい</rt></ruby>ICカードは<ruby>使<rt>つか</rt></ruby>えますか。", romaji: "Koutsuukei ai shii kaado wa tsukaemasu ka.", id: "Apakah kartu IC transportasi bisa digunakan?", tone: "Menanyakan pembayaran" },
      { jp: "チャージをお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Chaaji o onegaishimasu.", id: "Tolong isi saldo kartu saya.", tone: "Mengisi saldo kartu", note: "チャージ berarti menambahkan saldo ke kartu transportasi atau kartu prabayar." },
    ],
  },
  {
    title: "B. Mencari peron dan berpindah kereta",
    description: "Gunakan ungkapan ini untuk memastikan jalur, arah kereta, dan stasiun tempat harus berganti kereta.",
    items: [
      { jp: "<ruby>改札口<rt>かいさつぐち</rt></ruby>はどこですか。", romaji: "Kaisatsuguchi wa doko desu ka.", id: "Pintu pemeriksaan tiket ada di mana?", tone: "Mencari gerbang tiket" },
      { jp: "<ruby>何番線<rt>なんばんせん</rt></ruby>から<ruby>出<rt>で</rt></ruby>ますか。", romaji: "Nanbansen kara demasu ka.", id: "Berangkat dari peron nomor berapa?", tone: "Menanyakan peron" },
      { jp: "この<ruby>電車<rt>でんしゃ</rt></ruby>は<ruby>新宿<rt>しんじゅく</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか。", romaji: "Kono densha wa Shinjuku ni ikimasu ka.", id: "Apakah kereta ini menuju Shinjuku?", tone: "Memastikan arah kereta" },
      { jp: "どこで<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えればいいですか。", romaji: "Doko de norikaereba ii desu ka.", id: "Di mana saya harus pindah kereta?", tone: "Menanyakan tempat transit" },
      { jp: "<ruby>次<rt>つぎ</rt></ruby>の<ruby>駅<rt>えき</rt></ruby>で<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えます。", romaji: "Tsugi no eki de norikaemasu.", id: "Saya akan pindah kereta di stasiun berikutnya.", tone: "Menjelaskan rencana transit" },
      { jp: "ここで<ruby>降<rt>お</rt></ruby>りればいいですか。", romaji: "Koko de orireba ii desu ka.", id: "Apakah saya harus turun di sini?", tone: "Memastikan stasiun tujuan" },
    ],
  },
  {
    title: "C. Naik bus dan mencari halte",
    description: "Ungkapan untuk memastikan rute bus, waktu kedatangan, dan cara membayar ongkos.",
    items: [
      { jp: "バス<ruby>停<rt>てい</rt></ruby>はどこですか。", romaji: "Basutei wa doko desu ka.", id: "Halte bus ada di mana?", tone: "Mencari halte" },
      { jp: "このバスは<ruby>市役所<rt>しやくしょ</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか。", romaji: "Kono basu wa shiyakusho ni ikimasu ka.", id: "Apakah bus ini menuju kantor balai kota?", tone: "Memastikan rute bus" },
      { jp: "<ruby>次<rt>つぎ</rt></ruby>のバスは<ruby>何時<rt>なんじ</rt></ruby>ですか。", romaji: "Tsugi no basu wa nanji desu ka.", id: "Bus berikutnya pukul berapa?", tone: "Menanyakan jadwal bus" },
      { jp: "<ruby>次<rt>つぎ</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります。", romaji: "Tsugi de orimasu.", id: "Saya turun di halte berikutnya.", tone: "Memberi tahu akan turun" },
      { jp: "<ruby>先<rt>さき</rt></ruby>に<ruby>運賃<rt>うんちん</rt></ruby>を<ruby>払<rt>はら</rt></ruby>いますか。", romaji: "Saki ni unchin o haraimasu ka.", id: "Apakah ongkos dibayar terlebih dahulu?", tone: "Menanyakan cara pembayaran" },
    ],
  },
  {
    title: "D. Jadwal, keterlambatan, dan bantuan",
    description: "Ungkapan untuk menanyakan waktu perjalanan dan meminta bantuan saat mengalami kendala.",
    items: [
      { jp: "<ruby>何時<rt>なんじ</rt></ruby>に<ruby>出発<rt>しゅっぱつ</rt></ruby>しますか。", romaji: "Nanji ni shuppatsu shimasu ka.", id: "Berangkat pukul berapa?", tone: "Menanyakan waktu keberangkatan" },
      { jp: "<ruby>何時<rt>なんじ</rt></ruby>に<ruby>着<rt>つ</rt></ruby>きますか。", romaji: "Nanji ni tsukimasu ka.", id: "Tiba pukul berapa?", tone: "Menanyakan waktu tiba" },
      { jp: "<ruby>電車<rt>でんしゃ</rt></ruby>が<ruby>遅<rt>おく</rt></ruby>れています。", romaji: "Densha ga okurete imasu.", id: "Kereta sedang mengalami keterlambatan.", tone: "Memberi tahu keterlambatan" },
      { jp: "<ruby>乗<rt>の</rt></ruby>り<ruby>遅<rt>おく</rt></ruby>れました。", romaji: "Noriokuremashita.", id: "Saya ketinggalan kereta atau kendaraan.", tone: "Ketinggalan kendaraan" },
      { jp: "<ruby>忘<rt>わす</rt></ruby>れ<ruby>物<rt>もの</rt></ruby>をしました。", romaji: "Wasuremono o shimashita.", id: "Saya tertinggal barang.", tone: "Melaporkan barang tertinggal" },
      { jp: "<ruby>駅員<rt>えきいん</rt></ruby>さんを<ruby>呼<rt>よ</rt></ruby>んでもらえますか。", romaji: "Ekiin-san o yonde moraemasu ka.", id: "Bisakah Anda memanggil petugas stasiun?", tone: "Meminta bantuan" },
    ],
  },
];

const dialogues: { title: string; context: string; lines: DialogueLine[] }[] = [
  {
    title: "Percakapan 1 · Membeli tiket di loket",
    context: "Kamu ingin membeli tiket sekali jalan menuju Kyoto.",
    lines: [
      { speaker: "<ruby>駅員<rt>えきいん</rt></ruby>", jp: "どちらまでですか。", romaji: "Dochira made desu ka.", id: "Mau pergi sampai mana?" },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "<ruby>京都<rt>きょうと</rt></ruby>までの<ruby>切符<rt>きっぷ</rt></ruby>を<ruby>一枚<rt>いちまい</rt></ruby>お<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Kyouto made no kippu o ichimai onegaishimasu.", id: "Tolong satu tiket sampai Kyoto." },
      { speaker: "<ruby>駅員<rt>えきいん</rt></ruby>", jp: "<ruby>片道<rt>かたみち</rt></ruby>ですか、<ruby>往復<rt>おうふく</rt></ruby>ですか。", romaji: "Katamichi desu ka, oufuku desu ka.", id: "Sekali jalan atau pulang-pergi?" },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "<ruby>片道<rt>かたみち</rt></ruby>でお<ruby>願<rt>ねが</rt></ruby>いします。", romaji: "Katamichi de onegaishimasu.", id: "Sekali jalan, ya." },
      { speaker: "<ruby>駅員<rt>えきいん</rt></ruby>", jp: "かしこまりました。こちらが<ruby>切符<rt>きっぷ</rt></ruby>です。", romaji: "Kashikomarimashita. Kochira ga kippu desu.", id: "Baik. Ini tiketnya." },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "ありがとうございます。", romaji: "Arigatou gozaimasu.", id: "Terima kasih." },
    ],
  },
  {
    title: "Percakapan 2 · Memastikan arah dan tempat transit",
    context: "Kamu berada di stasiun dan ingin memastikan kereta yang harus dinaiki.",
    lines: [
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "すみません、この<ruby>電車<rt>でんしゃ</rt></ruby>は<ruby>新宿<rt>しんじゅく</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか。", romaji: "Sumimasen, kono densha wa Shinjuku ni ikimasu ka.", id: "Permisi, apakah kereta ini menuju Shinjuku?" },
      { speaker: "<ruby>駅員<rt>えきいん</rt></ruby>", jp: "はい、<ruby>行<rt>い</rt></ruby>きます。<ruby>三番線<rt>さんばんせん</rt></ruby>から<ruby>出<rt>で</rt></ruby>ます。", romaji: "Hai, ikimasu. Sanbansen kara demasu.", id: "Ya, menuju ke sana. Kereta berangkat dari peron nomor tiga." },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "どこで<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えればいいですか。", romaji: "Doko de norikaereba ii desu ka.", id: "Di mana saya harus pindah kereta?" },
      { speaker: "<ruby>駅員<rt>えきいん</rt></ruby>", jp: "<ruby>次<rt>つぎ</rt></ruby>の<ruby>駅<rt>えき</rt></ruby>で<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えてください。", romaji: "Tsugi no eki de norikaete kudasai.", id: "Silakan pindah kereta di stasiun berikutnya." },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "わかりました。ありがとうございます。", romaji: "Wakarimashita. Arigatou gozaimasu.", id: "Baik, saya mengerti. Terima kasih." },
    ],
  },
  {
    title: "Percakapan 3 · Memastikan rute dan pembayaran bus",
    context: "Kamu ingin naik bus menuju kantor balai kota dan memastikan cara membayar ongkos.",
    lines: [
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "すみません、このバスは<ruby>市役所<rt>しやくしょ</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか。", romaji: "Sumimasen, kono basu wa shiyakusho ni ikimasu ka.", id: "Permisi, apakah bus ini menuju kantor balai kota?" },
      { speaker: "<ruby>運転手<rt>うんてんしゅ</rt></ruby>", jp: "はい、<ruby>行<rt>い</rt></ruby>きます。<ruby>運賃<rt>うんちん</rt></ruby>は<ruby>先<rt>さき</rt></ruby><ruby>払<rt>ばら</rt></ruby>いです。", romaji: "Hai, ikimasu. Unchin wa sakibarai desu.", id: "Ya, menuju ke sana. Ongkos dibayar di muka." },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "<ruby>交通系<rt>こうつうけい</rt></ruby>ICカードは<ruby>使<rt>つか</rt></ruby>えますか。", romaji: "Koutsuukei ai shii kaado wa tsukaemasu ka.", id: "Apakah kartu IC transportasi bisa digunakan?" },
      { speaker: "<ruby>運転手<rt>うんてんしゅ</rt></ruby>", jp: "はい、<ruby>使<rt>つか</rt></ruby>えます。<ruby>乗<rt>の</rt></ruby>るときにタッチしてください。", romaji: "Hai, tsukaemasu. Noru toki ni tacchi shite kudasai.", id: "Ya, bisa. Silakan tempelkan kartu saat naik." },
      { speaker: "<ruby>客<rt>きゃく</rt></ruby>", jp: "わかりました。ありがとうございます。", romaji: "Wakarimashita. Arigatou gozaimasu.", id: "Baik, saya mengerti. Terima kasih." },
    ],
  },
];

const practicalCategory = practicalVocabData.find((category) => category.id === "transportasi-perjalanan")!;
const vocabulary = practicalCategory.vocab;

const quiz = [
  {
    question: "Kamu sudah menyebutkan tujuan Kyoto. Petugas lalu menanyakan apakah kamu ingin tiket sekali jalan atau pulang-pergi. Apa jawabanmu?",
    options: [
      { label: "<ruby>片道<rt>かたみち</rt></ruby>でお<ruby>願<rt>ねが</rt></ruby>いします。", correct: true, feedback: "Benar. <ruby>片道<rt>かたみち</rt></ruby> berarti perjalanan satu arah atau sekali jalan." },
      { label: "<ruby>往復<rt>おうふく</rt></ruby>でお<ruby>願<rt>ねが</rt></ruby>いします。", correct: false, feedback: "<ruby>往復<rt>おうふく</rt></ruby> berarti perjalanan pulang-pergi." },
      { label: "<ruby>次<rt>つぎ</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります。", correct: false, feedback: "Kalimat ini berarti akan turun di pemberhentian berikutnya." },
    ],
  },
  {
    question: "Kamu tidak tahu di stasiun mana harus berganti kereta. Pertanyaan mana yang tepat?",
    options: [
      { label: "<ruby>何時<rt>なんじ</rt></ruby>に<ruby>着<rt>つ</rt></ruby>きますか。", correct: false, feedback: "Kalimat ini menanyakan pukul berapa kendaraan tiba." },
      { label: "どこで<ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えればいいですか。", correct: true, feedback: "Tepat. Ungkapan ini menanyakan di mana harus melakukan transit." },
      { label: "<ruby>切符<rt>きっぷ</rt></ruby>を<ruby>一枚<rt>いちまい</rt></ruby>お<ruby>願<rt>ねが</rt></ruby>いします。", correct: false, feedback: "Kalimat ini digunakan untuk meminta satu tiket." },
    ],
  },
  {
    question: "Kamu ingin memastikan apakah kartu IC transportasi dapat digunakan. Apa yang kamu tanyakan?",
    options: [
      { label: "<ruby>運賃<rt>うんちん</rt></ruby>は<ruby>先<rt>さき</rt></ruby><ruby>払<rt>ばら</rt></ruby>いですか。", correct: false, feedback: "Kalimat ini menanyakan apakah ongkos dibayar terlebih dahulu." },
      { label: "<ruby>次<rt>つぎ</rt></ruby>のバスは<ruby>何時<rt>なんじ</rt></ruby>ですか。", correct: false, feedback: "Kalimat ini menanyakan jadwal bus berikutnya." },
      { label: "<ruby>交通系<rt>こうつうけい</rt></ruby>ICカードは<ruby>使<rt>つか</rt></ruby>えますか。", correct: true, feedback: "Benar. Ini menanyakan apakah kartu IC transportasi diterima." },
    ],
  },
];

const simulation = [
  {
    prompt: "Kamu berada di loket tiket. Petugas bertanya:",
    japanese: "どちらまでですか。",
    romaji: "Dochira made desu ka.",
    translation: "Mau pergi sampai mana?",
    task: "Katakan bahwa kamu ingin satu tiket sampai Kyoto.",
    options: [
      { label: "<ruby>京都<rt>きょうと</rt></ruby>までの<ruby>切符<rt>きっぷ</rt></ruby>を<ruby>一枚<rt>いちまい</rt></ruby>お<ruby>願<rt>ねが</rt></ruby>いします。", correct: true, feedback: "Tepat. Kamu menyebutkan tujuan dan jumlah tiket yang dibutuhkan." },
      { label: "<ruby>京都<rt>きょうと</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります。", correct: false, feedback: "Kalimat ini berarti kamu turun di Kyoto, bukan meminta tiket." },
      { label: "<ruby>次<rt>つぎ</rt></ruby>のバスは<ruby>何時<rt>なんじ</rt></ruby>ですか。", correct: false, feedback: "Kalimat ini menanyakan jadwal bus berikutnya." },
    ],
  },
  {
    prompt: "Kamu sedang berada di stasiun dan ingin memastikan kereta yang akan dinaiki. Petugas bertanya:",
    japanese: "<ruby>何<rt>なに</rt></ruby>かお<ruby>困<rt>こま</rt></ruby>りですか。",
    romaji: "Nanika okomari desu ka.",
    translation: "Apakah ada yang bisa dibantu?",
    task: "Tanyakan apakah kereta ini menuju Shinjuku.",
    options: [
      { label: "<ruby>新宿<rt>しんじゅく</rt></ruby>までの<ruby>切符<rt>きっぷ</rt></ruby>をお<ruby>願<rt>ねが</rt></ruby>いします。", correct: false, feedback: "Kalimat ini meminta tiket menuju Shinjuku." },
      { label: "この<ruby>電車<rt>でんしゃ</rt></ruby>は<ruby>新宿<rt>しんじゅく</rt></ruby>に<ruby>行<rt>い</rt></ruby>きますか。", correct: true, feedback: "Benar. Kamu memastikan tujuan kereta sebelum naik." },
      { label: "<ruby>次<rt>つぎ</rt></ruby>で<ruby>降<rt>お</rt></ruby>ります。", correct: false, feedback: "Kalimat ini berarti kamu akan turun di pemberhentian berikutnya." },
    ],
  },
  {
    prompt: "Kamu akan naik bus. Sopir memberi tahu:",
    japanese: "<ruby>運賃<rt>うんちん</rt></ruby>は<ruby>先<rt>さき</rt></ruby><ruby>払<rt>ばら</rt></ruby>いです。",
    romaji: "Unchin wa sakibarai desu.",
    translation: "Ongkos dibayar di muka.",
    task: "Tanyakan apakah kartu IC transportasi bisa digunakan.",
    options: [
      { label: "<ruby>交通系<rt>こうつうけい</rt></ruby>ICカードは<ruby>使<rt>つか</rt></ruby>えますか。", correct: true, feedback: "Tepat. Kamu menanyakan apakah pembayaran dengan kartu IC dapat digunakan." },
      { label: "<ruby>何時<rt>なんじ</rt></ruby>に<ruby>着<rt>つ</rt></ruby>きますか。", correct: false, feedback: "Kalimat ini menanyakan waktu tiba." },
      { label: "<ruby>改札口<rt>かいさつぐち</rt></ruby>はどこですか。", correct: false, feedback: "Kalimat ini menanyakan lokasi gerbang tiket di stasiun." },
    ],
  },
];

export default function TransportasiPerjalananPage() {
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
      completePracticalCategory("transportasi-perjalanan");
    }
  };

  const answerSimulation = (optionIndex: number) => {
    setSimulationAnswer(optionIndex);

    if (
      Object.keys(quizAnswers).length >= quiz.length &&
      simulationStep === simulation.length - 1
    ) {
      completePracticalCategory("transportasi-perjalanan");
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
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">KATEGORI 04 · MATERI 1</p>
        <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">Transportasi dan Perjalanan</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          Pelajari cara membeli tiket, mencari peron, berpindah kereta, menggunakan bus,
          memahami jadwal, dan meminta bantuan saat perjalanan.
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
          Setelah materi ini, kamu diharapkan bisa membeli tiket, memastikan arah dan peron,
          menanyakan tempat transit, memahami cara membayar bus, serta menjelaskan kendala perjalanan sederhana.
        </p>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[rgb(var(--fp-text))]">Ungkapan penting</h2>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Pelajari ungkapan dari sisi penumpang maupun petugas transportasi.</p>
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
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Tiga situasi: membeli tiket, memastikan arah kereta, dan naik bus.</p>
        </div>
        {dialogues.map((dialogue, dialogueIndex) => (
          <Dialogue key={dialogue.title} {...dialogue} audioPrefix={`/audio/praktis/${practicalCategory.id}-dialogue-${String(dialogueIndex + 1).padStart(2, "0")}`} />
        ))}
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Kebiasaan dan tips saat bepergian</h2>
        </div>
        <ul className="mt-3 space-y-3 text-sm leading-relaxed text-[rgb(var(--fp-muted))] furigana-inline">
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Periksa tujuan dan arah kereta.</span> Pastikan nama tujuan, jalur, dan arah perjalanan sebelum naik. Kereta yang melewati jalur sama belum tentu menuju tujuan yang kamu inginkan.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Pahami nomor peron.</span> <ruby>番線<rt>ばんせん</rt></ruby> menunjukkan nomor jalur atau peron keberangkatan. Cocokkan informasi di papan petunjuk dengan tiket atau aplikasi perjalanan.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Kartu IC dan saldo.</span> Kartu transportasi prabayar dapat digunakan di banyak jaringan, tetapi tidak semua rute atau operator selalu menerima kartu yang sama. Pastikan saldo cukup sebelum melewati gerbang.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Cara naik bus dapat berbeda.</span> Ada bus yang meminta pembayaran saat naik dan ada yang dibayar saat turun. Perhatikan petunjuk di pintu, mesin, atau informasi dari pengemudi.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Saat terjadi keterlambatan.</span> Dengarkan pengumuman dan periksa informasi keberangkatan berikutnya. Jika bingung, mintalah bantuan petugas dengan すみません.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Barang tertinggal.</span> Segera hubungi petugas stasiun atau operator kendaraan dan jelaskan barang serta rute perjalanan sejelas mungkin.</li>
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
          Hadapi tiga situasi perjalanan. Pilih respons yang sesuai agar perjalananmu berjalan lancar.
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
