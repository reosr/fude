"use client";

import { useEffect, useState } from "react";
import { Check, Flame, Gift } from "lucide-react";
import { CountUp } from "./CountUp";
import { awardXpOnce, getFudeXp } from "../lib/gamification";
import {
  claimServerDailyGoal,
  claimServerStreak,
  isServerEconomyActive,
} from "../lib/server-economy";
import {
  DAILY_ACTIVITY_EVENT,
  DAILY_GOAL_BONUS_XP,
  STREAK_MILESTONES,
  dateKey,
  getDailyStatus,
  syncDailyActivity,
  withoutDailyXp,
  type DailyStatus,
} from "../lib/daily-activity";

const INITIAL: DailyStatus = { streak: 0, best: 0, studiedToday: false, xpToday: 0, goal: 500 };

const serverClaimsInFlight = new Set<string>();

/** Klaim bonus yang sudah berhak diterima. Aman dipanggil berulang (tiap ID cuma sekali). */
function claimBonuses(s: DailyStatus) {
  const due: [string, number][] = [];
  if (s.xpToday >= s.goal) due.push([`daily-goal:${dateKey(new Date())}`, DAILY_GOAL_BONUS_XP]);
  if (s.studiedToday) {
    for (const m of STREAK_MILESTONES) {
      if (s.streak === m.days) due.push([`streak-milestone:${m.days}`, m.xp]);
    }
  }
  if (due.length === 0) return;

  if (isServerEconomyActive()) {
    for (const [id] of due) {
      if (serverClaimsInFlight.has(id)) continue;
      serverClaimsInFlight.add(id);
      const request = id.startsWith("daily-goal:")
        ? claimServerDailyGoal(id.slice("daily-goal:".length))
        : (() => {
            const match = /^streak-milestone:(\d+)$/.exec(id);
            return match
              ? claimServerStreak(Number(match[1]))
              : Promise.reject(new Error("INVALID_DAILY_REWARD"));
          })();
      void request.catch((error) => {
        serverClaimsInFlight.delete(id);
        const code = error instanceof Error ? error.message : "";
        // Server memakai riwayat klaim resmi, jadi bisa lebih lambat dari
        // streak lokal. Bukan error selama syarat server belum tercapai.
        if (
          code === "STREAK_NOT_REACHED" ||
          code === "DAILY_GOAL_NOT_REACHED"
        ) {
          return;
        }
        console.error("Gagal mengklaim bonus harian ke server:", error);
      });
    }
    return;
  }

  withoutDailyXp(getFudeXp, () => {
    for (const [id, xp] of due) awardXpOnce(id, xp);
  });
}

/** Streak belajar, target XP harian, dan hadiahnya, di Beranda. */
export default function DailyProgress() {
  const [status, setStatus] = useState<DailyStatus>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const refresh = () => {
      syncDailyActivity(getFudeXp());
      claimBonuses(getDailyStatus());
      setStatus(getDailyStatus());
      setReady(true);
    };

    refresh();
    window.addEventListener(DAILY_ACTIVITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener(DAILY_ACTIVITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const { streak, best, studiedToday, xpToday, goal } = status;
  const reached = xpToday >= goal;
  const percent = Math.min(100, Math.round((xpToday / goal) * 100));
  const next = STREAK_MILESTONES.find((m) => m.days > streak);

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
        <span className="fude-home-module-icon relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#33312E] bg-[#121110]/70">
          {studiedToday && (
            <Flame size={22} aria-hidden="true" className="fude-flame-glow" />
          )}
          <Flame
            size={22}
            aria-hidden="true"
            className={studiedToday ? "fude-flame-active" : "fude-flame-idle"}
          />
        </span>
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black leading-none tabular-nums text-[#EAE6DD]">
              {ready ? streak : "\u00A0"}
            </span>
            <span className="fude-home-module-title text-[15px] font-bold text-[#EAE6DD]">
              {ready ? "hari berturut-turut" : "\u00A0"}
            </span>
          </div>
          <p className="fude-home-module-subtitle mt-1 text-xs text-[#B5B0A7]">
            {ready ? hint : "\u00A0"}
            {ready && best > 0 && <> · Terbaik: {best} hari</>}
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
                <CountUp value={Math.min(xpToday, goal)} enabled={ready} /> / {goal} XP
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
        {ready && (
          <p className="mt-2 flex items-start gap-1.5 text-[11px] text-[#B5B0A7]">
            <Gift size={13} aria-hidden="true" className="mt-px shrink-0 text-[#B8860B]" />
            <span>
              {reached
                ? `Bonus target +${DAILY_GOAL_BONUS_XP} XP sudah diterima.`
                : `Capai target untuk bonus +${DAILY_GOAL_BONUS_XP} XP.`}
              {next && (
                <>
                  {" "}Streak {next.days} hari: +{next.xp} XP ({next.days - streak} hari lagi).
                </>
              )}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}