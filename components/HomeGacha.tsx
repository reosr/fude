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
import { Coins, FastForward, Lock } from "lucide-react";
import { useAdminAccess } from "./AdminAccessProvider";
import GoogleAuthButton from "./GoogleAuthButton";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { FUDE_SYNC_ACCOUNT_BOUND_EVENT } from "@/lib/supabase/account-guard";
import { assetUrl } from "../lib/asset-url";
import RankFrame from "./RankFrame";
import XpScrollArt from "./XpScrollArt";
import GachaFxCanvas from "./GachaFxCanvas";
import GachaCardFx from "./GachaCardFx";
import {
  GACHA_REWARD_POOL,
  isGachaFrameNew,
  isGachaFrameOwned,
  markGachaFrameOwned,
  pickRandomReward,
  RARITY_FX,
  type GachaReward,
} from "../lib/gacha-rewards";
import {
  getFudeProfile,
  saveFudeProfile,
  getFudeTokens,
  spendFudeTokensOnce,
  PROFILE_UPDATED_EVENT,
  TOKEN_UPDATED_EVENT,
  awardGachaXpOnce,
  type FudeProfile,
} from "../lib/gamification";

import { getProfilePhotoSnapshot, PROFILE_PHOTO_UPDATED_EVENT } from "../lib/profile-photo";
import { usePerfTier } from "../lib/use-perf-tier";
import {
  deferServerGachaXpUntilGachaCloses,
  isServerEconomyActive,
  rollServerGacha,
} from "../lib/server-economy";

type Phase = "idle" | "charging" | "reveal" | "summary";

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
  const photo = photoSrc || profile?.photoDataUrl || assetUrl("/images/default-profile.webp");

  // Jika pengguna belum punya foto profil, pakai foto default Fude agar
  // bingkai Aura tidak tampil kosong.
  const isDefault = !photoSrc && !profile?.photoDataUrl;
  const x = isDefault ? 50 : (profile?.photoPositionX ?? 50);
  const y = isDefault ? 50 : (profile?.photoPositionY ?? 50);
  const zoom = isDefault ? 1 : (profile?.photoZoom ?? 1);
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
    ? `Bingkai ${reward.side === "dark" ? "Gelap" : reward.side === "cute" ? "Cute" : reward.side === "cyber" ? "Cyberpunk" : "Angin"}`
    : `XP Scroll ${reward.size === "small" ? "Kecil" : reward.size === "medium" ? "Sedang" : "Besar"}`;
}

/**
 * Hadiah pada fase reveal: itemnya sendiri (tanpa bingkai kartu) dengan glow warna rarity yang makin tebal
 * di rarity tinggi. Efek besar ada di kanvas WebGL di belakangnya.
 */
function RewardShowcase({
  reward,
  profile,
  photoSrc,
  lite = false,
}: {
  reward: GachaReward;
  profile: FudeProfile | null;
  photoSrc: string | null;
  lite?: boolean;
}) {
  const fx = RARITY_FX[reward.rarity];
  const glow = 10 + fx.index * 7;
  return (
    // Dua elemen bersarang: gx-appear dan gx-float sama-sama mengatur `animation`, jadi tidak boleh di elemen yang sama.
    <div className="gx-appear h-full w-full">
      <div
        className={(lite ? "" : "gx-float ") + "flex h-full w-full items-center justify-center"}
        style={
          lite
            ? undefined
            : {
                filter: `drop-shadow(0 0 ${glow}px ${fx.css}aa)${fx.index >= 4 ? ` drop-shadow(0 0 ${glow * 2.4}px ${fx.css}66)` : ""}`,
              }
        }
      >
        <RewardArt reward={reward} profile={profile} photoSrc={photoSrc} compact={lite} scale={reward.kind === "frame" ? 0.82 : 0.9} />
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
        {reward.kind !== "frame" && <span className="font-bold" style={{ color: GOLD }}> +{reward.xp} EXP Hadiah</span>}
      </div>
    </div>
  );
}

/** Tangga kelangkaan, dipakai sebagai legenda di kartu beranda (urut dari paling umum). */
const RARITY_LADDER = Object.entries(RARITY_FX).sort((a, b) => a[1].index - b[1].index);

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

/* HP low: cincin charge ringan (hanya opacity + transform, tanpa WebGL). */
.gx-lite-ring {
  position: absolute;
  inset: -30%;
  border-radius: 9999px;
  pointer-events: none;
  background: radial-gradient(circle, rgba(240,201,106,.28) 0%, rgba(155,140,255,.22) 38%, transparent 68%);
  border: 2px solid rgba(240,201,106,.55);
  box-shadow: 0 0 24px rgba(240,201,106,.35), inset 0 0 24px rgba(155,140,255,.28);
  animation: gx-lite-pulse 1.1s ease-in-out infinite;
}
@keyframes gx-lite-pulse {
  0%, 100% { transform: scale(.94); opacity: .55; }
  50% { transform: scale(1.04); opacity: 1; }
}
@keyframes gx-lite-appear {
  0% { opacity: 0; transform: scale(.6); }
  60% { opacity: 1; transform: scale(1.04); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes gx-lite-fade { from { opacity: 0; } to { opacity: 1; } }

/* HP low: matikan getaran/filter/animasi berat; reveal & sapuan pakai fade+skala ringan. */
html[data-fude-tier="low"] .gx-shake,
html[data-fude-tier="low"] .gx-impact,
html[data-fude-tier="low"] .gx-float,
html[data-fude-tier="low"] .gx-spin,
html[data-fude-tier="low"] .gx-spin-rev,
html[data-fude-tier="low"] .gx-aurora { animation: none !important; }
html[data-fude-tier="low"] .gx-appear { animation: gx-lite-appear .35s ease-out both !important; }
html[data-fude-tier="low"] .gx-wipe { animation: gx-lite-fade .3s ease-out both !important; }
/* Klik layar saat reveal: lompat ke keadaan akhir animasi (semua penundaan dihapus). */
.gx-instant :is(.gx-appear, .gx-star, .gx-wipe, .gx-rise) {
  animation-delay: 0s !important;
  animation-duration: .01s !important;
}
html[data-fude-tier="low"] .gx-instant :is(.gx-appear, .gx-star, .gx-wipe, .gx-rise) {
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
  useBodyScrollLock(active);
  useEffect(() => {
    if (!active) return;

    const body = document.body;

    const locked: Element[] = [];
    Array.from(body.children).forEach((el) => {
      if (el.hasAttribute("data-gacha-portal")) return;
      if (["SCRIPT", "STYLE", "LINK"].includes(el.tagName)) return;
      if (el.hasAttribute("inert")) return;
      el.setAttribute("inert", "");
      locked.push(el);
    });

    return () => {
      locked.forEach((el) => el.removeAttribute("inert"));
    };
  }, [active]);
}

/** Saklar kecil untuk opsi "Lewati animasi". */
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
        "inline-flex select-none items-center gap-2 rounded-full border py-1.5 pl-3 pr-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B66D] disabled:opacity-60 " +
        (checked
          ? "border-[#B8860B]/60 bg-[#B8860B]/15 text-[#D9B66D]"
          : "border-[#33312E] bg-[#121110]/60 text-[#B5B0A7] hover:border-[#B8860B]/50")
      }
    >
      {icon}
      {label}
      <span aria-hidden="true" className={"relative h-5 w-9 rounded-full transition-colors " + (checked ? "bg-[#D9B66D]" : "bg-[#33312E]")}>
        <span className={"absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all " + (checked ? "left-[18px]" : "left-0.5")} />
      </span>
    </button>
  );
}

export default function HomeGacha() {
  const { isAdmin } = useAdminAccess();
  // HP low: animasi gacha dibuat simpel (tanpa WebGL, tanpa getar/filter berat).
  const lite = usePerfTier() === "low";
  const [tokens, setTokens] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  // Permintaan roll sedang dikirim ke server (sebelum fase charging dimulai).
  const [rolling, setRolling] = useState(false);
  // `queue` = urutan hadiah yang ditampilkan satu per satu, `revealIndex` = hadiah yang sedang tampil.
  // `rewards` = semua hasil satu roll (dipakai untuk ringkasan).
  const [queue, setQueue] = useState<GachaReward[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const reward: GachaReward | null = queue[revealIndex] ?? null;
  const [rewards, setRewards] = useState<GachaReward[]>([]);
  const [ready, setReady] = useState(false);
  // Klik layar saat reveal: animasi item utama dilompati ke keadaan akhir.
  const [fastReveal, setFastReveal] = useState(false);
  // Kartu yang sedang dipilih di galeri ringkasan (interaktif).
  const [summaryPick, setSummaryPick] = useState(0);
  // Centang "Lewati animasi": roll langsung menampilkan hasil, tanpa charging dan reveal.
  // Nilai awal tetap false/1 agar SSR dan klien cocok; sinkronisasi dari profil dilakukan di useEffect.
  const [skipAll, setSkipAll] = useState(false);
  // Jumlah panggilan yang dipilih lewat toggle di dekat medali: 1x atau 10x.
  const [pullCount, setPullCount] = useState<PullCount>(1);
  // Status akun untuk gate login gacha: null = belum dicek (SSR), false = tamu.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const gachaNeedsLogin = !isAdmin && signedIn === false;

  // Gacha hanya untuk akun login (kecuali admin). Pantau perubahan akun
  // (login/logout di tab ini maupun tab lain) supaya gate lepas otomatis.
  useEffect(() => {
    const sync = () => setSignedIn(isServerEconomyActive());
    sync();
    window.addEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FUDE_SYNC_ACCOUNT_BOUND_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const anchorRef = useRef<HTMLDivElement>(null);
  const rewardsRef = useRef<GachaReward[]>([]);
  const rollIdRef = useRef("");
  const rollInFlightRef = useRef(false);
  const burstedRef = useRef(false);
  // Pemain mengetuk layar saat menunggu hasil server: hasil langsung reveal tanpa charge.
  const pendingSkipRef = useRef(false);
  // XP dari XP Scroll ditunda: baru diberikan saat daftar hadiah ditutup dan kembali ke beranda,
  // supaya animasi naik level muncul di depan pengguna.
  const pendingXpRef = useRef<{ id: string; xp: number }[]>([]);
  const serverEconomyRollRef = useRef(false);
  const releaseServerGachaXpRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      releaseServerGachaXpRef.current?.();
      releaseServerGachaXpRef.current = null;
    };
  }, []);

  useModalLock(phase !== "idle");

  // Pemberitahuan di dalam kartu (menggantikan window.alert), hilang sendiri setelah beberapa detik.
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  // Profil pemain, dipakai untuk mengisi tengah Aura Frame dengan foto profil.
  const [profile, setProfile] = useState<FudeProfile | null>(null);
  // URL blob foto profil asli dari IndexedDB, supaya Bingkai/Aura tidak kosong.
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    let photoUrl: string | null = null;
    let photoKey: string | null | undefined = undefined;
    const refreshPhoto = async () => {
      try {
        const snapshot = await getProfilePhotoSnapshot();
        if (!active) return;
        if (snapshot.key === photoKey) return;
        photoKey = snapshot.key;
        const previous = photoUrl;
        photoUrl = snapshot.blob ? URL.createObjectURL(snapshot.blob) : null;
        setPhotoSrc(photoUrl);
        if (previous) {
          window.setTimeout(() => URL.revokeObjectURL(previous), 1500);
        }
      } catch {
        // IndexedDB tidak tersedia: bingkai memakai foto cadangan atau avatar huruf.
      }
    };
    void refreshPhoto();
    const onUpdated = () => void refreshPhoto();
    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, onUpdated);
    window.addEventListener(PROFILE_UPDATED_EVENT, onUpdated);
    window.addEventListener("storage", onUpdated);
    return () => {
      active = false;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, onUpdated);
      window.removeEventListener(PROFILE_UPDATED_EVENT, onUpdated);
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

  // Sinkronkan preferensi dari profil akun saat profil diperbarui (mis. setelah sync).
  useEffect(() => {
    const syncPrefs = () => {
      const profile = getFudeProfile();
      setSkipAll(profile.gachaSkipAnim ?? false);
      setPullCount(profile.gachaPullCount === 10 ? 10 : 1);
    };
    syncPrefs();
    window.addEventListener(PROFILE_UPDATED_EVENT, syncPrefs);
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, syncPrefs);
  }, []);

  const toggleSkipAll = (checked: boolean) => {
    setSkipAll(checked);
    saveFudeProfile({ gachaSkipAnim: checked });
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


  const handleRoll = (count: PullCount) => {
    if (phase !== "idle" || rolling || rollInFlightRef.current) return;

    // Tamu tidak bisa memanggil gacha: hadiah lokal tidak resmi dan tidak
    // tersimpan ke akun. Admin tetap bebas.
    if (!isAdmin && !isServerEconomyActive()) {
      setNotice({
        id: Date.now(),
        text: "Login dengan Google dulu untuk memanggil Gacha. Token dan hadiahmu akan tersimpan resmi di akun.",
      });
      return;
    }
    rollInFlightRef.current = true;
    setRolling(true);
    pendingSkipRef.current = false;

    if (!skipAll) {
      // Langsung tampilkan overlay "Memanggil…" saat tombol dipencet, tanpa menunggu server.
      rollIdRef.current = "";
      rewardsRef.current = [];
      burstedRef.current = false;
      setRewards([]);
      setQueue([]);
      setRevealIndex(0);
      setReady(false);
      setFastReveal(false);
      // Baca ulang profil tepat sebelum animasi, supaya foto terbaru yang dipakai.
      setProfile(getFudeProfile());
      setPhase("charging");
    }

    void (async () => {
      const rollId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : String(Date.now());

      let picked: GachaReward[];
      const useServerEconomy = isServerEconomyActive();
      serverEconomyRollRef.current = useServerEconomy;

      if (useServerEconomy) {
        // Akun login: server memotong token, mengundi, dan menyimpan hadiah.
        // XP Hadiah ditahan sampai modal ditutup agar animasi unlock tetap sama.
        releaseServerGachaXpRef.current?.();
        releaseServerGachaXpRef.current = deferServerGachaXpUntilGachaCloses();
        try {
          const data = await rollServerGacha(count);
          picked = data.rewards as GachaReward[];
          setTokens(getFudeTokens());
        } catch (error) {
          const code = error instanceof Error ? error.message : "";
          setNotice({
            id: Date.now(),
            text:
              code === "INSUFFICIENT_TOKENS"
                ? `Token tidak cukup untuk Gacha ${count}x (butuh ${count}, kamu punya ${getFudeTokens()}). Selesaikan materi untuk mendapatkan token.`
                : "Gacha gagal diproses server. Coba lagi.",
          });
          setTokens(getFudeTokens());
          const releaseServerGachaXp = releaseServerGachaXpRef.current;
          releaseServerGachaXpRef.current = null;
          releaseServerGachaXp?.();
          serverEconomyRollRef.current = false;
          pendingSkipRef.current = false;
          rollInFlightRef.current = false;
          setRolling(false);
          setPhase("idle");
          return;
        }
      } else {
        // Tamu: perilaku lokal lama (tidak resmi).
        // Admin memakai token tak terbatas: tidak ada pengecekan atau pemotongan token.
        if (!isAdmin) {
          if (tokens < count) {
            // Pemberitahuan tampil di dalam kartu gacha, bukan prompt bawaan browser.
            setNotice({
              id: Date.now(),
              text: `Token tidak cukup untuk Gacha ${count}x (butuh ${count}, kamu punya ${tokens}). Selesaikan materi untuk mendapatkan token.`,
            });
            pendingSkipRef.current = false;
            rollInFlightRef.current = false;
            setRolling(false);
            setPhase("idle");
            return;
          }

          // Satu transaksi untuk seluruh roll, jadi token tidak bisa terpotong sebagian.
          const spent = spendFudeTokensOnce(`gacha-home:${rollId}`, count, `Gacha Beranda ${count}x`);
          if (!spent) {
            setTokens(getFudeTokens());
            pendingSkipRef.current = false;
            rollInFlightRef.current = false;
            setRolling(false);
            setPhase("idle");
            return;
          }
          setTokens(getFudeTokens());
        }

        // Hasil diundi di awal supaya fase charging bisa memakai warna & durasi rarity-nya.
        // Bingkai yang sudah dimiliki tidak lagi masuk pool, supaya tidak duplikat.
        const availablePool = GACHA_REWARD_POOL.filter(
          (r) => r.kind !== "frame" || !isGachaFrameOwned(r.side, r.tier)
        );
        const rollPool = availablePool.length > 0 ? availablePool : GACHA_REWARD_POOL;
        picked = Array.from({ length: count }, () => pickRandomReward(rollPool));
      }

      rollInFlightRef.current = false;
      setRolling(false);
      rollIdRef.current = rollId;
      rewardsRef.current = picked;
      burstedRef.current = false;
      setRewards(picked);
      setQueue(buildQueue(picked));
      setRevealIndex(0);
      // Baca ulang profil tepat sebelum animasi, supaya foto terbaru yang dipakai.
      setProfile(getFudeProfile());
      setFastReveal(false);

      const wasPendingSkip = pendingSkipRef.current;
      pendingSkipRef.current = false;

      if (skipAll) {
        // Lewati semua animasi: hadiah langsung diberikan dan hasilnya langsung ditampilkan.
        grantRewards();
        setPhase("summary");
      } else if (wasPendingSkip) {
        // Pemain mengetuk layar saat menunggu hasil: langsung reveal tanpa charge.
        grantRewards();
        setPhase("reveal");
      }
      // Fase lain tetap "charging": overlay menunggu beralih ke overlay utama.
    })();
  };

  // Memberikan hadiah roll yang sedang berjalan. Hanya yang pertama kali dipanggil yang berefek.
  const grantRewards = useCallback((): boolean => {
    if (burstedRef.current) return false;
    const picked = rewardsRef.current;
    if (picked.length === 0) return false;
    burstedRef.current = true;

    picked.forEach((item, index) => {
      if (item.kind === "frame") {
        markGachaFrameOwned(item.side, item.tier);
      } else if (!serverEconomyRollRef.current) {
        pendingXpRef.current.push({
          id: `gacha-xp-scroll:${item.size}:${rollIdRef.current}:${index}`,
          xp: item.xp,
        });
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
    // Berikan EXP Hadiah yang tertunda tepat saat gacha ditutup, jadi animasi unlock aura tampil di beranda.
    const pendingXp = pendingXpRef.current;
    pendingXpRef.current = [];
    pendingXp.forEach((entry) => awardGachaXpOnce(entry.id, entry.xp));

    const releaseServerGachaXp = releaseServerGachaXpRef.current;
    releaseServerGachaXpRef.current = null;
    releaseServerGachaXp?.();
    serverEconomyRollRef.current = false;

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
      if (!reward) {
        // Hasil server belum masuk: tandai supaya langsung reveal begitu hasil tiba.
        pendingSkipRef.current = true;
        return;
      }
      handleBurst();
    } else if (phase === "reveal") {
      if (!ready) {
        setFastReveal(true);
        setReady(true);
      } else {
        finishReveal();
      }
    }
  }, [phase, reward, ready, handleBurst, finishReveal]);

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
                      Total EXP Hadiah
                    </p>
                    <p className="font-mincho text-xl font-black leading-tight" style={{ color: GOLD }}>
                      +{summaryXp}
                    </p>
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
                            style={lite ? undefined : { filter: `drop-shadow(0 0 ${8 + pfx.index * 5}px ${pfx.css}bb)` }}
                          >
                            <RewardArt
                              reward={pickedSummary}
                              profile={profile}
                              photoSrc={photoSrc}
                              compact={lite}
                              scale={pickedSummary.kind === "frame" ? 0.86 : 0.92}
                            />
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
                          {pickedSummary.kind !== "frame" && <span className="font-bold" style={{ color: GOLD }}> +{pickedSummary.xp} EXP Hadiah</span>}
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
                        {item.kind === "frame" && isGachaFrameNew(item.side, item.tier) && (
                          <span className="absolute right-1 top-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[8px] font-black text-white">NEW</span>
                        )}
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
                sfx
              />

              <div className="gx-top absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                {/* Stage: pusat efek kanvas. Item mengisi tingginya, lingkaran pemanggilan lebih besar dari item */}
                <div ref={anchorRef} className="gx-stage relative flex items-center justify-center" style={{ perspective: "900px" }}>
                  {lite && phase === "charging" && <div className="gx-lite-ring" aria-hidden="true" />}
                  {revealing && <RewardShowcase reward={reward} profile={profile} photoSrc={photoSrc} lite={lite} />}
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
    ) : phase === "charging" && !reward ? (
      <div
        data-gacha-portal
        className="gx-fade fixed inset-0 z-[9999] overflow-hidden cursor-default"
        style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, ${INDIGO} 0%, ${VOID} 72%)` }}
        onClick={handleSkip}
        role="dialog"
        aria-modal="true"
        aria-label="Hasil gacha"
      >
        {/* Overlay sementara selama menunggu hasil server; tidak memakai rarity hasil. */}
        <div
          key="gx-pending"
          className="gx-shake absolute -inset-6"
          style={{ "--gx-dur": "2.4s", "--gx-shake": 4 } as CSSProperties}
        >
          <div className="gx-top absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
            <div className="gx-stage relative flex items-center justify-center">
              {lite && <div className="gx-lite-ring" aria-hidden="true" />}
              <span
                aria-hidden="true"
                className="h-16 w-16 animate-spin rounded-full border-2 border-transparent border-t-[#F5D88E] border-r-[#F5D88E]/50 motion-reduce:animate-none"
                style={lite ? undefined : { filter: "drop-shadow(0 0 12px rgba(245,216,142,0.55))" }}
              />
            </div>
            <div className="absolute left-1/2 top-full mt-[clamp(4.75rem,21svh,12rem)] flex w-[min(92vw,560px)] -translate-x-1/2 flex-col items-center text-center">
              <p className="gx-pulse font-mincho text-base font-bold text-[#CFC8FF]">Memanggil…</p>
            </div>
          </div>
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-5 z-20 text-center text-xs font-semibold text-white/70 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]">
          Ketuk layar untuk melewati animasi
        </p>
      </div>
    ) : null;

  return (
    <>
      <style>{GACHA_CSS}</style>

      <GachaCardFx
        className="gacha-card rounded-3xl border border-[#33312E] bg-[#1E1D1B]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
      >
        <section aria-label="Gacha" className="p-5 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
            <div className="order-2 text-center lg:order-1 lg:text-left">
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#B8860B]">招来 · Panggilan</p>
              <h3 className="mt-1 font-mincho text-3xl font-black leading-tight text-[#EAE6DD] sm:text-4xl">
                Gacha
              </h3>

              <ul
                className="mx-auto mt-5 grid w-full max-w-md grid-cols-3 gap-1.5 sm:grid-cols-6 lg:mx-0 lg:max-w-lg"
                aria-label="Tingkat kelangkaan"
              >
                {RARITY_LADDER.map(([key, rfx]) => (
                  <li
                    key={key}
                    title={`${rfx.label} · ${rfx.stars} bintang`}
                    aria-label={`${rfx.label}: ${rfx.stars} bintang`}
                    className="group/rarity relative flex flex-col items-center gap-1 overflow-hidden rounded-xl border px-1.5 pb-2 pt-2.5 transition duration-300 hover:-translate-y-0.5 motion-reduce:transition-none"
                    style={{
                      borderColor: `${rfx.css}2e`,
                      background: `linear-gradient(180deg, ${rfx.css}22 0%, rgba(18,17,16,0.82) 58%, rgba(18,17,16,0.92) 100%)`,
                      boxShadow: `inset 0 1px 0 ${rfx.css}26, 0 8px 18px -14px ${rfx.css}`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px"
                      style={{ background: `linear-gradient(90deg, transparent, ${rfx.css}cc, transparent)` }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-7 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full opacity-35 blur-lg transition-opacity duration-300 group-hover/rarity:opacity-75"
                      style={{ background: rfx.css }}
                    />
                    <span
                      className="relative font-mincho text-lg font-black leading-none"
                      style={{ color: rfx.css, textShadow: `0 0 14px ${rfx.css}66` }}
                    >
                      {rfx.kanji}
                    </span>
                    <span
                      aria-hidden="true"
                      className="relative text-[9px] leading-none tracking-[0.06em]"
                      style={{ color: `color-mix(in srgb, ${rfx.css} 82%, white)`, textShadow: `0 0 8px ${rfx.css}88` }}
                    >
                      {"★".repeat(rfx.stars)}
                    </span>
                    <span className="relative text-[8.5px] font-bold uppercase leading-none tracking-[0.09em] text-[#C9C4BC] sm:text-[9px]">
                      {rfx.label}
                    </span>
                  </li>
                ))}
              </ul>

            </div>

            {/* Tamu: gacha terkunci sampai login. Hadiah gacha disimpan di akun (server). */}
            {gachaNeedsLogin ? (
              <div className="order-1 mx-auto flex w-full max-w-[280px] flex-col items-center gap-3 rounded-2xl border border-[#B8860B]/30 bg-[#121110]/70 px-5 py-6 text-center backdrop-blur-sm lg:order-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#B8860B]/35 bg-[#1E1D1B] text-[#D9B66D]">
                  <Lock size={20} aria-hidden="true" />
                </span>
                <p className="font-mincho text-lg font-black text-[#EAE6DD]">Login untuk Gacha</p>
                <p className="text-[11px] leading-relaxed text-[#B5B0A7]">
                  Panggilan Gacha hanya untuk akun yang sudah login, supaya token
                  dan hadiahmu tersimpan resmi di akun.
                </p>
                <GoogleAuthButton variant="inline" inlineLabel="Masuk dengan Google" />
              </div>
            ) : (
            <>
            {/* Medali token = tombol panggil. Hover/fokus menyalakan aura; toggle di bawah memilih 1x atau 10x. */}
            <div className="order-1 flex flex-col items-center gap-2.5 lg:order-2">
              <div
                data-fx-center
                className="relative flex h-36 w-36 items-center justify-center rounded-full sm:h-44 sm:w-44"
              >
                {/* Pelat gelap di tengah supaya angka token tidak tertutup garis bintang */}
                {rolling && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-5 animate-spin rounded-full border-2 border-transparent border-t-[#F5D88E] motion-reduce:animate-none"
                  />
                )}
                <button
                  type="button"
                  onClick={() => handleRoll(pullCount)}
                  disabled={phase !== "idle" || rolling}
                  aria-busy={rolling}
                  aria-label={
                    rolling
                      ? "Memanggil gacha"
                      : isAdmin
                        ? `Panggil ${pullCount}x gacha (gratis admin)`
                        : `Panggil ${pullCount}x gacha (${pullCount} token, saldo ${tokens})`
                  }
                  className="group/medal relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-[#B8860B]/35 bg-[#121110]/90 shadow-[inset_0_0_18px_rgba(0,0,0,0.75)] backdrop-blur-sm transition duration-300 hover:border-[#F5D88E]/80 hover:shadow-[inset_0_0_18px_rgba(0,0,0,0.75),0_0_30px_-6px_rgba(245,216,142,0.55)] active:scale-95 active:border-[#FFE9A8] active:shadow-[inset_0_0_22px_rgba(184,134,11,0.25),0_0_36px_-4px_rgba(255,233,168,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none sm:h-20 sm:w-20"
                >
                  {/* Angka digambar sebagai SVG supaya selalu ikut skala medali dan tidak pernah keluar lingkaran,
                      berapa pun panjang angkanya. */}
                  {(() => {
                    const label = isAdmin ? "∞" : String(tokens);
                    return (
                      <svg
                        viewBox="0 0 100 48"
                        aria-hidden="true"
                        className="pointer-events-none h-auto w-[72%] overflow-visible"
                      >
                        <text
                          x="50"
                          y="24"
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[#F1EBDD] font-mincho font-black transition group-hover/medal:fill-[#FFF3D1] motion-reduce:transition-none"
                          style={{
                            fontSize: label.length <= 2 ? 38 : 32,
                            filter: "drop-shadow(0 0 6px rgba(217,182,109,0.45))",
                          }}
                          {...(label.length > 4 ? { textLength: 96, lengthAdjust: "spacingAndGlyphs" } : {})}
                        >
                          {label}
                        </text>
                      </svg>
                    );
                  })()}
                </button>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B8860B]/40 bg-[#121110]/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D9B66D] backdrop-blur-sm">
                <Coins size={11} aria-hidden="true" /> token
              </span>
              {/* Toggle jumlah panggilan + opsi lewati animasi, tepat di bawah medali */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div
                  role="group"
                  aria-label="Jumlah panggilan"
                  className="inline-flex items-center gap-0.5 rounded-full border border-[#B8860B]/40 bg-[#121110]/70 p-0.5 backdrop-blur-sm"
                >
                  {PULL_COUNTS.map((count) => {
                    const active = pullCount === count;
                    const short = !isAdmin && tokens < count;
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setPullCount(count);
                          saveFudeProfile({ gachaPullCount: count });
                        }}
                        disabled={phase !== "idle" || rolling}
                        className={
                          "min-w-11 rounded-full px-3 py-1 text-[11px] font-black leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B66D] disabled:opacity-60 motion-reduce:transition-none " +
                          (active
                            ? "bg-gradient-to-br from-[#FFE9A8] via-[#E7C271] to-[#B8860B] text-[#1A1206] shadow-[0_6px_18px_-8px_rgba(184,134,11,0.9)]"
                            : "text-[#D9B66D] hover:bg-[#B8860B]/15") +
                          (short && !active ? " opacity-60" : "")
                        }
                      >
                        {count}x
                      </button>
                    );
                  })}
                </div>
                <OptionSwitch
                  checked={skipAll}
                  onChange={toggleSkipAll}
                  disabled={phase !== "idle" || rolling}
                  icon={<FastForward size={14} className={skipAll ? "fill-current" : ""} aria-hidden="true" />}
                  label="Lewati animasi"
                />
              </div>
              <span className="text-[10px] font-semibold text-[#B5B0A7]" role={rolling ? "status" : undefined}>
                {phase !== "idle" || rolling
                  ? "Memanggil…"
                  : isAdmin
                    ? `Panggil ${pullCount}x · Gratis (admin)`
                    : `Panggil ${pullCount}x · ${pullCount} token`}
              </span>
              {isAdmin && (
                <span className="rounded-full border border-[#B8860B]/40 bg-[#B8860B]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#D9B66D]">
                  Admin · token tak terbatas
                </span>
              )}
            </div>
            </>
            )}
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
        </section>
      </GachaCardFx>

      {/* Portal ke <body>: lepas dari stacking context halaman, jadi menutup BottomNav juga */}
      {overlay && typeof document !== "undefined" ? createPortal(overlay, document.body) : null}
    </>
  );
}