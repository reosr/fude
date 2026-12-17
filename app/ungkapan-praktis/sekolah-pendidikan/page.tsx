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
    title: "A. Bertanya dan memahami pelajaran",
    description: "Gunakan ungkapan ini ketika ingin bertanya, meminta penjelasan, atau memastikan bahwa kamu memahami materi.",
    items: [
      { jp: "<ruby>質問<rt>しつもん</rt></ruby>してもいいですか。", romaji: "Shitsumon shite mo ii desu ka.", id: "Bolehkah saya bertanya?", tone: "Meminta izin bertanya" },
      { jp: "これはどういう<ruby>意味<rt>いみ</rt></ruby>ですか。", romaji: "Kore wa dou iu imi desu ka.", id: "Apa arti dari ini?", tone: "Menanyakan arti" },
      { jp: "ここがよくわかりません。", romaji: "Koko ga yoku wakarimasen.", id: "Saya belum begitu memahami bagian ini.", tone: "Menyampaikan kesulitan" },
      { jp: "もう<ruby>一度<rt>いちど</rt></ruby><ruby>説明<rt>せつめい</rt></ruby>していただけますか。", romaji: "Mou ichido setsumei shite itadakemasu ka.", id: "Bisakah Anda menjelaskannya sekali lagi?", tone: "Meminta penjelasan ulang" },
      { jp: "もう<ruby>少<rt>すこ</rt></ruby>しゆっくり<ruby>話<rt>はな</rt></ruby>してください。", romaji: "Mou sukoshi yukkuri hanashite kudasai.", id: "Tolong bicara sedikit lebih pelan.", tone: "Meminta penjelasan lebih pelan" },
      { jp: "<ruby>授業<rt>じゅぎょう</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>に<ruby>始<rt>はじ</rt></ruby>まりますか。", romaji: "Jugyou wa nanji ni hajimarimasu ka.", id: "Pelajaran dimulai pukul berapa?", tone: "Menanyakan jadwal kelas" },
    ],
  },
  {
    title: "B. Meminta izin dan keperluan di kelas",
    description: "Ungkapan untuk meminta izin kepada guru dan menyampaikan hal yang berkaitan dengan perlengkapan belajar.",
    items: [
      { jp: "トイレに<ruby>行<rt>い</rt></ruby>ってもいいですか。", romaji: "Toire ni itte mo ii desu ka.", id: "Bolehkah saya pergi ke toilet?", tone: "Meminta izin" },
      { jp: "<ruby>窓<rt>まど</rt></ruby>を<ruby>開<rt>あ</rt></ruby>けてもいいですか。", romaji: "Mado o akete mo ii desu ka.", id: "Bolehkah saya membuka jendela?", tone: "Meminta izin" },
      { jp: "すみません、<ruby>教科書<rt>きょうかしょ</rt></ruby>を<ruby>忘<rt>わす</rt></ruby>れました。", romaji: "Sumimasen, kyoukasho o wasuremashita.", id: "Maaf, saya lupa membawa buku pelajaran.", tone: "Menjelaskan perlengkapan tertinggal" },
      { jp: "<ruby>宿題<rt>しゅくだい</rt></ruby>を<ruby>忘<rt>わす</rt></ruby>れてしまいました。", romaji: "Shukudai o wasurete shimaimashita.", id: "Saya lupa mengerjakan atau membawa PR.", tone: "Mengakui kelalaian", note: "Konteksnya menentukan apakah maksudnya lupa mengerjakan atau lupa membawa tugas." },
      { jp: "ノートを<ruby>見<rt>み</rt></ruby>せてもらえますか。", romaji: "Nooto o misete moraemasu ka.", id: "Bolehkah saya melihat catatanmu?", tone: "Meminta bantuan teman" },
    ],
  },
  {
    title: "C. Tugas, laporan, dan ujian",
    description: "Pahami ungkapan untuk menanyakan tenggat, menyerahkan tugas, dan meminta tambahan waktu dengan sopan.",
    items: [
      { jp: "<ruby>宿題<rt>しゅくだい</rt></ruby>はいつまでに<ruby>出<rt>だ</rt></ruby>せばいいですか。", romaji: "Shukudai wa itsu made ni daseba ii desu ka.", id: "PR harus dikumpulkan paling lambat kapan?", tone: "Menanyakan tenggat" },
      { jp: "レポートの<ruby>締<rt>し</rt></ruby>め<ruby>切<rt>き</rt></ruby>りはいつですか。", romaji: "Repooto no shimekiri wa itsu desu ka.", id: "Kapan batas pengumpulan laporan?", tone: "Menanyakan deadline laporan" },
      { jp: "ここに<ruby>名前<rt>なまえ</rt></ruby>を<ruby>書<rt>か</rt></ruby>いてください。", romaji: "Koko ni namae o kaite kudasai.", id: "Tolong tulis nama di sini.", tone: "Instruksi guru" },
      { jp: "レポートを<ruby>提出<rt>ていしゅつ</rt></ruby>しました。", romaji: "Repooto o teishutsu shimashita.", id: "Saya sudah mengumpulkan laporan.", tone: "Mengonfirmasi pengumpulan" },
      { jp: "もう<ruby>少<rt>すこ</rt></ruby>し<ruby>時間<rt>じかん</rt></ruby>をいただけますか。", romaji: "Mou sukoshi jikan o itadakemasu ka.", id: "Bisakah saya diberi sedikit tambahan waktu?", tone: "Meminta perpanjangan waktu" },
      { jp: "テストは<ruby>何時<rt>なんじ</rt></ruby>からですか。", romaji: "Tesuto wa nanji kara desu ka.", id: "Ujian dimulai pukul berapa?", tone: "Menanyakan jadwal ujian" },
    ],
  },
  {
    title: "D. Belajar dan bekerja dalam kelompok",
    description: "Ungkapan untuk mengajak teman belajar, membagi tugas, dan mempersiapkan presentasi.",
    items: [
      { jp: "<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>勉強<rt>べんきょう</rt></ruby>しませんか。", romaji: "Issho ni benkyou shimasen ka.", id: "Mau belajar bersama?", tone: "Mengajak teman" },
      { jp: "この<ruby>問題<rt>もんだい</rt></ruby>を<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>考<rt>かんが</rt></ruby>えましょう。", romaji: "Kono mondai o issho ni kangaemashou.", id: "Mari kita bahas soal ini bersama.", tone: "Mengajak berdiskusi" },
      { jp: "<ruby>私<rt>わたし</rt></ruby>は<ruby>資料<rt>しりょう</rt></ruby>を<ruby>作<rt>つく</rt></ruby>ります。", romaji: "Watashi wa shiryou o tsukurimasu.", id: "Saya akan membuat bahan presentasi.", tone: "Membagi tugas" },
      { jp: "<ruby>発表<rt>はっぴょう</rt></ruby>の<ruby>練習<rt>れんしゅう</rt></ruby>をしましょう。", romaji: "Happyou no renshuu o shimashou.", id: "Mari berlatih presentasi.", tone: "Persiapan kelompok" },
      { jp: "<ruby>私<rt>わたし</rt></ruby>の<ruby>担当<rt>たんとう</rt></ruby>はこの<ruby>部分<rt>ぶぶん</rt></ruby>です。", romaji: "Watashi no tantou wa kono bubun desu.", id: "Bagian yang menjadi tanggung jawab saya adalah bagian ini.", tone: "Menjelaskan pembagian tugas" },
    ],
  },
];

const dialogues: { title: string; context: string; lines: DialogueLine[] }[] = [
  {
    title: "Percakapan 1 · Meminta penjelasan kepada guru",
    context: "Kamu belum memahami salah satu bagian pelajaran dan ingin meminta penjelasan ulang.",
    lines: [
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "<ruby>先生<rt>せんせい</rt></ruby>、<ruby>質問<rt>しつもん</rt></ruby>してもいいですか。", romaji: "Sensei, shitsumon shite mo ii desu ka.", id: "Pak/Bu Guru, bolehkah saya bertanya?" },
      { speaker: "<ruby>先生<rt>せんせい</rt></ruby>", jp: "はい、どうぞ。", romaji: "Hai, douzo.", id: "Ya, silakan." },
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "この<ruby>部分<rt>ぶぶん</rt></ruby>がよくわかりません。もう<ruby>一度<rt>いちど</rt></ruby><ruby>説明<rt>せつめい</rt></ruby>していただけますか。", romaji: "Kono bubun ga yoku wakarimasen. Mou ichido setsumei shite itadakemasu ka.", id: "Saya belum memahami bagian ini. Bisakah dijelaskan sekali lagi?" },
      { speaker: "<ruby>先生<rt>せんせい</rt></ruby>", jp: "もちろんです。ゆっくり<ruby>説明<rt>せつめい</rt></ruby>しますね。", romaji: "Mochiron desu. Yukkuri setsumei shimasu ne.", id: "Tentu. Saya akan menjelaskannya pelan-pelan." },
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "ありがとうございます。", romaji: "Arigatou gozaimasu.", id: "Terima kasih." },
    ],
  },
  {
    title: "Percakapan 2 · Menanyakan batas pengumpulan tugas",
    context: "Kamu sedang mengerjakan laporan dan ingin memastikan kapan tugas harus dikumpulkan.",
    lines: [
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "<ruby>先生<rt>せんせい</rt></ruby>、レポートの<ruby>締<rt>し</rt></ruby>め<ruby>切<rt>き</rt></ruby>りはいつですか。", romaji: "Sensei, repooto no shimekiri wa itsu desu ka.", id: "Pak/Bu Guru, kapan batas pengumpulan laporan?" },
      { speaker: "<ruby>先生<rt>せんせい</rt></ruby>", jp: "<ruby>金曜日<rt>きんようび</rt></ruby>までに<ruby>提出<rt>ていしゅつ</rt></ruby>してください。", romaji: "Kinyoubi made ni teishutsu shite kudasai.", id: "Silakan kumpulkan paling lambat hari Jumat." },
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "わかりました。もし<ruby>間<rt>ま</rt></ruby>に<ruby>合<rt>あ</rt></ruby>わない<ruby>場合<rt>ばあい</rt></ruby>は、どうすればいいですか。", romaji: "Wakarimashita. Moshi maniawanai baai wa, dou sureba ii desu ka.", id: "Baik. Jika saya tidak sempat menyelesaikannya tepat waktu, apa yang sebaiknya saya lakukan?" },
      { speaker: "<ruby>先生<rt>せんせい</rt></ruby>", jp: "<ruby>早<rt>はや</rt></ruby>めに<ruby>相談<rt>そうだん</rt></ruby>してください。", romaji: "Hayame ni soudan shite kudasai.", id: "Silakan bicarakan dengan saya lebih awal." },
      { speaker: "<ruby>学生<rt>がくせい</rt></ruby>", jp: "はい、ありがとうございます。", romaji: "Hai, arigatou gozaimasu.", id: "Baik, terima kasih." },
    ],
  },
  {
    title: "Percakapan 3 · Mempersiapkan presentasi kelompok",
    context: "Kamu dan teman sekelompok sedang membagi tugas untuk presentasi.",
    lines: [
      { speaker: "ミカ", jp: "<ruby>発表<rt>はっぴょう</rt></ruby>の<ruby>準備<rt>じゅんび</rt></ruby>を<ruby>始<rt>はじ</rt></ruby>めましょう。", romaji: "Happyou no junbi o hajimemashou.", id: "Mari kita mulai persiapan presentasi." },
      { speaker: "ケン", jp: "いいですね。<ruby>誰<rt>だれ</rt></ruby>が<ruby>資料<rt>しりょう</rt></ruby>を<ruby>作<rt>つく</rt></ruby>りますか。", romaji: "Ii desu ne. Dare ga shiryou o tsukurimasu ka.", id: "Ide bagus. Siapa yang akan membuat bahan presentasi?" },
      { speaker: "ミカ", jp: "<ruby>私<rt>わたし</rt></ruby>が<ruby>資料<rt>しりょう</rt></ruby>を<ruby>作<rt>つく</rt></ruby>ります。", romaji: "Watashi ga shiryou o tsukurimasu.", id: "Saya yang akan membuat bahan presentasi." },
      { speaker: "ケン", jp: "では、<ruby>私<rt>わたし</rt></ruby>は<ruby>発表<rt>はっぴょう</rt></ruby>の<ruby>練習<rt>れんしゅう</rt></ruby>をします。", romaji: "Dewa, watashi wa happyou no renshuu o shimasu.", id: "Kalau begitu, saya akan berlatih presentasi." },
      { speaker: "ミカ", jp: "<ruby>最後<rt>さいご</rt></ruby>に<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>確認<rt>かくにん</rt></ruby>しましょう。", romaji: "Saigo ni issho ni kakunin shimashou.", id: "Terakhir, mari kita periksa bersama." },
    ],
  },
];

const practicalCategory = practicalVocabData.find((category) => category.id === "sekolah-pendidikan")!;
const vocabulary = practicalCategory.vocab;

const quiz = [
  {
    question: "Kamu belum memahami penjelasan guru dan ingin meminta penjelasan sekali lagi. Apa yang sebaiknya kamu katakan?",
    options: [
      { label: "もう<ruby>一度<rt>いちど</rt></ruby><ruby>説明<rt>せつめい</rt></ruby>していただけますか。", correct: true, feedback: "Benar. Ungkapan ini meminta guru menjelaskan sekali lagi dengan sopan." },
      { label: "<ruby>宿題<rt>しゅくだい</rt></ruby>を<ruby>提出<rt>ていしゅつ</rt></ruby>しました。", correct: false, feedback: "Kalimat ini berarti kamu sudah mengumpulkan PR." },
      { label: "<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>勉強<rt>べんきょう</rt></ruby>しませんか。", correct: false, feedback: "Kalimat ini digunakan untuk mengajak seseorang belajar bersama." },
    ],
  },
  {
    question: "Kamu ingin memastikan kapan laporan harus dikumpulkan. Pertanyaan mana yang tepat?",
    options: [
      { label: "テストは<ruby>何時<rt>なんじ</rt></ruby>からですか。", correct: false, feedback: "Kalimat ini menanyakan waktu mulai ujian." },
      { label: "レポートの<ruby>締<rt>し</rt></ruby>め<ruby>切<rt>き</rt></ruby>りはいつですか。", correct: true, feedback: "Tepat. <ruby>締<rt>し</rt></ruby>め<ruby>切<rt>き</rt></ruby>り berarti tenggat atau batas waktu." },
      { label: "ここに<ruby>名前<rt>なまえ</rt></ruby>を<ruby>書<rt>か</rt></ruby>いてください。", correct: false, feedback: "Kalimat ini merupakan instruksi untuk menulis nama." },
    ],
  },
  {
    question: "Kamu ingin mengajak teman belajar bersama setelah kelas. Apa yang kamu katakan?",
    options: [
      { label: "<ruby>質問<rt>しつもん</rt></ruby>してもいいですか。", correct: false, feedback: "Kalimat ini digunakan untuk meminta izin bertanya kepada guru atau orang lain." },
      { label: "<ruby>教科書<rt>きょうかしょ</rt></ruby>を<ruby>忘<rt>わす</rt></ruby>れました。", correct: false, feedback: "Kalimat ini berarti lupa membawa buku pelajaran." },
      { label: "<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>勉強<rt>べんきょう</rt></ruby>しませんか。", correct: true, feedback: "Benar. Bentuk しませんか merupakan cara yang wajar untuk mengajak teman." },
    ],
  },
];

const simulation = [
  {
    prompt: "Kamu sedang mengikuti pelajaran, tetapi ada bagian yang belum dipahami. Guru bertanya:",
    japanese: "<ruby>何<rt>なに</rt></ruby>か<ruby>質問<rt>しつもん</rt></ruby>がありますか。",
    romaji: "Nanika shitsumon ga arimasu ka.",
    translation: "Apakah ada pertanyaan?",
    task: "Minta guru menjelaskan sekali lagi.",
    options: [
      { label: "もう<ruby>一度<rt>いちど</rt></ruby><ruby>説明<rt>せつめい</rt></ruby>していただけますか。", correct: true, feedback: "Tepat. Kamu meminta penjelasan ulang dengan sopan." },
      { label: "<ruby>宿題<rt>しゅくだい</rt></ruby>を<ruby>提出<rt>ていしゅつ</rt></ruby>しました。", correct: false, feedback: "Kalimat ini menyampaikan bahwa kamu sudah mengumpulkan PR." },
      { label: "<ruby>私<rt>わたし</rt></ruby>は<ruby>資料<rt>しりょう</rt></ruby>を<ruby>作<rt>つく</rt></ruby>ります。", correct: false, feedback: "Kalimat ini menyatakan bahwa kamu akan membuat bahan presentasi." },
    ],
  },
  {
    prompt: "Kamu sedang mengerjakan laporan. Guru memberitahu:",
    japanese: "<ruby>金曜日<rt>きんようび</rt></ruby>までに<ruby>提出<rt>ていしゅつ</rt></ruby>してください。",
    romaji: "Kinyoubi made ni teishutsu shite kudasai.",
    translation: "Silakan kumpulkan paling lambat hari Jumat.",
    task: "Tanggapi informasi tenggat dan pastikan kamu memahami kapan laporan harus dikumpulkan.",
    options: [
      { label: "<ruby>授業<rt>じゅぎょう</rt></ruby>は<ruby>何時<rt>なんじ</rt></ruby>に<ruby>始<rt>はじ</rt></ruby>まりますか。", correct: false, feedback: "Kalimat ini menanyakan pukul berapa pelajaran dimulai." },
      { label: "わかりました。<ruby>金曜日<rt>きんようび</rt></ruby>までに<ruby>提出<rt>ていしゅつ</rt></ruby>します。", correct: true, feedback: "Benar. Kamu memahami instruksi dan mengonfirmasi bahwa laporan akan dikumpulkan paling lambat hari Jumat." },
      { label: "トイレに<ruby>行<rt>い</rt></ruby>ってもいいですか。", correct: false, feedback: "Kalimat ini meminta izin pergi ke toilet." },
    ],
  },
  {
    prompt: "Kamu dan teman sedang menyusun tugas kelompok. Teman bertanya:",
    japanese: "<ruby>何<rt>なに</rt></ruby>を<ruby>担当<rt>たんとう</rt></ruby>しますか。",
    romaji: "Nani o tantou shimasu ka.",
    translation: "Kamu akan bertanggung jawab atas bagian apa?",
    task: "Jawab bahwa kamu akan membuat bahan presentasi.",
    options: [
      { label: "<ruby>私<rt>わたし</rt></ruby>は<ruby>資料<rt>しりょう</rt></ruby>を<ruby>作<rt>つく</rt></ruby>ります。", correct: true, feedback: "Tepat. Kamu menyampaikan bagian yang akan kamu kerjakan." },
      { label: "<ruby>質問<rt>しつもん</rt></ruby>してもいいですか。", correct: false, feedback: "Kalimat ini digunakan untuk meminta izin bertanya." },
      { label: "もう<ruby>少<rt>すこ</rt></ruby>しゆっくり<ruby>話<rt>はな</rt></ruby>してください。", correct: false, feedback: "Kalimat ini meminta seseorang berbicara lebih pelan." },
    ],
  },
];

export default function SekolahPendidikanPage() {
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
      completePracticalCategory("sekolah-pendidikan");
    }
  };

  const answerSimulation = (optionIndex: number) => {
    setSimulationAnswer(optionIndex);

    if (
      Object.keys(quizAnswers).length >= quiz.length &&
      simulationStep === simulation.length - 1
    ) {
      completePracticalCategory("sekolah-pendidikan");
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
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">KATEGORI 07 · MATERI 1</p>
        <h1 className="mt-2 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">Sekolah dan Pendidikan</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
          Pelajari cara bertanya kepada guru, meminta izin di kelas, membicarakan tugas,
          dan bekerja sama dengan teman dalam kegiatan belajar.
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
          Setelah materi ini, kamu diharapkan bisa meminta penjelasan, menyampaikan kebutuhan di kelas,
          memahami tenggat tugas, dan membagi tanggung jawab dalam kerja kelompok.
        </p>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[rgb(var(--fp-text))]">Ungkapan penting</h2>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Perhatikan ungkapan untuk berbicara dengan guru dan teman sekelas.</p>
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
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Dialog orisinal Fude tentang pelajaran, tugas, dan kerja kelompok.</p>
        </div>
        {dialogues.map((dialogue, dialogueIndex) => (
          <Dialogue key={dialogue.title} {...dialogue} audioPrefix={`/audio/praktis/${practicalCategory.id}-dialogue-${String(dialogueIndex + 1).padStart(2, "0")}`} />
        ))}
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Lightbulb size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <h2 className="text-lg font-bold text-[rgb(var(--fp-text))]">Etika komunikasi di lingkungan belajar</h2>
        </div>
        <ul className="mt-3 space-y-3 text-sm leading-relaxed text-[rgb(var(--fp-muted))] furigana-inline">
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Sapa guru dengan <ruby>先生<rt>せんせい</rt></ruby>.</span> Saat bertanya langsung kepada guru, memanggilnya <ruby>先生<rt>せんせい</rt></ruby> (sensei) merupakan bentuk sapaan yang lazim. Dalam situasi formal, gunakan ungkapan sopan seperti いただけますか.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Akui jika belum memahami materi.</span> Kalimat ここがよくわかりません lebih jelas daripada hanya mengatakan わかりません. Kamu bisa menunjuk bagian yang ingin dijelaskan.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Perhatikan tenggat tugas.</span> Gunakan <ruby>締<rt>し</rt></ruby>め<ruby>切<rt>き</rt></ruby>り untuk menyebut batas waktu. Jika mengalami kesulitan, sampaikan lebih awal dan tanyakan kemungkinan solusinya.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Bagi tugas dengan jelas.</span> Dalam kerja kelompok, jelaskan siapa yang mengerjakan tiap bagian dan sisakan waktu untuk memeriksa hasil bersama.</li>
          <li><span className="font-semibold text-[rgb(var(--fp-text))]">Sesuaikan bahasa dengan lawan bicara.</span> Bentuk sopan cocok untuk guru dan staf sekolah. Dengan teman akrab, bentuk yang lebih santai dapat digunakan sesuai hubungan.</li>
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
          Hadapi tiga situasi di sekolah. Pilih respons yang tepat agar komunikasi dengan guru dan teman berjalan lancar.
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
