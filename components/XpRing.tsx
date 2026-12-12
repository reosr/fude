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
  /** Diameter foto (px). Cincin digambar di luar ukuran ini tanpa mengubah tata letak. */
  size: number;
  /** Tampilkan chip "LV n" di bawah foto. Hanya muncul jika size >= 44. */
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

/**
 * Cincin EXP yang menyala di sekeliling foto profil.
 * Terisi sesuai progres menuju level berikutnya, memakai warna tema aktif
 * (--fp-gold-bright -> --fp-accent) dan berdenyut sebentar setiap EXP bertambah.
 */
export default function XpRing({ size, showLevel = true, children }: XpRingProps) {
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

  const stroke = Math.max(2.5, size * 0.07);
  const pad = Math.ceil(stroke + 2);
  const box = size + pad * 2;
  const center = box / 2;
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  // Progres sangat kecil tetap diberi busur minimal agar ada cahaya yang terlihat.
  const progress = info.progressPercent;
  const visible = progress <= 0 ? 0 : Math.max(progress, 3);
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
      {children}

      <div
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          left: -pad,
          top: -pad,
          width: box,
          height: box,
          transform: boost ? "scale(1.07)" : "scale(1)",
          transition: "transform 500ms ease-out",
        }}
      >
        {/* Lapisan cahaya (blur) di belakang busur utama */}
        <svg
          width={box}
          height={box}
          viewBox={`0 0 ${box} ${box}`}
          className="absolute inset-0 blur-[4px] motion-safe:animate-pulse"
          style={{ opacity: boost ? 1 : 0.7, transition: "opacity 500ms ease-out" }}
        >
          {arc}
        </svg>

        <svg
          width={box}
          height={box}
          viewBox={`0 0 ${box} ${box}`}
          className="absolute inset-0"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: "rgb(var(--fp-gold-bright, 217 182 109))" }} />
              <stop offset="100%" style={{ stopColor: "rgb(var(--fp-accent, 201 52 56))" }} />
            </linearGradient>
          </defs>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgb(var(--fp-line, 255 255 255) / 0.14)"
            strokeWidth={stroke}
          />
          {arc}
        </svg>

        {showChip && (
          <span
            className="absolute left-1/2 -translate-x-1/2 rounded-full px-1.5 text-[9px] font-black leading-[14px] tabular-nums shadow-md"
            style={{
              bottom: -5,
              background: "rgb(var(--fp-accent, 201 52 56))",
              color: "rgb(var(--fp-on-accent, 255 255 255))",
              border: "1.5px solid rgb(var(--fp-bg, 18 17 16))",
            }}
          >
            LV {info.level}
          </span>
        )}
      </div>
    </div>
  );
}
