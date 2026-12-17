"use client";

import { useEffect, useState } from "react";
import { Check, Flame } from "lucide-react";
import { CountUp } from "./CountUp";
import { getFudeXp } from "../lib/gamification";
import {
  DAILY_ACTIVITY_EVENT,
  getDailyStatus,
  syncDailyActivity,
  type DailyStatus,
} from "../lib/daily-activity";

const INITIAL: DailyStatus = { streak: 0, best: 0, studiedToday: false, xpToday: 0, goal: 500 };

/** Streak belajar dan target XP harian, satu baris ringkas di Beranda. */
export default function DailyProgress() {
  const [status, setStatus] = useState<DailyStatus>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const refresh = () => {
      syncDailyActivity(getFudeXp());
      setStatus(getDailyStatus());
      setReady(true);
    };

    let timer: number;
    const scheduleMidnight = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = window.setTimeout(() => {
        refresh();
        scheduleMidnight();
      }, next.getTime() - now.getTime());
    };

    refresh();
    window.addEventListener(DAILY_ACTIVITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    // Ganti hari saat tab dibiarkan terbuka: baca ulang begitu pengguna kembali.
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener(DAILY_ACTIVITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const { streak, studiedToday, xpToday, goal } = status;
  const reached = xpToday >= goal;
  const percent = Math.min(100, Math.round((xpToday / goal) * 100));

  const title = streak > 0 ? `${streak} hari berturut-turut` : "Mulai streak belajarmu";
  const hint =
    streak > 0
      ? studiedToday
        ? "Streak hari ini sudah aman."
        : "Belajar hari ini supaya streak tidak putus."
      : "Dapatkan XP hari ini untuk memulainya.";

  return (
    <section
      aria-label="Streak dan target harian"
      className="fude-home-module-card flex flex-col gap-4 rounded-2xl border border-[#33312E] bg-[#1E1D1B]/85 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:flex-row sm:items-center sm:gap-6"
    >
      <div className="flex min-w-0 items-center gap-3 sm:w-1/2">
        <span className="fude-home-module-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#33312E] bg-[#121110]/70">
          <Flame
            size={21}
            aria-hidden="true"
            className={studiedToday ? "fude-flame-active" : "fude-flame-idle"}
          />
        </span>
        <div className="min-w-0">
          <h4 className="fude-home-module-title truncate text-[15px] font-bold text-[#EAE6DD]">
            {ready ? title : "\u00A0"}
          </h4>
          <p className="fude-home-module-subtitle mt-0.5 text-xs text-[#B5B0A7]">
            {ready ? hint : "\u00A0"}
          </p>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold">
          <span className="fude-home-module-detail text-[#B5B0A7]">Target XP hari ini</span>
          <span
            className={
              "inline-flex items-center gap-1 tabular-nums " +
              (reached ? "text-[#8ED8B4]" : "text-[#C5C0B7]")
            }
          >
            {reached && <Check size={13} strokeWidth={2.6} aria-hidden="true" />}
            {ready ? (
              <>
                <CountUp value={xpToday} enabled={ready} /> / {goal} XP
              </>
            ) : (
              "\u00A0"
            )}
          </span>
        </div>
        <div
          className="fude-home-module-progress-track h-2 overflow-hidden rounded-full bg-[#121110]"
          role="progressbar"
          aria-label="Target XP harian"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(xpToday, goal)}
        >
          <div
            className={
              "h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none " +
              (reached ? "bg-[#269B70]" : "bg-[#B8860B]")
            }
            style={{ width: `${ready ? percent : 0}%` }}
          />
        </div>
      </div>
    </section>
  );
}
