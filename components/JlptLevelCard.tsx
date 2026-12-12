"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { getCompletedJlptSetIds } from "@/lib/study-progress";

interface JlptLevelCardProps {
  level: string;
  kanji: string;
  featured?: boolean;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener("focus", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("focus", callback);
  };
}

// Snapshot berupa string supaya nilainya stabil antar pemanggilan.
function getSnapshot(): string {
  return getCompletedJlptSetIds().sort().join("|");
}

function getServerSnapshot(): string {
  return "";
}

// Menghitung set yang id-nya memuat kode level (misal "n5-set-1" atau "N5_2").
// Bila format id berbeda, hasilnya 0 dan lencana tidak tampil.
function countForLevel(snapshot: string, level: string): number {
  if (!snapshot) return 0;
  const pattern = new RegExp(`(^|[^a-z])${level}(?!\\d)`, "i");
  return snapshot.split("|").filter((id) => pattern.test(id)).length;
}

export default function JlptLevelCard({ level, kanji, featured = false }: JlptLevelCardProps) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const done = countForLevel(snapshot, level);

  return (
    <Link
      href={`/jlpt/${level}`}
      className={`fude-home-jlpt-card group relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#33312E] bg-[#1E1D1B] p-4 text-center transition-all hover:border-[#B8860B] ${
        featured ? "col-span-2 md:col-span-1" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -right-1 select-none font-serif text-[7rem] leading-none text-[#B8860B]/[0.12] transition-transform duration-500 group-hover:scale-110"
      >
        {kanji}
      </span>
      <div className="fude-home-jlpt-overlay absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

      <span className="relative z-10 text-4xl font-black text-[#EAE6DD] transition-colors group-hover:text-[#B8860B]">
        {level}
      </span>
      <span className="relative z-10 mt-1 text-[10px] font-bold uppercase tracking-widest text-[#EAE6DD]/70">
        Latihan Soal
      </span>

      {done > 0 && (
        <span className="relative z-10 mt-2 inline-flex items-center gap-1 rounded-full border border-[#B8860B]/40 bg-[#B8860B]/15 px-2 py-0.5 text-[10px] font-bold text-[#B8860B]">
          <Check size={10} aria-hidden="true" />
          {done} set selesai
        </span>
      )}
    </Link>
  );
}
