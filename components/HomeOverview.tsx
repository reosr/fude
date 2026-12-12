"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { getProgress } from "../lib/progress";
import LevelBadge from "./LevelBadge";

interface BabTitle {
  bab: number | string;
  title?: string;
}

interface HomeOverviewProps {
  babTitles: BabTitle[];
}

const TOTAL_BAB = 50;

// Tujuan tombol "Lanjut belajar". Ganti bila halaman bab punya rute sendiri,
// misalnya fungsi yang mengembalikan `/belajar/${bab}`.
const CONTINUE_HREF = "/belajar";

export default function HomeOverview({ babTitles }: HomeOverviewProps) {
  const [currentBab, setCurrentBab] = useState<number>(1);
  const [ready, setReady] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const [heroBg, setHeroBg] = useState(
    "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop"
  );

  useEffect(() => {
    const heroImages = [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=1200&auto=format&fit=crop",
    ];

    let outer = 0;
    let inner = 0;

    const hydrationTimeout = window.setTimeout(() => {
      setCurrentBab(getProgress());
      setHeroBg(heroImages[Math.floor(Math.random() * heroImages.length)]);
      setReady(true);

      // Dua frame supaya bar sempat tampil kosong, lalu terisi dengan animasi.
      outer = window.requestAnimationFrame(() => {
        inner = window.requestAnimationFrame(() => setBarOn(true));
      });
    }, 0);

    return () => {
      window.clearTimeout(hydrationTimeout);
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, []);

  const currentBabData = babTitles.find(
    (b) => Number(b.bab) === Number(currentBab)
  );

  const allDone = currentBab > TOTAL_BAB;
  const completed = Math.min(TOTAL_BAB, Math.max(0, currentBab - 1));
  const percent = (completed / TOTAL_BAB) * 100;
  const babTitle = currentBabData?.title
    ? `Bab ${currentBab}: ${currentBabData.title}`
    : `Bab ${currentBab}`;

  return (
    <>
      {/* HERO SECTION */}
      <div className="fude-home-hero relative bg-[#1E1D1B] border border-[#33312E] rounded-3xl overflow-hidden shadow-2xl h-64 md:h-80 flex flex-col justify-center px-8 md:px-12">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroBg}
            alt="Latar pemandangan Jepang"
            fill
            sizes="100vw"
            unoptimized
            className="fude-home-hero-image w-full h-full object-cover opacity-40"
          />
          <div className="fude-home-hero-overlay absolute inset-0 bg-gradient-to-r from-[#121110] via-[#121110]/80 to-transparent"></div>
        </div>

        <div className="relative z-10">
          <h2 className="fude-home-hero-title text-4xl md:text-5xl font-bold text-[#EAE6DD] mb-2 font-mincho">
            おかえりなさい
          </h2>
          <p className="fude-home-hero-subtitle text-lg text-[#A3A099] mb-6">
            Selamat datang kembali, Pejuang N1.
          </p>
          <div className="flex gap-3">
            <LevelBadge currentBab={currentBab} />
          </div>
        </div>

        <div className="fude-home-hero-watermark absolute right-4 md:right-12 top-1/2 -translate-y-1/2 text-[120px] md:text-[180px] font-mincho font-bold text-[#C93438] opacity-30 pointer-events-none select-none">
          筆
        </div>
      </div>

      {/* KARTU LANJUTKAN BELAJAR */}
      <div className="fude-home-progress bg-gradient-to-br from-[#1E1D1B] to-[#121110] border border-[#C93438]/30 rounded-2xl p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_40px_-20px_rgba(0,0,0,0.7)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#C93438]/10 rounded-full blur-2xl -mr-10 -mt-10"></div>

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="fude-home-progress-label text-xs font-bold text-[#C93438] uppercase tracking-wider mb-1">
              Lanjutkan belajar
            </p>
            {ready ? (
              <h3 className="fude-home-progress-title text-2xl font-bold text-[#EAE6DD]">
                {allDone ? "Semua bab sudah selesai" : babTitle}
              </h3>
            ) : (
              <div
                className="h-8 w-64 max-w-full animate-pulse rounded-md bg-[#A3A099]/20"
                aria-hidden="true"
              />
            )}
          </div>

          <Link
            href={CONTINUE_HREF}
            className="fude-home-progress-action group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C93438] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#C93438]/20 transition-all hover:bg-[#B02A2E] active:scale-[0.98]"
          >
            {allDone ? "Buka materi" : "Lanjut belajar"}
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div
          className="fude-home-progress-track relative z-10 mt-5 h-2 overflow-hidden rounded-full bg-[#33312E]"
          role="progressbar"
          aria-label="Progres bab Minna no Nihongo"
          aria-valuemin={0}
          aria-valuemax={TOTAL_BAB}
          aria-valuenow={completed}
        >
          <div
            className="fude-home-progress-fill h-full rounded-full bg-[#C93438] shadow-[0_0_10px_rgba(201,52,56,0.5)] transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ width: `${barOn ? percent : 0}%` }}
          />
        </div>

        <p className="fude-home-progress-detail text-xs text-[#A3A099] mt-3 relative z-10">
          {ready ? `${completed} dari ${TOTAL_BAB} bab selesai` : "\u00A0"}
        </p>
      </div>
    </>
  );
}