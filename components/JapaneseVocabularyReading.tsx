"use client";

import type { ReactNode } from "react";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";

interface Props {
  reading: string;
  children?: ReactNode;
  meaning?: ReactNode;
  kanaClassName?: string;
  romajiClassName?: string;
  translationClassName?: string;
  contentClassName?: string;
  wrapperClassName?: string;
  allowIndexFallback?: boolean;
}

export default function JapaneseVocabularyReading({
  reading,
  children,
  meaning,
  kanaClassName = "mt-1 font-mincho text-base leading-relaxed text-[#D6AD4F]",
  romajiClassName = "mt-1 text-sm italic leading-relaxed text-[#A9A398]",
  translationClassName = "mt-2 text-sm leading-6 text-[#A9A398]",
  contentClassName = "font-mincho text-lg font-bold leading-relaxed text-[#F1EBDD]",
  wrapperClassName = "",
  allowIndexFallback = true,
}: Props) {
  const parts = reading.split(/\s*[·•]\s*/);
  const firstPart = (parts[0] ?? "").trim();
  const hasKana = /[ぁ-ゖァ-ヺ]/.test(firstPart);
  const kana = hasKana ? firstPart : "";
  // Gunakan romaji yang sudah ditulis dan diperiksa manual pada data pelajaran.
  const romaji = parts.length > 1
    ? parts.slice(1).join(" · ").trim()
    : "";
  const needsKana = typeof children === "string"
    ? /[\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶ0-9０-９]/.test(children)
    : Boolean(children);

  const consistentRomajiClassName = [
    ...romajiClassName.split(" ").filter((className) => !className.startsWith("text-[#")),
    "text-[#D9B66D]",
    "irodori-romaji",
  ].join(" ");

  // Pertahankan bentuk lama bagi pemanggil yang hanya meminta baris bacaan.
  if (children === undefined && meaning === undefined) {
    return (
      <span className={"block min-w-0 " + wrapperClassName}>
        {kana && <span className={kanaClassName + " block"}>（{kana}）</span>}
        {romaji && <span className={consistentRomajiClassName + " block"}>{romaji}</span>}
      </span>
    );
  }

  return (
    <div className={"min-w-0 " + wrapperClassName}>
      <JapaneseReading
        kana={needsKana ? kana : undefined}
        romaji={romaji || undefined}
        translation={meaning}
        allowAutomaticRomaji={false}
        contentClassName={contentClassName}
        kanaClassName={kanaClassName}
        romajiClassName={consistentRomajiClassName}
        translationClassName={translationClassName}
        allowIndexFallback={allowIndexFallback}
      >
        {children}
      </JapaneseReading>
      {children !== undefined && (
        <IrodoriVocabularyAudioButton word={children} reading={reading} />
      )}
    </div>
  );
}
