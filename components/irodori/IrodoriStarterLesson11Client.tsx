"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  RefreshCw,
  UserRound,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson11Data } from "@/components/irodori/data/IrodoriStarterLesson11Data";





export default function IrodoriPemulaLessonElevenClient({ data }: { data: IrodoriStarterLesson11Data }) {
  const {
    hobbyConversation,
    favoriteConversation,
    daysOffConversation,
    profileConversation,
    canDos,
    ratingOptions,
    hobbyVocabulary,
    activityWords,
    practiceTasks,
    quizQuestions,
  } = data;

  const progress = useIrodoriProgress();
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [profileChoice, setProfileChoice] = useState("hana");
  const [profileSubmitted, setProfileSubmitted] = useState(false);
  const [ratings, setRatings] = useState<Record<string, IrodoriRating>>({});
  const isCompleted = progress.completedLessons.includes("starter-11");
  const practiceScore = practiceTasks.filter((task, index) => practiceAnswers[index] === task.answer).length;
  const practiceIsCorrect = practiceSubmitted && practiceScore === practiceTasks.length;
  const score = quizQuestions.filter((question, index) => answers[index] === question.answer).length;
  const profileIsCorrect = profileSubmitted && profileChoice === "hana";
  const canDosRated = canDos.every((item) => ratings[item.id] !== undefined);

  const resetPractice = () => {
    setPracticeAnswers({});
    setPracticeSubmitted(false);
  };
  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <Link
        href="/irodori/starter"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1B1A18]/80 px-4 py-2 text-xs font-semibold text-[#C7C1B5] transition-colors hover:border-[#B8860B]/40 hover:text-[#EAE6DD]"
      >
        <ArrowLeft size={15} />
        Kembali ke Pemula
      </Link>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[#79602F]/45 bg-gradient-to-br from-[#302319] via-[#1B1917] to-[#171615] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[#D6AD4F]/[0.07]">
          趣
        </div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[#D6AD4F]">
            IRODORI • PEMULA A1 • PELAJARAN 11
          </p>
          <h1 className="mt-4 font-mincho text-3xl font-bold text-[#F1EBDD] md:text-4xl">Kamu suka manga seperti apa?</h1>
          <p className="mt-2 text-sm font-semibold text-[#D9B66D]">
            どんなマンガが好きですか？
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#B6B0A5]">
            Bertanya dan menjawab tentang hobi, membicarakan hal yang disukai,
            menceritakan kegiatan saat hari libur, dan memahami profil sederhana.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["4 target komunikasi", "4 dialog", "20 slot audio", "16 kosakata", "10 kuis"].map((item) => (
              <span
                key={item}
                className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[#C9C3B8]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">TARGET PELAJARAN</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Ceritakan hal yang kamu sukai</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { title: "Menjawab tentang hobi", text: "Mulai dengan menyebut hobi secara singkat. Kamu juga bisa menambahkan satu hal yang disukai." },
            { title: "Bertanya lebih lanjut", text: "Gunakan どんな sebelum kata benda untuk menanyakan jenis buku, musik, film, manga, atau olahraga." },
            { title: "Membahas hari libur", text: "Gunakan kata keterangan frekuensi untuk menjelaskan kegiatan yang biasa atau kadang dilakukan." },
            { title: "Membaca profil", text: "Cari kata kunci tentang minat dan kegiatan. Profil latihan di halaman ini sepenuhnya fiktif." },
          ].map((item) => (
            <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
              <h3 className="text-xs font-bold text-[#E7D2A1]">{item.title}</h3>
              <p className="mt-2 text-xs leading-6 text-[#A9A398]">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">DIALOG</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Dengarkan dan pahami percakapan</h2>
          <p className="mt-1 text-xs leading-6 text-[#A9A398]">
            Empat percakapan berikut menggunakan tokoh dan situasi fiktif. Slot audio
            sudah disiapkan untuk rekaman Fude.
          </p>
        </div>
        {[
          { title: "01 · Menanyakan hobi", desc: "Menjawab pertanyaan sederhana dan menyebut jenis buku yang disukai.", data: hobbyConversation, speakers: [IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.kenji] },
          { title: "02 · Menanyakan hal yang disukai", desc: "Bertanya tentang manga dan menyampaikan tingkat kesukaan.", data: favoriteConversation, speakers: [IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.akiko] },
          { title: "03 · Kegiatan saat hari libur", desc: "Menceritakan kegiatan yang biasa dan kadang dilakukan.", data: daysOffConversation, speakers: [IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.yui] },
          { title: "04 · Membahas profil", desc: "Memahami hobi seseorang dari informasi singkat di profil sosial fiktif.", data: profileConversation, speakers: [IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.akiko] },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-white/[0.07] bg-[#1B1A18] p-4 md:p-5">
            <h3 className="text-sm font-bold text-[#E7D2A1]">{item.title}</h3>
            <p className="mt-1 text-xs text-[#8F897F]">{item.desc}</p>
            <div className="mt-3">
              <IrodoriConversation title={item.title} utterances={item.data} speakers={item.speakers} />
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">KOSAKATA</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Hobi dan kegiatan sehari-hari</h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {hobbyVocabulary.map((word, index) => (
            <article key={index} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-3">
              <JapaneseVocabularyReading reading={word.reading} meaning={word.meaning} contentClassName="font-mincho text-lg leading-relaxed text-[#F1EBDD]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic text-[#D9B66D]" translationClassName="mt-2 text-xs leading-5 text-[#A9A398]">{word.jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {activityWords.map((word, index) => (
            <article key={index} className="rounded-xl border border-white/[0.07] bg-[#211E1A] p-3">
              <JapaneseVocabularyReading reading={word.reading} meaning={word.meaning} contentClassName="font-mincho text-base leading-relaxed text-[#E7D2A1]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic text-[#D9B66D]" translationClassName="mt-2 text-xs leading-5 text-[#A9A398]">{word.jp}</JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">PROFIL SOSIAL SIMULASI</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Kenali hobi dari profil fiktif</h2>
          <p className="mt-1 text-xs leading-6 text-[#A9A398]">
            Baca dua profil latihan. Nama pengguna dan semua keterangannya dibuat
            khusus sebagai contoh, bukan profil orang sungguhan.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="flex items-center gap-3 border-b border-white/[0.07] p-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#9B7754]/20 text-[#E7D2A1]">
                <UserRound size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#F1EBDD]">hana_reading</p>
                <p className="text-[10px] text-[#8F897F]">Profil latihan · Hana</p>
              </div>
              <Heart size={16} className="ml-auto text-[#D9B66D]" />
            </div>
            <div className="space-y-2 p-4">
              <p className="text-xs leading-6 text-[#EAE6DD]">
                <ruby>読書<rt>どくしょ</rt></ruby>とマンガが<ruby>好<rt>す</rt></ruby>きです。
              </p>
              <p className="text-xs leading-6 text-[#A9A398]">
                よく<ruby>本<rt>ほん</rt></ruby>を<ruby>読<rt>よ</rt></ruby>みます。
                <ruby>休<rt>やす</rt></ruby>みの<ruby>日<rt>ひ</rt></ruby>は、
                ときどき<ruby>友<rt>とも</rt></ruby>だちと<ruby>公園<rt>こうえん</rt></ruby>を
                <ruby>散歩<rt>さんぽ</rt></ruby>します。
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["#読書", "#マンガ", "#散歩"].map((tag) => (
                  <span key={tag} className="rounded-full bg-[#B8860B]/10 px-2.5 py-1 text-[9px] text-[#D9B66D]">{tag}</span>
                ))}
              </div>
            </div>
          </article>
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1B1A18]">
            <div className="flex items-center gap-3 border-b border-white/[0.07] p-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-[#567B8A]/20 text-[#B8D4DD]">
                <UserRound size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#F1EBDD]">sora_music</p>
                <p className="text-[10px] text-[#8F897F]">Profil latihan · Sora</p>
              </div>
              <Heart size={16} className="ml-auto text-[#D9B66D]" />
            </div>
            <div className="space-y-2 p-4">
              <p className="text-xs leading-6 text-[#EAE6DD]">
                <ruby>音楽<rt>おんがく</rt></ruby>が<ruby>大好<rt>だいす</rt></ruby>きです。
              </p>
              <p className="text-xs leading-6 text-[#A9A398]">
                いつも<ruby>音楽<rt>おんがく</rt></ruby>を<ruby>聞<rt>き</rt></ruby>きます。
                ときどき<ruby>映画<rt>えいが</rt></ruby>を<ruby>見<rt>み</rt></ruby>ます。
                スポーツは、あまりしません。
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["#音楽", "#映画", "#休日"].map((tag) => (
                  <span key={tag} className="rounded-full bg-[#4B8B9B]/10 px-2.5 py-1 text-[9px] text-[#A8CFDA]">{tag}</span>
                ))}
              </div>
            </div>
          </article>
        </div>
        <article className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p className="text-xs font-bold text-[#EAE6DD]">Siapa yang suka membaca dan manga?</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { key: "hana", label: "Hana (hana_reading)" },
              { key: "sora", label: "Sora (sora_music)" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                disabled={profileSubmitted}
                aria-pressed={profileChoice === item.key}
                onClick={() => setProfileChoice(item.key)}
                className={"rounded-lg border px-3 py-2.5 text-left text-xs " + (
                  profileChoice === item.key
                    ? "border-[#B8860B]/60 bg-[#B8860B]/10 text-[#F1EBDD]"
                    : "border-white/[0.07] bg-black/15 text-[#A9A398]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10px] text-[#A9A398]">
              {profileSubmitted
                ? profileIsCorrect ? "Benar. Profil Hana menyebut 読書 dan マンガ." : "Belum tepat. Baca kembali bagian hobi pada kedua profil."
                : "Pilih satu profil, lalu periksa jawaban."}
            </p>
            {profileSubmitted ? (
              <button type="button" onClick={() => { setProfileChoice("hana"); setProfileSubmitted(false); }} className="inline-flex items-center gap-2 rounded-lg border border-[#B8860B]/35 px-3 py-2 text-[10px] font-bold text-[#E7D2A1]">
                <RefreshCw size={12} /> Ulangi
              </button>
            ) : (
              <button type="button" onClick={() => setProfileSubmitted(true)} className="rounded-lg bg-[#C93438] px-4 py-2 text-[10px] font-bold text-white">
                Periksa profil
              </button>
            )}
          </div>
        </article>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">TATA BAHASA</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Bertanya, menyatakan kesukaan, dan frekuensi</h2>
        </div>
        {[
          {
            title: "01 · Menanyakan informasi tentang hobi",
            pattern: "N は 何ですか？",
            example: <><ruby>趣味<rt>しゅみ</rt></ruby>は、<ruby>何<rt>なん</rt></ruby>ですか？</>,
            romaji: "Shumi wa, nan desu ka?",
            note: "何 dibaca なん dalam pola 何ですか. Jika diikuti partikel seperti を atau が, biasanya dibaca なに.",
          },
          {
            title: "02 · Menanyakan jenis atau macam",
            pattern: "どんな N",
            example: <>どんな<ruby>映画<rt>えいが</rt></ruby>が<ruby>好<rt>す</rt></ruby>きですか？</>,
            romaji: "Donna eiga ga suki desu ka?",
            note: "どんな diletakkan tepat sebelum kata benda untuk menanyakan jenis atau karakteristiknya.",
          },
          {
            title: "03 · Menyatakan tingkat kesukaan",
            pattern: "あまり + bentuk negatif",
            example: <>スポーツは、あまり<ruby>好<rt>す</rt></ruby>きじゃないです。</>,
            romaji: "Supootsu wa, amari suki ja nai desu.",
            note: "あまり biasanya dipakai bersama bentuk negatif. Untuk sangat suka, gunakan とても好き atau 大好き.",
          },
          {
            title: "04 · Menyatakan frekuensi kegiatan",
            pattern: "いつも／たいてい／よく／ときどき + Vます",
            example: <>たいてい、<ruby>本<rt>ほん</rt></ruby>を<ruby>読<rt>よ</rt></ruby>みます。</>,
            romaji: "Taitei, hon o yomimasu.",
            note: "あまり dan ぜんぜん digunakan bersama bentuk negatif seperti 読みません atau しません.",
          },
          {
            title: "05 · Dengan siapa dan di mana kegiatan dilakukan",
            pattern: "orang と tempat で Vます",
            example: <><ruby>友<rt>とも</rt></ruby>だちと<ruby>公園<rt>こうえん</rt></ruby>で<ruby>散歩<rt>さんぽ</rt></ruby>します。</>,
            romaji: "Tomodachi to kouen de sanpo shimasu.",
            note: "と menunjukkan teman melakukan kegiatan bersama. で menunjukkan tempat kegiatan berlangsung.",
          },
        ].map((item) => (
          <article key={item.title} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
            <p className="text-sm font-bold tracking-[0.02em] text-[#B8860B]">{item.title}</p>
            <p className="mt-2 font-mincho text-lg text-[#F1EBDD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.pattern)}</JapaneseReading></p>
            <p className="mt-2 font-mincho text-base leading-7 text-[#D9B66D]"><JapaneseReading allowIndexFallback romaji={item.romaji} romajiClassName="mt-1 text-sm italic text-[#D9B66D]">{item.example}</JapaneseReading></p>
            <p className="mt-2 text-xs leading-6 text-[#A9A398]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading></p>
          </article>
        ))}
        <div className="rounded-xl border border-white/[0.07] bg-[#211E1A] p-4">
          <p className="text-xs font-bold text-[#E7D2A1]">Urutan frekuensi</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["いつも · selalu", "たいてい · biasanya", "よく · sering", "ときどき · kadang-kadang", "あまり · tidak terlalu", "ぜんぜん · sama sekali tidak"].map((item) => (
              <span key={item} className="rounded-lg border border-white/[0.07] bg-black/15 px-3 py-2 text-[10px] text-[#C9C3B8]">{item}</span>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-5 text-[#8F897F]">
            Dua ungkapan terakhir umumnya dipasangkan dengan bentuk negatif.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">LATIHAN PRAKTIK</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">Pahami dialog dan profil</h2>
          <p className="mt-1 text-xs leading-6 text-[#A9A398]">
            Jawab enam pertanyaan berikut berdasarkan percakapan dan profil.
          </p>
        </div>
        <div className="space-y-3">
          {practiceTasks.map((task, index) => {
            const selected = practiceAnswers[index];
            const isCorrect = selected === task.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">LATIHAN {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[#EAE6DD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {task.options.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      disabled={practiceSubmitted}
                      aria-pressed={selected === option.key}
                      onClick={() => setPracticeAnswers((current) => ({ ...current, [index]: option.key }))}
                      className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (
                        practiceSubmitted && option.key === task.answer
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : practiceSubmitted && selected === option.key
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected === option.key
                              ? "border-[#B8860B]/60 bg-[#B8860B]/10 text-[#F1EBDD]"
                              : "border-white/[0.07] bg-black/15 text-[#A9A398]"
                      )}
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  ))}
                </div>
                {practiceSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[#A9A398]">
                    <span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[#E7A1A1]"}>
                      {isCorrect ? "Benar. " : "Belum tepat. "}
                    </span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{task.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[#A9A398]">
            {practiceSubmitted
              ? "Hasil praktik: " + practiceScore + " dari " + practiceTasks.length + " benar."
              : Object.keys(practiceAnswers).length + " dari " + practiceTasks.length + " pertanyaan dijawab."}
          </p>
          {practiceSubmitted ? (
            <button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border border-[#B8860B]/35 px-4 py-2 text-xs font-bold text-[#E7D2A1]">
              <RefreshCw size={13} /> Ulangi praktik
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPracticeSubmitted(true)}
              disabled={Object.keys(practiceAnswers).length !== practiceTasks.length}
              className="rounded-lg bg-[#C93438] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              Periksa praktik
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#B8860B]">KUIS</p>
          <h2 className="mt-1 text-lg font-black text-[#EAE6DD]">10 pertanyaan pemahaman</h2>
          <p className="mt-1 text-xs leading-6 text-[#A9A398]">Jawab seluruh pertanyaan sebelum memeriksa hasilnya.</p>
        </div>
        <div className="space-y-3">
          {quizQuestions.map((question, index) => {
            const selected = answers[index];
            const isCorrect = selected === question.answer;
            return (
              <article key={index} className="rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
                <p className="text-[9px] font-black tracking-[0.16em] text-[#B8860B]">SOAL {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[#EAE6DD]"><JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading></h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      disabled={quizSubmitted}
                      aria-pressed={selected === option.key}
                      onClick={() => setAnswers((current) => ({ ...current, [index]: option.key }))}
                      className={"rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " + (
                        quizSubmitted && option.key === question.answer
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                          : quizSubmitted && selected === option.key
                            ? "border-red-400/50 bg-red-400/10 text-red-200"
                            : selected === option.key
                              ? "border-[#B8860B]/60 bg-[#B8860B]/10 text-[#F1EBDD]"
                              : "border-white/[0.07] bg-black/15 text-[#A9A398]"
                      )}
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  ))}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[#A9A398]">
                    <span className={isCorrect ? "font-bold text-emerald-300" : "font-bold text-[#E7A1A1]"}>
                      {isCorrect ? "Benar. " : "Belum tepat. "}
                    </span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#1B1A18] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[#A9A398]">
            {quizSubmitted
              ? "Nilai latihan: " + score + " dari " + quizQuestions.length + " benar."
              : Object.keys(answers).length + " dari " + quizQuestions.length + " pertanyaan dijawab."}
          </p>
          {quizSubmitted ? (
            <button type="button" onClick={resetQuiz} className="inline-flex items-center gap-2 rounded-lg border border-[#B8860B]/35 px-4 py-2 text-xs font-bold text-[#E7D2A1]">
              <RefreshCw size={13} /> Ulangi kuis
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={Object.keys(answers).length !== quizQuestions.length}
              className="rounded-lg bg-[#C93438] px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#B8860B]/25 bg-gradient-to-br from-[#2B2118] to-[#191817] p-5 md:p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-[#D9B66D]" />
          <p className="text-[9px] font-black tracking-[0.2em] text-[#D9B66D]">CEK TARGET KOMUNIKASI</p>
        </div>
        <h2 className="mt-2 text-lg font-black text-[#F1EBDD]">Nilai kemampuanmu</h2>
        <p className="mt-2 text-xs leading-6 text-[#B6B0A5]">
          Nilai empat kemampuan setelah menyelesaikan latihan. 
        </p>
        <div className="mt-4 space-y-3">
          {canDos.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-white/[0.07] bg-black/15 p-3">
              <p className="text-xs font-semibold leading-5 text-[#EAE6DD]">
                <span className="mr-2 text-[#D9B66D]">0{index + 1}</span>{item.text}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={ratings[item.id] === option.value}
                    onClick={() => {
                      const nextRatings = { ...ratings, [item.id]: option.value };
                      setRatings(nextRatings);
                      saveIrodoriSelfEvaluation("starter-11", nextRatings);
                    }}
                    className={"rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " + (
                      ratings[item.id] === option.value
                        ? "border-[#D6AD4F]/60 bg-[#B8860B]/15 text-[#F0D99F]"
                        : "border-white/[0.08] bg-[#24221F] text-[#A3A099]"
                    )}
                  >
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 size={15} /> Pelajaran selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => completeIrodoriLesson("starter-11")}
              disabled={!quizSubmitted || !practiceIsCorrect || !profileIsCorrect || !canDosRated}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C93438] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#B02A2E] disabled:cursor-not-allowed disabled:bg-[#39342D] disabled:text-[#817A73]"
            >
              <CheckCircle2 size={15} /> Tandai pelajaran selesai
            </button>
          )}
          <Link href="/irodori/starter" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[#C7C1B5] transition-colors hover:border-[#B8860B]/40 hover:text-[#EAE6DD]">
            Daftar pelajaran <ArrowLeft size={15} className="rotate-180" />
          </Link>
        </div>
        {(!quizSubmitted || !practiceIsCorrect || !profileIsCorrect || !canDosRated) && (
          <p className="mt-2 text-[10px] leading-5 text-[#817A73]">
            Selesaikan kuis, jawab benar seluruh enam soal praktik, cocokkan profil,
            lalu isi keempat penilaian target komunikasi.
          </p>
        )}
      </section>

      <p className="text-center text-[10px] leading-5 text-[#746F65]">
        Dialog, profil, dan latihan disusun orisinal oleh Fude. Semua tokoh,
        nama pengguna, minat, dan situasi merupakan contoh fiktif.
      </p>
    </main>
  );

}
