"use client";

import { isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { toHiragana } from "wanakana";
import audioIndexData from "@/data/irodori-vocab-audio-index.json";
import AudioButton from "@/components/AudioButton";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { kanaToRomaji } from "@/lib/kana-romaji";

type AudioIndex = Record<string, Record<string, string>>;
const audioIndex = audioIndexData as AudioIndex;

interface Props {
  word: ReactNode;
  reading: string;
}

function getVisibleJapaneseText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getVisibleJapaneseText).join("");
  if (!isValidElement(node)) return "";

  const element = node as ReactElement<{ children?: ReactNode }>;
  if (element.type === "rt" || element.type === "rp") return "";
  return getVisibleJapaneseText(element.props.children);
}

function normalize(value: string): string {
  return value.normalize("NFKC").replace(/\s+/g, "");
}

function getKanaReading(value: string): string {
  const source = value.trim();
  const explicitKana = (source.match(/[ぁ-ゖァ-ヺー]+/g) ?? []).join("");
  if (explicitKana) return normalize(explicitKana);

  const romanized = source
    .replace(/ā/gi, "aa")
    .replace(/ī/gi, "ii")
    .replace(/ū/gi, "uu")
    .replace(/ē/gi, "ei")
    .replace(/ō/gi, "ou");
  const converted = toHiragana(romanized);
  return /^[ぁ-ゖー\s]+$/.test(converted) ? normalize(converted) : "";
}

function getUniqueAudio(urls: Array<string | undefined>): string | undefined {
  const unique = [...new Set(urls.filter((url): url is string => Boolean(url)))];
  return unique.length === 1 ? unique[0] : undefined;
}

function romajiKey(value: string): string {
  return kanaToRomaji(value)
    .toLowerCase()
    .replace(/ā/gi, "aa")
    .replace(/ī/gi, "ii")
    .replace(/ū/gi, "uu")
    .replace(/ē/gi, "ei")
    .replace(/ō/gi, "ou")
    .replace(/[^a-z]/g, "");
}

function entryRomajiKey(key: string): string {
  try {
    const [, kana] = JSON.parse(key) as [string, string];
    return kana ? romajiKey(toHiragana(kana)) : "";
  } catch {
    return "";
  }
}

export default function IrodoriVocabularyAudioButton({ word, reading }: Props) {
  const pathname = usePathname();
  const { speed } = useAudioSpeed();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playbackIdRef = useRef(0);
  const playingRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const route = pathname?.match(
    /^\/irodori\/(starter|elementary-1|elementary-2|pre-intermediate)\/lesson-(\d+)(?:\/|$)/
  );
  const courseId = !route
    ? ""
    : route[1] === "elementary-1"
      ? "elementary1"
      : route[1] === "elementary-2"
        ? "elementary2"
        : route[1];

  const wordText = normalize(getVisibleJapaneseText(word));
  const readingHead = (reading ?? "").split(/\s*[·•]\s*/)[0]?.trim() ?? "";
  const kana = getKanaReading(readingHead)
    || (/^[ぁ-ゖァ-ヺー]+$/.test(wordText) ? wordText : "");
  const fallbackText = kana || wordText || readingHead;

  // Gunakan rekaman pelajaran saat tersedia. Jika URL pelajaran tidak dikenali,
  // cari rekaman yang benar-benar unik; bila ambigu, gunakan TTS.
  const lessonKey = route ? `${courseId}/${Number(route[2])}` : "";
  const lessonEntries = lessonKey ? audioIndex[lessonKey] ?? {} : {};
  const exactKey = wordText && kana ? JSON.stringify([wordText, kana]) : "";
  let audioSrc = exactKey ? lessonEntries[exactKey] : undefined;

  if (!audioSrc && exactKey) {
    audioSrc = getUniqueAudio(
      Object.values(audioIndex).map((entries) => entries[exactKey])
    );
  }

  if (!audioSrc && wordText) {
    const matchingUrls = Object.entries(lessonEntries)
      .filter(([key]) => {
        try {
          const [indexedWord] = JSON.parse(key) as [string, string];
          return indexedWord === wordText;
        } catch {
          return false;
        }
      })
      .map(([, url]) => url);
    audioSrc = getUniqueAudio(matchingUrls);
  }

  useEffect(() => {
    return () => {
      playbackIdRef.current += 1;
      audioRef.current?.pause();
      audioRef.current = null;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      utteranceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
    if (utteranceRef.current) utteranceRef.current.rate = speed;
  }, [speed]);

  const stopPlayback = () => {
    playbackIdRef.current += 1;
    playingRef.current = false;
    audioRef.current?.pause();
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsPlaying(false);
  };

  const handlePlayback = () => {
    if (playingRef.current) {
      stopPlayback();
      return;
    }

    stopPlayback();
    const playbackId = playbackIdRef.current + 1;
    playbackIdRef.current = playbackId;
    playingRef.current = true;
    setIsPlaying(true);
    setAudioError(false);

    const finishPlayback = () => {
      if (playbackIdRef.current !== playbackId) return;
      playingRef.current = false;
      utteranceRef.current = null;
      audioRef.current = null;
      setIsPlaying(false);
    };

    let fallbackStarted = false;
    const speakFallback = () => {
      if (fallbackStarted || playbackIdRef.current !== playbackId) return;
      fallbackStarted = true;
      if (!fallbackText || typeof window === "undefined" || !("speechSynthesis" in window)) {
        setAudioError(true);
        finishPlayback();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(fallbackText);
      utterance.lang = "ja-JP";
      utterance.rate = speed;
      utterance.onstart = () => {
        if (playbackIdRef.current === playbackId) setIsPlaying(true);
      };
      utterance.onend = finishPlayback;
      utterance.onerror = (event) => {
        if (event.error !== "canceled" && event.error !== "interrupted") {
          setAudioError(true);
        }
        finishPlayback();
      };
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    if (!audioSrc) {
      speakFallback();
      return;
    }

    const audio = new Audio(audioSrc);
    audio.playbackRate = speed;
    audio.preservesPitch = true;
    audioRef.current = audio;
    audio.addEventListener("ended", finishPlayback, { once: true });
    audio.addEventListener("error", speakFallback, { once: true });
    audio.play().catch(speakFallback);
  };

  // Selalu tampilkan tombol pada daftar kosakata, termasuk saat rekaman tidak ada.
  return (
    <div className="mt-2 flex min-h-10 justify-end">
      <div className="flex shrink-0 flex-col items-end gap-1">
        <AudioButton
          onClick={handlePlayback}
          playing={isPlaying}
          ariaLabel={isPlaying ? "Hentikan audio" : `Dengarkan ${wordText || "kosakata Jepang"}`}
          variant="icon"
        />
        {audioError && (
          <span role="status" className="text-right text-[9px] text-[#E7A1A1]">
            Audio tidak dapat diputar.
          </span>
        )}
      </div>
    </div>
  );
}
