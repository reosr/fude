"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  BookA,
  BookOpen,
  BookText,
  Check,
  Home,
  Languages,
  Layers,
  Palette,
  Settings2,
  X,
} from "lucide-react";
import FudeTranslator from "@/components/FudeTranslator";
import {
  getFudeProfile,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
  saveFudeProfile,
  type FudeThemeId,
} from "@/lib/gamification";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const TABS = [
  { href: "/belajar", label: "Belajar", icon: BookOpen },
  { href: "/kosakata", label: "Kosakata", icon: BookText },
  { href: "/", label: "Beranda", icon: Home },
  { href: "/flashcard", label: "Flashcard", icon: Layers },
  { href: "/konjugasi", label: "Konjugasi", icon: BookA },
];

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

/* ------------------------------------------------------------------ */
/* Idle / scroll behaviour                                             */
/* ------------------------------------------------------------------ */

type DockMode = "full" | "mini";

const IDLE_MS = 3000;
const MOBILE_QUERY = "(max-width: 767px)";

/**
 * full  -> semua ikon + label tab aktif
 * mini  -> kapsul kecil berisi ikon halaman aktif saja
 *
 * Kembali ke "full" saat: scroll ke atas (HP), mouse mendekati tepi bawah
 * (desktop), tap kapsul, fokus keyboard, atau ganti halaman.
 * Kembali ke "mini" saat: idle, atau scroll ke bawah (HP).
 * Selama `locked` (hover / fokus keyboard / panel terbuka) dock tidak mengecil.
 */
function useDockMode({
  locked,
  disabled,
  wakeZone = 96,
}: {
  locked: boolean;
  disabled: boolean;
  wakeZone?: number;
}) {
  const [mode, setMode] = useState<DockMode>("full");
  const lockedRef = useRef(locked);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    lockedRef.current = locked;
  }, [locked]);

  const clearTimer = useCallback(() => {
    window.clearTimeout(timerRef.current);
  }, []);

  const wake = useCallback(() => {
    clearTimer();
    setMode("full");
    timerRef.current = window.setTimeout(() => {
      if (!lockedRef.current) setMode("mini");
    }, IDLE_MS);
  }, [clearTimer]);

  const collapse = useCallback(() => {
    clearTimer();
    if (!lockedRef.current) setMode("mini");
  }, [clearTimer]);

  // Mulai / hentikan timer idle mengikuti status lock.
  useEffect(() => {
    if (disabled) return;
    if (locked) {
      clearTimer();
      setMode("full");
    } else {
      wake();
    }
    return clearTimer;
  }, [locked, disabled, wake, clearTimer]);

  // HP: scroll ke bawah -> mini, scroll ke atas -> full.
  useEffect(() => {
    if (disabled) return;
    const mobile = window.matchMedia(MOBILE_QUERY);
    let lastY = window.scrollY;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = Math.max(window.scrollY, 0);
        const delta = y - lastY;
        if (Math.abs(delta) < 10) return;
        lastY = y;
        if (!mobile.matches) return;
        if (delta < 0 || y < 64) wake();
        else collapse();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [disabled, wake, collapse]);

  // Desktop: mouse mendekati tepi bawah layar -> full.
  useEffect(() => {
    if (disabled) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (window.innerHeight - event.clientY <= wakeZone) wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [disabled, wake, wakeZone]);

  return { mode, wake };
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Setiap item mengecil lewat max-width + padding + margin (bisa dianimasikan).
const ITEM =
  "relative flex h-11 shrink-0 md:h-12 items-center justify-center overflow-hidden whitespace-nowrap rounded-full " +
  "transition-[max-width,padding,margin,opacity,background-color,color,transform] duration-300 " +
  EASE +
  " motion-reduce:transition-none active:scale-95 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]";

const ITEM_HIDDEN = "pointer-events-none mx-0 max-w-0 px-0 opacity-0";
const ITEM_ICON = "mx-0.5 max-w-11 px-3 md:max-w-12 md:px-3.5";
const ITEM_LABEL = "mx-0.5 max-w-[8rem] px-3.5 md:max-w-[9.5rem] md:px-4";

const ITEM_ACTIVE =
  "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)] ring-1 ring-[var(--fude-primary)]/25";
const ITEM_IDLE =
  "text-[var(--fude-text-muted)] hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]";

const PANEL =
  "pointer-events-auto max-h-[min(70vh,34rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--fude-border)] " +
  "bg-[var(--fude-surface-nav)]/95 shadow-2xl shadow-black/25 backdrop-blur-2xl " +
  "animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none";

// Ikon dibungkus supaya bisa membesar saat mouse mendekat (desktop).
function DockIcon({ children }: { children: ReactNode }) {
  return (
    <span
      data-dock-icon
      className="flex shrink-0 origin-center transition-transform duration-150 ease-out motion-reduce:transition-none"
      style={{ transform: "scale(var(--dock-scale, 1))" }}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type Panel = "menu" | "translate" | "theme" | null;

export default function BottomNav() {
  const path = usePathname();
  const [panel, setPanel] = useState<Panel>(null);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<FudeThemeId>("default");
  const [tip, setTip] = useState<{ label: string; x: number } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const wasCollapsedRef = useRef(false);

  const isJlptExamRoute = /^\/jlpt\/[^/]+\/[^/]+$/.test(path);
  const locked = hovered || keyboardFocus || panel !== null;
  const { mode, wake } = useDockMode({ locked, disabled: isJlptExamRoute });
  const expanded = mode === "full";

  // Sinkron tema dari profil.
  useEffect(() => {
    const syncTheme = () => {
      const stored = getFudeProfile().themeId;
      setCurrentTheme(isFudeThemeId(stored) ? stored : "default");
    };
    syncTheme();
    window.addEventListener(PROFILE_UPDATED_EVENT, syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  // Ganti halaman: tutup panel dan tampilkan dock penuh sebentar.
  useEffect(() => {
    setPanel(null);
    wake();
  }, [path, wake]);

  // Tutup panel saat tap di luar atau tekan Escape.
  useEffect(() => {
    if (!panel) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setPanel(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [panel]);

  if (isJlptExamRoute) return null;

  const togglePanel = (next: Exclude<Panel, null>) =>
    setPanel((current) => (current === next ? null : next));

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    setPanel(null);
  };

  // Tap pertama pada kapsul mini hanya membuka dock, tidak ikut pindah halaman.
  const handlePointerDownCapture = () => {
    wasCollapsedRef.current = mode !== "full";
    if (mode !== "full") wake();
  };
  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (wasCollapsedRef.current) {
      wasCollapsedRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  // Desktop: ikon membesar mengikuti posisi mouse (efek dock).
  const magnify = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !expanded) return;
    event.currentTarget.querySelectorAll<HTMLElement>("[data-dock-icon]").forEach((icon) => {
      const rect = icon.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (rect.left + rect.width / 2));
      const scale = 1 + 0.4 * Math.max(0, 1 - distance / 90);
      icon.style.setProperty("--dock-scale", scale.toFixed(3));
    });
  };
  const resetMagnify = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.querySelectorAll<HTMLElement>("[data-dock-icon]").forEach((icon) => {
      icon.style.removeProperty("--dock-scale");
    });
    setTip(null);
  };

  // Desktop: tooltip label di atas ikon yang di-hover.
  const showTip = (label: string) => (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !rootRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const root = rootRef.current.getBoundingClientRect();
    setTip({ label, x: rect.left - root.left + rect.width / 2 });
  };
  const hideTip = () => setTip(null);

  const toolClass = (open: boolean) =>
    ITEM + " " + (expanded ? ITEM_ICON : ITEM_HIDDEN) + " " + (open ? ITEM_ACTIVE : ITEM_IDLE);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-5">
      <div
        ref={rootRef}
        className="pointer-events-auto relative max-w-full"
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setHovered(false)}
        onPointerDownCapture={handlePointerDownCapture}
        onClickCapture={handleClickCapture}
        onKeyDownCapture={() => {
          wasCollapsedRef.current = false;
        }}
        onFocus={(event) => {
          // Hanya fokus keyboard yang mengunci dock; klik/tap tidak.
          if (event.target.matches(":focus-visible")) setKeyboardFocus(true);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setKeyboardFocus(false);
          }
        }}
      >
        {/* Panel muncul di atas dock */}
        {panel && (
          <div
            className={
              "pointer-events-none absolute inset-x-0 bottom-[calc(100%+0.75rem)] z-[81] flex " +
              (panel === "menu" ? "justify-end md:hidden" : "justify-center")
            }
          >
            {panel === "menu" && (
              <div id="fude-dock-panel" className={PANEL + " w-48 p-1.5"}>
                <button
                  type="button"
                  onClick={() => setPanel("translate")}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-[var(--fude-text)] transition-colors hover:bg-[var(--fude-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                >
                  <Languages size={18} className="text-[var(--fude-primary-text)]" />
                  Terjemahan
                </button>
                <button
                  type="button"
                  onClick={() => setPanel("theme")}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-[var(--fude-text)] transition-colors hover:bg-[var(--fude-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                >
                  <Palette size={18} className="text-[var(--fude-primary-text)]" />
                  Tema
                </button>
              </div>
            )}

            {panel === "translate" && (
              <section
                id="fude-dock-panel"
                aria-label="Terjemahan cepat"
                className={PANEL + " w-[min(22rem,calc(100vw-1.5rem))] p-3"}
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Languages size={16} className="shrink-0 text-[var(--fude-primary-text)]" />
                    <p className="truncate text-sm font-bold text-[var(--fude-text)]">Terjemahan</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanel(null)}
                    aria-label="Tutup terjemahan"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                  >
                    <X size={16} />
                  </button>
                </div>
                <FudeTranslator compact onInteraction={wake} />
              </section>
            )}

            {panel === "theme" && (
              <section
                id="fude-dock-panel"
                aria-label="Pilih tema"
                className={PANEL + " w-[min(21rem,calc(100vw-1.5rem))] p-2.5"}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-xs font-bold text-[var(--fude-text)]">Pilih tema</p>
                  <span className="text-[10px] text-[var(--fude-text-muted)]">
                    {THEME_OPTIONS.find((theme) => theme.id === currentTheme)?.name ?? "Default"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {THEME_OPTIONS.map((theme) => {
                    const isSelected = currentTheme === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => selectTheme(theme.id)}
                        aria-pressed={isSelected}
                        className="flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] motion-reduce:transition-none"
                        style={{
                          borderColor: isSelected ? theme.accent : "var(--fude-border)",
                          background: `linear-gradient(100deg, ${theme.surface}, ${theme.background})`,
                          boxShadow: isSelected ? `0 0 0 1px ${theme.accent}45` : "none",
                        }}
                      >
                        <span className="flex h-5 w-8 shrink-0 items-center" aria-hidden>
                          <span
                            className="h-5 w-5 rounded-full border border-white/20"
                            style={{ background: theme.accent }}
                          />
                          <span
                            className="-ml-2 h-5 w-5 rounded-full border border-white/20"
                            style={{ background: theme.secondary }}
                          />
                        </span>
                        <span
                          className="min-w-0 flex-1 truncate text-xs font-semibold"
                          style={{ color: theme.id === "akari" ? "#46352E" : "#F2F4FA" }}
                        >
                          {theme.name}
                        </span>
                        {isSelected && <Check size={14} strokeWidth={2.6} style={{ color: theme.accent }} />}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {tip && expanded && !panel && (
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-[calc(100%+0.6rem)] z-[81] hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 px-2.5 py-1 text-xs font-medium text-[var(--fude-text)] shadow-lg shadow-black/20 backdrop-blur-xl animate-in fade-in duration-150 motion-reduce:animate-none md:block"
            style={{ left: tip.x }}
          >
            {tip.label}
          </span>
        )}

        {/* Dock */}
        <nav
          aria-label="Navigasi utama"
          onPointerMove={magnify}
          onPointerLeave={resetMagnify}
          className={
            "flex items-center rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/85 p-1.5 ring-1 ring-inset ring-white/5 backdrop-blur-2xl backdrop-saturate-150 md:p-2 " +
            "transition-[opacity,box-shadow] duration-300 motion-reduce:transition-none " +
            EASE +
            (expanded
              ? " opacity-100 shadow-xl shadow-black/25"
              : " opacity-70 shadow-md shadow-black/20 hover:opacity-100")
          }
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/" ? path === "/" : path === tab.href || path.startsWith(tab.href + "/");
            const visible = expanded || isActive;
            const showLabel = expanded && isActive;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
                tabIndex={visible ? 0 : -1}
                onClick={() => setPanel(null)}
                onPointerEnter={showTip(tab.label)}
                onPointerLeave={hideTip}
                className={
                  ITEM +
                  " " +
                  (!visible ? ITEM_HIDDEN : showLabel ? ITEM_LABEL : ITEM_ICON) +
                  " " +
                  (isActive ? ITEM_ACTIVE : ITEM_IDLE)
                }
              >
                <DockIcon>
                  <Icon size={20} strokeWidth={isActive ? 2.25 : 1.9} className="shrink-0" />
                </DockIcon>
                {isActive && (
                  <span
                    className={
                      "ml-1.5 text-xs font-semibold transition-opacity duration-200 motion-reduce:transition-none " +
                      (expanded ? "opacity-100" : "opacity-0")
                    }
                  >
                    {tab.label}
                  </span>
                )}
              </Link>
            );
          })}

          <span
            aria-hidden
            className={
              "h-5 shrink-0 bg-[var(--fude-border)] transition-[width,margin,opacity] duration-300 motion-reduce:transition-none " +
              (expanded ? "mx-1.5 w-px opacity-100" : "mx-0 w-0 opacity-0")
            }
          />

          {/* Desktop: dua tombol alat langsung */}
          <button
            type="button"
            aria-label="Terjemahan"
            onPointerEnter={showTip("Terjemahan")}
            onPointerLeave={hideTip}
            aria-expanded={panel === "translate"}
            aria-controls={panel === "translate" ? "fude-dock-panel" : undefined}
            tabIndex={expanded ? 0 : -1}
            onClick={() => togglePanel("translate")}
            className={toolClass(panel === "translate") + " max-md:hidden"}
          >
            <DockIcon><Languages size={20} strokeWidth={1.9} /></DockIcon>
          </button>
          <button
            type="button"
            aria-label="Tema"
            onPointerEnter={showTip("Tema")}
            onPointerLeave={hideTip}
            aria-expanded={panel === "theme"}
            aria-controls={panel === "theme" ? "fude-dock-panel" : undefined}
            tabIndex={expanded ? 0 : -1}
            onClick={() => togglePanel("theme")}
            className={toolClass(panel === "theme") + " max-md:hidden"}
          >
            <DockIcon><Palette size={20} strokeWidth={1.9} /></DockIcon>
          </button>

          {/* HP: satu tombol "Alat" supaya dock tetap muat */}
          <button
            type="button"
            aria-label="Alat: terjemahan dan tema"
            aria-expanded={panel !== null}
            aria-controls={panel !== null ? "fude-dock-panel" : undefined}
            tabIndex={expanded ? 0 : -1}
            onClick={() => (panel ? setPanel(null) : setPanel("menu"))}
            className={toolClass(panel !== null) + " md:hidden"}
          >
            <DockIcon><Settings2 size={20} strokeWidth={1.9} /></DockIcon>
          </button>
        </nav>
      </div>
    </div>
  );
}