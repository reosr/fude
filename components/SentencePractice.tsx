"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, Send } from "lucide-react";
import { toKana, toRomaji } from "wanakana";
import JapaneseReading from "@/components/JapaneseReading";
import {
  buildN5Bab1ExercisePool,
  type SentenceGeneratorVocabEntry,
  type SentenceExercise,
} from "@/lib/sentence-generator/n5-bab1";

interface SentencePracticeProps {
  grammarIndex: number;
  grammar: {
    pattern?: string;
    explanation?: string;
    meaning?: string;
  };
  vocabulary: SentenceGeneratorVocabEntry[];
}

interface AnswerFeedback {
  exercise: SentenceExercise;
  userAnswer: string;
  correct: boolean;
}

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

function checkAnswer(value: string, exercise: SentenceExercise): boolean {
  const submitted = normalizeAnswer(value);
  const convertedKana = normalizeAnswer(toKana(value));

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

export default function SentencePractice({
  grammarIndex,
  grammar,
  vocabulary,
}: SentencePracticeProps) {
  const pool = useMemo(
    () => buildN5Bab1ExercisePool(grammarIndex, vocabulary),
    [grammarIndex, vocabulary],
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

    // Mulai siklus baru tanpa mengulang soal yang baru saja dijawab.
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
                Belum cocok dengan jawaban di bank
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

          <div className="rounded-lg border border-[#B8860B]/20 bg-[#121110]/70 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#D6AD4F]">
              Jawaban yang tepat
            </p>
            <JapaneseReading
              html={feedback.exercise.answer}
              romaji={toRomaji(feedback.exercise.answerKana)}
              contentClassName="text-[#EAE6DD] text-lg md:text-xl font-mincho leading-[2.4] tracking-wide"
              kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
              romajiClassName="mt-1 text-xs italic text-[#B8860B]"
              allowIndexFallback
            />
          </div>

          <div>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#817A73]">
              Penjelasan materi
            </p>
            <p className="text-sm leading-6 text-[#C7C1B7]">
              {grammar.explanation || grammar.meaning || grammar.pattern}
            </p>
          </div>

          {!feedback.correct && (
            <p className="text-[11px] leading-relaxed text-[#817A73]">
              Pemeriksaan prototipe ini mencocokkan jawaban dengan variasi yang sudah terdaftar.
              Susunan lain yang sebenarnya benar mungkin belum tercakup.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
