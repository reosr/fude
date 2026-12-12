"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles, Star } from "lucide-react";
import RankFrame, { getRankTier } from "@/components/RankFrame";
import ProfilePicture from "@/components/ProfilePicture";
import {
  consumePendingRewardUnlocks,
  getFudeProfile,
  getRankForLevel,
  PROFILE_UPDATED_EVENT,
  REWARD_UNLOCK_EVENT,
  RANK_UNLOCK_EVENT,
  type RewardUnlockNotice,
} from "@/lib/gamification";
import { getProfilePhoto, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";

const PARTICLES = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  const radius = index % 2 === 0 ? 47 : 40;
  return {
    left: 50 + Math.cos(angle) * radius,
    top: 50 + Math.sin(angle) * radius,
    delay: (index % 9) * 0.09,
    size: index % 3 === 0 ? 7 : 4,
  };
});

const UNLOCK_CSS = `
@keyframes ru-backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes ru-sigil-spin {
  to { transform: rotate(360deg); }
}
@keyframes ru-sigil-reverse {
  to { transform: rotate(-360deg); }
}
@keyframes ru-sigil-breathe {
  0%, 100% { opacity: .24; scale: .94; }
  50% { opacity: .72; scale: 1.04; }
}
@keyframes ru-rays {
  0%, 100% { opacity: .13; transform: translate(-50%, -50%) scale(.8) rotate(0deg); }
  50% { opacity: .42; transform: translate(-50%, -50%) scale(1.08) rotate(8deg); }
}
@keyframes ru-frame-reveal {
  0% { opacity: 0; transform: scale(.18) rotate(-22deg); filter: blur(18px) brightness(2.8); }
  62% { opacity: 1; transform: scale(1.12) rotate(5deg); filter: blur(0) brightness(1.65); }
  82% { transform: scale(.96) rotate(-2deg); filter: brightness(1.2); }
  100% { opacity: 1; transform: scale(1) rotate(0); filter: brightness(1); }
}
@keyframes ru-core-flash {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(.08); }
  24% { opacity: .95; }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(2.6); }
}
@keyframes ru-item-glow {
  0%, 100% { opacity: .2; transform: translate(-50%, -50%) scale(.78); }
  50% { opacity: .8; transform: translate(-50%, -50%) scale(1.12); }
}
@keyframes ru-item-core {
  0%, 42% { opacity: 0; transform: translateY(18px) scale(.5) rotate(-12deg); filter: blur(10px); }
  68% { opacity: 1; transform: translateY(-5px) scale(1.1) rotate(4deg); filter: blur(0); }
  84% { transform: translateY(2px) scale(.96) rotate(-2deg); }
  100% { opacity: 1; transform: translateY(0) scale(1) rotate(0); filter: blur(0); }
}
@keyframes ru-item-label {
  0%, 55% { opacity: 0; transform: translateY(9px); letter-spacing: .5em; }
  100% { opacity: 1; transform: translateY(0); letter-spacing: .28em; }
}
@keyframes ru-item-twinkle {
  0%, 100% { opacity: .25; transform: scale(.65) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.2) rotate(18deg); }
}
@keyframes ru-particle-burst {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(.2); }
  18% { opacity: 1; }
  75% { opacity: .9; }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(1.65) translateY(-13px); }
}
@keyframes ru-title-reveal {
  0% { opacity: 0; transform: translateY(18px) scale(.88); filter: blur(8px); letter-spacing: .48em; }
  70% { opacity: 1; filter: blur(0); }
  100% { opacity: 1; transform: translateY(0) scale(1); letter-spacing: .22em; }
}
@keyframes ru-shine {
  0% { transform: translateX(-180%) skewX(-22deg); }
  100% { transform: translateX(260%) skewX(-22deg); }
}
@keyframes ru-button-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.ru-backdrop { animation: ru-backdrop-in .48s ease-out both; }
.ru-item-glow { animation: ru-item-glow 3.2s ease-in-out .6s infinite; }
.ru-item-core { animation: ru-item-core 1.15s cubic-bezier(.16,.9,.25,1) .78s both; }
.ru-item-twinkle { animation: ru-item-twinkle 2.2s ease-in-out infinite; }
.ru-sigil-a { animation: ru-sigil-spin 28s linear infinite; }
.ru-sigil-b { animation: ru-sigil-reverse 19s linear infinite; }
.ru-sigil-glow { animation: ru-sigil-breathe 3.8s ease-in-out infinite; }
.ru-rays { animation: ru-rays 3.4s ease-in-out infinite; }
.ru-frame-reveal { animation: ru-frame-reveal 1.28s cubic-bezier(.16,.9,.25,1) .32s both; }
.ru-core-flash { animation: ru-core-flash 1.1s ease-out .25s both; }
.ru-particle { animation: ru-particle-burst 1.8s cubic-bezier(.15,.7,.25,1) .75s both; }
.ru-title { animation: ru-title-reveal .9s cubic-bezier(.16,.9,.25,1) 1.3s both; }
.ru-shine { animation: ru-shine 1.25s ease-in-out 2.15s both; }
.ru-button { animation: ru-button-in .55s ease-out 2.35s both; }

/* Seluruh isi modal mengikuti lebar dan tinggi layar, bukan hanya lingkaran hadiah. */
.ru-content { padding-block: clamp(4px, .9svh, 12px); }
@media (max-width: 639px) {
  .ru-content {
    min-height: calc(100svh - 72px);
    justify-content: space-between;
  }
}
.ru-header {
  margin-bottom: clamp(18px, 2.5svh, 24px);
  font-size: clamp(9px, 2.7vw, 12px);
  letter-spacing: clamp(.18em, 1.12vw, .42em);
}
.ru-stage {
  width: min(76vw, 350px, 38svh);
  height: min(76vw, 350px, 38svh);
  margin-block: 0 clamp(32px, 4svh, 38px);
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
  position: relative;
  top: calc(-1 * clamp(44px, 5.5svh, 56px));
  min-width: clamp(168px, 48vw, 192px);
  min-height: clamp(40px, min(7.2svh, 12vw), 48px);
  margin-top: clamp(12px, 2.7svh, 28px);
  margin-bottom: clamp(18px, 3svh, 28px);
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
@media (max-height: 740px) {
  .ru-backdrop {
    padding-top: clamp(10px, 1.8svh, 16px);
    padding-bottom: clamp(10px, 1.8svh, 16px);
  }
  .ru-header { margin-bottom: clamp(12px, 2svh, 16px); }
  .ru-stage { margin-bottom: clamp(22px, 3.2svh, 28px); }
  .ru-button { top: calc(-1 * clamp(28px, 4svh, 36px)); }
  .ru-profile-picture { transform: scale(.9); }
}
@media (max-height: 520px) {
  .ru-header { margin-bottom: 8px; }
  .ru-stage { margin-bottom: 16px; }
  .ru-button { top: -16px; margin-bottom: 10px; }
  .ru-profile-picture { transform: scale(.78); }
}
@media (prefers-reduced-motion: reduce) {
  .ru-backdrop, .ru-sigil-a, .ru-sigil-b, .ru-sigil-glow, .ru-rays,
  .ru-frame-reveal, .ru-core-flash, .ru-item-glow, .ru-item-core,
  .ru-item-twinkle, .ru-particle, .ru-title, .ru-shine, .ru-button {
    animation: none !important;
    transition: none !important;
  }
  .ru-frame-reveal, .ru-title, .ru-button { opacity: 1 !important; transform: none !important; filter: none !important; }
  .ru-core-flash, .ru-particle { display: none !important; }
  .ru-item-glow, .ru-item-core { opacity: 1 !important; transform: none !important; filter: none !important; }
}
`;

export default function UniversalRewardUnlock() {
  const [queue, setQueue] = useState<RewardUnlockNotice[]>([]);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(getFudeProfile);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const active = queue[0] ?? null;
  const activeId = active?.id ?? null;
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
    window.addEventListener(REWARD_UNLOCK_EVENT, syncQueue);
    window.addEventListener(RANK_UNLOCK_EVENT, syncQueue);
    syncQueue();
    return () => {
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

    const loadPhoto = async () => {
      try {
        const blob = await getProfilePhoto();
        if (!mounted) return;

        const nextUrl = blob ? URL.createObjectURL(blob) : null;
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        currentUrl = nextUrl;
        setPhotoSrc(nextUrl);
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
    if (!activeId) {
      setReady(false);
      return;
    }
    setReady(false);
    const timeout = window.setTimeout(() => setReady(true), 2550);
    return () => window.clearTimeout(timeout);
  }, [activeId]);

  const close = useCallback(() => {
    setReady(false);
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
      className="ru-backdrop fixed inset-0 z-[260] flex items-center justify-center overflow-x-hidden overflow-y-auto bg-[#0D0E16]/82 px-4 py-6 backdrop-blur-lg sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-unlock-title"
      aria-describedby="rank-unlock-description"
    >
      <style>{UNLOCK_CSS}</style>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ru-rays absolute left-1/2 top-1/2 h-[min(105vw,760px)] w-[min(105vw,760px)] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,226,164,0.2)_14deg,transparent_28deg,rgba(183,151,255,0.16)_48deg,transparent_65deg,rgba(255,226,164,0.18)_86deg,transparent_105deg)] blur-2xl" />
        <div className="absolute left-1/2 top-1/2 h-[min(92vw,650px)] w-[min(92vw,650px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(211,174,103,0.13)_0%,rgba(106,85,160,0.08)_40%,transparent_72%)] blur-2xl" />
      </div>

      <div className="ru-content relative z-10 my-auto flex w-full max-w-lg flex-col items-center text-center">
        <div className="ru-header flex items-center gap-2 font-bold text-[#D9BD7D]">
          <Sparkles size={14} />
          <span>ITEM ACQUIRED</span>
          <Sparkles size={14} />
        </div>

        <div className="ru-stage relative flex items-center justify-center">
          <div className="ru-sigil-glow absolute inset-[7%] rounded-full border border-[#E8D19C]/25 shadow-[0_0_55px_rgba(225,190,120,0.22),inset_0_0_38px_rgba(225,190,120,0.12)]" />
          <svg
            aria-hidden="true"
            viewBox="0 0 320 320"
            className="ru-sigil-a absolute inset-0 h-full w-full text-[#D7C28E]/60"
          >
            <defs>
              <linearGradient id="rank-unlock-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff5d6" />
                <stop offset="48%" stopColor="#c6a45c" />
                <stop offset="100%" stopColor="#fff5d6" />
              </linearGradient>
            </defs>
            <circle cx="160" cy="160" r="151" fill="none" stroke="url(#rank-unlock-gold)" strokeWidth="1.2" strokeDasharray="2 8" />
            <circle cx="160" cy="160" r="137" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="36 9 3 9" />
            <circle cx="160" cy="160" r="119" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="1 5" />
            <path d="M160 15 L184 136 L305 160 L184 184 L160 305 L136 184 L15 160 L136 136 Z" fill="none" stroke="url(#rank-unlock-gold)" strokeWidth="1" opacity=".8" />
            <path d="M160 57 L263 160 L160 263 L57 160 Z M160 79 L239 160 L160 241 L81 160 Z" fill="none" stroke="currentColor" strokeWidth=".7" strokeDasharray="3 6" />
            <circle cx="160" cy="160" r="4" fill="#fff4d6" />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 320 320"
            className="ru-sigil-b absolute inset-[4%] h-[92%] w-[92%] text-[#B9A0F2]/55"
          >
            <circle cx="160" cy="160" r="145" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="54 14 4 14" />
            <path d="M160 11 L196 124 L309 160 L196 196 L160 309 L124 196 L11 160 L124 124 Z" fill="none" stroke="currentColor" strokeWidth=".8" />
          </svg>

          <div className="ru-core-flash absolute left-1/2 top-1/2 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,221,153,0.58)_25%,rgba(176,139,255,0.2)_58%,transparent_75%)] blur-xl" />

          {active.type === "aura-frame" ? (
            <div className="ru-frame-preview ru-frame-reveal relative z-10">
              <RankFrame
                level={active.level}
                tier={activeTier}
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

          {PARTICLES.map((particle, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="ru-particle absolute rounded-full bg-[#FFF1C9] shadow-[0_0_12px_3px_rgba(255,224,164,0.75)]"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                width: particle.size,
                height: particle.size,
                animationDelay: `${particle.delay}s`,
              }}
            />
          ))}
          <div className="absolute inset-[2%] rounded-full border border-white/10" />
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
            <span aria-hidden="true" className="ru-shine absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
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

        <button
          type="button"
          onClick={close}
          disabled={!ready}
          className="ru-button rounded-full border border-[#D6B66F]/65 bg-gradient-to-b from-[#9E7B3B] to-[#63491F] px-8 font-black tracking-[0.22em] text-[#FFF8E8] shadow-[0_0_28px_rgba(202,164,91,0.26)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-wait disabled:opacity-0"
        >
          LANJUTKAN
        </button>

        {queue.length > 1 && (
          <p className="ru-queue tracking-[0.12em] text-white/45">
            {queue.length - 1} UNLOCK BERIKUTNYA MENUNGGU
          </p>
        )}
      </div>
    </div>
  );
}
