"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Coins, FastForward, Volume2 } from "lucide-react";
import RankFrame from "./RankFrame";
import XpScrollArt from "./XpScrollArt";
import GachaFxCanvas from "./GachaFxCanvas";
import {
  GACHA_REWARD_POOL,
  pickRandomReward,
  RARITY_FX,
  type GachaReward,
} from "../lib/gacha-rewards";
import {
  getFudeProfile,
  getFudeTokens,
  spendFudeTokensOnce,
  PROFILE_UPDATED_EVENT,
  TOKEN_UPDATED_EVENT,
  awardXpOnce,
  type FudeProfile,
} from "../lib/gamification";

type Phase = "idle" | "charging" | "reveal" | "summary";

// Saklar Mode simulasi di UI hanya muncul di build development (localhost).
// Di production, mode ini tetap bisa dinyalakan lewat ?devgacha=1.
const SHOW_DEV_TOGGLE = process.env.NODE_ENV !== "production";

const PULL_COUNTS = [1, 10] as const;
type PullCount = (typeof PULL_COUNTS)[number];

// Palet "Hōjin": langit malam pekat, ungu-indigo, dan emas hangat untuk aksi utama.
const VOID = "#060715";
const INDIGO = "#12143A";
const VIOLET = "#9B8CFF";
const GOLD = "#F0C96A";

const CHAMFER = (n: number) =>
  `polygon(0 ${n}px, ${n}px 0, calc(100% - ${n}px) 0, 100% ${n}px, 100% calc(100% - ${n}px), calc(100% - ${n}px) 100%, ${n}px 100%, 0 calc(100% - ${n}px))`;

/** Urutan tampil roll 10x: rarity terendah dulu, yang terlangka paling akhir (seri: urutan asli). */
function buildQueue(rewards: GachaReward[]): GachaReward[] {
  return rewards
    .map((r, i) => ({ r, i }))
    .sort((a, b) => RARITY_FX[a.r.rarity].index - RARITY_FX[b.r.rarity].index || a.i - b.i)
    .map(({ r }) => r);
}

/**
 * Foto profil pemain untuk mengisi bagian tengah Aura Frame, supaya frame tidak tampil kosong.
 * Tanpa foto, dipakai karakter avatar profil (default 筆) di atas latar gelap.
 */
function ProfilePhoto({ profile }: { profile: FudeProfile | null }) {
  const photo = profile?.photoDataUrl;

  if (photo) {
    const x = profile?.photoPositionX ?? 50;
    const y = profile?.photoPositionY ?? 50;
    const zoom = profile?.photoZoom ?? 1;
    return (
      <div className="h-full w-full overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            objectPosition: `${x}% ${y}%`,
            transformOrigin: `${x}% ${y}%`,
            transform: `scale(${zoom})`,
          }}
        />
      </div>
    );
  }

  const glyph = Array.from(profile?.avatar || "筆")[0];
  return (
    <div className="h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-[#1B1D2A] to-[#0B0C14]">
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <text x="50" y="52" textAnchor="middle" dominantBaseline="central" fontSize="54" fill="#E9D3A1" className="font-mincho" fontWeight="700">
          {glyph}
        </text>
      </svg>
    </div>
  );
}

/** Gambar hadiah (bingkai avatar atau XP Scroll), selalu persegi dan mengisi tinggi induknya. */
function RewardArt({ reward, profile, compact = false }: { reward: GachaReward; profile: FudeProfile | null; compact?: boolean }) {
  if (reward.kind === "frame") {
    return (
      <div className="relative aspect-square h-[78%]">
        <RankFrame
          level={1}
          tier={reward.tier}
          side={reward.side}
          variant={reward.side === "cute" ? "aura" : "ring"}
          compact={compact}
          still={compact}
          className="h-full w-full"
        >
          <ProfilePhoto profile={profile} />
        </RankFrame>
      </div>
    );
  }
  return (
    <div className="relative aspect-square h-[86%]">
      <XpScrollArt size={reward.size} xp={reward.xp} />
    </div>
  );
}

/**
 * Kartu hadiah bergaya kartu koleksi: bingkai bersudut potong, jendela seni, papan nama, dan foil holografik
 * yang mengikuti pointer (lewat --gx-mx / --gx-my di root overlay). Ukuran diatur oleh --gx-s (tinggi kartu).
 */
function GachaCard({
  reward,
  profile,
  compact = false,
  delay = 0,
}: {
  reward: GachaReward;
  profile: FudeProfile | null;
  compact?: boolean;
  delay?: number;
}) {
  const fx = RARITY_FX[reward.rarity];
  const isFrame = reward.kind === "frame";
  const sub = isFrame
    ? `Bingkai ${reward.side === "dark" ? "Gelap" : "Cute"}`
    : `XP Scroll ${reward.size === "small" ? "Kecil" : reward.size === "medium" ? "Sedang" : "Besar"}`;
  const fs = (m: number) => `calc(var(--gx-s) * ${m})`;
  const d = (s: number) => `${delay + s}s`;

  return (
    <div
      className="relative shrink-0"
      style={{
        height: "var(--gx-s)",
        width: "calc(var(--gx-s) * 0.72)",
        filter: `drop-shadow(0 0 ${compact ? 8 : 22}px ${fx.css}88)`,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          clipPath: CHAMFER(compact ? 9 : 16),
          background: `linear-gradient(150deg, ${fx.css}, ${fx.css}30 38%, ${fx.css}cc 68%, ${fx.css})`,
        }}
      />
      <div
        className="absolute inset-[2px] flex flex-col overflow-hidden"
        style={{ clipPath: CHAMFER(compact ? 8 : 14), background: "linear-gradient(180deg, #151842 0%, #090A20 100%)" }}
      >
        <div className="flex items-center justify-between px-[7%] pt-[4.5%] font-bold leading-none" style={{ fontSize: fs(0.05), color: fx.css }}>
          <span className="flex gap-[2px]" aria-label={`${fx.stars} bintang`}>
            {Array.from({ length: fx.stars }).map((_, i) => (
              <span
                key={i}
                className={compact ? "" : "gx-star"}
                style={{ animationDelay: d(1.05 + i * 0.09), textShadow: `0 0 8px ${fx.css}` }}
              >
                ★
              </span>
            ))}
          </span>
          <span>{fx.label}</span>
        </div>

        <div
          className="relative mx-[5.5%] mb-0 mt-[3.5%] flex min-h-0 flex-1 items-center justify-center overflow-hidden"
          style={{
            borderRadius: "7%",
            background: `radial-gradient(circle at 50% 42%, ${fx.css}44 0%, ${fx.css}14 46%, #080920 82%)`,
            boxShadow: `inset 0 0 0 1px ${fx.css}44`,
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-mincho font-black leading-none"
            style={{ color: fx.css, opacity: 0.12, fontSize: fs(0.62) }}
          >
            {fx.kanji}
          </span>
          <RewardArt reward={reward} profile={profile} compact={compact} />
        </div>

        <div className="px-[6%] pb-[6%] pt-[4.5%] text-center">
          <div
            className={"font-mincho font-black leading-tight text-[#F4F0FF] " + (compact ? "" : "gx-wipe")}
            style={{ fontSize: fs(compact ? 0.072 : 0.082), animationDelay: d(1.25) }}
          >
            {reward.name}
          </div>
          <div
            className={"mt-[2%] font-medium text-[#9A98C4] " + (compact ? "" : "gx-rise")}
            style={{ fontSize: fs(0.05), animationDelay: d(1.55) }}
          >
            {sub}
            {!isFrame && <span className="font-bold" style={{ color: GOLD }}> +{reward.xp} XP</span>}
          </div>
        </div>
      </div>

      {/* Foil holografik + kilau mengikuti pointer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ clipPath: CHAMFER(compact ? 9 : 16) }}>
        <div className="gx-foil absolute inset-0" style={{ opacity: 0.05 + fx.index * 0.05 }} />
        <div className="gx-pointer-glare absolute inset-0" />
        {!compact && <div className="gx-glare absolute inset-0" />}
      </div>
    </div>
  );
}

/** Tangga kelangkaan, dipakai sebagai legenda di kartu beranda (urut dari paling umum). */
const RARITY_LADDER = Object.entries(RARITY_FX).sort((a, b) => a[1].index - b[1].index);

/** Lingkaran pemanggilan mini untuk banner beranda: tiga lapis berputar berlawanan arah. */
function HojinMini({ className = "" }: { className?: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  const star = (rot: number) => {
    const pts = [0, 1, 2].map((i) => {
      const a = ((i * 120 + rot - 90) * Math.PI) / 180;
      return `${(50 + Math.cos(a) * 33).toFixed(2)},${(50 + Math.sin(a) * 33).toFixed(2)}`;
    });
    return pts.join(" ");
  };
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="none" stroke={GOLD}>
      <circle cx="50" cy="50" r="47" strokeWidth="0.6" strokeOpacity="0.7" />
      <g className="gx-spin" style={{ transformOrigin: "50px 50px" }}>
        {ticks.map((i) => {
          const a = (i / 60) * Math.PI * 2;
          const l = i % 5 === 0 ? 3.4 : 1.8;
          return (
            <line
              key={i}
              x1={(50 + Math.cos(a) * 45).toFixed(2)}
              y1={(50 + Math.sin(a) * 45).toFixed(2)}
              x2={(50 + Math.cos(a) * (45 - l)).toFixed(2)}
              y2={(50 + Math.sin(a) * (45 - l)).toFixed(2)}
              strokeWidth={i % 5 === 0 ? 0.6 : 0.3}
              strokeOpacity="0.8"
            />
          );
        })}
      </g>
      <g className="gx-spin-rev" style={{ transformOrigin: "50px 50px" }}>
        <circle cx="50" cy="50" r="36" strokeWidth="0.4" strokeDasharray="2 2.4" strokeOpacity="0.7" />
        <polygon points={star(0)} strokeWidth="0.7" strokeOpacity="0.9" />
        <polygon points={star(60)} strokeWidth="0.7" strokeOpacity="0.9" />
      </g>
      <circle cx="50" cy="50" r="14" strokeWidth="0.5" strokeOpacity="0.7" />
      <circle cx="50" cy="50" r="3" fill={GOLD} stroke="none" className="gx-pulse" />
    </svg>
  );
}

/**
 * Animasi khusus gacha. Sengaja terpisah dari animasi unlock naik level (UNLOCK_CSS).
 * Urutan reveal: kartu berputar masuk dari tengah lingkaran -> bintang -> nama tersapu -> detail -> tombol.
 */
const GACHA_CSS = `
@property --gx-amp { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes gx-amp-ramp { from { --gx-amp: 0; } to { --gx-amp: 1; } }
@keyframes gx-jitter {
  0%   { transform: translate(calc(var(--gx-amp) * var(--gx-shake, 6) * 1px),    calc(var(--gx-amp) * var(--gx-shake, 6) * -1px)); }
  25%  { transform: translate(calc(var(--gx-amp) * var(--gx-shake, 6) * -1px),   calc(var(--gx-amp) * var(--gx-shake, 6) * .6px)); }
  50%  { transform: translate(calc(var(--gx-amp) * var(--gx-shake, 6) * .7px),   calc(var(--gx-amp) * var(--gx-shake, 6) * 1px)); }
  75%  { transform: translate(calc(var(--gx-amp) * var(--gx-shake, 6) * -.8px),  calc(var(--gx-amp) * var(--gx-shake, 6) * -.9px)); }
  100% { transform: translate(calc(var(--gx-amp) * var(--gx-shake, 6) * 1px),    calc(var(--gx-amp) * var(--gx-shake, 6) * -1px)); }
}
.gx-shake {
  animation:
    gx-amp-ramp var(--gx-dur, 2s) cubic-bezier(.5, 0, .9, .6) forwards,
    gx-jitter .09s linear infinite;
}
@keyframes gx-impact {
  0%   { transform: scale(1.05) translate(0, 0); }
  12%  { transform: scale(1.02) translate(calc(var(--gx-impact, 8) * -1px), calc(var(--gx-impact, 8) * .6px)); }
  26%  { transform: scale(1.03) translate(calc(var(--gx-impact, 8) * .9px), calc(var(--gx-impact, 8) * -.8px)); }
  42%  { transform: scale(1.01) translate(calc(var(--gx-impact, 8) * -.5px), calc(var(--gx-impact, 8) * .5px)); }
  62%  { transform: scale(1) translate(calc(var(--gx-impact, 8) * .25px), calc(var(--gx-impact, 8) * -.2px)); }
  100% { transform: scale(1) translate(0, 0); }
}
.gx-impact { animation: gx-impact .7s ease-out both; }

@keyframes gx-fade { from { opacity: 0; } to { opacity: 1; } }
.gx-fade { animation: gx-fade .35s ease-out both; }

/* Kartu berputar masuk dari tengah lingkaran */
@keyframes gx-flip {
  0%   { opacity: 0; transform: scale(.15) rotateY(900deg); filter: brightness(4) blur(8px); }
  35%  { opacity: 1; }
  70%  { transform: scale(1.06) rotateY(-14deg); filter: brightness(1.6) blur(0); }
  100% { opacity: 1; transform: scale(1) rotateY(0); filter: brightness(1) blur(0); }
}
.gx-flip { animation: gx-flip 1.15s cubic-bezier(.2, .85, .2, 1) .22s both; }

.gx-tilt {
  transform-style: preserve-3d;
  transform: rotateX(calc(var(--gx-my, 0) * -9deg)) rotateY(calc(var(--gx-mx, 0) * 12deg));
  transition: transform .18s ease-out;
}

@keyframes gx-star-pop {
  0%   { opacity: 0; transform: scale(0) rotate(-60deg); }
  60%  { opacity: 1; transform: scale(1.5) rotate(8deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
.gx-star { display: inline-block; animation: gx-star-pop .45s cubic-bezier(.2, .9, .3, 1.2) both; }

@keyframes gx-wipe {
  0%   { clip-path: inset(0 100% 0 0); opacity: 0; filter: blur(5px); }
  30%  { opacity: 1; }
  100% { clip-path: inset(0 0 0 0); opacity: 1; filter: blur(0); }
}
.gx-wipe { animation: gx-wipe .8s cubic-bezier(.16, .9, .25, 1) both; }

@keyframes gx-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.gx-rise { animation: gx-rise .5s ease-out both; }

@keyframes gx-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
.gx-pulse { animation: gx-pulse 1s ease-in-out infinite; }

@keyframes gx-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.6%); } }
.gx-float { animation: gx-float 4.2s ease-in-out 1.6s infinite; }

@keyframes gx-spin { to { transform: rotate(360deg); } }
.gx-spin { animation: gx-spin 60s linear infinite; }
.gx-spin-rev { animation: gx-spin 40s linear infinite reverse; }

.gx-stage { --gx-s: min(78vw, 420px, 36svh); width: var(--gx-s); height: var(--gx-s); }
@media (max-height: 640px) { .gx-desc { display: none; } }

/* Foil holografik berputar + kilau yang mengikuti pointer */
@property --gx-hn { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes gx-hn-spin { from { --gx-hn: 0; } to { --gx-hn: 1; } }
@keyframes gx-glare-sweep { 0% { background-position: 130% 0; } 55%, 100% { background-position: -30% 0; } }
.gx-foil {
  background: conic-gradient(from calc(var(--gx-hn) * 360deg + var(--gx-mx, 0) * 50deg), #ff6ec7, #ffd86e, #6effc9, #6eb8ff, #c77dff, #ff6ec7);
  mix-blend-mode: color-dodge;
  animation: gx-hn-spin 9s linear infinite;
}
.gx-pointer-glare {
  background: radial-gradient(circle at calc(50% + var(--gx-mx, 0) * 38%) calc(40% + var(--gx-my, 0) * 38%), rgba(255,255,255,.34), transparent 46%);
  mix-blend-mode: soft-light;
}
.gx-glare {
  background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.5) 50%, transparent 60%);
  background-size: 300% 100%;
  mix-blend-mode: screen;
  animation: gx-glare-sweep 3.6s ease-in-out 2s infinite;
}

/* Klik layar saat reveal: lompat ke keadaan akhir animasi (semua penundaan dihapus). */
.gx-instant :is(.gx-flip, .gx-star, .gx-wipe, .gx-rise) {
  animation-delay: 0s !important;
  animation-duration: .01s !important;
}

@media (prefers-reduced-motion: reduce) {
  .gx-shake, .gx-impact, .gx-fade, .gx-flip, .gx-star, .gx-wipe, .gx-rise, .gx-pulse, .gx-float,
  .gx-spin, .gx-spin-rev, .gx-foil, .gx-glare { animation: none !important; }
  .gx-tilt { transform: none; transition: none; }
}
`;

/**
 * Selama gacha terbuka: kunci scroll halaman dan jadikan semua elemen lain di <body>
 * (BottomNav, header, dsb.) inert, jadi tidak bisa diklik, di-tab, atau dibaca screen reader.
 */
function useModalLock(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const body = document.body;
    const html = document.documentElement;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverflow = html.style.overflow;
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    const locked: Element[] = [];
    Array.from(body.children).forEach((el) => {
      if (el.hasAttribute("data-gacha-portal")) return;
      if (["SCRIPT", "STYLE", "LINK"].includes(el.tagName)) return;
      if (el.hasAttribute("inert")) return;
      el.setAttribute("inert", "");
      locked.push(el);
    });

    return () => {
      body.style.overflow = prevBodyOverflow;
      html.style.overflow = prevHtmlOverflow;
      locked.forEach((el) => el.removeAttribute("inert"));
    };
  }, [active]);
}

/** Saklar kecil untuk opsi "Lewati animasi" dan "Suara". */
function OptionSwitch({
  checked,
  onChange,
  disabled,
  icon,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className={
        "inline-flex select-none items-center gap-2 rounded-full border py-1.5 pl-3 pr-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:opacity-60 " +
        (checked
          ? "border-[#F0C96A]/70 bg-[#F0C96A]/15 text-[#F0C96A]"
          : "border-white/10 bg-white/[0.04] text-[#A5A3C9] hover:border-[#9B8CFF]/50")
      }
    >
      {icon}
      {label}
      <span aria-hidden="true" className={"relative h-5 w-9 rounded-full transition-colors " + (checked ? "bg-[#F0C96A]" : "bg-white/15")}>
        <span className={"absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all " + (checked ? "left-[18px]" : "left-0.5")} />
      </span>
    </button>
  );
}

export default function HomeGacha() {
  const [tokens, setTokens] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  // `queue` = urutan hadiah yang ditampilkan satu per satu, `revealIndex` = hadiah yang sedang tampil.
  // `rewards` = semua hasil satu roll (dipakai untuk ringkasan).
  const [queue, setQueue] = useState<GachaReward[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const reward: GachaReward | null = queue[revealIndex] ?? null;
  const [rewards, setRewards] = useState<GachaReward[]>([]);
  const [ready, setReady] = useState(false);
  // Mode simulasi: roll gratis dan XP tidak diberikan. Aktif lewat ?devgacha=1
  // (tersimpan di localStorage) dan dimatikan lewat ?devgacha=0.
  const [devMode, setDevMode] = useState(false);
  // Klik layar saat reveal: animasi item utama dilompati ke keadaan akhir.
  const [fastReveal, setFastReveal] = useState(false);
  // Centang "Lewati animasi": roll langsung menampilkan hasil, tanpa charging dan reveal.
  const [skipAll, setSkipAll] = useState(false);
  // Suara prosedural (taiko, koto, lonceng). Default mati, pilihan disimpan.
  const [sfxOn, setSfxOn] = useState(false);

  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rewardsRef = useRef<GachaReward[]>([]);
  const rollIdRef = useRef("");
  const burstedRef = useRef(false);
  const devModeRef = useRef(false);

  useModalLock(phase !== "idle");

  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search).get("devgacha");
      if (param === "1") localStorage.setItem("fude_dev_gacha", "1");
      if (param === "0") localStorage.removeItem("fude_dev_gacha");
      const enabled = localStorage.getItem("fude_dev_gacha") === "1";
      devModeRef.current = enabled;
      setDevMode(enabled);
    } catch {
      // Penyimpanan browser tidak tersedia: tetap mode normal.
    }
  }, []);

  // Pemberitahuan di dalam kartu (menggantikan window.alert), hilang sendiri setelah beberapa detik.
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const toggleDevMode = (enabled: boolean) => {
    devModeRef.current = enabled;
    setDevMode(enabled);
    setNotice(null);
    try {
      if (enabled) localStorage.setItem("fude_dev_gacha", "1");
      else localStorage.removeItem("fude_dev_gacha");
    } catch {
      // Abaikan: pilihan tetap berlaku selama halaman terbuka.
    }
  };

  // Profil pemain, dipakai untuk mengisi tengah Aura Frame dengan foto profil.
  const [profile, setProfile] = useState<FudeProfile | null>(null);
  useEffect(() => {
    const refreshProfile = () => setProfile(getFudeProfile());
    refreshProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
    window.addEventListener("storage", refreshProfile);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshProfile);
      window.removeEventListener("storage", refreshProfile);
    };
  }, []);

  useEffect(() => {
    try {
      setSkipAll(localStorage.getItem("fude_gacha_skip_anim") === "1");
      setSfxOn(localStorage.getItem("fude_gacha_sfx") === "1");
    } catch {
      // Penyimpanan browser tidak tersedia: animasi tetap menyala, suara mati.
    }
  }, []);

  const toggleSkipAll = (checked: boolean) => {
    setSkipAll(checked);
    try {
      if (checked) localStorage.setItem("fude_gacha_skip_anim", "1");
      else localStorage.removeItem("fude_gacha_skip_anim");
    } catch {
      // Abaikan: pilihan tetap berlaku selama halaman terbuka.
    }
  };

  const toggleSfx = (checked: boolean) => {
    setSfxOn(checked);
    try {
      if (checked) localStorage.setItem("fude_gacha_sfx", "1");
      else localStorage.removeItem("fude_gacha_sfx");
    } catch {
      // Abaikan: pilihan tetap berlaku selama halaman terbuka.
    }
  };

  useEffect(() => {
    const refreshTokens = () => setTokens(getFudeTokens());
    refreshTokens();
    window.addEventListener(TOKEN_UPDATED_EVENT, refreshTokens);
    window.addEventListener("storage", refreshTokens);
    return () => {
      window.removeEventListener(TOKEN_UPDATED_EVENT, refreshTokens);
      window.removeEventListener("storage", refreshTokens);
    };
  }, []);

  // Tombol lanjut aktif sesudah sekuens reveal selesai (rarity tinggi = lebih lama).
  useEffect(() => {
    setReady(false);
    if (phase !== "reveal" || !reward) return;
    const delay = 2300 + RARITY_FX[reward.rarity].index * 100;
    const timeout = window.setTimeout(() => setReady(true), delay);
    return () => window.clearTimeout(timeout);
  }, [phase, reward]);

  useEffect(() => {
    if (ready) buttonRef.current?.focus();
  }, [ready]);

  const handleRoll = (count: PullCount) => {
    if (phase !== "idle") return;

    const rollId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now());

    if (!devMode) {
      if (tokens < count) {
        // Pemberitahuan tampil di dalam kartu gacha, bukan prompt bawaan browser.
        setNotice({
          id: Date.now(),
          text:
            `Token tidak cukup untuk Gacha ${count}x (butuh ${count}, kamu punya ${tokens}). ` +
            (SHOW_DEV_TOGGLE
              ? "Selesaikan materi untuk mendapatkan token, atau nyalakan Mode simulasi untuk tes."
              : "Selesaikan materi untuk mendapatkan token."),
        });
        return;
      }

      // Satu transaksi untuk seluruh roll, jadi token tidak bisa terpotong sebagian.
      const spent = spendFudeTokensOnce(`gacha-home:${rollId}`, count, `Gacha Beranda ${count}x`);
      if (!spent) {
        setTokens(getFudeTokens());
        return;
      }
      setTokens(getFudeTokens());
    }

    // Hasil diundi di awal supaya fase charging bisa memakai warna & durasi rarity-nya.
    const picked = Array.from({ length: count }, () => pickRandomReward(GACHA_REWARD_POOL));
    rollIdRef.current = rollId;
    rewardsRef.current = picked;
    burstedRef.current = false;
    setRewards(picked);
    setQueue(buildQueue(picked));
    setRevealIndex(0);
    // Baca ulang profil tepat sebelum animasi, supaya foto terbaru yang dipakai.
    setProfile(getFudeProfile());
    setFastReveal(false);

    if (skipAll) {
      // Lewati semua animasi: hadiah langsung diberikan dan hasilnya langsung ditampilkan.
      grantRewards();
      setPhase("summary");
    } else {
      setPhase("charging");
    }
  };

  // Memberikan hadiah roll yang sedang berjalan. Hanya yang pertama kali dipanggil yang berefek.
  const grantRewards = useCallback((): boolean => {
    if (burstedRef.current) return false;
    const picked = rewardsRef.current;
    if (picked.length === 0) return false;
    burstedRef.current = true;

    // Mode simulasi tidak memberi XP supaya saldo asli tidak terpengaruh.
    if (!devModeRef.current) {
      picked.forEach((item, index) => {
        if (item.kind === "xp-scroll") {
          awardXpOnce(`gacha-xp-scroll:${item.size}:${rollIdRef.current}:${index}`, item.xp);
        }
      });
    }
    return true;
  }, []);

  // Dipanggil kanvas WebGL saat charge selesai, oleh klik layar, atau oleh timer cadangan.
  // Aman dipanggil berkali-kali: hanya yang pertama yang berefek.
  const handleBurst = useCallback(() => {
    grantRewards();
    setPhase((current) => (current === "charging" ? "reveal" : current));
  }, [grantRewards]);

  const resetToIdle = useCallback(() => {
    rewardsRef.current = [];
    setPhase("idle");
    setQueue([]);
    setRevealIndex(0);
    setRewards([]);
    setReady(false);
    setFastReveal(false);
  }, []);

  // Setelah satu hadiah selesai: lanjut ke hadiah berikutnya (charge + reveal lagi).
  // Hadiah terakhir: roll 10x lanjut ke ringkasan, roll 1x langsung selesai.
  const finishReveal = useCallback(() => {
    if (revealIndex < queue.length - 1) {
      setRevealIndex(revealIndex + 1);
      setReady(false);
      setFastReveal(false);
      setPhase("charging");
    } else if (rewardsRef.current.length > 1) {
      setPhase("summary");
    } else {
      resetToIdle();
    }
  }, [revealIndex, queue.length, resetToIdle]);

  const closeReward = useCallback(() => {
    if (phase === "summary") resetToIdle();
    else if (phase === "reveal" && ready) finishReveal();
  }, [phase, ready, resetToIdle, finishReveal]);

  // Klik layar hanya melewati SATU animasi, klik berikutnya baru lanjut:
  //   charging           -> lompat ke reveal
  //   reveal (animasi)   -> lompat ke keadaan akhir reveal
  //   reveal (selesai)   -> lanjut (ringkasan untuk 10x, tutup untuk 1x)
  // Ringkasan sengaja tidak menutup lewat klik layar supaya hasil tidak hilang tanpa sengaja.
  const handleSkip = useCallback(() => {
    if (phase === "charging") {
      handleBurst();
    } else if (phase === "reveal") {
      if (!ready) {
        setFastReveal(true);
        setReady(true);
      } else {
        finishReveal();
      }
    }
  }, [phase, ready, handleBurst, finishReveal]);

  // Timer cadangan: kalau WebGL gagal dan onBurst tidak pernah datang, jangan nyangkut di charging.
  useEffect(() => {
    if (phase !== "charging" || !reward) return;
    const timeout = window.setTimeout(handleBurst, (RARITY_FX[reward.rarity].chargeSeconds + 1.5) * 1000);
    return () => window.clearTimeout(timeout);
  }, [phase, reward, handleBurst]);

  useEffect(() => {
    if (phase !== "reveal" && phase !== "summary") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (phase === "summary") closeReward();
      else handleSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, closeReward, handleSkip]);

  const fx = reward ? RARITY_FX[reward.rarity] : null;
  // Roll 10x: charge hadiah yang bukan terakhir dipersingkat, hadiah terlangka (terakhir) tetap penuh.
  const chargeSecs = fx ? fx.chargeSeconds * (queue.length > 1 && revealIndex < queue.length - 1 ? 0.5 : 1) : 0;
  const revealing = phase === "reveal" && reward && fx;
  const isLast = revealIndex >= queue.length - 1;
  const continueLabel = !isLast ? "Berikutnya" : queue.length > 1 ? "Lihat hasil" : "Selesai";

  // Data ringkasan roll 10x: urut dari rarity tertinggi, plus hitungan per rarity dan total XP.
  const summaryItems = [...rewards].sort((a, b) => RARITY_FX[b.rarity].index - RARITY_FX[a.rarity].index);
  const summaryCounts = summaryItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.rarity] = (acc[item.rarity] ?? 0) + 1;
    return acc;
  }, {});
  const summaryXp = rewards.reduce((sum, item) => sum + (item.kind === "xp-scroll" ? item.xp : 0), 0);

  // Pointer menggerakkan tilt dan kilau foil lewat CSS var di root overlay.
  const handleOverlayPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--gx-mx", (((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2).toFixed(3));
    el.style.setProperty("--gx-my", (((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2).toFixed(3));
  };

  const overlay =
    phase !== "idle" && fx && reward ? (
      <div
        data-gacha-portal
        onPointerMove={handleOverlayPointer}
        className={"gx-fade fixed inset-0 z-[9999] overflow-hidden " + (phase === "summary" ? "" : "cursor-pointer")}
        style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${INDIGO} 0%, ${VOID} 72%)` }}
        onClick={handleSkip}
        role="dialog"
        aria-modal="true"
        aria-label="Hasil gacha"
      >
        {phase === "summary" ? (
          <div className="gx-rise absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 p-4">
            <div className="text-center">
              <p className="font-mincho text-xl font-black text-[#F4F0FF]">Hasil gacha {rewards.length}x</p>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold">
                {Object.entries(summaryCounts).map(([rarity, n]) => {
                  const rfx = RARITY_FX[rarity as keyof typeof RARITY_FX];
                  return (
                    <span key={rarity} style={{ color: rfx.css }}>
                      {rfx.label} ×{n}
                    </span>
                  );
                })}
              </p>
              {summaryXp > 0 && (
                <p className="mt-1 text-xs font-medium text-[#9A98C4]">
                  {devMode ? `+${summaryXp} XP (simulasi, tidak diberikan)` : `+${summaryXp} XP`}
                </p>
              )}
            </div>

            {/* Flex + justify-center: 1 hadiah tampil di tengah, 10 hadiah tersusun rapi */}
            <div className="flex max-h-[70svh] w-[min(94vw,820px)] flex-wrap justify-center gap-3 overflow-y-auto p-2">
              {summaryItems.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className="gx-rise"
                  style={{ "--gx-s": "min(40vw, 190px)", animationDelay: `${Math.min(index, 9) * 0.05}s` } as CSSProperties}
                >
                  <GachaCard reward={item} profile={profile} compact />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={closeReward}
              autoFocus
              className="min-h-11 min-w-40 rounded-xl px-7 py-2.5 text-sm font-black text-[#1A1206] transition hover:brightness-110 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
              style={{ background: `linear-gradient(135deg, #FFE9A8, ${GOLD} 55%, #C99A3A)` }}
            >
              Selesai
            </button>
          </div>
        ) : (
          <>
            {/* Wrapper yang bergetar (charging) / menghentak (reveal) */}
            <div
              className={"absolute inset-0 " + (phase === "charging" ? "gx-shake" : "gx-impact") + (fastReveal ? " gx-instant" : "")}
              style={
                {
                  "--gx-dur": `${chargeSecs}s`,
                  "--gx-shake": fx.shake,
                  "--gx-impact": fx.impact,
                } as CSSProperties
              }
            >
              {/* Satu kanvas WebGL untuk charging + burst, tidak di-remount saat ganti fase */}
              <GachaFxCanvas
                key={revealIndex}
                anchorRef={anchorRef}
                rarityIndex={fx.index}
                gold={fx.gold}
                lav={fx.lav}
                chargeSeconds={chargeSecs}
                onBurst={handleBurst}
                revealNow={phase === "reveal"}
                sfx={sfxOn}
              />

              <div className="absolute left-1/2 top-[41%] z-10 -translate-x-1/2 -translate-y-1/2">
                {/* Stage: pusat efek kanvas. Kartu mengisi tingginya, lingkaran pemanggilan lebih besar dari kartu */}
                <div ref={anchorRef} className="gx-stage relative flex items-center justify-center" style={{ perspective: "900px" }}>
                  {revealing && (
                    <div className="gx-tilt">
                      <div className={"gx-flip " + "gx-float"} style={{ transformStyle: "preserve-3d" }}>
                        <GachaCard reward={reward} profile={profile} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Teks / tombol di bawah kartu */}
                <div className="absolute left-1/2 top-full mt-6 flex w-[min(92vw,480px)] -translate-x-1/2 flex-col items-center text-center">
                  {phase === "charging" && (
                    <p className="gx-pulse font-mincho text-base font-bold text-[#CFC8FF]">Memanggil…</p>
                  )}
                  {revealing && (
                    <button
                      ref={buttonRef}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        closeReward();
                      }}
                      disabled={!ready}
                      className="gx-rise min-h-11 min-w-44 rounded-xl px-7 py-2.5 text-sm font-black text-[#1A1206] transition hover:brightness-110 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-wait disabled:opacity-0"
                      style={{ animationDelay: "1.9s", background: `linear-gradient(135deg, #FFE9A8, ${GOLD} 55%, #C99A3A)` }}
                    >
                      {continueLabel}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {queue.length > 1 && (
              <>
                {/* Penanda posisi: netral, tidak membocorkan rarity hadiah berikutnya */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-6 z-20 flex items-center justify-center gap-1.5"
                  role="img"
                  aria-label={`Hadiah ${revealIndex + 1} dari ${queue.length}`}
                >
                  {queue.map((_, i) => (
                    <span
                      key={i}
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: i === revealIndex ? 22 : 6, background: i <= revealIndex ? VIOLET : "rgba(255,255,255,0.2)" }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    grantRewards();
                    setPhase("summary");
                  }}
                  className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-xs font-bold text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
                >
                  Lewati ke hasil
                </button>
              </>
            )}

            {/* Petunjuk kecil, di luar wrapper yang bergetar supaya tidak ikut goyang */}
            <p className="pointer-events-none absolute inset-x-0 bottom-5 z-20 text-center text-xs text-white/40">
              {phase === "reveal" && ready ? "Ketuk layar untuk lanjut" : "Ketuk layar untuk melewati animasi"}
            </p>
          </>
        )}
      </div>
    ) : null;

  return (
    <>
      <style>{GACHA_CSS}</style>

      <section
        className="relative overflow-hidden rounded-3xl p-5 sm:p-7"
        style={{
          background: [
            "radial-gradient(1.2px 1.2px at 12% 22%, rgba(255,255,255,.7), transparent)",
            "radial-gradient(1px 1px at 38% 78%, rgba(200,210,255,.6), transparent)",
            "radial-gradient(1.4px 1.4px at 71% 16%, rgba(255,235,190,.7), transparent)",
            "radial-gradient(1px 1px at 88% 64%, rgba(255,255,255,.55), transparent)",
            "radial-gradient(1px 1px at 55% 44%, rgba(180,190,255,.5), transparent)",
            `radial-gradient(ellipse 55% 120% at 100% 50%, ${VIOLET}2e 0%, transparent 62%)`,
            `linear-gradient(135deg, ${INDIGO} 0%, ${VOID} 70%)`,
          ].join(", "),
          boxShadow: `0 0 0 1px ${VIOLET}44, 0 24px 50px -24px rgba(0,0,0,.9)`,
        }}
      >
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:gap-9">
          <div className="relative h-40 w-40 shrink-0 sm:h-48 sm:w-48">
            <div aria-hidden="true" className="absolute inset-4 rounded-full" style={{ background: `radial-gradient(circle, ${GOLD}33, transparent 70%)` }} />
            <HojinMini className="absolute inset-0 h-full w-full" />
            <div
              role="img"
              aria-label={devMode ? "Token tak terbatas (mode simulasi)" : `Saldo ${tokens} token`}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="font-mincho text-4xl font-black leading-none tabular-nums text-[#FFF1C9] sm:text-5xl" style={{ textShadow: `0 0 18px ${GOLD}88` }}>
                {devMode ? "∞" : tokens}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#B9B5E8]">
                <Coins size={12} aria-hidden="true" /> token
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="font-mincho text-2xl font-black text-[#F4F0FF] sm:text-3xl">Gacha Beranda</h3>
            <p className="gx-desc mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9A98C4] sm:mx-0">
              Panggil bingkai avatar Gelap atau Cute, dan XP Scroll lewat lingkaran pemanggilan. Setiap roll memakai 1 token.
            </p>

            <ul className="mt-3.5 flex flex-wrap justify-center gap-1.5 sm:justify-start" aria-label="Tingkat kelangkaan">
              {RARITY_LADDER.map(([key, rfx]) => (
                <li
                  key={key}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold"
                  style={{ color: rfx.css, borderColor: `${rfx.css}44`, background: `${rfx.css}14` }}
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: rfx.css, boxShadow: `0 0 8px ${rfx.css}` }} />
                  {rfx.label}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              {PULL_COUNTS.map((count) => {
                const primary = count === 10;
                const short = !devMode && tokens < count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleRoll(count)}
                    disabled={phase !== "idle"}
                    className={
                      "relative inline-flex min-h-14 min-w-36 flex-col items-start justify-center rounded-xl px-6 py-2 text-left font-black leading-tight transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:opacity-60 " +
                      (primary ? "text-[#1A1206]" : "text-[#F0C96A]") +
                      (short ? " saturate-50" : "")
                    }
                    style={
                      primary
                        ? { background: `linear-gradient(135deg, #FFE9A8, ${GOLD} 55%, #C99A3A)`, boxShadow: `0 10px 28px -10px ${GOLD}` }
                        : { border: `1px solid ${GOLD}88`, background: `${GOLD}12` }
                    }
                  >
                    <span className="text-base">{phase !== "idle" ? "Memanggil…" : `Panggil ${count}x`}</span>
                    <span className="text-xs font-bold opacity-70">{count} token</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {notice && (
          <div
            key={notice.id}
            role="alert"
            className="gx-rise relative mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-xs font-bold leading-snug text-rose-200"
          >
            <Coins size={16} className="mt-px shrink-0" />
            <span className="flex-1">{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup pemberitahuan"
              className="-mr-1 shrink-0 rounded-md px-2 text-base leading-none text-rose-200/70 transition hover:text-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              ×
            </button>
          </div>
        )}

        {/* Pengaturan */}
        <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-4 sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <OptionSwitch
              checked={skipAll}
              onChange={toggleSkipAll}
              disabled={phase !== "idle"}
              icon={<FastForward size={14} className={skipAll ? "fill-current" : ""} aria-hidden="true" />}
              label="Lewati animasi"
            />
            <OptionSwitch checked={sfxOn} onChange={toggleSfx} disabled={phase !== "idle"} icon={<Volume2 size={14} aria-hidden="true" />} label="Suara" />
          </div>

          {(SHOW_DEV_TOGGLE || devMode) && (
            <button
              type="button"
              role="switch"
              aria-checked={devMode}
              onClick={() => toggleDevMode(!devMode)}
              disabled={phase !== "idle"}
              className={
                "inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60 " +
                (devMode ? "border-amber-400/60 bg-amber-400/10 text-amber-300" : "border-white/10 bg-white/[0.04] text-[#A5A3C9] hover:border-amber-400/40")
              }
            >
              <span aria-hidden="true" className={"h-2 w-2 rounded-full " + (devMode ? "bg-amber-300 shadow-[0_0_8px_#FCD34D]" : "bg-white/25")} />
              {devMode ? "Mode simulasi aktif: roll gratis, XP tidak diberikan" : "Mode simulasi mati (tes tanpa token)"}
            </button>
          )}
        </div>
      </section>

      {/* Portal ke <body>: lepas dari stacking context halaman, jadi menutup BottomNav juga */}
      {overlay && typeof document !== "undefined" ? createPortal(overlay, document.body) : null}
    </>
  );
}