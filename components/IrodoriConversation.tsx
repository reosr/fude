"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ReactNode } from "react";
import JapaneseReading from "@/components/JapaneseReading";
import { extractKanaFromReactNode } from "@/lib/japanese-text";
import { assetUrl } from "@/lib/asset-url";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { Check, Headphones, Play, Square, Volume2, X } from "lucide-react";

export interface IrodoriSpeaker {
  id: string;
  name: string;
  role: string;
  voiceProfileId: string;
  voiceDescription: string;
}

export interface IrodoriUtterance {
  speakerId: string;
  japanese: ReactNode;
  /** Romaji yang sudah ditulis dan diverifikasi manual. */
  romaji: string;
  translation: string;
  audioFileName: string;
  audioSrc?: string | null;
}

interface Props {
  title: string;
  speakers: IrodoriSpeaker[];
  utterances: IrodoriUtterance[];
}

// Warna aksen tiap penutur, diambil dari token tema agar cocok dengan semua tema.
const SPEAKER_TONES = ["--fp-gold", "--fp-accent", "--fp-info", "--fp-success"];

function EqBars({ className = "" }: { className?: string }) {
  return (
    <span className={`iro-eq ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function IrodoriConversation({
  title,
  speakers,
  utterances,
}: Props) {
  const { speed } = useAudioSpeed();
  const speedRef = useRef(speed);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [listeningAnswer, setListeningAnswer] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackSessionRef = useRef(0);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const turnRefs = useRef<Array<HTMLElement | null>>([]);

  // File audio dibuat sekaligus melalui batch VOICEVOX.
  const audioUtterances = utterances.map((utterance) => ({
    ...utterance,
    audioSrc:
      assetUrl(
        utterance.audioSrc ?? (utterance.audioFileName ? `/audio/irodori/${utterance.audioFileName}` : null)
      ) ?? null,
  }));

  // Urutan penutur yang benar-benar tampil di percakapan ini.
  const speakerOrder: string[] = [];
  audioUtterances.forEach((utterance) => {
    if (!speakerOrder.includes(utterance.speakerId)) speakerOrder.push(utterance.speakerId);
  });
  const speakerTone = (speakerId: string) =>
    `var(${SPEAKER_TONES[Math.max(0, speakerOrder.indexOf(speakerId)) % SPEAKER_TONES.length]})`;
  const speakerSide = (speakerId: string) =>
    speakerOrder.indexOf(speakerId) % 2 === 1 ? "right" : "left";

  const listeningChoices = audioUtterances.reduce<
    { index: number; speakerId: string; translation: string }[]
  >((items, utterance, index) => {
    const translation = utterance.translation.trim();
    if (translation && !items.some((item) => item.translation === translation)) {
      items.push({ index, speakerId: utterance.speakerId, translation });
    }
    return items;
  }, []);

  const listeningTarget = listeningChoices.length >= 2
    ? listeningChoices[Math.floor(listeningChoices.length / 2)]
    : null;
  const rawListeningOptions = listeningTarget
    ? [listeningTarget, ...listeningChoices.filter((item) => item.translation !== listeningTarget.translation).slice(0, 2)]
    : [];
  const listeningShift = listeningTarget && rawListeningOptions.length > 1
    ? listeningTarget.index % rawListeningOptions.length
    : 0;
  const listeningOptions = [...rawListeningOptions.slice(listeningShift), ...rawListeningOptions.slice(0, listeningShift)];
  const targetSpeaker = listeningTarget
    ? speakers.find((speaker) => speaker.id === listeningTarget.speakerId)?.name ?? "penutur"
    : "";

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    return () => {
      playbackSessionRef.current += 1;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      pendingResolveRef.current?.();
      pendingResolveRef.current = null;
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    speedRef.current = speed;
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = speed;
      audio.preservesPitch = true;
    }
  }, [speed]);

  // Gulir baris yang sedang diputar agar tetap terlihat (hanya saat perlu).
  useEffect(() => {
    if (activeIndex === null || !isPlaying) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    turnRefs.current[activeIndex]?.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [activeIndex, isPlaying]);

  const stopAudio = () => {
    playbackSessionRef.current += 1;

    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
    }

    const finishPending = pendingResolveRef.current;
    pendingResolveRef.current = null;
    finishPending?.();

    setIsPlaying(false);
    setActiveIndex(null);
  };

  const playUtterance = (index: number, session: number) =>
    new Promise<void>((resolve) => {
      const utterance = audioUtterances[index];
      const audio = audioRef.current;

      if (!audio || !utterance?.audioSrc) {
        resolve();
        return;
      }

      const finish = () => {
        const ownsPlayback = pendingResolveRef.current === finish;

        if (ownsPlayback) {
          pendingResolveRef.current = null;
          audio.onended = null;
          audio.onerror = null;
        }

        resolve();
      };

      pendingResolveRef.current = finish;
      audio.src = utterance.audioSrc;
      audio.playbackRate = speedRef.current;
      audio.preservesPitch = true;

      if (session === playbackSessionRef.current) {
        setActiveIndex(index);
      }

      audio.onended = finish;
      audio.onerror = () => {
        if (session === playbackSessionRef.current) {
          setAudioError("Audio gagal diputar. Silakan coba lagi.");
        }
        finish();
      };

      audio.play().catch(() => {
        if (session === playbackSessionRef.current) {
          setAudioError("Audio belum dapat diputar. Silakan coba lagi.");
        }
        finish();
      });
    });

  const playOne = async (index: number) => {
    if (!audioUtterances[index]?.audioSrc) return;

    stopAudio();
    const session = playbackSessionRef.current;

    setAudioError("");
    setIsPlaying(true);

    await playUtterance(index, session);

    if (session === playbackSessionRef.current) {
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  const playAll = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    const availableIndexes = audioUtterances
      .map((utterance, index) => (utterance.audioSrc ? index : -1))
      .filter((index) => index >= 0);

    if (availableIndexes.length === 0) return;

    stopAudio();
    const session = playbackSessionRef.current;

    setAudioError("");
    setIsPlaying(true);

    for (const index of availableIndexes) {
      if (session !== playbackSessionRef.current) break;
      await playUtterance(index, session);
    }

    if (session === playbackSessionRef.current) {
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  const availableAudioCount = audioUtterances.filter(
    (utterance) => Boolean(utterance.audioSrc)
  ).length;

  return (
    <section className="fude-irodori-conversation iro-conv overflow-hidden rounded-[26px] border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card-deep)/0.82)] shadow-[0_22px_60px_-32px_rgba(0,0,0,0.65)] backdrop-blur-xl">
      <span aria-hidden="true" className="iro-conv__line" />

      <div className="iro-conv__head relative flex flex-col gap-3 border-b border-[rgb(var(--fp-line)/0.12)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-gold))]">
            <Headphones size={12} className="text-[rgb(var(--fp-gold-bright))]" />
            LATIHAN PERCAKAPAN
          </p>
          <h4 className="mt-1 text-base font-black leading-snug text-[rgb(var(--fp-gold-pale))]">{title}</h4>
          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
            {availableAudioCount > 0
              ? `${availableAudioCount} baris dialog • klik baris untuk memutar`
              : "Audio belum tersedia"}
          </p>
        </div>

        {availableAudioCount > 0 && (
          <button
            type="button"
            onClick={() => void playAll()}
            aria-label={isPlaying ? "Hentikan semua dialog" : "Putar semua dialog"}
            aria-pressed={isPlaying}
            className={`iro-playall group inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-black transition-all ${
              isPlaying
                ? "border-[rgb(var(--fp-accent)/0.7)] bg-[rgb(var(--fp-accent)/0.2)] text-[rgb(var(--fp-gold-pale))]"
                : "border-[rgb(var(--fp-gold)/0.45)] bg-[rgb(var(--fp-gold)/0.12)] text-[rgb(var(--fp-gold-bright))] hover:border-[rgb(var(--fp-gold-bright)/0.8)] hover:bg-[rgb(var(--fp-gold)/0.2)]"
            }`}
          >
            <span className="iro-playall__icon flex h-5 w-5 items-center justify-center">
              {isPlaying ? <EqBars /> : <Play size={14} fill="currentColor" />}
            </span>
            {isPlaying ? "Hentikan" : "Putar semua"}
          </button>
        )}
      </div>

      {listeningTarget && availableAudioCount > 0 && (
        <div className="fude-irodori-listening-panel iro-listen border-b border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-card)/0.55)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                <span className="iro-listen__dot" aria-hidden="true" />
                LATIHAN MENYIMAK
              </p>
              <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-text))]">
                Dengarkan percakapan, lalu pilih arti ucapan {targetSpeaker}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setListeningAnswer(null); void playAll(); }}
              aria-label={isPlaying ? "Hentikan dialog" : "Dengarkan dialog"}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.1)] px-3.5 py-2 text-[10px] font-black text-[rgb(var(--fp-gold-bright))] transition-colors hover:border-[rgb(var(--fp-gold-bright)/0.75)] hover:bg-[rgb(var(--fp-gold)/0.18)]"
            >
              {isPlaying ? <EqBars /> : <Volume2 size={14} />}
              {isPlaying ? "Hentikan" : "Dengarkan dialog"}
            </button>
          </div>

          <p className="mt-3 text-xs font-bold text-[rgb(var(--fp-gold-pale))]">
            Apa maksud ucapan {targetSpeaker} dalam percakapan tadi?
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {listeningOptions.map((option) => {
              const selected = listeningAnswer === option.translation;
              const isCorrect = option.translation === listeningTarget.translation;
              const state = !selected
                ? "idle"
                : isCorrect
                  ? "correct"
                  : "wrong";
              return (
                <button
                  key={option.translation}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setListeningAnswer(option.translation)}
                  className={`iro-listen-opt iro-listen-opt--${state} flex items-start gap-2 rounded-xl border px-3 py-2.5 text-left text-xs leading-5 transition-all ${
                    state === "correct"
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                      : state === "wrong"
                        ? "border-rose-400/60 bg-rose-500/15 text-rose-100"
                        : "border-[rgb(var(--fp-line)/0.16)] bg-[rgb(var(--fp-bg)/0.35)] text-[rgb(var(--fp-text))] hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-gold)/0.08)]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] ${
                      state === "correct"
                        ? "border-emerald-300 bg-emerald-400/30 text-emerald-100"
                        : state === "wrong"
                          ? "border-rose-300 bg-rose-400/30 text-rose-100"
                          : "border-[rgb(var(--fp-line)/0.3)] text-transparent"
                    }`}
                    aria-hidden="true"
                  >
                    {state === "correct" ? <Check size={11} /> : state === "wrong" ? <X size={11} /> : null}
                  </span>
                  <span className="min-w-0">{option.translation}</span>
                </button>
              );
            })}
          </div>
          {listeningAnswer && (
            <p
              role="status"
              className={`iro-feedback mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold ${
                listeningAnswer === listeningTarget.translation ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              {listeningAnswer === listeningTarget.translation
                ? "Benar. Kamu memahami maksud ucapan tersebut."
                : "Belum tepat. Dengarkan sekali lagi, lalu coba pilihan lain."}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[rgb(var(--fp-line)/0.1)] px-4 py-3 sm:px-5">
        {speakers.map((speaker) => {
          const tone = speakerTone(speaker.id);
          return (
            <div
              key={speaker.id}
              className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-bg)/0.35)] py-1.5 pl-1.5 pr-3"
              style={{ "--iro-tone": tone } as CSSProperties}
            >
              <span className="iro-avatar h-7 w-7 text-[11px]">{speaker.name.trim().charAt(0) || "?"}</span>
              <span className="flex flex-col leading-tight">
                <span className="text-[10px] font-black text-[rgb(var(--fp-text))]">{speaker.name}</span>
                <span className="text-[9px] text-[rgb(var(--fp-muted))]">{speaker.voiceDescription}</span>
              </span>
            </div>
          );
        })}
        <span className="ml-auto hidden items-center self-center text-[10px] font-semibold text-[rgb(var(--fp-dim))] sm:inline-flex">
          Tekan baris untuk mengulang suara
        </span>
      </div>

      <div className="iro-turns relative space-y-2.5 p-3 sm:p-5">
        {audioUtterances.map((utterance, index) => {
          const speaker = speakers.find((candidate) => candidate.id === utterance.speakerId);
          const isActive = activeIndex === index && isPlaying;
          const isRight = speakerSide(utterance.speakerId) === "right";
          const tone = speakerTone(utterance.speakerId);
          // Kana dan romaji harus berasal dari teks Jepang/furigana, bukan transkripsi manual.
          const kanaReading = extractKanaFromReactNode(utterance.japanese, true)?.kana || "";

          return (
            <article
              key={`${utterance.audioFileName}-${index}`}
              ref={(node) => {
                turnRefs.current[index] = node;
              }}
              onClick={() => {
                if (!utterance.audioSrc) return;
                if (isActive) stopAudio();
                else void playOne(index);
              }}
              style={{ "--iro-tone": tone, animationDelay: `${Math.min(index, 6) * 45}ms` } as CSSProperties}
              className={`iro-turn group flex items-start gap-2.5 rounded-2xl border px-2.5 py-3 transition-all sm:gap-3 sm:px-3.5 ${
                isRight ? "iro-turn--right" : ""
              } ${
                isActive
                  ? "iro-turn--active border-[rgb(var(--iro-tone)/0.55)] bg-[rgb(var(--iro-tone)/0.1)]"
                  : "border-transparent hover:border-[rgb(var(--iro-tone)/0.25)] hover:bg-[rgb(var(--iro-tone)/0.05)]"
              } ${utterance.audioSrc ? "cursor-pointer" : ""}`}
            >
              <span className={`iro-avatar mt-0.5 h-9 w-9 shrink-0 text-xs ${isRight ? "order-3" : "order-1"}`}>
                {isActive ? <EqBars /> : (speaker?.name.trim().charAt(0) || "?")}
              </span>

              <div className={`min-w-0 flex-1 ${isRight ? "order-1 text-right" : "order-2"}`}>
                <p className="text-[10px] font-black tracking-wide text-[rgb(var(--iro-tone))]">
                  {speaker?.name ?? utterance.speakerId}
                </p>
                <JapaneseReading
                  allowIndexFallback
                  kana={kanaReading}
                  romaji={utterance.romaji}
                  translation={utterance.translation}
                  contentClassName={`mt-1 block font-mincho text-xl leading-[1.9] text-[rgb(var(--fp-gold-pale))] sm:text-[22px] [&_rt]:text-[0.46em] [&_rt]:text-[rgb(var(--fp-gold))] ${
                    isActive ? "text-white" : ""
                  }`}
                  kanaClassName="mt-1.5 font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-bright))]"
                  romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-1.5 text-xs leading-6 text-[rgb(var(--fp-text))] sm:text-[13px]"
                >
                  {utterance.japanese}
                </JapaneseReading>
                {!utterance.audioSrc && availableAudioCount > 0 && (
                  <p className="mt-1.5 text-[9px] text-[rgb(var(--fp-dim))]">Audio belum tersedia</p>
                )}
              </div>

              {utterance.audioSrc && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (isActive) stopAudio();
                    else void playOne(index);
                  }}
                  aria-label={
                    isActive
                      ? "Hentikan audio dialog"
                      : `Putar dialog ${index + 1}, ${speaker?.name ?? utterance.speakerId}`
                  }
                  aria-pressed={isActive}
                  className={`iro-turn__play mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all ${isRight ? "order-2" : "order-3"} ${
                    isActive
                      ? "border-[rgb(var(--iro-tone)/0.75)] bg-[rgb(var(--iro-tone)/0.25)] text-[rgb(var(--fp-gold-pale))]"
                      : "border-[rgb(var(--fp-line)/0.16)] bg-[rgb(var(--fp-bg)/0.35)] text-[rgb(var(--iro-tone))] hover:scale-105 hover:border-[rgb(var(--iro-tone)/0.6)]"
                  }`}
                >
                  {isActive ? <Square size={13} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {audioError && (
        <p role="status" className="iro-feedback border-t border-rose-400/20 px-4 py-3 text-xs font-semibold text-rose-300">
          {audioError}
        </p>
      )}
    </section>
  );
}
