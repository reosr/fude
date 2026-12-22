"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { awardXpOnce, VOCAB_PRACTICE_XP, type LevelInfo } from "@/lib/gamification";
import "./profil-screen.css";
const Aura = dynamic(() => import("./Aura"), { ssr: false });
const OniBattleFx = dynamic(() => import("@/components/OniBattleFx"), { ssr: false });

type Skill = { kanji: string; short: string; label: string; desc: string; value: number; max: number };

type BabVocabJson = { bab: number; vocab?: { kanji?: string; kana?: string }[] };
type BabIndexEntry = { bab: number; title?: string };
type VocabWord = { key: string; kanji: string; kana: string; bab: number };
type DuelQuestion = { options: VocabWord[]; answer: VocabWord };

const KANJI_RE = /[\u4e00-\u9fff]/;
const BAD_VOCAB_RE = /[～\s（）()・、。]/;

// Kumpulan kosakata per bab dari data Minna no Nihongo (hanya kata berkanji).
const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// Ambil soal dari kosakata bab yang sudah terbuka, tanpa mengulang yang sudah benar.
const makeQuestion = (answered: Set<string>, unlockedBab: number, words: VocabWord[]): DuelQuestion | null => {
  const unlocked = words.filter((w) => w.bab <= unlockedBab);
  const fresh = unlocked.filter((w) => !answered.has(w.key));
  if (fresh.length === 0) return null;
  const answer = fresh[Math.floor(Math.random() * fresh.length)];
  const seenKana = new Set([answer.kana]);
  const pool: VocabWord[] = [];
  for (const w of unlocked) {
    if (seenKana.has(w.kana)) continue;
    seenKana.add(w.kana);
    pool.push(w);
  }
  if (pool.length < 3) {
    for (const w of words) {
      if (seenKana.has(w.kana)) continue;
      seenKana.add(w.kana);
      pool.push(w);
      if (pool.length >= 3) break;
    }
  }
  return { options: shuffle([answer, ...shuffle(pool).slice(0, 3)]), answer };
};

const pct = (s: Skill) => (s.max > 0 ? Math.round(Math.min(1, s.value / s.max) * 100) : 0);
// urutannya sama dengan daftar keahlian
const ROUTES = ["/belajar", "/jlpt", "/irodori", "/ungkapan-praktis", "/baca", "/flashcard"];

// Level duel Oni Kanji: tiap level = 1 bab, makin tinggi HP Oni dan EXP belajar makin besar.
const ONI_LEVEL_KEY = "fude_oni_level";
const ONI_ANSWERED_KEY = "fude_oni_answered_v1";
const ONI_MAX_LEVEL = 50;
const ONI_ARC_SIZE = 10;
const ONI_ARC_COUNT = Math.ceil(ONI_MAX_LEVEL / ONI_ARC_SIZE);
const oniHp = (level: number) => 100 + (Math.max(1, level) - 1) * 50;
const oniXp = (level: number) => VOCAB_PRACTICE_XP + (Math.max(1, level) - 1) * 5;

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

// Gelar Oni per 10 level: [kanji, nama].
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
];
const oniRank = (level: number) => ONI_RANKS[Math.min(ONI_RANKS.length - 1, Math.floor((Math.max(1, level) - 1) / 10))];

// Posisi node peta: 2 baris x 5 node per arc (10 level), jalur berkelok.
const arcNodePos = (level: number) => {
  const idx = (level - 1) % ONI_ARC_SIZE;
  const row = Math.floor(idx / 5);
  const col = idx % 5;
  return { x: 60 + (row === 1 ? 4 - col : col) * 120, y: row === 0 ? 62 : 172 };
};

const readOniLevel = () => {
  if (typeof window === "undefined") return 1;
  try {
    const n = Number(window.localStorage.getItem(ONI_LEVEL_KEY));
    return Number.isFinite(n) && n >= 1 ? Math.min(ONI_MAX_LEVEL, Math.floor(n)) : 1;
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

  const babTitles = oniData?.babIndex ?? [];
  const babTitle = (bab: number) => babTitles.find((b) => b.bab === bab)?.title ?? `Bab ${bab}`;

  // Bab yang sudah terbuka: bab yang sedang dipelajari + bab sebelumnya.
  const unlockedBab = Math.min(ONI_MAX_LEVEL, Math.max(1, completed + 1));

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
  const [missKey, setMissKey] = useState(0);
  const [specialKey, setSpecialKey] = useState(0);
  const [kenki, setKenki] = useState(0);
  const [dmg, setDmg] = useState<{ id: number; amount: number; crit: boolean; special?: boolean } | null>(null);
  const won = run && boss <= 0;
  const lost = run && boss > 0 && hearts <= 0;
  const over = won || lost;
  const maxed = won && fightLevel >= ONI_MAX_LEVEL;
  const levelLocked = oniLevel > unlockedBab;
  const poolEmpty = vocabWords.length === 0 || !vocabWords.some((w) => w.bab <= unlockedBab && !answered.has(w.key));
  const canFight = !levelLocked && !poolEmpty;

  const pick = (i: number) => {
    setSel(i);
    // putar lewat jalan terpendek supaya pilihan naik ke puncak orbit
    setTurn((t) => t + ((((-i * 60 - t) % 360) + 540) % 360) - 180);
  };

  const advanceOni = () => {
    if (fightLevel >= ONI_MAX_LEVEL) return;
    const nextLevel = fightLevel + 1;
    // Level berikutnya = bab berikutnya; hanya terbuka bila bab itu sudah terbuka.
    if (nextLevel > unlockedBab) return;
    setOniLevel(nextLevel);
    writeOniLevel(nextLevel);
    setViewLevel(nextLevel);
    setArc(Math.floor((nextLevel - 1) / ONI_ARC_SIZE));
  };

  // Bila level tersimpan melampaui bab yang sudah terbuka, turunkan ke level terjauh yang sah.
  useEffect(() => {
    if (run || oniLevel <= unlockedBab) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOniLevel(unlockedBab);
    writeOniLevel(unlockedBab);
    setViewLevel(unlockedBab);
    setArc(Math.floor((unlockedBab - 1) / ONI_ARC_SIZE));
  }, [run, oniLevel, unlockedBab]);

  const answer = (reading: string) => {
    if (!run || picked !== null || over || !quiz) return;
    setPicked(reading);
    if (reading !== quiz.answer.kana) {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      setCombo(0);
      setKenki((k) => Math.max(0, k - 25));
      setMissKey((k) => k + 1);
      return;
    }
    const damage = 20 + combo * 5;
    const crit = combo + 1 >= 4;
    const nextBoss = Math.max(0, boss - damage);
    setBoss(nextBoss);
    setCombo((c) => c + 1);
    setCorrect((c) => c + 1);
    setKenki((k) => Math.min(100, k + (crit ? 50 : 34)));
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
    const gained = oniXp(fightLevel);
    setEarnedXp((x) => x + gained);
    // EXP dari menjawab benar masuk ke EXP belajar dan naik seiring level game.
    const day = new Date().toLocaleDateString("sv-SE");
    const rewardId =
      fightLevel === 1
        ? `duel:${day}:${quiz.answer.key}`
        : `duel:${day}:${quiz.answer.key}:lv${fightLevel}`;
    awardXpOnce(rewardId, gained);
    if (nextBoss <= 0) advanceOni();
  };

  // Waktu habis dihitung salah; setelah menjawab, soal berganti sendiri.
  useEffect(() => {
    if (!run || over || !quiz) return;
    const id = window.setTimeout(
      () => {
        if (picked === null) {
          setPicked("");
          const nextHearts = Math.max(0, hearts - 1);
          setHearts(nextHearts);
          setCombo(0);
          setKenki((k) => Math.max(0, k - 25));
          setMissKey((k) => k + 1);
        } else {
          setQuiz(makeQuestion(answered, unlockedBab, vocabWords));
          setPicked(null);
        }
      },
      picked === null ? 7000 : 1100
    );
    return () => window.clearTimeout(id);
  }, [run, over, picked, quiz, hearts, answered, unlockedBab, vocabWords]);

  const start = (lvl = oniLevel) => {
    if (lvl > unlockedBab) return;
    if (vocabWords.length === 0) return;
    const nextQuiz = makeQuestion(answered, unlockedBab, vocabWords);
    if (!nextQuiz) {
      setQuiz(null);
      setRun(false);
      return;
    }
    const hp = oniHp(lvl);
    setFightLevel(lvl);
    setRun(true);
    setBoss(hp);
    setBossMax(hp);
    setHearts(3);
    setCombo(0);
    setCorrect(0);
    setEarnedXp(0);
    setKenki(0);
    setDmg(null);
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
    setSpecialKey((k) => k + 1);
    setDmg({ id: Date.now() + Math.random(), amount: Math.min(damage, boss), crit: true, special: true });
    if (nextBoss <= 0) advanceOni();
  };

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
    const clamped = Math.max(0, Math.min(ONI_ARC_COUNT - 1, nextArc));
    const first = clamped * ONI_ARC_SIZE + 1;
    const last = Math.min(ONI_MAX_LEVEL, first + ONI_ARC_SIZE - 1);
    setArc(clamped);
    setViewLevel(oniLevel >= first && oniLevel <= last ? oniLevel : first);
  };

  const s = skills[sel];
  const displayLevel = run ? fightLevel : oniLevel;
  const [rankKanji, rankName] = oniRank(displayLevel);
  const arcStart = arc * ONI_ARC_SIZE + 1;
  const arcEnd = Math.min(ONI_MAX_LEVEL, arcStart + ONI_ARC_SIZE - 1);
  const arcLevels = Array.from({ length: arcEnd - arcStart + 1 }, (_, i) => arcStart + i);
  const [viewKanji, viewName] = oniRank(viewLevel);
  const viewDone = viewLevel < oniLevel;
  const viewNow = viewLevel === oniLevel;
  const viewLocked = viewLevel > unlockedBab;
  const fightingNow = run && !over;
  const progressLevels = arcLevels.filter((n) => n < oniLevel);
  const nextLevelUnlocked = fightLevel < unlockedBab;
  const maxBab = unlockedBab >= ONI_MAX_LEVEL;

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
        <p className="ps-kicker">鬼退治 · LATIHAN</p>
        <h3>Lawan Oni Kanji</h3>
        <div className="ps-battle__top">
          <span className="ps-stagechip">LEVEL {displayLevel} <i>/ {ONI_MAX_LEVEL}</i></span>
          <span className="ps-bossname"><b>{rankKanji}</b> {rankName}</span>
        </div>
        <div
          className={`ps-duel${run && !over ? " is-fight" : ""}${won ? " is-win" : ""}${lost ? " is-lose" : ""}${dmg?.crit ? " is-crit" : ""}${kenki >= 100 ? " is-ready" : ""}`}
          data-hit={hitKey}
          data-miss={missKey}
          onClick={() => {
            if (run && !over && kenki >= 100) unleash();
          }}
        >
          <OniBattleFx
            className="ps-duel__fx"
            level={displayLevel}
            hp={bossMax > 0 ? Math.max(0, boss) / bossMax : 0}
            combo={combo}
            hitKey={hitKey}
            missKey={missKey}
            specialKey={specialKey}
            result={!run ? "idle" : won ? "win" : lost ? "lose" : "fight"}
          />
          <div className="ps-duel__hud">
            <div className="ps-duel__fighter is-player">
              <span className="ps-duel__tag">PEMAIN</span>
              <span className="ps-hearts" role="img" aria-label={`${Math.max(0, hearts)} dari 3 nyawa`}>
                {[0, 1, 2].map((i) => (
                  <i key={i} className={i < hearts ? "is-on" : ""} aria-hidden="true">♥</i>
                ))}
              </span>
            </div>
            <span className="ps-duel__vs" aria-hidden="true">VS</span>
            <div className="ps-duel__fighter is-oni">
              <span className="ps-duel__tag">ONI · LV {displayLevel}</span>
              <b>{rankKanji} {rankName}</b>
            </div>
          </div>
          <div className="ps-hpbar ps-duel__hp">
            <div className="ps-hpbar__head">
              <span>HP Oni</span>
              <b>{Math.max(0, boss)} / {bossMax}</b>
            </div>
            <div className="ps-hp">
              <i style={{ width: `${Math.max(0, Math.min(100, (boss / bossMax) * 100))}%` }} />
            </div>
          </div>
          <div className="ps-duel__field" key={`${hitKey}-${missKey}-${specialKey}`}>
            <div className="ps-duel__seal is-player" aria-hidden="true"><span>旅</span></div>
            <div className={`ps-duel__oni${picked !== null && quiz && picked !== quiz.answer.kana ? " is-miss" : hitKey > 0 && boss < bossMax && picked !== null && quiz && picked === quiz.answer.kana ? " is-hit" : ""}${won ? " is-win" : ""}`} aria-hidden="true">
              {boss > 0 ? "鬼" : "勝"}
            </div>
            {dmg && (
              <span key={dmg.id} className={`ps-duel__dmg${dmg.crit ? " is-crit" : ""}${dmg.special ? " is-special" : ""}`}>
                {dmg.special ? `斬 -${dmg.amount}!` : `-${dmg.amount}${dmg.crit ? " CRIT!" : ""}`}
              </span>
            )}
            <span className="ps-duel__lv" aria-hidden="true">LV {displayLevel}</span>
          </div>
          {run && !over && kenki >= 100 && (
            <div className="ps-duel__ready" role="status">
              <b>剣気 MAX</b>
              <span>Klik Oni / tekan Spasi untuk Tebas!</span>
            </div>
          )}
          <div className="ps-duel__status" aria-live="polite">
            <span className="ps-badge is-level">Level {displayLevel}</span>
            {combo > 1 && <span className="ps-badge is-combo">Combo {combo}x</span>}
            {run && !over && <span className="ps-duel__turn">{kenki >= 100 ? "Tebas siap! Klik Oni / Spasi" : "Serang Oni!"}</span>}
          </div>
        </div>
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
                  <b>Kanji {unlockedBab === 1 ? "Bab 1" : `Bab 1–${unlockedBab}`}</b> sudah kamu jawab benar semua.
                </p>
                <p className="ps-verdict__next">
                  {maxBab
                    ? "Semua kosakata dari bab yang tersedia sudah dikuasai. Pertahankan dengan mengulang pelajaran!"
                    : `Lanjutkan belajar Bab ${unlockedBab + 1} untuk membuka Level ${unlockedBab + 1} dan kanji-kanji baru.`}
                </p>
                {!maxBab && (
                  <Link className="ps-go" href="/belajar">
                    Lanjut belajar Bab {unlockedBab + 1} →
                  </Link>
                )}
                <p className="ps-hint">Kanji yang sudah dijawab benar tidak akan muncul lagi di duel.</p>
              </>
            ) : (
              <>
                <p className="ps-verdict__lead">
                  <b>{rankName}</b> menunggu di Level {oniLevel} · Bab {oniLevel}: {babTitle(oniLevel)}.
                </p>
                <div className="ps-recap">
                  <span><b>{oniHp(oniLevel)}</b> HP</span>
                  <span><b>+{oniXp(oniLevel)}</b> EXP / benar</span>
                  <span><b>3</b> nyawa</span>
                </div>
                <button type="button" className="ps-go" onClick={() => start()}>Mulai bertarung</button>
                <p className="ps-hint">
                  Tebak cara baca kanji (hiragana) dari kosakata bab yang sudah terbuka. Kanji yang sudah benar tidak diulang. Isi meter 剣気 lalu tekan Spasi / tombol Tebas untuk serangan besar. Kalah tidak menurunkan level.
                </p>
              </>
            )}
          </div>
        ) : won ? (
          <div className="ps-verdict is-win">
            <p className="ps-verdict__kicker">鬼退治完了 · LEVEL CLEAR</p>
            <h4>{maxed ? "Semua Oni Telah Dikalahkan!" : `Oni Level ${fightLevel} Dikalahkan!`}</h4>
            <div className="ps-recap">
              <span><b>+{earnedXp}</b> EXP</span>
              <span><b>{correct}</b> benar</span>
              <span><b>{hearts}</b> nyawa</span>
            </div>
            {maxed ? (
              <button type="button" className="ps-go" onClick={() => start(fightLevel)}>
                Ulangi Level {ONI_MAX_LEVEL}
              </button>
            ) : nextLevelUnlocked ? (
              <>
                <p className="ps-verdict__next">
                  Berikutnya: Level {fightLevel + 1} · {oniRank(fightLevel + 1)[0]} {oniRank(fightLevel + 1)[1]} ({oniHp(fightLevel + 1)} HP) — Bab {fightLevel + 1}: {babTitle(fightLevel + 1)}
                </p>
                <button type="button" className="ps-go" onClick={() => start(fightLevel + 1)}>
                  Lanjut ke Level {fightLevel + 1} →
                </button>
              </>
            ) : (
              <>
                <p className="ps-verdict__next">
                  Bab {fightLevel + 1} belum terbuka. Selesaikan Bab {fightLevel} di menu Belajar untuk membuka Level {fightLevel + 1}.
                </p>
                <Link className="ps-go" href="/belajar">
                  Lanjut belajar Bab {fightLevel} →
                </Link>
                {!poolEmpty && (
                  <button type="button" className="ps-go is-ghost" onClick={() => start(fightLevel)}>
                    Ulangi Level {fightLevel}
                  </button>
                )}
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
            </div>
            <p className="ps-verdict__next">Tenang, kamu tetap di Level {fightLevel}. Pulihkan nyawa dan hadapi Oni ini lagi.</p>
            <button type="button" className="ps-go" onClick={() => start(fightLevel)}>Coba lagi Level {fightLevel}</button>
          </div>
        ) : !quiz ? (
          <div className="ps-verdict is-intro">
            <p className="ps-verdict__lead">
              <b>Kanji {unlockedBab === 1 ? "Bab 1" : `Bab 1–${unlockedBab}`}</b> sudah habis kamu jawab benar semua.
            </p>
            <p className="ps-verdict__next">
              {maxBab
                ? "Semua kosakata yang tersedia sudah dikuasai."
                : `Lanjutkan belajar Bab ${unlockedBab + 1} untuk membuka Level ${unlockedBab + 1} dan kanji-kanji baru.`}
            </p>
            {!maxBab && (
              <Link className="ps-go" href="/belajar">
                Lanjut belajar Bab {unlockedBab + 1} →
              </Link>
            )}
          </div>
        ) : (
          <div className="ps-quiz">
            <div className="ps-quiz__prompt">
              <span>Cara baca kanji ini? · Bab {quiz.answer.bab}</span>
              <strong key={quiz.answer.key}>{quiz.answer.kanji}</strong>
            </div>
            <div className="ps-time">{picked === null && <i key={quiz.answer.key + hearts + boss} />}</div>
            <div className="ps-choices">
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
      </section>

      <section className="ps-panel ps-map-panel">
        <p className="ps-kicker">鬼道 · PERJALANAN ONI</p>
        <h3>Peta perjalanan</h3>
        <div className="ps-arcnav">
          <button type="button" aria-label="Arc sebelumnya" disabled={arc === 0} onClick={() => goArc(arc - 1)}>‹</button>
          <div className="ps-arcnav__mid">
            <b>ARC {arc + 1} <i>/ {ONI_ARC_COUNT}</i></b>
            <span>Level {arcStart}–{arcEnd}</span>
          </div>
          <button type="button" aria-label="Arc berikutnya" disabled={arc === ONI_ARC_COUNT - 1} onClick={() => goArc(arc + 1)}>›</button>
        </div>
        <div className="ps-arcdots" role="tablist" aria-label="Pilih arc">
          {Array.from({ length: ONI_ARC_COUNT }, (_, i) => {
            const base = i * ONI_ARC_SIZE + 1;
            const containsNow = oniLevel >= base && oniLevel <= Math.min(ONI_MAX_LEVEL, base + ONI_ARC_SIZE - 1);
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={arc === i}
                aria-label={`Arc ${i + 1}`}
                className={`${arc === i ? "is-sel" : ""}${containsNow ? " is-now" : ""}${Math.min(ONI_MAX_LEVEL, (i + 1) * ONI_ARC_SIZE) < oniLevel ? " is-done" : ""}`}
                onClick={() => goArc(i)}
              />
            );
          })}
        </div>
        <svg viewBox="0 0 600 234" className="ps-map">
          <polyline points={arcLevels.map((n) => { const p = arcNodePos(n); return `${p.x},${p.y}`; }).join(" ")} />
          {progressLevels.length > 1 && (
            <polyline
              className="ps-map__done"
              points={progressLevels.map((n) => { const p = arcNodePos(n); return `${p.x},${p.y}`; }).join(" ")}
            />
          )}
          {arcLevels.includes(oniLevel) && (() => {
            const p = arcNodePos(oniLevel);
            return <circle className="ps-map__walker" cx={p.x} cy={p.y} r={35} />;
          })()}
          {arcLevels.map((n) => {
            const p = arcNodePos(n);
            const locked = n > unlockedBab;
            const state = n < oniLevel ? "is-done" : n === oniLevel ? "is-now" : "";
            const bossNode = n % ONI_ARC_SIZE === 0;
            return (
              <g
                key={n}
                role="button"
                tabIndex={0}
                aria-label={`Level ${n}${locked ? ", terkunci" : n === oniLevel ? ", posisi sekarang" : n < oniLevel ? ", selesai" : ""}`}
                className={`${state}${locked ? " is-locked" : ""}${bossNode ? " is-boss" : ""}${viewLevel === n ? " is-sel" : ""}`}
                onClick={() => setViewLevel(n)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setViewLevel(n);
                  }
                }}
              >
                {bossNode && <circle className="ps-map__aura" cx={p.x} cy={p.y} r={35} />}
                <circle cx={p.x} cy={p.y} r={bossNode ? 28 : 24} />
                <text x={p.x} y={p.y + 6}>{locked ? "·" : state === "is-done" ? "✓" : n === oniLevel ? "鬼" : n}</text>
              </g>
            );
          })}
        </svg>
        <div className="ps-legend" aria-hidden="true">
          <span><i className="is-done" />Selesai</span>
          <span><i className="is-now" />Sekarang</span>
          <span><i />Terkunci</span>
        </div>
        <div className="ps-mapcard">
          <div className="ps-mapcard__head">
            <b>Level {viewLevel}</b>
            <span><i>{viewKanji}</i> {viewName}</span>
          </div>
          <p className="ps-mapcard__bab">Bab {viewLevel} · {babTitle(viewLevel)}</p>
          <div className="ps-mapcard__stats">
            <span><b>{oniHp(viewLevel)}</b> HP</span>
            <span><b>+{oniXp(viewLevel)}</b> EXP</span>
            <span className={`ps-mapcard__state${viewDone ? " is-done" : viewNow ? " is-now" : " is-locked"}`}>
              {viewDone ? "Selesai" : viewNow ? "Sekarang" : "Terkunci"}
            </span>
          </div>
          {viewNow ? (
            canFight ? (
              <button
                type="button"
                className="ps-go ps-mapcard__go"
                disabled={fightingNow}
                onClick={() => start(viewLevel)}
              >
                {fightingNow ? "Sedang bertarung…" : `Tantang Oni Level ${viewLevel}`}
              </button>
            ) : (
              <Link className="ps-go ps-mapcard__go" href="/belajar">
                Lanjut belajar Bab {maxBab ? ONI_MAX_LEVEL : unlockedBab + 1} →
              </Link>
            )
          ) : (
            <p className="ps-mapnote">
              {viewLocked
                ? `Terkunci — selesaikan Bab ${Math.max(1, viewLevel - 1)} dulu untuk membuka Bab ${viewLevel}.`
                : `Oni Level ${viewLevel} sudah ditaklukkan.`}
            </p>
          )}
        </div>
      </section>

    </div>
  );
}
