"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Languages, Palette, X } from "lucide-react";
import FudeTranslator from "@/components/FudeTranslator";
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
  const [isTranslationOpen, setIsTranslationOpen] = useState(false);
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

  useEffect(() => {
    // The icon rail and whichever tool panel is open behave as one package.
    // Do not fold the mobile rail while a tool panel is in use.
    if (!isDockOpen || !isMobileViewport() || isThemeOpen || isTranslationOpen) return;

    const timeout = window.setTimeout(() => {
      setIsDockOpen(false);
    }, MOBILE_IDLE_CLOSE_MS);

    return () => window.clearTimeout(timeout);
  }, [isDockOpen, isThemeOpen, isTranslationOpen, mobileActivity]);

  useEffect(() => {
    if (!isDockOpen && !isThemeOpen && !isTranslationOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsDockOpen(false);
        setIsThemeOpen(false);
        setIsTranslationOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDockOpen(false);
        setIsThemeOpen(false);
        setIsTranslationOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isDockOpen, isThemeOpen, isTranslationOpen]);

  const openDockOnDesktop = () => {
    if (!isMobileViewport()) setIsDockOpen(true);
  };

  const closeDockOnDesktop = () => {
    if (!isMobileViewport() && !isThemeOpen && !isTranslationOpen) {
      setIsDockOpen(false);
    }
  };

  const recordMobileActivity = () => {
    if (isMobileViewport() && isDockOpen) {
      setMobileActivity((value) => value + 1);
    }
  };

  const toggleMobileDock = () => {
    setIsDockOpen((open) => !open);
    setIsThemeOpen(false);
    setIsTranslationOpen(false);
    setMobileActivity((value) => value + 1);
  };

  const toggleThemeMenu = () => {
    setIsThemeOpen((open) => !open);
    setIsTranslationOpen(false);
    if (isMobileViewport()) setMobileActivity((value) => value + 1);
  };

  const toggleTranslation = () => {
    setIsTranslationOpen((open) => !open);
    setIsThemeOpen(false);
    if (isMobileViewport()) setMobileActivity((value) => value + 1);
  };

  const recordTranslatorActivity = () => {
    if (isMobileViewport()) setMobileActivity((value) => value + 1);
  };

  const closeTranslation = () => {
    setIsTranslationOpen(false);
    // Closing the tool also closes its desktop icon rail as one package.
    // On mobile the rail remains available briefly, then auto-hides.
    if (!isMobileViewport()) setIsDockOpen(false);
  };

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    setIsThemeOpen(false);
    setIsTranslationOpen(false);
    setIsDockOpen(false);
  };

  const renderThemePopover = (id: string) => isThemeOpen ? (
    <aside
      id={id}
      aria-label="Pilih tema"
      className="absolute right-[calc(100%+0.65rem)] top-1/2 z-[81] max-h-[min(72vh,38rem)] w-[min(14rem,calc(100vw-5.5rem))] -translate-y-1/2 overflow-y-auto rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/96 p-2.5 shadow-2xl shadow-black/25 backdrop-blur-2xl"
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-xs font-bold text-[var(--fude-text)]">Pilih tema</p>
        <span className="text-[10px] text-[var(--fude-text-muted)]">
          {THEME_OPTIONS.find((theme) => theme.id === currentTheme)?.name ?? "Default"}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        {THEME_OPTIONS.map((theme) => {
          const isSelected = currentTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => selectTheme(theme.id)}
              aria-pressed={isSelected}
              className="flex min-h-10 items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition duration-200 hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
              style={{
                borderColor: isSelected ? theme.accent : "var(--fude-border)",
                background: "linear-gradient(100deg, " + theme.surface + ", " + theme.background + ")",
                boxShadow: isSelected ? "0 0 0 1px " + theme.accent + "45" : "none",
              }}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15"
                style={{
                  background: "linear-gradient(135deg, " + theme.accent + " 0 52%, " + theme.secondary + " 52% 100%)",
                }}
              >
                {isSelected && (
                  <Check
                    size={13}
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
    </aside>
  ) : null;

  const renderTranslationPopover = (id: string) => isTranslationOpen ? (
    <aside
      id={id}
      aria-label="Terjemahan cepat"
      className="absolute right-[calc(100%+0.65rem)] top-1/2 z-[82] max-h-[min(78vh,44rem)] w-[min(22rem,calc(100vw-5rem))] -translate-y-1/2 overflow-y-auto rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/98 p-3 shadow-2xl shadow-black/25 backdrop-blur-2xl animate-in fade-in slide-in-from-right-2 duration-200"
    >
      <div className="mb-2 flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <Languages size={16} className="shrink-0 text-[var(--fude-primary-text)]" />
          <p className="truncate text-sm font-bold text-[var(--fude-text)]">Terjemahan</p>
        </div>
        <button
          type="button"
          onClick={closeTranslation}
          aria-label="Tutup terjemahan"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]"
        >
          <X size={16} />
        </button>
      </div>
      <FudeTranslator compact onInteraction={recordTranslatorActivity} />
    </aside>
  ) : null;

  return (
    <div
      ref={rootRef}
      className="fixed right-0 top-1/2 z-[80] -translate-y-1/2"
      onPointerDown={recordMobileActivity}
      onFocusCapture={openDockOnDesktop}
      onBlurCapture={(event) => {
        if (
          !isMobileViewport() &&
          event.relatedTarget instanceof Node &&
          !rootRef.current?.contains(event.relatedTarget)
        ) {
          closeDockOnDesktop();
        }
      }}
    >
      {/* Desktop: a single vertical icon rail. Only its inner half peeks out when idle. */}
      <div
        className="relative hidden w-14 md:block"
        onMouseEnter={openDockOnDesktop}
        onMouseLeave={closeDockOnDesktop}
      >
        <div
          className={
            "flex w-14 flex-col items-center gap-1 rounded-l-2xl border border-r-0 border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/90 p-1.5 shadow-xl shadow-black/20 backdrop-blur-2xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] " +
            (isDockOpen ? "translate-x-0 opacity-100" : "translate-x-7 opacity-60")
          }
        >
          <button
            type="button"
            aria-label="Buka terjemahan"
            title="Terjemahan"
            aria-expanded={isTranslationOpen}
            aria-controls="fude-translation-popover-desktop"
            tabIndex={isDockOpen ? 0 : -1}
            onClick={toggleTranslation}
            className={
              "flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] " +
              (isTranslationOpen ? "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]" : "text-[var(--fude-text-muted)]")
            }
          >
            <Languages size={20} strokeWidth={2.1} />
          </button>

          <button
            type="button"
            aria-label="Tema"
            title="Tema"
            aria-expanded={isThemeOpen}
            aria-controls="fude-theme-options-desktop"
            tabIndex={isDockOpen ? 0 : -1}
            onClick={toggleThemeMenu}
            className={
              "flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] " +
              (isThemeOpen
                ? "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]"
                : "text-[var(--fude-text-muted)]")
            }
          >
            <Palette size={20} strokeWidth={2.1} />
          </button>
        </div>

        {renderThemePopover("fude-theme-options-desktop")}
        {renderTranslationPopover("fude-translation-popover-desktop")}
      </div>

      {/* Mobile: a compact handle peeks from the edge; tools expand above it. */}
      <div className="relative block h-10 w-8 md:hidden">
        {!isDockOpen ? (
          <button
            type="button"
            aria-label="Buka menu Terjemahan dan Tema"
            aria-expanded={false}
            aria-controls="fude-mobile-quick-tools"
            onClick={toggleMobileDock}
            className="absolute right-0 top-0 flex h-9 w-8 translate-x-[18px] items-center justify-center rounded-l-xl border border-r-0 border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/80 text-[var(--fude-text-muted)] opacity-75 shadow-lg shadow-black/20 backdrop-blur-xl transition duration-300 hover:translate-x-0 hover:opacity-100 focus-visible:translate-x-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
          >
            <ChevronLeft size={15} strokeWidth={2.3} />
          </button>
        ) : (
          <>
            <span className="block h-10 w-8" aria-hidden="true" />
            <div
              id="fude-mobile-quick-tools"
              className="absolute bottom-0 right-0 z-[80] flex w-12 flex-col items-center gap-1 rounded-l-xl border border-r-0 border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 p-1 shadow-xl shadow-black/20 backdrop-blur-2xl animate-in slide-in-from-right-3 fade-in duration-200"
            >
              <button
                type="button"
                aria-label="Buka terjemahan"
                title="Terjemahan"
                aria-expanded={isTranslationOpen}
                aria-controls="fude-translation-popover-mobile"
                onClick={toggleTranslation}
                className={
                  "flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] " +
                  (isTranslationOpen ? "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]" : "text-[var(--fude-text-muted)]")
                }
              >
                <Languages size={18} strokeWidth={2.1} />
              </button>
              <button
                type="button"
                aria-label="Tema"
                title="Tema"
                aria-expanded={isThemeOpen}
                aria-controls="fude-theme-options-mobile"
                onClick={toggleThemeMenu}
                className={
                  "flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] " +
                  (isThemeOpen
                    ? "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]"
                    : "text-[var(--fude-text-muted)]")
                }
              >
                <Palette size={18} strokeWidth={2.1} />
              </button>
              <button
                type="button"
                aria-label="Tutup menu Terjemahan dan Tema"
                aria-expanded={true}
                aria-controls="fude-mobile-quick-tools"
                onClick={toggleMobileDock}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fude-text-muted)] transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
              >
                <ChevronRight size={15} strokeWidth={2.3} />
              </button>
            </div>
          </>
        )}

        {isDockOpen && renderThemePopover("fude-theme-options-mobile")}
        {renderTranslationPopover("fude-translation-popover-mobile")}
      </div>
    </div>
  );
}
