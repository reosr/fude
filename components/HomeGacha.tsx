"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { Coins, FastForward, Gift } from "lucide-react";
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
        <text
          x="50"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="54"
          fill="#E9D3A1"
          className="font-mincho"
          fontWeight="700"
        >
          {glyph}
        </text>
      </svg>
    </div>
  );
}

/**
 * Animasi khusus gacha. Sengaja terpisah dari animasi unlock naik level (UNLOCK_CSS):
 * emblem "menghantam" layar dari depan, bintang muncul satu per satu, judul tersapu
 * seperti goresan kuas, dan layar bergetar sesuai rarity.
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
  0%   { transform: scale(1.06) translate(0, 0); }
  12%  { transform: scale(1.03) translate(calc(var(--gx-impact, 8) * -1px), calc(var(--gx-impact, 8) * .6px)); }
  26%  { transform: scale(1.04) translate(calc(var(--gx-impact, 8) * .9px), calc(var(--gx-impact, 8) * -.8px)); }
  42%  { transform: scale(1.01) translate(calc(var(--gx-impact, 8) * -.5px), calc(var(--gx-impact, 8) * .5px)); }
  62%  { transform: scale(1) translate(calc(var(--gx-impact, 8) * .25px), calc(var(--gx-impact, 8) * -.2px)); }
  100% { transform: scale(1) translate(0, 0); }
}
.gx-impact { animation: gx-impact .75s ease-out both; }

@keyframes gx-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
.gx-backdrop { animation: gx-backdrop-in .35s ease-out both; }

@keyframes gx-slam {
  0%   { opacity: 0; transform: scale(2.6); filter: blur(14px) brightness(3); }
  38%  { opacity: 1; transform: scale(.88); filter: blur(0) brightness(1.8); }
  55%  { transform: scale(1.07); filter: brightness(1.3); }
  72%  { transform: scale(.98); }
  100% { opacity: 1; transform: scale(1); filter: brightness(1); }
}
.gx-emblem { animation: gx-slam 1.05s cubic-bezier(.2, .9, .2, 1) .12s both; }

@keyframes gx-kanji-in {
  0%   { opacity: 0; transform: scale(1.5); }
  100% { opacity: .13; transform: scale(1); }
}
.gx-kanji { animation: gx-kanji-in 1.5s cubic-bezier(.16, .9, .25, 1) .2s both; }

@keyframes gx-star-pop {
  0%   { opacity: 0; transform: scale(0) rotate(-90deg); }
  60%  { opacity: 1; transform: scale(1.6) rotate(10deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
.gx-star { display: inline-block; animation: gx-star-pop .5s cubic-bezier(.2, .9, .3, 1.2) both; }

@keyframes gx-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.gx-rays { animation: gx-spin 26s linear infinite; }
.gx-charge-ring {
  background: conic-gradient(var(--gx-c, #E9D3A1) calc(var(--gx-amp, 0) * 360deg), rgba(255,255,255,.08) 0);
  box-shadow: 0 0 28px color-mix(in srgb, var(--gx-c, #E9D3A1) 45%, transparent);
}
@keyframes gx-chip-in {
  0% { opacity: 0; transform: translateY(10px) scale(.9); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.gx-chip { animation: gx-chip-in .55s cubic-bezier(.2, .9, .2, 1) both; }

@keyframes gx-wipe {
  0%   { clip-path: inset(0 100% 0 0); opacity: 0; filter: blur(6px); }
  30%  { opacity: 1; }
  100% { clip-path: inset(0 0 0 0); opacity: 1; filter: blur(0); }
}
.gx-wipe { animation: gx-wipe .8s cubic-bezier(.16, .9, .25, 1) 1.35s both; }

@keyframes gx-band-in { from { transform: scaleX(0); opacity: 0; } to { transform: scaleX(1); opacity: 1; } }
.gx-band { animation: gx-band-in .9s cubic-bezier(.16, .9, .25, 1) 1.25s both; transform-origin: center; }

@keyframes gx-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
.gx-rise { animation: gx-rise .55s ease-out both; }

@keyframes gx-shine { from { transform: translateX(-180%) skewX(-24deg); } to { transform: translateX(460%) skewX(-24deg); } }
.gx-shine { animation: gx-shine 1.2s ease-in-out 2.1s both; }

@keyframes gx-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
.gx-pulse { animation: gx-pulse 1s ease-in-out infinite; }

.gx-stage { width: min(78vw, 420px, 38svh); height: min(78vw, 420px, 38svh); }
.gx-title { font-size: clamp(1.5rem, min(8vw, 4.6svh), 2.75rem); line-height: 1; }
.gx-name { font-size: clamp(1.1rem, min(5.4vw, 3svh), 1.7rem); }
@media (max-height: 760px) { .gx-desc { display: none; } }

/* Klik layar saat reveal: lompat ke keadaan akhir animasi (semua penundaan dihapus). */
/* Bingkai 3D yang bergerak sendiri: mengorbit pelan, melayang, kilau holografik berputar dan menyapu. */
@property --gx-hn { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes gx-hn-spin { from { --gx-hn: 0; } to { --gx-hn: 1; } }
@keyframes gx-orbit {
  0%, 100% { transform: perspective(900px) rotateY(0deg) rotateX(0deg); }
  25% { transform: perspective(900px) rotateY(16deg) rotateX(-5deg); }
  75% { transform: perspective(900px) rotateY(-16deg) rotateX(5deg); }
}
@keyframes gx-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5%); } }
@keyframes gx-glare-sweep { 0% { background-position: 130% 0; } 55%, 100% { background-position: -30% 0; } }
.gx-sway { animation: gx-orbit 7s ease-in-out 1.3s infinite; }
.gx-tilt { animation: gx-float 3.6s ease-in-out infinite; }
.gx-holo {
  background: conic-gradient(from calc(var(--gx-hn) * 360deg), #ff6ec7, #ffd86e, #6effc9, #6eb8ff, #c77dff, #ff6ec7);
  mix-blend-mode: overlay;
  animation: gx-hn-spin 8s linear infinite;
}
.gx-glare {
  background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%);
  background-size: 300% 100%;
  mix-blend-mode: screen;
  animation: gx-glare-sweep 3.4s ease-in-out 1.6s infinite;
}

.gx-instant :is(.gx-emblem, .gx-kanji, .gx-star, .gx-wipe, .gx-band, .gx-rise, .gx-shine, .gx-chip) {
  animation-delay: 0s !important;
  animation-duration: .01s !important;
}

@media (prefers-reduced-motion: reduce) {
  .gx-shake, .gx-impact, .gx-backdrop, .gx-emblem, .gx-kanji, .gx-star, .gx-wipe,
  .gx-band, .gx-rise, .gx-shine, .gx-pulse, .gx-sway, .gx-tilt, .gx-holo, .gx-glare,
  .gx-rays, .gx-chip { animation: none !important; }
  .gx-kanji { opacity: .13; }
}

/* ====== Rombak total: Celestial Seal Theater ====== */
@keyframes gx-fade-in { from { opacity: 0; } to { opacity: 1; } }
.gx-fade { animation: gx-fade-in .35s ease-out both; }
@keyframes gx-seal-slam {
  0% { opacity: 0; transform: scale(2.4) rotate(-20deg); filter: blur(10px); }
  55% { opacity: 1; transform: scale(.92) rotate(-8deg); filter: blur(0); }
  75% { transform: scale(1.06) rotate(-8deg); }
  100% { opacity: 1; transform: scale(1) rotate(-8deg); filter: none; }
}
.gx-seal { animation: gx-seal-slam .8s cubic-bezier(.2, .9, .2, 1) .15s both; }
@keyframes gx-item-in {
  0% { opacity: 0; transform: scale(1.5); filter: blur(16px) brightness(2.5); }
  40% { opacity: 1; transform: scale(.92); filter: blur(0) brightness(1.5); }
  60% { transform: scale(1.05); }
  100% { opacity: 1; transform: scale(1); filter: none; }
}
.gx-item-in { animation: gx-item-in 1s cubic-bezier(.2, .9, .2, 1) both; }
@keyframes gx-sheet-up { from { transform: translateY(105%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.gx-sheet { animation: gx-sheet-up .65s cubic-bezier(.16, .9, .25, 1) both; }
@keyframes gx-orbit-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.gx-orbit-a { animation: gx-orbit-spin 18s linear infinite; }
.gx-orbit-b { animation: gx-orbit-spin 11s linear infinite reverse; }
@keyframes gx-cta-sheen { 0% { transform: translateX(-120%); } 55%, 100% { transform: translateX(120%); } }
.gx-cta-sheen {
  background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.7) 50%, transparent 65%);
  animation: gx-cta-sheen 2.8s ease-in-out 2.3s infinite;
}
@keyframes gx-breathe { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
.gx-breathe { animation: gx-breathe 2.4s ease-in-out infinite; }
.gx-instant :is(.gx-fade, .gx-seal, .gx-item-in) { animation-delay: 0s !important; animation-duration: .01s !important; }
@media (prefers-reduced-motion: reduce) {
  .gx-fade, .gx-seal, .gx-item-in, .gx-orbit-a, .gx-orbit-b, .gx-cta-sheen, .gx-breathe {
    animation: none !important;
  }
  .gx-kanji { opacity: 1 !important; }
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
    } catch {
      // Penyimpanan browser tidak tersedia: animasi tetap menyala.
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

  // Tombol LANJUTKAN aktif sesudah sekuens reveal selesai (rarity tinggi = lebih lama).
  useEffect(() => {
    setReady(false);
    if (phase !== "reveal" || !reward) return;
    const delay = 2500 + RARITY_FX[reward.rarity].index * 120;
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
  //   reveal (animasi)   -> lompat ke keadaan akhir reveal (tombol LANJUTKAN aktif)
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
    const timeout = window.setTimeout(
      handleBurst,
      (RARITY_FX[reward.rarity].chargeSeconds + 1.5) * 1000
    );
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
  const isFrame = reward?.kind === "frame";
  const revealing = phase === "reveal" && reward && fx;

  // Data ringkasan roll 10x: urut dari rarity tertinggi, plus hitungan per rarity dan total XP.
  const summaryItems = [...rewards].sort(
    (a, b) => RARITY_FX[b.rarity].index - RARITY_FX[a.rarity].index
  );
  const summaryCounts = summaryItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.rarity] = (acc[item.rarity] ?? 0) + 1;
    return acc;
  }, {});
  const summaryXp = rewards.reduce((sum, item) => sum + (item.kind === "xp-scroll" ? item.xp : 0), 0);

  // Parallax interaktif: posisi pointer menggerakkan item di panggung (lewat CSS var di root overlay).
  const handleOverlayPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const my = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    el.style.setProperty("--gx-mx", mx.toFixed(3));
    el.style.setProperty("--gx-my", my.toFixed(3));
  };

  const overlay =
    phase !== "idle" && fx && reward ? (
      <div
        data-gacha-portal
        onPointerMove={handleOverlayPointer}
        className={
          "gx-fade fixed inset-0 z-[9999] overflow-hidden bg-[#04050B]/95 backdrop-blur-2xl " +
          (phase === "summary" ? "" : "cursor-pointer")
        }
        onClick={handleSkip}
        role="dialog"
        aria-modal="true"
        aria-label="Hasil gacha"
      >
        {phase === "summary" ? (
          <div className="gx-rise absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 p-4">
            <div className="text-center">
              <p className="text-[10px] font-black tracking-[0.5em] text-[#E8D19C]">
                ARSIP UNDIAN · {rewards.length}×
              </p>
              <h2 className="mt-1.5 bg-gradient-to-b from-white via-[#F1E2BD] to-[#B58B45] bg-clip-text font-mincho text-3xl font-black tracking-[0.14em] text-transparent">
                HASIL GACHA
              </h2>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[10px] font-black tracking-[0.2em]">
                {Object.entries(summaryCounts).map(([rarity, n]) => {
                  const rfx = RARITY_FX[rarity as keyof typeof RARITY_FX];
                  return (
                    <span
                      key={rarity}
                      className="rounded-full border px-2.5 py-1"
                      style={{ color: rfx.css, borderColor: `${rfx.css}55`, background: `${rfx.css}14` }}
                    >
                      {rfx.label} ×{n}
                    </span>
                  );
                })}
              </p>
              {summaryXp > 0 && (
                <p className="mt-2 text-xs font-bold tracking-[0.2em] text-[#B6A98E]">
                  {devMode ? `+${summaryXp} XP (simulasi, tidak diberikan)` : `+${summaryXp} XP`}
                </p>
              )}
            </div>

            <div className="grid max-h-[56svh] w-[min(94vw,760px)] grid-cols-2 gap-2.5 overflow-y-auto p-1 sm:grid-cols-5">
              {summaryItems.map((item, index) => {
                const rfx = RARITY_FX[item.rarity];
                return (
                  <div
                    key={`${item.id}-${index}`}
                    className="gx-rise relative flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-2xl border px-2 pb-3 pt-4 text-center"
                    style={{
                      animationDelay: `${Math.min(index, 9) * 0.05}s`,
                      borderColor: `${rfx.css}55`,
                      background: `radial-gradient(circle at 50% 30%, ${rfx.css}22 0%, rgba(8,9,16,0.92) 72%)`,
                      boxShadow: `0 0 18px ${rfx.css}20`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
                      style={{ background: `linear-gradient(90deg, transparent, ${rfx.css}, transparent)` }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-25 blur-2xl"
                      style={{ background: rfx.css }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-2 top-2 rounded-md border px-1.5 py-0.5 text-[8px] font-black tracking-[0.2em]"
                      style={{ color: rfx.css, borderColor: `${rfx.css}55` }}
                    >
                      {rfx.label}
                    </span>
                    <div className="relative isolate z-0 flex h-24 w-full shrink-0 items-center justify-center">
                      {item.kind === "frame" ? (
                        <div className="relative aspect-square h-[68%]">
                          <RankFrame
                            level={1}
                            tier={item.tier}
                            side={item.side}
                            variant={item.side === "cute" ? "aura" : "ring"}
                            compact
                            still
                            className="h-full w-full"
                          >
                            <ProfilePhoto profile={profile} />
                          </RankFrame>
                        </div>
                      ) : (
                        <div className="relative aspect-square h-[78%]">
                          <XpScrollArt size={item.size} xp={item.xp} />
                        </div>
                      )}
                    </div>
                    <span className="relative z-10 mt-1 text-[10px] leading-none" style={{ color: rfx.css }}>
                      {"★".repeat(rfx.stars)}
                    </span>
                    <span className="relative z-10 mt-1.5 font-mincho text-[12px] font-semibold leading-tight text-[#F3E7C8]">
                      {item.name}
                    </span>
                    {item.kind === "xp-scroll" && (
                      <span className="relative z-10 mt-0.5 text-[11px] text-[#B6A98E]">+{item.xp} XP</span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={closeReward}
              autoFocus
              className="min-h-12 min-w-52 rounded-2xl px-8 py-2.5 text-xs font-black tracking-[0.26em] text-[#1A1206] shadow-[0_10px_34px_-10px_rgba(231,201,135,0.8)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
              style={{ background: "linear-gradient(135deg, #F3D99B, #B58B45)" }}
            >
              SELESAI
            </button>
          </div>
        ) : (
          <>
            {/* Suasana warna rarity */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 85% 60% at 50% 34%, ${fx.css}12 0%, transparent 65%), radial-gradient(ellipse 90% 45% at 50% 108%, ${fx.css}10 0%, transparent 65%)`,
              }}
            />
            {revealing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ boxShadow: `inset 0 0 ${140 + fx.index * 30}px ${fx.css}30` }}
              />
            )}

            <div
              className={
                "absolute inset-0 " +
                (phase === "charging" ? "gx-shake" : "gx-impact") +
                (fastReveal ? " gx-instant" : "")
              }
              style={
                {
                  "--gx-dur": `${chargeSecs}s`,
                  "--gx-shake": fx.shake,
                  "--gx-impact": fx.impact,
                } as CSSProperties
              }
            >
              {/* Kanvas WebGL: charging + burst */}
              <GachaFxCanvas
                key={revealIndex}
                anchorRef={anchorRef}
                rarityIndex={fx.index}
                gold={fx.gold}
                lav={fx.lav}
                chargeSeconds={chargeSecs}
                onBurst={handleBurst}
                revealNow={phase === "reveal"}
                sfx={false}
              />
              {/* Vignette sinematik */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: "radial-gradient(ellipse 85% 80% at 50% 38%, transparent 58%, rgba(2,3,8,0.32) 100%)" }}
              />

              {/* Bar atas */}
              <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-4 pt-4 sm:px-7 sm:pt-6">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="relative grid h-9 w-9 place-items-center">
                    <span
                      className="absolute inset-[5px] rotate-45 rounded-[7px] border"
                      style={{ borderColor: `${fx.css}77`, background: `linear-gradient(135deg, ${fx.css}33, transparent)` }}
                    />
                    <span
                      className="relative h-2 w-2 rotate-45 rounded-[2px]"
                      style={{ background: fx.css, boxShadow: `0 0 12px ${fx.css}` }}
                    />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-[9px] font-black tracking-[0.42em] text-white/45">GACHA · ガチャ</span>
                    <span className="text-[11px] font-black tracking-[0.28em] text-[#EFE3C4]">BERANDA</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {queue.length > 1 && (
                    <span className="rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-[10px] font-black tracking-[0.26em] text-white/60 tabular-nums">
                      {String(revealIndex + 1).padStart(2, "0")}
                      <span className="px-1 text-white/25">/</span>
                      {String(queue.length).padStart(2, "0")}
                    </span>
                  )}
                  {queue.length > 1 && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        grantRewards();
                        setPhase("summary");
                      }}
                      className="rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-black tracking-[0.22em] text-white/60 transition hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
                    >
                      LEWATI
                    </button>
                  )}
                </div>
              </div>

              {/* Panggung item */}
              <div className="absolute left-1/2 top-[37%] z-10 -translate-x-1/2 -translate-y-1/2">
                <div ref={anchorRef} className="gx-stage relative flex items-center justify-center">
                  {revealing && (
                    <>
                      <div
                        aria-hidden="true"
                        className="gx-rays pointer-events-none absolute inset-[-34%]"
                        style={{
                          background: `repeating-conic-gradient(from 0deg, transparent 0deg 7deg, ${fx.css}${fx.index >= 3 ? "55" : "33"} 8deg 9.5deg, transparent 10.5deg 18deg)`,
                          maskImage: "radial-gradient(circle, transparent 22%, black 42%, transparent 72%)",
                          WebkitMaskImage: "radial-gradient(circle, transparent 22%, black 42%, transparent 72%)",
                          opacity: 0.16 + fx.index * 0.06,
                        }}
                      />
                      <div
                        className="gx-item-in relative z-10 flex h-full w-full items-center justify-center"
                        style={{
                          transform:
                            "perspective(1100px) rotateY(calc(var(--gx-mx, 0) * 12deg)) rotateX(calc(var(--gx-my, 0) * -10deg))",
                          transition: "transform .2s ease-out",
                        }}
                      >
                        <div className="gx-sway flex h-full w-full items-center justify-center">
                          <div className="gx-tilt relative flex h-full w-full items-center justify-center">
                            <div
                              aria-hidden="true"
                              className="gx-orbit-a pointer-events-none absolute inset-[1%] rounded-full border border-dashed"
                              style={{ borderColor: `${fx.css}44` }}
                            />
                            <div
                              aria-hidden="true"
                              className="gx-orbit-b pointer-events-none absolute inset-[8%]"
                              style={{
                                background: `conic-gradient(from 0deg, transparent 0deg, ${fx.css}77 40deg, transparent 90deg, transparent 180deg, ${fx.css}55 220deg, transparent 270deg, transparent 360deg)`,
                                maskImage: "radial-gradient(circle, transparent 66%, black 69%, black 71%, transparent 74%)",
                                WebkitMaskImage: "radial-gradient(circle, transparent 66%, black 69%, black 71%, transparent 74%)",
                              }}
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-[7%] rounded-full border"
                              style={{
                                borderColor: `${fx.css}55`,
                                background: `radial-gradient(circle, ${fx.css}22 0%, rgba(8,9,16,0.9) 68%)`,
                                boxShadow: `0 0 70px ${fx.css}44, inset 0 0 44px ${fx.css}22`,
                              }}
                            />
                            {isFrame ? (
                              <div className="relative h-[70%] w-[70%]">
                                <RankFrame
                                  level={1}
                                  tier={reward.tier}
                                  side={reward.side}
                                  variant={reward.side === "cute" ? "aura" : "ring"}
                                  still={false}
                                  className="h-full w-full"
                                >
                                  <ProfilePhoto profile={profile} />
                                </RankFrame>
                              </div>
                            ) : (
                              <div className="relative h-[86%] w-[86%]">
                                <XpScrollArt size={reward.size} xp={reward.xp} />
                              </div>
                            )}
                            {isFrame && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full"
                              >
                                <div className="gx-holo absolute inset-0" style={{ opacity: 0.1 + fx.index * 0.07 }} />
                                <div className="gx-glare absolute inset-0" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Tulisan hadiah (tanpa kotak) + petunjuk ketuk untuk lanjut */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] text-center">
                {phase === "charging" ? (
                  <div className="flex flex-col items-center gap-2">
                    <p className="gx-pulse text-sm font-black tracking-[0.5em] text-[#EFE3C4]/90">MEMANGGIL</p>
                    <div className="relative h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{
                          width: "calc(var(--gx-amp, 0) * 100%)",
                          background: `linear-gradient(90deg, transparent, ${fx.css})`,
                          boxShadow: `0 0 14px ${fx.css}`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[9px] font-bold tracking-[0.34em] text-white/30">
                      KETUK UNTUK MELOMPAT
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div
                      className="gx-chip text-[10px] font-black tracking-[0.5em]"
                      style={{ color: fx.css, animationDelay: "0.4s", textShadow: `0 0 18px ${fx.css}` }}
                    >
                      {fx.label}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5" aria-label={`${fx.stars} bintang`}>
                      {Array.from({ length: fx.stars }).map((_, i) => (
                        <span
                          key={i}
                          className="gx-star text-2xl leading-none"
                          style={{
                            color: fx.css,
                            animationDelay: `${0.55 + i * 0.09}s`,
                            textShadow: `0 0 14px ${fx.css}`,
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <h2
                      className="gx-name gx-wipe mt-2 overflow-hidden font-mincho font-black tracking-[0.08em] text-[#FBF1D8]"
                      style={{
                        animationDelay: "0.95s",
                        fontSize: "clamp(1.35rem, min(7vw, 4.2svh), 2.15rem)",
                        textShadow: `0 0 26px ${fx.css}88, 0 2px 18px rgba(0,0,0,0.8)`,
                      }}
                    >
                      {reward.name}
                    </h2>
                    {!isFrame && (
                      <p
                        className="gx-rise mt-1 text-sm font-bold tracking-[0.22em] text-[#C9BFA8]"
                        style={{ animationDelay: "1.2s" }}
                      >
                        +{reward.xp} XP
                      </p>
                    )}
                    <button
                      ref={buttonRef}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        closeReward();
                      }}
                      disabled={!ready}
                      className="gx-rise pointer-events-auto mt-5 text-[10px] font-black tracking-[0.4em] text-white/50 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-default disabled:text-white/30"
                      style={{ animationDelay: "1.4s" }}
                    >
                      {ready ? "KETUK UNTUK LANJUT" : "KETUK UNTUK MELEWATI"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    ) : null;

  return (
    <>
      <style>{GACHA_CSS}</style>

      <section className="rounded-3xl border border-[rgb(var(--fp-gold)/0.3)] bg-gradient-to-br from-[rgb(var(--fp-card))] via-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-card-raised))] p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
              GACHA • ガチャ
            </p>
            <h3 className="mt-1 text-xl font-black text-[rgb(var(--fp-text))]">
              Gacha Beranda
            </h3>
            <p className="mt-1 max-w-xl text-xs text-[rgb(var(--fp-muted))]">
              Roll untuk mendapatkan bingkai Gelap/Cute atau XP Scroll. 1 Token per roll.
            </p>
            {(SHOW_DEV_TOGGLE || devMode) && (
              <button
                type="button"
                role="switch"
                aria-checked={devMode}
                onClick={() => toggleDevMode(!devMode)}
                disabled={phase !== "idle"}
                className={
                  "mt-2 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-black tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60 " +
                  (devMode
                    ? "border-amber-400/60 bg-amber-400/10 text-amber-300"
                    : "border-[rgb(var(--fp-line)/0.15)] bg-[rgb(var(--fp-inset)/0.2)] text-[rgb(var(--fp-muted))] hover:border-amber-400/40")
                }
              >
                <span
                  aria-hidden="true"
                  className={"h-2 w-2 rounded-full " + (devMode ? "bg-amber-300 shadow-[0_0_8px_#FCD34D]" : "bg-[rgb(var(--fp-line)/0.3)]")}
                />
                {devMode ? "MODE SIMULASI AKTIF: roll gratis, XP tidak diberikan" : "MODE SIMULASI: MATI (tes tanpa token)"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={skipAll}
              onClick={() => toggleSkipAll(!skipAll)}
              disabled={phase !== "idle"}
              className={
                "group inline-flex select-none items-center gap-2 rounded-full border py-1.5 pl-3 pr-1.5 text-xs font-black tracking-wide transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold))] disabled:opacity-60 " +
                (skipAll
                  ? "border-[rgb(var(--fp-gold)/0.7)] bg-[rgb(var(--fp-gold)/0.16)] text-[rgb(var(--fp-gold))] shadow-[0_0_16px_rgb(var(--fp-gold)/0.2)]"
                  : "border-[rgb(var(--fp-line)/0.15)] bg-[rgb(var(--fp-inset)/0.2)] text-[rgb(var(--fp-muted))] hover:border-[rgb(var(--fp-gold)/0.4)]")
              }
            >
              <FastForward size={14} className={skipAll ? "fill-current" : ""} />
              Lewati animasi
              <span
                aria-hidden="true"
                className={
                  "relative h-5 w-9 rounded-full transition-colors " +
                  (skipAll ? "bg-[rgb(var(--fp-gold))]" : "bg-[rgb(var(--fp-line)/0.25)]")
                }
              >
                <span
                  className={
                    "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all " +
                    (skipAll ? "left-[18px]" : "left-0.5")
                  }
                />
              </span>
            </button>
            <span className="rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-inset)/0.2)] px-3 py-1.5 text-xs font-bold text-[rgb(var(--fp-muted))]">
              Token: {devMode ? "∞" : tokens}
            </span>
            {PULL_COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => handleRoll(count)}
                disabled={phase !== "idle"}
                className={
                  "group relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-black shadow-lg transition hover:scale-105 disabled:opacity-60 " +
                  (count === 1
                    ? "bg-[rgb(var(--fp-gold))] text-black"
                    : "border border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold))]")
                }
              >
                <Gift size={18} className={phase !== "idle" ? "animate-spin" : ""} />
                {phase !== "idle" ? "Rolling..." : `Gacha ${count}x`}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div
            key={notice.id}
            role="alert"
            className="gx-rise mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-xs font-bold leading-snug text-rose-200"
          >
            <Coins size={16} className="mt-px shrink-0" />
            <span className="flex-1">{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup pemberitahuan"
              className="-mr-1 shrink-0 rounded-full px-2 text-base leading-none text-rose-200/70 transition hover:text-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              ×
            </button>
          </div>
        )}
      </section>

      {/* Portal ke <body>: lepas dari stacking context halaman, jadi menutup BottomNav juga */}
      {overlay && typeof document !== "undefined" ? createPortal(overlay, document.body) : null}
    </>
  );
}