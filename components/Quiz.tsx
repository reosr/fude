
"use client";

import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import AdsterraBanner from "@/components/AdsterraBanner";
import { addRubyFromParentheticalReadings, formatGrammarNotation } from "@/lib/japanese-text";
import { trackFudeAnalyticsEvent } from "@/lib/analytics-events";
import "./lesson/lesson-quiz.css";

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
      <div className="lq-card lq-card--center" role="status">
        <p className="lq-kicker">KUIS · BAB {babNumber}</p>
        <p className="lq-loading">Menyiapkan soal…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="lq-card lq-card--center">
        <button type="button" onClick={onClose} className="lq-close" aria-label="Tutup kuis">
          <X size={18} />
        </button>
        <p className="lq-kicker">KUIS · BAB {babNumber}</p>
        <p className="lq-state lq-state--bad">Gagal memuat soal. Coba muat ulang.</p>
        <button type="button" onClick={resetQuiz} className="lq-btn lq-btn--ghost">
          Coba lagi
        </button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="lq-card lq-card--center">
        <button type="button" onClick={onClose} className="lq-close" aria-label="Tutup kuis">
          <X size={18} />
        </button>
        <p className="lq-kicker">KUIS · BAB {babNumber}</p>
        <p className="lq-state">Belum cukup data untuk membuat soal pada bab ini.</p>
        <button type="button" onClick={onClose} className="lq-btn lq-btn--ghost">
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
      <div className="lq-card lq-card--result">
        <button type="button" onClick={onClose} className="lq-close" aria-label="Tutup kuis">
          <X size={18} />
        </button>

        {isPassed && (
          <span className="lq-result__stamp" aria-hidden="true">
            正
          </span>
        )}
        <p className="lq-kicker">KUIS SELESAI · BAB {babNumber}</p>
        <h3 className="lq-result__title">
          {isPassed ? "Hebat, kamu lulus." : "Yah, kamu belum lulus."}
          <svg className="lq-brush" viewBox="0 0 150 10" aria-hidden="true">
            <path d="M2 6 C30 2, 60 9, 100 5 S140 4, 148 6" />
          </svg>
        </h3>
        <p className="lq-result__score">
          <span>{score}</span>
          <small>dari {questions.length} soal</small>
        </p>
        <div className="lq-meter" aria-hidden="true">
          {questions.map((_, i) => (
            <span key={i} className={i < score ? "is-on" : undefined} />
          ))}
        </div>

        {isPassed ? (
          <>
            <p className="lq-result__note lq-result__note--ok">
              Kamu lulus dan bisa lanjut ke materi berikutnya.
            </p>
            <AdsterraBanner unit="square" className="my-2" />
            <div className="lq-actions">
              <button
                type="button"
                onClick={() =>
                  onPass(
                    questions.map((question) => ({
                      id: question.id || "",
                      answer: answers[question.id || ""] ?? "",
                    }))
                  )
                }
                className="lq-btn lq-btn--primary lq-btn--wide"
              >
                Lanjut
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="lq-result__note lq-result__note--warn">
              Minimal harus benar {passingScore} dari {questions.length} soal.
            </p>
            <div className="lq-actions">
              <button
                type="button"
                onClick={resetQuiz}
                className="lq-btn lq-btn--ghost lq-btn--wide"
              >
                <RotateCcw size={16} />
                Ulangi Kuis
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ---------------------------------------------------
  // QUESTION VIEW
  // ---------------------------------------------------

  const currentQ = questions[currentIndex];
  const total = questions.length;

  return (
    <div className="lq-card">
      <button type="button" onClick={onClose} className="lq-close" aria-label="Tutup kuis">
        <X size={18} />
      </button>

      <header className="lq-head">
        <div className="lq-head__lead">
          <span className="lq-no" aria-hidden="true">
            {String(currentIndex + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="lq-kicker">KUIS · BAB {babNumber}</p>
            <p className="lq-count">
              Soal {currentIndex + 1} <span>dari {total}</span>
            </p>
          </div>
        </div>
        <p className="lq-score">
          Skor <b>{score}</b>
        </p>
      </header>
      <ol className="lq-steps" aria-hidden="true">
        {questions.map((_, i) => (
          <li
            key={i}
            className={
              i === currentIndex
                ? "is-active"
                : i < currentIndex
                  ? "is-done"
                  : undefined
            }
          >
            {i + 1}
          </li>
        ))}
      </ol>

      <div className="lq-prompt">
        <JapaneseReading
          showRomaji={false}
          showKana={false}
          html={addRubyFromParentheticalReadings(formatGrammarNotation(currentQ.question))}
          allowIndexFallback
          contentClassName="lq-prompt__ask"
        />
        <div className="lq-sentence">
          <JapaneseReading
            showRomaji={false}
            showKana={false}
            html={addRubyFromParentheticalReadings(formatGrammarNotation(currentQ.sentence))}
            allowIndexFallback
            contentClassName="lq-sentence__jp"
          />
        </div>
      </div>

      <div className="lq-options">
        {currentQ.options.map((opt, i) => {
          let stateClass = "";

          if (isAnswered && feedback) {
            if (opt === feedback.correctAnswer) {
              stateClass = " is-correct";
            } else if (opt === selectedAnswer) {
              stateClass = " is-wrong";
            } else {
              stateClass = " is-dim";
            }
          } else if (opt === selectedAnswer) {
            stateClass = " is-picked";
          }

          return (
            <button
              key={`${currentIndex}-${i}`}
              type="button"
              onClick={() => void handleAnswer(opt)}
              disabled={isAnswered || checking}
              className={`lq-option${stateClass}`}
            >
              <span className="lq-option__key" aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="lq-option__text">
                <JapaneseReading
                  showRomaji={false}
                  showKana={false}
                  html={addRubyFromParentheticalReadings(formatGrammarNotation(opt))}
                  allowIndexFallback
                  contentClassName="lq-option__jp"
                />
              </span>
              <span className="lq-option__mark" aria-hidden="true">
                {stateClass === " is-correct" && <span className="lq-stamp">正</span>}
                {stateClass === " is-wrong" && <X size={16} />}
              </span>
            </button>
          );
        })}
      </div>

      {checking && (
        <p className="lq-check" role="status">
          Memeriksa jawaban…
        </p>
      )}

      {checkError && (
        <p className="lq-check lq-check--bad" role="alert">
          {checkError}
        </p>
      )}

      {isAnswered && feedback && (
        <div className="lq-feedback" aria-live="polite">
          <div className={`lq-verdict ${feedback.correct ? "lq-verdict--ok" : "lq-verdict--bad"}`}>
            <p className="lq-verdict__title">
              {feedback.correct ? "Tepat." : "Belum tepat."}
            </p>
            {!feedback.correct && (
              <div className="lq-answer">
                <p className="lq-answer__label">Jawaban yang benar</p>
                <JapaneseReading
                  showRomaji={false}
                  showKana={false}
                  html={addRubyFromParentheticalReadings(formatGrammarNotation(feedback.correctAnswer))}
                  allowIndexFallback
                  contentClassName="lq-answer__jp"
                />
              </div>
            )}
          </div>

          <div className="lq-note">
            <p className="lq-note__label">Pembahasan</p>
            <JapaneseReading
              showRomaji={false}
              showKana={false}
              html={addRubyFromParentheticalReadings(formatGrammarNotation(feedback.explanation))}
              allowIndexFallback
              contentClassName="lq-note__text"
            />
          </div>

          <div className="lq-actions">
            <button type="button" onClick={nextQuestion} className="lq-btn lq-btn--primary">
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
