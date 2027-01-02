"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Layers, Plus } from "lucide-react";
import AudioButton from "./AudioButton";
import { useAudioSpeed } from "./AudioSpeedProvider";
import { getProgress } from "../lib/progress";
import { getUnlockedVocab, type VocabItem } from "../lib/vocab";
import { getActiveVocabularyTrack } from "../lib/vocab-preferences";
import { PROFILE_UPDATED_EVENT } from "../lib/gamification";
import { useAdminAccess } from "./AdminAccessProvider";
import { getMemorizedVocabKeys, saveMemorizedVocabKeys } from "../lib/memorized";
import { getMemorizedVocabKey } from "../lib/vocab-identity";
import { assetUrl } from "../lib/asset-url";
import { resolveVocabAudioUrl } from "../lib/vocab-audio";

const HAS_KANJI = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const DAY_MS = 86_400_000;

/**
 * Pilih satu kata untuk hari ini. Hasilnya sama sepanjang hari (berdasarkan tanggal lokal),
 * jadi tidak berubah ketika pengguna menandai kata itu sebagai hafal.
 */
function pickWordOfTheDay(items: VocabItem[], now: Date = new Date()): VocabItem | null {
  const usable = items.filter((item) => item.meaning && item.kana);
  if (usable.length === 0) return null;
  const withKanji = usable.filter((item) => HAS_KANJI.test(item.kanji));
  const pool = withKanji.length > 0 ? withKanji : usable;
  const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS);
  return pool[(dayNumber * 7919) % pool.length];
}

type State = {
  ready: boolean;
  word: VocabItem | null;
  wordMemorized: boolean;
  memorized: number;
  available: number;
};

const INITIAL: State = { ready: false, word: null, wordMemorized: false, memorized: 0, available: 0 };

export default function HomeStudyToday() {
  const { speed } = useAudioSpeed();
  const { isAdmin, isLoading: adminLoading } = useAdminAccess();
  const [state, setState] = useState<State>(INITIAL);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);

  const loadItems = useCallback(
    async () =>
      (
        await getUnlockedVocab(isAdmin ? 50 : getProgress(), {
          track: getActiveVocabularyTrack(),
          includeLocked: isAdmin,
        })
      ).items,
    [isAdmin]
  );

  const refresh = useCallback(async () => {
    // Tunggu status akses selesai dicek, supaya hitungannya sama dengan halaman Flashcard.
    if (adminLoading) return;
    try {
      const items = await loadItems();
      const available = new Set(items.map(getMemorizedVocabKey));
      const memorizedKeys = new Set(
        (await getMemorizedVocabKeys(items)).filter((key) => available.has(key))
      );
      const word = pickWordOfTheDay(items);
      setState({
        ready: true,
        word,
        wordMemorized: word ? memorizedKeys.has(getMemorizedVocabKey(word)) : false,
        memorized: memorizedKeys.size,
        available: available.size,
      });
      setFailed(false);
    } catch (error) {
      console.error("Gagal memuat ringkasan belajar hari ini:", error);
      setFailed(true);
      setState((prev) => ({ ...prev, ready: true }));
    }
  }, [adminLoading, loadItems]);

  useEffect(() => {
    const run = () => void refresh();
    run();
    window.addEventListener("focus", run);
    window.addEventListener("storage", run);
    window.addEventListener("fude:local-data-changed", run);
    window.addEventListener(PROFILE_UPDATED_EVENT, run);
    return () => {
      window.removeEventListener("focus", run);
      window.removeEventListener("storage", run);
      window.removeEventListener("fude:local-data-changed", run);
      window.removeEventListener(PROFILE_UPDATED_EVENT, run);
    };
  }, [refresh]);

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      audioRef.current?.pause();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const { word } = state;

  const play = useCallback(async () => {
    if (!word) return;
    const token = ++tokenRef.current;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();

    const audioUrl = await resolveVocabAudioUrl({
      kanji: word.kanji,
      kana: word.kana,
      preferredUrl: word.minnaAudioUrl ?? word.audioUrl,
    });
    if (token !== tokenRef.current) return;
    const audio = new Audio(assetUrl(audioUrl || `/audio/vocab/${encodeURIComponent(word.kana)}.mp3`));
    audio.playbackRate = speed;
    audio.preservesPitch = true;
    audioRef.current = audio;

    const current = () => token === tokenRef.current;
    const stop = () => {
      if (current()) setPlaying(false);
    };
    let usedFallback = false;
    const speakFallback = () => {
      if (usedFallback || !current() || !("speechSynthesis" in window)) {
        stop();
        return;
      }
      usedFallback = true;
      const clean = word.kana.replace(/[()（）～〜~]/g, "").trim();
      if (!clean) {
        stop();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = "ja-JP";
      utterance.rate = speed;
      utterance.onstart = () => {
        if (current()) setPlaying(true);
      };
      utterance.onend = stop;
      utterance.onerror = stop;
      window.speechSynthesis.speak(utterance);
    };

    audio.addEventListener("playing", () => {
      if (current()) setPlaying(true);
    });
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", speakFallback, { once: true });
    audio.play().catch(() => {
      if (audio.error) speakFallback();
      else stop();
    });
  }, [word, speed]);

  const stopAudio = useCallback(() => {
    tokenRef.current += 1;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }, []);

  const memorize = useCallback(async () => {
    if (!word) return;
    try {
      const items = await loadItems();
      const keys = await getMemorizedVocabKeys(items);
      const key = getMemorizedVocabKey(word);
      if (!keys.includes(key)) saveMemorizedVocabKeys([...keys, key]);
      void refresh();
    } catch (error) {
      console.error("Gagal menyimpan hafalan:", error);
    }
  }, [word, refresh, loadItems]);

  const pending = state.ready ? Math.max(0, state.available - state.memorized) : 0;
  const allDone = state.ready && state.available > 0 && pending === 0;

  return (
    <section aria-label="Belajar hari ini" className="grid gap-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      {/* KATA HARI INI */}
      <article className="fude-home-module-card relative overflow-hidden rounded-2xl border border-[#33312E] bg-[#1E1D1B]/85 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <h4 className="fude-home-module-title text-[15px] font-bold text-[#EAE6DD]">Kata hari ini</h4>
          {word && (
            <AudioButton
              onClick={playing ? stopAudio : play}
              playing={playing}
              ariaLabel={playing ? "Hentikan audio kata hari ini" : "Dengarkan kata hari ini"}
            />
          )}
        </div>

        {!state.ready ? (
          <div className="mt-4 space-y-3" aria-hidden="true">
            <div className="h-12 w-40 animate-pulse rounded bg-[#A3A099]/20" />
            <div className="h-4 w-56 animate-pulse rounded bg-[#A3A099]/20" />
          </div>
        ) : word ? (
          <>
            <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
              <ruby className="fude-home-module-title font-mincho text-4xl font-bold leading-tight text-[#EAE6DD] md:text-5xl">
                {word.kanji}
                {word.kanji !== word.kana && (
                  <rt className="font-mincho text-xs font-semibold text-[#D6AD4F] md:text-sm">{word.kana}</rt>
                )}
              </ruby>
              <div className="min-w-0 pb-1">
                <p className="fude-home-module-detail text-sm text-[#B5B0A7]">{word.romaji}</p>
                <p className="fude-home-module-title text-lg font-bold capitalize text-[#EAE6DD]">{word.meaning}</p>
              </div>
            </div>

            <div className="mt-4">
              {state.wordMemorized ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8ED8B4]">
                  <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                  Sudah kamu hafal
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void memorize()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#B8860B]/60 px-4 py-1.5 text-sm font-bold text-[#D9B66D] transition-colors hover:bg-[#B8860B]/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93438]"
                >
                  <Plus size={15} aria-hidden="true" />
                  Tandai hafal
                </button>
              )}
            </div>
          </>
        ) : (
          <p className="fude-home-module-detail mt-4 text-sm text-[#B5B0A7]">
            {failed
              ? "Kosakata belum bisa dimuat. Coba muat ulang halaman."
              : "Selesaikan satu bab di Minna no Nihongo untuk membuka kosakata pertama."}
          </p>
        )}
      </article>

      {/* PERLU DIULANG */}
      <Link
        href="/flashcard"
        className="fude-home-module-card group flex flex-col justify-between rounded-2xl border border-[#33312E] bg-[#1E1D1B]/85 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#269B70]/50 hover:bg-[#24211B] active:scale-[0.99] motion-reduce:transform-none"
      >
        <div className="flex items-center justify-between gap-3">
          <h4 className="fude-home-module-title text-[15px] font-bold text-[#EAE6DD]">Perlu diulang</h4>
          <span className="fude-home-module-icon flex h-10 w-10 items-center justify-center rounded-xl border border-[#33312E] bg-[#121110]/70">
            <Layers size={19} className="text-[#8ED8B4]" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-4">
          {!state.ready ? (
            <div className="h-10 w-24 animate-pulse rounded bg-[#A3A099]/20" aria-hidden="true" />
          ) : state.available === 0 ? (
            <p className="fude-home-module-detail text-sm text-[#B5B0A7]">Belum ada kata yang terbuka.</p>
          ) : allDone ? (
            <p className="fude-home-module-title text-lg font-bold text-[#8ED8B4]">Semua kata sudah dihafal</p>
          ) : (
            <p className="fude-home-module-title text-4xl font-bold tabular-nums text-[#EAE6DD]">
              {pending}
              <span className="fude-home-module-detail ml-2 text-sm font-semibold text-[#B5B0A7]">kata belum dihafal</span>
            </p>
          )}
          <p className="fude-home-module-detail mt-2 text-xs font-semibold text-[#B5B0A7] group-hover:text-[#8ED8B4]">
            {allDone ? "Buka flashcard untuk mengulang" : "Buka flashcard untuk mulai"}
          </p>
        </div>
      </Link>
    </section>
  );
}
