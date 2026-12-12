"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { XP_UPDATED_EVENT, getFudeXp, getLevelInfo } from "@/lib/gamification";

type XpRingProps = {
  /** Ukuran total avatar (px). Cincin berada DI DALAM ukuran ini, foto mengecil sedikit. */
  size: number;
  /** Tampilkan chip level kecil di bawah foto. Hanya muncul jika size >= 44. Default: mati. */
  showLevel?: boolean;
  children: ReactNode;
};

function subscribeXp(onChange: () => void) {
  window.addEventListener(XP_UPDATED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(XP_UPDATED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerXp = () => 0;

const GOLD = "var(--fp-gold-bright, 217 182 109)";

/**
 * Cincin EXP tipis yang menyala di sekeliling foto profil.
 * Terisi sesuai progres menuju level berikutnya. Seluruh cincin digambar di dalam
 * ukuran avatar (foto diperkecil sedikit), sehingga tidak terpotong oleh wadah
 * yang memakai overflow-hidden dan tidak mengubah tata letak.
 */
export default function XpRing({ size, showLevel = false, children }: XpRingProps) {
  const xp = useSyncExternalStore(subscribeXp, getFudeXp, getServerXp);
  const info = getLevelInfo(xp);

  const [boost, setBoost] = useState(false);
  const boostTimerRef = useRef<number | null>(null);
  const gradientId = "xpring" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const handleGain = () => {
      setBoost(true);
      if (boostTimerRef.current !== null) window.clearTimeout(boostTimerRef.current);
      boostTimerRef.current = window.setTimeout(() => {
        setBoost(false);
        boostTimerRef.current = null;
      }, 1400);
    };

    window.addEventListener(XP_UPDATED_EVENT, handleGain);
    return () => {
      window.removeEventListener(XP_UPDATED_EVENT, handleGain);
      if (boostTimerRef.current !== null) window.clearTimeout(boostTimerRef.current);
    };
  }, []);

  const stroke = Math.max(2.5, size * 0.045);
  // Ruang yang dipakai cincin + celah kecil; foto diperkecil sebesar ini.
  const inset = Math.ceil(stroke + 2);
  const photoScale = Math.max(0.5, (size - inset * 2) / size);

  const center = size / 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  // Progres kecil tetap diberi busur minimal agar ada cahaya yang terlihat.
  const progress = info.progressPercent;
  const visible = progress <= 0 ? 0 : Math.max(progress, 5);
  const dashOffset = circumference * (1 - visible / 100);

  const arc =
    visible > 0 ? (
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform={`rotate(-90 ${center} ${center})`}
        style={{ transition: "stroke-dashoffset 900ms ease-out" }}
      />
    ) : null;

  const showChip = showLevel && size >= 44;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      title={`Level ${info.level} · ${info.currentExp}/${info.requiredExp} EXP`}
    >
      {/* Foto, diperkecil sedikit agar cincin muat di dalam ukuran avatar */}
      <div
        className="absolute inset-0"
        style={{
          transform: `scale(${photoScale})`,
          transformOrigin: "center",
        }}
      >
        {children}
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          filter: boost ? "brightness(1.35)" : "none",
          transition: "filter 500ms ease-out",
        }}
      >
        {/* Lapisan cahaya (blur) di belakang busur utama */}
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 blur-[3px] motion-safe:animate-pulse"
          style={{ opacity: boost ? 1 : 0.8, transition: "opacity 500ms ease-out" }}
        >
          {arc}
        </svg>

        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: "rgb(var(--fp-gold-soft, 208 167 79))" }} />
              <stop offset="100%" style={{ stopColor: "rgb(var(--fp-gold-pale, 231 210 161))" }} />
            </linearGradient>
          </defs>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`rgb(${GOLD} / 0.3)`}
            strokeWidth={stroke}
          />
          {arc}
        </svg>

        {showChip && (
          <span
            className="absolute left-1/2 -translate-x-1/2 rounded-full px-1.5 text-[8px] font-black leading-[12px] tabular-nums"
            style={{
              bottom: 0,
              background: "rgb(var(--fp-bg, 18 17 16) / 0.92)",
              color: `rgb(${GOLD})`,
              border: `1px solid rgb(${GOLD} / 0.7)`,
            }}
          >
            LV {info.level}
          </span>
        )}
      </div>
    </div>
  );
}