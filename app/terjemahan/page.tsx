"use client";

import { useState, useEffect } from "react";
import { Volume2, Copy, Check } from "lucide-react";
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

function getCachedTranslation(
  key: string
): string | null {
  try {
    const cache = readTranslationCache();
    const entry = cache[key];
    if (
      !entry ||
      typeof entry.translation !== "string" ||
      typeof entry.savedAt !== "number" ||
      Date.now() - entry.savedAt > TRANSLATION_CACHE_TTL
    ) {
      return null;
    }
    return entry.translation;
  } catch {
    return null;
  }
}

function saveCachedTranslation(key: string, translation: string): void {
  try {
    const now = Date.now();
    const cache = readTranslationCache();
    cache[key] = { translation, savedAt: now };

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
 * Ubah teks Jepang ke romaji hanya melalui bacaan yang sudah ada di indeks
 * bacaan Fude. Jika ada kanji yang belum dapat dibaca dengan yakin, kosongkan.
 */
function getJapaneseRomaji(text: string): string {
  if (!hasJapanese(text)) return "";

  const reading = extractKanaFromRubyHtml(text, true);
  if (!reading?.kana) return "";

  try {
    return toRomaji(reading.kana).trim();
  } catch {
    return "";
  }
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

export default function Terjemahan() {
  const { speed } = useAudioSpeed();
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [inputRomaji, setInputRomaji] = useState("");
  const [resultRomaji, setResultRomaji] = useState("");
  const [dictionaryMatches, setDictionaryMatches] = useState<FudeTranslationEntry[]>([]);
  const [resultSource, setResultSource] = useState<TranslationSource>("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    if (!input.trim()) {
      setResult("");
      setInputRomaji("");
      setResultRomaji("");
      setDictionaryMatches([]);
      setResultSource("");
      setIsLoading(false);
      return;
    }

    const normalizedInput = input.trim();
    const isJapaneseInput = hasJapanese(normalizedInput);
    const direction: TranslationDirection = isJapaneseInput ? "ja-id" : "id-ja";
    const cacheKey = getCacheKey(normalizedInput, direction);

    setIsLoading(true);
    setInputRomaji("");
    setResultRomaji("");
    setDictionaryMatches([]);
    setResultSource("");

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
            setInputRomaji(
              joinUnique(dictionaryEntries.map((entry) => entry.romaji)) ||
              getJapaneseRomaji(normalizedInput)
            );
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
          const refinedCachedTranslation = isJapaneseInput
            ? cachedTranslation
            : clarifyIndonesianSurfaceLocation(normalizedInput, cachedTranslation);
          setResult(refinedCachedTranslation);
          setResultSource("cache");

          if (isJapaneseInput) {
            setInputRomaji(getJapaneseRomaji(normalizedInput));
          } else if (hasJapanese(refinedCachedTranslation)) {
            setResultRomaji(getJapaneseRomaji(refinedCachedTranslation));
          }
          if (refinedCachedTranslation !== cachedTranslation) {
            saveCachedTranslation(cacheKey, refinedCachedTranslation);
          }
          return;
        }

        // 3. Hanya teks yang belum ada di kamus/cache yang diteruskan ke Google.
        if (isJapaneseInput) {
          setInputRomaji(getJapaneseRomaji(normalizedInput));
        }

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
          "https://translate.googleapis.com/translate_a/single?" + params.toString()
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
        saveCachedTranslation(cacheKey, translatedText);

        if (!isJapaneseInput && hasJapanese(translatedText)) {
          setResultRomaji(getJapaneseRomaji(translatedText));
        }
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
      window.clearTimeout(timer);
    };
  }, [input]);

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

  const handleSpeak = () => {
    if (!result) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(result);
    utterance.lang = hasJapanese(result) ? "ja-JP" : "id-ID";
    utterance.rate = speed;
    window.speechSynthesis.speak(utterance);
  };

  const isJapaneseInput = hasJapanese(input);

  return (
    <div className="space-y-6 pb-10 max-w-3xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-[#EAE6DD]">Terjemahan</h2>
        <p className="text-[#A3A099] text-sm mt-1">
          Ketik kata atau kalimat. Hasil terjemahan muncul otomatis.
        </p>
        <p className="mt-2 text-[10px] leading-relaxed text-[#817A73]">
          Kata yang tersedia di kamus Fude diproses langsung. Kalimat dan kata di luar kamus menggunakan Google Translate.
        </p>
      </div>

      <div className="bg-[#1E1D1B]/80 backdrop-blur-md border border-[#33312E] rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 relative border-b border-[#33312E]">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ketik kata atau kalimat di sini..."
            className="w-full bg-transparent text-[#EAE6DD] placeholder-[#A3A099] resize-none focus:outline-none min-h-[120px]"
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

        <div className="p-4 bg-[#121110]/50 min-h-[160px] relative">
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
                  <Volume2 size={14} /> Dengar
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

      <p className="text-[10px] leading-relaxed text-[#817A73]">
        Romaji menggunakan bacaan yang tersedia di indeks Fude. Jika bacaan kanji tidak dapat dipastikan, romaji tidak ditampilkan daripada menebak. Cache terjemahan hanya tersimpan di browser yang digunakan.
      </p>
    </div>
  );
}
