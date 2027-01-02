"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ArrowRight, Check, Lightbulb, Lock, RotateCcw, X } from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useGuestLoginRequired } from "@/components/useGuestLoginRequired";
import { getN3Progress, getProgress } from "@/lib/progress";
import {
  FUDE_CLOUD_SYNCED_EVENT,
  FUDE_LOCAL_DATA_CHANGED_EVENT,
} from "@/lib/supabase/events";
import {
  alternateAnswers,
  clearPracticeSession,
  diagnoseAnswerIssues,
  gradeTranslationAnswer,
  parsePracticeSession,
  readGuestHintState,
  readPracticeSession,
  todayJakartaDate,
  TRANSLATION_HINT_DAILY_LIMIT,
  validatePracticeSession,
  writeGuestHintState,
  writePracticeSession,
  type HintQuota,
  type TranslationPracticeAttempt,
  type TranslationPracticeBank,
  type TranslationPracticeBankSummary,
  type TranslationPracticeQuestion,
  type TranslationPracticeSession,
} from "@/lib/translation-practice";
import { buildKanjiReadingMap, type ImeEntry } from "@/lib/japanese-ime";
import JapaneseInput, {
  type JapaneseInputHandle,
} from "./JapaneseInput";

type HintMode = "server" | "guest";

type BankListResponse = {
  ok?: boolean;
  banks?: TranslationPracticeBankSummary[];
};

type BankResponse = {
  ok?: boolean;
  bank?: TranslationPracticeBank;
};

type HintResponse = {
  ok?: boolean;
  authenticated?: boolean;
  granted?: boolean;
  alreadyUsed?: boolean;
  exhausted?: boolean;
  limit?: number;
  used?: number;
  remaining?: number;
};

type VocabResponse = {
  ok?: boolean;
  entries?: ImeEntry[];
};

type ImeDictionaryResponse = {
  ok?: boolean;
  vocab?: Array<[string, string]>;
  katakana?: string[];
  verbs?: Array<[string, string, string]>;
};

let imeDictionaryPromise: Promise<ImeEntry[]> | null = null;

function loadImeDictionary(): Promise<ImeEntry[]> {
  if (!imeDictionaryPromise) {
    imeDictionaryPromise = fetch("/api/translation-practice/ime-dictionary?v=2", {
      cache: "no-cache",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Kamus IME gagal dimuat");
        return (await response.json()) as ImeDictionaryResponse;
      })
      .then((data) => {
        if (!data.ok) return [];
        const list: ImeEntry[] = [];
        for (const pair of data.vocab ?? []) {
          if (Array.isArray(pair) && pair.length >= 2) {
            list.push({ kanji: pair[0], kana: pair[1], meaning: "" });
          }
        }
        for (const word of data.katakana ?? []) {
          if (word) list.push({ kanji: word, kana: word, meaning: "" });
        }
        for (const verb of data.verbs ?? []) {
          if (!Array.isArray(verb) || verb.length < 3) continue;
          const [kanji, kana, type] = verb;
          if (!kanji || !kana || !type) continue;
          list.push({
            kanji,
            kana,
            meaning: "",
            baseVerb: { kanji, kana, type },
          });
        }
        return list;
      })
      .catch(() => {
        imeDictionaryPromise = null;
        return [];
      });
  }
  return imeDictionaryPromise;
}

type SessionResponse = {
  ok?: boolean;
  authenticated?: boolean;
  session?: TranslationPracticeSession | null;
  updatedAt?: number;
};

type BabResult = {
  correct: number;
  wrong: number;
  updatedAt: number;
};

type SessionSummariesResponse = {
  ok?: boolean;
  authenticated?: boolean;
  summaries?: Array<{
    bab?: unknown;
    correct?: unknown;
    wrong?: unknown;
    updatedAt?: unknown;
  }>;
};

function resultFromAttempts(
  attempts: TranslationPracticeAttempt[],
  updatedAt: number
): BabResult | null {
  if (attempts.length === 0) return null;
  const correct = attempts.filter((attempt) => attempt.correct).length;
  return { correct, wrong: attempts.length - correct, updatedAt };
}

function mergeBabResult(
  existing: BabResult | undefined,
  incoming: BabResult
): BabResult {
  if (!existing) return incoming;
  const existingTotal = existing.correct + existing.wrong;
  const incomingTotal = incoming.correct + incoming.wrong;
  if (incomingTotal !== existingTotal) {
    return incomingTotal > existingTotal ? incoming : existing;
  }
  return incoming.updatedAt >= existing.updatedAt ? incoming : existing;
}

const SYNC_DEBOUNCE_MS = 800;

function shuffleNumbers(items: number[]): number[] {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function shuffledOrder(count: number): number[] {
  return shuffleNumbers(Array.from({ length: count }, (_, index) => index));
}

function clampInt(value: unknown, fallback: number): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, Math.trunc(num)) : fallback;
}

function quotaFromPayload(data: HintResponse): HintQuota {
  const limit = clampInt(data.limit, TRANSLATION_HINT_DAILY_LIMIT);
  const used = Math.min(clampInt(data.used, 0), limit);
  const remaining = Math.min(
    clampInt(data.remaining, limit - used),
    limit - used
  );
  return { limit, used, remaining };
}

function guestQuota(): HintQuota {
  const state = readGuestHintState(todayJakartaDate());
  const used = Math.min(state.entries.length, TRANSLATION_HINT_DAILY_LIMIT);
  return {
    limit: TRANSLATION_HINT_DAILY_LIMIT,
    used,
    remaining: TRANSLATION_HINT_DAILY_LIMIT - used,
  };
}

function consumeGuestHint(questionId: string, level: number): boolean {
  const date = todayJakartaDate();
  const state = readGuestHintState(date);
  const key = questionId + ":" + level;
  if (state.entries.includes(key)) return true;
  if (state.entries.length >= TRANSLATION_HINT_DAILY_LIMIT) return false;
  state.entries.push(key);
  writeGuestHintState(state);
  return true;
}

export default function TranslationPractice() {
  const { isAdmin } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const [materialProgress, setMaterialProgress] = useState<{
    minna: number;
    n3: number;
  } | null>(null);
  const [banks, setBanks] = useState<TranslationPracticeBankSummary[] | null>(
    null
  );
  const [levelFilter, setLevelFilter] = useState<string | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [loadingBab, setLoadingBab] = useState<number | null>(null);
  const [bankFailed, setBankFailed] = useState(false);
  const [bank, setBank] = useState<TranslationPracticeBank | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [attempts, setAttempts] = useState<TranslationPracticeAttempt[]>([]);
  const [hintMode, setHintMode] = useState<HintMode | null>(null);
  const [quota, setQuota] = useState<HintQuota | null>(null);
  const [revealed, setRevealed] = useState<Record<string, number>>({});
  const [hintLoading, setHintLoading] = useState(false);
  const [hintFailed, setHintFailed] = useState(false);
  const [imeEntries, setImeEntries] = useState<ImeEntry[]>([]);
  const [dictionaryEntries, setDictionaryEntries] = useState<ImeEntry[]>([]);
  const [babResults, setBabResults] = useState<Record<number, BabResult>>({});
  const inputRef = useRef<JapaneseInputHandle | null>(null);
  const accountSyncRef = useRef(false);
  const syncTimersRef = useRef<
    Map<number, ReturnType<typeof setTimeout>>
  >(new Map());

  // Kamus IME umum (Minna, N3, katakana) dimuat terpisah dan di-cache browser.
  useEffect(() => {
    let cancelled = false;
    loadImeDictionary().then((list) => {
      if (!cancelled && list.length > 0) setDictionaryEntries(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Muat kuota hint harian: akun memakai server, guest memakai localStorage.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/translation-practice/hint", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as HintResponse;
        if (!response.ok || !data.ok) throw new Error("Status hint gagal");
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        if (data.authenticated) {
          setHintMode("server");
          setQuota(quotaFromPayload(data));
        } else {
          setHintMode("guest");
          setQuota(guestQuota());
        }
      })
      .catch(() => {
        if (cancelled) return;
        setHintMode("guest");
        setQuota(guestQuota());
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Progres materi dibaca ulang saat progres lokal atau hasil sinkronisasi cloud berubah.
  useEffect(() => {
    const sync = () =>
      setMaterialProgress({ minna: getProgress(), n3: getN3Progress() });
    sync();
    window.addEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, sync);
    window.addEventListener(FUDE_CLOUD_SYNCED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FUDE_LOCAL_DATA_CHANGED_EVENT, sync);
      window.removeEventListener(FUDE_CLOUD_SYNCED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isBabLocked = useCallback(
    (bab: number): boolean => {
      if (isAdmin) return false;
      // Tamu (atau status akun belum diketahui) hanya boleh membuka Bab 1.
      if (guestLoginRequired !== false) return bab >= 2;
      if (!materialProgress) return true;
      if (bab >= 51) {
        return !(
          materialProgress.minna > 50 &&
          bab - 50 <= materialProgress.n3
        );
      }
      return bab > materialProgress.minna;
    },
    [isAdmin, guestLoginRequired, materialProgress]
  );

  const startBab = useCallback(async (bab: number) => {
    setBankFailed(false);
    setLoadingBab(bab);
    try {
      const [response, vocabData, sessionData] = await Promise.all([
        fetch("/api/translation-practice?bab=" + bab, { cache: "no-store" }),
        fetch("/api/translation-practice/vocab?bab=" + bab, { cache: "no-store" })
          .then((res) => (res.ok ? (res.json() as Promise<VocabResponse>) : null))
          .catch(() => null),
        fetch("/api/translation-practice/session?bab=" + bab, {
          cache: "no-store",
        })
          .then((res) =>
            res.ok ? (res.json() as Promise<SessionResponse>) : null
          )
          .catch(() => null),
      ]);
      const data = (await response.json()) as BankResponse;
      if (!response.ok || !data.ok || !data.bank) {
        throw new Error("Bank soal gagal dimuat");
      }
      const loaded = data.bank;
      setImeEntries(
        vocabData && vocabData.ok && Array.isArray(vocabData.entries)
          ? vocabData.entries
          : []
      );

      accountSyncRef.current = Boolean(
        sessionData && sessionData.ok && sessionData.authenticated
      );
      const savedSession = readPracticeSession(loaded.bab);
      const localSession = savedSession
        ? validatePracticeSession(savedSession, loaded)
        : null;
      if (savedSession && !localSession) clearPracticeSession(loaded.bab);
      const serverRaw =
        sessionData && sessionData.ok && sessionData.authenticated
          ? parsePracticeSession(sessionData.session)
          : null;
      const serverSession = serverRaw
        ? validatePracticeSession(serverRaw, loaded)
        : null;
      const localAt = localSession?.updatedAt ?? -1;
      const serverAt = serverSession?.updatedAt ?? -1;
      const useServer =
        serverSession !== null &&
        (localSession === null || serverAt > localAt);
      const restored = useServer ? serverSession : localSession;
      const nextOrder = restored
        ? restored.order
        : shuffledOrder(loaded.questions.length);
      const alreadyAnswered =
        restored !== null &&
        restored.current < nextOrder.length &&
        restored.attempts.length === restored.current + 1;
      const nextCurrent = restored
        ? Math.min(
            restored.current + (alreadyAnswered ? 1 : 0),
            nextOrder.length
          )
        : 0;
      setBank(loaded);
      setOrder(nextOrder);
      setCurrent(nextCurrent);
      setInput(alreadyAnswered ? "" : restored?.input ?? "");
      setFeedback(null);
      setAttempts(restored?.attempts ?? []);
      setRevealed(restored?.revealed ?? {});
      setHintFailed(false);
    } catch {
      setBankFailed(true);
    } finally {
      setLoadingBab(null);
    }
  }, []);

  const requestList = useCallback(() => {
    let cancelled = false;
    fetch("/api/translation-practice", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as BankListResponse;
        if (!response.ok || !data.ok || !Array.isArray(data.banks)) {
          throw new Error("Daftar bab gagal dimuat");
        }
        return data.banks;
      })
      .then((list) => {
        if (cancelled) return;
        setBanks(list);
        setListFailed(false);
      })
      .catch(() => {
        if (cancelled) return;
        setBanks(null);
        setListFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => requestList(), [requestList]);

  // Ringkasan benar/salah tiap bab: sesi lokal dulu, lalu sesi akun bila ada.
  useEffect(() => {
    if (!banks) return;
    let cancelled = false;
    const local: Record<number, BabResult> = {};
    for (const item of banks) {
      const session = readPracticeSession(item.bab);
      if (!session) continue;
      const result = resultFromAttempts(
        session.attempts,
        session.updatedAt ?? 0
      );
      if (result) local[item.bab] = result;
    }
    if (Object.keys(local).length > 0) {
      queueMicrotask(() => {
        if (cancelled) return;
        setBabResults((previous) => {
          const next = { ...previous };
          for (const [babKey, result] of Object.entries(local)) {
            const bab = Number(babKey);
            next[bab] = mergeBabResult(next[bab], result);
          }
          return next;
        });
      });
    }

    fetch("/api/translation-practice/session", { cache: "no-store" })
      .then(async (response) =>
        response.ok ? ((await response.json()) as SessionSummariesResponse) : null
      )
      .then((data) => {
        if (cancelled || !data || !data.ok || data.authenticated !== true) {
          return;
        }
        const summaries = Array.isArray(data.summaries) ? data.summaries : [];
        setBabResults((previous) => {
          const next = { ...previous };
          for (const summary of summaries) {
            const bab = Number(summary.bab);
            const correct = Number(summary.correct);
            const wrong = Number(summary.wrong);
            if (
              !Number.isInteger(bab) ||
              !Number.isFinite(correct) ||
              !Number.isFinite(wrong) ||
              correct + wrong <= 0
            ) {
              continue;
            }
            const updatedAt = Number(summary.updatedAt);
            next[bab] = mergeBabResult(next[bab], {
              correct,
              wrong,
              updatedAt:
                Number.isFinite(updatedAt) && updatedAt >= 0 ? updatedAt : 0,
            });
          }
          return next;
        });
      })
      .catch(() => {
        // Gagal jaringan: ringkasan lokal tetap dipakai.
      });

    return () => {
      cancelled = true;
    };
  }, [banks]);

  // Tautan langsung ?bab= hanya dibuka bila bab tersebut memang sudah terbuka.
  const requestedBabRef = useRef(false);
  useEffect(() => {
    if (requestedBabRef.current) return;
    if (
      banks === null ||
      guestLoginRequired === null ||
      materialProgress === null
    ) {
      return;
    }
    requestedBabRef.current = true;
    const requested = Number(
      new URLSearchParams(window.location.search).get("bab")
    );
    if (
      Number.isInteger(requested) &&
      banks.some((item) => item.bab === requested) &&
      !isBabLocked(requested)
    ) {
      window.setTimeout(() => {
        void startBab(requested);
      }, 0);
    }
  }, [banks, guestLoginRequired, materialProgress, isBabLocked, startBab]);

  // Simpan progres per bab supaya reload melanjutkan sesi yang sama; akun
  // yang login juga mengunggahnya ke server (debounce, gagal tetap lokal).
  useEffect(() => {
    if (!bank || order.length === 0) return;
    const bab = bank.bab;
    const snapshot = { order, current, attempts, revealed, input };
    const updatedAt = Date.now();
    writePracticeSession(bab, snapshot, updatedAt);
    if (!accountSyncRef.current) return;

    const timers = syncTimersRef.current;
    const pending = timers.get(bab);
    if (pending) clearTimeout(pending);
    timers.set(
      bab,
      setTimeout(() => {
        timers.delete(bab);
        fetch("/api/translation-practice/session", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bab,
            session: { ...snapshot, updatedAt },
          }),
        })
          .then(async (response) => {
            if (response.status === 401) {
              accountSyncRef.current = false;
              return;
            }
            if (!response.ok) return;
            const data = (await response.json()) as SessionResponse;
            if (data.ok && data.authenticated === false) {
              accountSyncRef.current = false;
            }
          })
          .catch(() => {
            // Gagal jaringan: progres tetap tersimpan di browser.
          });
      }, SYNC_DEBOUNCE_MS)
    );
  }, [bank, order, current, attempts, revealed, input]);

  useEffect(() => {
    const timers = syncTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const finished = bank !== null && current >= order.length;
  const question: TranslationPracticeQuestion | null =
    bank && !finished ? bank.questions[order[current]] ?? null : null;

  const levelOptions = useMemo(() => {
    if (!banks) return [];
    const counts = new Map<string, number>();
    for (const item of banks) {
      counts.set(item.level, (counts.get(item.level) ?? 0) + 1);
    }
    return Array.from(counts, ([level, count]) => ({ level, count }));
  }, [banks]);
  const activeLevel =
    levelFilter && levelOptions.some((item) => item.level === levelFilter)
      ? levelFilter
      : levelOptions[0]?.level ?? "";
  const visibleBanks = useMemo(
    () =>
      banks
        ? banks.filter((item) => item.level === activeLevel)
        : [],
    [banks, activeLevel]
  );

  const patternLabel = useMemo(() => {
    if (!bank || !question) return "";
    return (
      bank.patterns.find((pattern) => pattern.key === question.patternKey)
        ?.label ?? ""
    );
  }, [bank, question]);

  const alternatives = useMemo(
    () => (question ? alternateAnswers(question) : []),
    [question]
  );

  const visibleHints = useMemo(
    () =>
      question
        ? question.hints
            .filter(
              (hint) => hint.level <= (revealed[question.id] ?? 0)
            )
            .sort((a, b) => a.level - b.level)
        : [],
    [question, revealed]
  );

  // Kosakata soal sudah ikut di imeEntries dari server; daftar ini hanya
  // fallback bila endpoint kosakata bab gagal dimuat.
  const imeFallbackVocab = useMemo(() => {
    if (imeEntries.length > 0 || !question) return null;
    return question.keyVocab.map((vocab) => ({
      kanji: vocab.kanji,
      kana: vocab.kana,
      meaning: vocab.meaning,
    }));
  }, [imeEntries, question]);

  const imeDictionary = useMemo(() => {
    const list: ImeEntry[] = [...imeEntries];
    if (imeFallbackVocab) list.push(...imeFallbackVocab);
    if (dictionaryEntries.length > 0) list.push(...dictionaryEntries);
    return list;
  }, [imeEntries, imeFallbackVocab, dictionaryEntries]);

  const kanjiReadings = useMemo(
    () => buildKanjiReadingMap(imeDictionary),
    [imeDictionary]
  );

  const answerIssues = useMemo(
    () =>
      question && feedback === false
        ? diagnoseAnswerIssues(question, input, kanjiReadings)
        : [],
    [question, feedback, input, kanjiReadings]
  );

  useEffect(() => {
    if (!bank || finished || feedback !== null) return;
    inputRef.current?.focus();
  }, [bank, finished, feedback, current]);

  const handleCheck = () => {
    if (!question || feedback !== null) return;
    const flushed = inputRef.current?.flush() ?? input;
    const grade = gradeTranslationAnswer(question, flushed, kanjiReadings);
    if (!grade.normalizedInput) return;
    setFeedback(grade.correct);
    const nextAttempts: TranslationPracticeAttempt[] = [
      ...attempts,
      { questionId: question.id, correct: grade.correct },
    ];
    setAttempts(nextAttempts);
    const result = resultFromAttempts(nextAttempts, Date.now());
    if (result && bank) {
      setBabResults((previous) => ({
        ...previous,
        [bank.bab]: mergeBabResult(previous[bank.bab], result),
      }));
    }
  };

  const revealHintLevel = (questionId: string, level: number) => {
    setRevealed((previous) => ({
      ...previous,
      [questionId]: Math.max(previous[questionId] ?? 0, level),
    }));
  };

  const rollbackHintLevel = (questionId: string, level: number) => {
    setRevealed((previous) => {
      const current = previous[questionId] ?? 0;
      if (current < level) return previous;
      return { ...previous, [questionId]: level - 1 };
    });
  };

  const handleHint = async () => {
    if (!bank || !question || feedback !== null || hintLoading) return;
    const questionId = question.id;
    const nextLevel = (revealed[questionId] ?? 0) + 1;
    const nextHint = question.hints.find((hint) => hint.level === nextLevel);
    if (!nextHint) return;
    if (quota !== null && quota.remaining <= 0) return;

    setHintFailed(false);

    // Guest: kuota lokal, langsung tampil tanpa menunggu jaringan.
    if (hintMode !== "server") {
      const granted = consumeGuestHint(questionId, nextHint.level);
      setQuota(guestQuota());
      if (granted) revealHintLevel(questionId, nextHint.level);
      return;
    }

    // Akun: teks hint sudah ada di bank, jadi tampilkan dulu (optimistis)
    // sambil klaim kuota ke server; kalau server menolak, hint ditarik lagi.
    const previousQuota = quota;
    revealHintLevel(questionId, nextHint.level);
    if (quota) {
      setQuota({
        ...quota,
        used: Math.min(quota.used + 1, quota.limit),
        remaining: Math.max(quota.remaining - 1, 0),
      });
    }
    setHintLoading(true);
    try {
      const response = await fetch("/api/translation-practice/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bab: bank.bab,
          questionId,
          level: nextHint.level,
        }),
      });
      if (response.status === 401) {
        setHintMode("guest");
        const granted = consumeGuestHint(questionId, nextHint.level);
        setQuota(guestQuota());
        if (!granted) rollbackHintLevel(questionId, nextHint.level);
        return;
      }
      const data = (await response.json()) as HintResponse;
      if (!response.ok || !data.ok) throw new Error("Hint gagal dimuat");
      const serverQuota = quotaFromPayload(data);
      setQuota(serverQuota);
      const granted = data.granted === true || data.alreadyUsed === true;
      if (!granted) rollbackHintLevel(questionId, nextHint.level);
    } catch {
      rollbackHintLevel(questionId, nextHint.level);
      if (previousQuota) setQuota(previousQuota);
      setHintFailed(true);
    } finally {
      setHintLoading(false);
    }
  };

  const handleNext = () => {
    setCurrent((value) => value + 1);
    setInput("");
    setFeedback(null);
    setHintFailed(false);
  };

  const clearBabResult = (bab: number) => {
    setBabResults((previous) => {
      if (!(bab in previous)) return previous;
      const next = { ...previous };
      delete next[bab];
      return next;
    });
  };

  const handleRestart = () => {
    if (!bank) return;
    clearBabResult(bank.bab);
    setOrder(shuffledOrder(bank.questions.length));
    setCurrent(0);
    setInput("");
    setFeedback(null);
    setAttempts([]);
    setRevealed({});
    setHintFailed(false);
  };

  const handleRetryWrong = () => {
    if (!bank) return;
    const wrongOrder = attempts
      .filter((attempt) => !attempt.correct)
      .map((attempt) =>
        bank.questions.findIndex((item) => item.id === attempt.questionId)
      )
      .filter((index) => index >= 0);
    if (wrongOrder.length === 0) return;
    clearBabResult(bank.bab);
    setOrder(shuffleNumbers(wrongOrder));
    setCurrent(0);
    setInput("");
    setFeedback(null);
    setAttempts([]);
    setRevealed({});
    setHintFailed(false);
  };

  const handleChangeBab = () => {
    setBank(null);
    setBankFailed(false);
    setOrder([]);
    setCurrent(0);
    setInput("");
    setFeedback(null);
    setAttempts([]);
    setRevealed({});
    setHintFailed(false);
  };

  const retryList = () => {
    setListFailed(false);
    setBanks(null);
    requestList();
  };

  const correctCount = attempts.filter((attempt) => attempt.correct).length;
  const answeredStep = feedback !== null ? current + 1 : current;
  const progress = order.length
    ? Math.round((Math.min(answeredStep, order.length) / order.length) * 100)
    : 0;
  const wrongQuestions =
    bank && finished
      ? attempts
          .filter((attempt) => !attempt.correct)
          .map((attempt) =>
            bank.questions.find((item) => item.id === attempt.questionId)
          )
          .filter((item): item is TranslationPracticeQuestion => Boolean(item))
      : [];
  const allCorrect =
    finished &&
    attempts.length > 0 &&
    attempts.length === order.length &&
    correctCount === attempts.length;

  const nextHintLevel = question ? (revealed[question.id] ?? 0) + 1 : 1;
  const hasNextHint =
    question?.hints.some((hint) => hint.level === nextHintLevel) ?? false;
  const hintDisabled =
    feedback !== null ||
    hintLoading ||
    hintMode === null ||
    quota === null ||
    quota.remaining <= 0 ||
    !hasNextHint;

  return (
    <section className="tp-card" aria-labelledby="tp-heading">
      <h2 id="tp-heading" className="sr-only">
        Latihan terjemahan
      </h2>

      {bank === null && (
        <>
          {(banks === null ||
            guestLoginRequired === null ||
            materialProgress === null) &&
            !listFailed && (
              <p className="tp-status" role="status">
                Memuat…
              </p>
            )}

          {listFailed && (
            <div className="tp-error" role="alert">
              <p>Gagal memuat daftar bab.</p>
              <button type="button" className="tp-text-btn" onClick={retryList}>
                Coba lagi
              </button>
            </div>
          )}

          {banks !== null &&
            guestLoginRequired !== null &&
            materialProgress !== null && (
            <>
              <h2>Pilih bab</h2>
              {banks.length === 0 ? (
                <p className="tp-status">Belum ada bank soal.</p>
              ) : (
                <>
                  <div
                    className="tp-levels"
                    role="group"
                    aria-label="Level"
                  >
                    {levelOptions.map((item) => (
                      <button
                        key={item.level}
                        type="button"
                        className={
                          "tp-level" +
                          (item.level === activeLevel
                            ? " tp-level--active"
                            : "")
                        }
                        aria-pressed={item.level === activeLevel}
                        onClick={() => setLevelFilter(item.level)}
                      >
                        {item.level}
                        <span className="tp-level__count">{item.count}</span>
                      </button>
                    ))}
                  </div>
                  <div className="tp-bab-list">
                    {visibleBanks.map((item) => {
                      const locked = isBabLocked(item.bab);
                      const result = babResults[item.bab];
                      return (
                        <button
                          key={item.bab}
                          type="button"
                          className={
                            "tp-bab" + (locked ? " tp-bab--locked" : "")
                          }
                          onClick={() => {
                            if (!locked) void startBab(item.bab);
                          }}
                          disabled={locked || loadingBab !== null}
                        >
                          <span className="tp-bab__num">
                            Bab {item.bab}
                            {locked && (
                              <>
                                <Lock size={11} aria-hidden="true" />
                                <span className="sr-only">Terkunci</span>
                              </>
                            )}
                          </span>
                          <span className="tp-bab__title">{item.title}</span>
                          <span className="tp-bab__meta">
                            {item.level} · {item.questionCount} soal
                          </span>
                          <span className="tp-bab__score">
                            <span className="tp-bab__correct">
                              Benar {result?.correct ?? 0}
                            </span>
                            {" · "}
                            <span className="tp-bab__wrong">
                              Salah {result?.wrong ?? 0}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              {loadingBab !== null && (
                <p className="tp-status" role="status">
                  Memuat soal…
                </p>
              )}
              {bankFailed && (
                <p className="tp-error" role="alert">
                  Gagal memuat bank soal.
                </p>
              )}
            </>
          )}
        </>
      )}

      {bank !== null && !finished && question && (
        <div className="tp-session">
          <div className="tp-session__head">
            <div>
              <p className="tp-session__eyebrow">
                Bab {bank.bab} · {bank.title}
              </p>
              <p className="tp-counter">
                Soal {current + 1}/{order.length}
              </p>
              <p className="tp-counter tp-counter__score">
                <span className="tp-bab__correct">Benar {correctCount}</span>
                {" · "}
                <span className="tp-bab__wrong">
                  Salah {attempts.length - correctCount}
                </span>
              </p>
            </div>
            <button
              type="button"
              className="tp-text-btn"
              onClick={handleChangeBab}
            >
              Ganti bab
            </button>
          </div>

          <div className="tp-progress" aria-hidden="true">
            <span style={{ width: progress + "%" }} />
          </div>

          {patternLabel && <span className="tp-chip">{patternLabel}</span>}

          <p className="tp-prompt" lang="id">
            {question.prompt}
          </p>

          <JapaneseInput
            id="tp-answer"
            ref={inputRef}
            label="Jawaban (bahasa Jepang)"
            value={input}
            onChange={setInput}
            entries={imeDictionary}
            readOnly={feedback !== null}
          />

          {visibleHints.length > 0 && (
            <ul className="tp-hints">
              {visibleHints.map((hint) => (
                <li key={hint.level}>
                  <span className="tp-hints__label">Hint {hint.level}</span>
                  {hint.kind === "vocabulary" &&
                  question.keyVocab.length > 0 ? (
                    <ul className="tp-hints__vocab">
                      {question.keyVocab.map((vocab) => (
                        <li key={vocab.kanji + ":" + vocab.kana}>
                          <span className="tp-hints__kanji" lang="ja">
                            {vocab.kanji}
                          </span>
                          {vocab.kana !== vocab.kanji && (
                            <span className="tp-hints__kana" lang="ja">
                              {vocab.kana}
                            </span>
                          )}
                          <span className="tp-hints__meaning">
                            {vocab.meaning}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{hint.text}</p>
                  )}
                </li>
              ))}
            </ul>
          )}

          {feedback !== null && (
            <div
              className={
                "tp-feedback " +
                (feedback
                  ? "tp-feedback--correct"
                  : "tp-feedback--wrong")
              }
              role="status"
              aria-live="polite"
            >
              <p className="tp-feedback__status">
                {feedback ? (
                  <>
                    <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                    Benar
                  </>
                ) : (
                  <>
                    <X size={16} strokeWidth={2.6} aria-hidden="true" />
                    Kurang tepat
                  </>
                )}
              </p>
              <p className="tp-answer-line">
                <span>Jawaban benar</span>
                <strong lang="ja">{question.answer}</strong>
              </p>
              {!feedback && answerIssues.length > 0 && (
                <div className="tp-particle-issues">
                  <span className="tp-alts__label">Perlu diperbaiki</span>
                  <ul>
                    {answerIssues.map((issue, issueIndex) => (
                      <li key={issue.label + "|" + issueIndex}>
                        <strong>{issue.label}</strong>
                        <p>{issue.explanation}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!feedback && alternatives.length > 0 && (
                <div className="tp-alts">
                  <span className="tp-alts__label">
                    Jawaban lain yang diterima
                  </span>
                  <ul>
                    {alternatives.map((item) => (
                      <li key={item} lang="ja">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {hintFailed && (
            <p className="tp-error" role="alert">
              Hint gagal dimuat.
            </p>
          )}

          <div className="tp-actions tp-actions--split">
            {feedback === null ? (
              <>
                <div className="tp-hint-row">
                  <button
                    type="button"
                    className="tp-btn tp-btn--ghost tp-btn--sm"
                    onClick={handleHint}
                    disabled={hintDisabled}
                  >
                    <Lightbulb size={15} strokeWidth={2.2} aria-hidden="true" />
                    Hint
                  </button>
                  <span className="tp-hint-quota">
                    {quota
                      ? quota.remaining + "/" + quota.limit
                      : "–/" + TRANSLATION_HINT_DAILY_LIMIT}
                    {" · reset 00.00 WIB"}
                  </span>
                </div>
                <button
                  type="button"
                  className="tp-btn tp-btn--primary"
                  onClick={handleCheck}
                  disabled={!input.trim()}
                >
                  Cek
                </button>
              </>
            ) : (
              <button
                type="button"
                className="tp-btn tp-btn--primary"
                onClick={handleNext}
              >
                {current + 1 >= order.length ? "Lihat hasil" : "Soal berikutnya"}
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {bank !== null && finished && (
        <div
          className={
            "tp-summary" + (allCorrect ? " tp-summary--done" : "")
          }
        >
          {allCorrect && (
            <div className="tp-celebrate" aria-hidden="true">
              {Array.from({ length: 18 }, (_, index) => (
                <span
                  key={index}
                  className="tp-confetti"
                  style={
                    {
                      "--x": ((index * 37) % 100) + "%",
                      "--dx": ((index * 53) % 120) - 60 + "px",
                      "--r": (index % 2 === 0 ? 360 : -320) + "deg",
                      "--d": 1.5 + (index % 5) * 0.22 + "s",
                      "--t": ((index * 3) % 8) * 0.08 + "s",
                      "--c":
                        [
                          "rgb(var(--fp-gold-bright))",
                          "rgb(var(--fp-accent))",
                          "rgb(var(--fp-success))",
                          "rgb(var(--fp-gold-pale))",
                          "rgb(var(--fp-muted))",
                        ][index % 5],
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}
          <h2>Hasil sesi</h2>
          <p className="tp-score">
            <strong>{correctCount}</strong> / {attempts.length} benar
          </p>

          {wrongQuestions.length > 0 && (
            <div>
              <p className="tp-review__label">Perlu diulang</p>
              <ul className="tp-review">
                {wrongQuestions.map((item) => (
                  <li key={item.id}>
                    <p className="tp-review__prompt" lang="id">
                      {item.prompt}
                    </p>
                    <p className="tp-review__answer" lang="ja">
                      {item.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="tp-actions">
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                className="tp-btn tp-btn--primary"
                onClick={handleRetryWrong}
              >
                <RotateCcw size={16} strokeWidth={2.4} aria-hidden="true" />
                Ulangi yang salah
              </button>
            )}
            <button
              type="button"
              className={
                "tp-btn " +
                (wrongQuestions.length > 0
                  ? "tp-btn--ghost"
                  : "tp-btn--primary")
              }
              onClick={handleRestart}
            >
              <RotateCcw size={16} strokeWidth={2.4} aria-hidden="true" />
              Ulangi
            </button>
            <button
              type="button"
              className="tp-btn tp-btn--ghost"
              onClick={handleChangeBab}
            >
              Ganti bab
            </button>
          </div>
        </div>
      )}
    </section>
  );
}