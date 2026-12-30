"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";

const SEEN_KEY = "fude_login_prompt_seen";

const PROMPT_CSS = `
@keyframes flp-backdrop { from { opacity: 0; } to { opacity: 1; } }
@keyframes flp-panel {
  from { opacity: 0; transform: translateY(18px) scale(0.96); }
  to   { opacity: 1; transform: none; }
}
@keyframes flp-sheet { from { transform: translateY(100%); } to { transform: none; } }
@keyframes flp-rise {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: none; }
}
@keyframes flp-glow {
  0%, 100% { opacity: 0.55; transform: scale(1); }
  50% { opacity: 0.95; transform: scale(1.08); }
}
.flp-backdrop { animation: flp-backdrop 0.2s ease-out both; }
.flp-panel { animation: flp-sheet 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (min-width: 640px) {
  .flp-panel { animation-name: flp-panel; animation-duration: 0.42s; }
}
.flp-rise {
  animation: flp-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 60ms + 90ms);
}
.flp-glow { animation: flp-glow 4.5s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .flp-backdrop, .flp-panel, .flp-rise, .flp-glow { animation: none; }
}
`;

type Props = {
  show: boolean;
  onClose: () => void;
  /** Wajib login: tidak bisa ditutup dan tidak diingat sebagai "sudah dilihat". */
  mandatory?: boolean;
};

// Ajakan login yang muncul satu kali, hanya untuk tamu (belum login).
// Mode `mandatory` dipakai setelah Bab 1 selesai: tamu harus login untuk lanjut.
export default function LoginPrompt({ show, onClose, mandatory = false }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [visible, setVisible] = useState(false);
  useBodyScrollLock(visible);

  useEffect(() => {
    if (!show) {
      const hideTimeout = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(hideTimeout);
    }

    let cancelled = false;

    (async () => {
      try {
        // Sudah pernah ditampilkan: jangan ganggu lagi (kecuali wajib login).
        if (!mandatory && localStorage.getItem(SEEN_KEY)) {
          onClose();
          return;
        }

        const { data } = await supabase.auth.getUser();
        if (cancelled) return;

        // Sudah login: tidak perlu ajakan.
        if (data.user) {
          onClose();
          return;
        }

        if (!mandatory) localStorage.setItem(SEEN_KEY, "1");
        setVisible(true);
      } catch {
        onClose();
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, mandatory]);

  // Tutup ajakan otomatis begitu login berhasil.
  useEffect(() => {
    if (!show) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setVisible(false);
        onClose();
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, supabase]);

  if (!visible || typeof document === "undefined") return null;

  const close = () => {
    setVisible(false);
    onClose();
  };

  return createPortal(
    <div
      className="flp-backdrop fixed inset-0 z-[200] flex items-end justify-center bg-[#090B0E]/70 backdrop-blur-md sm:items-center sm:p-5"
      onClick={mandatory ? undefined : close}
    >
      <style>{PROMPT_CSS}</style>

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="fude-login-prompt-title"
        onClick={(event) => event.stopPropagation()}
        className="flp-panel relative flex max-h-[94dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card))] shadow-[0_-12px_60px_rgba(0,0,0,0.55),0_0_0_1px_rgb(var(--fp-accent)/0.12),inset_0_1px_0_rgb(255_255_255/0.06)] sm:rounded-[28px] sm:border-b sm:shadow-[0_28px_90px_rgba(0,0,0,0.65),0_0_0_1px_rgb(var(--fp-accent)/0.12),inset_0_1px_0_rgb(255_255_255/0.06)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgb(var(--fp-gold)/0.14),transparent_62%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(90%_50%_at_50%_100%,rgb(var(--fp-accent)/0.1),transparent_70%)]" />
          <span
            className="font-mincho absolute -right-4 top-8 select-none text-[140px] leading-none text-[rgb(var(--fp-gold)/0.05)]"
            style={{ writingMode: "vertical-rl" }}
          >
            筆
          </span>
        </div>

        <span
          aria-hidden="true"
          className="relative mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[rgb(var(--fp-line)/0.18)] sm:hidden"
        />

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
          <div className="flp-rise relative mx-auto grid h-20 w-20 place-items-center">
            <span
              aria-hidden="true"
              className="flp-glow absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(var(--fp-gold)/0.35),transparent_68%)]"
            />
            <span className="font-mincho relative grid h-16 w-16 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.4)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.22)] to-[rgb(var(--fp-accent)/0.16)] text-3xl leading-none text-[rgb(var(--fp-gold-bright))] shadow-[0_12px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgb(255_255_255/0.12)]">
              筆
            </span>
          </div>

          <p
            className="flp-rise mt-4 text-center text-[11px] text-[rgb(var(--fp-gold))]"
            style={{ "--i": 1 } as CSSProperties}
          >
            <span className="font-mincho">第一章</span> · Bab 1 selesai
          </p>

          <h2
            id="fude-login-prompt-title"
            className="flp-rise mt-1 text-center text-xl font-black leading-tight text-[rgb(var(--fp-text))]"
            style={{ "--i": 2 } as CSSProperties}
          >
            Bab 1 selesai!{" "}
            <span className="font-mincho text-[rgb(var(--fp-gold-bright))]">
              おめでとう
            </span>
          </h2>

          <p
            className="flp-rise mx-auto mt-2.5 max-w-[20rem] text-center text-sm leading-6 text-[rgb(var(--fp-muted))]"
            style={{ "--i": 3 } as CSSProperties}
          >
            {mandatory
              ? "Bab 2 dan seterusnya khusus untuk akun yang sudah login. Masuk dengan Google supaya progresmu tersimpan dan bisa lanjut belajar di perangkat mana pun."
              : "Progresmu sekarang baru tersimpan di perangkat ini. Hubungkan akun Google supaya tidak hilang dan bisa dibuka di HP atau laptop lain."}
          </p>

          <div
            className="flp-rise mt-6"
            style={{ "--i": 4 } as CSSProperties}
          >
            <GoogleAuthButton variant="inline" />
          </div>

          {!mandatory && (
            <button
              type="button"
              onClick={close}
              className="flp-rise mt-3 w-full rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn)/0.7)] py-3 text-sm font-bold text-[rgb(var(--fp-muted))] transition duration-200 hover:bg-[rgb(var(--fp-btn-hover))] hover:text-[rgb(var(--fp-text))] active:scale-[0.99]"
              style={{ "--i": 5 } as CSSProperties}
            >
              Nanti saja
            </button>
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}
