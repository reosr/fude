"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
<<<<<<< HEAD
import { Coins, FastForward } from "lucide-react";
import { useAdminAccess } from "./AdminAccessProvider";
=======
import { Coins, FastForward, Volume2 } from "lucide-react";
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
import RankFrame from "./RankFrame";
import XpScrollArt from "./XpScrollArt";
import GachaFxCanvas from "./GachaFxCanvas";
import {
  GACHA_REWARD_POOL,
  markGachaFrameOwned,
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
import { getProfilePhoto, PROFILE_PHOTO_UPDATED_EVENT } from "../lib/profile-photo";

type Phase = "idle" | "charging" | "reveal" | "summary";

<<<<<<< HEAD
=======
// Saklar Mode simulasi di UI hanya muncul di build development (localhost).
// Di production, mode ini tetap bisa dinyalakan lewat ?devgacha=1.
const SHOW_DEV_TOGGLE = process.env.NODE_ENV !== "production";

>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
const PULL_COUNTS = [1, 10] as const;
type PullCount = (typeof PULL_COUNTS)[number];

// Palet "Hōjin": langit malam pekat, ungu-indigo, dan emas hangat untuk aksi utama.
const VOID = "#060715";
const INDIGO = "#12143A";
const VIOLET = "#9B8CFF";
const GOLD = "#F0C96A";

/** Urutan tampil roll 10x: ikuti urutan hasil undian, tanpa diurutkan berdasarkan rarity. */
function buildQueue(rewards: GachaReward[]): GachaReward[] {
  return rewards;
}

/**
 * Foto profil pemain untuk mengisi bagian tengah Aura Frame, supaya frame tidak tampil kosong.
 * Tanpa foto, dipakai karakter avatar profil (default 筆) di atas latar gelap.
 */
function ProfilePhoto({ profile, photoSrc }: { profile: FudeProfile | null; photoSrc?: string | null }) {
  // Foto asli pengguna tersimpan di IndexedDB (photoSrc); photoDataUrl lama dipakai sebagai cadangan.
  const photo = photoSrc || profile?.photoDataUrl;

  if (photo) {
    const x = profile?.photoPositionX ?? 50;
    const y = profile?.photoPositionY ?? 50;
    const zoom = profile?.photoZoom ?? 1;
    return (
      <div className="flex h-full w-full items-center justify-center p-[5%]">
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

/**
 * Gambar hadiah (bingkai avatar atau XP Scroll), selalu persegi. Induknya harus flex yang memusatkan isi dan punya tinggi;
 * `scale` = porsi tinggi induk yang dipakai (bawaan 0,78 untuk bingkai dan 0,86 untuk scroll).
 */
function RewardArt({
  reward,
  profile,
  photoSrc = null,
  compact = false,
  scale,
}: {
  reward: GachaReward;
  profile: FudeProfile | null;
  photoSrc?: string | null;
  compact?: boolean;
  scale?: number;
}) {
  if (reward.kind === "frame") {
    return (
      <div className="relative aspect-square" style={{ height: `${(scale ?? 0.78) * 100}%` }}>
        <RankFrame
          level={1}
          tier={reward.tier}
          side={reward.side}
          variant={reward.side === "cute" ? "aura" : "ring"}
          compact={compact}
          still={compact}
          className="h-full w-full"
        >
          <ProfilePhoto profile={profile} photoSrc={photoSrc} />
        </RankFrame>
      </div>
    );
  }
  return (
    <div className="relative aspect-square" style={{ height: `${(scale ?? 0.86) * 100}%` }}>
      <XpScrollArt size={reward.size} xp={reward.xp} />
    </div>
  );
}

/** Teks keterangan hadiah: bintang, rarity, nama, dan jenis. Tanpa kartu, langsung di atas latar. */
function rewardSubtitle(reward: GachaReward): string {
  return reward.kind === "frame"
<<<<<<< HEAD
    ? `Bingkai ${reward.side === "dark" ? "Gelap" : reward.side === "cute" ? "Cute" : reward.side === "cyber" ? "Cyber" : "Es"}`
=======
    ? `Bingkai ${reward.side === "dark" ? "Gelap" : reward.side === "cute" ? "Cute" : "Cyber"}`
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
    : `XP Scroll ${reward.size === "small" ? "Kecil" : reward.size === "medium" ? "Sedang" : "Besar"}`;
}

/**
 * Hadiah pada fase reveal: itemnya sendiri (tanpa bingkai kartu) dengan glow warna rarity yang makin tebal
 * di rarity tinggi. Efek besar ada di kanvas WebGL di belakangnya.
 */
function RewardShowcase({ reward, profile, photoSrc }: { reward: GachaReward; profile: FudeProfile | null; photoSrc: string | null }) {
  const fx = RARITY_FX[reward.rarity];
  const glow = 10 + fx.index * 7;
  return (
    // Dua elemen bersarang: gx-appear dan gx-float sama-sama mengatur `animation`, jadi tidak boleh di elemen yang sama.
    <div className="gx-appear h-full w-full">
      <div
        className="gx-float flex h-full w-full items-center justify-center"
        style={{
          filter: `drop-shadow(0 0 ${glow}px ${fx.css}aa)${fx.index >= 4 ? ` drop-shadow(0 0 ${glow * 2.4}px ${fx.css}66)` : ""}`,
        }}
      >
        <RewardArt reward={reward} profile={profile} photoSrc={photoSrc} scale={reward.kind === "frame" ? 0.82 : 0.9} />
      </div>
    </div>
  );
}

/** Baris rarity (bintang + kanji) di atas item pada fase reveal. */
function RewardRarity({ reward }: { reward: GachaReward }) {
  const fx = RARITY_FX[reward.rarity];
  return (
    <div
      className="gx-rise flex items-center gap-2 font-bold leading-none"
      style={{
        color: `color-mix(in srgb, ${fx.css} 75%, white)`,
        fontSize: "clamp(0.95rem, 3.9vw, 1.2rem)",
        letterSpacing: "0.08em",
        // Garis tepi gelap di semua sisi supaya tetap terbaca di atas ledakan terang berwarna sama.
        textShadow: `0 1px 2px rgba(0,0,0,0.95), 0 -1px 2px rgba(0,0,0,0.9), 1px 0 2px rgba(0,0,0,0.9), -1px 0 2px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.95), 0 0 18px ${fx.css}`,
      }}
    >
      <span className="flex gap-[3px]" aria-label={`${fx.stars} bintang`}>
        {Array.from({ length: fx.stars }).map((_, i) => (
          <span key={i} className="gx-star" style={{ animationDelay: `${1.0 + i * 0.09}s` }}>
            ★
          </span>
        ))}
      </span>
      <span className="gx-rise font-mincho" style={{ animationDelay: "1.1s" }}>
        {fx.kanji} {fx.label}
      </span>
    </div>
  );
}

/** Keterangan di bawah item pada fase reveal. */
function RewardCaption({ reward }: { reward: GachaReward }) {
  const fx = RARITY_FX[reward.rarity];
  return (
    <div className="relative mb-4 flex flex-col items-center">
      {/* Teks polos seperti animasi unlock: tanpa pil gelap, cukup bayangan teks supaya tetap terbaca di atas ledakan terang */}
      <div
        className="gx-wipe mt-2 font-mincho font-black leading-tight text-[#F4F0FF]"
        style={{
          animationDelay: "1.2s",
          fontSize: "clamp(1.55rem, 7.2vw, 2.35rem)",
          textShadow: `0 2px 4px rgba(0,0,0,0.95), 0 0 14px rgba(0,0,0,0.85), 0 0 26px ${fx.css}cc`,
        }}
      >
        {reward.name}
      </div>
      <div className="gx-rise mt-1.5 text-base font-semibold text-[#DAD8F5]" style={{ animationDelay: "1.5s", textShadow: "0 1px 4px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.8)" }}>
        {rewardSubtitle(reward)}
        {reward.kind !== "frame" && <span className="font-bold" style={{ color: GOLD }}> +{reward.xp} XP</span>}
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
 * Urutan reveal: item muncul dari tengah lingkaran -> bintang -> nama tersapu -> detail -> tombol.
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
/* Hentakan kamera saat burst: ayunan makin kencang dan lama untuk rarity tinggi (--gx-impact). */
@keyframes gx-impact {
  0%   { transform: scale(1.06) translate(0, 0); }
  8%   { transform: scale(1.035) translate(calc(var(--gx-impact, 8) * -1.1px), calc(var(--gx-impact, 8) * .7px)); }
  17%  { transform: scale(1.025) translate(calc(var(--gx-impact, 8) * 1.05px), calc(var(--gx-impact, 8) * -.9px)); }
  27%  { transform: scale(1.02) translate(calc(var(--gx-impact, 8) * -.85px), calc(var(--gx-impact, 8) * -.65px)); }
  39%  { transform: scale(1.012) translate(calc(var(--gx-impact, 8) * .68px), calc(var(--gx-impact, 8) * .55px)); }
  53%  { transform: scale(1.005) translate(calc(var(--gx-impact, 8) * -.46px), calc(var(--gx-impact, 8) * .38px)); }
  69%  { transform: scale(1) translate(calc(var(--gx-impact, 8) * .28px), calc(var(--gx-impact, 8) * -.22px)); }
  85%  { transform: scale(1) translate(calc(var(--gx-impact, 8) * -.12px), calc(var(--gx-impact, 8) * .1px)); }
  100% { transform: scale(1) translate(0, 0); }
}
.gx-impact { animation: gx-impact .9s cubic-bezier(.2, .7, .3, 1) both; }

@keyframes gx-fade { from { opacity: 0; } to { opacity: 1; } }
.gx-fade { animation: gx-fade .35s ease-out both; }

/* Item muncul dari titik pusat: menyala terang, membesar, lalu mengendap */
@keyframes gx-appear {
  0%   { opacity: 0; transform: scale(.2) rotate(-10deg); filter: brightness(5) blur(10px); }
  40%  { opacity: 1; }
  70%  { transform: scale(1.12) rotate(1.5deg); filter: brightness(1.6) blur(0); }
  100% { opacity: 1; transform: scale(1) rotate(0); filter: brightness(1) blur(0); }
}
.gx-appear { animation: gx-appear 1s cubic-bezier(.2, .85, .2, 1) .2s both; }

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

/* Latar aurora lembut untuk layar ringkasan, melanjutkan nuansa langit malam dari kanvas WebGL */
@keyframes gx-aurora {
  0%   { transform: translate3d(-5%, -3%, 0) scale(1.05) rotate(0deg); opacity: .55; }
  50%  { transform: translate3d(5%, 3%, 0) scale(1.18) rotate(6deg); opacity: .9; }
  100% { transform: translate3d(-5%, -3%, 0) scale(1.05) rotate(0deg); opacity: .55; }
}
.gx-aurora { animation: gx-aurora 10s ease-in-out infinite; will-change: transform, opacity; }

.gx-top { top: 41%; }
@media (min-width: 768px) { .gx-top { top: 42%; } }
@media (min-width: 768px) and (min-height: 900px) { .gx-top { top: 44%; } }
.gx-stage { --gx-s: min(64vw, 420px, 36svh); width: var(--gx-s); height: var(--gx-s); }
@media (max-height: 640px) { .gx-desc { display: none; } }

/* Klik layar saat reveal: lompat ke keadaan akhir animasi (semua penundaan dihapus). */
.gx-instant :is(.gx-appear, .gx-star, .gx-wipe, .gx-rise) {
  animation-delay: 0s !important;
  animation-duration: .01s !important;
}

@media (prefers-reduced-motion: reduce) {
  .gx-shake, .gx-impact, .gx-fade, .gx-appear, .gx-star, .gx-wipe, .gx-rise, .gx-pulse, .gx-float,
  .gx-spin, .gx-spin-rev, .gx-aurora { animation: none !important; }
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

<<<<<<< HEAD
/** Saklar kecil untuk opsi "Lewati animasi". */
=======
/** Saklar kecil untuk opsi "Lewati animasi" dan "Suara". */
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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
<<<<<<< HEAD
  const { isAdmin } = useAdminAccess();
=======
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
  const [tokens, setTokens] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  // `queue` = urutan hadiah yang ditampilkan satu per satu, `revealIndex` = hadiah yang sedang tampil.
  // `rewards` = semua hasil satu roll (dipakai untuk ringkasan).
  const [queue, setQueue] = useState<GachaReward[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const reward: GachaReward | null = queue[revealIndex] ?? null;
  const [rewards, setRewards] = useState<GachaReward[]>([]);
  const [ready, setReady] = useState(false);
<<<<<<< HEAD
=======
  // Mode simulasi: roll gratis dan XP tidak diberikan. Aktif lewat ?devgacha=1
  // (tersimpan di localStorage) dan dimatikan lewat ?devgacha=0.
  const [devMode, setDevMode] = useState(false);
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
  // Klik layar saat reveal: animasi item utama dilompati ke keadaan akhir.
  const [fastReveal, setFastReveal] = useState(false);
  // Kartu yang sedang dipilih di galeri ringkasan (interaktif).
  const [summaryPick, setSummaryPick] = useState(0);
  // Centang "Lewati animasi": roll langsung menampilkan hasil, tanpa charging dan reveal.
  const [skipAll, setSkipAll] = useState(false);
<<<<<<< HEAD
=======
  // Suara prosedural (taiko, koto, lonceng). Default mati, pilihan disimpan.
  const [sfxOn, setSfxOn] = useState(false);
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0

  const anchorRef = useRef<HTMLDivElement>(null);
  const rewardsRef = useRef<GachaReward[]>([]);
  const rollIdRef = useRef("");
  const burstedRef = useRef(false);
<<<<<<< HEAD

  useModalLock(phase !== "idle");

=======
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

>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
  // Pemberitahuan di dalam kartu (menggantikan window.alert), hilang sendiri setelah beberapa detik.
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

<<<<<<< HEAD
=======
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

>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
  // Profil pemain, dipakai untuk mengisi tengah Aura Frame dengan foto profil.
  const [profile, setProfile] = useState<FudeProfile | null>(null);
  // URL blob foto profil asli dari IndexedDB, supaya Bingkai/Aura tidak kosong.
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    let photoUrl: string | null = null;
    const refreshPhoto = async () => {
      try {
        const blob = await getProfilePhoto();
        if (!active) return;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = blob ? URL.createObjectURL(blob) : null;
        setPhotoSrc(photoUrl);
      } catch {
        // IndexedDB tidak tersedia: bingkai memakai foto cadangan atau avatar huruf.
      }
    };
    void refreshPhoto();
    const onUpdated = () => void refreshPhoto();
    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, onUpdated);
    window.addEventListener("storage", onUpdated);
    return () => {
      active = false;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, onUpdated);
      window.removeEventListener("storage", onUpdated);
    };
  }, []);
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
<<<<<<< HEAD
    } catch {
      // Penyimpanan browser tidak tersedia: animasi tetap menyala.
=======
      setSfxOn(localStorage.getItem("fude_gacha_sfx") === "1");
    } catch {
      // Penyimpanan browser tidak tersedia: animasi tetap menyala, suara mati.
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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

<<<<<<< HEAD
=======
  const toggleSfx = (checked: boolean) => {
    setSfxOn(checked);
    try {
      if (checked) localStorage.setItem("fude_gacha_sfx", "1");
      else localStorage.removeItem("fude_gacha_sfx");
    } catch {
      // Abaikan: pilihan tetap berlaku selama halaman terbuka.
    }
  };

>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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


  const handleRoll = (count: PullCount) => {
    if (phase !== "idle") return;

    const rollId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now());

<<<<<<< HEAD
    // Admin memakai token tak terbatas: tidak ada pengecekan atau pemotongan token.
    if (!isAdmin) {
=======
    if (!devMode) {
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
      if (tokens < count) {
        // Pemberitahuan tampil di dalam kartu gacha, bukan prompt bawaan browser.
        setNotice({
          id: Date.now(),
<<<<<<< HEAD
          text: `Token tidak cukup untuk Gacha ${count}x (butuh ${count}, kamu punya ${tokens}). Selesaikan materi untuk mendapatkan token.`,
=======
          text:
            `Token tidak cukup untuk Gacha ${count}x (butuh ${count}, kamu punya ${tokens}). ` +
            (SHOW_DEV_TOGGLE
              ? "Selesaikan materi untuk mendapatkan token, atau nyalakan Mode simulasi untuk tes."
              : "Selesaikan materi untuk mendapatkan token."),
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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

<<<<<<< HEAD
    picked.forEach((item, index) => {
      if (item.kind === "frame") {
        markGachaFrameOwned(item.side, item.tier);
      } else {
=======
    // Mode simulasi tidak memberi XP supaya saldo asli tidak terpengaruh.
    // Bingkai tetap dibuka supaya hadiah bisa langsung dipakai.
    picked.forEach((item, index) => {
      if (item.kind === "frame") {
        markGachaFrameOwned(item.side, item.tier);
      } else if (!devModeRef.current) {
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
        awardXpOnce(`gacha-xp-scroll:${item.size}:${rollIdRef.current}:${index}`, item.xp);
      }
    });
    return true;
  }, []);

  // Dipanggil kanvas WebGL saat charge selesai, oleh klik layar, atau oleh timer cadangan.
  // Aman dipanggil berkali-kali: hanya yang pertama yang berefek.
  const handleBurst = useCallback(() => {
    grantRewards();
    setPhase((current) => (current === "charging" ? "reveal" : current));
  }, [grantRewards]);

  // Jaga-jaga: hadiah yang sudah masuk fase reveal selalu tercatat, walau burst terlewat.
  useEffect(() => {
    if (phase === "reveal") grantRewards();
  }, [phase, revealIndex, grantRewards]);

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
      setSummaryPick(0);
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
  // Roll 10x: charge hadiah yang bukan terakhir dipersingkat, hadiah terakhir tetap penuh.
  const chargeSecs = fx ? fx.chargeSeconds * (queue.length > 1 && revealIndex < queue.length - 1 ? 0.5 : 1) : 0;
  const revealing = phase === "reveal" && reward && fx;

  // Data ringkasan roll 10x: urut dari rarity tertinggi, plus hitungan per rarity dan total XP.
  const summaryItems = [...rewards].sort((a, b) => RARITY_FX[b.rarity].index - RARITY_FX[a.rarity].index);
  const summaryXp = rewards.reduce((sum, item) => sum + (item.kind === "xp-scroll" ? item.xp : 0), 0);
  const pickIdx = Math.min(summaryPick, Math.max(0, summaryItems.length - 1));
  const pickedSummary = summaryItems[pickIdx];

  const overlay =
    phase !== "idle" && fx && reward ? (
      <div
        data-gacha-portal
        className="gx-fade fixed inset-0 z-[9999] overflow-hidden cursor-default"
        style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${INDIGO} 0%, ${VOID} 72%)` }}
        onClick={handleSkip}
        role="dialog"
        aria-modal="true"
        aria-label="Hasil gacha"
      >
        {phase === "summary" ? (
          <div className="gx-rise absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 p-4">
            {/* Aurora warna ungu-emas yang bergerak pelan di belakang hasil roll */}
            <div
              aria-hidden="true"
              className="gx-aurora pointer-events-none absolute inset-[-10%] -z-10"
              style={{
                background: [
                  `radial-gradient(42% 38% at 28% 32%, ${GOLD}26 0%, transparent 70%)`,
                  `radial-gradient(46% 42% at 74% 62%, ${VIOLET}30 0%, transparent 72%)`,
                  `radial-gradient(34% 32% at 52% 12%, #F4F0FF14 0%, transparent 70%)`,
                ].join(", "),
              }}
            />
            {/* Galeri hasil interaktif: ketuk kartu hadiah untuk menampilkan detail besarnya */}
            <div className="relative flex w-[min(94vw,900px)] flex-col gap-3 overflow-hidden rounded-3xl border border-white/10 bg-[#0A0B20]/75 p-4 shadow-[0_28px_70px_-34px_rgba(0,0,0,0.95)] backdrop-blur-sm sm:p-5 md:flex-row md:items-center md:gap-6">
              <div className="flex min-w-0 flex-1 flex-col items-center text-center">
                {summaryXp > 0 && (
                  <div className="self-stretch text-right">
                    <p className="text-[0.6rem] font-bold uppercase tracking-wider text-[#9A98C4]">
<<<<<<< HEAD
                      Total XP
=======
                      {devMode ? "Total XP (simulasi)" : "Total XP"}
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
                    </p>
                    <p className="font-mincho text-xl font-black leading-tight" style={{ color: GOLD }}>
                      +{summaryXp}
                    </p>
<<<<<<< HEAD
=======
                    {devMode && <p className="text-[0.6rem] font-medium leading-tight text-[#9A98C4]">tidak diberikan</p>}
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
                  </div>
                )}

                {pickedSummary &&
                  (() => {
                    const pfx = RARITY_FX[pickedSummary.rarity];
                    return (
                      <div key={pickIdx} className="gx-rise mt-1 flex w-full flex-col items-center">
                        <div className="relative flex h-[min(44vw,180px)] w-[min(44vw,180px)] items-center justify-center sm:h-[200px] sm:w-[200px]">
                          <div
                            aria-hidden="true"
                            className="absolute inset-2 rounded-full"
                            style={{ background: `radial-gradient(circle, ${pfx.css}40 0%, transparent 70%)` }}
                          />
                          <div
                            className="relative flex h-full w-full items-center justify-center"
                            style={{ filter: `drop-shadow(0 0 ${8 + pfx.index * 5}px ${pfx.css}bb)` }}
                          >
                            <RewardArt reward={pickedSummary} profile={profile} photoSrc={photoSrc} scale={pickedSummary.kind === "frame" ? 0.86 : 0.92} />
                          </div>
                        </div>
                        <div
                          className="mt-1 flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.72rem] font-bold leading-none"
                          style={{ color: pfx.css, borderColor: `${pfx.css}55`, background: "rgba(6,7,21,0.55)" }}
                        >
                          <span aria-label={`${pfx.stars} bintang`} style={{ textShadow: `0 0 8px ${pfx.css}` }}>
                            {"★".repeat(pfx.stars)}
                          </span>
                          <span className="font-mincho">
                            {pfx.kanji} {pfx.label}
                          </span>
                        </div>
                        <div className="mt-1.5 font-mincho text-xl font-black leading-tight text-[#F4F0FF]" style={{ textShadow: `0 0 16px ${pfx.css}99` }}>
                          {pickedSummary.name}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-[#B4B2D8]">
                          {rewardSubtitle(pickedSummary)}
                          {pickedSummary.kind !== "frame" && <span className="font-bold" style={{ color: GOLD }}> +{pickedSummary.xp} XP</span>}
                        </div>
                      </div>
                    );
                  })()}
              </div>

              <div className="w-full shrink-0 md:w-[300px]">
                <div className="grid grid-cols-5 gap-2">
                  {summaryItems.map((item, index) => {
                    const ifx = RARITY_FX[item.rarity];
                    const active = index === pickIdx;
                    return (
                      <button
                        key={`${item.id}-${index}`}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSummaryPick(index);
                        }}
                        aria-pressed={active}
                        aria-label={`Lihat ${item.name} (${ifx.label})`}
                        className={
                          "gx-rise relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border transition duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] " +
                          (active ? "scale-105" : "opacity-70 hover:opacity-100")
                        }
                        style={{
                          animationDelay: `${Math.min(index, 9) * 0.04}s`,
                          borderColor: active ? ifx.css : `${ifx.css}3a`,
                          background: `radial-gradient(circle at 50% 45%, ${ifx.css}38 0%, rgba(6,7,21,0.72) 80%)`,
                          boxShadow: active ? `0 0 0 1px ${ifx.css}aa, 0 0 18px -2px ${ifx.css}cc` : "none",
                        }}
                      >
                        <RewardArt reward={item} profile={profile} photoSrc={photoSrc} compact scale={item.kind === "frame" ? 0.94 : 0.84} />
                        {active && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-1 h-[2px] rounded-full" style={{ background: ifx.css }} />}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-center text-[0.65rem] font-medium text-[#9A98C4]">Ketuk kartu untuk melihat detail hadiah</p>
              </div>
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
              className={"absolute -inset-6 " + (phase === "charging" ? "gx-shake" : "gx-impact") + (fastReveal ? " gx-instant" : "")}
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
<<<<<<< HEAD
                sfx
=======
                sfx={sfxOn}
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
              />

              <div className="gx-top absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                {/* Stage: pusat efek kanvas. Item mengisi tingginya, lingkaran pemanggilan lebih besar dari item */}
                <div ref={anchorRef} className="gx-stage relative flex items-center justify-center" style={{ perspective: "900px" }}>
                  {revealing && <RewardShowcase reward={reward} profile={profile} photoSrc={photoSrc} />}
                </div>

                {/* Keterangan dan tombol di bawah item */}
                <div className="absolute left-1/2 top-full mt-[clamp(4.75rem,21svh,12rem)] flex w-[min(92vw,560px)] -translate-x-1/2 flex-col items-center text-center">
                  {phase === "charging" && (
                    <p className="gx-pulse font-mincho text-base font-bold text-[#CFC8FF]">Memanggil…</p>
                  )}
                  {revealing && <RewardCaption reward={reward} />}
                </div>
              </div>
            </div>

            {/* Rarity di atas layar, di luar lingkaran pemanggilan besar, supaya tidak tertutup efek */}
            {revealing && (
              <div className="pointer-events-none absolute inset-x-0 top-[clamp(3rem,5.5svh,4.25rem)] z-20 flex justify-center">
                <RewardRarity reward={reward} />
              </div>
            )}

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
                    setSummaryPick(0);
                    setPhase("summary");
                  }}
                  className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-xs font-bold text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
                >
                  Lewati ke hasil
                </button>
              </>
            )}

            {/* Petunjuk kecil, di luar wrapper yang bergetar supaya tidak ikut goyang */}
            <p className="pointer-events-none absolute inset-x-0 bottom-5 z-20 text-center text-xs font-semibold text-white/70 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]">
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
<<<<<<< HEAD
              aria-label={isAdmin ? "Token tak terbatas (admin)" : `Saldo ${tokens} token`}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="font-mincho text-4xl font-black leading-none tabular-nums text-[#FFF1C9] sm:text-5xl" style={{ textShadow: `0 0 18px ${GOLD}88` }}>
                {isAdmin ? "∞" : tokens}
=======
              aria-label={devMode ? "Token tak terbatas (mode simulasi)" : `Saldo ${tokens} token`}
              className="absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="font-mincho text-4xl font-black leading-none tabular-nums text-[#FFF1C9] sm:text-5xl" style={{ textShadow: `0 0 18px ${GOLD}88` }}>
                {devMode ? "∞" : tokens}
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#B9B5E8]">
                <Coins size={12} aria-hidden="true" /> token
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="font-mincho text-2xl font-black text-[#F4F0FF] sm:text-3xl">Gacha Beranda</h3>
            <p className="gx-desc mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#9A98C4] sm:mx-0">
<<<<<<< HEAD
              Panggil bingkai avatar Gelap, Cute, Cyber, atau Es, dan XP Scroll lewat lingkaran pemanggilan. Setiap roll memakai 1 token.
=======
              Panggil bingkai avatar Gelap, Cute, atau Cyber, dan XP Scroll lewat lingkaran pemanggilan. Setiap roll memakai 1 token.
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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
<<<<<<< HEAD
                const short = !isAdmin && tokens < count;
=======
                const short = !devMode && tokens < count;
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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
<<<<<<< HEAD
                    <span className="text-xs font-bold opacity-70">{isAdmin ? "Gratis (admin)" : `${count} token`}</span>
=======
                    <span className="text-xs font-bold opacity-70">{count} token</span>
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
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
<<<<<<< HEAD
          </div>
=======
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
              {devMode ? "Mode simulasi aktif: roll gratis, XP tidak diberikan, bingkai tetap terbuka" : "Mode simulasi mati (tes tanpa token)"}
            </button>
          )}
>>>>>>> 059e3179b4c667da01e3d80cb530e6cdb535bdc0
        </div>
      </section>

      {/* Portal ke <body>: lepas dari stacking context halaman, jadi menutup BottomNav juga */}
      {overlay && typeof document !== "undefined" ? createPortal(overlay, document.body) : null}
    </>
  );
}