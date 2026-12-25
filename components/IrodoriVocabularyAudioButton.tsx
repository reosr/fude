"use client";

import { isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { toHiragana } from "wanakana";
import audioIndexData from "@/data/irodori-vocab-audio-index.json";
import AudioButton from "@/components/AudioButton";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { kanaToRomaji } from "@/lib/kana-romaji";
import { assetUrl } from "@/lib/asset-url";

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

  // Kata dari server (payload Flight) sering tiba tanpa teks yang bisa dibaca di
  // klien, jadi wordText bisa kosong. Cari rekaman lewat bacaan yang unik:
  // pertama romaji dari prop reading, lalu kana yang dinormalisasi ke hiragana.
  const targetRomajiKey = kana
    ? romajiKey(kana)
    : /^[A-Za-zāīūēō\s-]+$/.test(readingHead)
      ? romajiKey(readingHead)
      : "";
  if (!audioSrc && targetRomajiKey) {
    audioSrc = getUniqueAudio(
      Object.entries(lessonEntries)
        .filter(([key]) => entryRomajiKey(key) === targetRomajiKey)
        .map(([, url]) => url),
    );
  }
  if (!audioSrc && targetRomajiKey) {
    audioSrc = getUniqueAudio(
      Object.values(audioIndex).flatMap((entries) =>
        Object.entries(entries)
          .filter(([key]) => entryRomajiKey(key) === targetRomajiKey)
          .map(([, url]) => url),
      ),
    );
  }
  if (!audioSrc && kana) {
    const targetKana = toHiragana(kana);
    audioSrc = getUniqueAudio(
      Object.entries(lessonEntries)
        .filter(([key]) => {
          try {
            const [, entryKana] = JSON.parse(key) as [string, string];
            return entryKana ? toHiragana(entryKana) === targetKana : false;
          } catch {
            return false;
          }
        })
        .map(([, url]) => url),
    );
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

      // Jangan cancel() tepat sebelum speak(): di Chrome utterance bisa hilang
      // tanpa error/end. stopPlayback() di awal klik sudah membatalkan yang lama.
      const doSpeak = () => {
        if (playbackIdRef.current !== playbackId) return;
        const voices = window.speechSynthesis.getVoices();
        const utterance = new SpeechSynthesisUtterance(fallbackText);
        utterance.lang = "ja-JP";
        const japaneseVoice = voices.find((voice) => voice.lang?.toLowerCase().startsWith("ja"));
        if (japaneseVoice) utterance.voice = japaneseVoice;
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

      // Voice bisa belum termuat saat klik pertama; tunggu voiceschanged (dengan
      // batas waktu) supaya utterance tidak hilang diam-diam.
      if (window.speechSynthesis.getVoices().length === 0 && "onvoiceschanged" in window.speechSynthesis) {
        window.speechSynthesis.addEventListener("voiceschanged", doSpeak, { once: true });
        window.setTimeout(() => {
          if (playbackIdRef.current === playbackId && !utteranceRef.current) doSpeak();
        }, 600);
      } else {
        doSpeak();
      }
    };

    if (!audioSrc) {
      speakFallback();
      return;
    }

    const audio = new Audio(assetUrl(audioSrc));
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
          ariaLabel={isPlaying ? "Hentikan audio" : `Dengarkan ${wordText || kana || readingHead || "kosakata Jepang"}`}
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
