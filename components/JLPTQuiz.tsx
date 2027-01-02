"use client";

import { notifyFudeLocalDataChanged } from "@/lib/supabase/events";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { trackFudeAnalyticsEvent } from "@/lib/analytics-events";
import { isServerEconomyActive, submitJlptAttempt } from "@/lib/server-economy";
import {
  awardJlptCompletionXpOnce,
  awardJlptHighScoreBonusOnce,
  awardJlptPerfectRewardOnce,
  awardJlptLevelCompletionOnce,
} from "../lib/gamification";

import { syncNewCollectionUnlocks } from "../lib/profile-collections";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import type { JLPTTranscript } from "@/lib/jlpt-transcripts";
import FudeAudioPlayer from "@/components/FudeAudioPlayer";
import JapaneseReading from "@/components/JapaneseReading";
import { assetUrl } from "@/lib/asset-url";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import jlptOptionIndexMigrations from "@/data/jlpt-option-index-migrations.json";
import {
  ArrowLeft,
  Trophy,
  CheckCircle2,
  XCircle,
  BookOpen,
  RotateCcw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Check,
  Clock3,
  Grid3X3,
  X,
} from "lucide-react";

interface Question {
  question: string;
  options: string[];
  // Kunci jawaban dan pembahasan hanya ada di server, atau dikirim setelah ujian dinilai.
  answer?: number;
  explanation?: string;
  type?: "sentence-composition";
  correctOrder?: number[];
  starPosition?: number;
  passage?: string;
  image?: string;
  audioUrl?: string;
  dialogue?: { speaker: string; jp: string }[];
  itemType?: string;
  mondai?: string;
  instruction?: string;
  listeningPart?: 1 | 2 | 3 | 4 | 5;
  responseMode?: "printed-options" | "illustration-audio-options" | "audio-only-options";
  spokenQuestion?: string;
  spokenOptions?: string[];
}

type SectionId = "vocab" | "grammar" | "reading" | "listening";
type JLPTSections = Partial<Record<SectionId, Question[]>>;
type OptionIndexMigration = Partial<Record<SectionId, Record<string, number[]>>>;

const jlptOptionIndexMigrationsBySet = jlptOptionIndexMigrations as unknown as Record<string, OptionIndexMigration>;
const JLPT_OPTION_ORDER_VERSION = 2;
// Naikkan angka ini setiap kali soal dalam satu set diganti.
const JLPT_SET_CONTENT_VERSIONS: Record<string, number> = {
  "n3-set-1": 5,
  "n3-set-2": 3,
  "n5-set-5": 3,
  "n4-set-4": 4,
  "n4-set-5": 4,
  "n3-set-3": 4,
  "n3-set-4": 4,
  "n3-set-5": 4,
  "n4-set-3": 4,
  "n5-set-4": 3,
  "n5-set-1": 2,
  "n5-set-2": 2,
  "n4-set-1": 3,
  "n4-set-2": 2,
};

interface JLPTTestSet {
  id: string;
  title: string;
  level?: string;
  sections?: JLPTSections;
  examFormat?: {
    format?: string;
    timed?: boolean;
    testSections?: {
      id: string;
      label: string;
      minutes: number;
      dataSections: SectionId[];
    }[];
  };
}

interface JLPTQuizProps {
  testSet: JLPTTestSet;
  onBack: () => void;
  level: string;
  levelSetIds: string[];
}

type JlptGradeSection = {
  correct: number;
  total: number;
  answers: Record<string, number>;
  explanations: Record<string, string>;
  correctOrders: Record<string, number[]>;
  transcripts?: Record<string, JLPTTranscript>;
};

type JlptGradeData = {
  result: {
    totalCorrect: number;
    totalQuestions: number;
    scorePercent: number;
    perfect: boolean;
  };
  sections: Partial<Record<SectionId, JlptGradeSection>>;
};

interface SavedQuizResult {
  answers?: Record<string, Record<number, number>>;
  activeSection?: string;
  currentIndex?: number;
  sectionPositions?: Partial<Record<SectionId, number>>;
  isFinished?: boolean;
  isPerfect?: boolean;
  completedOnce?: boolean;
  scorePercent?: number;
  examDeadlines?: Partial<Record<ExamBlockId, number>>;
  expiredExamBlocks?: ExamBlockId[];
  answerOrderVersion?: number;
  contentVersion?: number;
}

// Jangan tampilkan bacaan otomatis pada soal yang sedang menguji bacaan
// kanji atau meminta memilih penulisan kanji dari petunjuk kana.
function canShowAutomaticReadingHint(
  sectionId: string,
  question: string,
  itemType?: string
): boolean {
  // Soal yang secara khusus menguji bacaan atau penulisan kanji tidak boleh
  // menerima furigana otomatis pada target maupun opsi jawabannya.
  if (itemType === "kanji-reading" || itemType === "orthography") {
    return false;
  }

  // Data soal boleh berisi tag ruby pada kata petunjuk seperti 読み方.
  // Hilangkan tag dan isi rt sebelum mendeteksi jenis soal agar target kanji
  // tetap terlindungi setelah furigana ditambahkan ke teks pendamping.
  const plainQuestion = question
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]*>/g, "");
  const asksKanjiReading = /読み方はどれですか|何と読みますか/.test(plainQuestion);
  const asksKanjiSpelling = sectionId === "vocab" && (
    /正しい(?:漢字|書き方)(?:はどれですか|を選んでください)/.test(plainQuestion) ||
    /「[^」]+」の「[^」]+」は、どれですか/.test(plainQuestion)
  );
  return !asksKanjiReading && !asksKanjiSpelling;
}

const SECTIONS = [
  { id: "vocab", label: "Kosakata (文字・語彙)" },
  { id: "grammar", label: "Tata Bahasa (文法)" },
  { id: "reading", label: "Membaca (読解)" },
  { id: "listening", label: "Mendengar (聴解)" },
] as const;

type ExamBlockId = "vocab" | "grammar-reading" | "listening";

const EXAM_BLOCK_ORDER: ExamBlockId[] = ["vocab", "grammar-reading", "listening"];

const EXAM_BLOCK_CONFIG = {
  vocab: {
    label: "Sesi 1 · Kosakata",
    minutes: { N5: 20, N4: 25, N3: 30 },
  },
  "grammar-reading": {
    label: "Sesi 2 · Tata Bahasa + Membaca",
    minutes: { N5: 40, N4: 55, N3: 70 },
  },
  listening: {
    label: "Sesi 3 · Mendengar",
    minutes: { N5: 30, N4: 35, N3: 40 },
  },
} as const;

function getExamBlockId(sectionId: SectionId): ExamBlockId {
  if (sectionId === "grammar" || sectionId === "reading") {
    return "grammar-reading";
  }
  return sectionId;
}

function createExamDeadline(minutes: number): number {
  return Date.now() + minutes * 60_000;
}

function formatExamTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getItemTypeLabel(itemType?: string): string | null {
  const labels: Record<string, string> = {
    "kanji-reading": "Membaca kanji",
    orthography: "Penulisan kanji",
    "contextually-defined-expressions": "Kosakata sesuai konteks",
    paraphrases: "Padanan makna",
    usage: "Penggunaan kata",
    "sentential-grammar-1": "Tata bahasa kalimat",
    "sentential-grammar-2": "Penyusunan kalimat",
    "text-grammar": "Tata bahasa dalam teks",
    "short-passage": "Bacaan pendek",
    "mid-size-passage": "Bacaan menengah",
    "information-retrieval": "Mencari informasi",
    "task-based-comprehension": "Memahami situasi dan tugas",
    "key-point-comprehension": "Memahami informasi penting",
    "verbal-expressions": "Ungkapan lisan",
    "quick-response": "Respons cepat",
  };
  return itemType ? labels[itemType] || null : null;
}

// N3 memakai lima mondai. N5/N4 memakai empat, jadi nomor 3 dan 4 berbeda arti.
function getListeningPartName(level: string, part?: number): string {
  const names =
    level === "N3"
      ? ["課題理解", "ポイント理解", "概要理解", "発話表現", "即時応答"]
      : ["課題理解", "ポイント理解", "発話表現", "即時応答"];
  return part ? names[part - 1] ?? "" : "";
}

const createEmptyAnswers = () => ({
  vocab: {},
  grammar: {},
  reading: {},
  listening: {},
});

function hasAllQuestionsAnswered(
  answers: Record<string, Record<number, number>>,
  sections?: JLPTSections
): boolean {
  let totalQuestions = 0;
  let answeredQuestions = 0;

  SECTIONS.forEach((section) => {
    const questions = sections?.[section.id] || [];
    const sectionAnswers = answers?.[section.id] || {};

    totalQuestions += questions.length;

    questions.forEach((question, index) => {
      const selectedAnswer = sectionAnswers[index];

      if (
        Number.isInteger(selectedAnswer) &&
        selectedAnswer >= 0 &&
        selectedAnswer < (question.options?.length || 0)
      ) {
        answeredQuestions++;
      }
    });
  });

  return totalQuestions > 0 && answeredQuestions === totalQuestions;
}

function getJlptLevel(testSet: JLPTTestSet): string {
  if (testSet?.level) {
    return String(testSet.level).toUpperCase();
  }

  const match = String(testSet?.id || "").match(/^(n[1-5])/i);

  return match ? match[1].toUpperCase() : "";
}

function persistQuizResult(
  storageKey: string,
  result: SavedQuizResult
): boolean {
  try {
    const setId = storageKey.startsWith("jlpt_result_")
      ? storageKey.slice("jlpt_result_".length)
      : "";
    const resultToSave = jlptOptionIndexMigrationsBySet[setId]
      ? { ...result, answerOrderVersion: JLPT_OPTION_ORDER_VERSION }
      : result;
    localStorage.setItem(
      storageKey,
      JSON.stringify({ ...resultToSave, contentVersion: JLPT_SET_CONTENT_VERSIONS[setId] })
    );
    notifyFudeLocalDataChanged(storageKey);
    return true;
  } catch (error) {
    console.error("Gagal menyimpan hasil ujian JLPT:", error);
    return false;
  }
}

function isSavedSetCompleted(setId: string): boolean {
  try {
    const saved = localStorage.getItem(`jlpt_result_${setId}`);

    if (!saved) return false;

    const parsed: SavedQuizResult = JSON.parse(saved);

    // Hanya flag riwayat yang sudah tervalidasi yang boleh
    // dihitung untuk hadiah penyelesaian level.
    return parsed.completedOnce === true;
  } catch {
    return false;
  }
}

function awardLevelCompletionIfReady(
  level: string,
  levelSetIds: string[]
) {
  if (!level || levelSetIds.length === 0) return;

  const allCompleted = levelSetIds.every((id) =>
    isSavedSetCompleted(id)
  );

  if (allCompleted) {
    awardJlptLevelCompletionOnce(level);
  }
}

export default function JLPTQuiz({
  testSet,
  onBack,
  level,
  levelSetIds,
}: JLPTQuizProps) {
  const { isAdmin } = useAdminAccess();
  const [activeSection, setActiveSection] =
    useState<SectionId>("vocab");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [sectionPositions, setSectionPositions] = useState<Record<SectionId, number>>({
    vocab: 0,
    grammar: 0,
    reading: 0,
    listening: 0,
  });

  const [userAnswers, setUserAnswers] = useState<
    Record<string, Record<number, number>>
  >(createEmptyAnswers());

  const [isFinished, setIsFinished] = useState(false);
  const [isPerfect, setIsPerfect] = useState(false);
  const [completedOnce, setCompletedOnce] = useState(false);

  const [showReview, setShowReview] = useState(false);
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showQuestionSheet, setShowQuestionSheet] = useState(false);
  useBodyScrollLock(showQuestionSheet || showConfirm);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [audioUnavailableUrl, setAudioUnavailableUrl] = useState<string | null>(null);
  const [completedAudioUrl, setCompletedAudioUrl] = useState<string | null>(null);
  const [examDeadlines, setExamDeadlines] = useState<Partial<Record<ExamBlockId, number>>>({});
  const [expiredExamBlocks, setExpiredExamBlocks] = useState<ExamBlockId[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [gradeData, setGradeData] = useState<JlptGradeData | null>(null);
  const [scoreSummary, setScoreSummary] = useState<
    JlptGradeData["result"] | null
  >(null);
  const [isGrading, setIsGrading] = useState(false);
  const gradeFetchFailedRef = useRef(false);

  useEffect(() => {
    if (!showQuestionSheet) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowQuestionSheet(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showQuestionSheet]);

  const storageKey = `jlpt_result_${testSet.id}`;
  const contentVersion = JLPT_SET_CONTENT_VERSIONS[testSet.id];
  // Set yang soalnya diganti tidak boleh memakai migrasi urutan opsi lama.
  const setOptionIndexMigrations = contentVersion
    ? undefined
    : jlptOptionIndexMigrationsBySet[testSet.id];
  const isLoaded = loadedStorageKey === storageKey;
  const currentLevel = (level || getJlptLevel(testSet)).toUpperCase();
  const isTimedExam = currentLevel === "N5" || currentLevel === "N4" || currentLevel === "N3";
  // Timer dan batas perpindahan sesi aktif untuk N5/N4 di semua lingkungan,
  // termasuk development lokal, supaya tampilan sama dengan produksi.
  const isTimerEnabled = isTimedExam;
  // Admin boleh melompat antar sesi di semua level; peserta lain
  // tetap mengikuti urutan sesi & kunci waktu.
  const canSkipSessionOrder = isAdmin;
  const activeExamBlock = getExamBlockId(activeSection);
  const activeExamMinutes = isTimedExam
    ? EXAM_BLOCK_CONFIG[activeExamBlock].minutes[currentLevel as "N5" | "N4" | "N3"]
    : 0;
  const isActiveBlockExpired =
    isTimerEnabled && !canSkipSessionOrder && expiredExamBlocks.includes(activeExamBlock);
  const activeExamBlockOrder = EXAM_BLOCK_ORDER.indexOf(activeExamBlock);
  const nextTimedSectionAfterExpiry = isActiveBlockExpired
    ? SECTIONS.find((section) => {
        const hasQuestions = (testSet.sections?.[section.id] || []).length > 0;
        const block = getExamBlockId(section.id);
        return hasQuestions &&
          EXAM_BLOCK_ORDER.indexOf(block) > activeExamBlockOrder &&
          !expiredExamBlocks.includes(block);
      })
    : undefined;
  const isFinalTimedBlockExpired = isTimerEnabled && isActiveBlockExpired && !nextTimedSectionAfterExpiry;

  // Simpan posisi aktif dan posisi terakhir pada setiap bagian.
  const saveProgress = (
    section: SectionId,
    index: number,
    answers = userAnswers
  ) => {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed: SavedQuizResult = saved ? JSON.parse(saved) : {};
      const updatedPositions: Record<SectionId, number> = {
        ...sectionPositions,
        [section]: index,
      };

      setSectionPositions(updatedPositions);
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          ...parsed,
          answers,
          activeSection: section,
          currentIndex: index,
          sectionPositions: updatedPositions,
          isFinished: false,
          isPerfect: false,
          completedOnce,
          answerOrderVersion: setOptionIndexMigrations ? JLPT_OPTION_ORDER_VERSION : parsed.answerOrderVersion,
          contentVersion,
        })
      );
    } catch (error) {
      console.error("Gagal menyimpan progress ujian JLPT:", error);
    }
  };

  // Simpan progres otomatis saat pengguna meninggalkan ujian via tombol kembali global.
  // Efek ini hanya jalan saat unmount; nilai terbaru dibaca lewat ref supaya tidak memicu loop setState.
  const progressSnapshotRef = useRef({
    isFinished,
    activeSection,
    currentIndex,
    userAnswers,
    sectionPositions,
    storageKey,
    completedOnce,
    hasMigrations: Boolean(setOptionIndexMigrations),
  });
  useEffect(() => {
    progressSnapshotRef.current = {
      isFinished,
      activeSection,
      currentIndex,
      userAnswers,
      sectionPositions,
      storageKey,
      completedOnce,
      hasMigrations: Boolean(setOptionIndexMigrations),
    };
  });
  useEffect(() => {
    return () => {
      const snap = progressSnapshotRef.current;
      if (snap.isFinished) return;
      try {
        const saved = localStorage.getItem(snap.storageKey);
        const parsed: SavedQuizResult = saved ? JSON.parse(saved) : {};
        const updatedPositions: Record<SectionId, number> = {
          ...snap.sectionPositions,
          [snap.activeSection]: snap.currentIndex,
        };
        localStorage.setItem(
          snap.storageKey,
          JSON.stringify({
            ...parsed,
            answers: snap.userAnswers,
            activeSection: snap.activeSection,
            currentIndex: snap.currentIndex,
            sectionPositions: updatedPositions,
            isFinished: false,
            isPerfect: false,
            completedOnce: snap.completedOnce,
            answerOrderVersion: snap.hasMigrations ? JLPT_OPTION_ORDER_VERSION : parsed.answerOrderVersion,
            contentVersion: JLPT_SET_CONTENT_VERSIONS[testSet.id],
          })
        );
      } catch (error) {
        console.error("Gagal menyimpan progress ujian JLPT:", error);
      }
    };
  }, []);

  // ==========================================
  // LOAD HASIL SEBELUMNYA
  // ==========================================
  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      let saved: string | null;

      try {
        saved = localStorage.getItem(storageKey);
      } catch (error) {
        console.error("Gagal membaca data ujian JLPT:", error);
        setStorageError("Progres ujian belum bisa dimuat. Coba muat ulang halaman.");
        setLoadedStorageKey(storageKey);
        return;
      }

    if (saved) {
      try {
        let parsed: SavedQuizResult = JSON.parse(saved);

        // Jawaban untuk versi soal lama dibuang; riwayat pernah selesai dipertahankan.
        if (contentVersion && parsed.contentVersion !== contentVersion) {
          parsed = {
            completedOnce: parsed.completedOnce === true || parsed.isFinished === true,
          };
          persistQuizResult(storageKey, parsed);
        }

        let savedAnswers: Record<string, Record<number, number>> = {
          ...createEmptyAnswers(),
          ...(parsed.answers || {}),
        };

        if (setOptionIndexMigrations && parsed.answerOrderVersion !== JLPT_OPTION_ORDER_VERSION) {
          const migratedAnswers: Record<string, Record<number, number>> = { ...savedAnswers };

          for (const section of SECTIONS) {
            const sectionMigrations = setOptionIndexMigrations[section.id] || {};
            const sectionAnswers: Record<number, number> = { ...(migratedAnswers[section.id] || {}) };

            for (const [questionIndexText, oldToNew] of Object.entries(sectionMigrations)) {
              const questionIndex = Number(questionIndexText);
              const oldAnswer = sectionAnswers[questionIndex];
              const newAnswer =
                typeof oldAnswer === "number" && Number.isInteger(oldAnswer)
                  ? oldToNew[oldAnswer]
                  : undefined;

              if (typeof newAnswer === "number" && Number.isInteger(newAnswer)) {
                sectionAnswers[questionIndex] = newAnswer;
              }
            }

            migratedAnswers[section.id] = sectionAnswers;
          }

          savedAnswers = migratedAnswers;
          if (!persistQuizResult(storageKey, {
            ...parsed,
            answers: savedAnswers,
            answerOrderVersion: JLPT_OPTION_ORDER_VERSION,
          })) {
            setStorageError("Progres lama belum berhasil disesuaikan. Jawaban tetap dipulihkan di sesi ini.");
          }
        }

        setExamDeadlines(parsed.examDeadlines || {});
        setExpiredExamBlocks(Array.isArray(parsed.expiredExamBlocks) ? parsed.expiredExamBlocks : []);
        setUserAnswers(savedAnswers);

        // Pulihkan posisi terakhir yang dibuka jika masih valid.
        const savedSection = SECTIONS.find(
          (section) =>
            section.id === parsed.activeSection &&
            (testSet.sections?.[section.id] || []).length > 0
        );

        const restoredSection = savedSection?.id || "vocab";
        const restoredQuestions =
          testSet.sections?.[restoredSection] || [];
        const restoredIndex =
          Number.isInteger(parsed.currentIndex) &&
          parsed.currentIndex! >= 0 &&
          parsed.currentIndex! < restoredQuestions.length
            ? parsed.currentIndex!
            : 0;

        const restoredPositions: Record<SectionId, number> = {
          vocab: 0,
          grammar: 0,
          reading: 0,
          listening: 0,
        };

        SECTIONS.forEach((section) => {
          const savedIndex = parsed.sectionPositions?.[section.id];
          const sectionLength = (testSet.sections?.[section.id] || []).length;

          if (
            Number.isInteger(savedIndex) &&
            savedIndex! >= 0 &&
            savedIndex! < sectionLength
          ) {
            restoredPositions[section.id] = savedIndex!;
          }
        });

        // Kompatibel dengan progress lama yang hanya menyimpan satu posisi aktif.
        restoredPositions[restoredSection] = restoredIndex;

        setActiveSection(restoredSection);
        setCurrentIndex(restoredIndex);
        setSectionPositions(restoredPositions);

        const hasAllAnswers = hasAllQuestionsAnswered(
          savedAnswers,
          testSet.sections
        );

        const totalQuestionCount = SECTIONS.reduce(
          (sum, section) => sum + (testSet.sections?.[section.id] || []).length,
          0
        );
        const savedPercent =
          typeof parsed.scorePercent === "number" ? parsed.scorePercent : 0;

        // Pada mode bertimer, peserta boleh menyelesaikan ujian dengan jawaban kosong.
        // Untuk level tanpa timer, semua soal tetap wajib dijawab sebelum selesai.
        const wasFinished = isTimedExam
          ? parsed.isFinished === true
          : hasAllAnswers && (parsed.isFinished === true || parsed.isPerfect === true);

        const wasPerfect =
          parsed.isPerfect === true &&
          (typeof parsed.scorePercent !== "number" || parsed.scorePercent === 100);

        setScoreSummary(
          wasFinished && totalQuestionCount > 0
            ? {
                totalCorrect: Math.round(
                  (savedPercent / 100) * totalQuestionCount
                ),
                totalQuestions: totalQuestionCount,
                scorePercent: savedPercent,
                perfect: wasPerfect,
              }
            : null
        );
        setGradeData(null);
        gradeFetchFailedRef.current = false;

        setIsFinished(wasFinished);
        setIsPerfect(wasPerfect);

        // completedOnce adalah riwayat penyelesaian yang tetap dipertahankan
        // walaupun pengguna mengulang set dan jawaban saat ini dikosongkan.
        const wasCompleted =
          parsed.completedOnce === true ||
          wasFinished ||
          wasPerfect;

        setCompletedOnce(wasCompleted);

        // Migrasikan hasil lama yang valid agar riwayatnya tetap tersimpan.
        if (
          wasCompleted &&
          (parsed.completedOnce !== true || typeof parsed.scorePercent !== "number")
        ) {
          const migratedResult = {
            ...parsed,
            answers: savedAnswers,
            isFinished: wasFinished,
            isPerfect: wasPerfect,
            completedOnce: true,
            scorePercent: savedPercent,
          };

          if (!persistQuizResult(storageKey, migratedResult)) {
            setStorageError("Riwayat ujian belum bisa diperbarui. Coba lagi.");
          }
        }

        // Pulihkan klaim reward secara idempoten dari hasil yang sudah tersimpan.
        // Ini menutup celah jika halaman tertutup setelah hasil disimpan,
        // tetapi sebelum seluruh fungsi reward selesai dijalankan.
        if (wasCompleted) {
          awardJlptCompletionXpOnce(testSet.id);
        }

        if (wasFinished && savedPercent >= 80) {
          awardJlptHighScoreBonusOnce(testSet.id);
        }

        // Hasil 100% tetap menjadi satu-satunya kondisi untuk reward Token
        // Perfect Score dan penguncian permanen Practice Set.
        if (wasPerfect) {
          awardJlptPerfectRewardOnce(testSet.id);
        }

        if (wasCompleted) {
          awardLevelCompletionIfReady(
            currentLevel,
            levelSetIds
          );
        }
      } catch (error) {
        console.error("Gagal load data ujian JLPT:", error);
      }
    } else {
      setUserAnswers(createEmptyAnswers());
      setScoreSummary(null);
      setGradeData(null);
      gradeFetchFailedRef.current = false;
      setIsFinished(false);
      setIsPerfect(false);
      setCompletedOnce(false);
      setExamDeadlines({});
      setExpiredExamBlocks([]);
      setRemainingSeconds(null);
      setSectionPositions({
        vocab: 0,
        grammar: 0,
        reading: 0,
        listening: 0,
      });
    }

    setShowReview(false);
    setShowConfirm(false);

    if (!saved) {
      setActiveSection("vocab");
      setCurrentIndex(0);
    }

    setLoadedStorageKey(storageKey);

      // Sinkronkan koleksi setelah hasil lama selesai dimigrasikan.
      syncNewCollectionUnlocks();
    });

    return () => {
      active = false;
    };
  }, [storageKey, testSet, currentLevel, levelSetIds, isTimedExam, setOptionIndexMigrations, contentVersion]);

  // Ambil kunci jawaban & pembahasan dari server hanya setelah ujian selesai
  // (misalnya saat hasil lama dipulihkan dari penyimpanan).
  useEffect(() => {
    if (!isLoaded || !isFinished || gradeData || isGrading) return;
    if (gradeFetchFailedRef.current) return;

    let active = true;
    const loadGrade = async () => {
      try {
        const response = await fetch("/api/quiz/jlpt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: currentLevel,
            setId: testSet.id,
            answers: userAnswers,
          }),
        });
        const data = (await response.json()) as Partial<JlptGradeData>;
        if (!response.ok || !data.result) {
          throw new Error("JLPT_GRADE_FAILED");
        }
        if (!active) return;
        setGradeData({
          result: data.result,
          sections: data.sections ?? {},
        });
        setScoreSummary(data.result);
      } catch (error) {
        console.error("Gagal memuat pembahasan JLPT:", error);
        gradeFetchFailedRef.current = true;
      }
    };
    void loadGrade();

    return () => {
      active = false;
    };
  }, [isLoaded, isFinished, gradeData, isGrading, currentLevel, testSet.id, userAnswers]);

  // Timer memakai deadline absolut agar tetap akurat setelah reload.
  // Grammar dan Reading berbagi satu deadline, sama seperti sesi resmi N5/N4.
  useEffect(() => {
    if (!isLoaded || !isTimerEnabled || isFinished || isPerfect) return;

    const deadline = examDeadlines[activeExamBlock];

    // Timer baru berjalan setelah jawaban pertama pada sesi ini dikirim.
    if (!deadline) {
      const clearTimer = window.setTimeout(() => setRemainingSeconds(null), 0);
      return () => window.clearTimeout(clearTimer);
    }

    if (expiredExamBlocks.includes(activeExamBlock)) return;

    const updateTimer = () => {
      const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemainingSeconds(secondsLeft);

      if (secondsLeft === 0 && !expiredExamBlocks.includes(activeExamBlock)) {
        const updatedExpired = [...expiredExamBlocks, activeExamBlock];
        setExpiredExamBlocks(updatedExpired);

        try {
          const saved = localStorage.getItem(storageKey);
          const parsed: SavedQuizResult = saved ? JSON.parse(saved) : {};
          persistQuizResult(storageKey, {
            ...parsed,
            examDeadlines: {
              ...examDeadlines,
              [activeExamBlock]: deadline,
            },
            expiredExamBlocks: updatedExpired,
          });
        } catch (error) {
          console.error("Gagal menyimpan akhir waktu sesi JLPT:", error);
        }
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(intervalId);
  }, [
    isLoaded,
    isTimerEnabled,
    isFinished,
    isPerfect,
    activeExamBlock,
    activeExamMinutes,
    examDeadlines,
    expiredExamBlocks,
    storageKey,
  ]);

  // ==========================================
  // RESET / ULANGI UJIAN
  // ==========================================
  const handleReset = () => {
    // Set sempurna tidak boleh diulang agar status Perfect tetap terjaga.
    if (isPerfect) return;

    let previouslyCompleted = completedOnce;

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed: SavedQuizResult = JSON.parse(saved);

        const savedAnswers = {
          ...createEmptyAnswers(),
          ...(parsed.answers || {}),
        };
        const hasAllAnswers = hasAllQuestionsAnswered(
          savedAnswers,
          testSet.sections
        );

        previouslyCompleted =
          previouslyCompleted ||
          parsed.completedOnce === true ||
          (hasAllAnswers &&
            (parsed.isFinished === true || parsed.isPerfect === true));
      }
    } catch {
      // Abaikan data lama yang tidak valid.
    }

    const emptyAnswers = createEmptyAnswers();

    // Riwayat penyelesaian tetap dipertahankan.
    const resetResult = {
      answers: emptyAnswers,
      activeSection: "vocab",
      currentIndex: 0,
      sectionPositions: {
        vocab: 0,
        grammar: 0,
        reading: 0,
        listening: 0,
      },
      isFinished: false,
      isPerfect: false,
      completedOnce: previouslyCompleted,
      examDeadlines: {},
      expiredExamBlocks: [],
    };

    if (!persistQuizResult(storageKey, resetResult)) {
      setStorageError("Ujian belum bisa diulang sekarang. Coba lagi.");
      return;
    }

    setStorageError(null);
    setUserAnswers(emptyAnswers);
    setIsFinished(false);
    setIsPerfect(false);
    setCompletedOnce(previouslyCompleted);
    setExamDeadlines({});
    setExpiredExamBlocks([]);
    setRemainingSeconds(null);
    setShowReview(false);
    setActiveSection("vocab");
    setCurrentIndex(0);
    setSectionPositions({
      vocab: 0,
      grammar: 0,
      reading: 0,
      listening: 0,
    });
    setShowConfirm(false);
    setGradeData(null);
    setScoreSummary(null);
    setIsGrading(false);
    gradeFetchFailedRef.current = false;
  };

  const currentQuestions: Question[] =
    testSet.sections?.[activeSection] || [];

  const currentQ = currentQuestions[currentIndex];

  const totalQuestionsInSection = currentQuestions.length;

  // Simpan posisi terakhir agar ujian dapat dilanjutkan
  // dari bagian dan nomor soal yang sama setelah halaman dibuka ulang.
  useEffect(() => {
    if (!isLoaded || isFinished || isPerfect) return;

    try {
      const saved = localStorage.getItem(storageKey);
      const parsed: SavedQuizResult = saved ? JSON.parse(saved) : {};

      persistQuizResult(storageKey, {
        ...parsed,
        answers: userAnswers,
        activeSection,
        currentIndex,
        sectionPositions,
        isFinished: false,
        isPerfect: false,
        completedOnce,
        examDeadlines,
        expiredExamBlocks,
      });
    } catch (error) {
      console.error("Gagal menyimpan posisi ujian JLPT:", error);
    }
  }, [
    isLoaded,
    isFinished,
    isPerfect,
    storageKey,
    userAnswers,
    activeSection,
    currentIndex,
    sectionPositions,
    completedOnce,
    examDeadlines,
    expiredExamBlocks,
  ]);

  const handleAnswer = (optIndex: number) => {
  // Mulai timer sesi saat jawaban pertama dikirim.
  if (
    isTimerEnabled &&
    !isFinished &&
    !isPerfect &&
    !isActiveBlockExpired &&
    !examDeadlines[activeExamBlock]
  ) {
    const deadline = createExamDeadline(activeExamMinutes);
    const updatedDeadlines = {
      ...examDeadlines,
      [activeExamBlock]: deadline,
    };
    setExamDeadlines(updatedDeadlines);
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed: SavedQuizResult = saved ? JSON.parse(saved) : {};
      persistQuizResult(storageKey, {
        ...parsed,
        examDeadlines: updatedDeadlines,
        expiredExamBlocks,
      });
    } catch (error) {
      console.error("Gagal menyimpan waktu sesi JLPT:", error);
    }
  }

  if (isFinished || isPerfect || isActiveBlockExpired) return;
  if (currentQ?.audioUrl && audioUnavailableUrl === currentQ.audioUrl) return;
  if (
    isTimedExam &&
    activeSection === "listening" &&
    currentQ?.audioUrl &&
    completedAudioUrl !== currentQ.audioUrl
  ) return;

  const updatedAnswers = {
    ...userAnswers,
    [activeSection]: {
      ...userAnswers[activeSection],
      [currentIndex]: optIndex,
    },
  };

  setUserAnswers(updatedAnswers);

  const answerSaved = persistQuizResult(storageKey, {
    answers: updatedAnswers,
    activeSection,
    currentIndex,
    isFinished: false,
    isPerfect: false,
    completedOnce,
    examDeadlines,
    expiredExamBlocks,
  });

  if (answerSaved) setStorageError(null);
  else setStorageError("Jawaban belum berhasil disimpan. Periksa penyimpanan perangkat, lalu coba lagi.");
};

  // ==========================================
  // HITUNG SOAL YANG BELUM DIJAWAB
  // ==========================================
  let totalUnanswered = 0;

  SECTIONS.forEach((section) => {
    const questions = testSet.sections?.[section.id] || [];

    questions.forEach((_, index) => {
      if (userAnswers[section.id]?.[index] === undefined) {
        totalUnanswered++;
      }
    });
  });

  // ==========================================
  // NAVIGASI SOAL
  // ==========================================
  const goToSection = (sectionId: SectionId, allowTimedTransition = false) => {
    if (
      isTimerEnabled &&
      !canSkipSessionOrder &&
      !allowTimedTransition &&
      getExamBlockId(sectionId) !== activeExamBlock
    ) return;
    if (
      isTimerEnabled &&
      !canSkipSessionOrder &&
      expiredExamBlocks.includes(getExamBlockId(sectionId))
    ) return;

    const questions = testSet.sections?.[sectionId] || [];
    if (questions.length === 0) return;

    const savedIndex = sectionPositions[sectionId] ?? 0;
    const targetIndex = Math.min(
      Math.max(savedIndex, 0),
      questions.length - 1
    );

    saveProgress(sectionId, targetIndex);
    setActiveSection(sectionId);
    setCurrentIndex(targetIndex);
    setShowQuestionSheet(false);
  };

  const hasPreviousQuestion = () => {
    if (isTimerEnabled) {
      // Listening is one-way; Grammar and Reading share one block.
      if (activeExamBlock === "listening") return false;
      if (currentIndex > 0) return true;
      if (activeExamBlock === "grammar-reading") {
        return activeSection === "reading" &&
          (testSet.sections?.grammar || []).length > 0;
      }
      return false;
    }
    if (currentIndex > 0) return true;

    const currentSectionIndex = SECTIONS.findIndex(
      (section) => section.id === activeSection
    );

    return SECTIONS.slice(0, currentSectionIndex).some(
      (section) =>
        (testSet.sections?.[section.id] || []).length > 0 &&
        !(isTimerEnabled && expiredExamBlocks.includes(getExamBlockId(section.id)))
    );
  };

  const previousQuestion = () => {
    if (currentIndex > 0) {
      const previousIndex = currentIndex - 1;
      saveProgress(activeSection, previousIndex);
      setCurrentIndex(previousIndex);
      setShowQuestionSheet(false);
      return;
    }

    const currentSectionIndex = SECTIONS.findIndex(
      (section) => section.id === activeSection
    );

    const previousSection = SECTIONS
      .slice(0, currentSectionIndex)
      .reverse()
      .find(
        (section) =>
          (testSet.sections?.[section.id] || []).length > 0 &&
          !(isTimerEnabled && expiredExamBlocks.includes(getExamBlockId(section.id)))
      );

    if (previousSection) {
      const previousIndex =
        (testSet.sections?.[previousSection.id] || []).length - 1;
      saveProgress(previousSection.id, previousIndex);
      setActiveSection(previousSection.id);
      setCurrentIndex(previousIndex);
      setShowQuestionSheet(false);
    }
  };

  const nextQuestion = () => {
    if (isActiveBlockExpired) return;

    if (currentIndex < totalQuestionsInSection - 1) {
      const nextIndex = currentIndex + 1;
      saveProgress(activeSection, nextIndex);
      setCurrentIndex(nextIndex);
      setShowQuestionSheet(false);
      return;
    }

    const currentSectionIndex = SECTIONS.findIndex(
      (section) => section.id === activeSection
    );

    const nextSection = SECTIONS
      .slice(currentSectionIndex + 1)
      .find(
        (section) =>
          (testSet.sections?.[section.id] || []).length > 0 &&
          !(isTimerEnabled && expiredExamBlocks.includes(getExamBlockId(section.id)))
      );

    if (nextSection) {
      saveProgress(nextSection.id, 0);
      setCurrentIndex(0);
      setActiveSection(nextSection.id);
      setShowQuestionSheet(false);
    } else {
      setShowConfirm(true);
    }
  };

  const handlePrimaryExamAction = () => {
    if (isActiveBlockExpired) {
      if (nextTimedSectionAfterExpiry) {
        goToSection(nextTimedSectionAfterExpiry.id, true);
      } else {
        setShowConfirm(true);
      }
      return;
    }

    nextQuestion();
  };

  // ==========================================
  // HITUNG SKOR
  // ==========================================
  const totalQuestions = SECTIONS.reduce(
    (sum, section) => sum + (testSet.sections?.[section.id] || []).length,
    0
  );
  const gradeTotals = gradeData?.result ?? scoreSummary;
  const totalCorrect = gradeTotals?.totalCorrect ?? 0;
  const totalScorePercent = gradeTotals?.scorePercent ?? 0;
  const cannotFinish = (!isTimedExam && totalUnanswered > 0) || totalQuestions === 0;
  const isPassed = totalQuestions > 0 && totalScorePercent >= 60;

  const answeredQuestions = Math.max(0, totalQuestions - totalUnanswered);
  const overallProgress = totalQuestions > 0
    ? Math.round((answeredQuestions / totalQuestions) * 100)
    : 0;

  if (!isLoaded) return null;

  // ==========================================
  // TAMPILAN 1: HALAMAN HASIL SKOR
  // ==========================================
  if (isFinished && !showReview) {
    return (
      <div className={`jlpt-result ${isPassed ? "jlpt-result--pass" : ""} ${isPerfect ? "jlpt-result--perfect" : ""} relative mt-8 overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-8 text-center shadow-[0_18px_50px_rgba(0,0,0,0.35)]`} style={{ backgroundImage: "linear-gradient(160deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 45%, rgb(var(--fp-card-deep)))" }}>
        <Trophy
          className="jlpt-result__trophy mx-auto text-[rgb(var(--fp-gold))] mb-4"
          size={64}
        />

        <h3 className="text-3xl font-bold text-[rgb(var(--fp-text))] mb-2">
          Ujian Selesai!
        </h3>

        <p className="text-[rgb(var(--fp-muted))] mb-8">
          Berikut adalah rincian skor kamu untuk {testSet.title}.
        </p>

        <div className="bg-[rgb(var(--fp-card-raised))] border border-[rgb(var(--fp-gold)/0.3)] rounded-2xl p-6 mb-8 max-w-md mx-auto relative overflow-hidden">
          {isPassed && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-10 rotate-[-14deg] rounded-full border-[3px] border-[rgb(var(--fp-accent)/0.75)] bg-[rgb(var(--fp-accent)/0.5)] px-3 py-2 text-center text-[rgb(var(--fp-accent)/0.85)] shadow-sm motion-reduce:rotate-0 animate-in fade-in zoom-in-95">
              <span className="block font-mincho text-2xl font-black leading-none">
                合格
              </span>
              <span className="block text-[9px] font-bold tracking-[0.2em]">
                LULUS
              </span>
            </div>
          )}
          <div className="absolute top-0 right-0 w-24 h-24 bg-[rgb(var(--fp-gold)/0.1)] rounded-full blur-2xl -mr-5 -mt-5"></div>

          <p className="text-sm font-bold text-[rgb(var(--fp-gold))] uppercase tracking-wider mb-2">
            Akurasi Jawaban Latihan
          </p>

          <div className="flex items-end justify-center gap-1">
            <span className="text-6xl font-black text-[rgb(var(--fp-text))]">
              {totalScorePercent}
            </span>

            <span className="text-2xl font-bold text-[rgb(var(--fp-muted))] mb-2">
              %
            </span>
          </div>

          <p className="text-sm text-[rgb(var(--fp-muted))] mt-2">
            {totalCorrect} Benar dari {totalQuestions} Soal
          </p>
          <p className="mt-2 text-xs text-[rgb(var(--fp-muted))]">
            Persentase ini adalah hitungan benar Fude, bukan skor skala resmi JLPT.
          </p>

          {isPerfect && (
            <div className="mt-5 inline-flex items-center gap-2 bg-[rgb(var(--fp-gold)/0.15)] border border-[rgb(var(--fp-gold)/0.4)] text-[rgb(var(--fp-gold-bright))] px-4 py-2 rounded-full text-sm font-bold">
              <CheckCircle2 size={17} />
              Selesai Sempurna
            </div>
          )}

          {isPassed && !isPerfect && (
            <div className="mt-5 inline-flex items-center gap-2 bg-[rgb(var(--fp-accent)/0.1)] border border-[rgb(var(--fp-accent)/0.3)] text-[rgb(var(--fp-accent))] px-4 py-2 rounded-full text-sm font-bold">
              <CheckCircle2 size={17} />
              Lulus (skor {totalScorePercent}%)
            </div>
          )}

          {!isPassed && (
            <div className="mt-5 inline-flex items-center gap-2 bg-[rgb(var(--fp-track))] border border-[rgb(var(--fp-gold-dark))] text-[rgb(var(--fp-muted))] px-4 py-2 rounded-full text-sm font-bold">
              <XCircle size={17} />
              Belum lulus (minimal 60%)
            </div>
          )}

          {isPerfect && (
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-3">
              Kamu mendapatkan 100 token. Set ini sudah terkunci
              dan tidak dapat diulang.
            </p>
          )}
        </div>

        <div className="jlpt-result__sections space-y-3 mb-8 text-left max-w-md mx-auto">
          {SECTIONS.map((section, sectionIndex) => {
            const questions =
              testSet.sections?.[section.id] || [];

            if (questions.length === 0) return null;

            const correct = gradeData?.sections?.[section.id]?.correct ?? 0;

            const scorePercent = Math.round(
              (correct / questions.length) * 100
            );

            return (
              <div
                key={section.id}
                style={{ "--i": sectionIndex } as CSSProperties}
                className="jlpt-result-section rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised)/0.6)] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[rgb(var(--fp-text))]">
                      {section.label}
                    </p>

                    <p className="text-xs text-[rgb(var(--fp-muted))]">
                      {questions.length} Soal
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={`text-lg font-black tabular-nums ${
                        scorePercent >= 60
                          ? "text-[rgb(var(--fp-success))]"
                          : "text-[rgb(var(--fp-accent))]"
                      }`}
                    >
                      {scorePercent}%
                    </p>

                    <p className="text-xs text-[rgb(var(--fp-muted))]">
                      {correct} Benar
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                  <div
                    className={`jlpt-result-section__fill h-full rounded-full ${scorePercent >= 60 ? "bg-[rgb(var(--fp-success))]" : "bg-[rgb(var(--fp-accent))]"}`}
                    style={{ width: `${scorePercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
          <button
            onClick={() => setShowReview(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[rgb(var(--fp-gold-soft))] to-[rgb(var(--fp-gold))] py-3 font-bold text-[rgb(var(--fp-bg))] shadow-[0_8px_22px_-8px_rgb(var(--fp-gold)/0.6)] transition-all"
          >
            <BookOpen size={18} />
            Lihat Pembahasan
          </button>

          {!isPerfect ? (
            <button
              onClick={handleReset}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] py-3 font-bold text-[rgb(var(--fp-text))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              <RotateCcw size={18} />
              Ulangi Ujian
            </button>
          ) : (
            <div className="flex-1 bg-[rgb(var(--fp-card-raised))] border border-[rgb(var(--fp-gold)/0.3)] text-[rgb(var(--fp-gold))] font-bold py-3 rounded-xl flex items-center justify-center gap-2">
              <CheckCircle2 size={18} />
              Set Terkunci
            </div>
          )}
        </div>

      </div>
    );
  }

  // ==========================================
  // TAMPILAN 2: REVIEW PEMBAHASAN
  // ==========================================
  if (isFinished && showReview) {
    return (
      <div className="relative mt-4 overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.35)] animate-in slide-in-from-bottom-8 md:p-8" style={{ backgroundImage: "linear-gradient(160deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 45%, rgb(var(--fp-card-deep)))" }}>
        <div className="flex items-center gap-3 border-b border-[rgb(var(--fp-line)/0.10)] pb-4 mb-6">
          <button
            onClick={() => setShowReview(false)}
            className="p-2 bg-[rgb(var(--fp-card-raised))] rounded-full hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h3 className="text-xl font-bold text-[rgb(var(--fp-text))]">
              Pembahasan Jawaban
            </h3>

            <p className="text-xs text-[rgb(var(--fp-muted))]">
              {testSet.title}
            </p>
          </div>
        </div>

        <div
          className="space-y-8 overflow-y-auto pr-2"
          style={{ maxHeight: "60vh" }}
        >
          {SECTIONS.map((section) => {
            const questions =
              testSet.sections?.[section.id] || [];

            if (questions.length === 0) return null;

            return (
              <div key={section.id} className="space-y-4">
                <h4 className="rounded-r-xl border-l-4 border-[rgb(var(--fp-gold))] bg-[rgb(var(--fp-gold)/0.1)] py-2 pl-3 pr-3 text-lg font-bold text-[rgb(var(--fp-gold-bright))]">
                  {section.label}
                </h4>

                {questions.map((question, index) => {
                  const showReadingHint = canShowAutomaticReadingHint(
                    section.id,
                    question.question,
                    question.itemType
                  );
                  const userAnswer =
                    userAnswers[section.id]?.[index];
                  const gradedSection = gradeData?.sections?.[section.id];
                  const transcript = gradedSection?.transcripts?.[String(index)];
                  const dialogue = transcript?.dialogue ?? question.dialogue;
                  const spokenOptions = transcript?.spokenOptions ?? question.spokenOptions;
                  const questionText = question.question || transcript?.spokenQuestion || transcript?.question || "";
                  const reviewOptions = spokenOptions || question.options;
                  const correctAnswer =
                    gradedSection?.answers?.[String(index)] ?? question.answer;
                  const explanation =
                    gradedSection?.explanations?.[String(index)] ??
                    question.explanation ??
                    "";
                  const correctOrder =
                    gradedSection?.correctOrders?.[String(index)] ??
                    question.correctOrder;

                  const isCorrect =
                    correctAnswer !== undefined && userAnswer === correctAnswer;

                  const isUnanswered =
                    userAnswer === undefined;

                  return (
                    <div
                      key={index}
                      className={`jlpt-review-card rounded-2xl border p-4 ${
                        isCorrect ? "is-correct" : "is-wrong"
                      } ${
                        isCorrect
                          ? "border-[rgb(var(--fp-success-border)/0.5)] bg-[rgb(var(--fp-success-card)/0.6)]"
                          : "border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-accent)/0.07)]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 shrink-0">
                          {isCorrect ? (
                            <CheckCircle2
                              className="text-[rgb(var(--fp-success))]"
                              size={20}
                            />
                          ) : (
                            <XCircle
                              className="text-[rgb(var(--fp-accent))]"
                              size={20}
                            />
                          )}
                        </div>

                        <div className="flex-1">
                          <p className="text-xs font-bold text-[rgb(var(--fp-muted))] mb-2">
                            SOAL {index + 1}
                          </p>

                          {(question.mondai || question.instruction) && (
                            <div className="mb-3 rounded-lg border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.5)] px-3 py-2">
                              <div className="flex items-start gap-3">
                                {question.mondai && (
                                  <JapaneseReading
                                    showKana={false}
                                    showRomaji={false}
                                    html={question.mondai}
                                    contentClassName="shrink-0 text-[11px] font-bold text-[rgb(var(--fp-gold-bright))] font-mincho"
                                  />
                                )}
                                {question.instruction && (
                                  <div className="min-w-0 flex-1">
                                    <JapaneseReading
                                      showKana={false}
                                      showRomaji={false}
                                      html={question.instruction}
                                      contentClassName="text-xs leading-[1.8] text-[rgb(var(--fp-muted))] font-mincho"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {question.passage && (
                            <div className="bg-[rgb(var(--fp-bg)/0.5)] border-l-4 border-[rgb(var(--fp-line)/0.10)] rounded-r-lg mb-3">
                              <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint}
                                html={question.passage}
                                contentClassName="p-4 max-h-[200px] overflow-y-auto text-sm text-[rgb(var(--fp-text))] leading-relaxed font-mincho [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))] text-left"
                                kanaClassName="px-4 pb-2 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]"
                                romajiClassName="px-4 pb-3 text-xs italic text-[rgb(var(--fp-muted))]"
                              />
                            </div>
                          )}

                          {question.image && (
                            <div className="mb-4 flex w-full justify-center">
                              <Image
                                src={assetUrl(question.image)}
                                alt={`Ilustrasi soal listening nomor ${index + 1}`}
                                width={504}
                                height={504}
                                sizes="(max-width: 640px) 100vw, 504px"
                                className="h-auto max-h-[min(64vh,504px)] w-full max-w-[504px] rounded-2xl object-contain"
                              />
                            </div>
                          )}
                          <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint}
                            html={questionText}
                            contentClassName="text-[rgb(var(--fp-text))] font-mincho mb-4 text-lg [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                            kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]"
                            romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
                          />

                          {section.id === "listening" && (dialogue?.length || spokenOptions) && (
                            <div className="mb-4 rounded-lg border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.5)] p-3">
                              <p className="mb-2 text-xs font-bold text-[rgb(var(--fp-gold))]">
                                TRANSKRIP AUDIO
                              </p>
                              <div className="space-y-2">
                                {(dialogue ?? []).map((line, lineIndex) => (
                                  <p key={lineIndex} className="text-sm leading-relaxed text-[rgb(var(--fp-text))]">
                                    <span className="mr-2 font-bold text-[rgb(var(--fp-gold-bright))]">
                                      {line.speaker === "male" || line.speaker === "man" || line.speaker === "Pria"
                                        ? "Pria:"
                                        : line.speaker === "female" || line.speaker === "woman" || line.speaker === "Wanita"
                                          ? "Wanita:"
                                          : String(line.speaker) + ":"}
                                    </span>
                                    <JapaneseReading showKana={false} showRomaji={false}
                                      html={line.jp}
                                      allowIndexFallback
                                      contentClassName="inline font-mincho text-sm [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                                      kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-bright))]"
                                      romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-muted))]"
                                    />
                                  </p>
                                ))}
                              </div>
                              {spokenOptions && (
                                <div className="mt-3 border-t border-[rgb(var(--fp-line)/0.10)] pt-3">
                                  <p className="mb-2 text-[11px] font-bold text-[rgb(var(--fp-muted))]">
                                    PILIHAN YANG DIBACAKAN
                                  </p>
                                  <div className="space-y-1">
                                    {reviewOptions.map((option, optionIndex) => (
                                      <p key={optionIndex} className={optionIndex === correctAnswer ? "text-sm leading-relaxed font-bold text-[rgb(var(--fp-success))]" : "text-sm leading-relaxed text-[rgb(var(--fp-text))]"}>
                                        <span className="mr-2 font-bold text-[rgb(var(--fp-gold-bright))]">{optionIndex + 1}.</span>
                                        <JapaneseReading showKana={false} showRomaji={false}
                                          html={option}
                                          allowIndexFallback
                                          contentClassName="inline font-mincho text-sm [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                                          kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-bright))]"
                                          romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-muted))]"
                                        />
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          <div className="space-y-1 text-sm mb-4">
                            <p className="text-[rgb(var(--fp-muted))]">
                              Jawaban kamu:{" "}
                              <span className={isUnanswered ? "text-[rgb(var(--fp-gold-bright))]" : isCorrect ? "font-bold text-[rgb(var(--fp-success))]" : "font-bold text-[rgb(var(--fp-accent))]"}>
                                {isUnanswered ? "Tidak dijawab" : question.type === "sentence-composition" ? (
                              <span className="inline-flex items-center gap-2">
                                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[rgb(var(--fp-gold)/0.15)] px-1.5 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
                                  {userAnswer + 1}
                                </span>
                                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint} html={reviewOptions[userAnswer]} contentClassName="inline font-mincho" kanaClassName="text-xs font-mincho text-[rgb(var(--fp-gold-bright))]" romajiClassName="text-[10px] italic text-[rgb(var(--fp-muted))]" />
                              </span>
                            ) : <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint} html={reviewOptions[userAnswer]} contentClassName="inline font-mincho" kanaClassName="text-xs font-mincho text-[rgb(var(--fp-gold-bright))]" romajiClassName="text-[10px] italic text-[rgb(var(--fp-muted))]" />}
                              </span>
                            </p>

                            {!isCorrect && correctAnswer !== undefined && (
                              <p className="text-[rgb(var(--fp-muted))]">
                                Jawaban benar:{" "}
                                <span className="text-green-500 font-bold">
                                  {question.type === "sentence-composition" && (
                                    <span className="mr-2 text-xs">Nomor {correctAnswer + 1}:</span>
                                  )}
                                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint} html={reviewOptions[correctAnswer] ?? ""} contentClassName="inline font-mincho" kanaClassName="text-xs font-mincho text-[rgb(var(--fp-gold-bright))]" romajiClassName="text-[10px] italic text-[rgb(var(--fp-muted))]" />
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="bg-[rgb(var(--fp-bg)/0.5)] p-3 rounded-lg border border-[rgb(var(--fp-line)/0.3)]">
                            <p className="text-xs font-bold text-[rgb(var(--fp-gold))] mb-1">
                              PENJELASAN
                            </p>

                            {question.type === "sentence-composition" && correctOrder && correctOrder.length > 0 && (
                              <p className="mb-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
                                Urutan lengkap: {correctOrder.join(" → ")}
                              </p>
                            )}

                            <JapaneseReading showKana={false} showRomaji={false}
                              html={explanation}
                              allowIndexFallback
                              contentClassName="text-sm text-[rgb(var(--fp-muted))] leading-relaxed"
                              kanaClassName="mt-2 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]"
                              romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[rgb(var(--fp-line)/0.10)] pt-4">
          {!isPerfect && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] px-6 py-2 font-bold text-[rgb(var(--fp-text))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
            >
              <RotateCcw size={16} />
              Ulangi Ujian
            </button>
          )}

          <button
            onClick={() => setShowReview(false)}
            className="rounded-xl bg-gradient-to-r from-[rgb(var(--fp-gold-soft))] to-[rgb(var(--fp-gold))] px-6 py-2 font-bold text-[rgb(var(--fp-bg))] shadow-[0_8px_22px_-8px_rgb(var(--fp-gold)/0.6)] transition-all"
          >
            Kembali ke Skor
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // TAMPILAN 3: UJIAN BERLANGSUNG
  // ==========================================
  const selectedAnswer =
    userAnswers[activeSection]?.[currentIndex];

  const isAnswered = selectedAnswer !== undefined;
  const answeredInActiveSection = currentQuestions.filter(
    (_question, index) => userAnswers[activeSection]?.[index] !== undefined
  ).length;
  const activeSectionProgress = totalQuestionsInSection > 0
    ? Math.round((answeredInActiveSection / totalQuestionsInSection) * 100)
    : 0;
  // Semua soal Listening bertimer yang memiliki audio memakai aturan audio ujian,
  // meskipun metadata listeningPart belum tersedia pada set tersebut.
  const requiresN3ListeningAudio = Boolean(
    currentLevel === "N3" &&
    activeSection === "listening" &&
    currentQ?.listeningPart &&
    (currentQ.listeningPart !== 4 ||
      currentQ.responseMode === "illustration-audio-options" ||
      currentQ.responseMode === "audio-only-options")
  );
  const isListeningAudioExamItem = Boolean(
    isTimedExam &&
    activeSection === "listening" &&
    (currentQ?.audioUrl || requiresN3ListeningAudio)
  );
  const isTextBasedN3VerbalPrompt = Boolean(
    isTimedExam &&
    currentLevel === "N3" &&
    activeSection === "listening" &&
    currentQ?.listeningPart === 4 &&
    currentQ?.itemType === "verbal" &&
    currentQ?.responseMode !== "illustration-audio-options" &&
    currentQ?.responseMode !== "audio-only-options"
  );
  // listeningPart tetap mengatur layout/jenis tampilan soal, bukan kunci pemutaran.
  const isListeningExamItem = Boolean(
    isTimedExam && activeSection === "listening" && currentQ?.listeningPart
  );
  const isListeningAudioReady = Boolean(
    !isListeningAudioExamItem ||
    (currentQ?.audioUrl && completedAudioUrl === currentQ.audioUrl)
  );
  const showNumberedListeningOptions = Boolean(
    isListeningExamItem &&
    (currentQ?.responseMode === "illustration-audio-options" ||
      currentQ?.responseMode === "audio-only-options")
  );
  const showReadingHint = currentQ
    ? canShowAutomaticReadingHint(activeSection, currentQ.question, currentQ.itemType)
    : false;
  const audioUnavailable = Boolean(
    currentQ?.audioUrl && audioUnavailableUrl === currentQ.audioUrl
  );

  return (
    <>
      {storageError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {storageError}
        </div>
      )}

      {currentQ && (
        <div className="sticky top-[4.5rem] z-[54] -mx-4 mb-3 px-4 md:hidden">
          <div className="rounded-2xl border border-[rgb(var(--fp-gold-dark)/0.6)] bg-[rgb(var(--fp-card)/0.94)] px-3 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.12)] font-mincho text-base font-black text-[rgb(var(--fp-gold-bright))]" aria-hidden="true">
                問
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[9px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--fp-muted))]">
                  {testSet.title}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold text-[rgb(var(--fp-text))]">
                  {SECTIONS.find((section) => section.id === activeSection)?.label ?? activeSection}
                  <span className="px-1.5 text-[rgb(var(--fp-dim))]">·</span>
                  {answeredInActiveSection}/{totalQuestionsInSection} dijawab
                </p>
              </div>

              {isTimerEnabled && (
                <div className={`jlpt-timer inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-black tabular-nums shadow-sm ${
                  isActiveBlockExpired
                    ? "jlpt-timer--expired bg-red-500/15 text-red-300"
                    : remainingSeconds !== null && remainingSeconds <= 60
                      ? "jlpt-timer--warn"
                      : "bg-[rgb(var(--fp-gold)/0.18)] text-[rgb(var(--fp-gold-bright))] ring-1 ring-[rgb(var(--fp-gold)/0.35)]"
                }`}>
                  <Clock3 size={13} />
                  {isActiveBlockExpired
                    ? "HABIS"
                    : remainingSeconds === null
                      ? "--:--"
                      : formatExamTime(remainingSeconds)}
                </div>
              )}

              {!isFinished && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Ulangi ujian dari awal? Progres saat ini akan dihapus.")) handleReset();
                  }}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold-dark))] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-text))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
                  aria-label="Ulangi ujian dari awal"
                >
                  <RotateCcw size={15} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowQuestionSheet(true)}
                aria-label={`Buka navigasi soal, soal ${currentIndex + 1} dari ${totalQuestionsInSection}`}
                aria-expanded={showQuestionSheet}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-gold)/0.1)] px-2.5 text-[11px] font-bold text-[rgb(var(--fp-gold-pale))] transition-colors hover:bg-[rgb(var(--fp-gold)/0.2)]"
              >
                <Grid3X3 size={14} />
                {currentIndex + 1}/{totalQuestionsInSection}
              </button>
            </div>
            <div
              role="progressbar"
              aria-label="Progres bagian ujian"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={activeSectionProgress}
              className="mt-2 h-1 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"
            >
              <div
                className="h-full rounded-full bg-[rgb(var(--fp-gold))] transition-all duration-300"
                style={{ width: `${activeSectionProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {showQuestionSheet && currentQ && (
        <div className="fixed inset-0 z-[90] md:hidden">
          <button
            type="button"
            aria-label="Tutup navigasi nomor soal"
            onClick={() => setShowQuestionSheet(false)}
            className="absolute inset-0 h-full w-full bg-black/65 backdrop-blur-[2px]"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="jlpt-question-sheet-title"
            className="absolute inset-x-0 bottom-0 max-h-[68vh] overflow-y-auto rounded-t-3xl border border-[rgb(var(--fp-gold-dark)/0.7)] bg-[rgb(var(--fp-card-deep))] px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 shadow-[0_-18px_50px_rgba(0,0,0,0.55)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[rgb(var(--fp-dim))]" />
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 id="jlpt-question-sheet-title" className="text-sm font-bold text-[rgb(var(--fp-text))]">
                  Navigasi nomor soal
                </h3>
                <p className="mt-1 text-[11px] text-[rgb(var(--fp-muted))]">
                  {answeredInActiveSection} dari {totalQuestionsInSection} soal dijawab
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuestionSheet(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))] hover:text-white"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {SECTIONS.map((section) => {
                const sectionQuestions = testSet.sections?.[section.id] || [];
                if (sectionQuestions.length === 0) return null;
                const sectionAnswered = sectionQuestions.filter(
                  (_question, index) => userAnswers[section.id]?.[index] !== undefined
                ).length;
                const isActive = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => goToSection(section.id)}
                    disabled={
                      isTimerEnabled &&
                      !canSkipSessionOrder &&
                      (expiredExamBlocks.includes(getExamBlockId(section.id)) ||
                        getExamBlockId(section.id) !== activeExamBlock)
                    }
                    aria-current={isActive ? "page" : undefined}
                    className={`shrink-0 rounded-lg border px-3 py-2 text-[10px] font-bold transition-colors ${
                      isActive
                        ? "border-[rgb(var(--fp-gold)/0.55)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-bright))]"
                        : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))]"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {section.label} {sectionAnswered}/{sectionQuestions.length}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-2">
              {currentQuestions.map((_question, index) => {
                const isCurrent = currentIndex === index;
                const isQuestionAnswered = userAnswers[activeSection]?.[index] !== undefined;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      saveProgress(activeSection, index);
                      setCurrentIndex(index);
                      setShowQuestionSheet(false);
                    }}
                    aria-label={`Buka soal ${index + 1}${isQuestionAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
                    aria-current={isCurrent ? "step" : undefined}
                    disabled={isActiveBlockExpired}
                    className={`flex h-10 min-w-0 items-center justify-center rounded-lg border text-sm font-bold tabular-nums transition-colors ${
                      isCurrent
                        ? "border-[rgb(var(--fp-gold)/0.75)] bg-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))] shadow-md shadow-[rgb(var(--fp-gold)/0.25)]"
                        : isQuestionAnswered
                          ? "border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-bright))]"
                          : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))]"
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[rgb(var(--fp-line)/0.10)] pt-3 text-[10px] text-[rgb(var(--fp-muted))]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[rgb(var(--fp-accent))]" />
                Soal aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[rgb(var(--fp-gold))]" />
                Sudah dijawab
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm border border-[rgb(var(--fp-dim))] bg-[rgb(var(--fp-card-raised))]" />
                Belum dijawab
              </span>
            </div>
          </section>
        </div>
      )}

      <div
        className="relative mt-4 overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card))] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.35)] md:p-8"
        style={{
          backgroundImage:
            "linear-gradient(160deg, rgb(var(--fp-card-a)), rgb(var(--fp-card)) 45%, rgb(var(--fp-card-deep)))",
        }}
      >
        <div className="hidden items-center gap-3 border-b border-[rgb(var(--fp-line)/0.10)] pb-4 mb-6 md:flex">
          <div>
            <h3 className="text-xl font-bold text-[rgb(var(--fp-text))] leading-tight">
              {testSet.title}
            </h3>

            <p className="text-xs text-[rgb(var(--fp-muted))]">
              Simulasi Ujian JLPT
            </p>
          </div>
        </div>

        {isTimerEnabled && (
          <div className="mb-5 hidden flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.5)] p-4 md:flex">
            <div>
              <p className="text-sm font-bold text-[rgb(var(--fp-text))]">
                {EXAM_BLOCK_CONFIG[activeExamBlock].label}
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                {activeExamBlock === "grammar-reading"
                  ? "Tata bahasa dan membaca memakai satu alokasi waktu gabungan."
                  : "Waktu sesi mulai berjalan saat jawaban pertama dikirim."}
              </p>
            </div>
            <span className={`jlpt-timer rounded-full px-4 py-2 text-sm font-black tabular-nums shadow-sm ${
              isActiveBlockExpired
                ? "jlpt-timer--expired bg-red-500/15 text-red-300 ring-1 ring-red-400/40"
                : remainingSeconds !== null && remainingSeconds <= 60
                  ? "jlpt-timer--warn"
                  : "bg-[rgb(var(--fp-gold)/0.18)] text-[rgb(var(--fp-gold-bright))] ring-1 ring-[rgb(var(--fp-gold)/0.35)]"
            }`}>
              {isActiveBlockExpired
                ? "WAKTU HABIS"
                : remainingSeconds === null
                  ? "Timer mulai saat jawaban pertama"
                  : `Sisa waktu ${formatExamTime(remainingSeconds)}`}
            </span>
            {!isFinished && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Ulangi ujian dari awal? Progres saat ini akan dihapus.")) handleReset();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--fp-gold-dark))] bg-[rgb(var(--fp-card-raised))] px-3 py-2 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-accent))] hover:bg-[rgb(var(--fp-track))]"
              >
                <RotateCcw size={13} />
                Ulangi
              </button>
            )}
          </div>
        )}

        <div className="hidden overflow-x-auto gap-2 mb-8 pb-2 scrollbar-hide md:flex">
          {SECTIONS.map((section) => {
            const hasQuestions =
              (testSet.sections?.[section.id] || []).length > 0;

            if (!hasQuestions) return null;

            const isActive = activeSection === section.id;
            const sectionQuestions = testSet.sections?.[section.id] || [];
            const sectionAnswered = sectionQuestions.reduce(
              (count, _question, index) =>
                count + (userAnswers[section.id]?.[index] !== undefined ? 1 : 0),
              0
            );

            return (
              <button
                key={section.id}
                onClick={() => goToSection(section.id)}
                disabled={
                  isTimerEnabled &&
                  !canSkipSessionOrder &&
                  (expiredExamBlocks.includes(getExamBlockId(section.id)) ||
                    getExamBlockId(section.id) !== activeExamBlock)
                }
                aria-current={isActive ? "step" : undefined}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? "border-[rgb(var(--fp-gold)/0.55)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-bright))] shadow-[0_0_24px_rgb(var(--fp-gold)/0.12)]"
                    : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]"
                } disabled:cursor-not-allowed disabled:opacity-40`}
              >
                <span>{section.label}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[10px] leading-none ${
                  isActive ? "bg-[rgb(var(--fp-gold)/0.22)] text-[rgb(var(--fp-gold-pale))]" : "bg-[rgb(var(--fp-bg))] text-[rgb(var(--fp-muted))]"
                }`}>
                  {sectionAnswered}/{sectionQuestions.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mb-6 hidden rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] p-4 md:block">
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <span className="font-bold text-[rgb(var(--fp-text))]">Progress keseluruhan</span>
            <span className="shrink-0 font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
              {answeredQuestions}/{totalQuestions} soal
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progress keseluruhan ujian"
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-valuenow={answeredQuestions}
            className="h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-bg))]"
          >
            <div
              className="h-full rounded-full bg-[rgb(var(--fp-gold))] transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[rgb(var(--fp-muted))]">
            {totalUnanswered} soal belum dijawab
          </p>
        </div>

        <div className="mb-6 hidden rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-deep))] p-4 md:block">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[rgb(var(--fp-text))]">Navigasi nomor soal</span>
            <span className="text-xs text-[rgb(var(--fp-muted))]">
              {currentQuestions.filter((_question, index) => userAnswers[activeSection]?.[index] !== undefined).length}/{totalQuestionsInSection} dijawab
            </span>
          </div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {currentQuestions.map((_question, index) => {
              const isCurrent = currentIndex === index;
              const isQuestionAnswered = userAnswers[activeSection]?.[index] !== undefined;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    saveProgress(activeSection, index);
                    setCurrentIndex(index);
                  }}
                  aria-label={`Buka soal ${index + 1}${isQuestionAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
                  aria-current={isCurrent ? "step" : undefined}
                  title={`Soal ${index + 1}${isQuestionAnswered ? " · Sudah dijawab" : " · Belum dijawab"}`}
                  disabled={isActiveBlockExpired}
                  className={`flex h-10 min-w-0 items-center justify-center rounded-lg border text-sm font-bold tabular-nums transition-colors ${
                    isCurrent
                      ? "border-[rgb(var(--fp-gold)/0.75)] bg-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))] shadow-md shadow-[rgb(var(--fp-gold)/0.25)]"
                      : isQuestionAnswered
                        ? "border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.2)]"
                        : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))] hover:border-[rgb(var(--fp-dim))] hover:text-[rgb(var(--fp-text))]"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[rgb(var(--fp-muted))]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[rgb(var(--fp-gold))]" />
              Sudah dijawab
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm border border-[rgb(var(--fp-dim))] bg-[rgb(var(--fp-card-raised))]" />
              Belum dijawab
            </span>
          </div>
        </div>

        {currentQ ? (
          <div className="flex-1 flex flex-col">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.12)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[rgb(var(--fp-gold-bright))]">
                  {SECTIONS.find(
                    (section) => section.id === activeSection
                  )?.label}
                </span>
                {!isListeningExamItem && currentQ.itemType && getItemTypeLabel(currentQ.itemType) && (
                  <span className="rounded-full border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-card-raised))] px-2.5 py-1 text-[11px] font-semibold text-[rgb(var(--fp-muted))]">
                    {getItemTypeLabel(currentQ.itemType)}
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-baseline gap-1">
                <span className="font-mincho text-2xl font-black leading-none tabular-nums text-[rgb(var(--fp-gold-bright))]">
                  {String(currentIndex + 1).padStart(2, "0")}
                </span>
                <span className="text-xs font-bold tabular-nums text-[rgb(var(--fp-muted))]">
                  / {totalQuestionsInSection}
                </span>
              </div>
            </div>

            <div
              role="progressbar"
              aria-label="Progres soal bagian ini"
              aria-valuemin={0}
              aria-valuemax={totalQuestionsInSection}
              aria-valuenow={currentIndex + 1}
              className="mb-5 flex gap-1"
            >
              {currentQuestions.map((_question, index) => {
                const isDone = userAnswers[activeSection]?.[index] !== undefined;
                const isNow = index === currentIndex;
                return (
                  <span
                    key={index}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      isNow
                        ? "bg-[rgb(var(--fp-gold-bright))]"
                        : isDone
                          ? "bg-[rgb(var(--fp-gold)/0.7)]"
                          : "bg-[rgb(var(--fp-track))]"
                    }`}
                  />
                );
              })}
            </div>

            {(currentQ.mondai || currentQ.instruction) && (
              <div className="mb-5 rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-raised)/0.7)] px-4 py-3">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
                  {currentQ.mondai && (
                    <div className="w-fit shrink-0">
                      <JapaneseReading
                        showKana={false}
                        showRomaji={false}
                        html={currentQ.mondai}
                        contentClassName="text-xs font-bold text-[rgb(var(--fp-gold-bright))] font-mincho"
                      />
                    </div>
                  )}
                  {currentQ.instruction && (
                    <div className="min-w-0 flex-1">
                      <JapaneseReading
                        showKana={false}
                        showRomaji={false}
                        html={currentQ.instruction}
                        contentClassName="block text-sm leading-[1.9] text-[rgb(var(--fp-muted))] font-mincho"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentQ.passage && (
              <div className="bg-[rgb(var(--fp-card-deep))] border-l-4 border-[rgb(var(--fp-gold))] rounded-r-xl mb-6 shadow-md">
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback
                  html={currentQ.passage}
                  contentClassName="p-5 md:p-6 text-[rgb(var(--fp-text))] text-base md:text-lg leading-[2] font-mincho [&_rt]:text-[0.55em] [&_rt]:text-[rgb(var(--fp-gold))] text-left"
                  kanaClassName="px-5 md:px-6 pb-1 font-mincho text-sm md:text-base text-[rgb(var(--fp-gold-bright))]"
                  romajiClassName="px-5 md:px-6 pb-3 text-xs italic text-[rgb(var(--fp-muted))]"
                />
              </div>
            )}

            {isListeningExamItem && (
              <div className="mb-5 flex items-center justify-center gap-3 rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.5)] px-4 py-3">
                <span className="text-sm font-black text-[rgb(var(--fp-gold-bright))]">
                  問題{currentQ.listeningPart}
                </span>
                <span className="text-sm font-semibold text-[rgb(var(--fp-muted))]">
                  {getListeningPartName(currentLevel, currentQ.listeningPart)}
                </span>
              </div>
            )}

            {currentQ.responseMode === "illustration-audio-options" && currentQ.image && (
              <div className="mb-5 flex w-full justify-center">
                <Image
                  src={assetUrl(currentQ.image)}
                  alt={`Ilustrasi soal Part 4 nomor ${currentIndex + 1}`}
                  width={504}
                  height={504}
                  sizes="(max-width: 640px) 100vw, 504px"
                  className="h-auto max-h-[min(64vh,504px)] w-full max-w-[504px] rounded-2xl object-contain"
                  priority
                />
              </div>
            )}

            {currentQ.audioUrl && (
              <div className="mb-6 flex w-full justify-center">
                {audioUnavailable ? (
                  <>
                    <AlertTriangle size={32} className="text-amber-400" />
                    <div className="text-center">
                      <p className="font-bold text-amber-200">
                        Audio belum tersedia
                      </p>
                      <p className="mt-1 text-sm text-[rgb(var(--fp-muted))]">
                        Bagian ini bisa dikerjakan setelah file audio dipublikasikan.
                      </p>
                    </div>
                  </>
                ) : (
                  <FudeAudioPlayer
                    key={currentQ.audioUrl}
                    src={assetUrl(currentQ.audioUrl)}
                    onPlaybackComplete={() => setCompletedAudioUrl(currentQ.audioUrl ?? null)}
                    onUnavailable={() => setAudioUnavailableUrl(currentQ.audioUrl ?? null)}
                  />
                )}
              </div>
            )}

            {requiresN3ListeningAudio && !currentQ.audioUrl && (
              <div role="status" className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-200">
                Audio untuk soal ini belum tersedia. Soal belum bisa dikerjakan sampai audio dibuat.
              </div>
            )}

            {isActiveBlockExpired && (
              <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm text-red-200">
                Waktu sesi ini sudah habis dan jawaban pada sesi ini dikunci. {nextTimedSectionAfterExpiry
                  ? "Lanjutkan ke sesi berikutnya untuk mengerjakan bagian yang masih memiliki waktu."
                  : "Waktu ujian sudah selesai. Kirim jawaban yang tersimpan untuk melihat hasil."}
              </div>
            )}

            {currentQ.type === "sentence-composition" && (
              <div className="mb-5 rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.5)] p-4">
                <p className="mb-1 text-xs font-bold tracking-wide text-[rgb(var(--fp-gold-bright))]">
                  文の組み立て · PENYUSUNAN KALIMAT
                </p>
                <p className="text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
                  Susun keempat potongan menjadi kalimat yang benar, lalu pilih nomor potongan yang berada di posisi ★.
                </p>
              </div>
            )}

            {(!isListeningExamItem || isTextBasedN3VerbalPrompt) && (
              <div className="mb-5 rounded-2xl border border-[rgb(var(--fp-gold)/0.14)] bg-[rgb(var(--fp-bg)/0.4)] px-4 py-5 sm:py-6">
                <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-[rgb(var(--fp-muted))]">
                  {isTextBasedN3VerbalPrompt ? "Situasi" : "Pertanyaan"}
                </p>
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint}
                  html={currentQ.question}
                  contentClassName="text-xl md:text-2xl font-medium text-[rgb(var(--fp-text))] text-center leading-[2] font-mincho [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                  kanaClassName="mt-1 font-mincho text-sm md:text-base text-[rgb(var(--fp-gold-bright))] text-center"
                  romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))] text-center"
                />
              </div>
            )}

            {!isListeningExamItem && currentQ.type !== "sentence-composition" && (
              <div className="mb-2.5 flex items-center justify-between px-1 text-[11px] font-semibold text-[rgb(var(--fp-muted))]">
                <span>Pilih satu jawaban</span>
                {selectedAnswer !== undefined && selectedAnswer !== null && (
                  <span className="jlpt-saved-chip inline-flex items-center gap-1 text-[rgb(var(--fp-gold-bright))]">
                    <Check size={12} strokeWidth={3} /> Jawaban tersimpan
                  </span>
                )}
              </div>
            )}

            {currentQ.type === "sentence-composition" ? (
              <div className="mb-5 grid grid-cols-1 gap-2 sm:mb-8 sm:gap-3 sm:grid-cols-2">
                {currentQ.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleAnswer(index)}
                      disabled={audioUnavailable || isActiveBlockExpired || (isListeningAudioExamItem && !isListeningAudioReady)}
                      aria-label={`Pilih potongan nomor ${index + 1}`}
                      aria-pressed={isSelected}
                      className={`jlpt-opt ${isSelected ? "is-selected" : ""} flex min-h-14 sm:min-h-[68px] w-full items-center gap-2 sm:gap-3 rounded-2xl border px-3 py-3 sm:px-4 sm:py-4 text-left transition-all ${isSelected
                        ? "border-[rgb(var(--fp-gold)/0.75)] bg-[rgb(var(--fp-gold)/0.16)] text-[rgb(var(--fp-gold-pale))] shadow-[0_0_0_1px_rgb(var(--fp-gold)/0.35)]"
                        : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised)/0.65)] text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-gold)/0.5)]"
                      }`}
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-black ${isSelected ? "border-[rgb(var(--fp-gold)/0.7)] bg-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))]" : "border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.08)] text-[rgb(var(--fp-gold-bright))]"}`}>
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint}
                          html={option}
                          contentClassName="font-mincho text-base md:text-lg [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                          kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-pale))]"
                          romajiClassName="mt-1 text-xs italic text-white/75"
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : showNumberedListeningOptions ? (
              <div className={`mb-5 grid ${currentLevel === "N3" && currentQ.options.length === 4 ? "grid-cols-4" : "grid-cols-3"} gap-2 sm:mb-8 sm:gap-3`}>
                {currentQ.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleAnswer(index)}
                      disabled={audioUnavailable || isActiveBlockExpired || !isListeningAudioReady}
                      aria-label={`Pilih jawaban nomor ${index + 1}`}
                      className={`jlpt-opt ${isSelected ? "is-selected" : ""} flex min-h-16 sm:min-h-24 items-center justify-center rounded-xl border text-xl sm:text-2xl font-black transition-all ${
                        isSelected
                          ? "border-[rgb(var(--fp-accent))] bg-[rgb(var(--fp-accent))] text-white shadow-lg shadow-[rgb(var(--fp-accent)/0.2)]"
                          : "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-accent))]"
                      } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mb-5 space-y-2.5 sm:mb-8 sm:space-y-3">
                {currentQ.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;

                  let buttonClass =
                    "border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised)/0.65)] text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-card-raised))]";

                  if (isSelected) {
                    buttonClass =
                      "border-[rgb(var(--fp-gold)/0.75)] bg-[rgb(var(--fp-gold)/0.16)] text-[rgb(var(--fp-gold-pale))] shadow-[0_0_0_1px_rgb(var(--fp-gold)/0.35),0_10px_30px_-10px_rgb(var(--fp-gold)/0.35)]";
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswer(index)}
                      disabled={audioUnavailable || isActiveBlockExpired || (isListeningAudioExamItem && !isListeningAudioReady)}
                      aria-pressed={isSelected}
                      className={`jlpt-opt ${isSelected ? "is-selected" : ""} group flex min-h-14 w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all sm:px-4 sm:py-3.5 ${buttonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-black tabular-nums transition-colors ${
                        isSelected
                          ? "border-[rgb(var(--fp-gold)/0.7)] bg-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))]"
                          : "border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.08)] text-[rgb(var(--fp-gold-bright))]"
                      }`} aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback={showReadingHint}
                          html={option}
                          contentClassName="font-mincho text-base md:text-lg [&_rt]:text-[0.5em] [&_rt]:text-[rgb(var(--fp-gold))]"
                          kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-pale))]"
                          romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
                        />
                      </span>
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? "border-[rgb(var(--fp-gold-bright))] bg-[rgb(var(--fp-gold-bright))] text-[rgb(var(--fp-bg))]"
                          : "border-[rgb(var(--fp-dim)/0.6)] text-transparent group-hover:border-[rgb(var(--fp-gold)/0.6)]"
                      }`} aria-hidden="true">
                        <Check size={12} strokeWidth={3.5} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-auto hidden pt-6 border-t border-[rgb(var(--fp-line)/0.3)] flex-col gap-3 sm:flex-row md:flex">
              {!isFinished && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Ulangi ujian dari awal? Progres saat ini akan dihapus.")) handleReset();
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[rgb(var(--fp-gold-dark))] bg-[rgb(var(--fp-card-raised))] px-5 py-4 font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-accent))] hover:bg-[rgb(var(--fp-track))] sm:min-w-[150px]"
                >
                  <RotateCcw size={18} />
                  Ulangi
                </button>
              )}
              <button
                type="button"
                onClick={previousQuestion}
                disabled={!hasPreviousQuestion() || isActiveBlockExpired}
                className="flex items-center justify-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] px-5 py-4 font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-dim))] hover:bg-[rgb(var(--fp-track))] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-[190px]"
              >
                <ChevronLeft size={18} />
                Soal Sebelumnya
              </button>

              <button
                onClick={handlePrimaryExamAction}
                disabled={!isActiveBlockExpired && (!isAnswered || audioUnavailable || !isListeningAudioReady)}
                className={`flex-1 rounded-xl py-4 text-lg font-bold transition-all ${
                  isAnswered || isActiveBlockExpired
                    ? "bg-gradient-to-r from-[rgb(var(--fp-gold-soft))] to-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))] shadow-[0_8px_22px_-8px_rgb(var(--fp-gold)/0.6)]"
                    : "cursor-not-allowed border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))]"
                }`}
              >
                {isActiveBlockExpired
                  ? nextTimedSectionAfterExpiry ? "Lanjut ke Sesi Berikutnya" : "Kirim Hasil"
                  : currentIndex === totalQuestionsInSection - 1
                    ? "Lanjut / Selesaikan Ujian"
                    : "Soal Selanjutnya"}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-[rgb(var(--fp-muted))] py-10">
            Belum ada soal untuk section ini.
          </div>
        )}
      </div>

      {currentQ && (
        <div className="sticky bottom-3 z-[54] mx-1 mb-3 mt-4 grid grid-cols-[auto,1fr] gap-2 rounded-2xl border border-[rgb(var(--fp-gold-dark)/0.6)] bg-[rgb(var(--fp-card)/0.94)] p-2 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden">
          <button
            type="button"
            onClick={previousQuestion}
            disabled={!hasPreviousQuestion() || isActiveBlockExpired}
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] px-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-dim))] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={handlePrimaryExamAction}
            disabled={!isActiveBlockExpired && (!isAnswered || audioUnavailable || !isListeningAudioReady)}
            className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold transition-all ${
              isAnswered || isActiveBlockExpired
                ? "bg-gradient-to-r from-[rgb(var(--fp-gold-soft))] to-[rgb(var(--fp-gold))] text-[rgb(var(--fp-bg))] shadow-[0_8px_22px_-8px_rgb(var(--fp-gold)/0.6)]"
                : "cursor-not-allowed border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))]"
            }`}
          >
            {isActiveBlockExpired
              ? nextTimedSectionAfterExpiry ? "Lanjut sesi" : "Kirim hasil"
              : currentIndex === totalQuestionsInSection - 1
                ? "Selesaikan ujian"
                : "Selanjutnya"}
            <ChevronRight size={17} />
          </button>
        </div>
      )}

      {/* MODAL KONFIRMASI SELESAI UJIAN */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-[rgb(var(--fp-card-deep))] border border-[rgb(var(--fp-line)/0.10)] rounded-3xl w-full max-w-md shadow-2xl overflow-hidden p-6 md:p-8 animate-in zoom-in-95"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-[rgb(var(--fp-accent)/0.1)] rounded-full flex items-center justify-center mx-auto mb-4 border border-[rgb(var(--fp-accent)/0.2)]">
                <AlertTriangle
                  className="text-[rgb(var(--fp-accent))]"
                  size={32}
                />
              </div>

              <h3 className="text-2xl font-bold text-[rgb(var(--fp-text))] mb-2">
                {isFinalTimedBlockExpired ? "Waktu Ujian Habis" : "Selesaikan Ujian?"}
              </h3>

              {isFinalTimedBlockExpired ? (
                <p className="text-[rgb(var(--fp-gold-bright))] font-bold bg-[rgb(var(--fp-gold)/0.1)] p-3 rounded-lg text-sm border border-[rgb(var(--fp-gold)/0.2)]">
                  Waktu seluruh sesi ujian sudah habis. Jawaban yang tersimpan akan dikumpulkan dan soal kosong dihitung salah.
                </p>
              ) : totalQuestions === 0 ? (
                <p className="text-[rgb(var(--fp-accent))] font-bold bg-[rgb(var(--fp-accent)/0.1)] p-3 rounded-lg text-sm border border-[rgb(var(--fp-accent)/0.2)]">
                  Set ini belum memiliki soal. Ujian belum bisa diselesaikan.
                </p>
              ) : totalUnanswered > 0 ? (
                <p className="text-[rgb(var(--fp-accent))] font-bold bg-[rgb(var(--fp-accent)/0.1)] p-3 rounded-lg text-sm border border-[rgb(var(--fp-accent)/0.2)]">
                  {isTimedExam
                    ? `Masih ada ${totalUnanswered} soal kosong. Jawaban kosong akan dihitung salah dalam hasil latihan.`
                    : `Perhatian: Masih ada ${totalUnanswered} soal yang belum kamu jawab!`}
                </p>
              ) : (
                <p className="text-[rgb(var(--fp-muted))] text-sm">
                  Kamu sudah menjawab semua soal. Yakin ingin
                  menyelesaikan ujian dan melihat hasilnya?
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-xl bg-[rgb(var(--fp-track))] py-3 font-bold text-[rgb(var(--fp-text))] transition-colors hover:bg-[rgb(var(--fp-btn-hover))]"
              >
                Batal
              </button>

              <button
                disabled={cannotFinish || isGrading}
                onClick={async () => {
                  // Pada sesi bertimer, jawaban kosong diperbolehkan dan dinilai salah.
                  if (cannotFinish || isGrading) return;

                  setIsGrading(true);
                  setStorageError(null);

                  try {
                    let grade: JlptGradeData;

                    if (isServerEconomyActive()) {
                      // Akun login: server menilai, memberi hadiah, dan
                      // mengembalikan kunci untuk review sekaligus.
                      const attempt = await submitJlptAttempt(
                        currentLevel,
                        testSet.id,
                        userAnswers
                      );
                      grade = {
                        result: attempt.result,
                        sections: attempt.sections ?? {},
                      };
                    } else {
                      const response = await fetch("/api/quiz/jlpt", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          level: currentLevel,
                          setId: testSet.id,
                          answers: userAnswers,
                        }),
                      });
                      const data = (await response.json()) as Partial<JlptGradeData>;
                      if (!response.ok || !data.result) {
                        throw new Error("JLPT_GRADE_FAILED");
                      }

                      grade = {
                        result: data.result,
                        sections: data.sections ?? {},
                      };
                    }

                    const perfect = grade.result.perfect;

                    // Simpan status selesai lebih dulu agar sinkronisasi koleksi
                    // yang dipicu oleh reward langsung membaca riwayat valid.
                    const savedResult = {
                      answers: userAnswers,
                      isFinished: true,
                      isPerfect: perfect,
                      completedOnce: true,
                      scorePercent: grade.result.scorePercent,
                      examDeadlines,
                      expiredExamBlocks,
                      activeSection,
                      currentIndex,
                      sectionPositions,
                    };

                    if (!persistQuizResult(storageKey, savedResult)) {
                      setStorageError("Hasil ujian belum berhasil disimpan. Periksa penyimpanan perangkat, lalu coba lagi.");
                      setIsGrading(false);
                      return;
                    }

                    setGradeData(grade);
                    setScoreSummary(grade.result);
                    setStorageError(null);

                    // EXP penyelesaian: +50, satu kali per set.
                    awardJlptCompletionXpOnce(testSet.id);

                    // Bonus skor minimal 80%: +25,
                    // bisa diperoleh pada percobaan berikutnya.
                    if (grade.result.scorePercent >= 80) {
                      awardJlptHighScoreBonusOnce(testSet.id);
                    }

                    // Token hanya diberikan jika semua jawaban benar.
                    if (perfect) {
                      awardJlptPerfectRewardOnce(testSet.id);
                    }

                    setIsPerfect(perfect);
                    setCompletedOnce(true);
                    setShowConfirm(false);
                    trackFudeAnalyticsEvent({
                      name: "quiz_completed",
                      category: "jlpt",
                      key: testSet.id,
                    });
                    setIsFinished(true);

                    // Bonus level jika seluruh set pernah selesai.
                    awardLevelCompletionIfReady(
                      currentLevel,
                      levelSetIds
                    );
                  } catch (error) {
                    console.error("Gagal menilai ujian JLPT:", error);
                    setStorageError("Hasil ujian gagal dinilai server. Coba lagi.");
                  } finally {
                    setIsGrading(false);
                  }
                }}
                aria-disabled={cannotFinish || isGrading || undefined}
                className={`fude-btn flex-1 py-3 font-bold ${cannotFinish || isGrading ? "pointer-events-none" : ""}`}
              >
                {isGrading ? "Menilai..." : isFinalTimedBlockExpired ? "Kirim Hasil" : "Ya, Selesaikan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}