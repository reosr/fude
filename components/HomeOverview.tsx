"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { getProgress } from "../lib/progress";
import GoogleAuthButton from "./GoogleAuthButton";
import LevelBadge from "./LevelBadge";
import ProfilePicture from "./ProfilePicture";
import RankFrame, { useRankStyle } from "./RankFrame";
import { getProfilePhotoSnapshot, PROFILE_PHOTO_UPDATED_EVENT } from "../lib/profile-photo";
import { assetUrl } from "../lib/asset-url";
import { CountUp } from "./CountUp";
import {
  DEFAULT_PROFILE,
  getFudeProfile,
  getFudeXp,
  getLevelInfo,
  PROFILE_UPDATED_EVENT,
  XP_UPDATED_EVENT,
  type FudeProfile,
} from "../lib/gamification";

interface BabTitle {
  bab: number | string;
  title?: string;
}

interface HomeOverviewProps {
  babTitles: BabTitle[];
}

const TOTAL_BAB = 50;

// Tujuan tombol "Lanjut belajar": langsung membuka sesi interaktif bab aktif
// (/belajar?sesi=<bab>); Peta Belajar tetap jadi fallback kalau sesi tak tersedia.
const CONTINUE_HREF = "/belajar";

export default function HomeOverview({ babTitles }: HomeOverviewProps) {
  const [currentBab, setCurrentBab] = useState<number>(1);
  const [ready, setReady] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [profileReady, setProfileReady] = useState(false);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [photoReady, setPhotoReady] = useState(false);
  const [levelInfo, setLevelInfo] = useState(() => getLevelInfo(0));
  // Animasi naik level: bar diisi sampai penuh dulu, baru di-reset ke 0 dan mengisi progres level baru.
  const displayedInfoRef = useRef(levelInfo);
  const latestInfoRef = useRef<ReturnType<typeof getLevelInfo> | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);
  const firstXpSyncRef = useRef(true);
  const [barInstant, setBarInstant] = useState(false);
  const rankStyle = useRankStyle(levelInfo.level);
  const heroBg = assetUrl("/images/themes/japanese-folklore/Kitsune Shrine Beneath a Dragon Sky.webp");

  useEffect(() => {
    let outer = 0;
    let inner = 0;

    const hydrationTimeout = window.setTimeout(() => {
      setCurrentBab(getProgress());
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

  // Profil, foto, dan EXP untuk avatar berbingkai di hero.
  useEffect(() => {
    let active = true;
    let photoUrl: string | null = null;
    let photoKey: string | null | undefined = undefined;

    const refreshPhoto = async () => {
      try {
        const snapshot = await getProfilePhotoSnapshot();
        if (!active) return;
        if (snapshot.key !== photoKey) {
          photoKey = snapshot.key;
          const previous = photoUrl;
          photoUrl = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
          setPhotoSrc(photoUrl);
          if (previous) {
            window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
          }
        }
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
      } finally {
        if (active) setPhotoReady(true);
      }
    };
    const photoFallback = window.setTimeout(() => setPhotoReady(true), 1500);
    const refreshProfile = () => {
      setProfile(getFudeProfile());
      setProfileReady(true);
      void refreshPhoto();
    };
    const applyInfo = (info: ReturnType<typeof getLevelInfo>) => {
      displayedInfoRef.current = info;
      setLevelInfo(info);
    };
    const refreshXp = () => {
      const next = getLevelInfo(getFudeXp());
      // Sinkronisasi pertama (saat halaman dimuat): langsung tampil tanpa animasi naik level.
      if (firstXpSyncRef.current) {
        firstXpSyncRef.current = false;
        applyInfo(next);
        return;
      }
      // Masih animasi naik level: simpan nilai terbaru, terapkan setelah animasi selesai.
      if (levelUpTimerRef.current !== null) {
        latestInfoRef.current = next;
        return;
      }
      const shown = displayedInfoRef.current;
      if (next.level > shown.level) {
        // 1) Isi bar sampai penuh pada level lama.
        applyInfo({ ...shown, currentExp: shown.requiredExp, progressPercent: 100 });
        levelUpTimerRef.current = window.setTimeout(() => {
          const final = latestInfoRef.current ?? next;
          latestInfoRef.current = null;
          // 2) Reset bar ke 0 tanpa animasi mundur, lalu isi ke progres level baru.
          setBarInstant(true);
          applyInfo({ ...final, currentExp: 0, progressPercent: 0 });
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              setBarInstant(false);
              applyInfo(final);
              levelUpTimerRef.current = null;
            });
          });
        }, 1050);
      } else {
        applyInfo(next);
      }
    };
    const refreshAll = () => {
      refreshProfile();
      refreshXp();
    };

    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener(XP_UPDATED_EVENT, refreshXp);
    window.addEventListener("storage", refreshAll);
    refreshAll();

    return () => {
      active = false;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener(XP_UPDATED_EVENT, refreshXp);
      window.removeEventListener("storage", refreshAll);
      window.clearTimeout(photoFallback);
      if (levelUpTimerRef.current !== null) {
        window.clearTimeout(levelUpTimerRef.current);
        levelUpTimerRef.current = null;
      }
    };
  }, []);

  const heroReady = ready && profileReady && photoReady;
  const fade = `transition-opacity duration-300 motion-reduce:transition-none ${
    heroReady ? "opacity-100" : "opacity-0"
  }`;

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
      <div className="fude-home-hero relative bg-[#1E1D1B] border border-[#33312E] rounded-3xl overflow-hidden shadow-2xl min-h-[16rem] md:h-80 flex flex-col justify-center px-6 pt-[4.75rem] pb-8 md:px-12 md:py-0">
        <div className="absolute inset-0 z-0">
          <Image
            src={heroBg}
            alt="Latar pemandangan Jepang"
            fill
            sizes="100vw"
            quality={75}
            loading="eager"
            fetchPriority="high"
            className="fude-home-hero-image w-full h-full object-cover opacity-40"
          />
          <div className="fude-home-hero-overlay absolute inset-0 bg-gradient-to-r from-[#121110] via-[#121110]/80 to-transparent"></div>
        </div>

        {/* HP: avatar + judul di baris atas, bar XP dan lencana selebar kartu di bawahnya.
            Desktop: avatar di kiri, semua teks bertumpuk di kanan. */}
        <div className="relative z-10 grid grid-cols-[auto_1fr] items-center gap-x-9 gap-y-4 md:gap-x-14 md:gap-y-3">
          <Link
            href="/profil"
            aria-label="Buka profil"
            className={`relative ml-5 block shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EAE6DD] md:row-span-3 md:ml-4 ${fade}`}
          >
            <RankFrame
              level={levelInfo.level}
              className="h-[72px] w-[72px] md:h-[104px] md:w-[104px]"
              innerBackground="#121110"
              overlay={
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-1.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border bg-[#121110] px-2.5 py-0.5 text-[10px] font-black tabular-nums"
                  style={{
                    borderColor: `rgb(${rankStyle.color})`,
                    color: `rgb(${rankStyle.color})`,
                  }}
                >
                  LV {levelInfo.level}
                </span>
              }
            >
              <div className="flex h-full w-full items-center justify-center">
                <span className="flex origin-center scale-[0.76] md:scale-100">
                  <ProfilePicture
                    photoSrc={photoSrc}
                    photoPositionX={profile.photoPositionX}
                    photoPositionY={profile.photoPositionY}
                    photoZoom={profile.photoZoom}
                    size={88}
                    className="shrink-0"
                  />
                </span>
              </div>
            </RankFrame>
          </Link>

          <div className="min-w-0 md:col-start-2">
            <h2 className="fude-home-hero-title text-xl sm:text-3xl md:text-5xl font-bold text-[#EAE6DD] mb-1 md:mb-2 font-mincho whitespace-nowrap">
              おかえりなさい
            </h2>
            <p className="fude-home-hero-subtitle text-xs sm:text-sm md:text-lg text-[#A3A099]">
              Selamat datang kembali,{" "}
              <span
                className={`font-semibold break-words transition-opacity duration-300 motion-reduce:transition-none ${
                  heroReady ? "opacity-100" : "opacity-0"
                }`}
              >
                {profile.name.trim() || DEFAULT_PROFILE.name}
              </span>
              .
            </p>
          </div>

          <div className={`col-span-2 mt-4 flex items-center gap-3 md:col-span-1 md:col-start-2 md:mt-0 md:max-w-xs ${fade}`}>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#33312E]"
              role="progressbar"
              aria-label="Progres EXP menuju level berikutnya"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(levelInfo.progressPercent)}
            >
              <div
                className={
                  "h-full rounded-full motion-reduce:transition-none " +
                  (barInstant ? "transition-none" : "transition-[width] duration-1000")
                }
                style={{
                  width: `${barOn ? levelInfo.progressPercent : 0}%`,
                  background: `rgb(${rankStyle.color})`,
                }}
              />
            </div>
            <span className="whitespace-nowrap text-[11px] tabular-nums text-[#A3A099] md:text-xs">
              <CountUp value={levelInfo.currentExp} enabled={barOn} /> / {levelInfo.requiredExp} XP
            </span>
          </div>

          <div className={`col-span-2 flex md:col-span-1 md:col-start-2 ${fade}`}>
            <LevelBadge currentBab={currentBab} />
          </div>
        </div>

        <div className={`fude-home-hero-watermark absolute right-4 md:right-12 top-1/2 -translate-y-1/2 text-[120px] md:text-[180px] font-mincho font-bold pointer-events-none select-none transition-opacity duration-300 motion-reduce:transition-none ${heroReady ? "opacity-30" : "opacity-0"}`} style={{ color: `rgb(${rankStyle.color})` }}>
          筆
        </div>

        {/* Tombol akun (masuk/keluar) langsung di beranda. */}
        <div className="absolute right-3 top-3 z-20 md:right-6 md:top-5">
          <GoogleAuthButton variant="chip" avatarSrc={photoSrc} />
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
            href={`${CONTINUE_HREF}?sesi=${currentBab}`}
            className="fude-btn fude-home-progress-action group shrink-0 px-6 py-3 text-sm"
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