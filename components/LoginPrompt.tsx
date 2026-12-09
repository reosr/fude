"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import GoogleAuthButton from "@/components/GoogleAuthButton";

const SEEN_KEY = "fude_login_prompt_seen";

type Props = {
  show: boolean;
  onClose: () => void;
};

// Ajakan login yang muncul satu kali, hanya untuk tamu (belum login).
export default function LoginPrompt({ show, onClose }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) {
      const hideTimeout = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(hideTimeout);
    }

    let cancelled = false;

    (async () => {
      try {
        // Sudah pernah ditampilkan: jangan ganggu lagi.
        if (localStorage.getItem(SEEN_KEY)) {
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

        localStorage.setItem(SEEN_KEY, "1");
        setVisible(true);
      } catch {
        onClose();
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  if (!visible) return null;

  const close = () => {
    setVisible(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={close}
    >
      <section
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1E1D1B] p-6 shadow-2xl sm:rounded-3xl"
      >
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#B8860B]/30 bg-[#B8860B]/10 text-3xl font-black text-[#E7C46A]">
            筆
          </div>

          <h2 className="mt-5 text-xl font-black text-[#EAE6DD]">
            Bab 1 selesai! おめでとう
          </h2>

          <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#A3A099]">
            Progresmu sekarang baru tersimpan di perangkat ini. Hubungkan akun
            Google supaya tidak hilang dan bisa dibuka di HP atau laptop lain.
          </p>
        </div>

        <div className="mt-6">
          <GoogleAuthButton />
        </div>

        <button
          type="button"
          onClick={close}
          className="mt-4 w-full rounded-xl py-3 text-sm font-semibold text-[#A3A099] transition hover:text-[#EAE6DD]"
        >
          Nanti saja
        </button>
      </section>
    </div>
  );
}
