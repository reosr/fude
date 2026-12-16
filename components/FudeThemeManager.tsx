"use client";

import { useEffect } from "react";
import {
  getFudeProfile,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
} from "@/lib/gamification";
import { THEME_META_COLORS } from "@/lib/fude-themes";


export default function FudeThemeManager() {
  useEffect(() => {
    const applyTheme = () => {
      const storedTheme = getFudeProfile().themeId;
      const themeId = isFudeThemeId(storedTheme) ? storedTheme : "default";
      const root = document.documentElement;

      // Warna tema berganti serentak; tanpa ini transisi warna teks dan latar
      // saling mengejar dan sempat bertabrakan (teks nyaris tak terlihat).
      if (root.dataset.fudeTheme !== themeId) {
        root.dataset.themeSwitching = "1";
        window.setTimeout(() => {
          delete root.dataset.themeSwitching;
        }, 80);
      }

      root.dataset.fudeTheme = themeId;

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