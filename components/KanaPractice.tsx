"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Play,
  RotateCcw,
  StopCircle,
  XCircle,
} from "lucide-react";

type KanaPracticeCharacter = {
  kanji: string;
  romaji: string;
};

type KanaPracticeQuestion = {
  target: KanaPracticeCharacter;
  options: KanaPracticeCharacter[];
};

type PracticeFeedback = "correct" | "wrong" | "timeout";

type PracticeStats = {
  correct: number;
  incorrect: number;
  timedOut: number;
};

function shuffleItems<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function createQuestion(
  characters: KanaPracticeCharacter[],
  previousCharacter?: string
): KanaPracticeQuestion | null {
  const validCharacters = characters.filter(
    (character) => character.kanji.trim() && character.romaji.trim()
  );

  if (validCharacters.length < 4) return null;

  const targetPool =
    validCharacters.length > 1
      ? validCharacters.filter(
          (character) => character.kanji !== previousCharacter
        )
      : validCharacters;
  const target =
    targetPool[Math.floor(Math.random() * targetPool.length)] ??
    validCharacters[0];

  // Use distinct readings so that one question never has duplicate answers
  // such as both じ and ぢ appearing as "ji".
  const distractorsByReading = new Map<string, KanaPracticeCharacter>();

  for (const character of validCharacters) {
    if (
      character.romaji !== target.romaji &&
      !distractorsByReading.has(character.romaji)
    ) {
      distractorsByReading.set(character.romaji, character);
    }
  }

  const distractors = shuffleItems([...distractorsByReading.values()]).slice(
    0,
    3
  );

  if (distractors.length !== 3) return null;

  return {
    target,
    options: shuffleItems([target, ...distractors]),
  };
}

const EMPTY_STATS: PracticeStats = {
  correct: 0,
  incorrect: 0,
  timedOut: 0,
};

export default function KanaPractice({
  title,
  characters,
}: {
  title: string;
  characters: KanaPracticeCharacter[];
}) {
  const [isRunning, setIsRunning] = useState(false);
  const [question, setQuestion] = useState<KanaPracticeQuestion | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [stats, setStats] = useState<PracticeStats>(EMPTY_STATS);

  const startPractice = useCallback(() => {
    const firstQuestion = createQuestion(characters);
    if (!firstQuestion) return;

    setStats(EMPTY_STATS);
    setQuestion(firstQuestion);
    setQuestionNumber(1);
    setCountdown(3);
    setFeedback(null);
    setSelectedAnswer(null);
    setIsRunning(true);
  }, [characters]);

  const moveToNextQuestion = useCallback(() => {
    const nextQuestion = createQuestion(
      characters,
      question?.target.kanji
    );
    setQuestion(nextQuestion);
    setQuestionNumber((previous) => previous + 1);
    setCountdown(3);
    setFeedback(null);
    setSelectedAnswer(null);
  }, [characters, question]);

  useEffect(() => {
    if (!isRunning || !question || feedback !== null) return;

    const deadline = Date.now() + 3000;
    const interval = window.setInterval(() => {
      const remaining = deadline - Date.now();

      if (remaining <= 0) {
        window.clearInterval(interval);
        setCountdown(0);
        setStats((previous) => ({
          ...previous,
          timedOut: previous.timedOut + 1,
        }));
        setFeedback("timeout");
        return;
      }

      setCountdown(Math.ceil(remaining / 1000));
    }, 100);

    return () => window.clearInterval(interval);
  }, [isRunning, question, feedback]);

  useEffect(() => {
    if (!isRunning || feedback === null) return;

    const nextQuestionTimer = window.setTimeout(() => {
      moveToNextQuestion();
    }, 750);

    return () => window.clearTimeout(nextQuestionTimer);
  }, [feedback, isRunning, moveToNextQuestion]);

  const answerQuestion = (answer: string) => {
    if (!isRunning || !question || feedback !== null) return;

    setSelectedAnswer(answer);

    if (answer === question.target.romaji) {
      setStats((previous) => ({
        ...previous,
        correct: previous.correct + 1,
      }));
      setFeedback("correct");
      return;
    }

    setStats((previous) => ({
      ...previous,
      incorrect: previous.incorrect + 1,
    }));
    setFeedback("wrong");
  };

  const stopPractice = () => {
    setIsRunning(false);
    setQuestion(null);
    setFeedback(null);
    setSelectedAnswer(null);
  };

  const totalAnswered = stats.correct + stats.incorrect + stats.timedOut;
  const accuracy =
    totalAnswered > 0
      ? Math.round((stats.correct / totalAnswered) * 100)
      : 0;

  if (characters.length < 4) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#49302D] bg-[linear-gradient(145deg,rgba(38,29,27,0.98),rgba(22,20,19,0.98))] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.2)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[#D6AD4F]">
            LATIHAN KANA
          </p>
          <h4 className="mt-1 text-lg font-bold text-[#EAE6DD]">
            Latihan {title}
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#A3A099]">
            Kenali huruf dan pilih bacaannya sebelum waktu habis. Latihan
            mencakup semua karakter dari Dasar sampai Tenten dan Maru.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D6AD4F]/25 bg-[#D6AD4F]/[0.08] px-3 py-1.5 text-[10px] font-bold text-[#E7C875]">
          <Clock3 size={13} />
          3 detik / soal
        </span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#2F5145] bg-[#18352C]/50 p-3 text-center">
          <p className="text-[9px] font-bold tracking-wider text-[#83B7A0]">
            BENAR
          </p>
          <p className="mt-1 text-xl font-black tabular-nums text-[#A7E2C4]">
            {stats.correct}
          </p>
        </div>
        <div className="rounded-xl border border-[#563536] bg-[#3B2223]/50 p-3 text-center">
          <p className="text-[9px] font-bold tracking-wider text-[#D99A9A]">
            SALAH
          </p>
          <p className="mt-1 text-xl font-black tabular-nums text-[#F0B0B0]">
            {stats.incorrect}
          </p>
        </div>
        <div className="rounded-xl border border-[#51452D] bg-[#342B1C]/50 p-3 text-center">
          <p className="text-[9px] font-bold tracking-wider text-[#D8BD7B]">
            WAKTU HABIS
          </p>
          <p className="mt-1 text-xl font-black tabular-nums text-[#E7CE91]">
            {stats.timedOut}
          </p>
        </div>
      </div>

      {isRunning && question ? (
        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[10px] font-semibold text-[#A3A099]">
              Karakter ke-{questionNumber}
            </span>
            <span
              className={
                "text-xs font-black tabular-nums " +
                (countdown === 1 ? "text-[#F06A6E]" : "text-[#D6AD4F]")
              }
              aria-live="off"
            >
              {countdown} detik
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-[#39332D]">
            <div
              className={
                "h-full rounded-full transition-[width] duration-100 " +
                (countdown === 1
                  ? "bg-[#C93438]"
                  : "bg-gradient-to-r from-[#B8860B] to-[#E7C875]")
              }
              style={{ width: (countdown / 3) * 100 + "%" }}
            />
          </div>

          <div className="mt-5 rounded-2xl border border-[#3B3430] bg-[#171514]/80 px-4 py-6 text-center">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#A3A099]">
              HURUF APA INI?
            </p>
            <p
              className="mt-2 font-brush text-7xl leading-none text-[#F1EBDD] sm:text-8xl"
              aria-label="Karakter yang harus dibaca"
            >
              {question.target.kanji}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {question.options.map((option) => {
              const isCorrectOption =
                option.romaji === question.target.romaji;
              const isSelected = selectedAnswer === option.romaji;

              let optionClass =
                "border-[#3B3430] bg-[#211E1B] text-[#EAE6DD] hover:border-[#B8860B]/60 hover:bg-[#2A241B]";

              if (feedback !== null && isCorrectOption) {
                optionClass =
                  "border-[#3C8B68] bg-[#183D2D] text-[#B9F0D0]";
              } else if (feedback !== null && isSelected) {
                optionClass =
                  "border-[#A64C4F] bg-[#472426] text-[#FFC5C5]";
              }

              return (
                <button
                  key={option.romaji}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => answerQuestion(option.romaji)}
                  className={
                    "flex min-h-14 items-center justify-center rounded-xl border px-3 py-3 text-base font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD4F] disabled:cursor-default " +
                    optionClass
                  }
                >
                  {option.romaji}
                </button>
              );
            })}
          </div>

          {feedback !== null && (
            <div
              className={
                "mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold " +
                (feedback === "correct"
                  ? "border-[#3C8B68]/40 bg-[#183D2D]/70 text-[#B9F0D0]"
                  : "border-[#A64C4F]/40 bg-[#472426]/70 text-[#FFC5C5]")
              }
              role="status"
              aria-live="polite"
            >
              {feedback === "correct" ? (
                <CheckCircle2 size={16} className="shrink-0" />
              ) : (
                <XCircle size={16} className="shrink-0" />
              )}
              <span>
                {feedback === "correct"
                  ? "Benar!"
                  : feedback === "wrong"
                    ? "Belum tepat."
                    : "Waktu habis."}{" "}
                {question.target.kanji} dibaca {question.target.romaji}.
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={stopPractice}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#A64C4F]/35 bg-[#472426]/35 px-4 py-2.5 text-xs font-bold text-[#F0B0B0] transition hover:bg-[#472426]/60"
          >
            <StopCircle size={16} />
            Berhenti latihan
          </button>
        </div>
      ) : totalAnswered > 0 ? (
        <div className="mt-5 rounded-2xl border border-[#3B3430] bg-[#171514]/80 p-4 text-center">
          <p className="text-sm font-bold text-[#EAE6DD]">
            Latihan selesai
          </p>
          <p className="mt-1 text-xs text-[#A3A099]">
            Kamu sudah melewati {totalAnswered} karakter.
          </p>
          <div className="mt-4 flex items-center justify-center gap-5">
            <div>
              <p className="text-2xl font-black tabular-nums text-[#A7E2C4]">
                {stats.correct}
              </p>
              <p className="text-[10px] text-[#A3A099]">Benar</p>
            </div>
            <div>
              <p className="text-2xl font-black tabular-nums text-[#D6AD4F]">
                {accuracy}%
              </p>
              <p className="text-[10px] text-[#A3A099]">Akurasi</p>
            </div>
          </div>
          <button
            type="button"
            onClick={startPractice}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B8860B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#9A7009] active:scale-[0.99]"
          >
            <RotateCcw size={16} />
            Latihan lagi
          </button>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-[#3B3430] bg-[#171514]/80 p-4 text-center">
          <p className="text-sm font-semibold text-[#EAE6DD]">
            Siap menguji ingatanmu?
          </p>
          <p className="mt-1 text-xs leading-5 text-[#A3A099]">
            Pilihan ganda akan terus muncul secara acak tanpa batas soal. Kamu
            bisa berhenti kapan saja.
          </p>
          <p className="mt-2 text-[10px] text-[#817A73]">
            {characters.length} karakter dalam kelompok ini
          </p>
          <button
            type="button"
            onClick={startPractice}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B8860B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#9A7009] active:scale-[0.99]"
          >
            <Play size={16} fill="currentColor" />
            Mulai latihan
          </button>
        </div>
      )}
    </section>
  );
}
