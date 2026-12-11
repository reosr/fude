"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Languages, Palette, X } from "lucide-react";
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
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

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

    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
        setIsThemeOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setIsThemeOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    setIsThemeOpen(false);
    setIsOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed right-0 top-1/2 z-[70] -translate-y-1/2"
    >
      <div className="pointer-events-auto flex items-center">
        {isOpen && (
          <section
            aria-label="Alat Fude"
            className="mr-2 max-h-[min(82vh,44rem)] w-[min(19rem,calc(100vw-4.5rem))] overflow-y-auto rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/98 p-3 shadow-2xl shadow-black/25 backdrop-blur-2xl"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <p className="text-sm font-bold text-[var(--fude-text)]">Alat Fude</p>
                <p className="mt-0.5 text-[10px] text-[var(--fude-text-muted)]">Akses cepat</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsThemeOpen(false);
                }}
                aria-label="Tutup alat Fude"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/terjemahan"
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] px-3 py-2 text-xs font-semibold text-[var(--fude-text)] transition hover:bg-[var(--fude-surface-raised)]"
              >
                <Languages size={16} className="shrink-0 text-[var(--fude-primary-text)]" />
                <span>Terjemahan</span>
              </Link>
              <button
                type="button"
                aria-expanded={isThemeOpen}
                aria-controls="fude-theme-options"
                onClick={() => setIsThemeOpen((open) => !open)}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] px-3 py-2 text-xs font-semibold text-[var(--fude-text)] transition hover:bg-[var(--fude-surface-raised)]"
              >
                <Palette size={16} className="shrink-0 text-[var(--fude-secondary-text)]" />
                <span>Tema</span>
              </button>
            </div>

            {isThemeOpen && (
              <div id="fude-theme-options" className="mt-3 border-t border-[var(--fude-border)] pt-3">
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-xs font-bold text-[var(--fude-text)]">Pilih tema</p>
                  <span className="text-[10px] text-[var(--fude-text-muted)]">
                    Aktif: {THEME_OPTIONS.find((theme) => theme.id === currentTheme)?.name ?? "Default"}
                  </span>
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
                          background: "linear-gradient(135deg, " + theme.surface + ", " + theme.background + ")",
                          boxShadow: isSelected ? "0 0 0 1px " + theme.accent + "45" : "none",
                        }}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15"
                          style={{
                            background: "linear-gradient(135deg, " + theme.accent + " 0 52%, " + theme.secondary + " 52% 100%)",
                          }}
                        >
                          {isSelected && (
                            <Check
                              size={14}
                              style={{ color: theme.id === "akari" ? "#342C2B" : "#10131C" }}
                              strokeWidth={3}
                            />
                          )}
                        </span>
                        <span
                          className="min-w-0 truncate text-xs font-semibold"
                          style={{ color: theme.id === "akari" ? "#46352E" : "#F2F4FA" }}
                        >
                          {theme.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        <button
          type="button"
          aria-label={isOpen ? "Tutup alat Fude" : "Buka alat Fude"}
          aria-expanded={isOpen}
          aria-controls="fude-theme-options"
          title="Alat Fude"
          onClick={() => {
            setIsOpen((open) => !open);
            setIsThemeOpen(false);
          }}
          className="inline-flex h-14 w-10 items-center justify-center rounded-l-2xl border border-r-0 border-[var(--fude-border)] bg-[var(--fude-surface-card)]/95 text-[var(--fude-secondary-text)] shadow-lg shadow-black/15 backdrop-blur-xl transition hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
        >
          <Palette size={18} />
        </button>
      </div>
    </div>
  );
}
