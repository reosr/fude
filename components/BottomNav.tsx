"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  BookText,
  Layers,
  Home,
  BookA,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const tabs = [
  { href: "/belajar", label: "Belajar", icon: BookOpen },
  { href: "/kosakata", label: "Kosakata", icon: BookText },
  { href: "/", label: "Beranda", icon: Home, isCenter: true },
  { href: "/flashcard", label: "Flashcard", icon: Layers },
  { href: "/konjugasi", label: "Konjugasi", icon: BookA },
];

const MOBILE_IDLE_CLOSE_MS = 2200;

export default function BottomNav() {
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [lastActivity, setLastActivity] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isJlptExamRoute = /^\/jlpt\/[^/]+\/[^/]+$/.test(path);

  useEffect(() => {
    if (!isOpen) return;

    const timeout = window.setTimeout(() => {
      setIsOpen(false);
    }, MOBILE_IDLE_CLOSE_MS);

    return () => window.clearTimeout(timeout);
  }, [isOpen, lastActivity]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  if (isJlptExamRoute) return null;

  const toggleDock = () => {
    setIsOpen((open) => !open);
    setLastActivity((value) => value + 1);
  };

  const recordActivity = () => {
    if (isOpen) setLastActivity((value) => value + 1);
  };

  return (
    <nav
      ref={rootRef}
      aria-label="Navigasi utama"
      className="md:hidden fixed left-0 top-1/2 z-[70] h-0 w-14 -translate-y-1/2"
      onPointerDown={recordActivity}
      onTouchMove={recordActivity}
      onWheel={recordActivity}
    >
      {/* The handle and navigation panel move as one attached drawer. */}
      <div
        className={
          "absolute left-[-56px] top-0 z-[70] flex -translate-y-1/2 items-center will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] " +
          (isOpen ? "translate-x-14" : "translate-x-0")
        }
      >
        <div
          id="fude-mobile-navigation-dock"
          className={
            "flex h-[min(252px,70vh)] w-14 shrink-0 flex-col items-center justify-around gap-1 overflow-y-auto overscroll-contain touch-pan-y rounded-r-2xl border border-l-0 border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 px-1 py-2 shadow-xl shadow-black/20 backdrop-blur-2xl transition-opacity duration-200 " +
            (isOpen ? "opacity-100" : "pointer-events-none opacity-0")
          }
          aria-hidden={!isOpen}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = path === tab.href;

            if (tab.isCenter) {
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-label={tab.label}
                  title={tab.label}
                  aria-current={isActive ? "page" : undefined}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => setIsOpen(false)}
                  className={
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--fude-surface-nav)] text-white shadow-[0_5px_14px_-5px_rgba(201,52,56,0.55)] transition-transform duration-200 active:scale-90 " +
                    (isActive
                      ? "bg-gradient-to-br from-[#D4A017] to-[#9A6F08] ring-1 ring-white/20"
                      : "bg-gradient-to-br from-[#E0443F] to-[#B02A2E]")
                  }
                >
                  <Icon size={19} strokeWidth={2.2} />
                </Link>
              );
            }

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                title={tab.label}
                aria-current={isActive ? "page" : undefined}
                tabIndex={isOpen ? 0 : -1}
                onClick={() => setIsOpen(false)}
                className={
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-[background-color,color,transform] duration-200 active:scale-90 " +
                  (isActive
                    ? "bg-[var(--fude-surface-raised)] text-[var(--fude-primary)] ring-1 ring-[var(--fude-primary)]/25"
                    : "text-[var(--fude-text-muted)] hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]")
                }
              >
                <Icon size={19} strokeWidth={isActive ? 2.25 : 1.85} />
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={isOpen ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={isOpen}
          aria-controls="fude-mobile-navigation-dock"
          onClick={toggleDock}
          className="flex h-10 w-6 shrink-0 items-center justify-center rounded-r-xl border border-l-0 border-[var(--fude-border)] bg-[var(--fude-surface-nav)] text-[var(--fude-text-muted)] shadow-lg shadow-black/20 backdrop-blur-xl transition-colors duration-200 hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
        >
          {isOpen
            ? <ChevronLeft size={15} strokeWidth={2.3} />
            : <ChevronRight size={15} strokeWidth={2.3} />}
        </button>
      </div>
    </nav>
  );
}
