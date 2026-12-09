"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { BookOpen, BookText, Layers, Home, BookA, Sparkles, MessagesSquare, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import ProfilePicture from "./ProfilePicture";
import { getProfilePhoto, PROFILE_PHOTO_UPDATED_EVENT } from "../lib/profile-photo";
import {
  getFudeProfile,
  getFudeXp,
  getLevelInfo,
  saveFudeProfile,
  PROFILE_UPDATED_EVENT,
  XP_UPDATED_EVENT,
  type FudeProfile,
} from "../lib/gamification";

const tabs = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/belajar", label: "Belajar", icon: BookOpen },
  { href: "/ungkapan-praktis", label: "Ungkapan Praktis", icon: MessagesSquare },
  { href: "/kosakata", label: "Kosakata", icon: BookText },
  { href: "/flashcard", label: "Flashcard", icon: Layers },
  { href: "/konjugasi", label: "Konjugasi", icon: BookA },
];

type XpFeedback = {
  id: number;
  amount: number;
  level: number;
  leveledUp: boolean;
};

export default function Sidebar() {
  const path = usePathname();
  const [profile, setProfile] = useState<FudeProfile>({
    name: "Pelajar Fude",
    avatar: "筆",
  });
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [levelInfo, setLevelInfo] = useState(() => getLevelInfo(0));
  const [xpFeedback, setXpFeedback] = useState<XpFeedback | null>(null);
  // Keep the first render identical on server and client. The saved
  // preference is restored in the effect below after hydration.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("fude-sidebar-collapsed", sidebarCollapsed);
    return () => {
      document.body.classList.remove("fude-sidebar-collapsed");
    };
  }, [sidebarCollapsed]);

  const updateSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);
    saveFudeProfile({ sidebarCollapsed: collapsed });
  };

  const previousXpRef = useRef<number | null>(null);
  const xpFeedbackIdRef = useRef(0);
  const xpFeedbackTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    let currentPhotoUrl: string | null = null;

    const refreshPhoto = async () => {
      try {
        const blob = await getProfilePhoto();
        if (!active) return;

        if (currentPhotoUrl) URL.revokeObjectURL(currentPhotoUrl);
        currentPhotoUrl = blob ? URL.createObjectURL(blob) : null;
        setPhotoSrc(currentPhotoUrl);
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
      }
    };

    const refreshProfile = () => {
      const nextProfile = getFudeProfile();
      setProfile(nextProfile);
      setSidebarCollapsed(nextProfile.sidebarCollapsed ?? false);
      void refreshPhoto();
    };

    const refreshXp = (showFeedback = false) => {
      const currentXp = getFudeXp();
      const previousXp = previousXpRef.current;
      const nextLevelInfo = getLevelInfo(currentXp);

      previousXpRef.current = currentXp;
      setLevelInfo(nextLevelInfo);

      if (!showFeedback || previousXp === null || currentXp <= previousXp) {
        return;
      }

      const gainedXp = currentXp - previousXp;
      const previousLevel = getLevelInfo(previousXp).level;
      const leveledUp = nextLevelInfo.level > previousLevel;
      const nextFeedbackId = xpFeedbackIdRef.current + 1;
      xpFeedbackIdRef.current = nextFeedbackId;

      setXpFeedback((previous) => ({
        id: nextFeedbackId,
        amount: (previous?.amount ?? 0) + gainedXp,
        level: nextLevelInfo.level,
        leveledUp: Boolean(previous?.leveledUp || leveledUp),
      }));

      if (xpFeedbackTimeoutRef.current !== null) {
        window.clearTimeout(xpFeedbackTimeoutRef.current);
      }

      xpFeedbackTimeoutRef.current = window.setTimeout(() => {
        setXpFeedback(null);
        xpFeedbackTimeoutRef.current = null;
      }, 2200);
    };

    const handleXpUpdate = () => refreshXp(true);

    const refreshAll = () => {
      refreshProfile();
      refreshXp();
    };

    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener(XP_UPDATED_EVENT, handleXpUpdate);
    window.addEventListener("storage", refreshAll);

    refreshAll();

    return () => {
      active = false;
      if (currentPhotoUrl) URL.revokeObjectURL(currentPhotoUrl);
      if (xpFeedbackTimeoutRef.current !== null) {
        window.clearTimeout(xpFeedbackTimeoutRef.current);
      }
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, refreshPhoto);
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener(XP_UPDATED_EVENT, handleXpUpdate);
      window.removeEventListener("storage", refreshAll);
    };
  }, []);

  const expBar = (
    <div className="mt-3">
      <div className="flex justify-between items-center text-[10px] font-bold mb-1.5">
        <span className="text-[#A3A099]">PENGALAMAN</span>
        <span className="text-[#EAE6DD] tabular-nums">
          {levelInfo.currentExp} / {levelInfo.requiredExp} EXP
        </span>
      </div>
      <div
        className="w-full h-2 bg-[#121110] rounded-full overflow-hidden"
        role="progressbar"
        aria-label="EXP menuju level berikutnya"
        aria-valuenow={levelInfo.currentExp}
        aria-valuemin={0}
        aria-valuemax={levelInfo.requiredExp}
      >
        <div
          className="h-full bg-gradient-to-r from-[#C93438] to-[#B8860B] rounded-full transition-all duration-700 ease-out"
          style={{ width: `${levelInfo.progressPercent}%` }}
        />
      </div>
      <p className="text-[10px] text-[#817A73] mt-1.5 text-right">
        {levelInfo.remainingExp} EXP menuju level berikutnya
      </p>
    </div>
  );

  return (
    <>
      {path !== "/profil" && (
        <Link
          href="/profil"
          aria-label={`Profil ${profile.name}, level ${levelInfo.level}`}
          className="md:hidden fixed left-1/2 top-3 z-[60] inline-flex w-[min(210px,calc(100vw-210px))] -translate-x-1/2 items-center gap-2 rounded-xl border border-[#B8860B]/40 bg-[#1A1918]/95 px-2 py-1.5 shadow-lg shadow-black/35 backdrop-blur-md transition-colors hover:bg-[#262523] max-[380px]:h-[46px] max-[380px]:w-[46px] max-[380px]:justify-center max-[380px]:rounded-full max-[380px]:p-0"
        >
          <ProfilePicture
            photoSrc={photoSrc}
            photoPositionX={profile.photoPositionX}
            photoPositionY={profile.photoPositionY}
            photoZoom={profile.photoZoom}
            size={46}
          />
          <div className="min-w-0 flex-1 max-[380px]:hidden">
            <p className="max-w-[128px] truncate text-[12px] font-bold leading-tight text-[#EAE6DD]">
              {profile.name}
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-[9px] font-bold tracking-wide text-[#D6AD4F]">
                LV. {levelInfo.level}
              </span>
              <span className="text-[9px] tabular-nums text-[#A3A099]">
                {levelInfo.currentExp}/{levelInfo.requiredExp} EXP
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#0D0C0B]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C93438] to-[#D6AD4F] transition-all duration-700 ease-out"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </Link>
      )}

      {xpFeedback && (
        <div
          key={xpFeedback.id}
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 z-[120] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
        >
          <div className="fude-xp-feedback flex min-w-[205px] items-center gap-3 rounded-2xl border border-[#B8860B]/45 bg-[#1E1D1B]/95 px-4 py-3 shadow-[0_14px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#E2BC62]">
              <Sparkles size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#B8860B]">
                EXP DIDAPATKAN
              </p>
              <p className="text-[18px] font-black leading-tight tabular-nums text-[#EAE6DD]">
                +{xpFeedback.amount} EXP
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#A3A099]">
                {xpFeedback.leveledUp
                  ? `NAIK LEVEL · SEKARANG LV. ${xpFeedback.level}`
                  : "Progres belajarmu bertambah"}
              </p>
            </div>
          </div>
        </div>
      )}

      <aside
        aria-label="Navigasi utama"
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:border-r md:border-[#33312E]/50 md:bg-[#1A1918]/90 md:backdrop-blur-xl z-40 overflow-hidden transition-[width] duration-300 ease-in-out ${
          sidebarCollapsed ? "md:w-16" : "md:w-64"
        }`}
      >
        <div
          className={`flex shrink-0 items-center border-b border-[#33312E]/50 ${
            sidebarCollapsed
              ? "md:w-16 md:min-w-16 md:shrink-0 justify-center p-3"
              : "md:w-64 md:min-w-[16rem] md:shrink-0 gap-3 p-6"
          }`}
        >
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => updateSidebarCollapsed(false)}
              aria-label="Tampilkan sidebar penuh"
              title="Tampilkan sidebar penuh"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#D6AD4F] transition-colors hover:bg-[#33312E] hover:text-[#EAE6DD]"
            >
              <PanelLeftOpen size={19} />
            </button>
          ) : (
            <>
              <Image
                src="/logo.webp"
                alt="Logo Fude"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h1 className="whitespace-nowrap text-xl font-bold text-[#EAE6DD]">Fude</h1>
                <p className="mt-0.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-[#A3A099]">
                  Nol sampai N1
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateSidebarCollapsed(true)}
                aria-label="Ciutkan sidebar"
                title="Ciutkan sidebar"
                className="ml-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#A3A099] transition-colors hover:bg-[#33312E] hover:text-[#EAE6DD]"
              >
                <PanelLeftClose size={18} />
              </button>
            </>
          )}
        </div>

        <nav
          aria-label="Menu utama"
          className={`flex-1 ${
            sidebarCollapsed
              ? "md:w-16 md:min-w-16 md:shrink-0 p-2"
              : "md:w-64 md:min-w-[16rem] md:shrink-0 p-3"
          }`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = path === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
                title={sidebarCollapsed ? tab.label : undefined}
                className={`mb-1 flex items-center rounded-xl transition-all ${
                  sidebarCollapsed
                    ? "mx-auto h-11 w-11 justify-center px-0"
                    : "gap-3 px-4 py-3"
                } ${
                  isActive
                    ? "bg-[#C93438] text-white shadow-lg shadow-[#C93438]/20"
                    : "text-[#A3A099] hover:bg-[#262523] hover:text-[#EAE6DD]"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                {!sidebarCollapsed && (
                  <span className="flex-1 whitespace-nowrap text-sm font-medium">{tab.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div
          className={`shrink-0 border-t border-[#33312E]/50 ${
            sidebarCollapsed
              ? "md:w-16 md:min-w-16 md:shrink-0 p-2"
              : "md:w-64 md:min-w-[16rem] md:shrink-0 p-4"
          }`}
        >
          {sidebarCollapsed ? (
            <Link
              href="/profil"
              aria-label="Profil akun"
              title="Profil akun"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[#33312E]"
            >
              <ProfilePicture
                photoSrc={photoSrc}
                photoPositionX={profile.photoPositionX}
                photoPositionY={profile.photoPositionY}
                photoZoom={profile.photoZoom}
                size={36}
              />
            </Link>
          ) : (
            <Link
              href="/profil"
              className="group block rounded-xl bg-[#262523] p-3 transition-all hover:bg-[#33312E]"
            >
              <div className="flex items-center gap-3">
                <ProfilePicture
                  photoSrc={photoSrc}
                  photoPositionX={profile.photoPositionX}
                  photoPositionY={profile.photoPositionY}
                  photoZoom={profile.photoZoom}
                  size={46}
                />
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-sm font-bold text-[#EAE6DD] group-hover:text-white">
                    {profile.name}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#B8860B]">
                    {levelInfo.rank} · LV. {levelInfo.level}
                  </p>
                </div>
              </div>
              {expBar}
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
