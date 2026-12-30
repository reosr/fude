"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";

const SEEN_KEY = "fude_ai_notice_seen";

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* abaikan */
  }
}

const NOTICE_CSS = `
@keyframes fai-backdrop { from { opacity: 0; } to { opacity: 1; } }
@keyframes fai-pop {
  0%   { opacity: 0; transform: translateY(22px) scale(0.9); }
  60%  { opacity: 1; transform: translateY(-3px) scale(1.015); }
  100% { opacity: 1; transform: none; }
}
@keyframes fai-sheet { from { transform: translateY(100%); } to { transform: none; } }
@keyframes fai-rise {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: none; }
}
@keyframes fai-halo {
  0%   { opacity: 0.55; transform: scale(0.82); }
  70%  { opacity: 0; transform: scale(1.55); }
  100% { opacity: 0; transform: scale(1.55); }
}
@keyframes fai-badge {
  0%, 100% { transform: translateY(0) rotate(-3deg); }
  50%      { transform: translateY(-4px) rotate(3deg); }
}
@keyframes fai-bar {
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
@keyframes fai-shine {
  0%, 55% { transform: translateX(-140%) skewX(-18deg); }
  100%    { transform: translateX(320%) skewX(-18deg); }
}
.fai-backdrop { animation: fai-backdrop 0.22s ease-out both; }
.fai-panel { animation: fai-sheet 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (min-width: 640px) {
  .fai-panel { animation-name: fai-pop; animation-duration: 0.5s; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
}
.fai-rise {
  animation: fai-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 60ms + 110ms);
}
.fai-halo {
  animation: fai-halo 2.4s ease-out infinite;
}
.fai-halo-2 { animation-delay: 1.2s; }
.fai-badge { animation: fai-badge 2.8s ease-in-out infinite; }
.fai-bar {
  background-size: 200% 100%;
  animation: fai-bar 3.2s linear infinite;
}
.fai-shine { animation: fai-shine 3.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .fai-backdrop, .fai-panel, .fai-rise, .fai-halo, .fai-badge, .fai-bar, .fai-shine { animation: none; }
  .fai-shine { display: none; }
}
`;

// Pemberitahuan sekali tampil: materi belajar dirangkum dengan bantuan AI
// dan bisa saja ada kesalahan.
export default function AiNotice() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  useBodyScrollLock(visible);

  const isAdmin = pathname === "/admin" || (pathname?.startsWith("/admin/") ?? false);

  useEffect(() => {
    if (isAdmin) return;
    try {
      if (window.localStorage.getItem(SEEN_KEY) === "1") return;
    } catch {
      /* localStorage tidak tersedia: tetap tampilkan */
    }
    const timer = window.setTimeout(() => setVisible(true), 600);
    return () => window.clearTimeout(timer);
  }, [isAdmin]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        markSeen();
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible || typeof document === "undefined") return null;

  const close = () => {
    markSeen();
    setVisible(false);
  };

  return createPortal(
    <div
      className="fai-backdrop fixed inset-0 z-[200] flex items-end justify-center bg-[#090B0E]/80 backdrop-blur-md sm:items-center sm:p-5"
      onClick={close}
    >
      <style>{NOTICE_CSS}</style>

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="fude-ai-notice-title"
        onClick={(event) => event.stopPropagation()}
        className="fai-panel relative flex max-h-[94dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-[rgb(var(--fp-gold)/0.5)] bg-[rgb(var(--fp-card))] px-5 pb-5 pt-4 shadow-[0_-12px_60px_rgba(0,0,0,0.6),0_-6px_40px_rgb(var(--fp-gold)/0.22),inset_0_1px_0_rgb(255_255_255/0.08)] sm:rounded-[28px] sm:border-b sm:px-6 sm:pb-6 sm:shadow-[0_28px_90px_rgba(0,0,0,0.7),0_0_50px_rgb(var(--fp-gold)/0.25),inset_0_1px_0_rgb(255_255_255/0.08)]"
      >
        {/* strip aksen berkilau di atas kartu */}
        <span
          aria-hidden="true"
          className="fai-bar pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,rgb(var(--fp-gold)),rgb(var(--fp-gold-bright)),rgb(var(--fp-accent)),rgb(var(--fp-gold-bright)),rgb(var(--fp-gold)))]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(110%_55%_at_50%_0%,rgb(var(--fp-gold)/0.22),transparent_62%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(80%_45%_at_50%_100%,rgb(var(--fp-accent)/0.14),transparent_70%)]" />
          <span
            className="font-mincho absolute -right-4 top-8 select-none text-[140px] leading-none text-[rgb(var(--fp-gold)/0.05)]"
            style={{ writingMode: "vertical-rl" }}
          >
            注
          </span>
        </div>

        <span
          aria-hidden="true"
          className="relative mx-auto mt-1 h-1 w-10 shrink-0 rounded-full bg-[rgb(var(--fp-line)/0.18)] sm:hidden"
        />

        <div className="relative flex flex-col items-center pt-3 sm:pt-2">
          <div className="fai-rise relative grid h-24 w-24 place-items-center">
            <span
              aria-hidden="true"
              className="fai-halo absolute inset-2 rounded-full border-2 border-[rgb(var(--fp-gold)/0.6)]"
            />
            <span
              aria-hidden="true"
              className="fai-halo fai-halo-2 absolute inset-2 rounded-full border-2 border-[rgb(var(--fp-accent)/0.55)]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-4 rounded-full bg-[radial-gradient(circle,rgb(var(--fp-gold)/0.45),transparent_70%)] blur-md"
            />
            <span className="fai-badge font-mincho relative grid h-16 w-16 place-items-center rounded-2xl border border-[rgb(var(--fp-gold-bright)/0.7)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.95)] via-[rgb(var(--fp-gold-bright)/0.9)] to-[rgb(var(--fp-accent)/0.9)] text-3xl font-bold leading-none text-[#1b1406] shadow-[0_10px_28px_rgb(var(--fp-gold)/0.45),inset_0_1px_0_rgb(255_255_255/0.45)]">
              注
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 grid h-6 w-6 place-items-center rounded-full border-2 border-[rgb(var(--fp-card))] bg-[rgb(var(--fp-accent))] text-sm font-black leading-none text-white shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
            >
              !
            </span>
          </div>

          <span
            className="fai-rise mt-2 rounded-full border border-[rgb(var(--fp-gold)/0.45)] bg-[rgb(var(--fp-gold)/0.14)] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold-bright))]"
            style={{ "--i": 1 } as CSSProperties}
          >
            Pemberitahuan
          </span>

          <h2
            id="fude-ai-notice-title"
            className="fai-rise mt-2.5 text-center text-2xl font-black leading-tight text-[rgb(var(--fp-text))]"
            style={{ "--i": 2 } as CSSProperties}
          >
            Materi Belajar dari{" "}
            <span className="text-[rgb(var(--fp-gold-bright))]">AI</span>
          </h2>

          <p
            className="fai-rise mt-2 text-center text-sm leading-6 text-[rgb(var(--fp-text))]"
            style={{ "--i": 3 } as CSSProperties}
          >
            Materi belajar di Fude dirangkum dengan bantuan AI.
          </p>

          <div
            className="fai-rise mt-3 flex w-full items-start gap-2.5 rounded-2xl border border-[rgb(var(--fp-accent)/0.5)] bg-[rgb(var(--fp-accent)/0.14)] px-3.5 py-3 text-left"
            style={{ "--i": 4 } as CSSProperties}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="mt-0.5 h-5 w-5 shrink-0 text-[rgb(var(--fp-accent))]"
            >
              <path
                d="M12 3.2 22 20H2L12 3.2Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M12 9.5v5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="17" r="1.2" fill="currentColor" />
            </svg>
            <p className="text-sm leading-5 text-[rgb(var(--fp-text))]">
              <strong className="font-extrabold text-[rgb(var(--fp-gold-bright))]">
                Bisa saja ada kesalahan
              </strong>
              , misalnya pada terjemahan, contoh kalimat, atau penjelasan tata
              bahasa.
            </p>
          </div>

          <p
            className="fai-rise mt-2.5 text-center text-xs leading-5 text-[rgb(var(--fp-muted))]"
            style={{ "--i": 5 } as CSSProperties}
          >
            Cek kembali ke sumber lain bila ragu.
          </p>

          <button
            type="button"
            onClick={close}
            autoFocus
            className="fai-rise relative mt-5 w-full overflow-hidden rounded-2xl bg-[linear-gradient(90deg,rgb(var(--fp-gold)),rgb(var(--fp-gold-bright)),rgb(var(--fp-accent)),rgb(var(--fp-gold-bright)),rgb(var(--fp-gold)))] bg-[length:200%_100%] py-3.5 text-sm font-extrabold tracking-wide text-[#1b1406] shadow-[0_8px_26px_rgb(var(--fp-gold)/0.4),inset_0_1px_0_rgb(255_255_255/0.5)] transition duration-200 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--fp-gold-bright))] active:scale-[0.985]"
            style={{ "--i": 6 } as CSSProperties}
          >
            <span
              aria-hidden="true"
              className="fai-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)]"
            />
            <span className="relative">Mengerti</span>
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}
