"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Sparkles, Star } from "lucide-react";
import RankFrame, { useRankSide } from "@/components/RankFrame";
import {
  consumePendingRankUnlocks,
  RANK_UNLOCK_EVENT,
  type RankUnlockNotice,
} from "@/lib/gamification";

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
@keyframes ru-gift-lid {
  0%, 34% { transform: translateY(10px) rotate(0deg); }
  58% { transform: translateY(-30px) rotate(-9deg); }
  76% { transform: translateY(-24px) rotate(-6deg); }
  100% { transform: translateY(-27px) rotate(-7deg); }
}
@keyframes ru-gift-glow {
  0%, 34% { opacity: .08; transform: scale(.45); }
  60% { opacity: .95; transform: scale(1.16); }
  100% { opacity: .72; transform: scale(1); }
}
@keyframes ru-reward-rise {
  0%, 42% { opacity: 0; transform: translateY(24px) scale(.35) rotate(-18deg); }
  66% { opacity: 1; transform: translateY(-13px) scale(1.12) rotate(7deg); }
  82% { transform: translateY(-7px) scale(.96) rotate(-3deg); }
  100% { opacity: 1; transform: translateY(-10px) scale(1) rotate(0deg); }
}
@keyframes ru-gift-ray {
  0%, 38% { opacity: 0; transform: scaleY(.2); }
  62% { opacity: .9; transform: scaleY(1); }
  100% { opacity: .62; transform: scaleY(.88); }
}
@keyframes ru-gift-twinkle {
  0%, 100% { opacity: .28; transform: scale(.65) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.18) rotate(18deg); }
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
.ru-gift-lid { transform-box: fill-box; transform-origin: 50% 100%; animation: ru-gift-lid 1.15s cubic-bezier(.16,.9,.25,1) .72s both; }
.ru-gift-glow { animation: ru-gift-glow 1.25s ease-out .74s both; }
.ru-reward-core { animation: ru-reward-rise 1.1s cubic-bezier(.16,.9,.25,1) 1.05s both; }
.ru-gift-ray { transform-origin: 50% 100%; animation: ru-gift-ray 1.2s ease-out .82s both; }
.ru-gift-twinkle { animation: ru-gift-twinkle 2.2s ease-in-out infinite; }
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
@media (prefers-reduced-motion: reduce) {
  .ru-backdrop, .ru-sigil-a, .ru-sigil-b, .ru-sigil-glow, .ru-rays,
  .ru-frame-reveal, .ru-core-flash, .ru-gift-lid, .ru-gift-glow, .ru-reward-core,
  .ru-gift-ray, .ru-gift-twinkle, .ru-particle, .ru-title, .ru-shine, .ru-button {
    animation: none !important;
    transition: none !important;
  }
  .ru-frame-reveal, .ru-title, .ru-button { opacity: 1 !important; transform: none !important; filter: none !important; }
  .ru-core-flash, .ru-particle { display: none !important; }
  .ru-gift-glow, .ru-reward-core, .ru-gift-ray { opacity: 1 !important; transform: none !important; }
}
`;

export default function RankUnlockOverlay() {
  const [queue, setQueue] = useState<RankUnlockNotice[]>([]);
  const [ready, setReady] = useState(false);
  const side = useRankSide();
  const active = queue[0] ?? null;
  const activeId = active?.id ?? null;

  const syncQueue = useCallback(() => {
    const pending = consumePendingRankUnlocks();
    if (pending.length === 0) return;
    setQueue((current) => {
      const known = new Set(current.map((item) => item.id));
      return [...current, ...pending.filter((item) => !known.has(item.id))];
    });
  }, []);

  useEffect(() => {
    window.addEventListener(RANK_UNLOCK_EVENT, syncQueue);
    syncQueue();
    return () => window.removeEventListener(RANK_UNLOCK_EVENT, syncQueue);
  }, [syncQueue]);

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

  const portraitStyle = getPortraitStyle(profile);

  return (
    <div
      key={active.id}
      className="ru-backdrop fixed inset-0 z-[260] flex items-center justify-center overflow-y-auto bg-[#050609]/95 px-4 py-8 backdrop-blur-xl"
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

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[0.42em] text-[#D9BD7D] sm:text-xs">
          <Sparkles size={14} />
          <span>AN HONOR EARNED</span>
          <Sparkles size={14} />
        </div>

        <div className="relative my-1 flex h-[min(76vw,330px)] w-[min(76vw,330px)] items-center justify-center sm:my-3 sm:h-[350px] sm:w-[350px]">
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

          <div className="ru-frame-reveal relative z-10 h-40 w-40 sm:h-48 sm:w-48">
            <RankFrame level={active.level} tier={active.tier} variant="aura" side={side} className="h-full w-full">
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_58%,#342719_0%,#171718_64%,#09090b_100%)]">
                <div className="ru-gift-glow absolute left-1/2 top-[48%] h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,238,181,0.95)_0%,rgba(239,177,75,0.42)_32%,rgba(163,103,37,0.12)_58%,transparent_74%)] blur-md" />

                <svg aria-hidden="true" viewBox="0 0 240 200" className="relative z-10 h-[94%] w-[94%] overflow-visible drop-shadow-[0_12px_22px_rgba(0,0,0,0.5)]">
                  <defs>
                    <linearGradient id="ru-gift-body" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#F5D88E" />
                      <stop offset="38%" stopColor="#B98236" />
                      <stop offset="100%" stopColor="#68401F" />
                    </linearGradient>
                    <linearGradient id="ru-gift-side" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#70451F" />
                      <stop offset="50%" stopColor="#D8A84F" />
                      <stop offset="100%" stopColor="#805027" />
                    </linearGradient>
                    <linearGradient id="ru-gift-lid" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFF0C4" />
                      <stop offset="45%" stopColor="#D7AC5C" />
                      <stop offset="100%" stopColor="#8D5B2B" />
                    </linearGradient>
                    <linearGradient id="ru-gift-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8E2636" />
                      <stop offset="48%" stopColor="#E66B64" />
                      <stop offset="100%" stopColor="#7C1F32" />
                    </linearGradient>
                    <radialGradient id="ru-gift-star" cx="50%" cy="45%" r="55%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="42%" stopColor="#FFF1B9" />
                      <stop offset="100%" stopColor="#E2A847" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Cahaya dari dalam kotak */}
                  <g className="ru-gift-glow">
                    <path d="M91 105 L120 28 L149 105 Z" fill="#FFE8A7" opacity=".18" />
                    <path d="M105 108 L120 48 L135 108 Z" fill="#FFF8DE" opacity=".42" />
                  </g>

                  {/* Sinar-sinar hadiah */}
                  {[0, 1, 2, 3, 4].map((ray) => (
                    <path
                      key={ray}
                      className="ru-gift-ray"
                      d={ray % 2 === 0 ? "M120 91 L120 25" : ray === 1 ? "M95 96 L67 42" : ray === 3 ? "M145 96 L173 42" : ray === 2 ? "M105 91 L88 32" : "M135 91 L152 32"}
                      stroke="#FFF0BE"
                      strokeWidth={ray === 0 ? 2.5 : 1.5}
                      strokeLinecap="round"
                      opacity=".8"
                    />
                  ))}

                  {/* Isi hadiah yang terangkat */}
                  <g className="ru-reward-core">
                    <circle cx="120" cy="70" r="31" fill="url(#ru-gift-star)" opacity=".85" />
                    <path d="M120 43 L128 62 L148 70 L128 78 L120 98 L112 78 L92 70 L112 62 Z" fill="#FFF4CC" stroke="#D9AD5D" strokeWidth="1.8" />
                    <path d="M120 54 L125 66 L137 70 L125 75 L120 87 L115 75 L103 70 L115 66 Z" fill="#FFFFFF" opacity=".92" />
                    <path d="M120 43 L120 98 M92 70 L148 70" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="1" />
                  </g>

                  {/* Badan kotak */}
                  <path d="M57 100 Q120 89 183 100 L174 170 Q120 184 66 170 Z" fill="url(#ru-gift-body)" stroke="#FFE4A0" strokeWidth="2.5" />
                  <path d="M57 100 Q120 112 183 100 L177 137 Q120 149 63 137 Z" fill="#FFF0C8" opacity=".12" />
                  <path d="M66 169 Q120 180 174 169" fill="none" stroke="#7A4A23" strokeWidth="3" />
                  <path d="M105 98 L105 176 Q120 180 135 176 L135 98 Z" fill="url(#ru-gift-ribbon)" stroke="#F7D78C" strokeWidth="1.3" />
                  <path d="M58 100 Q120 112 182 100" fill="none" stroke="#FFF3CF" strokeWidth="2" opacity=".85" />
                  <path d="M75 116 L75 161 M165 116 L165 161" stroke="#FFE6AE" strokeOpacity=".25" strokeWidth="1.4" />

                  {/* Tutup hadiah yang terangkat */}
                  <g className="ru-gift-lid">
                    <path d="M47 86 Q120 66 193 86 L181 111 Q120 96 59 111 Z" fill="url(#ru-gift-lid)" stroke="#FFF0C3" strokeWidth="2.5" />
                    <path d="M59 91 Q120 76 181 91" fill="none" stroke="#FFFFFF" strokeOpacity=".55" strokeWidth="2" />
                    <path d="M108 79 L108 105 Q120 111 132 105 L132 79 Z" fill="url(#ru-gift-ribbon)" stroke="#F7D78C" strokeWidth="1.2" />
                    <path d="M120 80 C91 53 77 62 87 77 C96 88 109 84 120 80 C131 84 144 88 153 77 C163 62 149 53 120 80 Z" fill="url(#ru-gift-ribbon)" stroke="#F5D28A" strokeWidth="2" />
                    <path d="M88 75 Q99 68 112 79 M152 75 Q141 68 128 79" fill="none" stroke="#FFD7A0" strokeWidth="1.2" opacity=".8" />
                    <circle cx="120" cy="80" r="5" fill="#F7D78C" stroke="#FFF5D8" strokeWidth="1" />
                  </g>

                  {/* Ornamen kecil pada kotak */}
                  <path d="M74 146 Q88 137 99 146 L99 159 Q87 166 74 159 Z" fill="#8D552B" stroke="#F4D28B" strokeWidth="1.2" opacity=".8" />
                  <path d="M141 146 Q152 137 166 146 L166 159 Q153 166 141 159 Z" fill="#8D552B" stroke="#F4D28B" strokeWidth="1.2" opacity=".8" />
                  <path d="M120 151 L126 157 L120 163 L114 157 Z" fill="#FFE7A7" stroke="#9B682D" strokeWidth="1" />
                  <path d="M91 35 L95 41 L91 47 L87 41 Z M169 51 L173 57 L169 63 L165 57 Z" fill="#FFF1BE" className="ru-gift-twinkle" />
                </svg>
              </div>
            </RankFrame>
          </div>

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

        <div className="ru-title relative mt-1 overflow-hidden text-center">
          <div className="mb-2 flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.36em] text-[#D7B66D]">
            <Star size={12} fill="currentColor" />
            <span>NEW RANK DISCOVERED</span>
            <Star size={12} fill="currentColor" />
          </div>
          <h2
            id="rank-unlock-title"
            className="relative bg-gradient-to-b from-[#FFF8E6] via-[#E9D3A1] to-[#B58B45] bg-clip-text text-4xl font-black uppercase leading-none text-transparent drop-shadow-[0_0_24px_rgba(239,205,132,0.42)] sm:text-5xl"
          >
            RANK UNLOCKED
            <span aria-hidden="true" className="ru-shine absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
          </h2>
          <p className="mt-3 font-mincho text-2xl font-semibold tracking-[0.16em] text-[#F3E7C8] sm:text-3xl">
            {active.name}
          </p>
          <p className="mt-1 text-sm font-medium tracking-[0.2em] text-[#B6A98E]">
            {active.kanji}
          </p>
          <p id="rank-unlock-description" className="mt-3 text-xs text-[#B8B4AA] sm:text-sm">
            Level {active.level} tercapai. Satu tingkatan baru telah terbuka.
          </p>
        </div>

        <button
          type="button"
          onClick={close}
          disabled={!ready}
          className="ru-button mt-7 min-h-12 min-w-48 rounded-full border border-[#D6B66F]/65 bg-gradient-to-b from-[#9E7B3B] to-[#63491F] px-8 py-3 text-xs font-black tracking-[0.22em] text-[#FFF8E8] shadow-[0_0_28px_rgba(202,164,91,0.26)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-wait disabled:opacity-0"
        >
          LANJUTKAN
        </button>

        {queue.length > 1 && (
          <p className="mt-3 text-[10px] tracking-[0.12em] text-white/45">
            {queue.length - 1} UNLOCK BERIKUTNYA MENUNGGU
          </p>
        )}
      </div>
    </div>
  );
}
