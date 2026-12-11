"use client";

import { useEffect } from "react";
import {
  getFudeProfile,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
  type FudeThemeId,
} from "@/lib/gamification";

const THEME_META_COLORS: Record<FudeThemeId, string> = {
  default: "#121110",
  sakura: "#170F16",
  matcha: "#111A15",
  yoru: "#111320",
  fuji: "#101A25",
  momiji: "#201310",
  umi: "#0E1B20",
  "neon-pop": "#0E1424",
  akari: "#F5E9DC",
  sumi: "#111111",
  tsuki: "#0F1318",
  kinpaku: "#0C0B09",
};

export default function FudeThemeManager() {
  useEffect(() => {
    const applyTheme = () => {
      const storedTheme = getFudeProfile().themeId;
      const themeId = isFudeThemeId(storedTheme) ? storedTheme : "default";

      document.documentElement.dataset.fudeTheme = themeId;

      const themeMeta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]'
      );
      themeMeta?.setAttribute("content", THEME_META_COLORS[themeId]);
    };

    applyTheme();
    window.addEventListener(PROFILE_UPDATED_EVENT, applyTheme);
    window.addEventListener("storage", applyTheme);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, applyTheme);
      window.removeEventListener("storage", applyTheme);
    };
  }, []);

  return null;
}