
"use client";

import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import { addRubyFromParentheticalReadings, formatGrammarNotation } from "@/lib/japanese-text";
import { trackFudeAnalyticsEvent } from "@/lib/analytics-events";

type Question = {
  id?: string;
  type: "grammar" | "vocab";
  question: string;
  sentence: string;
  options: string[];
};

type AnswerFeedback = {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
};

// =====================================================
// RANDOMIZER - FISHER YATES
// =====================================================

function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function pickQuestionsForAttempt(
  pool: Question[],
  babNumber: number
): Question[] {
  if (pool.length === 0) return [];

  const normalizedPool = pool.map((q, index) => ({
    ...q,
    id: q.id || `bab-${babNumber}-question-${index + 1}`,
  }));

  const storageKey = `jp-quiz-remaining-bab-${babNumber}`;

  let remainingIds: string[] = [];

  try {
    const saved = localStorage.getItem(storageKey);

    if (saved) {
      const parsed: unknown = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        remainingIds = parsed.filter(
          (id): id is string => typeof id === "string"
        );
      }
    }
  } catch {
    remainingIds = [];
  }

  const validIds = new Set(
    normalizedPool.map((q) => q.id)
  );

  remainingIds = [
    ...new Set(remainingIds.filter((id) => validIds.has(id))),
  ];

  if (remainingIds.length === 0) {
    remainingIds = shuffle(
      normalizedPool.map((q) => q.id)
    );
  }

  const selectedIds: string[] = [];
  const targetCount = Math.min(5, normalizedPool.length);

  while (selectedIds.length < targetCount) {
    if (remainingIds.length === 0) {
      const selectedSet = new Set(selectedIds);

      remainingIds = shuffle(
        normalizedPool
          .map((q) => q.id)
          .filter((id) => !selectedSet.has(id))
      );
    }

    const nextId = remainingIds.shift();

    if (nextId && !selectedIds.includes(nextId)) {
      selectedIds.push(nextId);
    }
  }

  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify(remainingIds)
    );
  } catch {
    // Kuis tetap berjalan jika penyimpanan tidak tersedia.
  }

  const questionMap = new Map(
    normalizedPool.map((q) => [q.id, q])
  );

const selectedQuestions: Question[] = [];

selectedIds.forEach((id) => {
  const question = questionMap.get(id);

  if (question) {
    selectedQuestions.push(question);
  }
});

return shuffle(selectedQuestions);
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function Quiz({
  babNumber = 1,
  onPass,
  onClose,
}: {
  babNumber?: number;
  onPass: (answers: Array<{ id: string; answer: string }>) => void;
  onClose: () => void;
}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Soal diambil dari server tanpa kunci jawaban.
  useEffect(() => {
    let active = true;

    const loadQuestions = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      setLoadError(false);
      setQuestions([]);

      try {
        const response = await fetch(`/api/quiz/chapter?bab=${babNumber}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as { questions?: Question[] };
        const pool = Array.isArray(data.questions) ? data.questions : [];
        if (!active) return;
        setQuestions(pickQuestionsForAttempt(pool, babNumber));
      } catch (error) {
        console.error("Gagal memuat soal bab:", error);
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadQuestions();

    return () => {
      active = false;
    };
  }, [babNumber, attempt]);

  // ---------------------------------------------------
  // RESET QUIZ
  // ---------------------------------------------------

  const resetQuiz = () => {
    setCurrentIndex(0);
    setScore(0);
    setAnswers({});
    setSelectedAnswer(null);
    setFeedback(null);
    setChecking(false);
    setCheckError(null);
    setIsAnswered(false);
    setIsFinished(false);
    setAttempt((value) => value + 1);
  };

  // ---------------------------------------------------
  // ANSWER
  // ---------------------------------------------------

  const handleAnswer = async (answer: string) => {
    if (isAnswered || checking) return;

    const currentQuestion = questions[currentIndex];
    if (!currentQuestion?.id) return;

    setSelectedAnswer(answer);
    setChecking(true);
    setCheckError(null);

    try {
      const response = await fetch("/api/quiz/chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bab: babNumber,
          id: currentQuestion.id,
          answer,
        }),
      });
      const data = (await response.json()) as Partial<AnswerFeedback>;
      if (!response.ok || typeof data.correct !== "boolean") {
        throw new Error("CHECK_FAILED");
      }

      const result: AnswerFeedback = {
        correct: data.correct,
        correctAnswer: String(data.correctAnswer ?? ""),
        explanation: String(data.explanation ?? ""),
      };

      setFeedback(result);
      setAnswers((previous) => ({
        ...previous,
        [currentQuestion.id as string]: answer,
      }));
      if (result.correct) setScore((prev) => prev + 1);
      setIsAnswered(true);
      setChecking(false);
    } catch (error) {
      console.error("Gagal memeriksa jawaban:", error);
      setSelectedAnswer(null);
      setChecking(false);
      setCheckError("Gagal memeriksa jawaban. Coba lagi.");
    }
  };

  // ---------------------------------------------------
  // NEXT QUESTION
  // ---------------------------------------------------

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setFeedback(null);
      setCheckError(null);
      setIsAnswered(false);
    } else {
      trackFudeAnalyticsEvent({
        name: "quiz_completed",
        category: "bab",
        key: `bab-${babNumber}`,
      });
      setIsFinished(true);
    }
  };

  // ---------------------------------------------------
  // EMPTY STATE
  // ---------------------------------------------------

  if (loading) {
    return (
      <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center text-[#A3A099]">
        Memuat soal latihan...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#A3A099] hover:text-white"
        >
          <X size={20} />
        </button>
        <p className="text-[#C93438]">Gagal memuat soal. Coba muat ulang.</p>
        <button
          onClick={resetQuiz}
          className="mt-4 px-4 py-2 bg-[#33312E] text-white rounded-lg"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#A3A099] hover:text-white"
        >
          <X size={20} />
        </button>

        <p className="text-[#A3A099]">
          Belum cukup data untuk membuat soal pada bab ini.
        </p>

        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-[#33312E] text-white rounded-lg"
        >
          Tutup
        </button>
      </div>
    );
  }

  const passingScore = Math.ceil(questions.length * 0.8);

  // ---------------------------------------------------
  // RESULT
  // ---------------------------------------------------

  if (isFinished) {
    const isPassed = score >= passingScore;

    return (
      <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center shadow-2xl relative max-h-[90vh] overflow-y-auto w-full">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#A3A099] hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <h3 className="text-2xl font-bold text-[#EAE6DD] mb-2">
          Kuis Selesai!
        </h3>

        <p className="text-[#A3A099] mb-6">
          Skor kamu:{" "}
          <span className="font-bold text-[#C93438]">
            {score} / {questions.length}
          </span>
        </p>

        {isPassed ? (
          <div className="space-y-4">
            <p className="text-green-500 font-bold mb-4">
              Hebat! Kamu lulus dan bisa lanjut.
            </p>

            <button
              onClick={() =>
                onPass(
                  questions.map((question) => ({
                    id: question.id || "",
                    answer: answers[question.id || ""] ?? "",
                  }))
                )
              }
              className="fude-btn w-full font-bold py-3"
            >
              Lanjut
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-red-500 font-bold mb-4">
              Yah, kamu belum lulus. Minimal harus benar {passingScore} soal.
            </p>

            <button
              onClick={resetQuiz}
              className="w-full flex items-center justify-center gap-2 bg-[#33312E] text-[#EAE6DD] font-bold py-3 rounded-xl hover:bg-[#44413D] transition-colors"
            >
              <RotateCcw size={18} />
              Ulangi Kuis
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------
  // QUESTION VIEW
  // ---------------------------------------------------

  const currentQ = questions[currentIndex];

  return (
    <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-4 sm:p-6 shadow-2xl relative max-h-[90dvh] overflow-y-auto w-full">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-[#A3A099] hover:text-white transition-colors bg-[#262523] p-1.5 rounded-full"
      >
        <X size={18} />
      </button>

      <div className="flex justify-between items-center mb-6 pr-8">
        <span className="text-sm font-bold text-[#A3A099]">
          SOAL {currentIndex + 1} DARI {questions.length}
        </span>

        <span className="text-sm font-bold text-[#B8860B]">
          Skor: {score}
        </span>
      </div>

      <div className="text-center mb-6">
        <JapaneseReading showRomaji={false} showKana={false} html={addRubyFromParentheticalReadings(formatGrammarNotation(currentQ.question))} allowIndexFallback contentClassName="text-base text-[#C7C1B5] mb-3 leading-relaxed" kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic text-[#A9A398]" />

        <JapaneseReading showRomaji={false} showKana={false} html={addRubyFromParentheticalReadings(formatGrammarNotation(currentQ.sentence))}
          allowIndexFallback
          contentClassName="text-2xl md:text-3xl font-bold text-[#EAE6DD] font-mincho leading-[2.3] [&_rt]:text-[0.55em] break-words"
          kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
          romajiClassName="mt-1 text-sm italic leading-relaxed text-[#A9A398]"
        />
      </div>

      <div className="space-y-3">
        {currentQ.options.map((opt, i) => {
          let btnClass =
            "bg-[#262523] border-[#33312E] text-[#EAE6DD] hover:border-[#C93438]/50";

          if (isAnswered && feedback) {
            if (opt === feedback.correctAnswer) {
              btnClass =
                "bg-green-900/30 border-green-500 text-green-200";
            } else if (opt === selectedAnswer) {
              btnClass =
                "bg-red-900/30 border-red-500 text-red-200";
            } else {
              btnClass =
                "bg-[#1A1918] border-[#33312E] opacity-50";
            }
          } else if (opt === selectedAnswer) {
            btnClass =
              "bg-[#262523] border-[#B8860B] text-[#EAE6DD]";
          }

          return (
            <button
              key={`${currentIndex}-${i}`}
              onClick={() => void handleAnswer(opt)}
              disabled={isAnswered || checking}
              className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${btnClass}`}
            >
              <JapaneseReading showRomaji={false} showKana={false} html={addRubyFromParentheticalReadings(formatGrammarNotation(opt))}
                  allowIndexFallback
                 contentClassName="font-mincho text-lg md:text-xl leading-[2] [&_rt]:text-[0.6em]"
                 kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                 romajiClassName="mt-1 text-xs italic text-[#A9A398]"
               />
            </button>
          );
        })}
      </div>

      {checking && (
        <p className="mt-4 text-center text-sm text-[#A3A099]">
          Memeriksa jawaban...
        </p>
      )}

      {checkError && (
        <p className="mt-4 text-center text-sm text-red-400">{checkError}</p>
      )}

      {isAnswered && feedback && (
        <div className="mt-6 space-y-4">
          <div className="space-y-3 text-sm">
            {feedback.correct ? (
              <p className="font-bold text-emerald-300">Benar!</p>
            ) : (
              <div className="rounded-xl border border-[#B8860B]/25 bg-[#B8860B]/[0.06] p-3">
                <p className="mb-1 font-semibold text-[#D6AD4F]">Jawaban yang benar:</p>
                <JapaneseReading showRomaji={false} showKana={false} html={addRubyFromParentheticalReadings(formatGrammarNotation(feedback.correctAnswer))}
                  allowIndexFallback
                  contentClassName="font-mincho text-lg text-[#EAE6DD] leading-[2]"
                  kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                  romajiClassName="mt-1 text-xs italic leading-relaxed text-[#A9A398]"
                />
              </div>
            )}

            <div className="rounded-xl border border-[#33312E] bg-[#121110]/70 p-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#A3A099]">Pembahasan</p>
              <JapaneseReading showRomaji={false} showKana={false} html={addRubyFromParentheticalReadings(formatGrammarNotation(feedback.explanation))}
                allowIndexFallback
                contentClassName="text-base text-[#A3A099] leading-relaxed"
                kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                romajiClassName="mt-1 text-xs italic leading-relaxed text-[#A9A398]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={nextQuestion}
              className="fude-btn font-bold px-6 py-2 whitespace-nowrap"
            >
              {currentIndex === questions.length - 1
                ? "Lihat Hasil"
                : "Selanjutnya"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
