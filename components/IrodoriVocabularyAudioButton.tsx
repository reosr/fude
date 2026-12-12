"use client";

import { isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { toHiragana } from "wanakana";
import audioIndexData from "@/data/irodori-vocab-audio-index.json";
import PracticalAudioButton from "@/components/PracticalAudioButton";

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

export default function IrodoriVocabularyAudioButton({ word, reading }: Props) {
  const pathname = usePathname();
  const route = pathname.match(
    /^\/irodori\/(starter|elementary-1|elementary-2|pre-intermediate)\/lesson-(\d+)(?:\/|$)/
  );

  // Jangan sembunyikan tombol jika struktur URL halaman berbeda.
  // Rekaman spesifik pelajaran dipakai saat rute dikenali; selain itu TTS tetap tersedia.
  const courseId = !route
    ? ""
    : route[1] === "elementary-1"
      ? "elementary1"
      : route[1] === "elementary-2"
        ? "elementary2"
        : route[1];

  const wordText = normalize(getVisibleJapaneseText(word));
  const readingHead = reading.split(/\s*[·•]\s*/)[0]?.trim() ?? "";
  const kana = getKanaReading(readingHead)
    || (/^[ぁ-ゖァ-ヺー]+$/.test(wordText) ? wordText : "");

  if (!wordText) return null;

  const lessonKey = route ? `${courseId}/${Number(route[2])}` : "";
  const lessonEntries = lessonKey ? audioIndex[lessonKey] ?? {} : {};
  const exactKey = kana ? JSON.stringify([wordText, kana]) : "";
  let audioSrc = exactKey ? lessonEntries[exactKey] : undefined;

  // Some older lesson cards only store romaji beside a Japanese term.
  // Use the audio only when that kanji/kana surface has one unambiguous entry
  // in the current lesson; never guess among homographs.
  if (!audioSrc) {
    const matchingUrls = [...new Set(
      Object.entries(lessonEntries)
        .filter(([key]) => {
          try {
            const [indexedWord] = JSON.parse(key) as [string, string];
            return indexedWord === wordText;
          } catch {
            return false;
          }
        })
        .map(([, url]) => url)
    )];
    if (matchingUrls.length === 1) audioSrc = matchingUrls[0];
  }

  // Tombol tetap ditampilkan untuk semua kosakata Irodori. Jika file rekaman
  // tidak ada, pakai bacaan kana, atau teks Jepang aslinya sebagai fallback TTS.
  const fallbackText = kana || wordText;

  return (
    <div className="mt-2 flex justify-end">
      <PracticalAudioButton
        src={audioSrc}
        fallbackText={audioSrc ? undefined : fallbackText}
        label="Dengar"
      />
    </div>
  );
}
