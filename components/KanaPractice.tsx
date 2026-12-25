"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Play,
  RotateCcw,
  StopCircle,
  X,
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

const PRACTICE_DURATION_SECONDS = 5;
const PRACTICE_DURATION_MS = PRACTICE_DURATION_SECONDS * 1000;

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
  targetCharacter: KanaPracticeCharacter
): KanaPracticeQuestion | null {
  const validCharacters = characters.filter(
    (character) => character.kanji.trim() && character.romaji.trim()
  );

  if (validCharacters.length < 4) return null;

  const target = validCharacters.find(
    (character) => character.kanji === targetCharacter.kanji
  );

  if (!target) return null;

  // Keep all four readings distinct so one question has only one valid answer.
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
  onRoundComplete,
}: {
  title: string;
  characters: KanaPracticeCharacter[];
  /** Dipanggil sekali setiap satu putaran penuh (semua karakter sudah dijawab) selesai. */
  onRoundComplete?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [wasStopped, setWasStopped] = useState(false);
  const [question, setQuestion] = useState<KanaPracticeQuestion | null>(null);
  const [remainingCharacters, setRemainingCharacters] = useState<KanaPracticeCharacter[]>([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [characterInRound, setCharacterInRound] = useState(1);
  const [countdown, setCountdown] = useState(PRACTICE_DURATION_SECONDS);
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [stats, setStats] = useState<PracticeStats>(EMPTY_STATS);
  // Simpan callback di ref supaya identitasnya tidak memicu ulang timer antar-soal.
  const onRoundCompleteRef = useRef(onRoundComplete);
  useEffect(() => {
    onRoundCompleteRef.current = onRoundComplete;
  });

  const closePractice = useCallback(() => {
    setIsOpen(false);
    setIsRunning(false);
    setWasStopped(false);
    setQuestion(null);
    setRemainingCharacters([]);
    setRoundNumber(1);
    setCharacterInRound(1);
    setCountdown(PRACTICE_DURATION_SECONDS);
    setFeedback(null);
    setSelectedAnswer(null);
    setStats(EMPTY_STATS);
  }, []);

  const startPractice = useCallback(() => {
    const shuffledRound = shuffleItems(characters);
    const firstCharacter = shuffledRound[0];
    if (!firstCharacter) return;

    const firstQuestion = createQuestion(characters, firstCharacter);
    if (!firstQuestion) return;

    setIsOpen(true);
    setIsRunning(true);
    setWasStopped(false);
    setStats(EMPTY_STATS);
    setQuestion(firstQuestion);
    setRemainingCharacters(shuffledRound.slice(1));
    setRoundNumber(1);
    setCharacterInRound(1);
    setCountdown(PRACTICE_DURATION_SECONDS);
    setFeedback(null);
    setSelectedAnswer(null);
  }, [characters]);

  const moveToNextQuestion = useCallback(() => {
    const previousCharacter = question?.target.kanji;
    let nextCharacter: KanaPracticeCharacter;
    let nextRemainingCharacters: KanaPracticeCharacter[];

    if (remainingCharacters.length > 0) {
      nextCharacter = remainingCharacters[0];
      nextRemainingCharacters = remainingCharacters.slice(1);
      setCharacterInRound((previous) => previous + 1);
    } else {
      // Start a new shuffled round only after every character has appeared.
      onRoundCompleteRef.current?.();
      nextRemainingCharacters = shuffleItems(characters);
      if (
        previousCharacter &&
        nextRemainingCharacters.length > 1 &&
        nextRemainingCharacters[0].kanji === previousCharacter
      ) {
        const swapIndex = nextRemainingCharacters.findIndex(
          (character, index) =>
            index > 0 && character.kanji !== previousCharacter
        );
        if (swapIndex > 0) {
          [
            nextRemainingCharacters[0],
            nextRemainingCharacters[swapIndex],
          ] = [
            nextRemainingCharacters[swapIndex],
            nextRemainingCharacters[0],
          ];
        }
      }

      nextCharacter = nextRemainingCharacters[0];
      nextRemainingCharacters = nextRemainingCharacters.slice(1);
      setRoundNumber((previous) => previous + 1);
      setCharacterInRound(1);
    }

    setRemainingCharacters(nextRemainingCharacters);
    setQuestion(createQuestion(characters, nextCharacter));
    setCountdown(PRACTICE_DURATION_SECONDS);
    setFeedback(null);
    setSelectedAnswer(null);
  }, [characters, question, remainingCharacters]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePractice();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closePractice]);

  useEffect(() => {
    if (!isOpen || !isRunning || !question || feedback !== null) return;

    const deadline = Date.now() + PRACTICE_DURATION_MS;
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
  }, [isOpen, isRunning, question, feedback]);

  useEffect(() => {
    if (!isOpen || !isRunning || feedback === null) return;

    const nextQuestionTimer = window.setTimeout(() => {
      moveToNextQuestion();
    }, 750);

    return () => window.clearTimeout(nextQuestionTimer);
  }, [feedback, isOpen, isRunning, moveToNextQuestion]);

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
    setWasStopped(true);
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
    <>
      <section className="rounded-2xl border border-[#49302D] bg-[linear-gradient(145deg,rgba(38,29,27,0.98),rgba(22,20,19,0.98))] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.2)] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[#D6AD4F]">
              LATIHAN KANA
            </p>
            <h4 className="mt-1 text-lg font-bold text-[#EAE6DD]">
              Latihan {title}
            </h4>
            <p className="mt-1 text-xs leading-5 text-[#A3A099]">
              Semua karakter Dasar, Tenten, dan Maru muncul satu kali
              dalam urutan acak sebelum putaran berikutnya dimulai.
            </p>
          </div>
          <button
            type="button"
            onClick={startPractice}
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B8860B] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#B8860B]/15 transition hover:bg-[#9A7009] active:scale-[0.99] sm:w-auto"
          >
            <Play size={17} fill="currentColor" />
            Mulai latihan
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#49302D]/80 pt-3 text-[10px] text-[#A3A099]">
          <span>{characters.length} karakter tersedia</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 size={12} className="text-[#D6AD4F]" />
            5 detik per karakter
          </span>
          <span>4 pilihan jawaban</span>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-sm sm:p-6"
          onClick={closePractice}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="kana-practice-title"
            aria-describedby="kana-practice-description"
            onClick={(event) => event.stopPropagation()}
            className="my-auto max-h-[94vh] max-h-[94dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl border border-[#60443A] bg-[linear-gradient(145deg,#241D1A,#151312)] p-4 shadow-[0_28px_100px_rgba(0,0,0,0.65)] sm:p-6"
          >
            <header className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9px] font-black tracking-[0.2em] text-[#D6AD4F]">
                  LATIHAN KANA
                </p>
                <h2
                  id="kana-practice-title"
                  className="mt-1 text-xl font-bold text-[#F1EBDD]"
                >
                  Latihan {title}
                </h2>
                <p
                  id="kana-practice-description"
                  className="mt-1 max-w-sm text-xs leading-5 text-[#A3A099]"
                >
                  Tebak bacaan setiap karakter. Soal terus berlanjut sampai kamu
                  memilih berhenti.
                </p>
              </div>
              <button
                type="button"
                onClick={closePractice}
                aria-label="Tutup latihan"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#51413A] bg-[#302722] text-[#C8BEB2] transition hover:border-[#D6AD4F]/50 hover:text-white"
              >
                <X size={18} />
              </button>
            </header>

            <div className="mt-5 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-[#2F5145] bg-[#18352C]/50 p-2.5 text-center sm:p-3">
                <p className="text-[9px] font-bold tracking-wider text-[#83B7A0]">
                  BENAR
                </p>
                <p className="mt-1 text-xl font-black tabular-nums text-[#A7E2C4]">
                  {stats.correct}
                </p>
              </div>
              <div className="rounded-xl border border-[#563536] bg-[#3B2223]/50 p-2.5 text-center sm:p-3">
                <p className="text-[9px] font-bold tracking-wider text-[#D99A9A]">
                  SALAH
                </p>
                <p className="mt-1 text-xl font-black tabular-nums text-[#F0B0B0]">
                  {stats.incorrect}
                </p>
              </div>
              <div className="rounded-xl border border-[#51452D] bg-[#342B1C]/50 p-2.5 text-center sm:p-3">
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
                    Putaran {roundNumber} · Karakter {characterInRound}/{characters.length}
                  </span>
                  <span
                    className={
                      "text-sm font-black tabular-nums " +
                      (countdown <= 2
                        ? "text-[#F06A6E]"
                        : "text-[#D6AD4F]")
                    }
                    aria-live="off"
                  >
                    {countdown} detik
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#39332D]">
                  <div
                    className={
                      "h-full rounded-full transition-[width] duration-100 " +
                      (countdown <= 2
                        ? "bg-[#C93438]"
                        : "bg-gradient-to-r from-[#B8860B] to-[#E7C875]")
                    }
                    style={{
                      width:
                        (countdown / PRACTICE_DURATION_SECONDS) * 100 + "%",
                    }}
                  />
                </div>

                <div className="mt-5 rounded-2xl border border-[#3B3430] bg-[#171514]/90 px-4 py-6 text-center sm:py-8">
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
            ) : (
              <div className="mt-5 rounded-2xl border border-[#3B3430] bg-[#171514]/90 p-4 text-center sm:p-5">
                <p className="text-sm font-bold text-[#EAE6DD]">
                  {wasStopped ? "Latihan dihentikan" : "Latihan selesai"}
                </p>
                <p className="mt-1 text-xs text-[#A3A099]">
                  Kamu sudah melewati {totalAnswered} karakter.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-2xl font-black tabular-nums text-[#A7E2C4]">
                      {stats.correct}
                    </p>
                    <p className="text-[10px] text-[#A3A099]">Benar</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black tabular-nums text-[#F0B0B0]">
                      {stats.incorrect}
                    </p>
                    <p className="text-[10px] text-[#A3A099]">Salah</p>
                  </div>
                  <div>
                    <p className="text-2xl font-black tabular-nums text-[#D6AD4F]">
                      {accuracy}%
                    </p>
                    <p className="text-[10px] text-[#A3A099]">Akurasi</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={startPractice}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#B8860B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#9A7009] active:scale-[0.99]"
                  >
                    <RotateCcw size={16} />
                    Latihan lagi
                  </button>
                  <button
                    type="button"
                    onClick={closePractice}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#51413A] bg-[#302722] px-4 py-2.5 text-xs font-bold text-[#D8CEC2] transition hover:border-[#D6AD4F]/40 hover:text-white"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
            <p className="mt-4 text-center text-[10px] leading-5 text-[#817A73]">
              Semua {characters.length} karakter termasuk Dasar, Tenten, dan
              Maru · 5 detik untuk setiap karakter.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
