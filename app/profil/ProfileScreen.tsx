"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  awardXpOnce,
  ONI_ARC_SCROLL_XP,
  ONI_ARC_SIZE,
  ONI_ARC_TOKEN_MAX,
  ONI_ARC_TOKEN_MIN,
  ONI_LUCKY_TOKEN_CHANCE,
  VOCAB_PRACTICE_XP,
  type LevelInfo,
} from "@/lib/gamification";
import {
  claimServerOniLevelClear,
  fetchServerOniLeaderboard,
  fetchServerOniStats,
  isServerEconomyActive,
  recordServerOniSession,
} from "@/lib/server-economy";
import { ONI_DIFFICULTY_REWARD_SCALE } from "@/lib/economy-rules";
import {
  formatOniAccuracy,
  oniRatingTier,
  type OniLeaderboard,
  type OniLeaderboardEntry,
  type OniStats,
} from "@/lib/oni-rating";
import { FUDE_SYNC_ACCOUNT_BOUND_EVENT } from "@/lib/supabase/account-guard";
import { FUDE_CLOUD_SYNCED_EVENT } from "@/lib/supabase/events";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import InFeedAd from "@/components/InFeedAd";
import RankFrame from "@/components/RankFrame";
import XpScrollArt from "@/components/XpScrollArt";
import OniSprite, { type OniClip } from "./OniSprite";
import TeraBackdrop from "./TeraBackdrop";
import "./profil-screen.css";
import "./pesta-lentera.css";
const Aura = dynamic(() => import("./Aura"), { ssr: false });

type Skill = { kanji: string; short: string; label: string; desc: string; value: number; max: number };

type BabVocabJson = { bab: number; vocab?: { kanji?: string; kana?: string }[] };
type BabIndexEntry = { bab: number; title?: string };
type VocabWord = { key: string; kanji: string; kana: string; bab: number };
type DuelQuestion = { options: VocabWord[]; answer: VocabWord };

const KANJI_RE = /[\u4e00-\u9fff]/;
const BAD_VOCAB_RE = /[～\s（）()・、。]/;

// Percikan efek ledakan (12 arah; versi jawaban benar cuma memakai 6 pertama lewat CSS).
const FX_SPARKS = Array.from({ length: 12 }, (_, i) => <i key={i} />);

// Ikon gembok untuk drop yang terkunci (tamu belum login).
const LOCK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    <circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

// Kumpulan kosakata per bab dari data Minna no Nihongo (hanya kata berkanji).
const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// Ambil soal dari bab paling awal yang kosakatanya belum habis, tanpa mengulang
// yang sudah benar. Jadi Level 1 memakai kanji Bab 1 dulu; setelah habis baru
// lanjut ke Bab 2, dan seterusnya.
const makeQuestion = (answered: Set<string>, unlockedBab: number, words: VocabWord[]): DuelQuestion | null => {
  const unlocked = words.filter((w) => w.bab <= unlockedBab);
  const fresh = unlocked.filter((w) => !answered.has(w.key));
  if (fresh.length === 0) return null;
  const currentBab = Math.min(...fresh.map((w) => w.bab));
  const freshInBab = fresh.filter((w) => w.bab === currentBab);
  const answer = freshInBab[Math.floor(Math.random() * freshInBab.length)];

  // Pengecoh: utamakan dari bab yang sama, lalu bab lebih awal, baru semua kosakata.
  const seenKana = new Set([answer.kana]);
  const pickDistractors = (source: VocabWord[]) => {
    const picked: VocabWord[] = [];
    for (const w of shuffle(source)) {
      if (picked.length >= 3) break;
      if (seenKana.has(w.kana)) continue;
      seenKana.add(w.kana);
      picked.push(w);
    }
    return picked;
  };
  const sameBab = unlocked.filter((w) => w.bab === answer.bab);
  const earlier = unlocked.filter((w) => w.bab <= answer.bab);
  const pool = pickDistractors(sameBab);
  if (pool.length < 3) pool.push(...pickDistractors(earlier));
  if (pool.length < 3) pool.push(...pickDistractors(words));
  return { options: shuffle([answer, ...pool.slice(0, 3)]), answer };
};

const pct = (s: Skill) => (s.max > 0 ? Math.round(Math.min(1, s.value / s.max) * 100) : 0);
// urutannya sama dengan daftar keahlian
const ROUTES = ["/belajar", "/jlpt", "/irodori", "/ungkapan-praktis", "/baca", "/flashcard"];

// Level duel Oni Kanji: tiap level memakai ±4 kosakata dari bab yang sudah terbuka.
// Jumlah level dan arc mengikuti banyaknya kosakata, jadi tidak dibatasi 5 arc.
const ONI_LEVEL_KEY = "fude_oni_level";
const ONI_ANSWERED_KEY = "fude_oni_answered_v1";
const ONI_DIFFICULTY_KEY = "fude_oni_difficulty";
const ONI_WORDS_PER_LEVEL = 4;
// ONI_ARC_SIZE (10 level per arc) diimpor dari lib/gamification bersama aturan hadiah arc.

type OniDrop = {
  id: number;
  arcEnd: boolean;
  tokens: number;
  scrollXp: number;
  level: number;
  /** Kesulitan saat level dituntaskan, dipakai ulang saat klaim diulang. */
  difficulty: OniDifficulty;
  /** Klaim ke server gagal, hadiah belum masuk. */
  failed?: boolean;
};
// Tingkat efek serangan: 1 = biasa, 2 = combo aktif (2–3x), 3 = crit (combo 4x+).
type OniHitTier = 1 | 2 | 3;

type OniDifficulty = "easy" | "medium" | "hard";
const ONI_DIFFICULTIES: Record<
  OniDifficulty,
  { label: string; kanji: string; hpScale: number; timeMs: number; rewardScale: number }
> = {
  easy: {
    label: "Mudah",
    kanji: "易",
    hpScale: 0.75,
    timeMs: 10000,
    rewardScale: ONI_DIFFICULTY_REWARD_SCALE.easy,
  },
  medium: {
    label: "Sedang",
    kanji: "中",
    hpScale: 1,
    timeMs: 7000,
    rewardScale: ONI_DIFFICULTY_REWARD_SCALE.medium,
  },
  hard: {
    label: "Sulit",
    kanji: "難",
    hpScale: 1.5,
    timeMs: 5000,
    rewardScale: ONI_DIFFICULTY_REWARD_SCALE.hard,
  },
};
const ONI_DIFFICULTY_ORDER: OniDifficulty[] = ["easy", "medium", "hard"];
const formatRewardScale = (scale: number) => String(scale).replace(".", ",");
const readDifficulty = (): OniDifficulty => {
  if (typeof window === "undefined") return "medium";
  try {
    const raw = window.localStorage.getItem(ONI_DIFFICULTY_KEY);
    return raw === "easy" || raw === "hard" ? raw : "medium";
  } catch {
    return "medium";
  }
};
const writeDifficulty = (difficulty: OniDifficulty) => {
  try {
    window.localStorage.setItem(ONI_DIFFICULTY_KEY, difficulty);
  } catch {
    // Gagal simpan tidak menghentikan permainan.
  }
};
// HP Oni naik 50 tiap level dan berhenti di 1000.
const ONI_MAX_HP = 1000;
const oniHp = (level: number) => Math.min(ONI_MAX_HP, 100 + (Math.max(1, level) - 1) * 50);
const oniScaledHp = (level: number, difficulty: OniDifficulty) =>
  Math.min(ONI_MAX_HP, Math.max(1, Math.round(oniHp(level) * ONI_DIFFICULTIES[difficulty].hpScale)));
// EXP per jawaban benar ikut naik dengan tingkat kesulitan (rewardScale).
const oniXp = (
  level: number,
  rewardScale: number = ONI_DIFFICULTY_REWARD_SCALE.medium
) =>
  Math.round(
    (VOCAB_PRACTICE_XP + (Math.max(1, level) - 1) * 5) * rewardScale
  );
// Combo jawaban benar berturut-turut menambah bonus EXP: +10% per combo di atas 1, maksimal +100%.
const ONI_COMBO_XP_STEP = 10;
const ONI_COMBO_XP_CAP = 100;
const oniComboBonus = (combo: number) =>
  Math.min(ONI_COMBO_XP_CAP, Math.max(0, combo - 1) * ONI_COMBO_XP_STEP);
const oniXpWithCombo = (
  level: number,
  combo: number,
  rewardScale: number = ONI_DIFFICULTY_REWARD_SCALE.medium
) => {
  const base = oniXp(level, rewardScale);
  return Math.round((base * (100 + oniComboBonus(combo))) / 100);
};
// Damage berbasis persen HP Oni maksimal: ±4 jawaban benar per level dari combo 0,
// berapa pun levelnya (termasuk setelah HP mentok 1000).
const ONI_HIT_BASE = 0.19;
const ONI_HIT_STEP = 0.05;
const oniHit = (baseHp: number, combo: number) =>
  Math.max(1, Math.round(baseHp * (ONI_HIT_BASE + Math.min(combo, 8) * ONI_HIT_STEP)));
// Bila sisa kosakata kurang dari 4, HP Oni dikecilkan agar level tetap bisa dituntaskan.
const oniFightHp = (level: number, freshCount: number, hpScale = 1) => {
  const full = Math.min(ONI_MAX_HP, Math.max(1, Math.round(oniHp(level) * hpScale)));
  if (freshCount <= 0 || freshCount >= ONI_WORDS_PER_LEVEL) return full;
  let total = 0;
  for (let c = 0; c < freshCount; c += 1) total += oniHit(full, c);
  return Math.max(1, Math.min(full, total));
};

const readAnswered = (): Set<string> => {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(ONI_ANSWERED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === "string"));
  } catch {
    return new Set();
  }
};
const writeAnswered = (answered: Set<string>) => {
  try {
    window.localStorage.setItem(ONI_ANSWERED_KEY, JSON.stringify([...answered]));
  } catch {
    // Gagal simpan tidak menghentikan permainan.
  }
};

// Gelar Oni per 10 level: [kanji, nama]. Cukup panjang untuk semua level dari kosakata yang ada.
const ONI_RANKS: [string, string][] = [
  ["小鬼", "Oni Kecil"],
  ["赤鬼", "Oni Merah"],
  ["影鬼", "Oni Bayangan"],
  ["鉄鬼", "Oni Besi"],
  ["火鬼", "Oni Api"],
  ["嵐鬼", "Oni Badai"],
  ["雷鬼", "Oni Petir"],
  ["山鬼", "Oni Gunung"],
  ["鬼王", "Raja Oni"],
  ["大鬼", "Oni Agung"],
  ["岩鬼", "Oni Batu"],
  ["水鬼", "Oni Air"],
  ["氷鬼", "Oni Es"],
  ["風鬼", "Oni Angin"],
  ["炎鬼", "Oni Bara"],
  ["鋼鬼", "Oni Baja"],
  ["銀鬼", "Oni Perak"],
  ["金鬼", "Oni Emas"],
  ["冥鬼", "Oni Kegelapan"],
  ["天鬼", "Oni Langit"],
  ["鬼神", "Dewa Oni"],
];
const oniRank = (level: number) => ONI_RANKS[Math.min(ONI_RANKS.length - 1, Math.floor((Math.max(1, level) - 1) / 10))];

// Posisi lampion level di sungai: 10 level per arc mengalir sepanjang tikungan air.
const lanternPos = (level: number) => {
  const idx = (level - 1) % ONI_ARC_SIZE;
  return {
    x: 58 + idx * 54,
    y: 132 + Math.sin((idx / (ONI_ARC_SIZE - 1)) * Math.PI * 1.35 - 0.45) * 62,
  };
};
const lanternRiver = (levels: number[]) =>
  levels.map((n) => { const p = lanternPos(n); return `${p.x.toFixed(1)},${(p.y + 8).toFixed(1)}`; }).join(" ");

const readOniLevel = () => {
  if (typeof window === "undefined") return 1;
  try {
    const n = Number(window.localStorage.getItem(ONI_LEVEL_KEY));
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
  } catch {
    return 1;
  }
};
const writeOniLevel = (level: number) => {
  try {
    window.localStorage.setItem(ONI_LEVEL_KEY, String(level));
  } catch {
    // Gagal simpan tidak menghentikan permainan.
  }
};

function OniRankRow({
  entry,
  isMe = false,
}: {
  entry: OniLeaderboardEntry;
  isMe?: boolean;
}) {
  return (
    <div
      className={`ps-rank-row${isMe ? " is-me" : ""}${entry.rank <= 3 ? " is-top" : ""}`}
    >
      <span className="ps-rank-no">{entry.rank}</span>
      <span className="ps-rank-avatar">
        <RankFrame
          level={entry.learningLevel}
          tier={entry.frameTier}
          side={entry.frameSide}
          variant={entry.frameVariant}
          compact
          still
          className="h-full w-full"
          innerBackground="rgb(var(--fp-card-deep))"
        >
          <span className="ps-rank-avatar__inner">
            {entry.photoUrl ? (
              <Image
                src={entry.photoUrl}
                alt=""
                width={46}
                height={46}
                unoptimized
                className="ps-rank-photo"
              />
            ) : (
              <span aria-hidden="true">{entry.avatar}</span>
            )}
          </span>
        </RankFrame>
      </span>
      <span className="ps-rank-name">
        <b>{entry.name}</b>
        <i>{oniRatingTier(entry.rating).label}</i>
        <span className="ps-rank-levels">
          Belajar Lv.{entry.learningLevel} · Oni Lv.{entry.oniLevel}
        </span>
      </span>
      <span className="ps-rank-acc">
        <b>{formatOniAccuracy(entry.correct, entry.answered)}</b>
        <i>Akurasi</i>
      </span>
      <b className="ps-rank-rating">{entry.rating}</b>
    </div>
  );
}

export default function ProfileScreen({
  avatar, name, level, totalXp, skills, completed, onEdit, onFrames,
}: {
  avatar: ReactNode;
  name: string;
  level: LevelInfo;
  totalXp: number;
  skills: Skill[];
  completed: number;
  onEdit: () => void;
  onFrames: () => void;
}) {
  const [sel, setSel] = useState(0);
  const [turn, setTurn] = useState(0);
  const [difficulty, setDifficulty] = useState<OniDifficulty>(readDifficulty);
  const [helpOpen, setHelpOpen] = useState(false);
  const helpRef = useRef<HTMLDivElement>(null);
  const difficultyInfo = ONI_DIFFICULTIES[difficulty];
  const [oniData, setOniData] = useState<{ vocabIndex: BabVocabJson[]; babIndex: BabIndexEntry[] } | null>(null);
  const [oniDataError, setOniDataError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/profil/oni-data", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json() as Promise<{ vocabIndex: BabVocabJson[]; babIndex: BabIndexEntry[] }>;
      })
      .then((payload) => {
        if (active) setOniData(payload);
      })
      .catch(() => {
        if (active) setOniDataError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const vocabWords = useMemo<VocabWord[]>(() => {
    if (!oniData) return [];
    const seen = new Set<string>();
    const words: VocabWord[] = [];
    for (const entry of oniData.vocabIndex) {
      for (const raw of entry.vocab ?? []) {
        const kanji = raw.kanji?.trim();
        const kana = raw.kana?.trim();
        if (!kanji || !kana || !KANJI_RE.test(kanji) || kanji === kana) continue;
        if (BAD_VOCAB_RE.test(kanji) || BAD_VOCAB_RE.test(kana)) continue;
        if (kanji.length > 6 || kana.length > 10) continue;
        const key = `${kanji}|${kana}`;
        if (seen.has(key)) continue;
        seen.add(key);
        words.push({ key, kanji, kana, bab: entry.bab });
      }
    }
    return words;
  }, [oniData]);

  // Bab yang sudah terbuka: bab yang sedang dipelajari + bab sebelumnya.
  const maxBabAvailable = oniData ? Math.max(1, ...oniData.vocabIndex.map((e) => e.bab)) : 50;
  const unlockedBab = Math.min(maxBabAvailable, Math.max(1, completed + 1));

  const [answered, setAnswered] = useState<Set<string>>(readAnswered);
  const [quiz, setQuiz] = useState<DuelQuestion | null>(null);

  useEffect(() => {
    if (!oniData || quiz || vocabWords.length === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuiz(makeQuestion(answered, unlockedBab, vocabWords));
  }, [oniData, quiz, vocabWords, answered, unlockedBab]);
  const [picked, setPicked] = useState<string | null>(null);
  const [run, setRun] = useState(false);
  const [oniLevel, setOniLevel] = useState(readOniLevel);
  const [fightLevel, setFightLevel] = useState(oniLevel);
  const [viewLevel, setViewLevel] = useState(oniLevel);
  const [arc, setArc] = useState(() => Math.floor((oniLevel - 1) / ONI_ARC_SIZE));
  const [bossMax, setBossMax] = useState(() => oniHp(oniLevel));
  const [boss, setBoss] = useState(() => oniHp(oniLevel));
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [hitKey, setHitKey] = useState(0);
  const [hitTier, setHitTier] = useState<OniHitTier>(1);
  const [missKey, setMissKey] = useState(0);
  const [specialKey, setSpecialKey] = useState(0);
  const [slashOn, setSlashOn] = useState(false);
  const [kenki, setKenki] = useState(0);
  const [dmg, setDmg] = useState<{ id: number; amount: number; crit: boolean; special?: boolean } | null>(null);
  const [drop, setDrop] = useState<OniDrop | null>(null);
  // Status akun untuk penguncian drop: null = belum dicek (SSR), false = tamu.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [oniStats, setOniStats] = useState<OniStats | null>(null);
  const [ratingResult, setRatingResult] = useState<{ rating: number; delta: number } | null>(null);
  const [oniLeaderboard, setOniLeaderboard] = useState<OniLeaderboard | null>(null);
  const [leaderboardError, setLeaderboardError] = useState(false);
  const [leaderboardKey, setLeaderboardKey] = useState(0);
  const rankListRef = useRef<HTMLOListElement | null>(null);
  const rankPrevTopsRef = useRef<Map<string, number> | null>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const lastShakeHit = useRef(0);
  // Nomor sesi duel: jawaban hadiah server yang datang terlambat tidak boleh
  // menempel ke duel yang sudah dimulai ulang.
  const runSeq = useRef(0);
  // Ringkasan sesi duel berjalan untuk dicatat ke server saat duel selesai.
  const sessionCorrect = useRef(0);
  const sessionWrong = useRef(0);
  const sessionDifficulty = useRef<OniDifficulty>(difficulty);
  const sessionRecorded = useRef(false);

  // Duel Oni hanya untuk akun yang sudah login. Pantau perubahan akun
  // (login/logout di tab ini maupun tab lain) supaya gate lepas otomatis.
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

  // Logout di tengah duel: hentikan sesi duel supaya tidak lanjut di balik gate login.
  useEffect(() => {
    if (signedIn !== false) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRun(false);
    setQuiz(null);
    setPicked(null);
    setDrop(null);
  }, [signedIn]);

  // Semua kosakata dari bab yang sudah terbuka menjadi bahan duel Oni.
  const unlockedWords = useMemo(
    () => vocabWords.filter((w) => w.bab <= unlockedBab),
    [vocabWords, unlockedBab]
  );
  const freshUnlocked = useMemo(
    () => unlockedWords.filter((w) => !answered.has(w.key)),
    [unlockedWords, answered]
  );
  // Total level dihitung dari seluruh kosakata yang tersedia (semua bab), bukan
  // hanya bab yang sudah terbuka, supaya hitungan level tidak menyusut jadi 4
  // saat tamu / progres masih kosong. Level yang sudah dicapai tetap ditampilkan.
  const vocabLevels = Math.ceil(vocabWords.length / ONI_WORDS_PER_LEVEL);
  const totalLevels = Math.max(1, vocabLevels, oniLevel);
  const totalArcs = Math.max(1, Math.ceil(totalLevels / ONI_ARC_SIZE));
  const currentLevel = Math.min(oniLevel, totalLevels);
  const freshCount = freshUnlocked.length;

  const won = run && boss <= 0;
  const lost = run && boss > 0 && hearts <= 0;
  const over = won || lost;
  const maxed = won && fightLevel >= totalLevels;
  const poolEmpty = vocabWords.length === 0 || freshCount === 0;
  const canFight = !poolEmpty;
  const allBabsUnlocked = unlockedBab >= maxBabAvailable;
  const nextBab = Math.min(maxBabAvailable, unlockedBab + 1);

  // Muat rating & akurasi Oni saat login; bersihkan saat logout.
  useEffect(() => {
    if (signedIn !== true) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOniStats(null);
      setRatingResult(null);
      setOniLeaderboard(null);
      setLeaderboardError(false);
      rankPrevTopsRef.current = null;
      return;
    }
    let active = true;
    void fetchServerOniStats().then((stats) => {
      if (active && stats) setOniStats(stats);
    });
    return () => {
      active = false;
    };
  }, [signedIn]);

  // Muat papan peringkat Oni saat login; segarkan setelah sesi tercatat.
  useEffect(() => {
    if (signedIn !== true) return;
    let active = true;
    void fetchServerOniLeaderboard().then((leaderboard) => {
      if (!active) return;
      if (leaderboard) {
        // Simpan posisi baris lama untuk animasi geser (FLIP) saat urutan berubah.
        const list = rankListRef.current;
        if (list) {
          const tops = new Map<string, number>();
          list.querySelectorAll<HTMLElement>("[data-player-key]").forEach((el) => {
            const key = el.dataset.playerKey;
            if (key) tops.set(key, el.getBoundingClientRect().top);
          });
          rankPrevTopsRef.current = tops.size > 0 ? tops : null;
        }
        setOniLeaderboard(leaderboard);
        setLeaderboardError(false);
      } else {
        rankPrevTopsRef.current = null;
        setLeaderboardError(true);
      }
    });
    return () => {
      active = false;
    };
  }, [signedIn, leaderboardKey]);

  // Segarkan papan peringkat setelah perubahan profil (mis. bingkai rank)
  // selesai disinkronkan ke cloud supaya bingkai terbaru langsung tampil.
  useEffect(() => {
    if (signedIn !== true) return;
    const refresh = () => setLeaderboardKey((key) => key + 1);
    window.addEventListener(FUDE_CLOUD_SYNCED_EVENT, refresh);
    return () => {
      window.removeEventListener(FUDE_CLOUD_SYNCED_EVENT, refresh);
    };
  }, [signedIn]);

  // Animasi perubahan kedudukan: baris yang naik/turun bergeser dari posisi
  // lama ke posisi baru. Dilewati di perangkat low-end, mode hemat, atau
  // pengguna yang memilih kurangi gerakan.
  useLayoutEffect(() => {
    const prevTops = rankPrevTopsRef.current;
    rankPrevTopsRef.current = null;
    const list = rankListRef.current;
    if (!prevTops || !list) return;
    const root = document.documentElement;
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (
      root.dataset.fudeTier === "low" ||
      root.dataset.fudeSlow === "true" ||
      reducedMotion
    ) {
      return;
    }

    const moved: HTMLElement[] = [];
    list.querySelectorAll<HTMLElement>("[data-player-key]").forEach((el) => {
      const key = el.dataset.playerKey;
      if (!key) return;
      const oldTop = prevTops.get(key);
      if (oldTop === undefined) return;
      const delta = oldTop - el.getBoundingClientRect().top;
      if (Math.abs(delta) < 2) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${delta}px)`;
      el.style.willChange = "transform";
      el.classList.add("is-moved");
      moved.push(el);
    });
    if (moved.length === 0) return;
    // Paksa reflow agar posisi awal diterapkan sebelum transisi.
    void list.offsetWidth;
    for (const el of moved) {
      el.style.transition = "transform 380ms cubic-bezier(.22, .8, .3, 1)";
      el.style.transform = "translateY(0)";
    }
    const timer = window.setTimeout(() => {
      for (const el of moved) {
        el.style.transition = "";
        el.style.transform = "";
        el.style.willChange = "";
        el.classList.remove("is-moved");
      }
    }, 520);
    return () => {
      window.clearTimeout(timer);
      for (const el of moved) {
        el.style.transition = "";
        el.style.transform = "";
        el.style.willChange = "";
        el.classList.remove("is-moved");
      }
    };
  }, [oniLeaderboard]);

  // Catat sesi duel yang selesai (menang/kalah) sekali per duel.
  useEffect(() => {
    if (!over || !run || sessionRecorded.current) return;
    sessionRecorded.current = true;
    const correctCount = sessionCorrect.current;
    const wrongCount = sessionWrong.current;
    if (correctCount + wrongCount <= 0) return;
    const seq = runSeq.current;
    const sessionDiff = sessionDifficulty.current;
    void recordServerOniSession(sessionDiff, correctCount, wrongCount)
      .then((res) => {
        if (seq !== runSeq.current) return;
        setOniStats(res.stats);
        setRatingResult({ rating: res.stats.rating, delta: res.delta });
        setLeaderboardKey((key) => key + 1);
      })
      .catch((error) => {
        if (seq !== runSeq.current) return;
        console.error("Gagal mencatat sesi Oni:", error);
      });
  }, [over, run]);

  // Tooltip cara bermain: tutup saat klik di luar atau tekan Escape.
  useEffect(() => {
    if (!helpOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!helpRef.current?.contains(event.target as Node)) setHelpOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHelpOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [helpOpen]);

  const chooseDifficulty = (next: OniDifficulty) => {
    // Duel Oni hanya untuk akun login; kesulitan hanya bisa diganti saat tidak bertarung.
    if (signedIn !== true || (run && !over)) return;
    setDifficulty(next);
    writeDifficulty(next);
  };

  const pick = (i: number) => {
    setSel(i);
    // putar lewat jalan terpendek supaya pilihan naik ke puncak orbit
    setTurn((t) => t + ((((-i * 60 - t) % 360) + 540) % 360) - 180);
  };

  const advanceOni = () => {
    const nextLevel = fightLevel + 1;
    // Batas keras hanya dari seluruh kosakata yang ada; level tetap bisa maju
    // walau kosakata bab terbuka sedang habis, lalu menunggu bab baru.
    const absoluteMax = Math.max(1, Math.ceil(vocabWords.length / ONI_WORDS_PER_LEVEL));
    if (nextLevel > absoluteMax) return;
    setOniLevel(nextLevel);
    writeOniLevel(nextLevel);
    setViewLevel(nextLevel);
    setArc(Math.floor((nextLevel - 1) / ONI_ARC_SIZE));
  };

  // Klaim hadiah satu level ke server. Duel Oni hanya untuk akun login, jadi
  // hadiah selalu lewat server (ekonomi lokal menolak saat ekonomi server aktif).
  // Kalau server menjawab tidak ada hadiah untuk level ini, catatan gagal yang
  // tersisa dihapus.
  const claimDrop = useCallback(
    (lv: number, arcEnd: boolean, diff: OniDifficulty) => {
      const seq = runSeq.current;
      const id = Date.now() + Math.random();
      void claimServerOniLevelClear(lv, diff)
        .then((res) => {
          if (seq !== runSeq.current) return;
          if (res.tokens > 0 || res.scrollXp > 0) {
            setDrop({
              id,
              arcEnd: typeof res.arcEnd === "boolean" ? res.arcEnd : arcEnd,
              tokens: res.tokens,
              scrollXp: res.scrollXp,
              level: lv,
              difficulty: diff,
            });
          } else {
            setDrop((prev) => (prev && prev.level === lv && prev.failed ? null : prev));
          }
        })
        .catch((error) => {
          if (seq !== runSeq.current) return;
          console.error("Gagal mengklaim hadiah Oni:", error);
          // Level di server belum sampai sini (progres server tertinggal):
          // jangan tampilkan panel "coba klaim lagi" yang tidak akan berhasil.
          if (error instanceof Error && error.message === "ONI_LEVEL_LOCKED") {
            setDrop(null);
            return;
          }
          setDrop({
            id,
            arcEnd,
            tokens: 0,
            scrollXp: 0,
            level: lv,
            difficulty: diff,
            failed: true,
          });
        });
    },
    []
  );

  // Oni tumbang: naik level lalu klaim hadiah ke server.
  const winLevel = () => {
    const lv = fightLevel;
    const arcEnd = lv % ONI_ARC_SIZE === 0;
    advanceOni();
    claimDrop(lv, arcEnd, difficulty);
  };

  const retryDropClaim = () => {
    if (!drop) return;
    claimDrop(drop.level, drop.arcEnd, drop.difficulty);
  };

  const answer = (reading: string) => {
    if (!run || picked !== null || over || !quiz) return;
    setPicked(reading);
    if (reading !== quiz.answer.kana) {
      sessionWrong.current += 1;
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      setCombo(0);
      setKenki((k) => Math.max(0, k - 25));
      setMissKey((k) => k + 1);
      return;
    }
    const streak = combo + 1;
    const damage = oniHit(oniScaledHp(fightLevel, difficulty), combo);
    const crit = streak >= 4;
    const tier: OniHitTier = crit ? 3 : streak >= 2 ? 2 : 1;
    const nextBoss = Math.max(0, boss - damage);
    setBoss(nextBoss);
    setCombo((c) => c + 1);
    setCorrect((c) => c + 1);
    sessionCorrect.current += 1;
    setKenki((k) => Math.min(100, k + (crit ? 50 : 34)));
    setHitTier(tier);
    setHitKey((k) => k + 1);
    setDmg({ id: Date.now() + Math.random(), amount: Math.min(damage, boss), crit });
    const correctKey = quiz.answer.key;
    setAnswered((prev) => {
      if (prev.has(correctKey)) return prev;
      const next = new Set(prev);
      next.add(correctKey);
      writeAnswered(next);
      return next;
    });
    const gained = oniXpWithCombo(fightLevel, streak, difficultyInfo.rewardScale);
    setEarnedXp((x) => x + gained);
    // EXP dari menjawab benar masuk ke EXP belajar dan naik seiring level game.
    const day = new Date().toLocaleDateString("sv-SE");
    const rewardId =
      fightLevel === 1
        ? `duel:${day}:${quiz.answer.key}`
        : `duel:${day}:${quiz.answer.key}:lv${fightLevel}`;
    awardXpOnce(rewardId, gained);
    if (nextBoss <= 0) winLevel();
  };

  // Waktu habis dihitung salah; setelah menjawab, soal berganti sendiri.
  useEffect(() => {
    if (!run || over || !quiz) return;
    const id = window.setTimeout(
      () => {
        if (picked === null) {
          setPicked("");
          sessionWrong.current += 1;
          const nextHearts = Math.max(0, hearts - 1);
          setHearts(nextHearts);
          setCombo(0);
          setKenki((k) => Math.max(0, k - 25));
          setMissKey((k) => k + 1);
        } else {
          const nextQuiz = makeQuestion(answered, unlockedBab, vocabWords);
          if (nextQuiz) {
            setQuiz(nextQuiz);
            setPicked(null);
          } else {
            // Kosakata habis di tengah duel: duel berhenti, pemain diarahkan buka bab baru.
            setQuiz(null);
            setPicked(null);
            setRun(false);
          }
        }
      },
      picked === null ? difficultyInfo.timeMs : 1100
    );
    return () => window.clearTimeout(id);
  }, [run, over, picked, quiz, hearts, answered, unlockedBab, vocabWords, difficultyInfo.timeMs]);

  const start = (lvl = currentLevel) => {
    if (signedIn !== true) return;
    if (lvl > currentLevel) return;
    if (vocabWords.length === 0 || freshCount === 0) return;
    const nextQuiz = makeQuestion(answered, unlockedBab, vocabWords);
    if (!nextQuiz) {
      setQuiz(null);
      setRun(false);
      return;
    }
    const hp = oniFightHp(lvl, freshCount, difficultyInfo.hpScale);
    runSeq.current += 1;
    sessionCorrect.current = 0;
    sessionWrong.current = 0;
    sessionDifficulty.current = difficulty;
    sessionRecorded.current = false;
    setRatingResult(null);
    setFightLevel(lvl);
    setRun(true);
    setBoss(hp);
    setBossMax(hp);
    setHearts(3);
    setCombo(0);
    setCorrect(0);
    setEarnedXp(0);
    setKenki(0);
    setHitTier(1);
    setDmg(null);
    setDrop(null);
    setPicked(null);
    setQuiz(nextQuiz);
  };

  // Tebasan khusus saat meter 剣気 penuh: Spasi atau tombol.
  const unleash = () => {
    if (!run || over || kenki < 100) return;
    const damage = Math.max(30, Math.round(bossMax * 0.2));
    const nextBoss = Math.max(0, boss - damage);
    setBoss(nextBoss);
    setKenki(0);
    setSlashOn(true);
    setSpecialKey((k) => k + 1);
    setDmg({ id: Date.now() + Math.random(), amount: Math.min(damage, boss), crit: true, special: true });
    if (nextBoss <= 0) winLevel();
  };

  // Tebasan khusus tidak lewat `picked`, jadi Oni dikasih penanda singkat untuk klip "hit".
  useEffect(() => {
    if (specialKey === 0) return;
    const id = window.setTimeout(() => setSlashOn(false), 1500);
    return () => window.clearTimeout(id);
  }, [specialKey]);

  // Efek kamera bergetar setiap serangan kena Oni: makin panjang combo, makin
  // kuat getar + rotasinya. Tebas dan pukulan penentu sudah dapat getaran CSS
  // `.is-tebas` / `.is-win`, jadi di sini cukup serangan biasa.
  useEffect(() => {
    if (hitKey === 0 || hitKey === lastShakeHit.current) return;
    lastShakeHit.current = hitKey;
    const arena = arenaRef.current;
    if (!arena || won || typeof arena.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.dataset.fudeTier === "low") return;

    const frames: Keyframe[] =
      hitTier >= 3
        ? [
            { transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)" },
            { transform: "translate3d(-4px, 2px, 0) rotate(-0.45deg) scale(1.012)", offset: 0.14 },
            { transform: "translate3d(4px, -2px, 0) rotate(0.45deg) scale(1.012)", offset: 0.32 },
            { transform: "translate3d(-3px, -1px, 0) rotate(-0.3deg) scale(1.008)", offset: 0.5 },
            { transform: "translate3d(2px, 1px, 0) rotate(0.18deg) scale(1.004)", offset: 0.7 },
            { transform: "translate3d(-1px, 0, 0) rotate(0deg) scale(1)", offset: 0.86 },
            { transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)" },
          ]
        : hitTier === 2
          ? [
              { transform: "translate3d(0, 0, 0) rotate(0deg)" },
              { transform: "translate3d(-2.5px, 1.5px, 0) rotate(-0.25deg)", offset: 0.16 },
              { transform: "translate3d(2.5px, -1.5px, 0) rotate(0.25deg)", offset: 0.36 },
              { transform: "translate3d(-2px, -1px, 0) rotate(-0.16deg)", offset: 0.56 },
              { transform: "translate3d(1.5px, 1px, 0) rotate(0.1deg)", offset: 0.76 },
              { transform: "translate3d(0, 0, 0) rotate(0deg)" },
            ]
          : [
              { transform: "translate3d(0, 0, 0)" },
              { transform: "translate3d(-1.5px, 1px, 0)", offset: 0.18 },
              { transform: "translate3d(1.5px, -1px, 0)", offset: 0.42 },
              { transform: "translate3d(-1px, 0, 0)", offset: 0.66 },
              { transform: "translate3d(0, 0, 0)" },
            ];

    arena.animate(frames, {
      duration: hitTier >= 3 ? 380 : hitTier === 2 ? 300 : 220,
      easing: "cubic-bezier(.36, .07, .19, .97)",
    });
  }, [hitKey, hitTier, won]);

  // Pintasan papan tombol: 1-4 atau A-D memilih jawaban, Spasi menebas saat 剣気 penuh.
  useEffect(() => {
    if (!run || over) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === " " || key === "spacebar") {
        if (kenki >= 100) {
          event.preventDefault();
          unleash();
        }
        return;
      }
      if (picked !== null || !quiz) return;
      const idx = ["1", "2", "3", "4"].includes(key)
        ? Number(key) - 1
        : ["a", "b", "c", "d"].indexOf(key);
      if (idx < 0) return;
      const choice = quiz.options[idx];
      if (!choice) return;
      event.preventDefault();
      answer(choice.kana);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const goArc = (nextArc: number) => {
    const clamped = Math.max(0, Math.min(totalArcs - 1, nextArc));
    const first = clamped * ONI_ARC_SIZE + 1;
    const last = Math.min(totalLevels, first + ONI_ARC_SIZE - 1);
    setArc(clamped);
    setViewLevel(currentLevel >= first && currentLevel <= last ? currentLevel : first);
  };

  const s = skills[sel];
  const displayLevel = run ? fightLevel : currentLevel;
  const previewHp = oniScaledHp(currentLevel, difficulty);
  const shownBossMax = run ? bossMax : previewHp;
  const shownBoss = run ? Math.max(0, boss) : previewHp;
  const [rankKanji, rankName] = oniRank(displayLevel);
  const activeArc = Math.max(0, Math.min(arc, totalArcs - 1));
  const arcStart = activeArc * ONI_ARC_SIZE + 1;
  const arcEnd = Math.min(totalLevels, arcStart + ONI_ARC_SIZE - 1);
  const arcLevels = Array.from({ length: arcEnd - arcStart + 1 }, (_, i) => arcStart + i);
  const safeViewLevel = Math.max(1, Math.min(viewLevel, totalLevels));
  const [viewKanji, viewName] = oniRank(safeViewLevel);
  const viewDone = safeViewLevel < currentLevel;
  const viewNow = safeViewLevel === currentLevel;
  const viewLocked = safeViewLevel > currentLevel;
  const fightingNow = run && !over;
  const hitWrong = picked !== null && quiz !== null && picked !== quiz.answer.kana;
  const hitRight = picked !== null && quiz !== null && picked === quiz.answer.kana;
  // Klip Oni: menang = nangis kibarin bendera, kalah = ngejek terus,
  // jawaban benar / tebasan khusus = terpental, jawaban salah = ngejek sekali lalu idle.
  const oniClip: OniClip = won
    ? "defeated"
    : lost
      ? "missed"
      : hitRight || slashOn
        ? "hit"
        : hitWrong
          ? "missed"
          : "idle";
  const oniTrigger = `${hitKey}-${missKey}-${specialKey}`;
  const nextLevelUnlocked = !poolEmpty;

  return (
    <div className="ps">
      <section className="ps-stage">
        <Aura />
        <div className="ps-id">
          <h2>{name}</h2>
          <p>{level.rank}</p>
          <strong>{level.level}</strong>
          <div>
            <button type="button" onClick={onEdit}>Edit karakter</button>
            <button type="button" onClick={onFrames}>Bingkai</button>
          </div>
        </div>

        <div className="ps-space">
          <div className="ps-core">{avatar}</div>
          <div className="ps-orbit" style={{ rotate: `${turn}deg` }}>
            {skills.map((k, i) => (
              <div key={k.short} className="ps-arm" style={{ rotate: `${i * 60}deg` }}>
                <button
                  type="button"
                  className="ps-node"
                  aria-pressed={sel === i}
                  aria-label={`${k.label}, ${pct(k)}%`}
                  onClick={() => pick(i)}
                  style={{ rotate: `${-i * 60 - turn}deg`, background: `conic-gradient(rgb(var(--fp-gold-bright)) ${pct(k)}%, rgb(var(--fp-track)) 0)` }}
                >
                  <b>{k.kanji}</b>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div key={sel} className="ps-info" aria-live="polite">
          <b>{s.kanji}</b>
          <h3>{s.label}</h3>
          <strong>{pct(s)}%</strong>
          <p>{s.value} dari {s.max}</p>
          <p>{s.desc}</p>
          <Link className="ps-link" href={ROUTES[sel]}>Lanjut belajar</Link>
        </div>

        <div
          className="ps-xpbar"
          role="progressbar"
          aria-label={`Progres EXP level ${level.level}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(level.progressPercent)}
        >
          <div className="ps-xpbar__head">
            <span className="ps-xpbar__label">
              EXP Level {level.level}
            </span>
            <span className="ps-xpbar__value">
              {level.currentExp.toLocaleString("id-ID")} /{" "}
              {level.requiredExp.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="ps-xpbar__track">
            <span
              className="ps-xpbar__fill"
              style={{
                width: `${Math.max(2, Math.min(100, level.progressPercent))}%`,
              }}
            />
          </div>
          <div className="ps-xpbar__foot">
            <span>
              {level.remainingExp.toLocaleString("id-ID")} EXP ke level
              berikutnya
            </span>
            <span>Total {totalXp.toLocaleString("id-ID")} EXP</span>
          </div>
        </div>
      </section>

      <section className={`ps-panel ps-battle${won ? " is-won" : ""}${lost ? " is-lost" : ""}`}>
        <div className="ps-help" ref={helpRef}>
          <button
            type="button"
            className="ps-help__btn"
            aria-label="Cara bermain Oni Kanji"
            aria-expanded={helpOpen}
            aria-controls="oni-help-tip"
            onClick={() => setHelpOpen((open) => !open)}
          >
            ?
          </button>
          {helpOpen && (
            <div id="oni-help-tip" className="ps-help__tip" role="tooltip">
              <b>Cara bermain</b>
              <ul>
                <li>Tebak cara baca kanji (hiragana) dari 4 pilihan.</li>
                <li>Jawaban benar mengisi meter 剣気. Saat penuh, tekan Spasi / 斬 Tebas atau klik Oni.</li>
                <li>Combo berturut-turut menambah damage dan bonus EXP hingga +{ONI_COMBO_XP_CAP}%.</li>
                <li>Salah atau waktu habis mengurangi 1 nyawa (3 nyawa).</li>
                <li>Tiap level memakai ±{ONI_WORDS_PER_LEVEL} kosakata dari bab terbuka. Kanji benar tidak diulang.</li>
                <li>Kesulitan mengatur HP Oni, waktu menjawab, dan hadiah: Mudah ×{formatRewardScale(ONI_DIFFICULTY_REWARD_SCALE.easy)}, Sedang ×{formatRewardScale(ONI_DIFFICULTY_REWARD_SCALE.medium)}, Sulit ×{formatRewardScale(ONI_DIFFICULTY_REWARD_SCALE.hard)} untuk EXP jawaban dan semua drop.</li>
                <li>Akhir arc (Level {ONI_ARC_SIZE}, {ONI_ARC_SIZE * 2}, …): Token Gacha ×{ONI_ARC_TOKEN_MIN}–{ONI_ARC_TOKEN_MAX} + XP Scroll Sedang (+{ONI_ARC_SCROLL_XP}), dikali pengali kesulitan. Peluang {Math.round(ONI_LUCKY_TOKEN_CHANCE * 100)}% token di level lain (juga ikut dikali).</li>
                <li>Duel Oni hanya untuk akun yang sudah login.</li>
              </ul>
            </div>
          )}
        </div>
        <p className="ps-kicker">鬼退治 · LATIHAN</p>
        <h3>Lawan Oni Kanji</h3>
        <div className="ps-battle__top">
          <span className="ps-stagechip">LEVEL {displayLevel} <i>/ {totalLevels}</i></span>
          <span className="ps-bossname"><b>{rankKanji}</b> {rankName}</span>
        </div>
        <div className="ps-diff" role="group" aria-label="Tingkat kesulitan">
            {ONI_DIFFICULTY_ORDER.map((key) => {
              const info = ONI_DIFFICULTIES[key];
              const active = difficulty === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={active ? "is-sel" : ""}
                  aria-pressed={active}
                  disabled={signedIn !== true || (run && !over)}
                  onClick={() => chooseDifficulty(key)}
                >
                  <i aria-hidden="true">{info.kanji}</i>
                  {info.label}
                </button>
              );
            })}
        </div>
        <p className="ps-diff__meta">
          HP Oni <b>{previewHp}</b> · <b>{difficultyInfo.timeMs / 1000} detik</b> per soal · Hadiah <b>×{formatRewardScale(difficultyInfo.rewardScale)}</b>
        </p>
        {signedIn === true && oniStats && (
          <div className="ps-onistats" aria-label="Rating Oni">
            <span className="ps-onistats__rating">
              <b>{oniStats.rating}</b>
              <i>{oniRatingTier(oniStats.rating).label}</i>
            </span>
            <div className="ps-onistats__acc">
              <span>
                Akurasi {difficultyInfo.label}{" "}
                <b>{formatOniAccuracy(oniStats.byDifficulty[difficulty].correct, oniStats.byDifficulty[difficulty].answered)}</b>
              </span>
            </div>
          </div>
        )}
        <div
          ref={arenaRef}
          className={`ps-duel pl-arena${signedIn !== true ? " is-locked" : ""}${run && !over ? " is-fight" : ""}${won ? " is-win" : ""}${lost ? " is-lose" : ""}${dmg?.crit ? " is-crit" : ""}${kenki >= 100 ? " is-ready" : ""}${slashOn ? " is-tebas" : ""}`}
          data-hit={hitKey}
          data-miss={missKey}
          onClick={() => {
            if (signedIn !== true) return;
            if (run && !over && kenki >= 100) unleash();
          }}
        >
          <TeraBackdrop />
          <div className="pl-hud">
            <div className="pl-side is-player">
              <span className="pl-tag">PEMAIN</span>
              <span className="pl-lives" role="img" aria-label={`${Math.max(0, hearts)} dari 3 lentera menyala`}>
                {[0, 1, 2].map((i) => (
                  <i key={i} className={i < hearts ? "is-on" : ""} aria-hidden="true" />
                ))}
              </span>
            </div>
            <span className="pl-crest" aria-hidden="true">祭</span>
            <div className="pl-side is-oni">
              <span className="pl-tag">ONI · LV {displayLevel}</span>
              <b>{rankKanji} {rankName}</b>
            </div>
          </div>
          <div className="pl-gauge">
            <div className="pl-gauge__meta">
              <span>HP Oni</span>
              <b>{shownBoss}<i> / {shownBossMax}</i></b>
            </div>
            <div
              className="pl-gauge__track"
              role="progressbar"
              aria-label="HP Oni"
              aria-valuemin={0}
              aria-valuemax={shownBossMax}
              aria-valuenow={Math.max(0, shownBoss)}
            >
              <i style={{ width: `${Math.max(0, Math.min(100, (shownBoss / shownBossMax) * 100))}%` }} />
            </div>
          </div>
          <div className="pl-stage">
            <OniSprite clip={oniClip} trigger={oniTrigger} className="pl-oni pl-oni-sprite" />
            {won && <span className="pl-seal is-win" aria-hidden="true">勝</span>}
            {lost && <span className="pl-seal is-lose" aria-hidden="true">敗</span>}
            {dmg && (
              <span key={dmg.id} className={`pl-dmg${dmg.crit ? " is-crit" : ""}${dmg.special ? " is-special" : ""}`}>
                {dmg.special ? `斬 -${dmg.amount}!` : `-${dmg.amount}${dmg.crit ? " CRIT!" : ""}`}
              </span>
            )}
            {/* Ledakan: percikan kecil tiap jawaban benar (merah membara saat combo,
                emas-putih penuh saat crit), ledakan besar saat Tebas / Oni tumbang. */}
            {hitRight && !slashOn && (
              <span
                key={`hb-${hitKey}`}
                className={`pl-fx ${won ? "pl-fx--boom" : `pl-fx--hit${hitTier >= 2 ? " is-combo" : ""}${hitTier >= 3 ? " is-crit" : ""}`}`}
                aria-hidden="true"
              >
                {FX_SPARKS}
              </span>
            )}
            {slashOn && (
              <span key={`sb-${specialKey}`} className="pl-fx pl-fx--boom" aria-hidden="true">
                {FX_SPARKS}
              </span>
            )}
          </div>
          {run && !over && kenki >= 100 && (
            <div className="pl-ready" role="status">
              <b>剣気 MAX</b>
              <span>Klik Oni / tekan Spasi untuk Tebas!</span>
            </div>
          )}
          {won && drop && (drop.failed || drop.tokens > 0 || drop.scrollXp > 0) && (
            <div
              key={drop.id}
              className={`pl-drop${drop.arcEnd ? " is-arc" : ""}${drop.failed ? " is-failed" : ""}`}
              role="status"
            >
              {drop.failed ? (
                <>
                  <span className="pl-drop__kicker">KLAIM BELUM BERHASIL</span>
                  <span className="pl-lock is-failed">
                    <span className="pl-lock__icon" aria-hidden="true">{LOCK_ICON}</span>
                    <span className="pl-lock__text">
                      <b>Hadiah belum masuk</b>
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span className="pl-drop__kicker">
                    {drop.arcEnd
                      ? `ARC ${Math.ceil(drop.level / ONI_ARC_SIZE)} CLEAR · HADIAH PASTI`
                      : "DROP KEBERUNTUNGAN"}
                  </span>
                  <span className="pl-drop__items">
                    {drop.scrollXp > 0 && (
                      <span className="pl-drop__item is-scroll">
                        <span className="pl-drop__art" aria-hidden="true"><XpScrollArt size="medium" /></span>
                        <span className="pl-drop__text">
                          <b>XP Scroll Sedang</b>
                          <i>+{drop.scrollXp} EXP Hadiah</i>
                        </span>
                      </span>
                    )}
                    {drop.tokens > 0 && (
                      <span className="pl-drop__item is-token">
                        <i className="pl-coin" aria-hidden="true" />
                        <span className="pl-drop__text">
                          <b>Token Gacha</b>
                          <i>×{drop.tokens} token</i>
                        </span>
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>
          )}
          <div className="pl-foot" aria-live="polite">
            <span className="pl-chip is-lv">Level {displayLevel}</span>
            {combo > 1 && <span className="pl-chip is-combo">Combo {combo}x · +{oniComboBonus(combo)}% EXP</span>}
            {run && !over && <span className="pl-turn">{kenki >= 100 ? "Tebas siap! Klik Oni / Spasi" : "Serang Oni!"}</span>}
          </div>
          {signedIn === false && (
            <div className="pl-gate" role="note">
              <span className="pl-gate__card">
                <span className="pl-gate__icon" aria-hidden="true">{LOCK_ICON}</span>
                <b>Login untuk main</b>
                <span className="pl-gate__cta">
                  <GoogleAuthButton variant="inline" inlineLabel="Login dengan Google" />
                </span>
              </span>
            </div>
          )}
        </div>
        {signedIn === true && (
          <>
        {run && !over && (
          <div className={`ps-kenki${kenki >= 100 ? " is-full" : ""}`}>
            <span className="ps-kenki__label"><b>剣気</b> KENKI</span>
            <div className="ps-kenki__track" role="progressbar" aria-label="Meter tebasan khusus" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(kenki)}>
              <i style={{ width: `${Math.max(0, Math.min(100, kenki))}%` }} />
            </div>
            <button
              type="button"
              className="ps-kenki__btn"
              disabled={kenki < 100}
              onClick={unleash}
            >
              斬 Tebas!
            </button>
          </div>
        )}
        {!run ? (
          <div className="ps-verdict is-intro">
            {oniDataError ? (
              <p className="ps-verdict__lead">Gagal memuat data Oni. Muat ulang halaman.</p>
            ) : !oniData ? (
              <p className="ps-verdict__lead">Memuat data Oni…</p>
            ) : poolEmpty ? (
              <>
                <p className="ps-verdict__lead">
                  <b>Kosakata Bab 1{unlockedBab > 1 ? `–${unlockedBab}` : ""}</b> sudah kamu jawab benar semua.
                </p>
                <p className="ps-verdict__next">
                  {allBabsUnlocked
                    ? "Semua kosakata dari bab yang tersedia sudah dikuasai. Pertahankan dengan mengulang pelajaran!"
                    : `Buka Bab ${nextBab} untuk mendapatkan daftar kosakata baru dan melanjutkan Oni Kanji.`}
                </p>
                {!allBabsUnlocked && (
                  <Link className="ps-go" href="/belajar">
                    Lanjut belajar Bab {nextBab} →
                  </Link>
                )}
              </>
            ) : (
              <>
                <p className="ps-verdict__lead">
                  <b>{rankName}</b> menunggu di Level {currentLevel} dari {totalLevels}.
                </p>
                <div className="ps-recap">
                  <span><b>{previewHp}</b> HP</span>
                  <span><b>+{oniXp(currentLevel, difficultyInfo.rewardScale)}–{oniXpWithCombo(currentLevel, ONI_COMBO_XP_CAP / ONI_COMBO_XP_STEP + 1, difficultyInfo.rewardScale)}</b> EXP / benar</span>
                  <span><b>3</b> nyawa</span>
                  <span><b>{freshCount}</b> kosakata sisa</span>
                </div>
                <button type="button" className="ps-go" onClick={() => start()}>Mulai bertarung</button>
              </>
            )}
          </div>
        ) : won ? (
          <div className="ps-verdict is-win">
            <p className="ps-verdict__kicker">鬼退治完了 · LEVEL CLEAR</p>
            <h4>
              {poolEmpty && allBabsUnlocked
                ? "Semua Oni Telah Dikalahkan!"
                : `Oni Level ${fightLevel} Dikalahkan!`}
            </h4>
            <div className="ps-recap">
              <span><b>+{earnedXp}</b> EXP</span>
              <span><b>{correct}</b> benar</span>
              <span><b>{hearts}</b> nyawa</span>
              {ratingResult && (
                <span className={ratingResult.delta >= 0 ? "is-up" : "is-down"}>
                  Rating <b>{ratingResult.delta >= 0 ? "+" : ""}{ratingResult.delta}</b> → <b>{ratingResult.rating}</b>
                </span>
              )}
            </div>
            {drop && (drop.failed || drop.tokens > 0 || drop.scrollXp > 0) && (
              <div
                className={`ps-drop${drop.arcEnd ? " is-arc" : ""}${drop.failed ? " is-failed" : ""}`}
                role="status"
              >
                {drop.failed ? (
                  <>
                    <span className="ps-drop__kicker">KLAIM BELUM BERHASIL</span>
                    <span className="ps-drop__lock is-failed">
                      <span className="ps-drop__lockicon" aria-hidden="true">{LOCK_ICON}</span>
                      <span className="ps-drop__locktext">
                        <b>Hadiah belum masuk</b>
                      </span>
                    </span>
                    <button type="button" className="ps-drop__retry" onClick={retryDropClaim}>
                      Coba klaim lagi
                    </button>
                  </>
                ) : (
                  <>
                    <span className="ps-drop__kicker">
                      {drop.arcEnd
                        ? `ARC ${Math.ceil(drop.level / ONI_ARC_SIZE)} SELESAI · HADIAH PASTI`
                        : "DROP KEBERUNTUNGAN"}
                    </span>
                    <span className="ps-drop__items">
                      {drop.scrollXp > 0 && (
                        <span className="ps-drop__item is-scroll">
                          <span className="ps-drop__art" aria-hidden="true"><XpScrollArt size="medium" /></span>
                          <span className="ps-drop__text">
                            <b>XP Scroll Sedang</b>
                            <i>+{drop.scrollXp} EXP Hadiah</i>
                          </span>
                        </span>
                      )}
                      {drop.tokens > 0 && (
                        <span className="ps-drop__item is-token">
                          <i className="pl-coin" aria-hidden="true" />
                          <span className="ps-drop__text">
                            <b>Token Gacha</b>
                            <i>×{drop.tokens} token</i>
                          </span>
                        </span>
                      )}
                    </span>
                  </>
                )}
              </div>
            )}
            {poolEmpty && !allBabsUnlocked ? (
              <>
                <p className="ps-verdict__next">
                  Kosakata yang tersedia sudah habis. Buka Bab {nextBab} untuk mendapatkan daftar kosakata baru dan lanjut ke level berikutnya.
                </p>
                <Link className="ps-go" href="/belajar">
                  Lanjut belajar Bab {nextBab} →
                </Link>
              </>
            ) : poolEmpty ? (
              <>
                <p className="ps-verdict__next">
                  Semua kosakata dari semua bab sudah kamu kuasai. Pertahankan dengan mengulang pelajaran!
                </p>
                <Link className="ps-go" href="/belajar">
                  Ulangi pelajaran →
                </Link>
              </>
            ) : maxed ? (
              <>
                <p className="ps-verdict__next">
                  Semua level yang tersedia sudah ditaklukkan. Masih ada {freshCount} kosakata sisa untuk mengulang Level {totalLevels}.
                </p>
                <button type="button" className="ps-go" onClick={() => start(fightLevel)}>
                  Ulangi Level {totalLevels}
                </button>
              </>
            ) : nextLevelUnlocked ? (
              <>
                <p className="ps-verdict__next">
                  Berikutnya: Level {fightLevel + 1} · {oniRank(fightLevel + 1)[0]} {oniRank(fightLevel + 1)[1]} ({oniScaledHp(fightLevel + 1, difficulty)} HP) · sisa {freshCount} kosakata
                </p>
                <button type="button" className="ps-go" onClick={() => start(fightLevel + 1)}>
                  Lanjut ke Level {fightLevel + 1} →
                </button>
              </>
            ) : (
              <>
                <p className="ps-verdict__next">
                  Kosakata yang tersedia sudah habis. Buka bab baru untuk mendapatkan kosakata baru.
                </p>
                <Link className="ps-go" href="/belajar">
                  Lanjut belajar →
                </Link>
              </>
            )}
          </div>
        ) : lost ? (
          <div className="ps-verdict is-lost">
            <p className="ps-verdict__kicker">敗北 · NYAWA HABIS</p>
            <h4>Oni Level {fightLevel} Terlalu Kuat</h4>
            <div className="ps-recap">
              <span><b>+{earnedXp}</b> EXP tetap didapat</span>
              <span><b>{correct}</b> benar</span>
              {ratingResult && (
                <span className={ratingResult.delta >= 0 ? "is-up" : "is-down"}>
                  Rating <b>{ratingResult.delta >= 0 ? "+" : ""}{ratingResult.delta}</b> → <b>{ratingResult.rating}</b>
                </span>
              )}
            </div>
            <p className="ps-verdict__next">Tenang, kamu tetap di Level {fightLevel}. Pulihkan nyawa dan hadapi Oni ini lagi.</p>
            <button type="button" className="ps-go" onClick={() => start(fightLevel)}>Coba lagi Level {fightLevel}</button>
          </div>
        ) : !quiz ? (
          <div className="ps-verdict is-intro">
            <p className="ps-verdict__lead">
              <b>Kosakata Bab 1{unlockedBab > 1 ? `–${unlockedBab}` : ""}</b> sudah habis kamu jawab benar semua.
            </p>
            <p className="ps-verdict__next">
              {allBabsUnlocked
                ? "Semua kosakata yang tersedia sudah dikuasai."
                : `Buka Bab ${nextBab} untuk mendapatkan daftar kosakata baru dan melanjutkan Oni Kanji.`}
            </p>
            {!allBabsUnlocked && (
              <Link className="ps-go" href="/belajar">
                Lanjut belajar Bab {nextBab} →
              </Link>
            )}
          </div>
        ) : (
          <div className="ps-quiz pl-quiz">
            <div className="ps-quiz__prompt pl-prompt">
              <span className="pl-prompt__ask">Cara baca kanji di lampion ini? · Bab {quiz.answer.bab}</span>
              <div className="pl-lamp">
                <i className="pl-lamp__ring" aria-hidden="true" />
                <strong
                  key={quiz.answer.key}
                  className={`pl-lamp__word is-len${Math.max(1, Math.min(6, quiz.answer.kanji.length))}`}
                >
                  {quiz.answer.kanji}
                </strong>
              </div>
            </div>
            <div className="ps-time pl-time">
              {picked === null && (
                <i
                  key={quiz.answer.key + hearts + boss}
                  style={{ animationDuration: `${difficultyInfo.timeMs}ms` }}
                />
              )}
            </div>
            <div className="ps-choices pl-choices">
              {quiz.options.map((word, idx) => (
                <button
                  key={word.key}
                  type="button"
                  onClick={() => answer(word.kana)}
                  className={picked === null ? "" : word.kana === quiz.answer.kana ? "is-right" : word.kana === picked ? "is-wrong" : ""}
                >
                  <kbd>{idx + 1}</kbd>
                  <span>{word.kana}</span>
                </button>
              ))}
            </div>
          </div>
        )}
          </>
        )}
      </section>

      {signedIn === true && (
      <section className="ps-panel ps-map-panel">
        <p className="ps-kicker">鬼道 · PERJALANAN ONI</p>
        <h3>Peta perjalanan</h3>
        <div className="ps-map-prog">
          <div className="ps-map-prog__bar">
            <i style={{ width: `${Math.round((Math.min(currentLevel - 1, totalLevels) / totalLevels) * 100)}%` }} />
          </div>
          <span><b>{Math.min(currentLevel - 1, totalLevels)}</b> / {totalLevels} oni</span>
        </div>
        <div className="ps-arcnav">
          <button type="button" aria-label="Arc sebelumnya" disabled={activeArc === 0} onClick={() => goArc(activeArc - 1)}>‹</button>
          <div className="ps-arcnav__mid">
            <b>ARC {activeArc + 1} <i>/ {totalArcs}</i></b>
            <span>Level {arcStart}–{arcEnd}</span>
          </div>
          <button type="button" aria-label="Arc berikutnya" disabled={activeArc === totalArcs - 1} onClick={() => goArc(activeArc + 1)}>›</button>
        </div>
        <div className="ps-arcdots" role="tablist" aria-label="Pilih arc">
          {Array.from({ length: totalArcs }, (_, i) => {
            const base = i * ONI_ARC_SIZE + 1;
            const arcLast = Math.min(totalLevels, base + ONI_ARC_SIZE - 1);
            const containsNow = currentLevel >= base && currentLevel <= arcLast;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={activeArc === i}
                aria-label={`Arc ${i + 1}`}
                className={`${activeArc === i ? "is-sel" : ""}${containsNow ? " is-now" : ""}${arcLast < currentLevel ? " is-done" : ""}`}
                onClick={() => goArc(i)}
              />
            );
          })}
        </div>
        <svg viewBox="0 0 600 258" className="plmap" role="group" aria-label={`Peta sungai lentera level ${arcStart} sampai ${arcEnd}`}>
          <circle className="plmap__moon" cx="556" cy="34" r="18" />
          <g className="plmap__stars" aria-hidden="true">
            <circle cx="40" cy="30" r="1.6" />
            <circle cx="118" cy="48" r="1.2" />
            <circle cx="196" cy="24" r="1.5" />
            <circle cx="300" cy="40" r="1.3" />
            <circle cx="388" cy="22" r="1.6" />
            <circle cx="470" cy="52" r="1.2" />
            <circle cx="220" cy="238" r="1.3" />
            <circle cx="512" cy="228" r="1.5" />
          </g>
          <polyline className="plmap__bank" points={lanternRiver(arcLevels)} />
          <polyline className="plmap__river" points={lanternRiver(arcLevels)} />
          {arcLevels.map((n) => {
            const p = lanternPos(n);
            const locked = n > currentLevel;
            const state = n < currentLevel ? "is-done" : n === currentLevel ? "is-now" : "";
            const bossNode = n % ONI_ARC_SIZE === 0;
            return (
              <g
                key={n}
                role="button"
                tabIndex={0}
                aria-label={`Level ${n}${locked ? ", terkunci" : n === currentLevel ? ", posisi sekarang" : n < currentLevel ? ", selesai" : ""}`}
                className={`plmap__lamp${state ? ` ${state}` : ""}${locked ? " is-locked" : ""}${bossNode ? " is-boss" : ""}${safeViewLevel === n ? " is-sel" : ""}`}
                onClick={() => setViewLevel(n)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setViewLevel(n);
                  }
                }}
              >
                <circle className="plmap__halo" cx={p.x} cy={p.y} r="30" />
                {state === "is-now" && (
                  <path
                    className="plmap__boat"
                    d={`M${p.x - 26} ${p.y + 36} Q${p.x} ${p.y + 48} ${p.x + 26} ${p.y + 36} L${p.x + 19} ${p.y + 42} Q${p.x} ${p.y + 48} ${p.x - 19} ${p.y + 42} Z`}
                  />
                )}
                {bossNode && (
                  <>
                    <path className="plmap__horn" d={`M${p.x - 10} ${p.y - 24} L${p.x - 17} ${p.y - 44} L${p.x - 2} ${p.y - 30} Z`} />
                    <path className="plmap__horn" d={`M${p.x + 10} ${p.y - 24} L${p.x + 17} ${p.y - 44} L${p.x + 2} ${p.y - 30} Z`} />
                  </>
                )}
                <line className="plmap__tassel" x1={p.x} x2={p.x} y1={p.y + 20} y2={p.y + 30} />
                <rect className="plmap__cap" x={p.x - 9} y={p.y - 25} width="18" height="6" rx="2" />
                <rect className="plmap__body" x={p.x - 15} y={p.y - 19} width="30" height="38" rx="14" />
                <path className="plmap__rib" d={`M${p.x - 7} ${p.y - 16} Q${p.x - 12} ${p.y} ${p.x - 7} ${p.y + 16}`} />
                <path className="plmap__rib" d={`M${p.x + 7} ${p.y - 16} Q${p.x + 12} ${p.y} ${p.x + 7} ${p.y + 16}`} />
                <rect className="plmap__base" x={p.x - 9} y={p.y + 19} width="18" height="5" rx="2" />
                <text className="plmap__num" x={p.x} y={p.y + 5}>{locked ? "·" : state === "is-done" ? "✓" : n === currentLevel ? "鬼" : n}</text>
                {state === "is-now" && (
                  <text className="plmap__tag" x={p.x} y={p.y + 56}>KAMU</text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="ps-legend" aria-hidden="true">
          <span><i className="is-done" />Selesai</span>
          <span><i className="is-now" />Sekarang</span>
          <span><i />Terkunci</span>
        </div>
        <div className={`ps-mapcard${viewNow ? " is-now" : viewDone ? " is-done" : " is-locked"}`}>
          <div className="ps-mapcard__head">
            <span className="ps-mapcard__crest" aria-hidden="true">{viewKanji}</span>
            <div className="ps-mapcard__title">
              <b>Level {safeViewLevel}</b>
              <span>{viewName}</span>
            </div>
            <span className={`ps-mapcard__state${viewDone ? " is-done" : viewNow ? " is-now" : " is-locked"}`}>
              {viewDone ? "Selesai" : viewNow ? "Sekarang" : "Terkunci"}
            </span>
          </div>
          <p className="ps-mapcard__bab">
            {oniData
              ? `Kosakata Bab 1${unlockedBab > 1 ? `–${unlockedBab}` : ""} · ${unlockedWords.length} kata · ${freshCount} sisa`
              : "Memuat kosakata…"}
          </p>
          <div className="ps-mapcard__stats">
            <span><b>{oniScaledHp(safeViewLevel, difficulty)}</b> HP</span>
            <span><b>+{oniXp(safeViewLevel, difficultyInfo.rewardScale)}</b> EXP</span>
            <span><b>±{ONI_WORDS_PER_LEVEL}</b> kata / level</span>
          </div>
          {viewNow ? (
            canFight ? (
              <button
                type="button"
                className="ps-go ps-mapcard__go"
                disabled={fightingNow}
                onClick={() => start(safeViewLevel)}
              >
                {fightingNow ? "Sedang bertarung…" : `Tantang Oni Level ${safeViewLevel}`}
              </button>
            ) : (
              <Link className="ps-go ps-mapcard__go" href="/belajar">
                {allBabsUnlocked ? "Ulangi pelajaran →" : `Lanjut belajar Bab ${nextBab} →`}
              </Link>
            )
          ) : (
            <p className="ps-mapnote">
              {viewLocked
                ? `Terkunci — capai Level ${Math.max(1, safeViewLevel - 1)} dulu untuk membuka Level ${safeViewLevel}.`
                : `Oni Level ${safeViewLevel} sudah ditaklukkan.`}
            </p>
          )}
        </div>
      </section>
      )}

      {signedIn === true && (
        <>
          <InFeedAd slot={1} className="ps-ad" />
          <section className="ps-panel ps-rank-panel">
          <p className="ps-kicker">鬼位 · PERINGKAT ONI</p>
          <h3>Papan peringkat</h3>
          {leaderboardError ? (
            <p className="ps-rank-empty">Peringkat belum tersedia.</p>
          ) : !oniLeaderboard ? (
            <p className="ps-rank-empty">Memuat peringkat…</p>
          ) : oniLeaderboard.entries.length === 0 ? (
            <p className="ps-rank-empty">Belum ada peringkat.</p>
          ) : (
            <>
              <ol className="ps-rank-list" ref={rankListRef}>
                {oniLeaderboard.entries.map((entry) => (
                  <li key={entry.id} data-player-key={entry.id}>
                    <OniRankRow
                      entry={entry}
                      isMe={oniLeaderboard.me?.rank === entry.rank}
                    />
                  </li>
                ))}
              </ol>
              {oniLeaderboard.me &&
                !oniLeaderboard.entries.some(
                  (entry) => entry.rank === oniLeaderboard.me!.rank
                ) && (
                  <div className="ps-rank-me">
                    <span className="ps-rank-me__label">Posisi kamu</span>
                    <OniRankRow entry={oniLeaderboard.me} isMe />
                  </div>
                )}
            </>
          )}
          </section>
        </>
      )}

    </div>
  );
}
