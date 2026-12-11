"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getFudeXp, getLevelInfo, XP_UPDATED_EVENT } from "@/lib/gamification";

type Feedback = {
  id: number;
  amount: number;
  level: number;
  leveledUp: boolean;
};

// Notifikasi "+EXP" yang muncul sebentar setiap kali XP bertambah.
export default function XpFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const previousXpRef = useRef<number | null>(null);
  const idRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const refreshXp = (showFeedback = false) => {
      const currentXp = getFudeXp();
      const previousXp = previousXpRef.current;
      previousXpRef.current = currentXp;

      if (!showFeedback || previousXp === null || currentXp <= previousXp) return;

      const nextLevel = getLevelInfo(currentXp).level;
      const leveledUp = nextLevel > getLevelInfo(previousXp).level;
      const gained = currentXp - previousXp;
      idRef.current += 1;
      const id = idRef.current;

      setFeedback((previous) => ({
        id,
        amount: (previous?.amount ?? 0) + gained,
        level: nextLevel,
        leveledUp: Boolean(previous?.leveledUp || leveledUp),
      }));

      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        setFeedback(null);
        timeoutRef.current = null;
      }, 2200);
    };

    const handleXpUpdate = () => refreshXp(true);
    const handleStorage = () => refreshXp();

    window.addEventListener(XP_UPDATED_EVENT, handleXpUpdate);
    window.addEventListener("storage", handleStorage);
    refreshXp();

    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      window.removeEventListener(XP_UPDATED_EVENT, handleXpUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  if (!feedback) return null;

  return (
    <div
      key={feedback.id}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 z-[120] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
    >
      <div className="fude-xp-feedback flex min-w-[205px] items-center gap-3 rounded-2xl border border-[#B8860B]/45 bg-[#1E1D1B]/95 px-4 py-3 shadow-[0_14px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#E2BC62]">
          <Sparkles size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-[0.16em] text-[#B8860B]">EXP DIDAPATKAN</p>
          <p className="text-[18px] font-black leading-tight tabular-nums text-[#EAE6DD]">
            +{feedback.amount} EXP
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#A3A099]">
            {feedback.leveledUp
              ? `NAIK LEVEL · SEKARANG LV. ${feedback.level}`
              : "Progres belajarmu bertambah"}
          </p>
        </div>
      </div>
    </div>
  );
}
