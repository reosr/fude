"use client";

import { Coins } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getFudeTokens, TOKEN_UPDATED_EVENT } from "@/lib/gamification";

type Feedback = {
  id: number;
  amount: number;
};

export default function TokenFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const previousTokensRef = useRef<number | null>(null);
  const idRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const refreshTokens = (showFeedback = false) => {
      const currentTokens = getFudeTokens();
      const previousTokens = previousTokensRef.current;
      previousTokensRef.current = currentTokens;

      if (!showFeedback || previousTokens === null || currentTokens <= previousTokens) return;

      const gained = currentTokens - previousTokens;
      idRef.current += 1;
      const id = idRef.current;

      setFeedback((previous) => ({
        id,
        amount: (previous?.amount ?? 0) + gained,
      }));

      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        setFeedback(null);
        timeoutRef.current = null;
      }, 2200);
    };

    const handleTokenUpdate = () => refreshTokens(true);
    const handleStorage = () => refreshTokens();

    window.addEventListener(TOKEN_UPDATED_EVENT, handleTokenUpdate);
    window.addEventListener("storage", handleStorage);
    refreshTokens();

    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      window.removeEventListener(TOKEN_UPDATED_EVENT, handleTokenUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  if (!feedback) return null;

  return (
    <div
      key={feedback.id}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+9.5rem)] left-1/2 z-[120] -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
    >
      <div className="flex min-w-[205px] items-center gap-3 rounded-2xl border border-[#B8860B]/45 bg-[#1E1D1B]/95 px-4 py-3 shadow-[0_14px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#E2BC62]">
          <Coins size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-[0.16em] text-[#B8860B]">TOKEN DIDAPATKAN</p>
          <p className="text-[18px] font-black leading-tight tabular-nums text-[#EAE6DD]">
            +{feedback.amount} TOKEN
          </p>
        </div>
      </div>
    </div>
  );
}
