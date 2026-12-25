"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Play, Square, Volume2 } from "lucide-react";
import JapaneseReading from "@/components/JapaneseReading";
import PracticalAudioButton from "@/components/PracticalAudioButton";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { assetUrl } from "@/lib/asset-url";

export type Phrase = {
  jp: string;
  romaji: string;
  id: string;
  note?: string;
  tone?: string;
};

export type DialogueLine = Phrase & { speaker: string };

const SPEAKER_TONES = ["--fp-gold", "--fp-accent", "--fp-info", "--fp-success"];

function stripTags(html: string) {
  return html.replace(/<[^>]*>/g, "");
}

function EqBars({ className = "" }: { className?: string }) {
  return (
    <span className={`pra-eq ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

/** Kartu satu ungkapan: label situasi, bacaan Jepang lengkap, dan tombol audio. */
export function PhraseCard({ phrase, audioSrc }: { phrase: Phrase; audioSrc: string }) {
  return (
    <div className="pra-phrase">
      <div className="pra-phrase__head">
        {phrase.tone ? <span className="pra-phrase__tone">{phrase.tone}</span> : <span />}
        <PracticalAudioButton src={assetUrl(audioSrc)} label="Dengarkan" />
      </div>
      <div className="pra-phrase__body">
        <JapaneseReading
          html={phrase.jp}
          romaji={phrase.romaji}
          translation={phrase.id}
          contentClassName="font-mincho text-lg leading-[2.1] text-[rgb(var(--fp-text))] sm:text-xl"
          kanaClassName="mt-1 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]"
          romajiClassName="mt-1 text-xs italic text-[rgb(var(--fp-muted))]"
          translationClassName="mt-2 text-sm leading-relaxed text-[rgb(var(--fp-muted))]"
        />
      </div>
      {phrase.note && (
        <JapaneseReading
          html={phrase.note}
          showKana={false}
          showRomaji={false}
          showTranslation={false}
          contentClassName="mt-3 border-t border-[rgb(var(--fp-line)/0.10)] pt-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]"
        />
      )}
    </div>
  );
}

/** Dialog contoh berbentuk obrolan: klik baris untuk memutar, atau putar semua berurutan. */
export function Dialogue({
  title,
  context,
  lines,
  audioPrefix,
}: {
  title: string;
  context: string;
  lines: DialogueLine[];
  audioPrefix: string;
}) {
  const { speed } = useAudioSpeed();
  const speedRef = useRef(speed);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const sessionRef = useRef(0);
  const lineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");

  const sources = lines.map(
    (_, index) => assetUrl(`${audioPrefix}-${String(index + 1).padStart(2, "0")}.mp3`)
  );

  const speakerNames = lines.map((line) => stripTags(line.speaker).trim());
  const speakerOrder: string[] = [];
  speakerNames.forEach((name) => {
    if (!speakerOrder.includes(name)) speakerOrder.push(name);
  });
  const toneFor = (name: string) =>
    `var(${SPEAKER_TONES[Math.max(0, speakerOrder.indexOf(name)) % SPEAKER_TONES.length]})`;

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;
    return () => {
      sessionRef.current += 1;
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

  useEffect(() => {
    if (activeIndex === null || !isPlaying) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lineRefs.current[activeIndex]?.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [activeIndex, isPlaying]);

  const stopAudio = () => {
    sessionRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
    }
    const finish = pendingResolveRef.current;
    pendingResolveRef.current = null;
    finish?.();
    setIsPlaying(false);
    setActiveIndex(null);
  };

  const playLine = (index: number, session: number) =>
    new Promise<void>((resolve) => {
      const src = sources[index];
      const audio = audioRef.current;
      if (!audio || !src) {
        resolve();
        return;
      }
      const finish = () => {
        if (pendingResolveRef.current === finish) {
          pendingResolveRef.current = null;
          audio.onended = null;
          audio.onerror = null;
        }
        resolve();
      };
      pendingResolveRef.current = finish;
      audio.src = src;
      audio.playbackRate = speedRef.current;
      audio.preservesPitch = true;
      if (session === sessionRef.current) setActiveIndex(index);
      audio.onended = finish;
      audio.onerror = () => {
        if (session === sessionRef.current) setAudioError("Audio belum tersedia untuk baris ini.");
        finish();
      };
      audio.play().catch(() => {
        if (session === sessionRef.current) setAudioError("Audio belum tersedia untuk baris ini.");
        finish();
      });
    });

  const playOne = async (index: number) => {
    stopAudio();
    const session = sessionRef.current;
    setAudioError("");
    setIsPlaying(true);
    await playLine(index, session);
    if (session === sessionRef.current) {
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  const playAll = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }
    stopAudio();
    const session = sessionRef.current;
    setAudioError("");
    setIsPlaying(true);
    for (let index = 0; index < sources.length; index += 1) {
      if (session !== sessionRef.current) break;
      await playLine(index, session);
    }
    if (session === sessionRef.current) {
      setIsPlaying(false);
      setActiveIndex(null);
    }
  };

  const onTurnKey = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      playOne(index);
    }
  };

  return (
    <section className="pra-dialogue">
      <div className="pra-dialogue__head">
        <div className="min-w-0">
          <h3 className="pra-dialogue__title">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">{context}</p>
        </div>
        <button
          type="button"
          onClick={playAll}
          aria-pressed={isPlaying}
          className={`pra-playall ${isPlaying ? "pra-playall--on" : ""}`}
        >
          {isPlaying ? <Square size={11} /> : <Play size={11} />}
          <span>{isPlaying ? "Hentikan" : "Putar semua"}</span>
          <EqBars className={isPlaying ? "pra-eq--on" : ""} />
        </button>
      </div>

      <div className="pra-dialogue__lines">
        {lines.map((line, index) => {
          const speaker = speakerNames[index];
          const side = speakerOrder.indexOf(speaker) % 2 === 1 ? "right" : "left";
          const active = activeIndex === index && isPlaying;
          return (
            <div
              key={title + "-" + index}
              ref={(element) => {
                lineRefs.current[index] = element;
              }}
              role="button"
              tabIndex={0}
              data-side={side}
              onClick={() => playOne(index)}
              onKeyDown={(event) => onTurnKey(event, index)}
              aria-label={`Putar baris ${index + 1}: ${speaker}`}
              className={`pra-turn ${active ? "pra-turn--active" : ""}`}
              style={{ "--pra-tone": toneFor(speaker) } as CSSProperties}
            >
              <span className="pra-avatar" aria-hidden="true">
                {speaker.charAt(0)}
              </span>
              <div className="pra-bubble">
                <span className="pra-bubble__speaker">{speaker}</span>
                <JapaneseReading
                  html={line.jp}
                  romaji={line.romaji}
                  translation={line.id}
                  contentClassName="font-mincho text-base leading-[2] text-[rgb(var(--fp-text))] sm:text-lg"
                  kanaClassName="mt-1 font-mincho text-xs text-[rgb(var(--fp-gold-bright))]"
                  romajiClassName="mt-1 text-[11px] italic text-[rgb(var(--fp-muted))]"
                  translationClassName="mt-2 text-xs leading-relaxed text-[rgb(var(--fp-muted))]"
                />
              </div>
              <span className="pra-turn__play" aria-hidden="true">
                {active ? <Square size={12} /> : <Play size={12} />}
              </span>
            </div>
          );
        })}
      </div>

      {audioError && (
        <p role="status" className="pra-dialogue__error">
          <Volume2 size={12} /> {audioError}
        </p>
      )}
    </section>
  );
}
