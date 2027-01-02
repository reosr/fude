"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles, Star } from "lucide-react";
import RankFrame, { getRankTier } from "@/components/RankFrame";
import ProfilePicture from "@/components/ProfilePicture";
import UnlockFxCanvas from "@/components/UnlockFxCanvas";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import {
  consumePendingRewardUnlocks,
  getFudeProfile,
  getRankForLevel,
  PROFILE_UPDATED_EVENT,
  REWARD_UNLOCK_EVENT,
  RANK_UNLOCK_EVENT,
  type RewardUnlockNotice,
} from "@/lib/gamification";
import { getProfilePhotoSnapshot, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";
import { usePerfTier } from "@/lib/use-perf-tier";

export const UNLOCK_CSS = `
@keyframes ru-backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes ru-frame-reveal {
  0% { opacity: 0; transform: scale(.18) rotate(-22deg); filter: blur(18px) brightness(2.8); }
  62% { opacity: 1; transform: scale(1.12) rotate(5deg); filter: blur(0) brightness(1.65); }
  82% { transform: scale(.96) rotate(-2deg); filter: brightness(1.2); }
  100% { opacity: 1; transform: scale(1) rotate(0); filter: brightness(1); }
}
@keyframes ru-item-label {
  0%, 55% { opacity: 0; transform: translateY(9px); letter-spacing: .5em; }
  100% { opacity: 1; transform: translateY(0); letter-spacing: .28em; }
}
@keyframes ru-title-reveal {
  0% { opacity: 0; transform: translateY(18px) scale(.88); filter: blur(8px); letter-spacing: .48em; }
  70% { opacity: 1; filter: blur(0); }
  100% { opacity: 1; transform: translateY(0) scale(1); letter-spacing: .22em; }
}
@keyframes ru-shine {
  0% { transform: translateX(-180%) skewX(-24deg); }
  100% { transform: translateX(460%) skewX(-24deg); }
}
@keyframes ru-button-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.ru-backdrop { animation: ru-backdrop-in .48s ease-out both; }
.ru-frame-reveal { animation: ru-frame-reveal 1.28s cubic-bezier(.16,.9,.25,1) .32s both; }
.ru-title { animation: ru-title-reveal .9s cubic-bezier(.16,.9,.25,1) 1.3s both; }
.ru-shine { animation: ru-shine 1.25s ease-in-out 2.15s both; }
.ru-button { animation: ru-button-in .55s ease-out 2.35s both; }

/* Seluruh isi modal mengikuti lebar dan tinggi layar, bukan hanya lingkaran hadiah. */
.ru-content { padding-block: clamp(4px, .9svh, 12px); }
.ru-header {
  margin-bottom: clamp(14px, 2.5svh, 24px);
  font-size: clamp(9px, 2.7vw, 12px);
  letter-spacing: clamp(.18em, 1.12vw, .42em);
}
.ru-stage {
  width: min(76vw, 350px, 38svh);
  height: min(76vw, 350px, 38svh);
  margin-block: 0 clamp(20px, 4svh, 38px);
}
.ru-frame-preview {
  width: min(64vw, 224px, 30svh);
  height: min(64vw, 224px, 30svh);
}
.ru-item-preview {
  width: min(56vw, 224px, 30svh);
  height: min(56vw, 224px, 30svh);
}
.ru-profile-picture {
  transform: scale(1);
  transform-origin: center;
}
.ru-item-title { margin-top: clamp(0px, .7svh, 8px); }
.ru-item-eyebrow {
  margin-bottom: clamp(4px, .9svh, 8px);
  font-size: clamp(8px, 2.4vw, 10px);
  letter-spacing: clamp(.16em, .96vw, .36em);
}
.ru-main-title {
  font-size: clamp(1.35rem, min(7.4vw, 4.2svh), 3rem);
  line-height: .98;
}
.ru-rank-name {
  margin-top: clamp(6px, 1.2svh, 12px);
  font-size: clamp(1.2rem, min(5.8vw, 3.2svh), 1.875rem);
}
.ru-rank-kanji {
  margin-top: clamp(0px, .3svh, 4px);
  font-size: clamp(11px, min(3.3vw, 1.9svh), 14px);
}
.ru-description {
  max-width: min(84vw, 360px);
  margin: clamp(6px, 1.3svh, 12px) auto 0;
  padding-inline: 8px;
  font-size: clamp(11px, min(3.1vw, 1.9svh), 14px);
  line-height: 1.45;
}
.ru-button {
  min-width: clamp(168px, 48vw, 192px);
  min-height: clamp(40px, min(7.2svh, 12vw), 48px);
  margin-top: clamp(14px, 2.4svh, 24px);
  margin-bottom: clamp(6px, 1.4svh, 12px);
  padding-block: clamp(9px, 1.7svh, 12px);
  font-size: clamp(10px, 2.8vw, 12px);
}
.ru-queue {
  margin-top: clamp(6px, 1svh, 12px);
  font-size: clamp(9px, 2.5vw, 10px);
}
.ru-generic-icon {
  width: clamp(38px, 12vw, 52px);
  height: clamp(38px, 12vw, 52px);
}
@media (max-width: 640px) {
  /* Di HP, judul kecil ITEM ACQUIRED dibuat sedikit lebih naik. */
  .ru-header { margin-top: -10px; }
}
@media (max-height: 740px) {
  .ru-backdrop {
    padding-top: clamp(10px, 1.8svh, 16px);
    padding-bottom: clamp(10px, 1.8svh, 16px);
  }
  .ru-header { margin-bottom: clamp(12px, 2svh, 16px); }
  .ru-stage { margin-bottom: clamp(16px, 3.2svh, 28px); }
  .ru-button { margin-top: clamp(10px, 2svh, 16px); margin-bottom: clamp(4px, 1svh, 8px); }
  .ru-profile-picture { transform: scale(.9); }
}
@media (max-height: 520px) {
  .ru-header { margin-bottom: 8px; }
  .ru-stage { margin-bottom: 12px; }
  .ru-button { margin-top: 8px; margin-bottom: 6px; }
  .ru-profile-picture { transform: scale(.78); }
}
/* HP low: animasi unlock dibuat simpel: fade + skala ringan tanpa filter blur,
   dan kilau judul dimatikan supaya tidak ada layer yang di-raster ulang tiap frame. */
@keyframes ru-lite-in {
  from { opacity: 0; transform: scale(.9); }
  to { opacity: 1; transform: none; }
}
@keyframes ru-lite-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
html[data-fude-tier="low"] .ru-frame-reveal { animation: ru-lite-in .4s ease-out both !important; }
html[data-fude-tier="low"] .ru-title { animation: ru-lite-fade .3s ease-out .15s both !important; }
html[data-fude-tier="low"] .ru-button { animation: ru-lite-fade .25s ease-out both !important; }
html[data-fude-tier="low"] .ru-shine { display: none !important; }
html[data-fude-tier="low"] .ru-backdrop { backdrop-filter: none !important; }

@media (prefers-reduced-motion: reduce) {
  .ru-backdrop, .ru-frame-reveal, .ru-title, .ru-shine, .ru-button {
    animation: none !important;
    transition: none !important;
  }
  .ru-frame-reveal, .ru-title, .ru-button { opacity: 1 !important; transform: none !important; filter: none !important; }
}
`;

export default function UniversalRewardUnlock() {
  // HP low: pakai bingkai aura versi ringkas (kompak) di modal unlock.
  const liteFrame = usePerfTier() === "low";
  const [queue, setQueue] = useState<RewardUnlockNotice[]>([]);
  const [readyForId, setReadyForId] = useState<string | null>(null);
  const [profile, setProfile] = useState(getFudeProfile);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const active = queue[0] ?? null;
  useBodyScrollLock(Boolean(active));
  const activeId = active?.id ?? null;
  const ready = activeId !== null && readyForId === activeId;
  // Level adalah sumber kebenaran; abaikan metadata name/tier lama di antrean.
  const activeRank = active?.type === "aura-frame" ? getRankForLevel(active.level) : null;
  const activeTier = activeRank ? getRankTier(activeRank.from) : 0;

  const syncQueue = useCallback(() => {
    const pending = consumePendingRewardUnlocks();
    if (pending.length === 0) return;
    setQueue((current) => {
      const known = new Set(current.map((item) => item.id));
      return [...current, ...pending.filter((item) => !known.has(item.id))];
    });
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(syncQueue, 0);
    window.addEventListener(REWARD_UNLOCK_EVENT, syncQueue);
    window.addEventListener(RANK_UNLOCK_EVENT, syncQueue);
    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener(REWARD_UNLOCK_EVENT, syncQueue);
      window.removeEventListener(RANK_UNLOCK_EVENT, syncQueue);
    };
  }, [syncQueue]);

  useEffect(() => {
    const refreshProfile = () => setProfile(getFudeProfile());
    refreshProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener("storage", refreshProfile);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener("storage", refreshProfile);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    let currentUrl: string | null = null;
    let currentKey: string | null | undefined = undefined;

    const loadPhoto = async () => {
      try {
        const snapshot = await getProfilePhotoSnapshot();
        if (!mounted) return;
        if (snapshot.key === currentKey) return;
        currentKey = snapshot.key;

        const previous = currentUrl;
        const nextUrl = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
        currentUrl = nextUrl;
        setPhotoSrc(nextUrl);
        if (previous) {
          window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
        }
      } catch (error) {
        console.error("Gagal memuat foto untuk preview rank:", error);
      }
    };

    void loadPhoto();
    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, loadPhoto);

    return () => {
      mounted = false;
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, loadPhoto);
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const timeout = window.setTimeout(() => setReadyForId(activeId), 2550);
    return () => window.clearTimeout(timeout);
  }, [activeId]);

  const close = useCallback(() => {
    setQueue((current) => current.slice(1));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ready) close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId, close, ready]);

  if (!active) return null;


  return (
          <div
      key={active.id}
      className="ru-backdrop fixed inset-0 z-[260] flex cursor-pointer items-center justify-center overflow-x-hidden overflow-y-auto bg-[#0D0E16]/82 px-4 py-6 backdrop-blur-lg sm:py-8"
      role="dialog"
      onClick={() => {
        if (!ready) {
          setReadyForId(activeId);
          return;
        }
        close();
      }}
      aria-modal="true"
      aria-labelledby="rank-unlock-title"
      aria-describedby="rank-unlock-description"
    >
      <style>{UNLOCK_CSS}</style>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[min(92vw,650px)] w-[min(92vw,650px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(211,174,103,0.13)_0%,rgba(106,85,160,0.08)_40%,transparent_72%)] blur-2xl" />
      </div>

      <div className="ru-content relative z-10 my-auto flex w-full max-w-lg flex-col items-center text-center">
        <div className="ru-header flex items-center gap-2 font-bold text-[#D9BD7D]">
          <Sparkles size={14} />
          <span>ITEM ACQUIRED</span>
          <Sparkles size={14} />
        </div>

        <div className="ru-stage relative flex items-center justify-center">
          <UnlockFxCanvas />

          {active.type === "aura-frame" ? (
            <div className="ru-frame-preview ru-frame-reveal relative z-10">
              <RankFrame
                level={active.level}
                tier={activeTier}
                side="light"
                compact={liteFrame}
                className="h-full w-full"
                innerBackground="#171719"
              >
                <div className="flex h-full w-full items-center justify-center">
                  <ProfilePicture
                    photoPositionX={profile.photoPositionX}
                    photoPositionY={profile.photoPositionY}
                    photoZoom={profile.photoZoom}
                    photoSrc={photoSrc}
                    size={180}
                    className="ru-profile-picture border border-[#D7C28E]/55 shadow-[0_0_24px_rgba(0,0,0,0.55)]"
                  />
                </div>
              </RankFrame>
            </div>
          ) : (
            <div className="ru-item-preview ru-frame-reveal relative z-10 flex items-center justify-center">
              <div className="absolute inset-[7%] rounded-full border border-[#E8D19C]/35 bg-[radial-gradient(circle,rgba(225,190,120,0.12),rgba(106,85,160,0.08)_48%,transparent_72%)] shadow-[0_0_55px_rgba(225,190,120,0.18),inset_0_0_38px_rgba(225,190,120,0.1)]" />
              <div className="absolute inset-[16%] rounded-full border border-dashed border-[#D7C28E]/35" />
              <div className="absolute inset-[24%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.12),rgba(20,20,25,0.9)_70%)] shadow-[inset_0_0_34px_rgba(225,190,120,0.12)]" />
              {active.imageUrl ? (
                <div
                  role="img"
                  aria-label={active.name}
                  className="absolute inset-[25%] rounded-full bg-contain bg-center bg-no-repeat drop-shadow-[0_0_22px_rgba(255,224,164,0.42)]"
                  style={{ backgroundImage: `url("${active.imageUrl}")` }}
                />
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-2 text-[#F7E5BD]">
                  <Sparkles className="ru-generic-icon drop-shadow-[0_0_18px_rgba(255,224,164,0.8)]" strokeWidth={1.1} />
                  <span className="max-w-28 text-center text-[9px] font-black tracking-[0.2em] text-[#DCC58F]">
                    {active.categoryLabel ?? "REWARD ITEM"}
                  </span>
                </div>
              )}
              {(active.rarity || typeof active.amount === "number") && (
                <div className="absolute bottom-[15%] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#D7C28E]/45 bg-[#171719]/90 px-3 py-1 text-[8px] font-black tracking-[0.14em] text-[#F5DEAA] shadow-lg">
                  {active.rarity && <span>{active.rarity.toUpperCase()}</span>}
                  {typeof active.amount === "number" && <span>×{active.amount}</span>}
                </div>
              )}
            </div>
          )}

        </div>

        <div className="ru-title ru-item-title relative overflow-hidden text-center">
          <div className="ru-item-eyebrow flex items-center justify-center gap-2 font-bold text-[#D7B66D]">
            <Star size={12} fill="currentColor" />
            <span>NEW ITEM UNLOCKED</span>
            <Star size={12} fill="currentColor" />
          </div>
          <h2
            id="rank-unlock-title"
            className="ru-main-title relative bg-gradient-to-b from-[#FFF8E6] via-[#E9D3A1] to-[#B58B45] bg-clip-text font-black uppercase text-transparent drop-shadow-[0_0_24px_rgba(239,205,132,0.42)]"
          >
            {active.type === "aura-frame" ? "AURA FRAME" : (active.categoryLabel ?? "REWARD ITEM")}
            <span aria-hidden="true" className="ru-shine absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
          </h2>
          <p className="ru-rank-name font-mincho font-semibold tracking-[0.16em] text-[#F3E7C8]">
            {activeRank?.name ?? active.name}
          </p>
          {activeRank && (
            <p className="ru-rank-kanji font-medium tracking-[0.2em] text-[#B6A98E]">
              {activeRank.kanji}
            </p>
          )}
          <p id="rank-unlock-description" className="ru-description text-[#B8B4AA]">
            {active.description ?? (active.type === "aura-frame"
              ? `Aura Frame ${activeRank?.name ?? active.name} kini terbuka dan siap digunakan.`
              : `Hadiah ${active.name} berhasil diperoleh.`)}
          </p>
        </div>


        {queue.length > 1 && (
          <p className="ru-queue tracking-[0.12em] text-white/45">
            {queue.length - 1} UNLOCK BERIKUTNYA MENUNGGU
          </p>
        )}
      </div>
    </div>
  );
}
