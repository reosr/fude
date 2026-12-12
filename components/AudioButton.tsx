"use client";

import { Square, Volume2 } from "lucide-react";


type AudioButtonProps = {
  onClick: () => void;
  /** true saat audio sedang diputar: ikon berubah jadi stop. */
  playing?: boolean;
  ariaLabel: string;
  /** "icon" = tombol bulat kecil (daftar kalimat). "pill" = tombol lebar dengan teks. */
  variant?: "icon" | "pill";
  /** Hanya untuk varian pill. */
  tone?: "red" | "gold";
  label?: string;
  playingLabel?: string;
  className?: string;
  disabled?: boolean;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93438] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171615]";

export default function AudioButton({
  onClick,
  playing = false,
  ariaLabel,
  variant = "icon",
  tone = "red",
  label = "Dengar",
  playingLabel = "Hentikan",
  className = "",
  disabled = false,
}: AudioButtonProps) {
  if (variant === "pill") {
    const idle =
      tone === "gold"
        ? "bg-[#B8860B] text-white shadow-lg shadow-[#B8860B]/20 hover:bg-[#9A7009]"
        : "bg-[#C93438] text-white shadow-lg shadow-[#C93438]/20 hover:bg-[#B02A2E]";
    const active = "bg-[#33312E] text-[#EAE6DD] shadow-none";

    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        aria-pressed={playing}
        disabled={disabled}
        className={
          "inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-bold transition-all active:scale-95 " +
          focusRing +
          " " +
          (playing ? active : idle) +
          " " +
          className
        }
      >
        {playing ? <Square size={16} fill="currentColor" /> : <Volume2 size={20} />}
        {playing ? playingLabel : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={playing}
      disabled={disabled}
      title={playing ? playingLabel : label}
      className={
        "relative inline-flex h-10 w-10 md:h-9 md:w-9 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-35 " +
        focusRing +
        " " +
        (playing
          ? "bg-[#C93438]/15 text-[#F06A6E]"
          : "bg-[#B8860B]/10 text-[#D9B66D] md:bg-transparent md:text-[#A3A099] md:hover:bg-[#262523] md:hover:text-[#EAE6DD]") +
        " " +
        className
      }
    >
      {playing && (
        <span
          aria-hidden
          className="absolute inset-0 animate-ping rounded-full bg-[#C93438]/20"
        />
      )}
      <span className="relative">
        {playing ? <Square size={14} fill="currentColor" /> : <Volume2 size={17} />}
      </span>
    </button>
  );
}
