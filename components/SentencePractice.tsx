"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, Send } from "lucide-react";
import { toHiragana, toKana } from "wanakana";
import JapaneseReading from "@/components/JapaneseReading";
import {
  buildN5Bab1ExercisePool,
  getN5Bab1VocabularyGroups,
  type SentenceGeneratorVocabEntry,
  type SentenceExercise,
} from "@/lib/sentence-generator/n5-bab1";

interface SentencePracticeProps {
  grammarIndex: number;
  grammar: {
    pattern?: string;
    formula?: string;
    explanation?: string;
    meaning?: string;
  };
  vocabulary: SentenceGeneratorVocabEntry[];
}

interface Diagnosis {
  title: string;
  detail: string;
}

interface AnswerFeedback {
  exercise: SentenceExercise;
  userAnswer: string;
  correct: boolean;
  diagnosis?: Diagnosis;
}

const PATTERN_GUIDES: Record<number, { structure: string; explanation: string }> = {
  0: {
    structure: "N1 は N2 です。",
    explanation:
      "は menandai topik yang sedang dibicarakan, sedangkan N2 berisi identitas atau statusnya. です menutup kalimat nominal dengan bentuk sopan. Dalam pola ini, は bukan dibaca 'ha', melainkan 'wa'.",
  },
  1: {
    structure: "N1 は N2 じゃありません。／N1 は N2 ではありません。",
    explanation:
      "Untuk menyangkal identitas, gunakan じゃありません atau bentuk yang lebih formal ではありません. Keduanya sudah merupakan bentuk negatif sopan, jadi jangan menambahkan です lagi setelahnya.",
  },
  2: {
    structure: "N1 は N2 ですか。",
    explanation:
      "Pertanyaan ya/tidak dibentuk dengan menambahkan か di akhir kalimat. Urutan N1, は, N2, dan です tetap sama seperti kalimat pernyataan; tanda tanya tidak wajib.",
  },
  3: {
    structure: "N1 は N2 の N3 です。",
    explanation:
      "の menghubungkan dua kata benda. N2 menyatakan organisasi atau institusi, sedangkan N3 menyatakan kedudukan atau peran seseorang di sana. Urutannya adalah organisasi dahulu, kemudian peran.",
  },
  4: {
    structure: "N1 も N2 です。",
    explanation:
      "も berarti 'juga' dan menggantikan は ketika informasi yang sama berlaku untuk topik lain. Jangan menulis はも sekaligus pada posisi topik yang sama.",
  },
  5: {
    structure: "Orang は angka + 歳です。／Orang は 何歳ですか。",
    explanation:
      "歳 adalah penghitung umur dan dibaca さい. Beberapa angka memiliki bacaan khusus, misalnya 十歳 dibaca じゅっさい dan 二十歳 lazim dibaca はたち. Untuk bertanya umur, gunakan 何歳ですか atau bentuk lebih sopan おいくつですか.",
  },
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function normalizeAnswer(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("ja-JP")
    .replace(/[\s、。！？?!,.・:;「」『』（）()]/gu, "");
}

/**
 * Dalam Romaji, partikel は ditulis "wa". WanaKana mengubah "wa" menjadi わ,
 * jadi ubah kembali menjadi は hanya pada posisi partikel topik yang diharapkan.
 */
function normalizeKanaSubmission(value: string, exercise: SentenceExercise): string {
  let converted = normalizeAnswer(toHiragana(toKana(value)));
  const expectedKana = normalizeAnswer(exercise.answerKana);
  const topicParticleIndex = expectedKana.indexOf("は");

  if (topicParticleIndex > 0) {
    const expectedSubject = expectedKana.slice(0, topicParticleIndex);
    const romanizedTopicParticle = expectedSubject + "わ";

    if (converted.startsWith(romanizedTopicParticle)) {
      converted = expectedSubject + "は" + converted.slice(romanizedTopicParticle.length);
    }
  }

  return converted;
}

function checkAnswer(value: string, exercise: SentenceExercise): boolean {
  const submitted = normalizeAnswer(value);
  const convertedKana = normalizeKanaSubmission(value, exercise);

  const exactJapaneseMatch = exercise.acceptedAnswers.some(
    (answer) => normalizeAnswer(answer) === submitted,
  );

  const kanaMatch = exercise.acceptedKanaAnswers.some(
    (answer) =>
      normalizeAnswer(answer) === submitted ||
      normalizeAnswer(answer) === convertedKana,
  );

  return exactJapaneseMatch || kanaMatch;
}

function diagnoseAnswer(value: string, exercise: SentenceExercise): Diagnosis | undefined {
  const submitted = normalizeAnswer(value);
  const submittedKana = normalizeKanaSubmission(value, exercise);
  const expectedKana = normalizeAnswer(exercise.answerKana);
  const expectedSurface = normalizeAnswer(exercise.answer);
  const isKanaOrRomaji = !/[\u3400-\u9fff]/u.test(value);
  const comparable = isKanaOrRomaji ? submittedKana : submitted;
  const expectedComparable = isKanaOrRomaji ? expectedKana : expectedSurface;
  const topicParticle = exercise.grammarIndex === 4 ? "も" : "は";
  const expectedTopicIndex = expectedComparable.indexOf(topicParticle);

  if (expectedTopicIndex > 0) {
    const subject = expectedComparable.slice(0, expectedTopicIndex);
    if (comparable.startsWith(subject)) {
      const typedParticle = comparable.slice(subject.length, subject.length + 1);
      if (typedParticle && typedParticle !== topicParticle) {
        if (exercise.grammarIndex === 4 && typedParticle === "は") {
          return {
            title: "Partikel は digunakan, padahal yang diminta adalah も",
            detail:
              "は menandai topik biasa, sedangkan も menambahkan arti 'juga'. Karena kalimat Indonesia memakai kata 'juga', も harus menggantikan は pada posisi topik.",
          };
        }

        if (exercise.grammarIndex !== 4 && typedParticle !== "は") {
          return {
            title: "Partikel topik belum tepat",
            detail:
              "Pola ini memakai は untuk menandai orang atau hal yang sedang dibicarakan. Partikel lain seperti が atau を memiliki fungsi berbeda, sehingga tidak bisa otomatis menggantikan は di sini.",
          };
        }
      }

      if (!typedParticle) {
        return {
          title: "Partikel setelah topik belum ditulis",
          detail:
            "Setelah subjek/topik, pola ini memerlukan は (atau も untuk makna 'juga'). Partikel tersebut menunjukkan hubungan antara topik dan informasi yang diterangkan.",
        };
      }
    }
  }

  if (exercise.grammarIndex === 0 && !comparable.endsWith("です")) {
    return {
      title: "Akhiran kalimat sopan belum tepat",
      detail:
        "Pola pernyataan identitas ini memerlukan です setelah kata benda yang menjelaskan identitas atau status. Tanpa です, kalimat belum mengikuti bentuk sopan yang sedang dilatih.",
    };
  }

  if (exercise.grammarIndex === 1 && !comparable.endsWith("じゃありません") && !comparable.endsWith("ではありません")) {
    return {
      title: "Bentuk negatif belum digunakan",
      detail:
        "Kalimat Indonesia memakai 'bukan', jadi identitas setelah は harus disangkal dengan じゃありません atau ではありません. ではありません lebih formal; keduanya tidak diikuti です lagi.",
    };
  }

  if (exercise.grammarIndex === 2 && !comparable.endsWith("ですか")) {
    return {
      title: "Penanda pertanyaan か belum ada",
      detail:
        "Kalimat ini menanyakan apakah suatu identitas benar. Tambahkan か setelah です. Urutan kata lainnya tidak perlu dibalik.",
    };
  }

  if (exercise.grammarIndex === 3) {
    const expectedComparableForNo = isKanaOrRomaji ? expectedKana : expectedSurface;
    const expectedParts = expectedComparableForNo.split("の");
    if (expectedParts.length === 2) {
      const beforeNo = expectedParts[0];
      const afterNo = expectedParts[1].replace(/です$/, "");
      const missingNo = beforeNo + afterNo;
      if (comparable.includes(missingNo) && !comparable.includes("の")) {
        return {
          title: "Partikel penghubung の belum ada",
          detail:
            "の diperlukan untuk menghubungkan nama organisasi/tempat dengan peran seseorang di sana. Susunannya adalah organisasi + の + pekerjaan/peran, bukan menempelkan kedua kata benda begitu saja.",
        };
      }
    }
  }

  if (exercise.grammarIndex === 4 && comparable.includes("は") && !comparable.includes("も")) {
    return {
      title: "Makna 'juga' belum ditandai",
      detail:
        "も menggantikan は ketika topik kedua memiliki informasi yang sama dengan topik sebelumnya. Menggunakan は saja membuat kalimat menjadi pernyataan biasa dan menghilangkan makna 'juga'.",
    };
  }

  if (exercise.grammarIndex === 5 && !comparable.includes("さい") && !comparable.includes("はたち") && !comparable.includes("歳") && !comparable.includes("才")) {
    return {
      title: "Penghitung usia belum tepat",
      detail:
        "Umur memerlukan penghitung 歳. Perhatikan bacaan khusus seperti 十歳（じゅっさい） dan 二十歳（はたち）. Jangan menerjemahkan angka ke bahasa Jepang tanpa menyertakan penghitung usianya.",
    };
  }

  return {
    title: "Jawaban belum cocok dengan variasi yang tersimpan",
    detail:
      "Belum tentu seluruh kalimatmu salah. Prototipe ini memeriksa kecocokan dengan jawaban dan variasi yang sudah didaftarkan. Periksa kembali partikel, urutan kata, serta akhiran kalimat. Susunan alternatif yang benar bisa saja belum masuk ke daftar jawaban.",
  };
}

export default function SentencePractice({
  grammarIndex,
  grammar,
  vocabulary,
}: SentencePracticeProps) {
  const pool = useMemo(
    () => buildN5Bab1ExercisePool(grammarIndex, vocabulary),
    [grammarIndex, vocabulary],
  );
  const vocabularyGroups = useMemo(
    () => getN5Bab1VocabularyGroups(vocabulary),
    [vocabulary],
  );

  const [queue, setQueue] = useState<SentenceExercise[]>([]);
  const [currentExercise, setCurrentExercise] = useState<SentenceExercise | null>(null);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [showUpdatedNotice, setShowUpdatedNotice] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const nextQueue = shuffle(pool);
    setQueue(nextQueue);
    setCurrentExercise(nextQueue[0] ?? null);
    setSeenIds(nextQueue[0] ? [nextQueue[0].id] : []);
    setAnswer("");
    setFeedback(null);
  }, [pool]);

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);

  const moveToNextExercise = () => {
    if (!currentExercise) return;

    const nextExercise = queue.find((item) => !seenIds.includes(item.id));

    if (nextExercise) {
      setCurrentExercise(nextExercise);
      setSeenIds((previous) => [...previous, nextExercise.id]);
      return;
    }

    const nextQueue = shuffle(pool.filter((item) => item.id !== currentExercise.id));
    setQueue(nextQueue);
    setSeenIds(nextQueue[0] ? [nextQueue[0].id] : [currentExercise.id]);
    setCurrentExercise(nextQueue[0] ?? currentExercise);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentExercise || !answer.trim()) return;

    const submittedAnswer = answer.trim();
    const correct = checkAnswer(submittedAnswer, currentExercise);

    setFeedback({
      exercise: currentExercise,
      userAnswer: submittedAnswer,
      correct,
      diagnosis: correct ? undefined : diagnoseAnswer(submittedAnswer, currentExercise),
    });
    setAnswer("");

    if (!correct) {
      setShowUpdatedNotice(false);
      return;
    }

    moveToNextExercise();
    setShowUpdatedNotice(true);

    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setShowUpdatedNotice(false), 2000);
  };

  if (!currentExercise) return null;

  const guide = PATTERN_GUIDES[grammarIndex];

  return (
    <section className="mt-5 rounded-xl border border-[#B8860B]/30 bg-[#1A1917] p-4 md:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold text-[#EAE6DD]">Latihan menerjemahkan</h4>
        <span className="rounded-full border border-[#B8860B]/30 bg-[#B8860B]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#D6AD4F]">
          LATIHAN OPSIONAL
        </span>
      </div>

      <p className="mb-2 text-xs text-[#A3A099]">
        Terjemahkan kalimat berikut ke bahasa Jepang:
      </p>
      <p className="mb-4 text-base font-semibold leading-relaxed text-[#EAE6DD]">
        {currentExercise.prompt}
      </p>

      <form onSubmit={handleSubmit} className="space-y-2">
        <label className="sr-only" htmlFor={"sentence-answer-" + grammarIndex}>
          Jawaban bahasa Jepang
        </label>
        <input
          id={"sentence-answer-" + grammarIndex}
          type="text"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          placeholder="Ketik dalam bahasa Jepang atau Romaji..."
          autoComplete="off"
          className="w-full rounded-lg border border-[#45413B] bg-[#121110] px-3.5 py-3 text-base text-[#EAE6DD] outline-none transition placeholder:text-[#77716A] focus:border-[#B8860B] focus:ring-1 focus:ring-[#B8860B]/40"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-[#817A73]">
            Bisa menggunakan kanji, kana, atau Romaji.
          </p>
          <button
            type="submit"
            disabled={!answer.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B8860B] px-4 py-2.5 text-sm font-bold text-[#171512] transition hover:bg-[#D6AD4F] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={14} />
            Periksa jawaban
          </button>
        </div>
      </form>

      {showUpdatedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300"
        >
          <Check size={13} />
          Benar! Kalimat diperbarui.
        </div>
      )}

      {feedback && (
        <div className="mt-4 space-y-3 border-t border-[#393530] pt-4">
          <div className="flex items-center gap-2">
            {feedback.correct ? (
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                Jawaban benar
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300">
                Perlu diperbaiki
              </span>
            )}
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Kalimat yang tadi dijawab
            </p>
            <p className="text-sm text-[#C7C1B7]">{feedback.exercise.prompt}</p>
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Jawaban kamu
            </p>
            <p className="break-words text-base leading-relaxed text-[#EAE6DD]">
              {feedback.userAnswer}
            </p>
          </div>

          {!feedback.correct && feedback.diagnosis && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                Bagian yang perlu diperiksa
              </p>
              <p className="text-sm font-semibold text-[#EAE6DD]">
                {feedback.diagnosis.title}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#C7C1B7]">
                {feedback.diagnosis.detail}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-[#B8860B]/20 bg-[#121110]/70 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#D6AD4F]">
              Jawaban yang lebih tepat
            </p>
            <JapaneseReading
              html={feedback.exercise.answer}
              kana={feedback.exercise.answerKana}
              contentClassName="text-[#EAE6DD] text-lg md:text-xl font-mincho leading-[2.4] tracking-wide"
              kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
              romajiClassName="mt-1 text-xs italic text-[#B8860B]"
              allowIndexFallback
            />
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Pembahasan pola grammar
            </p>
            {guide && (
              <>
                <p className="mb-1 font-semibold text-[#EAE6DD]">{guide.structure}</p>
                <p className="text-sm leading-6 text-[#C7C1B7]">{guide.explanation}</p>
              </>
            )}
            {grammar.explanation && (
              <p className="mt-2 border-t border-[#393530] pt-2 text-sm leading-6 text-[#A3A099]">
                {grammar.explanation}
              </p>
            )}
          </div>
        </div>
      )}

      {grammarIndex === 0 && (
      <details className="mt-4 border-t border-[#393530] pt-3">
        <summary className="cursor-pointer text-xs font-semibold text-[#A3A099] hover:text-[#EAE6DD]">
          Kelompok kosakata Bab 1
        </summary>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {vocabularyGroups.map((group) => (
            <div key={group.id} className="rounded-lg bg-[#121110]/60 p-3">
              <p className="mb-1 text-xs font-bold text-[#D6AD4F]">{group.label}</p>
              <p className="mb-2 text-[10px] leading-relaxed text-[#817A73]">
                {group.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.words.map((word) => (
                  <span
                    key={group.id + "-" + word.word}
                    title={word.meaning}
                    className="rounded-md border border-[#393530] px-2 py-1 text-xs text-[#C7C1B7]"
                  >
                    {word.word}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
      )}
    </section>
  );
}
