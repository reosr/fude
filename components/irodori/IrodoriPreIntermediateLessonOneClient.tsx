"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import IrodoriConversation, {
  type IrodoriSpeaker,
  type IrodoriUtterance,
} from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";

type Task = {
  prompt: ReactNode;
  options: { key: string; label: ReactNode }[];
  answer: string;
  explanation: ReactNode;
};

type Simulation = {
  title: string;
  heading: string;
  prompt: string;
  japanese: ReactNode;
  translation: string;
  options: { key: string; label: string; meaning: string }[];
  answer: string;
  explanation: string;
};

type LessonData = {
  speakers: Record<string, IrodoriSpeaker>;
  friendYui: IrodoriSpeaker;
  friendSota: IrodoriSpeaker;
  friendAkiko: IrodoriSpeaker;
  friendKenji: IrodoriSpeaker;
  lessonId: string;
  favoriteSportsConversation: IrodoriUtterance[];
  explainFavoriteConversation: IrodoriUtterance[];
  inviteToEventConversation: IrodoriUtterance[];
  respondToInvitationConversation: IrodoriUtterance[];
  cancelPlansConversation: IrodoriUtterance[];
  canDos: { id: string; source: string; text: string }[];
  vocabRows: [string, string, string][];
  kanjiWords: [string, string, string][];
  grammarNotes: { title: string; pattern: string; example: ReactNode; romaji: string; note: string }[];
  simulations: Simulation[];
  practiceTasks: Task[];
  quizQuestions: Task[];
  ratingOptions: { value: IrodoriRating; label: string }[];
};

export default function IrodoriPreIntermediateLessonOneClient({
  data,
}: {
  data: LessonData;
}) {
  const {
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
  } = data;

  const progress = useIrodoriProgress();
  const [simulationChoices, setSimulationChoices] = useState<Record<number, string>>({});
  const [simulationChecked, setSimulationChecked] = useState<Record<number, boolean>>({});
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const [cancelDraft, setCancelDraft] = useState("");

  const isCompleted = progress.completedLessons.includes(lessonId);
  const visibleRatings = { ...(progress.selfEvaluations[lessonId] ?? {}), ...ratings };
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const simulationScore = simulations.filter((task, index) => simulationChecked[index] && simulationChoices[index] === task.answer).length;
  const simulationsComplete = simulationScore === simulations.length;
  const quizScore = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const canDosRated = canDos.every((item) => visibleRatings[item.id] !== undefined);
  const canEvaluate = practiceIsCorrect && simulationsComplete && quizSubmitted;
  const canComplete = canEvaluate && canDosRated;

  const resetPractice = () => { setPracticeAnswers({}); setPracticeSubmitted(false); };
  const resetQuiz = () => { setAnswers({}); setQuizSubmitted(false); };
  const resetSimulations = () => { setSimulationChoices({}); setSimulationChecked({}); };
  const finishLesson = () => { if (!canComplete || isCompleted) return; completeIrodoriLesson(lessonId); };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <div className="hidden md:block -mx-4 -mt-2 mb-1 bg-[#121110]/90 px-4 py-2 backdrop-blur-md md:mx-0 md:px-0 md:py-3">
        <Link href="/irodori/pre-intermediate" aria-label="Kembali ke daftar pelajaran" className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-[#1B1A18]/90 px-4 py-2 text-xs font-semibold text-[#C7C1B5] shadow-lg shadow-black/20 transition-colors hover:border-[#B79ADE]/40 hover:text-[#F1EBDD]">
          <ArrowLeft size={15} /> Kembali
        </Link>
      </div>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[#80619B]/40 bg-gradient-to-br from-[#392B4D] via-[#1B1917] to-[#171615] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[#D9C2F4]/[0.08]">球</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[#C8A9EA]">IRODORI • PRA-MENENGAH A2/B1 • PELAJARAN 01</p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[#F1EBDD] md:text-4xl">Futsal itu apa, ya?</h1>
          <p className="mt-2 text-sm font-semibold text-[#C8A9EA]">フットサルって、何でしたっけ？</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#B6B0A5]">Mendengarkan cerita tentang olahraga favorit, bertukar informasi tentang acara, mengundang teman, dan menulis pesan singkat untuk membatalkan rencana.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] text-[#D6C9E6]">Olahraga favorit</span>
            <span className="rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] text-[#D6C9E6]">Undangan acara</span>
            <span className="rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] text-[#D6C9E6]">Pesan pembatalan</span>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[#80619B]/25 bg-[#2A2333]/70 p-4 md:p-5">
        <h2 className="text-sm font-bold text-[#EAE6DD]">Target komunikasi</h2>
        <p className="mt-2 text-[10px] leading-5 text-[#A9A398]">Pelajaran ini memiliki tiga target komunikasi resmi: mendengarkan komentar olahraga, mengundang atau merespons undangan, dan menulis pesan pembatalan. <span className="text-[#C8A9EA]">Kode target komunikasi: 01–03.</span></p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {canDos.map((item) => <article key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[#C8A9EA]">{item.source}</p><p className="mt-1 text-xs leading-5 text-[#C8C2B8]">{item.text}</p></article>)}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">DIALOG 01–05</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Hobi, undangan, dan rencana</h2><p className="mt-1 text-xs leading-6 text-[#A9A398]">Semua percakapan berikut dibuat khusus untuk Fude berdasarkan tujuan komunikasi pelajaran ini.</p></div>
        <div className="space-y-4">
          <IrodoriConversation title="Membicarakan olahraga favorit" speakers={[friendYui, friendSota]} utterances={favoriteSportsConversation} />
          <IrodoriConversation title="Menjelaskan hal yang disukai" speakers={[friendAkiko, friendSota]} utterances={explainFavoriteConversation} />
          <IrodoriConversation title="Mengundang teman ke acara" speakers={[friendKenji, friendYui]} utterances={inviteToEventConversation} />
          <IrodoriConversation title="Menanggapi undangan dan memastikan waktu" speakers={[friendSota, friendKenji]} utterances={respondToInvitationConversation} />
          <IrodoriConversation title="Membatalkan rencana dengan sopan" speakers={[friendAkiko, friendYui]} utterances={cancelPlansConversation} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#80619B]/25 bg-[#2A2333]/55 p-4 md:p-5">
        <div className="flex items-center gap-2"><Sparkles size={16} className="text-[#C8A9EA]" /><h2 className="text-sm font-bold text-[#EAE6DD]">Contoh percakapan tambahan</h2></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[#C8A9EA]">MEMASTIKAN KEMBALI</p><JapaneseReading allowIndexFallback romaji="A: Futtosaru tte, nan deshita kke? B: Shitsunai demo dekiru, sakkaa ni nita supootsu desu yo." translation="A: Futsal itu apa, ya? B: Olahraga yang mirip sepak bola dan bisa dimainkan di dalam ruangan." contentClassName="mt-2 font-mincho text-sm leading-7 text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#C8A9EA]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" translationClassName="mt-1 text-[10px] leading-5 text-[#A9A398]">A：フットサルって、何でしたっけ？ B：室内でもできる、サッカーに似たスポーツですよ。</JapaneseReading></article>
          <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[#C8A9EA]">MENJELASKAN RENCANA</p><JapaneseReading allowIndexFallback romaji="Raigetsu, tomodachi to shiai o mi ni iku koto ni narimashita." translation="Bulan depan saya jadi pergi menonton pertandingan bersama teman." contentClassName="mt-2 font-mincho text-sm leading-7 text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#C8A9EA]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" translationClassName="mt-1 text-[10px] leading-5 text-[#A9A398]">来月、友達と試合を見に行くことになりました。</JapaneseReading></article>
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">KOSAKATA</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">50 kosakata pilihan</h2><p className="mt-1 text-xs leading-6 text-[#A9A398]">Kosakata tentang olahraga, aktivitas, acara, undangan, dan perubahan rencana.</p></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {vocabRows.map(([jp, reading, meaning]) => <article key={jp} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"><JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-base leading-relaxed text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#C8A9EA]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" translationClassName="mt-2 text-xs leading-5 text-[#A9A398]">{jp}</JapaneseVocabularyReading></article>)}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">KANJI UTAMA</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Sepuluh kosakata kanji utama</h2></div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {kanjiWords.map(([jp, reading, meaning]) => <article key={jp} className="rounded-xl border border-[#80619B]/25 bg-[#2A2333]/55 p-3"><JapaneseVocabularyReading reading={reading} meaning={meaning} contentClassName="font-mincho text-lg font-bold leading-relaxed text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#C8A9EA]" romajiClassName="mt-1 text-sm italic text-[#A9A398]" translationClassName="mt-2 text-xs leading-5 text-[#A9A398]">{jp}</JapaneseVocabularyReading></article>)}
        </div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">POLA TATA BAHASA</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Tiga pola untuk memastikan informasi, menyampaikan keputusan, dan mengundang</h2></div>
        {grammarNotes.map((item) => <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p className="text-sm font-bold tracking-[0.02em] text-[#C8A9EA]">{item.title}</p><p className="mt-2 whitespace-pre-line font-mincho text-sm leading-7 text-[#F1EBDD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p><p className="mt-2 font-mincho text-base leading-8 text-[#D6C2EC]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[#D9B66D]">{item.example}</JapaneseReading></p><p className="mt-2 text-xs leading-6 text-[#A9A398]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading></p></article>)}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#80619B]/25 bg-[#2A2333]/60 p-4 md:p-5">
        <div className="flex items-center gap-2"><FileText size={16} className="text-[#C8A9EA]" /><h2 className="text-sm font-bold text-[#EAE6DD]">Latihan menulis pesan pembatalan</h2></div>
        <p className="text-xs leading-6 text-[#A9A398]">Bayangkan kamu tidak bisa menghadiri acara bersama teman. Tulis pesan singkat yang menyebutkan acara, alasan sederhana, permintaan maaf, dan bila perlu ajakan untuk bertemu lain kali. Gunakan nama samaran dan jangan masukkan informasi pribadi.</p>
        <div className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[#C8A9EA]">CONTOH ORISINAL FUDE</p><JapaneseReading allowIndexFallback romaji="Gomen nasai. Ashita no ibento desu ga, kazoku to dekakeru koto ni natte, ikenaku narimashita. Mata kondo, issho ni ikimashou." translation="Maaf. Tentang acara besok, saya jadi harus pergi bersama keluarga sehingga tidak bisa datang. Ayo pergi bersama lain kali." contentClassName="mt-2 font-mincho text-sm leading-7 text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#C8A9EA]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" translationClassName="mt-2 text-[10px] leading-5 text-[#A9A398]">ごめんなさい。明日のイベントですが、家族と出かけることになって、行けなくなりました。また今度、いっしょに行きましょう。</JapaneseReading></div>
        <label htmlFor="cancel-plans-draft" className="block text-xs font-semibold text-[#C8A9EA]">Tulis pesanmu dalam bahasa Jepang</label>
        <textarea id="cancel-plans-draft" value={cancelDraft} onChange={(event) => setCancelDraft(event.target.value)} rows={5} placeholder="ごめんなさい。明日のイベントですが、..." className="w-full resize-y rounded-xl border border-white/[0.1] bg-[#171411] px-3 py-3 font-mincho text-sm leading-7 text-[#F1EBDD] outline-none placeholder:text-[#746F65] focus:border-[#C8A9EA]/50" />
        <div className="flex items-center justify-between gap-3"><p className="text-[10px] text-[#817A73]">Draf hanya digunakan untuk latihan di halaman ini.</p><span className="text-[10px] tabular-nums text-[#C8A9EA]">{cancelDraft.length} karakter</span></div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">SIMULASI SITUASI</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Gunakan bahasa Jepang dalam konteks</h2><p className="mt-1 text-xs leading-6 text-[#A9A398]">Jawab kelima situasi berikut dengan memilih jawaban yang paling tepat. Semua jawaban harus benar untuk membuka evaluasi.</p></div>
        {simulations.map((task, index) => {
          const selected = simulationChoices[index];
          const checked = Boolean(simulationChecked[index]);
          const isCorrect = checked && selected === task.answer;
          const isWrong = checked && selected !== task.answer;
          return <article key={task.title} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[#C8A9EA]">{task.title}</p><h3 className="mt-2 text-sm font-bold text-[#EAE6DD]">{task.heading}</h3><p className="mt-2 text-xs leading-6 text-[#A9A398]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></p>
            <div className="mt-3 rounded-xl border border-[#80619B]/25 bg-[#2A2333]/60 p-3"><p className="font-mincho text-base leading-7 text-[#F1EBDD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.japanese}</JapaneseReading></p><p className="mt-1 text-xs text-[#A9A398]">{task.translation}</p></div>
            <div className="mt-3 grid gap-2">{task.options.map((option) => <button key={option.key} type="button" disabled={isCorrect} aria-pressed={selected === option.key} onClick={() => { setSimulationChoices((current) => ({ ...current, [index]: option.key })); setSimulationChecked((current) => ({ ...current, [index]: false })); }} className={"rounded-lg border px-3 py-2.5 text-left text-xs " + (isCorrect && option.key === task.answer ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : selected === option.key ? "border-[#C8A9EA]/60 bg-[#80619B]/20 text-[#F1EBDD]" : "border-white/[0.07] bg-black/15 text-[#A9A398]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div>
            {(isCorrect || isWrong) && <p className="mt-3 text-[10px] leading-5 text-[#A9A398]"><span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[#E7A1A1]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span>{isCorrect ? task.explanation : "Baca lagi situasinya, lalu coba pilih jawaban lain."}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-[10px] text-[#817A73]">{isCorrect ? "Situasi selesai" : "Pilih jawaban lalu periksa"}</p><button type="button" disabled={!selected || isCorrect} onClick={() => setSimulationChecked((current) => ({ ...current, [index]: true }))} className="rounded-lg bg-[#80619B] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]">{isCorrect ? "Selesai" : "Periksa"}</button></div>
            {checked && isWrong && <p className="mt-2 text-[10px] text-[#E7A1A1]">{task.options.find((option) => option.key === task.answer)?.meaning}</p>}
          </article>;
        })}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p className="text-xs text-[#A9A398]">Situasi dijawab benar: {simulationScore} dari {simulations.length}.</p><button type="button" onClick={resetSimulations} className="inline-flex items-center gap-2 rounded-lg border border-[#80619B]/40 px-4 py-2 text-xs font-bold text-[#C8A9EA]"><RefreshCw size={13} /> Ulangi simulasi</button></div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">LATIHAN PRAKTIK</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Uji pemahaman dasar</h2><p className="mt-1 text-xs leading-6 text-[#A9A398]">Jawab enam pertanyaan berikut. Kamu perlu menjawab semuanya dengan benar untuk membuka evaluasi akhir.</p></div>
        <div className="space-y-3">{practiceTasks.map((task, index) => { const selected = practiceAnswers[index]; const isCorrect = selected === task.answer; return <article key={index} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p className="text-[9px] font-black tracking-[0.16em] text-[#C8A9EA]">LATIHAN {String(index + 1).padStart(2, "0")}</p><h3 className="mt-2 text-sm font-semibold leading-6 text-[#EAE6DD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></h3><div className="mt-3 grid gap-2 sm:grid-cols-3">{task.options.map((option) => <button key={option.key} type="button" disabled={practiceSubmitted} aria-pressed={selected === option.key} onClick={() => setPracticeAnswers((current) => ({ ...current, [index]: option.key }))} className={"rounded-lg border px-3 py-2.5 text-left text-xs " + (practiceSubmitted && option.key === task.answer ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : practiceSubmitted && selected === option.key ? "border-red-400/50 bg-red-400/10 text-red-200" : selected === option.key ? "border-[#C8A9EA]/60 bg-[#80619B]/20 text-[#F1EBDD]" : "border-white/[0.07] bg-black/15 text-[#A9A398]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div>{practiceSubmitted && <p className="mt-3 text-[10px] leading-5 text-[#A9A398]"><span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[#E7A1A1]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading></p>}</article>; })}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p role="status" aria-live="polite" className="text-xs text-[#A9A398]">{practiceSubmitted ? "Hasil latihan: " + practiceScore + " dari " + practiceTasks.length + " benar." : Object.keys(practiceAnswers).length + " dari " + practiceTasks.length + " pertanyaan dijawab."}</p>{practiceSubmitted ? <button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border border-[#80619B]/40 px-4 py-2 text-xs font-bold text-[#C8A9EA]"><RefreshCw size={13} /> Ulangi latihan</button> : <button type="button" onClick={() => setPracticeSubmitted(true)} disabled={Object.keys(practiceAnswers).length !== practiceTasks.length} className="rounded-lg bg-[#80619B] px-4 py-2 text-xs font-bold text-white disabled:bg-[#39342D]">Kirim jawaban</button>}</div>
      </section>

      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.2em] text-[#C8A9EA]">KUIS</p><h2 className="mt-1 text-lg font-black text-[#EAE6DD]">10 soal pemahaman</h2></div>
        <div className="space-y-3">{quizQuestions.map((question, index) => { const selected = answers[index]; const isCorrect = selected === question.answer; return <article key={index} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p className="text-[9px] font-black tracking-[0.16em] text-[#C8A9EA]">SOAL {String(index + 1).padStart(2, "0")}</p><h3 className="mt-2 text-sm font-semibold leading-6 text-[#EAE6DD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading></h3><div className="mt-3 grid gap-2 sm:grid-cols-3">{question.options.map((option) => <button key={option.key} type="button" disabled={quizSubmitted} aria-pressed={selected === option.key} onClick={() => setAnswers((current) => ({ ...current, [index]: option.key }))} className={"rounded-lg border px-3 py-2.5 text-left text-xs " + (quizSubmitted && option.key === question.answer ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200" : quizSubmitted && selected === option.key ? "border-red-400/50 bg-red-400/10 text-red-200" : selected === option.key ? "border-[#C8A9EA]/60 bg-[#80619B]/20 text-[#F1EBDD]" : "border-white/[0.07] bg-black/15 text-[#A9A398]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div>{quizSubmitted && <p className="mt-3 text-[10px] leading-5 text-[#A9A398]"><span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[#E7A1A1]"}>{isCorrect ? "Benar. " : "Belum tepat. "}</span><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading></p>}</article>; })}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4"><p role="status" aria-live="polite" className="text-xs text-[#A9A398]">{quizSubmitted ? "Nilai kuis: " + quizScore + " dari " + quizQuestions.length + " benar." : Object.keys(answers).length + " dari " + quizQuestions.length + " pertanyaan dijawab."}</p>{quizSubmitted ? <button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg border border-[#80619B]/40 px-4 py-2 text-xs font-bold text-[#C8A9EA]"><RefreshCw size={13} /> Ulangi kuis</button> : <button type="button" onClick={() => setQuizSubmitted(true)} disabled={Object.keys(answers).length !== quizQuestions.length} className="rounded-lg bg-[#80619B] px-4 py-2 text-xs font-bold text-white disabled:bg-[#39342D]">Kirim jawaban</button>}</div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#80619B]/25 bg-[#2A2333]/65 p-4 md:p-5">
        <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#C8A9EA]" /><h2 className="text-sm font-bold text-[#EAE6DD]">Evaluasi target komunikasi</h2></div>
        <p className="text-xs leading-6 text-[#A9A398]">Kamu bisa menilai kemampuanmu setelah semua simulasi dan latihan dijawab dengan benar serta kuis dikumpulkan.</p>
        <div className="space-y-3">{canDos.map((item) => <article key={item.id} className="rounded-xl border border-white/[0.06] bg-black/15 p-3"><p className="text-[9px] font-black tracking-[0.15em] text-[#C8A9EA]">{item.source}</p><p className="mt-1 text-xs leading-5 text-[#EAE6DD]">{item.text}</p><div className="mt-3 grid gap-2 sm:grid-cols-3">{ratingOptions.map((option) => <button key={option.value} type="button" disabled={!canEvaluate} aria-pressed={visibleRatings[item.id] === option.value} onClick={() => { const nextRatings = { ...visibleRatings, [item.id]: option.value }; setRatings(nextRatings); saveIrodoriSelfEvaluation(lessonId, nextRatings); }} className={"rounded-lg border px-3 py-2 text-left text-[10px] font-semibold disabled:opacity-40 " + (visibleRatings[item.id] === option.value ? "border-[#C8A9EA]/50 bg-[#80619B]/25 text-[#F5ECFF]" : "border-white/[0.07] bg-black/15 text-[#A9A398]")}><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading></button>)}</div></article>)}</div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4"><p className="text-xs text-[#A9A398]">{isCompleted ? "Pelajaran 1 selesai." : canDosRated ? "Semua target komunikasi sudah dinilai." : Object.keys(visibleRatings).filter((id) => canDos.some((item) => item.id === id)).length + " dari " + canDos.length + " target dinilai."}</p><button type="button" onClick={finishLesson} disabled={!canComplete || isCompleted} className="rounded-xl bg-[#80619B] px-5 py-2.5 text-xs font-black text-white disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]">{isCompleted ? "Pelajaran 1 selesai" : "Selesaikan Pelajaran 1"}</button></div>
      </section>

      <div className="flex items-center justify-end gap-3 border-t border-white/[0.07] pt-5"><span className="text-[10px] font-semibold text-[#817A73]">Pra-Menengah · 1 / 18</span></div>
    </main>
  );

}
