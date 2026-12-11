"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, Copy, Check, Square } from "lucide-react";
import { toRomaji } from "wanakana";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";
import { extractKanaFromRubyHtml } from "@/lib/japanese-text";
import {
  findFudeTranslationEntries,
  type FudeTranslationEntry,
} from "@/lib/translation-dictionary";

type TranslationDirection = "ja-id" | "id-ja";
type TranslationCacheEntry = {
  translation: string;
  savedAt: number;
  romaji?: string;
};
type TranslationSource = "kamus" | "cache" | "google" | "";

const TRANSLATION_CACHE_KEY = "fude_translation_cache_v1";
const TRANSLATION_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
const TRANSLATION_CACHE_LIMIT = 120;

function hasJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text);
}

function normalizeCacheInput(text: string): string {
  return text.normalize("NFKC").trim().replace(/\\s+/g, " ");
}

function getCacheKey(input: string, direction: TranslationDirection): string {
  return direction + ":" + normalizeCacheInput(input);
}

function readTranslationCache(): Record<string, TranslationCacheEntry> {
  try {
    const raw = window.localStorage.getItem(TRANSLATION_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, TranslationCacheEntry>;
  } catch {
    return {};
  }
}

function getCachedTranslation(key: string): TranslationCacheEntry | null {
  try {
    const cache = readTranslationCache();
    const entry = cache[key];
    if (
      !entry ||
      typeof entry.translation !== "string" ||
      typeof entry.savedAt !== "number" ||
      Date.now() - entry.savedAt > TRANSLATION_CACHE_TTL
    ) return null;
    return entry;
  } catch {
    return null;
  }
}

function saveCachedTranslation(
  key: string,
  translation: string,
  romaji?: string
): void {
  try {
    const now = Date.now();
    const cache = readTranslationCache();
    const previousRomaji = cache[key]?.romaji;
    cache[key] = {
      translation,
      savedAt: now,
      ...(romaji || previousRomaji ? { romaji: romaji || previousRomaji } : {}),
    };

    const retained = Object.entries(cache)
      .filter(([, entry]) =>
        typeof entry?.translation === "string" &&
        typeof entry?.savedAt === "number" &&
        now - entry.savedAt <= TRANSLATION_CACHE_TTL
      )
      .sort((a, b) => b[1].savedAt - a[1].savedAt)
      .slice(0, TRANSLATION_CACHE_LIMIT);

    window.localStorage.setItem(
      TRANSLATION_CACHE_KEY,
      JSON.stringify(Object.fromEntries(retained))
    );
  } catch {
    // Cache is an optimization. Translation must still work when storage is unavailable.
  }
}

/**
 * Utamakan bacaan lokal Fude; gunakan transliterasi kalimat penuh
 * jika masih ada kanji yang belum tercakup di indeks lokal.
 */
async function getJapaneseRomaji(text: string): Promise<string> {
  if (!hasJapanese(text)) return "";

  const reading = extractKanaFromRubyHtml(text, true);
  if (reading?.kana) {
    try {
      const localRomaji = toRomaji(reading.kana).trim();
      if (localRomaji) return localRomaji;
    } catch {
      // Continue to full-text fallback.
    }
  }

  try {
    const params = new URLSearchParams();
    params.append("client", "gtx");
    params.append("sl", "ja");
    params.append("tl", "en");
    params.append("dt", "t");
    params.append("dt", "rm");
    params.append("q", text);
    const response = await fetch(
      "https://translate.googleapis.com/translate_a/single?" + params.toString(),
      { referrerPolicy: "no-referrer" }
    );
    if (!response.ok) return "";

    const data: unknown = await response.json();
    const segments = Array.isArray(data) && Array.isArray(data[0]) ? data[0] : [];

    // Google Translate's response shape is:
    // [translations..., [field0, field1, translit_target, translit_source]]
    // For Japanese input, field 3 is the romaji of the original source text.
    const transliteration = [...segments].reverse().find((segment: unknown) =>
      Array.isArray(segment) &&
      segment.length >= 4 &&
      typeof segment[3] === "string" &&
      segment[3].trim().length > 0
    );

    if (Array.isArray(transliteration)) {
      const romanizedSource = String(transliteration[3]).trim();
      if (
        romanizedSource &&
        /[A-Za-z]/.test(romanizedSource) &&
        !hasJapanese(romanizedSource)
      ) {
        return romanizedSource;
      }
    }
  } catch (error) {
    console.warn("Romaji kalimat belum tersedia:", error);
  }
  return "";
}

function readTranslatedText(data: unknown): string {
  if (!Array.isArray(data) || !Array.isArray(data[0])) return "";

  return data[0]
    .map((segment: unknown) => {
      if (Array.isArray(segment) && typeof segment[0] === "string") {
        return segment[0];
      }
      return "";
    })
    .join("")
    .trim();
}

function joinUnique(values: string[]): string {
  return [...new Set(values.filter(Boolean))].join(" / ");
}

function getDictionaryResult(
  entries: FudeTranslationEntry[],
  direction: TranslationDirection
): string {
  if (direction === "ja-id") {
    return joinUnique(entries.map((entry) => entry.meaning));
  }
  return joinUnique(entries.map((entry) => entry.word));
}

/**
 * Indonesian "di atas meja" describes a physical position on the surface.
 * Japanese で alone often means "at the table", so preserve the explicit
 * surface relation for a small set of concrete objects.
 */
function clarifyIndonesianSurfaceLocation(
  sourceText: string,
  translatedText: string
): string {
  const locations: Array<{ pattern: RegExp; japaneseNouns: string[] }> = [
    { pattern: /\bdi atas meja\b/i, japaneseNouns: ["テーブル", "机"] },
    { pattern: /\bdi atas lantai\b/i, japaneseNouns: ["床"] },
    { pattern: /\bdi atas kursi\b/i, japaneseNouns: ["椅子"] },
    { pattern: /\bdi atas tempat tidur\b|\bdi atas ranjang\b/i, japaneseNouns: ["ベッド", "寝台"] },
    { pattern: /\bdi atas atap\b/i, japaneseNouns: ["屋根"] },
    { pattern: /\bdi atas panggung\b/i, japaneseNouns: ["ステージ", "舞台"] },
    { pattern: /\bdi atas sofa\b/i, japaneseNouns: ["ソファ"] },
  ];

  const location = locations.find(({ pattern }) => pattern.test(sourceText));
  if (!location) return translatedText;

  let refined = translatedText;
  for (const noun of location.japaneseNouns) {
    refined = refined.replace(
      new RegExp(noun + "で(?!の上で)", "g"),
      noun + "の上で"
    );
  }

  return refined;
}


function splitSpeechText(text: string, maxLength = 170): string[] {
  const chunks: string[] = [];
  const sentences = text.match(/[^。！？!?]+[。！？!?]?/g) ?? [text];

  for (const sentence of sentences) {
    let remaining = sentence.trim();
    while (Array.from(remaining).length > maxLength) {
      const characters = Array.from(remaining);
      const candidate = characters.slice(0, maxLength).join("");
      const breakPoints = [
        candidate.lastIndexOf(" "),
        candidate.lastIndexOf("、"),
        candidate.lastIndexOf("，"),
        candidate.lastIndexOf(","),
        candidate.lastIndexOf("；"),
        candidate.lastIndexOf(";"),
      ].filter((point) => point >= Math.floor(maxLength * 0.55));
      const cutAt = breakPoints.length > 0
        ? Math.max(...breakPoints) + 1
        : maxLength;
      const chunk = characters.slice(0, cutAt).join("").trim();
      if (chunk) chunks.push(chunk);
      remaining = characters.slice(cutAt).join("").trim();
    }
    if (remaining) chunks.push(remaining);
  }

  return chunks;
}

function buildSpeechUrls(text: string, language: "ja" | "id"): string[] {
  const locale = language === "ja" ? "ja-JP" : "id-ID";
  const primaryParams = new URLSearchParams({
    client: "gtx",
    ie: "UTF-8",
    tl: language,
    q: text,
  });
  const fallbackParams = new URLSearchParams({
    client: "tw-ob",
    ie: "UTF-8",
    tl: locale,
    q: text,
  });

  // Google exposes these as undocumented endpoints. Try the gtx endpoint
  // first, then the legacy Translate TTS endpoint if the first one is blocked.
  return [
    "https://translate.googleapis.com/translate_tts?" + primaryParams.toString(),
    "https://translate.google.com/translate_tts?" + fallbackParams.toString(),
  ];
}

export default function FudeTranslator({ compact = false, onInteraction }: { compact?: boolean; onInteraction?: () => void }) {
  const { speed } = useAudioSpeed();
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [inputRomaji, setInputRomaji] = useState("");
  const [resultRomaji, setResultRomaji] = useState("");
  const [dictionaryMatches, setDictionaryMatches] = useState<FudeTranslationEntry[]>([]);
  const [resultSource, setResultSource] = useState<TranslationSource>("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechChunksRef = useRef<string[]>([]);
  const speechIndexRef = useRef(0);

  useEffect(() => {
    let active = true;

    if (!input.trim()) {
      const clearTimeoutId = window.setTimeout(() => {
        setResult("");
        setInputRomaji("");
        setResultRomaji("");
        setDictionaryMatches([]);
        setResultSource("");
        setIsLoading(false);
      }, 0);

      return () => window.clearTimeout(clearTimeoutId);
    }

    const normalizedInput = input.trim();
    const isJapaneseInput = hasJapanese(normalizedInput);
    const direction: TranslationDirection = isJapaneseInput ? "ja-id" : "id-ja";
    const cacheKey = getCacheKey(normalizedInput, direction);

    const loadingTimeout = window.setTimeout(() => {
      if (!active) return;
      setIsLoading(true);
      setInputRomaji("");
      setResultRomaji("");
      setDictionaryMatches([]);
      setResultSource("");
    }, 0);

    const timer = window.setTimeout(async () => {
      try {
        // 1. Kata/ungkapan yang sudah tercakup materi Fude memakai kamus lokal.
        let dictionaryEntries: FudeTranslationEntry[] = [];
        try {
          dictionaryEntries = await findFudeTranslationEntries(
            normalizedInput,
            direction
          );
        } catch (dictionaryError) {
          // A dictionary chunk failure must not prevent the online translator from working.
          console.warn("Kamus lokal Fude belum dapat dimuat:", dictionaryError);
        }

        if (!active) return;

        if (dictionaryEntries.length > 0) {
          setDictionaryMatches(dictionaryEntries);
          setResult(getDictionaryResult(dictionaryEntries, direction));
          setResultSource("kamus");

          if (isJapaneseInput) {
            const localRomaji = joinUnique(dictionaryEntries.map((entry) => entry.romaji));
            const romaji = localRomaji || await getJapaneseRomaji(normalizedInput);
            if (active) setInputRomaji(romaji);
          } else {
            setResultRomaji(
              joinUnique(dictionaryEntries.map((entry) => entry.romaji))
            );
          }
          return;
        }

        // 2. Ambil hasil yang pernah disimpan di browser ini sebelum meminta API.
        const cachedTranslation = getCachedTranslation(cacheKey);
        if (cachedTranslation) {
          const cachedText = cachedTranslation.translation;
          const refinedCachedTranslation = isJapaneseInput
            ? cachedText
            : clarifyIndonesianSurfaceLocation(normalizedInput, cachedText);
          setResult(refinedCachedTranslation);
          setResultSource("cache");

          let cachedRomaji = cachedTranslation.romaji || "";
          if (!cachedRomaji && isJapaneseInput) {
            cachedRomaji = await getJapaneseRomaji(normalizedInput);
          } else if (!cachedRomaji && hasJapanese(refinedCachedTranslation)) {
            cachedRomaji = await getJapaneseRomaji(refinedCachedTranslation);
          }
          if (!active) return;
          if (isJapaneseInput) setInputRomaji(cachedRomaji);
          else if (hasJapanese(refinedCachedTranslation)) setResultRomaji(cachedRomaji);

          if (refinedCachedTranslation !== cachedText || cachedRomaji !== cachedTranslation.romaji) {
            saveCachedTranslation(cacheKey, refinedCachedTranslation, cachedRomaji);
          }
          return;
        }

        // 3. Hanya teks yang belum ada di kamus/cache yang diteruskan ke Google.
        const inputRomajiPromise = isJapaneseInput
          ? getJapaneseRomaji(normalizedInput)
          : null;

        const targetLang = isJapaneseInput ? "id" : "ja";
        const params = new URLSearchParams({
          client: "gtx",
          sl: "auto",
          tl: targetLang,
          dt: "t",
          q: normalizedInput,
        });

        // Do not abort this fetch during React effect cleanup. The active flag
        // below prevents stale requests from updating the page.
        const response = await fetch(
          "https://translate.googleapis.com/translate_a/single?" + params.toString(),
          { referrerPolicy: "no-referrer" }
        );

        if (!response.ok) {
          throw new Error("Translation request failed: " + response.status);
        }

        const data: unknown = await response.json();
        const rawTranslatedText = readTranslatedText(data);

        if (!rawTranslatedText) {
          throw new Error("Translation response was empty.");
        }

        const translatedText = isJapaneseInput
          ? rawTranslatedText
          : clarifyIndonesianSurfaceLocation(normalizedInput, rawTranslatedText);

        if (!active) return;
        setResult(translatedText);
        setResultSource("google");

        let romaji = "";
        if (isJapaneseInput && inputRomajiPromise) {
          romaji = await inputRomajiPromise;
        } else if (!isJapaneseInput && hasJapanese(translatedText)) {
          romaji = await getJapaneseRomaji(translatedText);
        }
        if (!active) return;
        if (isJapaneseInput) setInputRomaji(romaji);
        else if (hasJapanese(translatedText)) setResultRomaji(romaji);
        saveCachedTranslation(cacheKey, translatedText, romaji);
      } catch (error) {
        if (!active) return;
        console.error(error);
        if (active) {
          setResult("Terjemahan belum tersedia. Coba lagi.");
          setInputRomaji("");
          setResultRomaji("");
          setDictionaryMatches([]);
          setResultSource("");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(loadingTimeout);
      window.clearTimeout(timer);
    };
  }, [input]);


  const stopSpeaking = () => {
    speechChunksRef.current = [];
    speechIndexRef.current = 0;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
      audioRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const speakWithBrowser = (text: string, language: "ja" | "id") => {
    if (!("speechSynthesis" in window)) {
      setIsSpeaking(false);
      setSpeechError("Audio tidak dapat diputar di browser ini.");
      return;
    }

    try {
      const synthesis = window.speechSynthesis;
      synthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "ja" ? "ja-JP" : "id-ID";
      utterance.rate = speed;
      const voice = synthesis.getVoices().find((candidate) =>
        candidate.lang.toLowerCase().startsWith(language)
      );
      if (voice) utterance.voice = voice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeechError("Suara bahasa ini belum tersedia di browser. Coba browser atau perangkat lain.");
      };
      synthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setSpeechError("Audio tidak dapat diputar. Coba lagi.");
    }
  };

  const handleSpeak = () => {
    if (!result.trim()) return;

    if (isSpeaking || audioRef.current) {
      stopSpeaking();
      return;
    }

    setSpeechError("");
    const language: "ja" | "id" = hasJapanese(result) ? "ja" : "id";
    const chunks = splitSpeechText(result);
    if (chunks.length === 0) return;

    speechChunksRef.current = chunks;
    speechIndexRef.current = 0;

    const playNext = () => {
      const currentIndex = speechIndexRef.current;
      const chunk = speechChunksRef.current[currentIndex];
      if (!chunk) {
        speechChunksRef.current = [];
        speechIndexRef.current = 0;
        setIsSpeaking(false);
        return;
      }

      const audio = new Audio();
      audio.preload = "auto";
      audio.referrerPolicy = "no-referrer";
      audio.playbackRate = speed;
      audio.preservesPitch = true;
      audioRef.current = audio;

      const fallbackToBrowser = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        audio.onended = null;
        audio.onerror = null;
        const remaining = speechChunksRef.current
          .slice(speechIndexRef.current)
          .join(language === "ja" ? "" : " ");
        speechChunksRef.current = [];
        speechIndexRef.current = 0;
        speakWithBrowser(remaining, language);
      };

      audio.onended = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        speechIndexRef.current += 1;
        playNext();
      };

      const urls = buildSpeechUrls(chunk, language);
      const tryEndpoint = (endpointIndex: number) => {
        if (audioRef.current !== audio) return;
        let failureHandled = false;
        const handleFailure = () => {
          if (failureHandled || audioRef.current !== audio) return;
          failureHandled = true;
          if (endpointIndex + 1 < urls.length) {
            tryEndpoint(endpointIndex + 1);
          } else {
            fallbackToBrowser();
          }
        };

        audio.onerror = handleFailure;
        audio.src = urls[endpointIndex];
        audio.load();
        audio.play().then(
          () => setIsSpeaking(true),
          handleFailure
        );
      };

      tryEndpoint(0);
    };

    playNext();
  };

  const handleCopy = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Gagal menyalin hasil terjemahan:", error);
    }
  };

  const isJapaneseInput = hasJapanese(input);

  useEffect(() => {
    return () => {
      speechChunksRef.current = [];
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute("src");
        audioRef.current.load();
        audioRef.current = null;
      }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className={compact ? "fude-quick-translation space-y-3" : "space-y-6 pb-10 max-w-3xl mx-auto"}>
      <div className={compact ? "px-0.5" : ""}>
        <h2 className={compact ? "text-base font-bold text-[var(--fude-text)]" : "text-3xl font-bold text-[#EAE6DD]"}>
          {compact ? "Terjemahan cepat" : "Terjemahan"}
        </h2>
        <p className={compact ? "mt-1 text-[11px] text-[var(--fude-text-muted)]" : "text-[#A3A099] text-sm mt-1"}>
          Ketik kata atau kalimat. Hasil terjemahan muncul otomatis.
        </p>
        {!compact && (
          <p className="mt-2 text-[10px] leading-relaxed text-[#817A73]">
            Kata yang tersedia di kamus Fude diproses langsung. Kalimat dan kata di luar kamus menggunakan Google Translate.
          </p>
        )}
      </div>

      <div className={compact ? "overflow-hidden rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] shadow-lg" : "bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-2xl overflow-hidden shadow-xl"}>
        <div className={compact ? "relative border-b border-[var(--fude-border)] p-3" : "p-4 relative border-b border-[#33312E]"}>
          <textarea
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              onInteraction?.();
            }}
            placeholder="Ketik kata atau kalimat di sini..."
            className={compact ? "w-full min-h-[88px] resize-y bg-transparent text-[var(--fude-text)] placeholder-[var(--fude-text-muted)] text-sm focus:outline-none" : "w-full bg-transparent text-[#EAE6DD] placeholder-[#A3A099] resize-none focus:outline-none min-h-[120px]"}
          />
          {inputRomaji && isJapaneseInput && (
            <p className="mt-2 border-t border-[#33312E]/70 pt-2 text-xs leading-relaxed text-[#D9B66D]">
              <span className="mr-1 font-bold text-[#A3A099]">Romaji</span>
              {inputRomaji}
            </p>
          )}
          <div className="flex justify-between items-center mt-2">
            <button
              type="button"
              onClick={() => {
                setInput("");
                setResult("");
                setInputRomaji("");
                setResultRomaji("");
                setDictionaryMatches([]);
                setResultSource("");
              }}
              className="text-xs font-bold text-[#A3A099] hover:text-[#EAE6DD] transition-colors"
            >
              Bersihkan
            </button>
            {isLoading && (
              <span className="text-xs text-[#C93438] animate-pulse font-medium">
                Sedang menerjemahkan...
              </span>
            )}
          </div>
        </div>

        <div className={compact ? "relative min-h-[110px] bg-[var(--fude-surface-raised)] p-3" : "p-4 bg-[#121110]/50 min-h-[160px] relative"}>
          {result ? (
            <div className="animate-in fade-in duration-300">
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-[10px] uppercase tracking-wider text-[#817A73]">
                  {resultSource === "kamus"
                    ? "Kamus Fude"
                    : resultSource === "cache"
                      ? "Tersimpan di perangkat"
                      : resultSource === "google"
                        ? "Google Translate"
                        : ""}
                </span>
              </div>
              <p className="selectable-text text-xl font-medium text-[#EAE6DD] leading-relaxed whitespace-pre-line">
                {result}
              </p>
              {resultRomaji && hasJapanese(result) && (
                <p className="mt-2 border-t border-[#33312E]/70 pt-2 text-xs leading-relaxed text-[#D9B66D]">
                  <span className="mr-1 font-bold text-[#A3A099]">Romaji</span>
                  {resultRomaji}
                </p>
              )}

              {dictionaryMatches.length > 0 && (
                <div className="mt-4 border-t border-[#33312E]/70 pt-3 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#A3A099]">
                    Entri kamus Fude
                  </p>
                  {dictionaryMatches.map((entry, index) => (
                    <div
                      key={entry.word + "-" + entry.reading + "-" + index}
                      className="rounded-xl bg-[#1E1D1B] border border-[#33312E] p-3"
                    >
                      <p className="text-base font-semibold text-[#EAE6DD]">
                        {entry.word}
                      </p>
                      <p className="mt-1 text-xs text-[#D9B66D]">
                        {entry.reading} · {entry.romaji}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#A3A099]">
                        {entry.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#A3A099] bg-[#262523] px-3 py-1.5 rounded-full hover:text-[#EAE6DD] transition-colors"
                >
                  {isSpeaking ? <Square size={14} fill="currentColor" /> : <Volume2 size={14} />}
                  {isSpeaking ? "Hentikan" : "Dengar"}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-xs font-bold text-[#A3A099] bg-[#262523] px-3 py-1.5 rounded-full hover:text-[#EAE6DD] transition-colors"
                >
                  {copied ? (
                    <Check size={14} className="text-green-500" />
                  ) : (
                    <Copy size={14} />
                  )}
                  {copied ? "Tersalin!" : "Salin"}
                </button>
              </div>
              {speechError && (
                <p role="status" className="mt-2 text-xs text-[#E7A1A1]">
                  {speechError}
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-[#A3A099] text-sm italic">
              {isLoading
                ? "Terjemahan sedang disiapkan..."
                : "Hasil terjemahan akan muncul di sini..."}
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <p className="text-[10px] leading-relaxed text-[#817A73]">
          Romaji memakai indeks bacaan Fude, lalu mencoba transliterasi kalimat penuh jika ada kanji yang belum tercakup. Audio memakai pemutar teks dengan fallback suara browser.
        </p>
      )}
    </div>
  );
}
