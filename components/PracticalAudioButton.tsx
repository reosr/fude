"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square, Volume2 } from "lucide-react";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";

interface Props {
  src?: string;
  sources?: string[];
  label: string;
  /** Kana untuk fallback browser ketika rekaman belum tersedia. */
  fallbackText?: string;
}

export default function PracticalAudioButton({ src, sources, label, fallbackText }: Props) {
  const { speed } = useAudioSpeed();
  const speedRef = useRef(speed);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playlistRef = useRef<string[]>([]);
  const activeIndexRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.playbackRate = speedRef.current;
    audio.preservesPitch = true;
    audioRef.current = audio;

    const playNext = () => {
      const nextIndex = activeIndexRef.current + 1;
      if (nextIndex >= playlistRef.current.length) {
        playlistRef.current = [];
        setIsPlaying(false);
        return;
      }
      activeIndexRef.current = nextIndex;
      audio.playbackRate = speedRef.current;
      audio.preservesPitch = true;
      audio.src = playlistRef.current[nextIndex];
      audio.play().catch(() => {
        playlistRef.current = [];
        setIsPlaying(false);
        setAudioError(true);
      });
    };

    audio.onended = playNext;
    audio.onerror = () => {
      playlistRef.current = [];
      setIsPlaying(false);
      setAudioError(true);
    };

    return () => {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;

      if (utteranceRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        utteranceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.preservesPitch = true;
    }
    if (utteranceRef.current) utteranceRef.current.rate = speed;
  }, [speed]);

  const handlePlayback = () => {
    const audio = audioRef.current;
    const playlist = src ? [src] : (sources ?? []).filter(Boolean);
    if (!audio) return;

    if (isPlaying) {
      if (!audio.paused) {
        audio.pause();
        audio.currentTime = 0;
        playlistRef.current = [];
      } else if (utteranceRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        utteranceRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    setAudioError(false);

    if (playlist.length === 0) {
      if (!fallbackText || typeof window === "undefined" || !("speechSynthesis" in window)) {
        setAudioError(true);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(fallbackText);
      utterance.lang = "ja-JP";
      utterance.rate = speedRef.current;
      utterance.onstart = () => {
        if (utteranceRef.current === utterance) setIsPlaying(true);
      };
      utterance.onend = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null;
        setIsPlaying(false);
      };
      utterance.onerror = (event) => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null;
        setIsPlaying(false);
        if (event.error !== "canceled" && event.error !== "interrupted") {
          setAudioError(true);
        }
      };

      utteranceRef.current = utterance;
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
      return;
    }

    if (utteranceRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
    }

    playlistRef.current = playlist;
    activeIndexRef.current = 0;
    audio.playbackRate = speedRef.current;
    audio.preservesPitch = true;
    audio.src = playlist[0];
    audio.play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        playlistRef.current = [];
        setIsPlaying(false);
        setAudioError(true);
      });
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button type="button" onClick={handlePlayback} aria-label={isPlaying ? "Hentikan audio" : label} title={isPlaying ? "Hentikan audio" : label}
        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#B8860B]/30 bg-[#B8860B]/10 px-2.5 py-2 text-[10px] font-bold text-[#D9B66D] transition-colors hover:border-[#B8860B]/60 hover:bg-[#B8860B]/20">
        {isPlaying ? <Square size={12} fill="currentColor" /> : <Volume2 size={13} />}
        <span>{isPlaying ? "Hentikan" : label}</span>
        {!isPlaying && <Play size={10} fill="currentColor" />}
      </button>
      {audioError && <span role="status" className="text-right text-[9px] text-[#E7A1A1]">Audio belum tersedia.</span>}
    </div>
  );
}
