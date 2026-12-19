"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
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

.gx-instant :is(.gx-emblem, .gx-kanji, .gx-star, .gx-wipe, .gx-band, .gx-rise, .gx-shine) {
  animation-delay: 0s !important;
  animation-duration: .01s !important;
}

@media (prefers-reduced-motion: reduce) {
  .gx-shake, .gx-impact, .gx-backdrop, .gx-emblem, .gx-kanji, .gx-star, .gx-wipe,
  .gx-band, .gx-rise, .gx-shine, .gx-pulse, .gx-sway, .gx-tilt, .gx-holo, .gx-glare { animation: none !important; }
  .gx-kanji { opacity: .13; }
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

  const overlay =
    phase !== "idle" && fx && reward ? (
      <div
        data-gacha-portal
        className={
          "gx-backdrop fixed inset-0 z-[9999] overflow-hidden bg-[#06070D]/92 backdrop-blur-xl " +
          (phase === "summary" ? "" : "cursor-pointer")
        }
        onClick={handleSkip}
        role="dialog"
        aria-modal="true"
        aria-label="Hasil gacha"
      >
        {phase === "summary" ? (
          <div className="gx-rise absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 p-4">
            <div className="text-center">
              <p className="text-[11px] font-black tracking-[0.45em] text-[#E8D19C]">HASIL GACHA {rewards.length}x</p>
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-black tracking-[0.18em]">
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
                <p className="mt-1 text-xs font-medium tracking-[0.2em] text-[#B6A98E]">
                  {devMode ? `+${summaryXp} XP (simulasi, tidak diberikan)` : `+${summaryXp} XP`}
                </p>
              )}
            </div>

            {/* Flex + justify-center: 1 hadiah tampil di tengah, 10 hadiah tersusun 5 per baris */}
            <div className="flex max-h-[68svh] w-[min(94vw,772px)] flex-wrap justify-center gap-2 overflow-y-auto p-1">
              {summaryItems.map((item, index) => {
                const rfx = RARITY_FX[item.rarity];
                return (
                  <div
                    key={`${item.id}-${index}`}
                    className="gx-rise relative flex min-h-48 w-[calc(50%-0.25rem)] flex-col items-center justify-center overflow-hidden rounded-2xl border px-2 py-3 text-center sm:w-36"
                    style={{
                      animationDelay: `${Math.min(index, 9) * 0.05}s`,
                      borderColor: `${rfx.css}88`,
                      background: `radial-gradient(circle at 50% 30%, ${rfx.css}26 0%, rgba(8,9,16,0.9) 75%)`,
                      boxShadow: `0 0 18px ${rfx.css}26`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -top-2 select-none font-mincho text-6xl font-black leading-none opacity-[0.12]"
                      style={{ color: rfx.css }}
                    >
                      {rfx.kanji}
                    </span>
                    {/* Gambar hadiah. Area dibuat lebih besar dari frame supaya aura punya ruang,
                        dan `isolate` + z-0 menahan aura di belakang teks di bawahnya. */}
                    <div className="relative isolate z-0 flex h-28 w-full shrink-0 items-center justify-center">
                      {item.kind === "frame" ? (
                        <div className="relative aspect-square h-[54%]">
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
                        <div className="relative aspect-square h-[80%]">
                          <XpScrollArt size={item.size} xp={item.xp} />
                        </div>
                      )}
                    </div>
                    <span className="relative z-10 mt-1 text-[10px] leading-none" style={{ color: rfx.css }}>
                      {"★".repeat(rfx.stars)}
                    </span>
                    <span className="relative z-10 mt-1 text-[9px] font-black tracking-[0.3em]" style={{ color: rfx.css }}>
                      {rfx.label}
                    </span>
                    <span className="relative z-10 mt-1.5 font-mincho text-[12px] font-semibold leading-tight text-[#F3E7C8]">
                      {item.name}
                    </span>
                    {item.kind === "xp-scroll" && (
                      <span className="relative mt-0.5 text-[11px] text-[#B6A98E]">+{item.xp} XP</span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={closeReward}
              autoFocus
              className="min-h-11 min-w-44 rounded-full border border-[#D6B66F]/65 bg-gradient-to-b from-[#9E7B3B] to-[#63491F] px-8 py-2.5 text-xs font-black tracking-[0.22em] text-[#FFF8E8] shadow-[0_0_28px_rgba(202,164,91,0.26)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
            >
              SELESAI
            </button>
          </div>
        ) : (
        <>
        {/* Wrapper yang bergetar (charging) / menghentak (reveal) */}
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
          {/* Kabut warna rarity di bawah efek WebGL */}
          <div
            aria-hidden="true"
            className="gx-backdrop pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 70% 55% at 50% 40%, ${fx.css}30 0%, transparent 70%), radial-gradient(ellipse 90% 40% at 50% 105%, ${fx.css}26 0%, transparent 70%)`,
            }}
          />
          {/* Satu kanvas untuk charging + burst, tidak di-remount saat ganti fase */}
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
          {/* Vignette: tepi layar digelapkan supaya fokus ke item */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse 75% 70% at 50% 42%, transparent 55%, rgba(2,3,8,0.7) 100%)" }}
          />

          <div className="absolute left-1/2 top-[41%] z-10 -translate-x-1/2 -translate-y-1/2">
            {/* Stage item: pusat efek WebGL */}
            <div ref={anchorRef} className="gx-stage relative flex items-center justify-center">
              {revealing && (
                <>
                  <span
                    aria-hidden="true"
                    className="gx-kanji pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-mincho font-black leading-none"
                    style={{
                      color: fx.css,
                      fontSize: reward.rarity === "legendary" ? "min(78vw, 66svh)" : "min(96vw, 80svh)",
                    }}
                  >
                    {fx.kanji}
                  </span>

                  <div className="gx-emblem relative z-10 flex h-full w-full items-center justify-center">
                   <div className="gx-sway flex h-full w-full items-center justify-center">
                    <div className="gx-tilt relative flex h-full w-full items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute inset-[6%] rounded-full border"
                      style={{
                        borderColor: `${fx.css}55`,
                        background: `radial-gradient(circle, ${fx.css}26 0%, rgba(8,9,16,0.88) 68%)`,
                        boxShadow: `0 0 60px ${fx.css}40, inset 0 0 40px ${fx.css}20`,
                      }}
                    />
                    {isFrame ? (
                      <div className="relative h-[72%] w-[72%]">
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
                      <div className="relative h-[88%] w-[88%]">
                        <XpScrollArt size={reward.size} xp={reward.xp} />
                      </div>
                    )}
                    {isFrame && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full"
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

            {/* Teks di bawah item */}
            <div className="absolute left-1/2 top-full mt-5 w-[min(92vw,480px)] -translate-x-1/2 text-center">
              {phase === "charging" && (
                <p className="gx-pulse text-sm font-black tracking-[0.45em] text-[#E8D19C]">MEMANGGIL...</p>
              )}

              {revealing && (
                <>
                  <div className="flex items-center justify-center gap-1.5" aria-label={`${fx.stars} bintang`}>
                    {Array.from({ length: fx.stars }).map((_, i) => (
                      <span
                        key={i}
                        className="gx-star text-xl leading-none"
                        style={{
                          color: fx.css,
                          animationDelay: `${0.9 + i * 0.11}s`,
                          textShadow: `0 0 12px ${fx.css}`,
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>

                  <p
                    className="gx-rise mt-2 text-[11px] font-black tracking-[0.5em]"
                    style={{ color: fx.css, animationDelay: "1.2s" }}
                  >
                    {fx.label}
                  </p>

                  <div className="relative mt-2">
                    <div
                      aria-hidden="true"
                      className="gx-band absolute inset-x-[-18%] inset-y-[-8px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${fx.css}33 28%, ${fx.css}33 72%, transparent)`,
                      }}
                    />
                    <h2 className="gx-title gx-wipe relative overflow-hidden bg-gradient-to-b from-[#FFF8E6] via-[#E9D3A1] to-[#B58B45] bg-clip-text font-black uppercase tracking-[0.2em] text-transparent drop-shadow-[0_0_24px_rgba(239,205,132,0.42)]">
                      {isFrame ? "AURA FRAME" : "XP SCROLL"}
                      <span
                        aria-hidden="true"
                        className="gx-shine absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                      />
                    </h2>
                  </div>

                  <p
                    className="gx-name gx-rise mt-3 font-mincho font-semibold tracking-[0.14em] text-[#F3E7C8]"
                    style={{ animationDelay: "1.75s" }}
                  >
                    {reward.name}
                  </p>
                  {!isFrame && (
                    <p
                      className="gx-rise mt-0.5 text-sm font-medium tracking-[0.2em] text-[#B6A98E]"
                      style={{ animationDelay: "1.95s" }}
                    >
                      +{reward.xp} XP
                    </p>
                  )}
                  <p
                    className="gx-desc gx-rise mx-auto mt-2 max-w-[360px] px-2 text-[13px] leading-snug text-[#B8B4AA]"
                    style={{ animationDelay: "2.1s" }}
                  >
                    {isFrame
                      ? `Bingkai ${reward.side === "dark" ? "Gelap" : "Cute"} berhasil diperoleh.`
                      : `XP Scroll ${reward.size === "small" ? "Kecil" : reward.size === "medium" ? "Sedang" : "Besar"} berhasil diperoleh.`}
                  </p>

                  <button
                    ref={buttonRef}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      closeReward();
                    }}
                    disabled={!ready}
                    className="gx-rise mt-5 min-h-11 min-w-44 rounded-full border border-[#D6B66F]/65 bg-gradient-to-b from-[#9E7B3B] to-[#63491F] px-8 py-2.5 text-xs font-black tracking-[0.22em] text-[#FFF8E8] shadow-[0_0_28px_rgba(202,164,91,0.26)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E] disabled:cursor-wait disabled:opacity-0"
                    style={{ animationDelay: "2.3s" }}
                  >
                    LANJUTKAN
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {queue.length > 1 && (
          <>
            <p className="pointer-events-none absolute inset-x-0 top-5 z-20 text-center text-[11px] font-black tracking-[0.3em] text-white/50">
              {revealIndex + 1} / {queue.length}
            </p>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                grantRewards();
                setPhase("summary");
              }}
              className="absolute right-4 top-4 z-30 rounded-full border border-white/25 bg-black/30 px-3 py-1.5 text-[10px] font-black tracking-[0.2em] text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D88E]"
            >
              LEWATI KE HASIL
            </button>
          </>
        )}

        {/* Petunjuk kecil, di luar wrapper yang bergetar supaya tidak ikut goyang */}
        <p className="pointer-events-none absolute inset-x-0 bottom-5 z-20 text-center text-[10px] font-bold tracking-[0.3em] text-white/35">
          {phase === "reveal" && ready ? "KETUK LAYAR UNTUK LANJUT" : "KETUK LAYAR UNTUK MELEWATI ANIMASI"}
        </p>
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