"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import babsKana from "../../data/hira-kata.json";
import { getProgress, setProgress, getN3Progress, setN3Progress, getKanaCompleted, markKanaCompleted } from "../../lib/progress";
import {
  awardChapterCompletionOnce,
  BAB_COMPLETION_XP,
  CHAPTER_TOKEN_REWARD,
} from "../../lib/gamification";
import LevelBadge from "../../components/LevelBadge";
import { ChevronLeft, ChevronRight, CheckCircle2, Lock, BookOpen, X } from "lucide-react";
import BackButton from "@/components/BackButton";
import InFeedGrid from "@/components/InFeedGrid";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import "../profil/fude-profile-themes.css";
import "./belajar-map.css";
import KanaStroke from "../../components/KanaStroke";
import Quiz from "../../components/Quiz";
import { syncNewCollectionUnlocks } from "../../lib/profile-collections";
import JapaneseReading from "@/components/JapaneseReading";
import { isServerEconomyActive, submitChapterQuiz } from "@/lib/server-economy";
import GrammarPatternDisplay, { GrammarInlineText, type GrammarColorSegment } from "@/components/GrammarPatternDisplay";
import { getMinnaGrammarVisual } from "@/lib/grammar-visuals";
import AudioButton from "@/components/AudioButton";
import minnaVocabAudioIndexData from "@/data/minna-vocab-audio-index.json";
import SentencePractice from "@/components/SentencePractice";
import WordArrangeExercise from "@/components/WordArrangeExercise";
import { loadPracticeBank, getCachedPracticeBank, type PracticeSentence } from "@/lib/sentence-practice";
import KanaPractice from "@/components/KanaPractice"; 
import LoginPrompt from "@/components/LoginPrompt";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import { FUDE_SYNC_ACCOUNT_BOUND_EVENT } from "@/lib/supabase/account-guard";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { assetUrl } from "@/lib/asset-url";
import { trackFudeAnalyticsEvent } from "@/lib/analytics-events";
import LessonV2 from "@/components/lesson/LessonV2";
import LessonSession from "@/components/lesson/LessonSession";
import AudioSpeedControl from "@/components/AudioSpeedControl";
import { addRubyFromParentheticalReadings, addRubyFromReadingIndex, formatGrammarNotation } from "@/lib/japanese-text";
import type {
  LearningBab,
  LearningBabData,
  LearningBabMeta,
  LearningVocabEntry,
} from "../../data/learning-types";





// DATA RINGKAS UNTUK PETA BELAJAR
const babsKanaList: LearningBabMeta[] = [...babsKana];
const MINNA_VOCAB_AUDIO_INDEX = minnaVocabAudioIndexData as Record<string, string>;

// Kunci audio dinormalkan (tanpa spasi dan tanda ～/〜/~) untuk cadangan
// pencarian saat kata di daftar kanji ditulis tanpa tanda ～.
const normVocabAudioPart = (value: string) =>
  (value || "").normalize("NFKC").replace(/[\s\u3000]/g, "").replace(/[～〜~]/g, "");

const MINNA_VOCAB_AUDIO_NORMALIZED: Record<string, string | null> = {};
for (const [key, url] of Object.entries(MINNA_VOCAB_AUDIO_INDEX)) {
  try {
    const [kanji, kana] = JSON.parse(key) as [string, string];
    const normKey = JSON.stringify([normVocabAudioPart(kanji), normVocabAudioPart(kana)]);
    if (normKey in MINNA_VOCAB_AUDIO_NORMALIZED) {
      if (MINNA_VOCAB_AUDIO_NORMALIZED[normKey] !== url) {
        MINNA_VOCAB_AUDIO_NORMALIZED[normKey] = null;
      }
    } else {
      MINNA_VOCAB_AUDIO_NORMALIZED[normKey] = url;
    }
  } catch {
    /* lewati kunci yang tidak valid */
  }
}

// Urutan suara: indeks persis, variasi tanda ～, indeks ternormalisasi,
// file per kana, TTS server, lalu suara browser sebagai cadangan terakhir.
function getVocabAudioCandidates(v: { kanji: string; kana: string }): string[] {
  const kanji = v.kanji || "";
  const kana = v.kana || kanji;
  const bareKanji = kanji.replace(/[～〜~]/g, "");
  const bareKana = kana.replace(/[～〜~]/g, "");
  const urls: string[] = [];
  const add = (url?: string | null) => {
    if (!url) return;
    const resolved = assetUrl(url);
    if (resolved && !urls.includes(resolved)) urls.push(resolved);
  };

  add(MINNA_VOCAB_AUDIO_INDEX[JSON.stringify([kanji, kana])]);
  add(MINNA_VOCAB_AUDIO_INDEX[JSON.stringify([`～${bareKanji}`, `～${bareKana}`])]);
  add(MINNA_VOCAB_AUDIO_INDEX[JSON.stringify([`～${bareKanji}`, kana])]);
  add(MINNA_VOCAB_AUDIO_INDEX[JSON.stringify([kanji, `～${bareKana}`])]);

  const normalized =
    MINNA_VOCAB_AUDIO_NORMALIZED[
      JSON.stringify([normVocabAudioPart(kanji), normVocabAudioPart(kana)])
    ];
  add(normalized);

  if (kana) add(`/audio/vocab/${encodeURIComponent(kana)}.mp3`);
  const normKana = normVocabAudioPart(kana);
  if (normKana && normKana !== kana) {
    add(`/audio/vocab/${encodeURIComponent(normKana)}.mp3`);
  }

  const ttsText = bareKana.replace(/\//g, "、").trim();
  if (ttsText) {
    const resolvedTts = assetUrl(
      `/api/tts?${new URLSearchParams({ lang: "ja", text: ttsText }).toString()}`
    );
    if (resolvedTts && !urls.includes(resolvedTts)) urls.push(resolvedTts);
  }
  return urls;
}

// Bab yang memakai tampilan materi baru (LessonV2). Bab Minna 1–50 dan N3 51–91.
// Kosongkan array ini untuk kembali ke tampilan lama.
const LESSON_V2_BABS: number[] = Array.from({ length: 91 }, (_, index) => index + 1);
// Sesi interaktif (1 materi = 1 sesi): seluruh bab Minna 1–50 dan seluruh N3 51–91,
// termasuk bab kosakata N3 (59–87).
const LESSON_SESSION_BABS: number[] = Array.from({ length: 91 }, (_, index) => index + 1);

// PEMUAT MATERI SESUAI NOMOR BAB (diambil dari server, tidak dibundel ke client)
const babDataCache = new Map<number, Promise<LearningBab>>();
const BAB_DATA_CACHE_LIMIT = 12;

async function fetchBab(babNumber: number): Promise<LearningBab> {
  const response = await fetch(`/api/material/bab?bab=${babNumber}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Bab ${babNumber} tidak tersedia.`);
  }
  const payload = (await response.json()) as { bab?: LearningBab };
  if (!payload?.bab) {
    throw new Error(`Materi Bab ${babNumber} tidak ditemukan.`);
  }
  return payload.bab;
}

async function loadBab(babNumber: number): Promise<LearningBab> {
  // Materi N3 bergantung pada status akses akun, jadi tidak di-cache di klien.
  if (babNumber >= 51) return fetchBab(babNumber);

  const cached = babDataCache.get(babNumber);
  if (cached) return cached;

  const pending = fetchBab(babNumber);
  babDataCache.set(babNumber, pending);
  pending.catch(() => {
    if (babDataCache.get(babNumber) === pending) babDataCache.delete(babNumber);
  });
  if (babDataCache.size > BAB_DATA_CACHE_LIMIT) {
    const oldest = babDataCache.keys().next().value;
    if (oldest !== undefined) babDataCache.delete(oldest);
  }
  return pending;
}



function formatGlossedJapaneseHtml(value: string): string {
  return addRubyFromReadingIndex(
    addRubyFromParentheticalReadings(formatGrammarNotation(value))
  );
}
function getSubjectOmissionNote(level: string | undefined, babNumber: number): string | null {
  if (babNumber === 1) return "Di bab pertama, kita sengaja menuliskan 私は (わたしは = saya) supaya kamu bisa melihat dengan jelas siapa topik kalimatnya. Ini bentuk lengkap untuk belajar, bukan berarti 私は harus selalu muncul.";
  if (babNumber === 2) return "Mulai sekarang, kamu akan melihat kalimat yang tidak menuliskan 私は. Kalau sudah jelas siapa yang sedang berbicara, bahasa Jepang sering menghilangkan topik itu. Terjemahan Indonesia tetap boleh memakai kata “saya”.";
  if (babNumber === 6) return "Perhatikan: dalam kalimat kegiatan, pelakunya sering tidak disebut lagi bila sudah diketahui dari percakapan. Jadi 食べます bisa berarti “saya makan”, tanpa harus menambahkan 私は.";
  if (level === "N4" && babNumber === 26) return "Di level N4, kamu akan semakin sering menemukan kalimat yang langsung dimulai dari informasi utama. 私は hanya perlu ditulis bila ingin menegaskan atau membedakan siapa yang melakukan sesuatu.";
  if (level === "N3" && babNumber === 51) return "Di level N3, penghilangan topik semakin umum. Gunakan konteks, partikel, dan bentuk kata kerja untuk memahami siapa yang melakukan tindakan; jangan otomatis menambahkan 私は jika tidak diperlukan.";
  return null;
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

const groupIdForBabNumber = (bab: number) => (bab > 50 ? "n3" : "n5-n4");

export default function Home() {
  const { speed } = useAudioSpeed();
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  // Status akun: null = belum dicek (SSR), false = tamu.
  // Tamu boleh menyelesaikan Bab 1, tetapi Bab 2+ wajib login.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const guestLoginRequired = !isAdmin && !adminLoading && signedIn === false;
  // Pemberitahuan singkat setelah tamu berhasil login di halaman ini.
  const [loginToast, setLoginToast] = useState<{ id: number; text: string } | null>(null);
  const prevSignedInRef = useRef<boolean | null>(null);
  const kanaAudioRef = useRef<HTMLAudioElement | null>(null);
  const vocabAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeVocabKeyRef = useRef<string | null>(null);
  const [isPlayingKana, setIsPlayingKana] = useState(false);
  const [playingVocabKey, setPlayingVocabKey] = useState<string | null>(null);
  const [currentBab, setCurrentBab] = useState<number>(1);
  const [n3CurrentBab, setN3CurrentBab] = useState<number>(1);
  const [kanaCompleted, setKanaCompleted] = useState<number[]>([]);
  const [selectedBab, setSelectedBab] = useState<number>(1); 
  const [viewMode, setViewMode] = useState<"level-select" | "grid" | "detail">("level-select");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const [showLoginPrompt, setShowLoginPrompt] = useState(false); const [showQuiz, setShowQuiz] = useState(false);
  const [activeKana, setActiveKana] = useState<LearningVocabEntry | null>(null);
  useBodyScrollLock(showQuiz || Boolean(activeKana));
  const [kanaGridFilter, setKanaGridFilter] = useState<KanaGridFilter>("basic");

  const [loadedBabData, setLoadedBabData] = useState<LearningBab | null>(null);
  const [isBabLoading, setIsBabLoading] = useState(false);
  const [babLoadError, setBabLoadError] = useState(false);
  const [practiceBank, setPracticeBank] = useState<Record<string, PracticeSentence[]> | null>(null);
  const [babIndex, setBabIndex] = useState<LearningBabMeta[]>([]);
  const [isBabIndexLoading, setIsBabIndexLoading] = useState(true);
  const allBabs: LearningBabMeta[] = [...babsKanaList, ...babIndex];

  // Pantau status akun (login/logout di tab ini maupun tab lain) supaya kunci
  // Bab 2+ lepas otomatis begitu login berhasil.
  useEffect(() => {
    const sync = () => setSignedIn(isServerEconomyActive());
    sync();
    window.addEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Transisi tamu -> login di halaman ini: tampilkan pemberitahuan bahwa
  // progres dan hadiah Bab 1 sudah ikut tersimpan di akun.
  useEffect(() => {
    const previous = prevSignedInRef.current;
    prevSignedInRef.current = signedIn;
    if (previous !== false || signedIn !== true) return;

    const timeout = window.setTimeout(() => {
      setLoginToast({
        id: Date.now(),
        text:
          currentBab >= 2
            ? `+${BAB_COMPLETION_XP.toLocaleString("id-ID")} EXP dan +${CHAPTER_TOKEN_REWARD} token dari Bab 1 sudah masuk ke akunmu. Progresmu ikut tersimpan.`
            : "Progres belajarmu sekarang tersimpan di akun.",
      });
    }, 600);
    return () => window.clearTimeout(timeout);
  }, [signedIn, currentBab]);

  useEffect(() => {
    if (!loginToast) return;
    const timeout = window.setTimeout(() => setLoginToast(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [loginToast]);

  const loginToastNode = loginToast ? (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 z-[120] w-[min(92vw,420px)] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-[#B8860B]/45 bg-[#1E1D1B]/95 px-4 py-3 shadow-[0_14px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#E2BC62]">
          <CheckCircle2 size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-[0.16em] text-[#B8860B]">
            LOGIN BERHASIL
          </p>
          <p className="text-xs font-semibold leading-relaxed text-[#EAE6DD]">
            {loginToast.text}
          </p>
        </div>
      </div>
    </div>
  ) : null;

  const selectBab = (babNumber: number) => {
    setKanaGridFilter("basic");
    setActiveKana(null);
    setSelectedBab(babNumber);
  };

  const returnToGrid = () => {
    setSelectedGroupId((prev) => prev ?? groupIdForBabNumber(Number(selectedBab)));
    setViewMode("grid");
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const progress = getProgress();
      const n3Progress = getN3Progress();
      setCurrentBab(progress);
      setSelectedBab(progress);
      setN3CurrentBab(n3Progress);
      setKanaCompleted(getKanaCompleted());
      // Tautan langsung ke sesi interaktif: /belajar?sesi=1
      // Sesi N3 (51+) hanya bisa dibuka setelah Minna selesai dan bab N3-nya terbuka.
      const directSession = Number(new URLSearchParams(window.location.search).get("sesi"));
      const directAllowed = directSession <= 50
        || (progress > 50 && directSession - 50 <= n3Progress);
      if (Number.isInteger(directSession) && LESSON_SESSION_BABS.includes(directSession) && directAllowed) {
        setSelectedBab(directSession);
        setSelectedGroupId(groupIdForBabNumber(directSession));
        setViewMode("detail");
      }
      setIsLoaded(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    let active = true;
    const bab = Number(selectedBab);
    if (!Number.isFinite(bab) || bab < 1) return;
    const cached = getCachedPracticeBank(bab);
    if (cached) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPracticeBank(cached);
      return;
    }
        setPracticeBank(null);
    loadPracticeBank(bab)
      .then((bank) => {
        if (active) setPracticeBank(bank);
      })
      .catch(() => {
        if (active) setPracticeBank(null);
      });
    return () => {
      active = false;
    };
  }, [selectedBab]);

  useEffect(() => {
    let active = true;
    fetch("/api/belajar/bab-index", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json() as Promise<{ items: LearningBabMeta[] }>;
      })
      .then((payload) => {
        if (active) setBabIndex(payload.items ?? []);
      })
      .catch(() => {
        if (active) setBabIndex([]);
      })
      .finally(() => {
        if (active) setIsBabIndexLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (viewMode !== "detail") return;

    let isActive = true;
    const loadTimer = window.setTimeout(() => {
      if (!isActive) return;

      const selectedMeta = [...babsKanaList, ...babIndex].find(
        (bab) => Number(bab.bab) === Number(selectedBab)
      );

      if (isBabIndexLoading && !selectedMeta) {
        setIsBabLoading(true);
        return;
      }

      // Bab Kana sudah tersedia di database hiragana/katakana.
      if (!selectedMeta || selectedMeta.level === "Kana") {
        setLoadedBabData(null);
        setIsBabLoading(false);
        setBabLoadError(false);
        return;
      }

      setIsBabLoading(true);
      setBabLoadError(false);

      void loadBab(selectedBab)
        .then((fullBab) => {
          if (!isActive) return;
          setLoadedBabData(fullBab);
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
  }, [viewMode, selectedBab, babIndex, isBabIndexLoading]);

  useEffect(() => {
    if (!isLoaded || viewMode !== "detail" || selectedBab <= 0) return;

    trackFudeAnalyticsEvent({
      name: "material_opened",
      category: "bab",
      key: `bab-${selectedBab}`,
    });
  }, [isLoaded, viewMode, selectedBab]);

  // N3 terkunci sampai seluruh bab Minna no Nihongo (1–50) selesai.
  const n3Unlocked = currentBab > 50;

  // Tamu yang sudah menyelesaikan Bab 1 tapi masih di halaman detail bab 2+
  // (mis. lewat tautan ?sesi=2) dikembalikan ke daftar bab dan diminta login.
  useEffect(() => {
    if (!isLoaded || !guestLoginRequired || viewMode !== "detail") return;
    if (Number(selectedBab) < 2) return;

    const timeout = window.setTimeout(() => {
      setShowLoginPrompt(true);
      setSelectedGroupId((prev) => prev ?? (Number(selectedBab) > 50 ? "n3" : "n5-n4"));
      setViewMode("grid");
      window.scrollTo(0, 0);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [isLoaded, guestLoginRequired, viewMode, selectedBab]);

  const handleOpenBab = (babNumber: number) => {
    // Bab Minna mengikuti progres; bab N3 mengikuti progres N3 dan baru terbuka
    // setelah semua bab Minna selesai. Admin tetap bisa membuka semuanya.
    // Tamu hanya bisa membuka Bab 1 (bab 2+ wajib login).
    if (guestLoginRequired && babNumber >= 2) return;
    const canOpen = selectedGroupId === "n3"
      ? isAdmin || (n3Unlocked && babNumber - 50 <= n3CurrentBab)
      : isAdmin || babNumber <= currentBab;
    if (canOpen) {
      selectBab(babNumber);
      setViewMode("detail");
      window.scrollTo(0, 0);
    }
  };

  const handleComplete = (answers: Array<{ id: string; answer: string }>) => {
  // Akun login: server memvalidasi jawaban dan memberi hadiah.
  // Tamu: perilaku lokal lama tetap dipakai.
  if (isServerEconomyActive()) {
    void submitChapterQuiz(selectedBab, answers).catch((error) =>
      console.error("Gagal mengirim kuis bab ke server:", error)
    );
  } else {
    // Reward tetap unik per ID internal, termasuk untuk bab N3.
    awardChapterCompletionOnce(selectedBab, isAdmin);
  }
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

  // Tamu yang baru menyelesaikan Bab 1 tidak dibawa ke Bab 2; ia dikembalikan
  // ke daftar bab (Bab 2+ terkunci) dan modal login wajib sudah terbuka.
  if (isLastInGroup || (guestLoginRequired && nextBab >= 2)) {
    setSelectedGroupId((prev) => prev ?? (nextBab > 50 ? "n3" : "n5-n4"));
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

      const spoken = (vocab.kana || vocab.kanji || "")
        .replace(/[～〜~]/g, "")
        .replace(/\//g, "、")
        .trim();
      const utterance = new SpeechSynthesisUtterance(spoken || vocab.kanji);
      utterance.lang = "ja-JP";
      utterance.rate = speed;
      utterance.onstart = () => {
        if (activeVocabKeyRef.current === key) setPlayingVocabKey(key);
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    };

    const candidates = getVocabAudioCandidates(vocab);
    let candidateIndex = 0;

    const tryNextCandidate = () => {
      if (activeVocabKeyRef.current !== key) return;
      if (candidateIndex >= candidates.length) {
        speakFallback();
        return;
      }
      const audioUrl = candidates[candidateIndex];
      candidateIndex += 1;
      const audio = new Audio(audioUrl);
      let failed = false;
      const failCandidate = () => {
        if (failed) return;
        failed = true;
        audio.onerror = null;
        audio.onended = null;
        audio.onplaying = null;
        if (activeVocabKeyRef.current === key) tryNextCandidate();
      };
      audio.playbackRate = speed;
      audio.preservesPitch = true;
      vocabAudioRef.current = audio;
      audio.onplaying = () => {
        if (activeVocabKeyRef.current === key) setPlayingVocabKey(key);
      };
      audio.onended = finish;
      audio.onerror = failCandidate;
      audio.play().catch(failCandidate);
    };

    tryNextCandidate();
  };

const playAudio = () => {
  if (!activeKana) return;
  if (isPlayingKana) {
    stopKanaAudio();
    return;
  }

  kanaAudioRef.current?.pause();
  const kana = activeKana.kanji;
  const audio = new Audio(assetUrl(`/audio/kana/${encodeURIComponent(kana)}.mp3`));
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
      <BackButton label="Beranda" href="/" />
      <div className="bmap space-y-6 pb-10 max-w-6xl mx-auto">
        <div className="bmap-hero">
          <div className="relative z-10">
            <p className="bmap-kicker">PETA BELAJAR</p>
            <h2 className="bmap-title">Peta Belajar 👋</h2>
          </div>
          <div className="bmap-badge-wrap"><LevelBadge currentBab={currentBab} /></div>
        </div>
        <div className="bmap-levels">
          {levelGroups.map((group, groupIndex) => {
            const babsInGroup = allBabs.filter((b) => group.levels.includes(b.level));
            const totalBab = babsInGroup.length;
            const isN3Card = group.id === "n3";
            // N3 terkunci sampai Minna tamat; level yang materinya memang belum ada ikut terkunci.
            const isLockedGroup = isN3Card
              ? !(n3Unlocked || isAdmin)
              : !isBabIndexLoading && totalBab === 0;
            const completedBab = isLockedGroup
              ? 0
              : isN3Card
                ? Math.max(0, Math.min(totalBab, n3CurrentBab - 1))
                : group.id === "kana"
                  // Bab kana (nomor -1/0) tidak ikut nomor bab Minna: hanya dihitung
                  // selesai setelah user menuntaskan satu putaran penuh latihan kana.
                  ? babsInGroup.filter((b) => kanaCompleted.includes(Number(b.bab))).length
                  : babsInGroup.filter((b) => b.bab < currentBab).length;
            const progressPercent = totalBab > 0 ? Math.round((completedBab / totalBab) * 100) : 0;
            return (
              <button
                key={group.id}
                type="button"
                style={{ "--i": groupIndex } as React.CSSProperties}
                onClick={() => {
                  if (isLockedGroup) return;
                  setSelectedGroupId(group.id);
                  setViewMode("grid");
                  window.scrollTo(0, 0);
                }}
                disabled={isLockedGroup}
                className={`bmap-level${isLockedGroup ? " is-locked" : ""}`}
              >
                <span className="bmap-level__icon">{isLockedGroup ? <Lock size={22} /> : <BookOpen size={22} />}</span>
                <span className="bmap-level__title">{group.title}</span>
                <span className="bmap-level__sub">{group.subtitle}</span>
                <span className="bmap-level__meta">
                  {isLockedGroup
                    ? <span>{isN3Card ? "Selesaikan Minna dulu" : "Belum tersedia"}</span>
                    : <span>{completedBab} / {totalBab} Bab</span>}
                  <b>{progressPercent}%</b>
                </span>
                <span className="bmap-bar" aria-hidden="true"><span className="bmap-bar__fill" style={{ width: `${progressPercent}%` }} /></span>
                <span className="bmap-level__cta">
                  {isLockedGroup
                    ? (isN3Card ? "Terkunci" : "Segera hadir")
                    : <>Buka bab <ChevronRight size={14} /></>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      </>
    );
  }

  if (viewMode === "grid") {
    const gridGroupId = selectedGroupId ?? groupIdForBabNumber(Number(selectedBab));
    const currentGroup = levelGroups.find(g => g.id === gridGroupId);
    const babsToShow = allBabs.filter((b) => currentGroup?.levels.includes(b.level));
    const isN3Group = gridGroupId === "n3";
    const isKanaGroup = gridGroupId === "kana";
    const n3Locked = isN3Group && !isAdmin && !n3Unlocked;
    const firstPendingKanaBab = babsToShow.find((b) => !kanaCompleted.includes(Number(b.bab)))?.bab;
    const completedInGroup = n3Locked
      ? 0
      : isN3Group
        ? Math.max(0, Math.min(babsToShow.length, babsToShow.filter((b) => (b.chapterNumber ?? b.bab) < n3CurrentBab).length))
        : isKanaGroup
          ? babsToShow.filter((b) => kanaCompleted.includes(Number(b.bab))).length
          : babsToShow.filter((b) => b.bab < currentBab).length;
    return (
      <>
      <BackButton
        label="Kembali"
        onClick={() => { setViewMode("level-select"); setSelectedGroupId(null); window.scrollTo(0, 0); }}
      />
      <div className="bmap space-y-6 pb-10">
        <div className="bmap-hero">
          <div className="relative z-10">
            <p className="bmap-kicker">DAFTAR BAB</p>
            <h2 className="bmap-title">{currentGroup?.title}</h2>
            <p className="bmap-sub">
              {gridGroupId === "n3"
                ? n3Locked
                  ? "Terkunci. Selesaikan semua bab Minna no Nihongo dulu untuk membuka N3."
                  : `${babsToShow.length} bab tersedia. Selesaikan satu bab untuk membuka bab berikutnya.`
                : currentGroup?.subtitle}
            </p>
          </div>
          <span className="bmap-count">{completedInGroup} / {babsToShow.length} selesai</span>
        </div>
        {guestLoginRequired && !isKanaGroup && currentBab >= 2 && (
          <div
            role="note"
            className="flex flex-col items-start gap-3 rounded-2xl border border-[#B8860B]/35 bg-[#1E1D1B]/85 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <Lock size={16} className="mt-0.5 shrink-0 text-[#D9B66D]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[#EAE6DD]">
                  Login untuk lanjut ke Bab 2 dan seterusnya
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#B5B0A7]">
                  Bab 1 bisa dicoba sebagai tamu. Masuk dengan Google supaya
                  progresmu tersimpan dan bab berikutnya terbuka.
                </p>
              </div>
            </div>
            <div className="w-full shrink-0 sm:w-auto">
              <GoogleAuthButton variant="inline" inlineLabel="Masuk dengan Google" />
            </div>
          </div>
        )}
        <InFeedGrid
          className="bmap-babs"
          items={babsToShow}
          getKey={(bab) => bab.bab}
          everyRows={4}
          maxAds={4}
          renderItem={(bab, babIndex) => {
            const chapterNumber = bab.chapterNumber ?? bab.bab;
            // Tamu tidak bisa membuka bab 2 ke atas (wajib login dulu).
            const loginBlocked = guestLoginRequired && Number(bab.bab) >= 2;
            const isLocked = loginBlocked || (isN3Group
              ? !isAdmin && (n3Locked || chapterNumber > n3CurrentBab)
              : !isAdmin && bab.bab > currentBab);
            const isCompleted = loginBlocked || n3Locked
              ? false
              : isN3Group
                ? chapterNumber < n3CurrentBab
                : isKanaGroup
                  ? kanaCompleted.includes(Number(bab.bab))
                  : bab.bab < currentBab;
            const isCurrent = !isLocked && !isCompleted && (isN3Group
              ? chapterNumber === n3CurrentBab
              : isKanaGroup
                ? bab.bab === firstPendingKanaBab
                : bab.bab === currentBab);
            const stateClass = isLocked ? "is-locked" : isCurrent ? "is-current" : isCompleted ? "is-done" : "";
            return (
              <button
                type="button"
                onClick={() => handleOpenBab(bab.bab)}
                disabled={isLocked}
                style={{ "--i": Math.min(babIndex, 14) } as React.CSSProperties}
                className={`bmap-bab ${stateClass}`}
              >
                <span className="bmap-bab__top">
                  <span className="bmap-bab__badge">{bab.level === "Kana" ? bab.title : `Bab ${chapterNumber}`}</span>
                  <span className="bmap-bab__icon">
                    {isLocked ? <Lock size={15} /> : isCompleted ? <CheckCircle2 size={16} /> : <BookOpen size={16} />}
                  </span>
                </span>
                <span className="bmap-bab__title">{bab.level === "Kana" ? `Belajar ${bab.title}` : bab.title}</span>
                <span className="bmap-bab__foot">
                  <span className="bmap-bab__level">{bab.level}</span>
                  {isCurrent && !isLocked && <span className="bmap-bab__now">Lanjutkan</span>}
                </span>
              </button>
            );
          }}
        />
      </div>
      <LoginPrompt show={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} mandatory />
      {loginToastNode}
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

  const useLessonV2 = !isKanaBab && !!babData && LESSON_V2_BABS.includes(Number(babData.bab));
  const useLessonSession = useLessonV2 && !!babData && LESSON_SESSION_BABS.includes(Number(babData.bab));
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
    {!useLessonSession && (
      <BackButton
        label="Kembali"
        onClick={returnToGrid}
      />
    )}
    <div className={`max-w-5xl mx-auto space-y-8 ${useLessonSession ? "pb-0" : "pb-10"}`}>
      {!useLessonSession && (
        <div className={`mx-auto flex w-full items-center justify-end gap-3 pt-3 md:pt-0 ${useLessonV2 ? "max-w-4xl mb-5 md:mb-8" : "mb-2"}`}>
          <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/[0.08] bg-black/25 px-3 py-2 text-[11px] font-semibold text-[#A3A099] backdrop-blur-md sm:px-3.5 sm:text-xs">
            <BookOpen size={13} className="text-[#B8860B]" />
            <span>{isKanaBab ? (babData?.title ?? "Materi Dasar") : `Bab ${babData?.chapterNumber ?? selectedBab}`}<span className="px-1 text-[#625E58]">/</span>{babData?.level}</span>
          </div>
        </div>
      )}

      {babData ? (
        <div className="space-y-8">
          {useLessonSession ? (
            <LessonSession
              babData={babData}
              practiceBank={practiceBank}
              onQuiz={() => setShowQuiz(true)}
              onExit={returnToGrid}
              badge={`Bab ${babData.chapterNumber ?? babData.bab} / ${babData.level}`}
              quizOpen={showQuiz}
              onPlayVocab={playMinnaVocabAudio}
            />
          ) : useLessonV2 && babData ? (
            <LessonV2 babData={babData} onPlayVocab={playMinnaVocabAudio} />
          ) : (
          <>
          <div className="pb-2">
            <h3 className="text-2xl font-bold text-[#EAE6DD]">{isKanaBab ? babData.title : `Bab ${babData.chapterNumber ?? babData.bab}: ${babData.title}`}</h3>
            <p className="text-xs font-bold text-[#C93438] mt-2 bg-[#C93438]/10 inline-block px-2 py-1 rounded-md border border-[#C93438]/20">{isKanaBab ? "Materi Dasar" : `Level ${babData.level}`}</p>
          </div>
          {!isKanaBab && (
            <section className="space-y-3 rounded-2xl border border-[#B8860B]/25 bg-[#211F1B] p-4 md:p-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#D6AD4F]">Sebelum mulai</p>
                <h4 className="mt-1 text-base font-bold text-[#F1EBDD]">Mengenal materi ini</h4>
              </div>
              {babData.learningIntro?.paragraphs?.length ? (
                <div className="space-y-2">
                  {babData.learningIntro.paragraphs.map((paragraph, paragraphIndex) => (
                    <GrammarInlineText
                      key={paragraphIndex}
                      value={paragraph}
                      className="block text-sm leading-7 text-[#E5E1D8] md:text-base"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm leading-7 text-[#E5E1D8]">Di bab ini, kamu akan mempelajari {babData.title.toLowerCase()}. Pahami dulu kegunaan pola dan bagian-bagian kalimatnya; setelah itu, rumus akan membantu kamu menyusun kalimat sendiri.</p>
              )}
              {babData.learningIntro?.goals && babData.learningIntro.goals.length > 0 && (
                <div className="rounded-xl border border-white/[0.07] bg-black/15 px-3 py-3">
                  <p className="text-xs font-bold text-[#D6AD4F]">Setelah mempelajari bab ini, kamu diharapkan bisa:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-[#D6AD4F]">
                    {babData.learningIntro.goals.map((goal, goalIndex) => (
                      <li key={goalIndex}>
                        <GrammarInlineText value={goal} className="text-sm leading-6 text-[#C7C1B5]" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {babData.tips && <GrammarInlineText value={babData.tips} className="block whitespace-pre-line text-sm leading-7 text-[#C7C1B5]" />}
              {getSubjectOmissionNote(babData.level, Number(babData.bab)) && (
                <div className="rounded-xl border border-[#60A5FA]/25 bg-[#17212D] px-3 py-3">
                  <p className="text-xs font-bold text-[#93C5FD]">Catatan: topik tidak selalu ditulis</p>
                  <GrammarInlineText value={getSubjectOmissionNote(babData.level, Number(babData.bab))!} className="mt-1 block text-sm leading-6 text-[#E5E7EB]" />
                </div>
              )}
            </section>
          )}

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
                    <h5 className="text-sm font-bold text-[#D6AD4F]">{Math.min(30, babData.vocab.length)} Kosakata Baru</h5>
                    <p className="text-xs leading-relaxed text-[#A3A099]">
                      {babData.vocab.length > 30
                        ? "Pelajari 30 kata inti pada bab ini terlebih dahulu. Kosakata lainnya tetap tersedia sebagai materi tambahan."
                        : `Pelajari seluruh ${babData.vocab.length} kata pada bab ini beserta contoh penggunaannya.`}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {babData.vocab.slice(0, 30).map((v, i) => (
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
                  {babData.vocab.length > 30 && (
                    <details className="overflow-hidden rounded-xl border border-[#44413D] bg-[#1A1917]/80">
                      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#D6AD4F] transition hover:bg-[#262523]">
                        Kosakata Tambahan (opsional) · {babData.vocab.length - 30} kata
                      </summary>
                      <div className="border-t border-[#33312E] p-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {babData.vocab.slice(30).map((v, i) => (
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
                    Pelajari susunan kalimat, kelompok kata berdasarkan konteks, dan pasangan kata yang umum.
                  </p>
                </div>
                {babData.vocabLessons.map((lesson, lessonIndex) => (
                  <section key={lessonIndex} className="-mx-2 rounded-xl border border-[#33312E] bg-[#1E1D1B]/80 p-3 space-y-4 sm:mx-0 sm:p-4 md:p-5">
                    <div className="space-y-2">
                      <h5 className="font-bold text-lg md:text-xl text-[#D6AD4F]">{lesson.title}</h5>
                      <GrammarInlineText
                        value={lesson.explanation}
                        className="block text-base leading-7 text-[#C7C1B7]"
                      />
                    </div>

                    {Array.isArray(lesson.sentencePatterns) && lesson.sentencePatterns.length > 0 && (
                      <div className="space-y-3">
                        {lesson.sentencePatterns.map((pattern, patternIndex) => (
                          <GrammarPatternDisplay
                            key={`${pattern.title}-${patternIndex}`}
                            title={pattern.title}
                            formula={pattern.formula}
                            explanation={pattern.explanation}
                            examples={pattern.example ? [{
                              japanese: pattern.example,
                              translation: pattern.translation ?? "",
                            }] : []}
                          />
                        ))}
                      </div>
                    )}

                    {Array.isArray(lesson.usageNotes) && lesson.usageNotes.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold tracking-wide text-[#A3A099] uppercase">Nuansa dan catatan penggunaan</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lesson.usageNotes.map((note, noteIndex) => (
                            <div key={noteIndex} className="rounded-lg border border-[#44413D]/70 bg-[#121110]/50 px-3 py-3">
                              <GrammarInlineText
                                value={note.title}
                                className="block text-sm font-bold text-[#D6AD4F]"
                              />
                              <GrammarInlineText
                                value={note.text}
                                className="mt-1 block text-sm leading-6 text-[#C7C1B7]"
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
                      <GrammarPatternDisplay
                        examples={lesson.examples.map((example) => ({
                          japanese: example.kanji,
                          translation: example.translation,
                        }))}
                      />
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
            <section className="space-y-3 mt-5">
              {babData.sentencePatterns.map((pattern, patternIndex) => (
                <GrammarPatternDisplay
                  key={`${pattern.title}-${patternIndex}`}
                  title={pattern.title}
                  formula={pattern.formula}
                  explanation={pattern.explanation}
                  examples={pattern.example ? [{
                    japanese: pattern.example,
                    translation: pattern.translation ?? "",
                  }] : []}
                />
              ))}
            </section>
          )}



          {Array.isArray(babData.reviewGrammar) && babData.reviewGrammar.length > 0 && (
            <section className="space-y-3 rounded-xl border border-[#6B6250]/60 bg-[#1A1917]/70 p-4">
              <div>
                <h4 className="font-bold text-base text-[#D6AD4F]">Penguatan dari Level Sebelumnya</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#A3A099]">Pola berikut sudah diperkenalkan di level sebelumnya. Bagian ini mengingatkan dasar yang diperlukan.</p>
              </div>
              {babData.reviewGrammar.map((g, i) => (
                <div key={i} className="space-y-3">
                  <span className="inline-flex rounded-md bg-[#B8860B]/15 px-2 py-1 text-[10px] font-bold text-[#D6AD4F]">Fondasi {g.sourceLevel || "sebelumnya"}</span>
                  <GrammarPatternDisplay
                    title={g.displayPattern ?? g.pattern}
                    formula={g.formula}
                    explanation={g.explanation}
                    examples={(g.examples ?? []).map((ex) => ({
                      japanese: ex.kanji,
                      translation: ex.id ?? ex.translation ?? "",
                    }))}
                    note={[g.meaning, g.reviewReason].filter(Boolean).join(" ")}
                  />
                </div>
              ))}
            </section>
          )}

          {babData.grammar && babData.grammar.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-bold text-lg text-[#EAE6DD]">Pola Tata Bahasa</h4>
              {babData.level === "N3" && (<div className="rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 px-4 py-3 text-xs leading-6 text-[#EAE6DD]"><p className="font-bold text-[#D6AD4F]">Kenapa rumus ini termasuk N3?</p><p className="mt-1">Bentuk kamus, bentuk-て／-た／-ない, dan partikel dasar memang berasal dari fondasi N5–N4. Pada level N3, fokus belajarnya adalah fungsi pola yang menempel pada bentuk tersebut: nuansa, hubungan antarklausa, batasan, konsesi, dugaan, serta konteks formal. Jadi penggunaan bentuk dasar bukan berarti pola N3 ini mengulang pelajaran pemula.</p></div>)}
              {Number(babData.bab) === 1 ? (
                <div className="rounded-lg border border-[#44413D] bg-[#262523]/70 px-4 py-3 text-xs leading-6 text-[#C7C1B5]">
                  <p><span className="font-bold text-[#D6AD4F]">Cara membaca rumus:</span> KB1, KB2, dan seterusnya menunjukkan posisi kata benda yang akan kamu masukkan ke dalam pola.</p>
                  <p className="mt-1"><span className="font-bold text-[#D6AD4F]">Cara menyusunnya:</span> tanda + berarti bagian-bagian rumus disusun berurutan. Bagian dalam [kurung siku] adalah petunjuk jenis kata atau informasi yang perlu dimasukkan, bukan tulisan yang harus ikut diketik.</p>
                  <p className="mt-1">Jangan hanya menghafal rumus. Pahami fungsi setiap bagian, lalu ganti kata bendanya untuk membuat kalimat baru.</p>
                </div>
              ) : (
                <div className="rounded-lg border border-[#44413D] bg-[#262523]/70 px-4 py-3 text-xs leading-6 text-[#C7C1B5]">
                  <p><span className="font-bold text-[#D6AD4F]">Cara membaca rumus:</span> bagian di dalam [kurung siku] adalah tempat untuk memasukkan kata atau frasa yang sesuai. Tanda + berarti disambungkan, ／ berarti pilihan bentuk, dan → menunjukkan perubahan bentuk kata sebelum pola dipakai. Istilah seperti bentuk kamus, bentuk-ない, bentuk-た, dan batang bentuk-ます menunjukkan bentuk kata kerja yang harus disiapkan terlebih dahulu.</p>
                  <p className="mt-1"><span className="font-bold text-[#D6AD4F]">Cara menyusun kalimat lengkap:</span> rumus menunjukkan bagian yang langsung menempel pada pola bunpou. Setelah itu, tambahkan topik/subjek, partikel, waktu, tempat, atau objek sesuai fungsi kalimat; urutannya dapat berbeda menurut pola.</p>
                  <p className="mt-1">Susunan seperti [Topik] は + [Kata Benda] + の + ようだ dapat membentuk 田中さんは学生のようだ — Tanaka sepertinya seorang pelajar.</p>
                </div>
              )}
              {babData.grammar.map((g, i) => {
                const patternVisual = getMinnaGrammarVisual(babData.bab, i, g.examples, g.pattern, g.formula);
                const exerciseSentences = practiceBank?.[`${babData.bab}:${i}`] ?? (() => {
                  const pool = new Map<string, { segments: GrammarColorSegment[]; translation: string }>();
                  const add = (japanese: GrammarColorSegment[] | undefined, translation: string) => {
                    const segments = japanese ?? [];
                    const key = segments.map((segment) => segment.text).join("");
                    if (segments.length >= 3 && key && !pool.has(key)) {
                      pool.set(key, { segments, translation });
                    }
                  };

                  const baseExampleCount = (g.examples ?? []).length;
                  const allVisualExamples = patternVisual?.examples ?? [];
                  const addExample = (item: (typeof allVisualExamples)[number]) =>
                    add(item.japanese, (item.translation ?? []).map((segment) => segment.text).join(""));

                  // Contoh asli bab ini lebih dulu, karena paling sesuai materi.
                  for (const item of allVisualExamples.slice(0, baseExampleCount)) addExample(item);

                  // Kalimat dari langkah penyusunan hanya jadi cadangan
                  // kalau contoh aslinya kurang dari 3 soal.
                  if (pool.size < 3) {
                    for (const item of allVisualExamples.slice(baseExampleCount)) addExample(item);
                    for (const step of patternVisual?.sentenceBuild?.steps ?? []) {
                      add(step.japanese, step.translation.map((segment) => segment.text).join(""));
                    }
                  }

                  return [...pool.values()];
                })();
                return (
                <div key={i} className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-xl p-3 shadow-xl -mx-2 sm:mx-0 sm:p-4 md:p-5">
                  {g.n3Focus && (<div className="my-3 rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 px-3 py-3 text-sm leading-relaxed text-[#EAE6DD]"><span className="font-bold text-[#D6AD4F]">Fokus N3: </span><GrammarInlineText value={g.n3Focus} className="inline" /></div>)}
                  {g.table?.rows && (<div className="furigana-inline my-3 overflow-x-auto rounded-lg border border-[#44413D] bg-[#262523]"><p className="px-3 pt-3 text-xs font-bold text-[#B8860B]">{g.table.title || "POLA PEMBENTUKAN KALIMAT"}</p><table className="w-full text-left text-sm"><thead><tr>{g.table.headers?.map((h: string, hi: number) => (<th key={hi} className="border-b border-[#44413D] px-3 py-2 text-xs font-bold text-[#B8860B]">{h}</th>))}</tr></thead><tbody>{g.table.rows.map((row: string[], ri: number) => (<tr key={ri} className="border-b border-[#33312E] last:border-0">{row.map((cell: string, ci: number) => (<td key={ci} className={"px-3 py-2 font-mincho text-base leading-[2] " + (ci === 0 ? "font-bold text-[#D6AD4F]" : "text-[#EAE6DD]")}><span dangerouslySetInnerHTML={{ __html: formatGlossedJapaneseHtml(cell) }} /></td>))}</tr>))}</tbody></table>{g.table.note && (<p className="px-3 pb-3 pt-1 text-xs leading-5 text-[#A3A099]">{g.table.note}</p>)}</div>)}
                  {/* displayPattern changes only the lesson heading; keep g.pattern stable for registry and practice matching. */}
                  <GrammarPatternDisplay
                    title={g.displayPattern ?? g.pattern}
                    formula={g.formula}
                    explanation={g.explanation}
                    examples={(g.examples ?? []).map((ex) => ({
                      japanese: ex.kanji,
                      translation: ex.id ?? ex.translation ?? "",
                    }))}
                    hideExamples={babData.bab === 14 && i === 0}
                    visual={patternVisual}
                    teachingSections={g.teachingSections}
                    glossary={(babData.vocab ?? []).map((v) => ({ word: v.kanji, reading: v.kana, meaning: v.meaning }))}
                    dialogue={g.dialogue}
                  />
                  {(g.nuance || g.memo || g.register || (Array.isArray(g.compare) && g.compare.length > 0) || (Array.isArray(g.mistakes) && g.mistakes.length > 0)) && (
                    <div className="furigana-inline my-3 space-y-3 rounded-lg border border-[#44413D] bg-[#262523]/70 p-4 text-sm leading-relaxed text-[#C7C1B5]">
                      {g.nuance && <p><span className="font-bold text-[#D6AD4F]">Nuansa: </span><GrammarInlineText value={g.nuance} /></p>}
                      {g.memo && <p><span className="font-bold text-[#D6AD4F]">Catatan: </span><GrammarInlineText value={g.memo} /></p>}
                      {g.register && <p><span className="font-bold text-[#D6AD4F]">Konteks pemakaian: </span><GrammarInlineText value={g.register} /></p>}
                      {Array.isArray(g.compare) && g.compare.length > 0 && (
                        <div className="space-y-2">
                          <p className="font-bold text-[#D6AD4F]">Perbandingan dengan pola mirip</p>
                          {g.compare.map((item, compareIndex) => (
                            <p key={compareIndex}><GrammarInlineText value={item.with} className="inline font-semibold text-[#EAE6DD]" />: <GrammarInlineText value={item.diff} className="inline" /></p>
                          ))}
                        </div>
                      )}
                      {Array.isArray(g.mistakes) && g.mistakes.length > 0 && (
                        <div>
                          <p className="mb-1 font-bold text-[#D6AD4F]">Kesalahan yang perlu dihindari</p>
                          <ul className="list-disc space-y-1 pl-5">
                            {g.mistakes.map((mistake: string, mistakeIndex: number) => <li key={mistakeIndex}><GrammarInlineText value={mistake} className="inline" /></li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  {exerciseSentences.length > 0 && (
                    <WordArrangeExercise sentences={exerciseSentences} bab={babData.bab} />
                  )}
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
                );
              })}
            </div>
          )}

          {babData.learningConclusion && (
            <section className="space-y-3 rounded-2xl border border-[#B8860B]/25 bg-[#211F1B] p-4 md:p-5">
              <h4 className="text-base font-bold text-[#D6AD4F] md:text-lg">
                {babData.learningConclusion.title || "Rangkuman bab"}
              </h4>
              {babData.learningConclusion.paragraphs.map((paragraph, paragraphIndex) => (
                <GrammarInlineText
                  key={paragraphIndex}
                  value={paragraph}
                  className="block text-sm leading-7 text-[#E5E1D8] md:text-base"
                />
              ))}
              {babData.learningConclusion.keyPoints && babData.learningConclusion.keyPoints.length > 0 && (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-[#D6AD4F]">
                  {babData.learningConclusion.keyPoints.map((point, pointIndex) => (
                    <li key={pointIndex}>
                      <GrammarInlineText value={point} className="text-sm leading-7 text-[#C7C1B5] md:text-base" />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          </>
          )}

          {!useLessonSession && (
          <div className="pt-8 border-t border-[#33312E] mt-8">
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              {selectedBab >= 0 ? (
                <button onClick={() => { selectBab(selectedBab - 1); window.scrollTo(0, 0); }} className="flex shrink-0 items-center gap-1.5 px-3 py-2 text-xs sm:gap-2 sm:px-5 sm:py-3 sm:text-sm rounded-xl font-bold transition-all bg-[#1E1D1B] text-[#EAE6DD] border border-[#33312E] hover:bg-[#262523]"><ChevronLeft size={17} /> Sebelumnya</button>
              ) : <div></div>}
              {!isKanaBab && (
                <button onClick={() => setShowQuiz(true)} className="fude-btn flex shrink-0 items-center justify-center gap-1 px-1.5 py-2 text-xs sm:gap-2 sm:px-6 sm:py-3 sm:text-sm font-bold"><CheckCircle2 size={17} className="shrink-0" /><span className="sm:hidden">Kuis &amp; Lanjut</span><span className="hidden sm:inline">Ikuti Kuis untuk Lanjut</span><ChevronRight size={17} className="shrink-0" /></button>
              )}
            </div>
            {isKanaBab && babData && (
              <div className="mt-8">
                <KanaPractice
                  key={selectedBab}
                  title={babData.title}
                  characters={kanaPracticeCharacters}
                  onRoundComplete={() => {
                    const kanaBab = Number(selectedBab);
                    markKanaCompleted(kanaBab);
                    setKanaCompleted((previous) =>
                      previous.includes(kanaBab) ? previous : [...previous, kanaBab]
                    );
                  }}
                />
              </div>
            )}
          </div>
          )}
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

      {showQuiz &&
        babData &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="ls-quiz-overlay" onClick={() => setShowQuiz(false)}>
            <div onClick={(e) => e.stopPropagation()} className="ls-quiz-modal">
              <Quiz
                key={Number(babData.bab)}
                babNumber={Number(babData.bab)}
                onPass={handleComplete}
                onClose={() => setShowQuiz(false)}
              />
            </div>
          </div>,
          document.body
        )}

      <LoginPrompt show={showLoginPrompt} onClose={() => setShowLoginPrompt(false)} mandatory /> {loginToastNode} {activeKana && (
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
            <div className="flex items-center gap-2">
              <AudioButton
                variant="pill"
                tone="gold"
                playing={isPlayingKana}
                label="Dengarkan Bunyi & Contoh"
                ariaLabel={`Dengarkan bunyi ${activeKana.kanji}`}
                onClick={playAudio}
              />
              <AudioSpeedControl variant="compact" />
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}