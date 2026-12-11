"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Languages,
  Palette,
} from "lucide-react";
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

const MOBILE_BREAKPOINT = "(max-width: 767px)";
const MOBILE_IDLE_CLOSE_MS = 1800;

function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia(MOBILE_BREAKPOINT).matches;
}

export default function ThemeSwitcher() {
  const [currentTheme, setCurrentTheme] = useState<FudeThemeId>("default");
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [mobileActivity, setMobileActivity] = useState(0);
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

  // On phones the side dock folds back to its small arrow after 1.8 seconds
  // without a tap or other interaction inside it.
  useEffect(() => {
    if (!isDockOpen || !isMobileViewport()) return;

    const timeout = window.setTimeout(() => {
      setIsDockOpen(false);
      setIsThemeOpen(false);
    }, MOBILE_IDLE_CLOSE_MS);

    return () => window.clearTimeout(timeout);
  }, [isDockOpen, mobileActivity]);

  useEffect(() => {
    if (!isDockOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsDockOpen(false);
        setIsThemeOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDockOpen(false);
        setIsThemeOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isDockOpen]);

  const handleMouseEnter = () => {
    if (!isMobileViewport()) setIsDockOpen(true);
  };

  const handleMouseLeave = () => {
    if (!isMobileViewport()) {
      setIsDockOpen(false);
      setIsThemeOpen(false);
    }
  };

  const handlePointerActivity = () => {
    if (isMobileViewport() && isDockOpen) {
      setMobileActivity((value) => value + 1);
    }
  };

  const toggleDock = () => {
    setIsDockOpen((open) => !open);
    setIsThemeOpen(false);
    if (isMobileViewport()) {
      setMobileActivity((value) => value + 1);
    }
  };

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    setIsThemeOpen(false);
    setIsDockOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className="fixed right-0 top-1/2 z-[70] -translate-y-1/2"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerActivity}
      onFocusCapture={() => {
        if (!isMobileViewport()) setIsDockOpen(true);
      }}
      onBlurCapture={(event) => {
        if (
          !isMobileViewport() &&
          event.relatedTarget instanceof Node &&
          !rootRef.current?.contains(event.relatedTarget)
        ) {
          setIsDockOpen(false);
          setIsThemeOpen(false);
        }
      }}
    >
      <div
        className={
          "flex items-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform " +
          (isDockOpen
            ? "translate-x-0 opacity-100"
            : "translate-x-[calc(100%-2.75rem)] opacity-55 md:opacity-45")
        }
      >
        <aside
          id="fude-quick-tools-panel"
          aria-label="Alat Fude"
          aria-hidden={!isDockOpen}
          className={
            "mr-2 flex max-h-[min(78vh,46rem)] w-[min(15.5rem,calc(100vw-3.5rem))] flex-col gap-2 overflow-y-auto rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 p-2.5 shadow-2xl shadow-black/20 backdrop-blur-2xl transition-[opacity,transform] duration-300 ease-out " +
            (isDockOpen
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-2 opacity-0 pointer-events-none")
          }
        >
          <Link
            href="/terjemahan"
            tabIndex={isDockOpen ? 0 : -1}
            className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] px-3 py-2.5 text-left text-xs font-semibold text-[var(--fude-text)] transition duration-200 hover:translate-x-0.5 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)]"
          >
            <Languages size={18} strokeWidth={2.1} className="shrink-0 text-[var(--fude-primary-text)]" />
            <span>Terjemahan</span>
          </Link>

          <button
            type="button"
            tabIndex={isDockOpen ? 0 : -1}
            aria-expanded={isThemeOpen}
            aria-controls="fude-theme-options"
            onClick={() => {
              setIsThemeOpen((open) => !open);
              if (isMobileViewport()) setMobileActivity((value) => value + 1);
            }}
            className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-card)] px-3 py-2.5 text-left text-xs font-semibold text-[var(--fude-text)] transition duration-200 hover:translate-x-0.5 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)]"
          >
            <Palette size={18} strokeWidth={2.1} className="shrink-0 text-[var(--fude-secondary-text)]" />
            <span className="flex-1">Tema</span>
            <ChevronRight
              size={14}
              className={"text-[var(--fude-text-muted)] transition-transform duration-200 " + (isThemeOpen ? "rotate-90" : "")}
            />
          </button>

          {isThemeOpen && isDockOpen && (
            <div id="fude-theme-options" className="border-t border-[var(--fude-border)] pt-2">
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-xs font-bold text-[var(--fude-text)]">Pilih tema</p>
                <span className="text-[10px] text-[var(--fude-text-muted)]">
                  Aktif: {THEME_OPTIONS.find((theme) => theme.id === currentTheme)?.name ?? "Default"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {THEME_OPTIONS.map((theme) => {
                  const isSelected = currentTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => selectTheme(theme.id)}
                      aria-pressed={isSelected}
                      className="flex min-w-0 items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition duration-200 hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                      style={{
                        borderColor: isSelected ? theme.accent : "var(--fude-border)",
                        background: "linear-gradient(100deg, " + theme.surface + ", " + theme.background + ")",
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
                        className="min-w-0 flex-1 truncate text-xs font-semibold"
                        style={{ color: theme.id === "akari" ? "#46352E" : "#F2F4FA" }}
                      >
                        {theme.name}
                      </span>
                      {isSelected && (
                        <span className="text-[9px] font-bold" style={{ color: theme.accent }}>
                          AKTIF
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        <button
          type="button"
          aria-label={isDockOpen ? "Tutup menu cepat" : "Buka menu cepat"}
          aria-expanded={isDockOpen}
          aria-controls="fude-quick-tools-panel"
          title="Alat Fude"
          onClick={toggleDock}
          className="inline-flex h-14 w-11 shrink-0 items-center justify-center rounded-l-2xl border border-r-0 border-[var(--fude-border)] bg-[var(--fude-surface-card)]/85 text-[var(--fude-secondary-text)] shadow-lg shadow-black/10 backdrop-blur-xl transition-[background-color,color,opacity] duration-200 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
        >
          {isDockOpen ? <ChevronRight size={19} strokeWidth={2.4} /> : <ChevronLeft size={19} strokeWidth={2.4} />}
        </button>
      </div>
    </div>
  );
}
