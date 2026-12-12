"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import babsKana from "../../data/hira-kata.json";
import babIndex from "../../data/bab-index.json"; 
import { getProgress, setProgress, getN3Progress, setN3Progress } from "../../lib/progress";
import {
  awardChapterCompletionOnce,
} from "../../lib/gamification";
import LevelBadge from "../../components/LevelBadge";
import { ChevronLeft, ChevronRight, CheckCircle2, Lock, BookOpen, ArrowLeft, X } from "lucide-react";
import dynamic from "next/dynamic";
import { syncNewCollectionUnlocks } from "../../lib/profile-collections";
import JapaneseReading from "@/components/JapaneseReading";
import AudioButton from "@/components/AudioButton";
import minnaVocabAudioIndexData from "@/data/minna-vocab-audio-index.json";
import SentencePractice from "@/components/SentencePractice";
import KanaPractice from "@/components/KanaPractice"; 
import LoginPrompt from "@/components/LoginPrompt";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { trackFudeAnalyticsEvent } from "@/lib/analytics-events";
import { addRubyFromParentheticalReadings, addRubyFromReadingIndex, formatGrammarNotation } from "@/lib/japanese-text";
import type {
  GrammarQuizGroup,
  LearningBab,
  LearningBabData,
  LearningBabMeta,
  LearningVocabEntry,
} from "../../data/learning-types";



const KanaStroke = dynamic(() => import("../../components/KanaStroke"), { ssr: false });

const Quiz = dynamic(() => import("../../components/Quiz"), {
  loading: () => (
    <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center text-[#A3A099]">
      Menyiapkan kuis...
    </div>
  ),
});

// Tombol kembali mengambang; pada materi panjang posisinya tetap saat halaman digulir.
function MobileLearningBackControl({
  label,
  href,
  onClick,
  desktopFixed = false,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  desktopFixed?: boolean;
}) {
  const className = "fude-back-action fude-mobile-back-link pointer-events-auto";

  return (
    <div
      data-mobile-back-scope={desktopFixed ? "minna-lesson" : undefined}
      className={`pointer-events-none fixed left-5 top-5 z-[55] ${
        desktopFixed ? "md:left-[18rem] md:top-6" : "md:hidden"
      }`}
    >
      {href ? (
        <Link href={href} aria-label={`Kembali ke ${label}`} title={`Kembali ke ${label}`} className={className}>
          <ArrowLeft size={14} className="fude-back-action-icon" />
          {label}
        </Link>
      ) : (
        <button type="button" onClick={onClick} aria-label={`Kembali ke ${label}`} title={`Kembali ke ${label}`} className={className}>
          <ArrowLeft size={14} className="fude-back-action-icon" />
          {label}
        </button>
      )}
    </div>
  );
}

// DATA RINGKAS UNTUK PETA BELAJAR
const allBabs: LearningBabMeta[] = [...babsKana, ...babIndex];
const MINNA_VOCAB_AUDIO_INDEX = minnaVocabAudioIndexData as Record<string, string>;

// PEMUAT CHUNK MATERI SESUAI NOMOR BAB
async function loadBabChunk(babNumber: number): Promise<LearningBab[]> {
  if (babNumber >= 51 && babNumber <= 87) {
    const n3Chapters = (await import("../../data/n3-bunpou.json")).default as LearningBab[];
    return n3Chapters.map((chapter, index) => ({
      ...chapter,
      bab: index + 51,
      chapterNumber: index + 1,
    }));
  }

  if (babNumber >= 1 && babNumber <= 10) {
    return (await import("../../data/bab-chunk-1-to-10.json")).default as LearningBab[];
  }

  if (babNumber <= 20) {
    return (await import("../../data/bab-chunk-11-to-20.json")).default as LearningBab[];
  }

  if (babNumber <= 30) {
    return (await import("../../data/bab-chunk-21-to-30.json")).default as LearningBab[];
  }

  if (babNumber <= 40) {
    return (await import("../../data/bab-chunk-31-to-40.json")).default as LearningBab[];
  }

  if (babNumber <= 50) {
    return (await import("../../data/bab-chunk-41-to-50.json")).default as LearningBab[];
  }

  throw new Error(`Bab ${babNumber} tidak tersedia.`);
}



function formatGlossedJapaneseHtml(value: string): string {
  return addRubyFromReadingIndex(
    addRubyFromParentheticalReadings(formatGrammarNotation(value))
  );
}

// --- KAMUS CONTOH KATA & ARTI (UI) ---
const KANA_EXAMPLES: Record<string, { word: string, meaning: string }> = {
  "あ": { word: "あめ", meaning: "hujan" }, "い": { word: "いぬ", meaning: "anjing" }, "う": { word: "うみ", meaning: "laut" }, "え": { word: "えき", meaning: "stasiun" }, "お": { word: "おちゃ", meaning: "teh" },
  "か": { word: "かさ", meaning: "payung" }, "き": { word: "きつね", meaning: "rubah" }, "く": { word: "くるま", meaning: "mobil" }, "け": { word: "けむり", meaning: "asap" }, "こ": { word: "こども", meaning: "anak" },
  "さ": { word: "さかな", meaning: "ikan" }, "し": { word: "しお", meaning: "garam" }, "す": { word: "すし", meaning: "sushi" }, "せ": { word: "せんせい", meaning: "guru" }, "そ": { word: "そら", meaning: "langit" },
  "た": { word: "たこ", meaning: "gurita" }, "ち": { word: "ちず", meaning: "peta" }, "つ": { word: "つき", meaning: "bulan" }, "て": { word: "てがみ", meaning: "surat" }, "と": { word: "とり", meaning: "burung" },
  "な": { word: "なつ", meaning: "musim panas" }, "に": { word: "にく", meaning: "daging" }, "ぬ": { word: "ぬの", meaning: "kain" }, "ね": { word: "ねこ", meaning: "kucing" }, "の": { word: "のり", meaning: "rumput laut" },
  "は": { word: "はな", meaning: "bunga" }, "ひ": { word: "ひと", meaning: "orang" }, "ふ": { word: "ふね", meaning: "kapal" }, "へ": { word: "へや", meaning: "kamar" }, "ほ": { word: "ほし", meaning: "bintang" },
  "ま": { word: "まど", meaning: "jendela" }, "み": { word: "みず", meaning: "air" }, "む": { word: "むし", meaning: "serangga" }, "め": { word: "めがね", meaning: "kacamata" }, "も": { word: "もも", meaning: "persik" },
  "や": { word: "やま", meaning: "gunung" }, "ゆ": { word: "ゆき", meaning: "salju" }, "よ": { word: "よる", meaning: "malam" },
  "ら": { word: "らくだ", meaning: "unta" }, "り": { word: "りんご", meaning: "apel" }, "る": { word: "るす", meaning: "rumah kosong" }, "れ": { word: "れもん", meaning: "lemon" }, "ろ": { word: "ろうそく", meaning: "lilin" },
  "わ": { word: "わに", meaning: "buaya" }, "を": { word: "を", meaning: "partikel objek" }, "ん": { word: "ほん", meaning: "buku" },
  "ア": { word: "アイス", meaning: "es krim" }, "イ": { word: "インク", meaning: "tinta" }, "ウ": { word: "ウイスキー", meaning: "wiski" }, "エ": { word: "エアコン", meaning: "AC" }, "オ": { word: "オレンジ", meaning: "jeruk" },
  "カ": { word: "カメラ", meaning: "kamera" }, "キ": { word: "キウイ", meaning: "kiwi" }, "ク": { word: "クラス", meaning: "kelas" }, "ケ": { word: "ケーキ", meaning: "kue" }, "コ": { word: "コーヒー", meaning: "kopi" },
  "サ": { word: "サラダ", meaning: "salad" }, "シ": { word: "シネマ", meaning: "bioskop" }, "ス": { word: "スープ", meaning: "sup" }, "セ": { word: "セーター", meaning: "sweter" }, "ソ": { word: "ソファ", meaning: "sofa" },
  "タ": { word: "タクシー", meaning: "taksi" }, "チ": { word: "チーズ", meaning: "keju" }, "ツ": { word: "ツアー", meaning: "tur" }, "テ": { word: "テレビ", meaning: "TV" }, "ト": { word: "トマト", meaning: "tomat" },
  "ナ": { word: "ナイフ", meaning: "pisau" }, "ニ": { word: "ニット", meaning: "rajutan" }, "ヌ": { word: "ヌードル", meaning: "mi" }, "ネ": { word: "ネクタイ", meaning: "dasi" }, "ノ": { word: "ノート", meaning: "buku catatan" },
  "ハ": { word: "ハム", meaning: "ham" }, "ヒ": { word: "ヒーター", meaning: "pemanas" }, "フ": { word: "フルーツ", meaning: "buah" }, "ヘ": { word: "ヘリコプター", meaning: "helikopter" }, "ホ": { word: "ホテル", meaning: "hotel" },
  "マ": { word: "マスク", meaning: "masker" }, "ミ": { word: "ミルク", meaning: "susu" }, "ム": { word: "ムービー", meaning: "film" }, "メ": { word: "メロン", meaning: "melon" }, "モ": { word: "モデル", meaning: "model" },
  "ヤ": { word: "ヤード", meaning: "yard" }, "ユ": { word: "ユニフォーム", meaning: "seragam" }, "ヨ": { word: "ヨーグルト", meaning: "yoghurt" },
  "ラ": { word: "ラジオ", meaning: "radio" }, "リ": { word: "リボン", meaning: "pita" }, "ル": { word: "ルール", meaning: "aturan" }, "レ": { word: "レモン", meaning: "lemon" }, "ロ": { word: "ロボット", meaning: "robot" },
  "ワ": { word: "ワイン", meaning: "anggur" }, "ヲ": { word: "ヲ", meaning: "partikel objek" }, "ン": { word: "パン", meaning: "roti" },
  "が": { word: "がっこう", meaning: "sekolah" },
  "ぎ": { word: "ぎんこう", meaning: "bank" },
  "ぐ": { word: "ぐんて", meaning: "sarung tangan" },
  "げ": { word: "げんき", meaning: "sehat" },
  "ご": { word: "ごはん", meaning: "nasi" },
  "ざ": { word: "ざっし", meaning: "majalah" },
  "じ": { word: "じてんしゃ", meaning: "sepeda" },
  "ず": { word: "ずぼん", meaning: "celana" },
  "ぜ": { word: "ぜんぶ", meaning: "semua" },
  "ぞ": { word: "ぞう", meaning: "gajah" },
  "だ": { word: "だいがく", meaning: "universitas" },
  "ぢ": { word: "はなぢ", meaning: "mimisan" },
  "づ": { word: "つづく", meaning: "berlanjut" },
  "で": { word: "でんしゃ", meaning: "kereta" },
  "ど": { word: "どようび", meaning: "hari Sabtu" },
  "ば": { word: "ばら", meaning: "mawar" },
  "び": { word: "びょういん", meaning: "rumah sakit" },
  "ぶ": { word: "ぶた", meaning: "babi" },
  "べ": { word: "べんとう", meaning: "bekal makan" },
  "ぼ": { word: "ぼうし", meaning: "topi" },
  "ゔ": { word: "ゔ", meaning: "bunyi vu (jarang digunakan)" },
  "ぱ": { word: "ぱん", meaning: "roti" },
  "ぴ": { word: "ぴあの", meaning: "piano" },
  "ぷ": { word: "ぷりん", meaning: "puding" },
  "ぺ": { word: "ぺん", meaning: "pulpen" },
  "ぽ": { word: "ぽすと", meaning: "kotak pos" },
  "ガ": { word: "ガラス", meaning: "kaca" },
  "ギ": { word: "ギター", meaning: "gitar" },
  "グ": { word: "グミ", meaning: "permen gummy" },
  "ゲ": { word: "ゲーム", meaning: "permainan" },
  "ゴ": { word: "ゴルフ", meaning: "golf" },
  "ザ": { word: "ザリガニ", meaning: "udang karang" },
  "ジ": { word: "ジーンズ", meaning: "celana jins" },
  "ズ": { word: "ズボン", meaning: "celana" },
  "ゼ": { word: "ゼリー", meaning: "jeli" },
  "ゾ": { word: "ゾウ", meaning: "gajah" },
  "ダ": { word: "ダンス", meaning: "tarian" },
  "ヂ": { word: "チヂミ", meaning: "panekuk Korea" },
  "ヅ": { word: "ミカヅキ", meaning: "bulan sabit" },
  "デ": { word: "デパート", meaning: "toserba" },
  "ド": { word: "ドア", meaning: "pintu" },
  "バ": { word: "バス", meaning: "bus" },
  "ビ": { word: "ビル", meaning: "gedung" },
  "ブ": { word: "ブーツ", meaning: "sepatu bot" },
  "ベ": { word: "ベッド", meaning: "tempat tidur" },
  "ボ": { word: "ボール", meaning: "bola" },
  "ヴ": { word: "ヴァイオリン", meaning: "biola" },
  "パ": { word: "パンダ", meaning: "panda" },
  "ピ": { word: "ピザ", meaning: "piza" },
  "プ": { word: "プール", meaning: "kolam renang" },
  "ペ": { word: "ペン", meaning: "pulpen" },
  "ポ": { word: "ポスト", meaning: "kotak pos" },
};

const HIRAGANA_GRID = [
  "あ", "い", "う", "え", "お", "か", "き", "く", "け", "こ", "さ", "し", "す", "せ", "そ",
  "た", "ち", "つ", "て", "と", "な", "に", "ぬ", "ね", "の", "は", "ひ", "ふ", "へ", "ほ",
  "ま", "み", "む", "め", "も", "や", null, "ゆ", null, "よ", "ら", "り", "る", "れ", "ろ",
  "わ", null, null, null, "を", "ん", null, null, null, null
];

const KATAKANA_GRID = [
  "ア", "イ", "ウ", "エ", "オ", "カ", "キ", "ク", "ケ", "コ", "サ", "シ", "ス", "セ", "ソ",
  "タ", "チ", "ツ", "テ", "ト", "ナ", "ニ", "ヌ", "ネ", "ノ", "ハ", "ヒ", "フ", "ヘ", "ホ",
  "マ", "ミ", "ム", "メ", "モ", "ヤ", null, "ユ", null, "ヨ", "ラ", "リ", "ル", "レ", "ロ",
  "ワ", null, null, null, "ヲ", "ン", null, null, null, null
];
type KanaGridFilter = "basic" | "dakuten" | "handakuten";

const KANA_GRID_FILTERS: { id: KanaGridFilter; label: string; count: string }[] = [
  { id: "basic", label: "Dasar", count: "46 karakter" },
  { id: "dakuten", label: "Tenten ゛", count: "20 + V khusus" },
  { id: "handakuten", label: "Maru ゜", count: "5 karakter" },
];

const HIRAGANA_DAKUTEN_GRID = [
  "が", "ぎ", "ぐ", "げ", "ご",
  "ざ", "じ", "ず", "ぜ", "ぞ",
  "だ", "ぢ", "づ", "で", "ど",
  "ば", "び", "ぶ", "べ", "ぼ",
  "ゔ"
];

const HIRAGANA_HANDAKUTEN_GRID = ["ぱ", "ぴ", "ぷ", "ぺ", "ぽ"];

const KATAKANA_DAKUTEN_GRID = [
  "ガ", "ギ", "グ", "ゲ", "ゴ",
  "ザ", "ジ", "ズ", "ゼ", "ゾ",
  "ダ", "ヂ", "ヅ", "デ", "ド",
  "バ", "ビ", "ブ", "ベ", "ボ",
  "ヴ"
];

const KATAKANA_HANDAKUTEN_GRID = ["パ", "ピ", "プ", "ペ", "ポ"];

const levelGroups = [
  { id: "kana", title: "Langkah Pertama", subtitle: "Hiragana & Katakana", levels: ["Kana"] },
  { id: "n5-n4", title: "Materi Awal (N5 - N4)", subtitle: "Minna no Nihongo I & II", levels: ["N5", "N4"] },
  { id: "n3", title: "Intermediate (N3)", subtitle: "Materi Tingkat Menengah", levels: ["N3"] },
  { id: "n2", title: "Advanced I (N2)", subtitle: "Materi Tingkat Lanjut I", levels: ["N2"] },
  { id: "n1", title: "Advanced II (N1)", subtitle: "Materi Tingkat Lanjut II", levels: ["N1"] }
];

export default function Home() {
  const { speed } = useAudioSpeed();
  const { isAdmin } = useAdminAccess();
  const kanaAudioRef = useRef<HTMLAudioElement | null>(null);
  const vocabAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeVocabKeyRef = useRef<string | null>(null);
  const [isPlayingKana, setIsPlayingKana] = useState(false);
  const [playingVocabKey, setPlayingVocabKey] = useState<string | null>(null);
  const [currentBab, setCurrentBab] = useState<number>(1);
  const [n3CurrentBab, setN3CurrentBab] = useState<number>(1);
  const [selectedBab, setSelectedBab] = useState<number>(1); 
  const [viewMode, setViewMode] = useState<"level-select" | "grid" | "detail">("level-select");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [showLoginPrompt, setShowLoginPrompt] = useState(false); const [showQuiz, setShowQuiz] = useState(false);
  const [activeKana, setActiveKana] = useState<LearningVocabEntry | null>(null);
  const [kanaGridFilter, setKanaGridFilter] = useState<KanaGridFilter>("basic");
  const [grammarQuizData, setGrammarQuizData] = useState<GrammarQuizGroup[] | null>(null); 

  const [loadedBabData, setLoadedBabData] = useState<LearningBab | null>(null);
  const [isBabLoading, setIsBabLoading] = useState(false);
  const [babLoadError, setBabLoadError] = useState(false);

  const selectBab = (babNumber: number) => {
    setKanaGridFilter("basic");
    setActiveKana(null);
    setSelectedBab(babNumber);
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const progress = getProgress();
      setCurrentBab(progress);
      setSelectedBab(progress);
      setN3CurrentBab(getN3Progress());
      setIsLoaded(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (viewMode !== "detail") return;

    let isActive = true;
    const loadTimer = window.setTimeout(() => {
      if (!isActive) return;

      const selectedMeta = allBabs.find(
        (bab) => Number(bab.bab) === Number(selectedBab)
      );

      // Bab Kana sudah tersedia di database hiragana/katakana.
      if (!selectedMeta || selectedMeta.level === "Kana") {
        setLoadedBabData(null);
        setIsBabLoading(false);
        setBabLoadError(false);
        return;
      }

      setIsBabLoading(true);
      setBabLoadError(false);

      void loadBabChunk(selectedBab)
        .then((chunk) => {
          if (!isActive) return;

          const fullBab = chunk.find(
            (bab) => Number(bab.bab) === Number(selectedBab)
          );

          if (!fullBab) {
            throw new Error(`Materi Bab ${selectedBab} tidak ditemukan.`);
          }

          if (isActive) setLoadedBabData(fullBab);
        })
        .catch((error: unknown) => {
          console.error("Gagal memuat materi:", error);

          if (isActive) {
            setLoadedBabData(null);
            setBabLoadError(true);
          }
        })
        .finally(() => {
          if (isActive) setIsBabLoading(false);
        });
    }, 0);

    return () => {
      isActive = false;
      window.clearTimeout(loadTimer);
    };
  }, [viewMode, selectedBab]);

  useEffect(() => {
    if (!isLoaded || viewMode !== "detail" || selectedBab <= 0) return;

    trackFudeAnalyticsEvent({
      name: "material_opened",
      category: "bab",
      key: `bab-${selectedBab}`,
    });
  }, [isLoaded, viewMode, selectedBab]);

  useEffect(() => {
  if (!showQuiz || grammarQuizData !== null) return;

  let isActive = true;

  Promise.all([
    import("../../data/grammar-quiz.json"),
    import("../../data/n3-grammar-quiz.json"),
  ])
    .then(([baseModule, n3Module]) => {
      if (isActive) {
        setGrammarQuizData([...baseModule.default, ...n3Module.default]);
      }
    })
    .catch((error) => {
      console.error("Gagal memuat soal grammar:", error);
      if (isActive) setGrammarQuizData([]);
    });

  return () => {
    isActive = false;
  };
}, [showQuiz, grammarQuizData]);

  const handleOpenBab = (babNumber: number) => {
    // Semua bab N3 dibuka sementara agar materi bisa diperiksa.
    // Progres N3 tetap disimpan terpisah dari progres Minna no Nihongo.
    if (selectedGroupId === "n3" || isAdmin || babNumber <= currentBab) {
      selectBab(babNumber);
      setViewMode("detail");
      window.scrollTo(0, 0);
    }
  };

  const handleComplete = () => {
  // Reward tetap unik per ID internal, termasuk untuk bab N3.
  awardChapterCompletionOnce(selectedBab);
  const isN3Group = selectedGroupId === "n3";
  if (!isN3Group && selectedBab === 1) setShowLoginPrompt(true);

  const currentGroup = levelGroups.find(
    (g) => g.id === selectedGroupId
  );

  const babsInGroup = allBabs.filter(
    (b) => currentGroup?.levels.includes(b.level)
  );

  const isLastInGroup =
    babsInGroup.length > 0 &&
    babsInGroup[babsInGroup.length - 1].bab === selectedBab;

  const nextBab = selectedBab + 1;

  if (isN3Group) {
    const nextN3Chapter = nextBab - 50;
    if (nextN3Chapter > n3CurrentBab) {
      setN3Progress(nextN3Chapter);
      setN3CurrentBab(nextN3Chapter);
    }
  } else if (nextBab > currentBab) {
    setProgress(nextBab);
    setCurrentBab(nextBab);
  }

  // Sinkronisasi badge dan frame yang baru terbuka.
  syncNewCollectionUnlocks();

  setShowQuiz(false);

  if (isLastInGroup) {
    setViewMode("grid");
  } else {
    selectBab(nextBab);
  }

  window.scrollTo(0, 0);
};

  useEffect(() => {
    if (kanaAudioRef.current) {
      kanaAudioRef.current.playbackRate = speed;
      kanaAudioRef.current.preservesPitch = true;
    }
    if (vocabAudioRef.current) {
      vocabAudioRef.current.playbackRate = speed;
      vocabAudioRef.current.preservesPitch = true;
    }
  }, [speed]);

  useEffect(() => () => {
    kanaAudioRef.current?.pause();
    if (vocabAudioRef.current) {
      vocabAudioRef.current.onended = null;
      vocabAudioRef.current.onerror = null;
      vocabAudioRef.current.pause();
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const stopKanaAudio = () => {
  kanaAudioRef.current?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  setIsPlayingKana(false);
};

  const playMinnaVocabAudio = (vocab: LearningVocabEntry) => {
    const key = JSON.stringify([vocab.kanji, vocab.kana]);

    const stopCurrent = () => {
      if (vocabAudioRef.current) {
        vocabAudioRef.current.onended = null;
        vocabAudioRef.current.onerror = null;
        vocabAudioRef.current.pause();
        vocabAudioRef.current.currentTime = 0;
        vocabAudioRef.current = null;
      }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      activeVocabKeyRef.current = null;
      setPlayingVocabKey(null);
    };

    if (activeVocabKeyRef.current === key) {
      stopCurrent();
      return;
    }

    stopCurrent();
    activeVocabKeyRef.current = key;

    const finish = () => {
      if (activeVocabKeyRef.current !== key) return;
      activeVocabKeyRef.current = null;
      vocabAudioRef.current = null;
      setPlayingVocabKey(null);
    };

    let usedSpeechFallback = false;
    const speakFallback = () => {
      if (usedSpeechFallback || activeVocabKeyRef.current !== key) return;
      usedSpeechFallback = true;

      if (!("speechSynthesis" in window)) {
        finish();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(vocab.kana);
      utterance.lang = "ja-JP";
      utterance.rate = speed;
      utterance.onstart = () => {
        if (activeVocabKeyRef.current === key) setPlayingVocabKey(key);
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    };

    const audioUrl = MINNA_VOCAB_AUDIO_INDEX[key];
    if (!audioUrl) {
      speakFallback();
      return;
    }

    const audio = new Audio(audioUrl);
    audio.playbackRate = speed;
    audio.preservesPitch = true;
    vocabAudioRef.current = audio;
    audio.onplaying = () => {
      if (activeVocabKeyRef.current === key) setPlayingVocabKey(key);
    };
    audio.onended = finish;
    audio.onerror = speakFallback;
    audio.play().catch(speakFallback);
  };

const playAudio = () => {
  if (!activeKana) return;
  if (isPlayingKana) {
    stopKanaAudio();
    return;
  }

  kanaAudioRef.current?.pause();
  const kana = activeKana.kanji;
  const audio = new Audio(`/audio/kana/${encodeURIComponent(kana)}.mp3`);
  kanaAudioRef.current = audio;
  audio.playbackRate = speed;
  audio.preservesPitch = true;

  let usedSpeechFallback = false;
  const speakFallback = () => {
    if (usedSpeechFallback || !("speechSynthesis" in window)) return;
    usedSpeechFallback = true;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(kana);
    utterance.lang = "ja-JP";
    utterance.rate = speed;
    utterance.onstart = () => setIsPlayingKana(true);
    utterance.onend = () => setIsPlayingKana(false);
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setIsPlayingKana(false);
      }
    };
    window.speechSynthesis.speak(utterance);
    };

    audio.addEventListener("playing", () => setIsPlayingKana(true));
    audio.addEventListener("ended", () => setIsPlayingKana(false));
    audio.addEventListener("error", speakFallback, { once: true });
    audio.play().catch(() => {
      if (audio.error) speakFallback();
    });
  };

  if (!isLoaded) return null;

  if (viewMode === "level-select") {
    return (
      <>
      <MobileLearningBackControl label="Beranda" href="/" />
      <div className="space-y-8 pb-10 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#33312E] pb-6">
          <div>
            <h2 className="text-3xl font-bold text-[#EAE6DD]">Peta Belajar 👋</h2>
            <p className="text-[#A3A099] text-sm mt-1">Pilih tingkat level untuk mulai belajar.</p>
          </div>
          <div className="self-start md:self-center"><LevelBadge currentBab={currentBab} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-4">
          {levelGroups.map((group) => {
            const babsInGroup = allBabs.filter((b) => group.levels.includes(b.level));
            const totalBab = babsInGroup.length;
            const completedBab = group.id === "n3"
              ? Math.max(0, Math.min(totalBab, n3CurrentBab - 1))
              : babsInGroup.filter((b) => b.bab < currentBab).length;
            const progressPercent = totalBab > 0 ? Math.round((completedBab / totalBab) * 100) : 0;
            return (
              <button key={group.id} onClick={() => { setSelectedGroupId(group.id); setViewMode("grid"); window.scrollTo(0, 0); }} className="group relative flex flex-col items-start p-6 rounded-2xl border bg-[#1E1D1B] border-[#33312E] hover:border-[#C93438]/80 hover:shadow-lg hover:shadow-[#C93438]/10 transition-all text-left h-full">
                <div className="w-12 h-12 rounded-full bg-[#C93438]/10 flex items-center justify-center text-[#C93438] mb-4 group-hover:scale-110 transition-transform"><BookOpen size={24} /></div>
                <h3 className="text-xl font-bold text-[#EAE6DD] mb-1">{group.title}</h3>
                <p className="text-sm text-[#A3A099] mb-6">{group.subtitle}</p>
                <div className="mt-auto w-full">
                  <div className="flex justify-between text-xs font-bold text-[#A3A099] mb-2"><span>{completedBab} / {totalBab} Bab</span><span>{progressPercent}%</span></div>
                  <div className="w-full bg-[#33312E] rounded-full h-2 overflow-hidden"><div className="bg-[#C93438] h-2 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} /></div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      </>
    );
  }

  if (viewMode === "grid") {
    const currentGroup = levelGroups.find(g => g.id === selectedGroupId);
    const babsToShow = allBabs.filter((b) => currentGroup?.levels.includes(b.level));
    return (
      <>
      <MobileLearningBackControl
        label="Kembali"
        onClick={() => { setViewMode("level-select"); setSelectedGroupId(null); window.scrollTo(0, 0); }}
      />
      <div className="space-y-8 pb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#33312E] pb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => { setViewMode("level-select"); setSelectedGroupId(null); window.scrollTo(0, 0); }} className="fude-back-action hidden md:inline-flex"><ArrowLeft size={16} className="fude-back-action-icon" /><span>Kembali</span></button>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#EAE6DD]">{currentGroup?.title}</h2>
              <p className="text-[#A3A099] text-sm mt-1">
                {selectedGroupId === "n3"
                  ? `${babsToShow.length} bab tersedia. Nomor bab N3 dimulai dari 1. Semua bab dibuka sementara untuk pengecekan materi; progresnya terpisah.`
                  : currentGroup?.subtitle}
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {babsToShow.map((bab) => {
            const chapterNumber = bab.chapterNumber ?? bab.bab;
            const isN3Group = selectedGroupId === "n3";
            const isLocked = !isN3Group && !isAdmin && bab.bab > currentBab;
            const isCompleted = isN3Group
              ? chapterNumber < n3CurrentBab
              : bab.bab < currentBab;
            const isCurrent = isN3Group
              ? chapterNumber === n3CurrentBab
              : bab.bab === currentBab;
            return (
              <button key={bab.bab} onClick={() => handleOpenBab(bab.bab)} disabled={isLocked} className={`relative flex flex-col items-start p-4 rounded-xl border text-left transition-all h-full ${isLocked ? "bg-[#1E1D1B]/50 border-[#33312E]/50 opacity-60 cursor-not-allowed" : isCurrent ? "bg-[#2A1618] border-[#C93438] ring-1 ring-[#C93438]/60 shadow-[0_0_28px_rgba(201,52,56,0.45)] hover:shadow-[0_0_36px_rgba(201,52,56,0.6)] active:scale-[0.98]" : "bg-[#1E1D1B] border-[#B8860B]/25 hover:border-[#B8860B]/60 active:scale-[0.98]"}`}>
                <div className="flex justify-between items-center w-full mb-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${isLocked ? "bg-[#33312E] text-[#A3A099]" : isCompleted ? "bg-[#B8860B]/20 text-[#B8860B]" : "bg-[#C93438]/20 text-[#C93438]"}`}>{bab.level === "Kana" ? bab.title : `Bab ${chapterNumber}`}</span>
                  {isLocked ? <Lock size={16} className="text-[#A3A099]" /> : isCompleted ? <CheckCircle2 size={16} className="text-[#B8860B]" /> : <BookOpen size={16} className="text-[#C93438]" />}
                </div>
                <h3 className={`font-bold text-sm mb-1 line-clamp-2 ${isLocked ? "text-[#A3A099]" : "text-[#EAE6DD]"}`}>{bab.level === "Kana" ? `Belajar ${bab.title}` : bab.title}</h3>
                <p className="text-[10px] text-[#A3A099] mt-auto pt-2">{bab.level}</p>
              </button>
            );
          })}
        </div>
      </div>
      </>
    );
  }

  const babMeta = allBabs.find(
    (b) => Number(b.bab) === Number(selectedBab)
  );

  const isKanaBab = babMeta?.level === "Kana";

  const babData: LearningBabData | null = isKanaBab
    ? (babMeta as LearningBabData)
    : Number(loadedBabData?.bab) === Number(selectedBab)
      ? loadedBabData
      : null;

  const isHiragana = babMeta?.title?.includes("Hiragana") ?? false;
  const gridLayout = isHiragana
    ? {
        basic: HIRAGANA_GRID,
        dakuten: HIRAGANA_DAKUTEN_GRID,
        handakuten: HIRAGANA_HANDAKUTEN_GRID,
      }[kanaGridFilter]
    : {
        basic: KATAKANA_GRID,
        dakuten: KATAKANA_DAKUTEN_GRID,
        handakuten: KATAKANA_HANDAKUTEN_GRID,
      }[kanaGridFilter];

  // Practice always includes the complete active kana script:
  // basic characters, dakuten (tenten), and handakuten (maru).
  const kanaPracticeCharacters =
    isKanaBab && babData
      ? babData.vocab.filter(
          (entry): entry is LearningVocabEntry =>
            Boolean(entry.kanji && entry.romaji)
        )
      : [];

  return (
    <>
    <MobileLearningBackControl
      label="Kembali"
      desktopFixed
      onClick={() => { setViewMode("grid"); window.scrollTo(0, 0); }}
    />
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
            <div className="mb-2 flex justify-end">
        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-black/25 px-3 py-2 text-[11px] font-semibold text-[#A3A099] backdrop-blur-md sm:px-3.5 sm:text-xs">
          <BookOpen size={13} className="text-[#B8860B]" />
          <span>{isKanaBab ? (babData?.title ?? "Materi Dasar") : `Bab ${babData?.chapterNumber ?? selectedBab}`}<span className="px-1 text-[#625E58]">/</span>{babData?.level}</span>
        </div>
      </div>

      {babData ? (
        <div className="space-y-8">
          <div className="pb-2">
            <h3 className="text-2xl font-bold text-[#EAE6DD]">{isKanaBab ? babData.title : `Bab ${babData.chapterNumber ?? babData.bab}: ${babData.title}`}</h3>
            <p className="text-xs font-bold text-[#C93438] mt-2 bg-[#C93438]/10 inline-block px-2 py-1 rounded-md border border-[#C93438]/20">{isKanaBab ? "Materi Dasar" : `Level ${babData.level}`}</p>
          </div>

          {(isKanaBab || (Array.isArray(babData.vocab) && babData.vocab.length > 0)) && (
          <div className="space-y-4">
            <h4 className="font-bold text-lg text-[#EAE6DD]">{isKanaBab ? "Daftar Huruf" : "Kosakata Bab Ini"}</h4>
            {babData.vocabAttribution && <p className="text-[11px] leading-relaxed text-[#817A73]">{babData.vocabAttribution}</p>}



            {isKanaBab ? (
              <>
              <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Pilih kelompok kana">
                {KANA_GRID_FILTERS.map((filter) => {
                  const isActive = kanaGridFilter === filter.id;

                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setKanaGridFilter(filter.id)}
                      className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93438] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121110] ${
                        isActive
                          ? "border-[#C93438] bg-[#C93438]/15 text-[#F06A6E] shadow-[0_0_18px_rgba(201,52,56,0.12)]"
                          : "border-[#33312E] bg-[#1E1D1B]/80 text-[#A3A099] hover:border-[#6B514A] hover:text-[#EAE6DD]"
                      }`}
                    >
                      <span className="text-xs font-bold sm:text-sm">{filter.label}</span>
                      <span className="mt-0.5 text-[9px] font-medium opacity-75 sm:text-[10px]">{filter.count}</span>
                    </button>
                  );
                })}
              </div>
              {kanaGridFilter === "dakuten" && (
                <p className="text-[11px] leading-relaxed text-[#817A73]">
                  20 bentuk dakuten umum ditambah ゔ / ヴ untuk bunyi V.
                </p>
              )}
              <div className="grid grid-cols-5 gap-2 md:gap-4 mt-4">
                {gridLayout.map((char, i) => {
                  if (!char) return <div key={i} className="aspect-square"></div>; 
                  const v = babData.vocab.find((item) => item.kanji === char);
                  if (!v) return <div key={i} className="aspect-square"></div>;
                  
                  return (
                    <div 
                      key={i} 
                      onClick={() => setActiveKana(v)} 
                      className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-xl p-2 md:p-3 shadow-xl transition-all flex flex-col items-center justify-center text-center aspect-square hover:border-[#C93438] cursor-pointer hover:scale-105 hover:shadow-[#C93438]/20"
                    >
                      <p className="font-brush text-4xl md:text-5xl text-[#EAE6DD] leading-none mb-2 md:mb-3">{v.kanji}</p>
                      
                      <div className="flex flex-col gap-0.5 md:gap-1 w-full">
                        <p className="text-xs md:text-sm font-bold text-[#C93438] uppercase">{v.romaji}</p>
                        <p className="text-[10px] md:text-xs text-[#A3A099] line-clamp-1">{KANA_EXAMPLES[v.kanji]?.word || ""}</p>
                        <p className="text-[9px] md:text-[10px] text-[#817A73] line-clamp-1">{KANA_EXAMPLES[v.kanji]?.meaning || ""}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              </>
            ) : (
              babData.level === "N3" ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h5 className="text-sm font-bold text-[#D6AD4F]">30 Kosakata Baru</h5>
                    <p className="text-xs leading-relaxed text-[#A3A099]">Pelajari 30 kata inti pada bab ini terlebih dahulu. Kosakata lainnya tetap tersedia sebagai materi tambahan.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {babData.vocab.slice(0, 30).map((v, i) => (
                      <div key={v.kanji || i} className="glass-card p-4 shadow-xl transition-all duration-300 hover:border-[#C93438]/40 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(201,52,56,0.12)] active:scale-[0.98] active:border-[#C93438]/60">
                        <JapaneseReading
                          allowIndexFallback
                          kana={v.kana}
                          romaji={v.romaji}
                          translation={v.meaning}
                          contentClassName="block font-mincho text-2xl md:text-3xl leading-relaxed text-[#EAE6DD]"
                          kanaClassName="mt-1 font-mincho text-base md:text-lg leading-relaxed text-[#D6AD4F]"
                          romajiClassName="mt-1 text-sm italic text-[#A9A398]"
                          translationClassName="mt-3 border-t border-[#33312E]/70 pt-3 text-sm leading-6 text-[#A3A099]"
                        >
                          {v.kanji}
                        </JapaneseReading>
                      </div>
                    ))}
                  </div>
                  {babData.vocab.length > 30 && (
                    <details className="overflow-hidden rounded-xl border border-[#44413D] bg-[#1A1917]/80">
                      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#D6AD4F] transition hover:bg-[#262523]">
                        Kosakata Tambahan (opsional) · {babData.vocab.length - 30} kata
                      </summary>
                      <div className="border-t border-[#33312E] p-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {babData.vocab.slice(30).map((v, i) => (
                      <div key={v.kanji || i} className="glass-card p-4 shadow-xl transition-all duration-300 hover:border-[#C93438]/40 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(201,52,56,0.12)] active:scale-[0.98] active:border-[#C93438]/60">
                        <JapaneseReading
                          allowIndexFallback
                          kana={v.kana}
                          romaji={v.romaji}
                          translation={v.meaning}
                          contentClassName="block font-mincho text-2xl md:text-3xl leading-relaxed text-[#EAE6DD]"
                          kanaClassName="mt-1 font-mincho text-base md:text-lg leading-relaxed text-[#D6AD4F]"
                          romajiClassName="mt-1 text-sm italic text-[#A9A398]"
                          translationClassName="mt-3 border-t border-[#33312E]/70 pt-3 text-sm leading-6 text-[#A3A099]"
                        >
                          {v.kanji}
                        </JapaneseReading>
                      </div>
                    ))}
                  </div>
                      </div>
                    </details>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {babData.vocab.map((v, i) => (
                    <div key={v.kanji || i} className="glass-card p-4 shadow-xl transition-all duration-300 hover:border-[#C93438]/40 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(201,52,56,0.12)] active:scale-[0.98] active:border-[#C93438]/60">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <JapaneseReading
                            allowIndexFallback
                            kana={v.kana}
                            romaji={v.romaji}
                            translation={v.meaning}
                            contentClassName="block font-mincho text-2xl md:text-3xl leading-relaxed text-[#EAE6DD]"
                            kanaClassName="mt-1 font-mincho text-base md:text-lg leading-relaxed text-[#D6AD4F]"
                            romajiClassName="mt-1 text-sm italic text-[#A9A398]"
                            translationClassName="mt-3 border-t border-[#33312E]/70 pt-3 text-sm leading-6 text-[#A3A099]"
                          >
                            {v.kanji}
                          </JapaneseReading>
                        </div>
                        <AudioButton
                          variant="icon"
                          playing={playingVocabKey === JSON.stringify([v.kanji, v.kana])}
                          ariaLabel={`Dengarkan ${v.kanji}, ${v.kana}`}
                          label="Dengar"
                          onClick={() => playMinnaVocabAudio(v)}
                          className="mt-1 shrink-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )

            )}
          </div>
          )}

            {!isKanaBab && Array.isArray(babData.vocabLessons) && babData.vocabLessons.length > 0 && (
              <div className="space-y-4 mt-5">
                <div className="space-y-1">
                  <h4 className="font-bold text-xl md:text-2xl text-[#EAE6DD]">Belajar Pemakaian Kosakata</h4>
                  <p className="text-sm leading-6 text-[#A3A099]">
                    Pelajari rumus susunan kalimat, kelompok kata berdasarkan konteks, pasangan kata yang umum, lalu baca contoh kalimat dan artinya.
                  </p>
                </div>
                {babData.vocabLessons.map((lesson, lessonIndex) => (
                  <section key={lessonIndex} className="rounded-xl border border-[#33312E] bg-[#1E1D1B]/80 p-4 md:p-5 space-y-4">
                    <div className="space-y-2">
                      <h5 className="font-bold text-lg md:text-xl text-[#D6AD4F]">{lesson.title}</h5>
                      <JapaneseReading
                        html={formatGlossedJapaneseHtml(lesson.explanation)}
                        rubyDisplay="inline"
                        showKana={false}
                        showRomaji={false}
                        allowIndexFallback
                        contentClassName="text-base leading-7 text-[#C7C1B7]"
                      />
                    </div>

                    {Array.isArray(lesson.sentencePatterns) && lesson.sentencePatterns.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">{babData.level === "N3" ? "Pola pemakaian kosakata (bukan pola tata bahasa baru)" : "Rumus pola kalimat"}</p>
                        {lesson.sentencePatterns.map((pattern, patternIndex) => (
                          <div key={patternIndex} className="furigana-inline rounded-lg border border-[#44413D]/70 bg-[#262523]/70 px-3 py-3 space-y-2">
                            {pattern.title && <p className="text-sm font-bold text-[#D6AD4F]">{pattern.title}</p>}
                            <div className="rounded-lg border border-[#44413D] bg-[#121110]/60 p-3">
                              <p className="text-xs font-bold tracking-wide text-[#B8860B]">{babData.level === "N3" ? "CONTOH SUSUNAN KALIMAT UNTUK KOSAKATA" : "POLA PEMBENTUKAN KALIMAT"}</p>
                              <JapaneseReading html={formatGlossedJapaneseHtml(pattern.formula)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="text-base md:text-lg font-mono text-[#EAE6DD] whitespace-pre-wrap leading-[2.4] pt-1 [&_rt]:text-[0.75em]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic leading-relaxed text-[#A9A398]" />
                            </div>
                            {pattern.explanation && <p className="furigana-inline text-sm leading-6 text-[#C7C1B7]" dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(pattern.explanation) }} />}
                          </div>
                        ))}
                      </div>
                    )}

                    {Array.isArray(lesson.usageNotes) && lesson.usageNotes.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">Nuansa dan catatan penggunaan</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lesson.usageNotes.map((note, noteIndex) => (
                            <div key={noteIndex} className="rounded-lg border border-[#44413D]/70 bg-[#121110]/50 px-3 py-3">
                              <JapaneseReading
                                html={formatGlossedJapaneseHtml(note.title)}
                                rubyDisplay="inline"
                                showKana={false}
                                showRomaji={false}
                                allowIndexFallback
                                contentClassName="text-sm font-bold text-[#D6AD4F]"
                              />
                              <JapaneseReading
                                html={formatGlossedJapaneseHtml(note.text)}
                                rubyDisplay="inline"
                                showKana={false}
                                showRomaji={false}
                                allowIndexFallback
                                contentClassName="mt-1 text-sm leading-6 text-[#C7C1B7]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(lesson.focusWords) && lesson.focusWords.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">Kata fokus</p>
                        <div className="flex flex-wrap gap-2">
                          {lesson.focusWords.map((word: string) => {
                            const vocabItem = babData.vocab.find((item) => item.kanji === word);
                            return (
                              <span key={word} className="inline-flex flex-col items-start gap-0.5 rounded-lg border border-[#44413D] bg-[#121110]/70 px-2.5 py-1.5">
                                <span className="flex items-baseline gap-1.5">
                                  <span className="font-mincho text-lg text-[#EAE6DD]">{word}</span>
                                  {vocabItem?.kana && <span className="text-xs text-[#D6AD4F]">{vocabItem.kana}</span>}
                                </span>
                                {vocabItem?.romaji && <span className="text-[10px] italic leading-none text-[#A9A398]">{vocabItem.romaji}</span>}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {Array.isArray(lesson.collocations) && lesson.collocations.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">Pasangan kata yang umum</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lesson.collocations.map((item, itemIndex) => (
                            <div key={itemIndex} className="rounded-lg border border-[#33312E]/80 bg-[#121110]/50 px-3 py-2">
                              <JapaneseReading
                                html={item.phrase}
                                translation={item.meaning}
                                allowIndexFallback
                                contentClassName="font-mincho text-lg leading-relaxed text-[#EAE6DD]"
                                kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]"
                                romajiClassName="mt-1 text-xs italic text-[#A9A398]"
                                translationClassName="mt-1 text-sm leading-6 text-[#A3A099]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(lesson.examples) && lesson.examples.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">Contoh kalimat dan terjemahan</p>
                        {lesson.examples.map((example, exampleIndex) => (
                          <div key={exampleIndex} className="rounded-lg border border-[#33312E]/70 bg-[#121110]/60 p-3 md:p-4">
                            <JapaneseReading
                              html={example.kanji}
                              translation={example.translation}
                              allowIndexFallback
                              contentClassName="font-mincho text-lg md:text-xl leading-[2.4] text-[#EAE6DD] tracking-wide"
                              kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                              romajiClassName="mt-1 text-sm italic tracking-wide text-[#A9A398]"
                              translationClassName="mt-2 border-t border-[#33312E]/70 pt-2 text-base leading-7 text-[#A3A099]"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {Array.isArray(lesson.examples) && lesson.examples.length > 0 && (
                      <SentencePractice
                        key={"n3-vocab-" + (babData.chapterNumber ?? babData.bab) + "-" + lessonIndex}
                        grammarIndex={(babData.grammar?.length ?? 0) + lessonIndex}
                        grammar={{
                          pattern: "Latihan kosakata: " + lesson.title,
                          examples: lesson.examples.map((example) => ({
                            kanji: example.kanji,
                            id: example.translation,
                          })),
                        }}
                        chapterGrammar={babData.grammar ?? []}
                        vocabulary={babData.vocab ?? []}
                        level={babData.level}
                        bab={babData.chapterNumber ?? babData.bab}
                      />
                    )}
                  </section>
                ))}
              </div>
            )}

          {Array.isArray(babData.sentencePatterns) && babData.sentencePatterns.length > 0 && (
            <section className="space-y-4 mt-5">
              <div className="space-y-1">
                <h4 className="font-bold text-xl md:text-2xl text-[#EAE6DD]">{babData.level === "N3" ? "Pola Pemakaian Kosakata dalam Kalimat" : "Rumus Pola Kalimat"}</h4>
                <p className="text-sm leading-6 text-[#A3A099]">{babData.level === "N3" ? "Bagian ini menunjukkan cara kosakata baru dipakai dalam konteks kalimat. Contoh susunan ini bukan daftar pola tata bahasa baru N3." : "Perhatikan susunan unsur dan partikel, lalu gunakan pola ini untuk membentuk kalimat baru."}</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {babData.sentencePatterns.map((pattern, patternIndex) => (
                  <div key={patternIndex} className="rounded-xl border border-[#33312E] bg-[#1E1D1B]/80 p-4 md:p-5 space-y-3">
                    <h5 className="font-bold text-base md:text-lg text-[#D6AD4F]">{pattern.title}</h5>
                    <div className="rounded-lg border border-[#44413D] bg-[#121110]/60 p-3">
                      <p className="text-xs font-bold tracking-wide text-[#B8860B]">{babData.level === "N3" ? "CONTOH SUSUNAN KALIMAT UNTUK KOSAKATA" : "POLA PEMBENTUKAN KALIMAT"}</p>
                      <JapaneseReading html={formatGlossedJapaneseHtml(pattern.formula)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="text-sm md:text-base font-mono text-[#EAE6DD] whitespace-pre-wrap leading-[2.4] pt-1 [&_rt]:text-[0.75em]" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic leading-relaxed text-[#A9A398]" />
                    </div>
                    <JapaneseReading
                      html={formatGlossedJapaneseHtml(pattern.explanation)}
                      showKana={false}
                      showRomaji={false}
                      allowIndexFallback
                      contentClassName="text-base leading-7 text-[#C7C1B7]"
                    />
                    {pattern.example && (
                      <div className="rounded-lg border border-[#33312E]/70 bg-[#121110]/60 p-3">
                        <JapaneseReading html={pattern.example} translation={pattern.translation} allowIndexFallback contentClassName="font-mincho text-lg md:text-xl leading-[2.4] text-[#EAE6DD] tracking-wide" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic tracking-wide text-[#A9A398]" translationClassName="mt-2 border-t border-[#33312E]/70 pt-2 text-base leading-7 text-[#A3A099]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {babData.tips && (
            <div className="bg-[#B8860B]/10 border border-[#B8860B]/30 rounded-xl p-4 shadow-sm mt-4">
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">💡</span><span className="text-sm font-bold text-[#B8860B]">Tips dan Nuansa Penting</span></div>
              <JapaneseReading
                html={addRubyFromParentheticalReadings(formatGrammarNotation(babData.tips))}
                showKana={false}
                showRomaji={false}
                allowIndexFallback
                contentClassName="text-sm leading-relaxed text-[#EAE6DD] whitespace-pre-wrap [&_rt]:text-[0.55em] [&_rt]:text-[#D6AD4F]"
                kanaClassName="mt-3 font-mincho text-base leading-relaxed text-[#D6AD4F]"
                romajiClassName="mt-1 text-sm italic leading-relaxed text-[#A9A398]"
              />
            </div>
          )}


          {Array.isArray(babData.reviewGrammar) && babData.reviewGrammar.length > 0 && (
            <section className="space-y-3 rounded-xl border border-[#6B6250]/60 bg-[#1A1917]/70 p-4">
              <div>
                <h4 className="font-bold text-base text-[#D6AD4F]">Penguatan dari Level Sebelumnya</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#A3A099]">Pola berikut sudah diperkenalkan di level sebelumnya. Bagian ini hanya mengingatkan dasar yang diperlukan, bukan menambah hitungan pola tata bahasa baru N3.</p>
              </div>
              {babData.reviewGrammar.map((g, i) => (
                <div key={i} className="rounded-lg border border-[#44413D] bg-[#121110]/60 p-4 space-y-3">
                  <span className="inline-flex rounded-md bg-[#B8860B]/15 px-2 py-1 text-[10px] font-bold text-[#D6AD4F]">Fondasi {g.sourceLevel || "sebelumnya"}</span>
                  <JapaneseReading html={formatGrammarNotation(g.pattern)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="font-bold text-lg text-[#EAE6DD] font-mincho leading-[2] [&_rt]:text-[0.55em]" kanaClassName="mt-2 font-mincho text-sm text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" />
                  {g.meaning && <p className="furigana-inline text-sm leading-relaxed text-[#C7C1B7]">{g.meaning}</p>}
                  {g.formula && <div className="rounded-lg border border-[#44413D] bg-[#262523] p-3"><p className="mb-1 text-[10px] font-bold text-[#B8860B]">PENGINGAT RUMUS</p><JapaneseReading html={formatGlossedJapaneseHtml(g.formula)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="text-sm font-mono leading-[2.2] text-[#EAE6DD] [&_rt]:text-[0.75em]" kanaClassName="mt-2 font-mincho text-sm text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" /></div>}
                  {g.reviewReason && <p className="furigana-inline text-xs leading-relaxed text-[#A3A099]">{g.reviewReason}</p>}
                  {g.explanation && <p className="furigana-inline text-sm leading-relaxed text-[#C7C1B7]" dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(g.explanation) }} />}
                  {Array.isArray(g.examples) && g.examples.length > 0 && (
                    <div className="space-y-2">
                      {g.examples.map((ex, j) => (
                        <div key={j} className="rounded-lg border border-[#33312E]/70 bg-[#1A1917] p-3">
                          <JapaneseReading html={ex.kanji} translation={<span dangerouslySetInnerHTML={{ __html: addRubyFromReadingIndex(ex.id ?? ex.translation ?? "") }} />} contentClassName="font-mincho text-base leading-[2.4] text-[#EAE6DD] [&_rt]:text-[0.5em]" kanaClassName="mt-1 font-mincho text-sm text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic text-[#A9A398]" translationClassName="mt-2 border-t border-[#33312E]/50 pt-2 text-xs leading-5 text-[#A3A099]" allowIndexFallback />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}

          {babData.grammar && babData.grammar.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-bold text-lg text-[#EAE6DD]">Pola Tata Bahasa</h4>
              {babData.level === "N3" && (<div className="rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 px-4 py-3 text-xs leading-6 text-[#EAE6DD]"><p className="font-bold text-[#D6AD4F]">Kenapa rumus ini termasuk N3?</p><p className="mt-1">Bentuk kamus, bentuk-て／-た／-ない, dan partikel dasar memang berasal dari fondasi N5–N4. Pada level N3, fokus belajarnya adalah fungsi pola yang menempel pada bentuk tersebut: nuansa, hubungan antarklausa, batasan, konsesi, dugaan, serta konteks formal. Jadi penggunaan bentuk dasar bukan berarti pola N3 ini mengulang pelajaran pemula.</p></div>)}
              <div className="rounded-lg border border-[#44413D] bg-[#262523]/70 px-4 py-3 text-xs leading-6 text-[#C7C1B5]">
                <p><span className="font-bold text-[#D6AD4F]">Cara membaca rumus:</span> bagian di dalam [kurung siku] adalah tempat untuk memasukkan kata atau frasa yang sesuai. Tanda + berarti disambungkan, ／ berarti pilihan bentuk, dan → menunjukkan perubahan bentuk kata sebelum pola dipakai. Istilah seperti bentuk kamus, bentuk-ない, bentuk-た, dan batang bentuk-ます menunjukkan bentuk kata kerja yang harus disiapkan terlebih dahulu.</p>
                <p className="mt-1"><span className="font-bold text-[#D6AD4F]">Cara menyusun kalimat lengkap:</span> rumus menunjukkan bagian yang langsung menempel pada pola bunpou. Setelah itu, tambahkan topik/subjek, partikel, waktu, tempat, atau objek sesuai fungsi kalimat; urutannya dapat berbeda menurut pola.</p>
                <p className="mt-1">Contoh: [Topik] は + [Kata Benda] + の + ようだ → 田中さんは学生（がくせい／pelajar） + の + ようだ → 田中さんは学生のようだ。Artinya: “Tanaka sepertinya seorang pelajar.”</p>
              </div>
              {babData.grammar.map((g, i) => (
                <div key={i} className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-xl p-5 shadow-xl">
                  <JapaneseReading html={formatGrammarNotation(g.pattern)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="font-bold text-xl text-[#EAE6DD] font-mincho leading-[2] pt-3 mb-1 [&_rt]:text-[0.55em]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic leading-relaxed text-[#A9A398]" />
                  {g.n3Focus && (<div className="furigana-inline my-3 rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 px-3 py-3 text-sm leading-relaxed text-[#EAE6DD]"><span className="font-bold text-[#D6AD4F]">Fokus N3: </span>{g.n3Focus}</div>)}
                  {g.table?.rows && (<div className="furigana-inline my-3 overflow-x-auto rounded-lg border border-[#44413D] bg-[#262523]"><p className="px-3 pt-3 text-xs font-bold text-[#B8860B]">{g.table.title || "POLA PEMBENTUKAN KALIMAT"}</p><table className="w-full text-left text-sm"><thead><tr>{g.table.headers?.map((h: string, hi: number) => (<th key={hi} className="border-b border-[#44413D] px-3 py-2 text-xs font-bold text-[#B8860B]">{h}</th>))}</tr></thead><tbody>{g.table.rows.map((row: string[], ri: number) => (<tr key={ri} className="border-b border-[#33312E] last:border-0">{row.map((cell: string, ci: number) => (<td key={ci} className={"px-3 py-2 font-mincho text-base leading-[2] " + (ci === 0 ? "font-bold text-[#D6AD4F]" : "text-[#EAE6DD]")}><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(cell) }} /></td>))}</tr>))}</tbody></table>{g.table.note && (<p className="px-3 pb-3 pt-1 text-xs leading-5 text-[#A3A099]">{g.table.note}</p>)}</div>)} {g.formula && !g.table?.rows && (
                    <div className="bg-[#262523] border border-[#44413D] rounded-lg p-3 my-3">
                      <p className="text-xs font-bold text-[#B8860B] mb-1">POLA PEMBENTUKAN KALIMAT</p>
                      <JapaneseReading html={formatGlossedJapaneseHtml(g.formula)} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay={babData.level === "N3" ? "inline" : "over"} contentClassName="text-base font-mono text-[#EAE6DD] whitespace-pre-wrap leading-[2.4] pt-2 [&_rt]:text-[0.75em]" kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-sm italic leading-relaxed text-[#A9A398]" />
                    </div>
                  )}
                  {g.explanation && <div className="text-sm text-[#A3A099] leading-relaxed mb-4 border-l-2 border-[#33312E] pl-3"><JapaneseReading html={formatGlossedJapaneseHtml(g.explanation)} showKana={false} showRomaji={false} allowIndexFallback contentClassName="text-sm text-[#A3A099] leading-relaxed" kanaClassName="mt-2 font-mincho text-sm leading-relaxed text-[#D6AD4F]" romajiClassName="mt-1 text-xs italic leading-relaxed text-[#A9A398]" /></div>}
                  {(g.nuance || g.memo || g.register || (Array.isArray(g.compare) && g.compare.length > 0) || (Array.isArray(g.mistakes) && g.mistakes.length > 0)) && (
                    <div className="furigana-inline my-3 space-y-3 rounded-lg border border-[#44413D] bg-[#262523]/70 p-4 text-sm leading-relaxed text-[#C7C1B5]">
                      {g.nuance && <p><span className="font-bold text-[#D6AD4F]">Nuansa: </span><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(g.nuance) }} /></p>}
                      {g.memo && <p><span className="font-bold text-[#D6AD4F]">Catatan: </span><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(g.memo) }} /></p>}
                      {g.register && <p><span className="font-bold text-[#D6AD4F]">Konteks pemakaian: </span><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(g.register) }} /></p>}
                      {Array.isArray(g.compare) && g.compare.length > 0 && (
                        <div className="space-y-2">
                          <p className="font-bold text-[#D6AD4F]">Perbandingan dengan pola mirip</p>
                          {g.compare.map((item, compareIndex) => (
                            <p key={compareIndex}><span className="font-semibold text-[#EAE6DD]" dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(item.with) }} />: <span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(item.diff) }} /></p>
                          ))}
                        </div>
                      )}
                      {Array.isArray(g.mistakes) && g.mistakes.length > 0 && (
                        <div>
                          <p className="mb-1 font-bold text-[#D6AD4F]">Kesalahan yang perlu dihindari</p>
                          <ul className="list-disc space-y-1 pl-5">
                            {g.mistakes.map((mistake: string, mistakeIndex: number) => <li key={mistakeIndex}><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(mistake) }} /></li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="space-y-3 mt-4">
                    {g.examples && g.examples.map((ex, index) => (
                      <div key={index} className="bg-[#121110]/50 rounded-lg p-4 text-sm border border-[#33312E]/50">
                        <JapaneseReading
                          html={ex.kanji}
                          translation={<span dangerouslySetInnerHTML={{ __html: addRubyFromReadingIndex(ex.id ?? ex.translation ?? "") }} />}
                          contentClassName="text-[#EAE6DD] text-lg md:text-2xl font-mincho leading-[2.8] pt-2 tracking-wide mb-1 [&_rt]:text-[0.5em]"
                          kanaClassName="mt-2 font-mincho text-base md:text-lg leading-relaxed text-[#D6AD4F]"
                          romajiClassName="mt-1 text-sm md:text-base italic tracking-wide text-[#B8860B]"
                          translationClassName="mt-3 border-t border-[#333132]/50 pt-3 text-sm leading-6 text-[#A3A099]"
                          allowIndexFallback
                        />
                      </div>
                    ))}
                  </div>
                  <SentencePractice
                    key={`${babData.level}-${babData.chapterNumber ?? babData.bab}-${i}`}
                    grammarIndex={i}
                    grammar={g}
                    chapterGrammar={babData.grammar ?? []}
                    vocabulary={babData.vocab ?? []}
                    level={babData.level}
                    bab={babData.chapterNumber ?? babData.bab}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="pt-8 border-t border-[#33312E] mt-8">
            <div className="flex items-center justify-between gap-3">
              {selectedBab >= 0 ? (
                <button onClick={() => { selectBab(selectedBab - 1); window.scrollTo(0, 0); }} className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all bg-[#1E1D1B] text-[#EAE6DD] border border-[#33312E] hover:bg-[#262523]"><ChevronLeft size={20} /> Sebelumnya</button>
              ) : <div></div>}
              {!isKanaBab && (
                <button onClick={() => setShowQuiz(true)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all bg-[#C93438] text-white hover:bg-[#B02A2E] shadow-lg shadow-[#C93438]/20 active:scale-95"><CheckCircle2 size={20} /> Ikuti Kuis untuk Lanjut <ChevronRight size={20} /></button>
              )}
            </div>
            {isKanaBab && babData && (
              <div className="mt-8">
                <KanaPractice
                  key={selectedBab}
                  title={babData.title}
                  characters={kanaPracticeCharacters}
                />
              </div>
            )}
          </div>
        </div>
      ) : isBabLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#A3A099]">
          Memuat materi...
        </div>
      ) : babLoadError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          Materi gagal dimuat. Periksa koneksi lalu buka kembali bab ini.
        </div>
      ) : (
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#A3A099]">
          Materi belum tersedia.
        </div>
      )}

      {showQuiz && babData && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
    onClick={() => setShowQuiz(false)}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-2xl"
    >
      {grammarQuizData === null ? (
        <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center text-[#A3A099]">
          Memuat soal latihan...
        </div>
      ) : grammarQuizData.length === 0 ? (
        <div className="bg-[#1E1D1B] border border-[#33312E] rounded-2xl p-8 text-center text-[#C93438]">
          Gagal memuat soal. Coba muat ulang halaman.
        </div>
      ) : (
        <Quiz
          key={Number(babData.bab)}
          grammarQuestions={
            grammarQuizData.find(
              (item) => Number(item.bab) === Number(babData.bab)
            )?.questions ?? []
          }
          babNumber={Number(babData.bab)}
          onPass={handleComplete}
          onClose={() => setShowQuiz(false)}
        />
      )}
    </div>
  </div>
)}

      <LoginPrompt show={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} /> {activeKana && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6" onClick={() => setActiveKana(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-[#1E1D1B] border border-[#33312E] rounded-3xl p-6 sm:p-8 w-full max-w-sm shadow-2xl relative flex flex-col items-center">
            <button onClick={() => setActiveKana(null)} className="absolute top-4 right-4 text-[#A3A099] hover:text-white bg-[#262523] p-1.5 rounded-full transition-colors"><X size={20}/></button>
            <h3 className="text-3xl font-bold text-[#EAE6DD] mb-6 font-brush">{activeKana.kanji}</h3>
            <div className="w-48 h-48 bg-white/5 rounded-2xl p-4 flex items-center justify-center mb-6 border border-[#33312E] shadow-inner relative">
              <KanaStroke kana={activeKana.kanji} />
            </div>
            <div className="flex flex-col items-center gap-1 mb-6">
              <span className="text-2xl font-bold text-[#C93438] uppercase">{activeKana.romaji}</span>
              <div className="text-center mt-1">
                <span className="text-lg text-[#EAE6DD] font-mincho block">{KANA_EXAMPLES[activeKana.kanji]?.word}</span>
                <span className="text-sm text-[#A3A099] block">{KANA_EXAMPLES[activeKana.kanji]?.meaning}</span>
              </div>
            </div>
            <AudioButton
              variant="pill"
              tone="gold"
              playing={isPlayingKana}
              label="Dengarkan Bunyi & Contoh"
              ariaLabel={`Dengarkan bunyi ${activeKana.kanji}`}
              onClick={playAudio}
            />
          </div>
        </div>
      )}
    </div>
    </>
  );
}