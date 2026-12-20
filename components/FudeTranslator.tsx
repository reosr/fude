"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeftRight, ArrowRight, Check, Copy, RotateCcw, Square, Volume2, X } from "lucide-react";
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
type TranslationSource = "kamus" | "cache" | "google" | "ai" | "";

const TRANSLATION_CACHE_KEY = "fude_translation_cache_v1";
const TRANSLATION_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
const TRANSLATION_CACHE_LIMIT = 120;
const TRANSLATION_ERROR = "Terjemahan belum tersedia. Coba lagi.";
const DRAFT_KEY = "fude_translator_draft";

function readDraft(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
}

function hasJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text);
}

function normalizeCacheInput(text: string): string {
  return text.normalize("NFKC").trim().replace(/\s+/g, " ");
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

function normalizeLookup(text: string): string {
  return text.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

function splitMeanings(meaning: string): string[] {
  return meaning
    .replace(/\([^)]*\)/g, "")
    .split(/[\/;,]/)
    .map(normalizeLookup)
    .filter(Boolean);
}

/**
 * Pilih satu entri kamus yang persis cocok dengan input
 * (mis. "makan" -> 食べます). Jika tidak ada yang persis cocok
 * (mis. input berupa kalimat), kembalikan null agar semua entri dipakai.
 */
function pickPrimaryEntry(
  entries: FudeTranslationEntry[],
  input: string,
  direction: TranslationDirection
): FudeTranslationEntry | null {
  const query = normalizeLookup(input);
  if (!query) return null;

  const exact = entries.find((entry) =>
    direction === "ja-id"
      ? [entry.word, entry.reading, entry.romaji].some(
          (value) => normalizeLookup(value ?? "") === query
        )
      : splitMeanings(entry.meaning).includes(query)
  );

  return exact ?? null;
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
    // Endpoint milik sendiri (lihat route.ts): server yang mengambil audio dari Google,
    // jadi bebas dari masalah referrer/CSP/pemblokiran di browser.
    "/api/tts?" + new URLSearchParams({ lang: language, text }).toString(),
    "https://translate.google.com/translate_tts?" + fallbackParams.toString(),
    "https://translate.googleapis.com/translate_tts?" + primaryParams.toString(),
    "https://translate.googleapis.com/translate_tts?" +
      new URLSearchParams({ client: "tw-ob", ie: "UTF-8", tl: language, q: text }).toString(),
  ];
}

const AUDIO_START_TIMEOUT_MS = 5000;

// Rekaman kosakata yang sama dengan halaman Kosakata (/audio/vocab/<kana>.mp3).
function getVocabAudioUrl(kana?: string): string | undefined {
  const trimmed = kana?.trim();
  return trimmed ? "/audio/vocab/" + encodeURIComponent(trimmed) + ".mp3" : undefined;
}

export default function FudeTranslator({ compact = false, onInteraction }: { compact?: boolean; onInteraction?: () => void }) {
  const { speed } = useAudioSpeed();
  const [input, setInput] = useState(() => (compact ? readDraft() : ""));
  const [result, setResult] = useState("");
  const [inputRomaji, setInputRomaji] = useState("");
  const [resultRomaji, setResultRomaji] = useState("");
  const [dictionaryMatches, setDictionaryMatches] = useState<FudeTranslationEntry[]>([]);
  const [resultSource, setResultSource] = useState<TranslationSource>("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState("");
  // Tombol audio mana yang sedang dipakai ("main" = hasil utama, "entry-N" = entri kamus).
  const [activeSpeechKey, setActiveSpeechKey] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechChunksRef = useRef<string[]>([]);
  const speechIndexRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [retryTick, setRetryTick] = useState(0);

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
          // Hasil utama = satu entri yang paling cocok. Entri lain tetap tampil di daftar.
          const primary = pickPrimaryEntry(dictionaryEntries, normalizedInput, direction);
          const primaryEntries = primary ? [primary] : dictionaryEntries;
          const orderedEntries = primary
            ? [primary, ...dictionaryEntries.filter((entry) => entry !== primary)]
            : dictionaryEntries;

          setDictionaryMatches(orderedEntries);
          setResult(getDictionaryResult(primaryEntries, direction));
          setResultSource("kamus");

          if (isJapaneseInput) {
            const localRomaji = joinUnique(primaryEntries.map((entry) => entry.romaji));
            const romaji = localRomaji || await getJapaneseRomaji(normalizedInput);
            if (active) setInputRomaji(romaji);
          } else {
            setResultRomaji(
              joinUnique(primaryEntries.map((entry) => entry.romaji))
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

        // 3. Coba AI (Groq/Gemini) lewat server. Hasil dibagikan ke semua pengguna (cache server).
        const inputRomajiPromise = isJapaneseInput
          ? getJapaneseRomaji(normalizedInput)
          : null;

        let aiTranslatedText = "";
        let aiRomaji = "";
        let aiSource: TranslationSource = "";
        try {
          const aiResponse = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: normalizedInput, direction }),
          });
          if (aiResponse.ok) {
            const aiData = (await aiResponse.json()) as {
              translation?: string;
              romaji?: string;
              source?: string;
            };
            if (typeof aiData.translation === "string" && aiData.translation.trim()) {
              aiTranslatedText = aiData.translation.trim();
              aiRomaji = typeof aiData.romaji === "string" ? aiData.romaji.trim() : "";
              aiSource = "cache"; // reuse cache styling as "tersimpan"
            }
          }
        } catch (aiError) {
          console.warn("AI translate belum tersedia, fallback ke Google:", aiError);
        }

        if (aiTranslatedText) {
          const translatedText = isJapaneseInput
            ? aiTranslatedText
            : clarifyIndonesianSurfaceLocation(normalizedInput, aiTranslatedText);

          if (!active) return;
          setResult(translatedText);
          setResultSource("ai");

          let romaji = aiRomaji;
          if (!romaji && isJapaneseInput && inputRomajiPromise) {
            romaji = await inputRomajiPromise;
          } else if (!romaji && !isJapaneseInput && hasJapanese(translatedText)) {
            romaji = await getJapaneseRomaji(translatedText);
          }
          if (!active) return;
          if (isJapaneseInput) setInputRomaji(romaji);
          else if (hasJapanese(translatedText)) setResultRomaji(romaji);
          saveCachedTranslation(cacheKey, translatedText, romaji);
          return;
        }

        // 4. Fallback: Google Translate jika AI tidak tersedia.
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
          setResult(TRANSLATION_ERROR);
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
  }, [input, retryTick]);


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
        candidate.lang.toLowerCase().replace("_", "-").startsWith(language)
      );
      if (voice) utterance.voice = voice;

      let started = false;
      utterance.onstart = () => {
        started = true;
        setIsSpeaking(true);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (event) => {
        setIsSpeaking(false);
        // "canceled"/"interrupted" datang dari stop manual, bukan kegagalan.
        if (event.error === "canceled" || event.error === "interrupted") {
          started = true;
          return;
        }
        setSpeechError("Suara bahasa ini belum tersedia di browser. Coba browser atau perangkat lain.");
      };
      // Chrome kadang membuang speak() yang dipanggil tepat setelah cancel().
      window.setTimeout(() => {
        synthesis.speak(utterance);
        setIsSpeaking(true);
      }, 60);
      // Jika tidak ada suara sama sekali (tanpa voice terpasang), beri tahu pengguna.
      window.setTimeout(() => {
        if (!started && !synthesis.speaking) {
          setIsSpeaking(false);
          setSpeechError("Audio tidak dapat diputar. Suara bahasa ini mungkin belum terpasang di perangkat.");
        }
      }, 3000);
    } catch {
      setIsSpeaking(false);
      setSpeechError("Audio tidak dapat diputar. Coba lagi.");
    }
  };

  // localAudioUrl: rekaman yang sudah ada di aplikasi. Dicoba lebih dulu,
  // lalu otomatis turun ke Google TTS dan suara browser jika file tidak ada.
  const handleSpeak = (text: string, key: string, localAudioUrl?: string) => {
    if (!text.trim()) return;

    if (isSpeaking || audioRef.current) {
      const isSameButton = activeSpeechKey === key;
      stopSpeaking();
      // Tombol yang sama = berhenti. Tombol lain = hentikan yang lama, putar yang baru.
      if (isSameButton) return;
    }

    setActiveSpeechKey(key);
    setSpeechError("");
    const language: "ja" | "id" = hasJapanese(text) ? "ja" : "id";
    const chunks = splitSpeechText(text);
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
      // Mengatur src me-reset playbackRate, jadi pakai defaultPlaybackRate.
      audio.defaultPlaybackRate = speed;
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
      if (localAudioUrl && speechChunksRef.current.length === 1) {
        urls.unshift(localAudioUrl);
      }
      const tryEndpoint = (endpointIndex: number) => {
        if (audioRef.current !== audio) return;
        let failureHandled = false;
        let startTimeout = 0;
        const handleFailure = () => {
          window.clearTimeout(startTimeout);
          if (failureHandled || audioRef.current !== audio) return;
          failureHandled = true;
          if (endpointIndex + 1 < urls.length) {
            tryEndpoint(endpointIndex + 1);
          } else {
            fallbackToBrowser();
          }
        };

        audio.onerror = handleFailure;
        audio.onplaying = () => {
          window.clearTimeout(startTimeout);
          audio.playbackRate = speed;
          setIsSpeaking(true);
        };
        // Endpoint yang diblokir kadang menggantung tanpa memicu error.
        startTimeout = window.setTimeout(handleFailure, AUDIO_START_TIMEOUT_MS);
        audio.src = urls[endpointIndex];
        audio.load();
        audio.play().catch(handleFailure);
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

  // Kotak ketik tumbuh mengikuti isi (tanpa pegangan resize), dengan batas tinggi.
  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    const maxHeight = compact ? 176 : 288;
    element.style.height = "auto";
    element.style.height = Math.min(element.scrollHeight, maxHeight) + "px";
    element.style.overflowY = element.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [input, compact]);

  // Panel cepat: simpan teks terakhir selama tab terbuka.
  useEffect(() => {
    if (!compact) return;
    try {
      if (input) window.sessionStorage.setItem(DRAFT_KEY, input);
      else window.sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // Draft is a convenience only.
    }
  }, [compact, input]);

  // Panel cepat: langsung siap mengetik di perangkat dengan mouse.
  useEffect(() => {
    if (!compact) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const element = textareaRef.current;
    if (!element) return;
    element.focus({ preventScroll: true });
    element.setSelectionRange(element.value.length, element.value.length);
  }, [compact]);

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

  const mainPlaying = isSpeaking && activeSpeechKey === "main";
  // Hasil utama dari kamus (Indonesia -> Jepang) = satu entri, jadi bisa pakai rekaman lokal.
  const primaryEntry =
    resultSource === "kamus" && hasJapanese(result)
      ? dictionaryMatches.find((entry) => entry.word === result)
      : undefined;
  const trimmedInput = input.trim();
  const isErrorResult = result === TRANSLATION_ERROR;
  const fromLabel = !trimmedInput ? "Indonesia" : isJapaneseInput ? "日本語" : "Indonesia";
  const toLabel = !trimmedInput ? "日本語" : isJapaneseInput ? "Indonesia" : "日本語";
  const sourceLabel =
    resultSource === "kamus"
      ? "Kamus Fude"
      : resultSource === "cache"
        ? "Tersimpan di perangkat"
                : resultSource === "google"
        ? "Google Translate"
        : resultSource === "ai"
          ? "Terjemahan otomatis"
          : "";

  const handleClear = () => {
    stopSpeaking();
    setInput("");
    setResult("");
    setInputRomaji("");
    setResultRomaji("");
    setDictionaryMatches([]);
    setResultSource("");
    textareaRef.current?.focus();
  };

  const iconButton =
    "inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition-colors " +
    "hover:bg-[var(--fude-surface-card)] hover:text-[var(--fude-text)] " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]";

  return (
    <div
      className={
        compact
          ? "fude-quick-translation flex flex-col gap-3"
          : "mx-auto flex max-w-3xl flex-col gap-5 pb-10"
      }
    >
      {!compact && (
        <div>
          <h2 className="text-3xl font-bold text-[var(--fude-text)]">Terjemahan</h2>
          <p className="mt-1 text-sm text-[var(--fude-text-muted)]">
            Ketik kata atau kalimat. Hasil terjemahan muncul otomatis.
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-[var(--fude-text-muted)]">
            Kata yang tersedia di kamus Fude diproses langsung. Kalimat dan kata di luar kamus menggunakan Google Translate.
          </p>
        </div>
      )}

      {/* Arah terjemahan (terdeteksi otomatis dari teks) */}
      <div className="flex items-center gap-2 px-0.5 text-xs font-semibold text-[var(--fude-text-muted)]">
        <span className="rounded-full bg-[var(--fude-surface-raised)] px-2.5 py-1 text-[var(--fude-text)]">
          {fromLabel}
        </span>
        {trimmedInput ? (
          <ArrowRight size={14} aria-hidden />
        ) : (
          <ArrowLeftRight size={14} aria-hidden />
        )}
        <span className="rounded-full bg-[var(--fude-surface-raised)] px-2.5 py-1 text-[var(--fude-text)]">
          {toLabel}
        </span>
        <span className="ml-auto text-[10px] font-medium">Deteksi otomatis</span>
      </div>

      {/* Input */}
      <div className="relative rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] p-3.5 transition-colors focus-within:border-[var(--fude-primary)]/60 focus-within:ring-1 focus-within:ring-[var(--fude-primary)]/30">
        <textarea
          ref={textareaRef}
          value={input}
          rows={compact ? 2 : 3}
          onChange={(event) => {
            setInput(event.target.value);
            onInteraction?.();
          }}
          placeholder="Ketik kata atau kalimat di sini..."
          aria-label="Teks yang diterjemahkan"
          className={
            "block w-full resize-none bg-transparent pr-8 text-[15px] leading-relaxed text-[var(--fude-text)] placeholder:text-[var(--fude-text-muted)] focus:outline-none " +
            (compact ? "min-h-[64px]" : "min-h-[96px]")
          }
        />
        {input && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Bersihkan teks"
            title="Bersihkan"
            className={iconButton + " absolute right-2 top-2 h-8 w-8"}
          >
            <X size={15} />
          </button>
        )}
        {inputRomaji && isJapaneseInput && (
          <p className="mt-2 border-t border-[var(--fude-border)] pt-2 text-xs leading-relaxed text-[var(--fude-primary-text)]">
            <span className="mr-1.5 font-bold text-[var(--fude-text-muted)]">Romaji</span>
            {inputRomaji}
          </p>
        )}
      </div>

      {/* Hasil */}
      <div className="relative min-h-[112px] overflow-hidden rounded-2xl bg-[var(--fude-surface-raised)] p-3.5">
        {isLoading && (
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-0.5 animate-pulse bg-[var(--fude-primary)]"
          />
        )}

        {isErrorResult ? (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-[#E7A1A1]">
              {result}
            </p>
            <button
              type="button"
              onClick={() => setRetryTick((tick) => tick + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fude-surface-card)] px-3 py-1.5 text-xs font-bold text-[var(--fude-text)] transition-colors hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
            >
              <RotateCcw size={13} />
              Coba lagi
            </button>
          </div>
        ) : result ? (
          <div
            className={
              "animate-in fade-in duration-300 transition-opacity " + (isLoading ? "opacity-60" : "opacity-100")
            }
          >
            <div className="mb-2 flex min-h-9 items-center justify-between gap-3">
              {sourceLabel ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fude-surface-card)] px-2.5 py-1 text-[10px] font-semibold text-[var(--fude-text-muted)]">
                  <span
                    aria-hidden
                    className={
                      "h-1.5 w-1.5 rounded-full " +
                      (resultSource === "kamus" ? "bg-[var(--fude-primary)]" : "bg-[var(--fude-text-muted)]")
                    }
                  />
                  {sourceLabel}
                </span>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => handleSpeak(result, "main", getVocabAudioUrl(primaryEntry?.reading))}
                  aria-label={mainPlaying ? "Hentikan suara" : "Dengarkan hasil"}
                  title={mainPlaying ? "Hentikan" : "Dengar"}
                  className={iconButton + (mainPlaying ? " text-[var(--fude-primary-text)]" : "")}
                >
                  {mainPlaying ? <Square size={14} fill="currentColor" /> : <Volume2 size={17} />}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={copied ? "Tersalin" : "Salin hasil"}
                  title={copied ? "Tersalin!" : "Salin"}
                  className={iconButton}
                >
                  {copied ? <Check size={17} className="text-green-500" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            <p
              aria-live="polite"
              className="selectable-text whitespace-pre-line text-lg font-medium leading-relaxed text-[var(--fude-text)] md:text-xl"
            >
              {result}
            </p>
            {resultRomaji && hasJapanese(result) && (
              <p className="mt-2 border-t border-[var(--fude-border)] pt-2 text-xs leading-relaxed text-[var(--fude-primary-text)]">
                <span className="mr-1.5 font-bold text-[var(--fude-text-muted)]">Romaji</span>
                {resultRomaji}
              </p>
            )}

            {dictionaryMatches.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-[var(--fude-border)] pt-3">
                <p className="text-[11px] font-bold text-[var(--fude-text-muted)]">Entri kamus Fude</p>
                {dictionaryMatches.map((entry, index) => {
                  const entryKey = "entry-" + index;
                  const entryPlaying = isSpeaking && activeSpeechKey === entryKey;
                  return (
                    <div
                      key={entry.word + "-" + entry.reading + "-" + index}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[var(--fude-text)]">{entry.word}</p>
                        <p className="mt-0.5 text-xs text-[var(--fude-primary-text)]">
                          {entry.reading} · {entry.romaji}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--fude-text-muted)]">
                          {entry.meaning}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleSpeak(entry.reading || entry.word, entryKey, getVocabAudioUrl(entry.reading))
                        }
                        aria-label={entryPlaying ? "Hentikan suara " + entry.word : "Dengarkan " + entry.word}
                        title={entryPlaying ? "Hentikan" : "Dengar"}
                        className={
                          iconButton +
                          " -mr-1 -mt-1 shrink-0" +
                          (entryPlaying ? " text-[var(--fude-primary-text)]" : "")
                        }
                      >
                        {entryPlaying ? <Square size={14} fill="currentColor" /> : <Volume2 size={17} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {speechError && (
              <p role="status" className="mt-2 text-xs text-[#E7A1A1]">
                {speechError}
              </p>
            )}
          </div>
        ) : isLoading ? (
          <div className="space-y-2.5 pt-1" aria-hidden>
            <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--fude-border)]" />
            <div className="h-4 w-3/5 animate-pulse rounded bg-[var(--fude-border)]" />
          </div>
        ) : (
          <div className="flex h-full min-h-[84px] items-center justify-center text-center text-sm text-[var(--fude-text-muted)]">
            Hasil terjemahan akan muncul di sini
          </div>
        )}
      </div>

      {!compact && (
        <p className="text-[10px] leading-relaxed text-[var(--fude-text-muted)]">
          Romaji memakai indeks bacaan Fude, lalu mencoba transliterasi kalimat penuh jika ada kanji yang belum tercakup. Audio memakai pemutar teks dengan fallback suara browser.
        </p>
      )}
    </div>
  );
}