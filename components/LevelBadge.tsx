"use client";

import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import {
  getFudeXp,
  getLevelInfo,
  XP_UPDATED_EVENT,
} from "../lib/gamification";

interface LevelBadgeProps {
  currentBab: number;
}

export default function LevelBadge({ currentBab }: LevelBadgeProps) {
  const [levelInfo, setLevelInfo] = useState(() => getLevelInfo(0));

  useEffect(() => {
    const updateLevel = () => {
      setLevelInfo(getLevelInfo(getFudeXp()));
    };

    updateLevel();

    window.addEventListener(XP_UPDATED_EVENT, updateLevel);
    window.addEventListener("storage", updateLevel);

    return () => {
      window.removeEventListener(XP_UPDATED_EVENT, updateLevel);
      window.removeEventListener("storage", updateLevel);
    };
  }, []);

  const jlptLevel =
    currentBab <= 25 ? "N5" : currentBab <= 50 ? "N4" : "N3";

    return (
    <div className="flex items-center gap-2 bg-[var(--fude-surface-raised)] border border-[var(--fude-primary)]/40 px-3 py-1.5 rounded-full shadow-sm">
      <Shield size={14} className="text-[var(--fude-primary-text)]" />
      <span className="text-xs font-bold text-[var(--fude-text)] tracking-wide">
        {levelInfo.rank} • LVL {levelInfo.level}
      </span>
      <span className="w-1 h-1 bg-[var(--fude-text-muted)] rounded-full" />
      <span className="text-xs font-bold text-[var(--fude-secondary-text)]">
        {jlptLevel}
      </span>
    </div>
  );
}