"use client";

import { useEffect, useLayoutEffect } from "react";
import {
  getFudeProfile,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
} from "@/lib/gamification";
import { AKARI_WALLPAPER_URL, THEME_META_COLORS } from "@/lib/fude-themes";

// StrictMode (default aktif di dev dengan app router) remount komponen sekali
// dan mereset atribut <html> ke nilai dari JSX, menghapus nilai yang
// ditetapkan skrip inline di <head>. useIsoLayoutEffect (useLayoutEffect di
// browser) menetapkan tema dari profil tersimpan lagi sebelum paint.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function FudeThemeManager() {
  useIsoLayoutEffect(() => {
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

      // Pulihkan wallpaper Akari bila StrictMode/remount menghapus style inline.
      root.style.setProperty("--fude-akari-wallpaper", `url("${AKARI_WALLPAPER_URL}")`);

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