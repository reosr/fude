"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  BookA,
  BookOpen,
  BookText,
  BriefcaseBusiness,
  Check,
  Cpu,
  Heart,
  Home,
  Languages,
  Layers,
  MessagesSquare,
  Moon,
  Palette,
  Settings2,
  Sun,
  User,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import FudeTranslator from "@/components/FudeTranslator";
import ProfilePicture from "@/components/ProfilePicture";
import { getProfilePhotoSnapshot, PROFILE_PHOTO_UPDATED_EVENT } from "@/lib/profile-photo";
import {
  DEFAULT_PROFILE,
  getFudeProfile,
  getFudeXp,
  getLevelInfo,
  isFudeThemeId,
  PROFILE_UPDATED_EVENT,
  saveFudeProfile,
  XP_UPDATED_EVENT,
  type FudeProfile,
  type FudeThemeId,
} from "@/lib/gamification";
import { FUDE_THEME_OPTIONS } from "@/lib/fude-themes";
import RankFrame, {
  getRankTier,
  setRankDockDetail,
  setRankSide,
  setRankVariant,
  useRankDockDetail,
  useRankSide,
  useRankVariant,
  type RankDockDetail,
  type RankFrameVariant,
  type RankSide,
} from "@/components/RankFrame";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

// Urutan DOM = urutan desktop. Urutan HP diatur lewat kelas `order-*`
// (Beranda di tengah seperti sebelumnya). Item `desktopOnly` tidak tampil di HP.
const TABS: {
  href: string;
  label: string;
  icon: LucideIcon;
  order: string;
  desktopOnly?: boolean;
}[] = [
  { href: "/", label: "Beranda", icon: Home, order: "order-3 md:order-none" },
  { href: "/belajar", label: "Belajar", icon: BookOpen, order: "order-1 md:order-none" },
  { href: "/ungkapan-praktis", label: "Ungkapan Praktis", icon: MessagesSquare, order: "md:order-none", desktopOnly: true },
  { href: "/ssw", label: "SSW", icon: BriefcaseBusiness, order: "md:order-none", desktopOnly: true },
  { href: "/kosakata", label: "Kosakata", icon: BookText, order: "order-2 md:order-none" },
  { href: "/flashcard", label: "Flashcard", icon: Layers, order: "order-4 md:order-none" },
  { href: "/konjugasi", label: "Konjugasi", icon: BookA, order: "order-5 md:order-none" },
  { href: "/profil", label: "Profil", icon: User, order: "order-6 md:order-none" },
];

// Daftar tema ada di lib/fude-themes.ts (dipakai bersama FudeThemeManager).
const THEME_OPTIONS = FUDE_THEME_OPTIONS;

// Jeda singkat sebelum dock menutup setelah mouse keluar (mencegah berkedip).
const HOVER_CLOSE_MS = 220;

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Setiap item mengecil lewat max-width + padding + margin (bisa dianimasikan).
const ITEM =
  "relative flex h-11 shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-full md:h-12 " +
  "transition-[max-width,padding,margin,opacity,background-color,color,transform] duration-300 " +
  EASE +
  " motion-reduce:transition-none active:scale-95 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]";

// Bulatan profil: besar saat tertutup, mengecil saat dock terbuka di desktop.
// Di HP ia hilang saat dock terbuka. Kelas open/closed sengaja tidak tumpang tindih.
const HANDLE =
  "relative flex shrink-0 items-center justify-center rounded-full " +
  "transition-[width,height,max-width,margin,opacity,transform] duration-300 " +
  EASE +
  " motion-reduce:transition-none active:scale-95 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] order-first ";
const HANDLE_CLOSED = "mx-0.5 h-14 w-14 max-w-14 md:h-16 md:w-16 md:max-w-16";
const HANDLE_OPEN =
  "md:mx-0.5 md:h-12 md:w-12 md:max-w-12 max-md:pointer-events-none max-md:mx-0 max-md:h-11 max-md:w-0 max-md:max-w-0 max-md:opacity-0";

const ITEM_HIDDEN = "pointer-events-none mx-0 max-w-0 px-0 opacity-0";
const ITEM_ICON = "mx-0 max-w-10 px-2.5 md:mx-0.5 md:max-w-12 md:px-3.5";
const ITEM_LABEL = "mx-0 max-w-[8rem] px-3 md:mx-0.5 md:max-w-[9.5rem] md:px-4";

const ITEM_ACTIVE =
  "bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)] ring-1 ring-[var(--fude-primary)]/25";
const ITEM_IDLE =
  "text-[var(--fude-text-muted)] hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]";

const PANEL =
  "pointer-events-auto overflow-y-auto overscroll-contain rounded-2xl border border-[var(--fude-border)] " +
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

// Isi ring XP dianimasikan langsung di style elemen (tanpa setState tiap frame)
// supaya perubahan EXP tidak me-render ulang seluruh dock 60x per detik.
// Saat naik level (target lebih kecil dari nilai sekarang), ring mulai lagi dari 0.
// `enabled` false = tahan dulu (data belum dimuat). Nilai pertama langsung dipasang tanpa animasi,
// jadi ring tidak mengisi dari 0 setiap halaman dimuat ulang.
const RING_BG_START = "conic-gradient(var(--fude-primary) 0%, var(--fude-border) 0)";

function paintRing(el: HTMLSpanElement | null, value: number) {
  if (el) {
    el.style.background = `conic-gradient(var(--fude-primary) ${value}%, var(--fude-border) 0)`;
  }
}

function useRingProgress(target: number, duration = 900, enabled = true) {
  const elRef = useRef<HTMLSpanElement | null>(null);
  const valueRef = useRef(0);
  const seededRef = useRef(false);
  // Callback ref: kalau elemen ring di-mount ulang (mis. bingkai/varian diganti),
  // nilai terakhir langsung dipasang lagi tanpa menunggu XP berubah.
  const setRef = useCallback((el: HTMLSpanElement | null) => {
    elRef.current = el;
    paintRing(el, valueRef.current);
  }, []);

  useEffect(() => {
    if (!elRef.current || !enabled) return;
    const paint = (value: number) => paintRing(elRef.current, value);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    if (reduce || !seededRef.current) {
      seededRef.current = true;
      frame = requestAnimationFrame(() => {
        valueRef.current = target;
        paint(target);
      });
      return () => cancelAnimationFrame(frame);
    }

    const from = target < valueRef.current ? 0 : valueRef.current;
    if (from === target) {
      paint(target);
      return;
    }
    const startedAt = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      valueRef.current = next;
      paint(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, enabled]);

  return setRef;
}

// Cahaya berdenyut di sekeliling ring XP. Hanya opacity lapisan pseudo yang berubah,
// jadi tidak ada repaint box-shadow tiap frame. Mati di reduced motion / perangkat low / mode hemat.
const RING_GLOW_CSS = `
@keyframes fude-ring-glow {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}
#fude-dock-nav.rf-still .rf-burst { display: block; }
.fude-ring-glow {
  position: relative;
  box-shadow: 0 0 6px 0 color-mix(in srgb, var(--fude-primary) 40%, transparent),
              0 0 14px 1px color-mix(in srgb, var(--fude-primary) 18%, transparent);
}
.fude-ring-glow::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 999px;
  pointer-events: none;
  box-shadow: 0 0 10px 1px color-mix(in srgb, var(--fude-primary) 42%, transparent),
              0 0 22px 3px color-mix(in srgb, var(--fude-primary) 17%, transparent);
  opacity: 0;
  animation: fude-ring-glow 2.8s ease-in-out infinite;
  will-change: opacity;
}
html[data-fude-tier="low"] .fude-ring-glow::after,
html[data-fude-slow="true"] .fude-ring-glow::after {
  animation: none;
  opacity: 0;
  will-change: auto;
}
@media (prefers-reduced-motion: reduce) {
  .fude-ring-glow {
    box-shadow: 0 0 10px 0 color-mix(in srgb, var(--fude-primary) 45%, transparent);
  }
  .fude-ring-glow::after { animation: none; opacity: 0; will-change: auto; }
}
`;

type Panel = "menu" | "translate" | "theme" | "side" | null;

const SIDE_OPTIONS: { id: RankSide; label: string; kanji: string; icon: LucideIcon }[] = [
  { id: "light", label: "Cahaya", kanji: "光", icon: Sun },
  { id: "dark", label: "Gelap", kanji: "闇", icon: Moon },
  { id: "cute", label: "Cute", kanji: "萌", icon: Heart },
  { id: "cyber", label: "Cyberpunk", kanji: "電脳", icon: Cpu },
  { id: "ice", label: "Angin", kanji: "風", icon: Wind },
];

// Gaya hanya berlaku di sisi cahaya (sisi gelap hanya punya satu gaya).
const VARIANT_OPTIONS: { id: RankFrameVariant; label: string }[] = [
  { id: "ring", label: "Cincin" },
  { id: "aura", label: "Aura" },
];

const DOCK_DETAIL_OPTIONS: { id: RankDockDetail; label: string }[] = [
  { id: "simple", label: "Simpel" },
  { id: "full", label: "Penuh" },
];

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={
        "flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] " +
        (selected
          ? "border-[var(--fude-primary)]/50 " + ITEM_ACTIVE
          : "border-[var(--fude-border)] " + ITEM_IDLE)
      }
    >
      {children}
    </button>
  );
}

const CHOICE_LABEL = "mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--fude-text-muted)]";

// Pilihan bingkai: sisi (cahaya / gelap / cute / cyber / es), khusus sisi cahaya gaya (cincin / aura),
// dan detail efek di dock (simpel / penuh). Dipakai di menu HP dan panel desktop.
function FrameChoice({
  side,
  variant,
  detail,
  onSide,
  onVariant,
  onDetail,
}: {
  side: RankSide;
  variant: RankFrameVariant;
  detail: RankDockDetail;
  onSide: (next: RankSide) => void;
  onVariant: (next: RankFrameVariant) => void;
  onDetail: (next: RankDockDetail) => void;
}) {
  return (
    <div className="space-y-2.5">
      <div>
        <p className={CHOICE_LABEL}>Sisi</p>
        <div role="group" aria-label="Pilih sisi bingkai" className="grid grid-cols-2 gap-1.5">
          {SIDE_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <ChoiceButton key={option.id} selected={side === option.id} onClick={() => onSide(option.id)}>
                <Icon size={16} strokeWidth={2} aria-hidden />
                {option.label}
                <span aria-hidden className="font-serif text-[11px] opacity-70">{option.kanji}</span>
              </ChoiceButton>
            );
          })}
        </div>
      </div>

      {side === "light" && (
        <div>
          <p className={CHOICE_LABEL}>Gaya</p>
          <div role="group" aria-label="Pilih gaya bingkai" className="grid grid-cols-2 gap-1.5">
            {VARIANT_OPTIONS.map((option) => (
              <ChoiceButton key={option.id} selected={variant === option.id} onClick={() => onVariant(option.id)}>
                {option.label}
              </ChoiceButton>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className={CHOICE_LABEL}>Aura bingkai</p>
        <div role="group" aria-label="Pilih detail aura bingkai" className="grid grid-cols-2 gap-1.5">
          {DOCK_DETAIL_OPTIONS.map((option) => (
            <ChoiceButton key={option.id} selected={detail === option.id} onClick={() => onDetail(option.id)}>
              {option.label}
            </ChoiceButton>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BottomNav() {
  const path = usePathname();

  // Dock terbuka bila: diklik/dipencet (pinned), mouse di atasnya (desktop),
  // fokus keyboard, atau ada panel yang terbuka.
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);

  const [profile, setProfile] = useState<FudeProfile>({ ...DEFAULT_PROFILE });
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [levelInfo, setLevelInfo] = useState(() => getLevelInfo(0));
  const [ready, setReady] = useState(false);
  const ringRef = useRingProgress(levelInfo.progressPercent, 900, ready);
  const [currentTheme, setCurrentTheme] = useState<FudeThemeId>("default");
  const side = useRankSide();
  const variant = useRankVariant();
  const dockDetail = useRankDockDetail();
  const [tip, setTip] = useState<{ label: string; x: number } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const hoverTimerRef = useRef<number | undefined>(undefined);

  const isJlptExamRoute = /^\/jlpt\/[^/]+\/[^/]+$/.test(path);
  const open = pinned || hovered || keyboardFocus || panel !== null;

  // true selama dock melebar/mengecil: efek berat dijeda supaya transisinya mulus.
  const [moving, setMoving] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    setMoving(true);
  }
  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setMoving(false), 320);
    return () => window.clearTimeout(timer);
  }, [moving, open]);

  // true selama halaman sedang di-scroll. Blur latar (backdrop-filter) dimatikan sebentar: di halaman
  // dengan banyak animasi di belakangnya (profil), blur itu dihitung ulang tiap frame dan membuat dock
  // terlihat bergetar / tertinggal dari scroll. Dock hampir buram (95%), jadi perbedaannya tidak terlihat.
  const [scrolling, setScrolling] = useState(false);
  useEffect(() => {
    let timer = 0;
    let on = false;
    const onScroll = () => {
      if (!on) {
        on = true;
        setScrolling(true);
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        on = false;
        setScrolling(false);
      }, 140);
    };
    // capture: ikut menangkap scroll dari kontainer di dalam halaman, bukan hanya window.
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true } as EventListenerOptions);
      window.clearTimeout(timer);
    };
  }, []);

  // Profil, foto, level, dan tema.
  useEffect(() => {
    let active = true;
    let photoUrl: string | null = null;
    let photoSig: string | null | undefined = undefined;

    // Foto hanya dibuat ulang bila isinya benar-benar berbeda. Sebelumnya setiap
    // event profil/XP/storage membuat blob URL baru, sehingga <img> dimuat ulang dan berkedip.
    const refreshPhoto = async () => {
      try {
        const snapshot = await getProfilePhotoSnapshot();
        if (!active) return;
        if (snapshot.key === photoSig) return;
        photoSig = snapshot.key;
        const previous = photoUrl;
        photoUrl = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
        setPhotoSrc(photoUrl);
        if (previous) {
          window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
        }
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
      }
    };

    const refreshProfile = () => {
      const next = getFudeProfile();
      setProfile((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      setCurrentTheme(isFudeThemeId(next.themeId) ? next.themeId : "default");
      void refreshPhoto();
    };

    const refreshXp = () => setLevelInfo(getLevelInfo(getFudeXp()));

    const refreshAll = () => {
      refreshProfile();
      refreshXp();
    };

    const onPhotoUpdated = () => void refreshPhoto();
    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, onPhotoUpdated);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener(XP_UPDATED_EVENT, refreshXp);
    window.addEventListener("storage", refreshAll);
    refreshAll();

    // Tampilkan bulatan setelah data pertama siap (atau maksimal 600 ms), supaya tidak ada
    // loncatan LV 1 -> LV 2 atau inisial -> foto saat refresh.
    const readyTimer = window.setTimeout(() => active && setReady(true), 600);
    void refreshPhoto().finally(() => active && setReady(true));

    return () => {
      active = false;
      window.clearTimeout(readyTimer);
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, onPhotoUpdated);
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener(XP_UPDATED_EVENT, refreshXp);
      window.removeEventListener("storage", refreshAll);
    };
  }, []);

  // Ganti halaman: dock kembali jadi bulatan.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPinned(false);
      setPanel(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [path]);

  // Klik/tap di luar atau Escape: dock kembali jadi bulatan.
  useEffect(() => {
    if (!pinned && !panel) return;
    const onPointerDown = (event: PointerEvent) => {
      const inside = event.target instanceof Node && rootRef.current?.contains(event.target);
      if (event.target instanceof Node && !inside) {
        setHovered(false);
        setPinned(false);
        setPanel(null);
        setKeyboardFocus(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPinned(false);
        setPanel(null);
        setKeyboardFocus(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pinned, panel]);

  useEffect(() => () => window.clearTimeout(hoverTimerRef.current), []);

  if (isJlptExamRoute) return null;

  const closeDock = () => {
    setPinned(false);
    setPanel(null);
    setKeyboardFocus(false);
  };

  // Bulatan hanya membuka/menutup dock, tidak pernah pindah halaman.
  const toggleHandle = () => {
    if (pinned) closeDock();
    else setPinned(true);
  };

  const togglePanel = (next: Exclude<Panel, null>) =>
    setPanel((current) => (current === next ? null : next));

  const selectTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setCurrentTheme(themeId);
    closeDock();
  };

  // Di desktop dock tetap terbuka (bulatan avatar masih terlihat, jadi perubahan langsung terlihat
  // dan sisi + gaya bisa dipilih berurutan). Di HP bulatan tersembunyi saat dock terbuka, jadi ditutup.
  const afterFramePick = () => {
    if (!window.matchMedia("(min-width: 768px)").matches) closeDock();
  };
  const selectSide = (next: RankSide) => {
    setRankSide(next);
    afterFramePick();
  };
  const selectVariant = (next: RankFrameVariant) => {
    setRankVariant(next);
    afterFramePick();
  };
  const selectDockDetail = (next: RankDockDetail) => {
    setRankDockDetail(next);
    afterFramePick();
  };

  // Hover hanya berlaku untuk mouse; sentuhan harus lewat tap.
  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimerRef.current);
    setHovered(true);
  };
  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setHovered(false), HOVER_CLOSE_MS);
  };

  // Desktop: ikon membesar mengikuti posisi mouse (efek dock).
  const magnify = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !open) return;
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

  // Desktop: tooltip label di atas item yang di-hover.
  const showTip = (label: string) => (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !rootRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const root = rootRef.current.getBoundingClientRect();
    setTip({ label, x: rect.left - root.left + rect.width / 2 });
  };
  const hideTip = () => setTip(null);

  const profileLabel = `${profile.name} · LV. ${levelInfo.level}`;
  const SideIcon = side === "dark" ? Moon : side === "cute" ? Heart : side === "cyber" ? Cpu : side === "ice" ? Wind : Sun;
  const sideName = side === "dark" ? "Gelap" : side === "cute" ? "Cute" : side === "cyber" ? "Cyberpunk" : side === "ice" ? "Angin" : variant === "aura" ? "Cahaya · Aura" : "Cahaya · Cincin";
  const sideLabel = `Bingkai: ${sideName}`;
  const rankTier = getRankTier(levelInfo.level);

  const toolClass = (isOpen: boolean) =>
    ITEM + " order-last " + (open ? ITEM_ICON : ITEM_HIDDEN) + " " + (isOpen ? ITEM_ACTIVE : ITEM_IDLE);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex transform-gpu justify-center px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:pb-5">
      <style>{RING_GLOW_CSS}</style>
      <div
        ref={rootRef}
        className="pointer-events-auto relative max-w-full"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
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
              <div id="fude-dock-panel" className={PANEL + " w-56 p-1.5"}>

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
                <div className="mt-1.5 border-t border-[var(--fude-border)] px-1 pb-0.5 pt-2">
                  <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--fude-text-muted)]">
                    Bingkai
                  </p>
                  <FrameChoice side={side} variant={variant} detail={dockDetail} onSide={selectSide} onVariant={selectVariant} onDetail={selectDockDetail} />
                </div>
              </div>
            )}

            {panel === "translate" && (
              <section
                id="fude-dock-panel"
                aria-label="Terjemahan cepat"
                className={PANEL + " max-h-[min(72vh,38rem)] w-[min(24rem,calc(100vw-1.5rem))] p-3.5 md:w-[26rem]"}
              >
                <div className="mb-3 flex items-center justify-between gap-3 border-b border-[var(--fude-border)] pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]">
                      <Languages size={18} />
                    </span>
                    <p className="min-w-0 truncate text-sm font-bold text-[var(--fude-text)]">Terjemahan</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      setKeyboardFocus(false);
                    }}
                    aria-label="Tutup terjemahan"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]"
                  >
                    <X size={16} />
                  </button>
                </div>
                <FudeTranslator compact onInteraction={() => {}} />
              </section>
            )}

            {panel === "theme" && (
              <section
                id="fude-dock-panel"
                aria-label="Pilih tema"
                className={PANEL + " max-h-[min(70vh,34rem)] w-[min(21rem,calc(100vw-1.5rem))] p-2.5"}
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
                            className="h-5 w-5 rounded-full border"
                            style={{ background: theme.accent, borderColor: `${theme.text}40` }}
                          />
                          <span
                            className="-ml-2 h-5 w-5 rounded-full border"
                            style={{ background: theme.secondary, borderColor: `${theme.text}40` }}
                          />
                        </span>
                        <span
                          className="min-w-0 flex-1 truncate text-xs font-semibold"
                          style={{ color: theme.text }}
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

            {panel === "side" && (
              <section
                id="fude-dock-panel"
                aria-label="Pilih bingkai"
                className={PANEL + " w-[min(18rem,calc(100vw-1.5rem))] p-2.5"}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-xs font-bold text-[var(--fude-text)]">Bingkai</p>
                  <span className="text-[10px] text-[var(--fude-text-muted)]">
                    {sideName}
                  </span>
                </div>
                <FrameChoice side={side} variant={variant} detail={dockDetail} onSide={selectSide} onVariant={selectVariant} onDetail={selectDockDetail} />
              </section>
            )}
          </div>
        )}

        {tip && open && !panel && (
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
          id="fude-dock-nav"
          aria-label="Navigasi utama"
          onPointerMove={magnify}
          onPointerLeave={resetMagnify}
          style={moving || scrolling ? { backdropFilter: "none", WebkitBackdropFilter: "none" } : undefined}
          className={
            (moving ? "rf-still " : "") +
            "flex items-center rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 p-1.5 ring-1 ring-inset ring-white/5 md:backdrop-blur-2xl md:backdrop-saturate-150 md:p-2 " +
            "transition-[opacity,box-shadow] duration-300 motion-reduce:transition-none " +
            EASE +
            (open
              ? " opacity-100 shadow-xl shadow-black/25"
              : " opacity-85 shadow-lg shadow-black/20 hover:opacity-100")
          }
        >
          {/* Bulatan foto profil: satu-satunya yang terlihat saat dock tertutup.
              Di HP ia hilang saat dock terbuka; di desktop tetap jadi tombol tutup. */}
          <button
            type="button"
            aria-label={pinned ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            onClick={toggleHandle}
            onPointerEnter={showTip(profileLabel)}
            onPointerLeave={hideTip}
            className={HANDLE + (open ? HANDLE_OPEN : HANDLE_CLOSED) + (ready ? "" : " !opacity-0")}
          >
                        <span
              className={
                "absolute left-1/2 top-1/2 block h-14 w-14 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 motion-reduce:transition-none md:h-16 md:w-16 " +
                EASE +
                (open ? " scale-75" : " scale-100")
              }
            >
              <RankFrame
              level={levelInfo.level}
              compact={dockDetail !== "full"}
              className="h-full w-full"
              overlay={
                !open ? (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--fude-primary)] bg-[var(--fude-surface-nav)] px-1.5 text-[9px] font-black leading-[14px] tabular-nums text-[var(--fude-primary-text)] shadow-md"
                  >
                    LV {levelInfo.level}
                  </span>
                ) : null
              }
            >
              <span
                ref={ringRef}
                className={
                  (rankTier === 0 ? "fude-ring-glow " : "") +
                  "flex h-full w-full items-center justify-center rounded-full p-[3px]"
                }
                style={{ background: RING_BG_START }}
              >
                <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[var(--fude-surface-nav)]">
                  <span
                    className={
                      "flex shrink-0 origin-center transition-transform duration-300 motion-reduce:transition-none " +
                      "max-md:scale-[0.86]"
                    }
                  >
                    <ProfilePicture
                      photoSrc={photoSrc}
                      photoPositionX={profile.photoPositionX}
                      photoPositionY={profile.photoPositionY}
                      photoZoom={profile.photoZoom}
                      size={58}
                    />
                  </span>
                </span>
              </span>
            </RankFrame>
            </span>
          </button>

          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/" ? path === "/" : path === tab.href || path.startsWith(tab.href + "/");
            const showLabel = open && isActive;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                aria-current={isActive ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={closeDock}
                onPointerEnter={
                  showLabel ? undefined : showTip(tab.href === "/profil" ? profileLabel : tab.label)
                }
                onPointerLeave={hideTip}
                className={
                  ITEM +
                  " " +
                  tab.order +
                  (tab.desktopOnly ? " max-md:hidden " : " ") +
                  (!open ? ITEM_HIDDEN : showLabel ? ITEM_LABEL : ITEM_ICON) +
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
                      "ml-1.5 text-xs font-semibold max-[392px]:hidden transition-opacity duration-200 motion-reduce:transition-none " +
                      (open ? "opacity-100" : "opacity-0")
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
              "order-last h-5 shrink-0 bg-[var(--fude-border)] transition-[width,margin,opacity] duration-300 motion-reduce:transition-none " +
              (open ? "mx-1.5 w-px opacity-100" : "mx-0 w-0 opacity-0")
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
            tabIndex={open ? 0 : -1}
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
            tabIndex={open ? 0 : -1}
            onClick={() => togglePanel("theme")}
            className={toolClass(panel === "theme") + " max-md:hidden"}
          >
            <DockIcon><Palette size={20} strokeWidth={1.9} /></DockIcon>
          </button>
          <button
            type="button"
            aria-label={`Bingkai (${side === "dark" ? "gelap" : side === "cute" ? "cute" : side === "cyber" ? "cyberpunk" : side === "ice" ? "es" : "cahaya"})`}
            onPointerEnter={showTip(sideLabel)}
            onPointerLeave={hideTip}
            aria-expanded={panel === "side"}
            aria-controls={panel === "side" ? "fude-dock-panel" : undefined}
            tabIndex={open ? 0 : -1}
            onClick={() => togglePanel("side")}
            className={toolClass(panel === "side") + " max-md:hidden"}
          >
            <DockIcon><SideIcon size={20} strokeWidth={1.9} /></DockIcon>
          </button>

          {/* HP: satu tombol "Alat" supaya dock tetap muat */}
          <button
            type="button"
            aria-label="Menu: terjemahan, tema, dan bingkai"
            aria-expanded={panel !== null}
            aria-controls={panel !== null ? "fude-dock-panel" : undefined}
            tabIndex={open ? 0 : -1}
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