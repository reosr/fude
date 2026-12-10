"use client";

import { useEffect, useState } from "react";
import { Check, Palette } from "lucide-react";
import {
  getFudeProfile,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
  saveFudeProfile,
  type FudeThemeId,
} from "@/lib/gamification";

const THEME_OPTIONS: {
  id: FudeThemeId;
  name: string;
  background: string;
  surface: string;
  accent: string;
  secondary: string;
}[] = [
  { id: "default", name: "Default", background: "#121110", surface: "#211C1C", accent: "#C93438", secondary: "#D9B66D" },
  { id: "sakura", name: "Sakura", background: "#170F16", surface: "#2B1C28", accent: "#D8799C", secondary: "#E9B9CA" },
  { id: "matcha", name: "Matcha", background: "#111A15", surface: "#1D2B20", accent: "#91B17C", secondary: "#D7C99B" },
  { id: "yoru", name: "Yoru", background: "#111320", surface: "#1A1C34", accent: "#9A8BD7", secondary: "#C4B9F1" },
  { id: "fuji", name: "Fuji", background: "#101A25", surface: "#182A3B", accent: "#83B8DF", secondary: "#C3E0F2" },
  { id: "momiji", name: "Momiji", background: "#201310", surface: "#301C17", accent: "#D27A4B", secondary: "#E2B96A" },
  { id: "umi", name: "Umi", background: "#0E1B20", surface: "#183137", accent: "#55B8B1", secondary: "#A8DED3" },
  { id: "neon-pop", name: "Neon Pop", background: "#0E1424", surface: "#17263E", accent: "#72D9E6", secondary: "#E99BCF" },
  { id: "akari", name: "Akari", background: "#F5E9DC", surface: "#FCF5EC", accent: "#B9433B", secondary: "#B7824D" },
];

export default function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState<FudeThemeId>("default");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const storedTheme = getFudeProfile().themeId;
      setCurrentTheme(isFudeThemeId(storedTheme) ? storedTheme : "default");
    };

    syncTheme();
    window.addEventListener(PROFILE_UPDATED_EVENT, syncTheme);
    window.addEventListener("storage", syncTheme);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    setIsOpen(false);
  };

  return (
    <div className="fixed right-3 top-3 z-[65] md:right-5 md:top-5">
      <button
        type="button"
        aria-label="Ganti tema tampilan"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="fude-theme-switcher-panel"
        title="Ganti tema"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-card)]/95 text-[var(--fude-secondary)] shadow-lg shadow-black/25 backdrop-blur-xl transition hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
      >
        <Palette size={18} />
      </button>

      {isOpen && (
        <div
          id="fude-theme-switcher-panel"
          role="dialog"
          aria-label="Pilih tema Fude"
          className="absolute right-0 top-12 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/98 p-3 shadow-2xl shadow-black/45 backdrop-blur-2xl"
        >
          <div className="mb-3 flex items-center justify-between px-1">
            <div>
              <p className="text-sm font-bold text-[var(--fude-text)]">Tema Fude</p>
              <p className="mt-0.5 text-[10px] text-[var(--fude-text-muted)]">Ganti tampilan kapan saja</p>
            </div>
            <Palette size={16} className="text-[var(--fude-secondary)]" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {THEME_OPTIONS.map((theme) => {
              const isSelected = currentTheme === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => selectTheme(theme.id)}
                  aria-pressed={isSelected}
                  className="flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                  style={{
                    borderColor: isSelected ? theme.accent : "var(--fude-border)",
                    background: `linear-gradient(135deg, ${theme.surface}, ${theme.background})`,
                    boxShadow: isSelected ? `0 0 0 1px ${theme.accent}45` : "none",
                  }}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15"
                    style={{
                      background: `linear-gradient(135deg, ${theme.accent} 0 52%, ${theme.secondary} 52% 100%)`,
                    }}
                  >
                    {isSelected && <Check size={14} className="text-[#10131C] drop-shadow-sm" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 truncate text-xs font-semibold" style={{ color: theme.id === "akari" ? "#46352E" : "#F2F4FA" }}>{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
