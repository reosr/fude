"use client";

import { useState, useEffect } from "react";
import { Volume2, Copy, Check } from "lucide-react";
import { useAudioSpeed } from "@/components/AudioSpeedProvider";

function hasJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/.test(text);
}

async function getJapaneseRomaji(
  text: string,
  signal: AbortSignal
): Promise<string> {
  if (!hasJapanese(text)) return "";

  const params = new URLSearchParams();
  params.append("client", "gtx");
  params.append("sl", "ja");
  params.append("tl", "en");
  params.append("dt", "t");
  params.append("dt", "rm");
  params.append("q", text);

  try {
    const response = await fetch(
      `https://translate.googleapis.com/translate_a/single?${params.toString()}`,
      { signal }
    );

    if (response.ok) {
      const data: unknown = await response.json();
      const segments =
        Array.isArray(data) && Array.isArray(data[0]) ? data[0] : [];

      const romanizedText = segments
        .map((segment: unknown) => {
          if (Array.isArray(segment) && typeof segment[2] === "string") {
            return segment[2];
          }
          return "";
        })
        .join("")
        .trim();

      if (
        romanizedText &&
        /[A-Za-z]/.test(romanizedText) &&
        !hasJapanese(romanizedText)
      ) {
        return romanizedText;
      }
    }
  } catch (error) {
    if (signal.aborted) throw error;
    // Kana-only fallback below is deterministic and does not guess kanji readings.
  }

  // WanaKana accurately converts kana, but does not infer readings for kanji.
  // Never show a partial or guessed romaji string for kanji-containing text.
  if (!/[\u3400-\u9FFF]/.test(text)) {
    const { toRomaji } = await import("wanakana");
    return toRomaji(text);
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

export default function Terjemahan() {
  const { speed } = useAudioSpeed();
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [inputRomaji, setInputRomaji] = useState("");
  const [resultRomaji, setResultRomaji] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;

    if (!input.trim()) {
      setResult("");
      setInputRomaji("");
      setResultRomaji("");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setInputRomaji("");
    setResultRomaji("");

    const timer = window.setTimeout(async () => {
      controller = new AbortController();

      try {
        const isJapaneseInput = hasJapanese(input);
        const targetLang = isJapaneseInput ? "id" : "ja";
        const params = new URLSearchParams({
          client: "gtx",
          sl: "auto",
          tl: targetLang,
          dt: "t",
          q: input,
        });

        const response = await fetch(
          `https://translate.googleapis.com/translate_a/single?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Translation request failed: ${response.status}`);
        }

        const data: unknown = await response.json();
        const translatedText = readTranslatedText(data);

        if (!translatedText) {
          throw new Error("Translation response was empty.");
        }

        if (!active) return;
        setResult(translatedText);

        const japaneseText = isJapaneseInput
          ? input
          : hasJapanese(translatedText)
            ? translatedText
            : "";

        if (japaneseText) {
          try {
            const romaji = await getJapaneseRomaji(
              japaneseText,
              controller.signal
            );
            if (active) {
              if (isJapaneseInput) setInputRomaji(romaji);
              else setResultRomaji(romaji);
            }
          } catch (error) {
            if (!controller.signal.aborted) {
              console.warn("Romaji belum tersedia:", error);
            }
          }
        }
      } catch (error) {
        if (controller?.signal.aborted) return;
        console.error(error);
        if (active) {
          setResult("Terjemahan belum tersedia. Coba lagi.");
          setInputRomaji("");
          setResultRomaji("");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller?.abort();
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
          Menggunakan Google Translate. Periksa kembali ungkapan formal, konteks, dan makna yang memiliki beberapa kemungkinan.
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
              <p className="selectable-text text-xl font-medium text-[#EAE6DD] leading-relaxed">
                {result}
              </p>
              {resultRomaji && hasJapanese(result) && (
                <p className="mt-2 border-t border-[#33312E]/70 pt-2 text-xs leading-relaxed text-[#D9B66D]">
                  <span className="mr-1 font-bold text-[#A3A099]">Romaji</span>
                  {resultRomaji}
                </p>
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
        Romaji dibuat otomatis sebagai panduan baca. Bacaan kanji dapat berubah mengikuti kata dan konteks; untuk hasil yang tidak pasti, romaji tidak akan ditampilkan daripada menebak.
      </p>
    </div>
  );
}
