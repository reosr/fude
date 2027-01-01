"use client";

import Image from "next/image";
import SpotlightLink from "./SpotlightLink";
import { Check, Lock } from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import {
  getJlptPrerequisiteLevel,
  isJlptLevelAvailable,
  isJlptLevelUnlockedBySets,
  isJlptSetOfLevel,
  useCompletedJlptSetIds,
} from "@/lib/jlpt-access";

interface JlptLevelCardProps {
  level: string;
  image: string;
  featured?: boolean;
  /** Jeda animasi muncul (ms), supaya kartu muncul bergantian. */
  delay?: number;
}

// Menghitung set yang id-nya memuat kode level (misal "n5-set-1" atau "N5_2").
function countForLevel(ids: string[], level: string): number {
  return ids.filter((id) => isJlptSetOfLevel(id, level)).length;
}

export default function JlptLevelCard({ level, image, featured = false, delay = 0 }: JlptLevelCardProps) {
  const completedSetIds = useCompletedJlptSetIds();
  const done = countForLevel(completedSetIds, level);
  const { isAdmin } = useAdminAccess();

  const available = isJlptLevelAvailable(level);
  const prerequisite = getJlptPrerequisiteLevel(level);
  // Level yang belum punya materi selalu terkunci, termasuk untuk admin.
  const unlocked =
    available &&
    (isAdmin || isJlptLevelUnlockedBySets(level, completedSetIds));
  const locked = !unlocked;

  const cardClassName = `fude-home-jlpt-card fude-akari-photo-card fude-rise group relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#33312E] bg-[#1E1D1B] p-4 text-center transition-all ${
    unlocked
      ? "hover:-translate-y-1 hover:border-[#B8860B] hover:shadow-xl hover:shadow-black/40 motion-reduce:transform-none motion-reduce:transition-none"
      : ""
  } ${featured ? "col-span-2 md:col-span-1" : ""}`;

  const content = (
    <>
      <Image
        src={image}
        alt=""
        fill
        sizes={featured
          ? "(max-width: 767px) 100vw, 20vw"
          : "(max-width: 767px) 50vw, 20vw"}
        quality={75}
        aria-hidden="true"
        className={`fude-akari-photo-card__image absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
          locked ? "opacity-35 saturate-50" : "opacity-70 group-hover:opacity-100"
        } ${
          image.includes("03_gerbang_torii") || ["N2", "N1"].includes(level)
            ? "scale-[1.4] group-hover:scale-[1.5]"
            : "group-hover:scale-110"
        }`}
      />
      <div className="fude-akari-photo-card__wash absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

      <span
        className={`fude-akari-photo-card__title relative z-10 text-4xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] transition-colors group-hover:text-[#B8860B] ${
          locked ? "opacity-70" : ""
        }`}
      >
        {level}
      </span>
      <span className="fude-akari-photo-card__muted relative z-10 mt-1 text-[10px] font-bold uppercase tracking-widest text-white/80 drop-shadow-md">
        Latihan Soal
      </span>

      {locked ? (
        <span className="fude-akari-photo-card__label relative z-10 mt-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white/75 backdrop-blur-sm">
          <Lock size={10} aria-hidden="true" />
          {available && prerequisite
            ? `Terkunci · 1 set ${prerequisite}`
            : "Segera hadir"}
        </span>
      ) : (
        done > 0 && (
          <span className="fude-akari-photo-card__label relative z-10 mt-2 inline-flex items-center gap-1 rounded-full border border-[#B8860B]/50 bg-black/55 px-2 py-0.5 text-[10px] font-bold text-[#D9A82B] backdrop-blur-sm">
            <Check size={10} aria-hidden="true" />
            {done} set selesai
          </span>
        )
      )}
    </>
  );

  if (!unlocked) {
    return (
      <div
        aria-disabled="true"
        aria-label={`Latihan JLPT ${level} terkunci${
          available && prerequisite
            ? `, selesaikan 1 set ${prerequisite} untuk membuka`
            : ", segera hadir"
        }`}
        style={{ animationDelay: `${delay}ms` }}
        className={cardClassName}
      >
        {content}
      </div>
    );
  }

  return (
    <SpotlightLink
      href={`/jlpt/${level}`}
      style={{ animationDelay: `${delay}ms` }}
      className={cardClassName}
    >
      {content}
    </SpotlightLink>
  );
}
