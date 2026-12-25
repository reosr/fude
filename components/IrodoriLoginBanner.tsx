"use client";

import { Lock } from "lucide-react";
import GoogleAuthButton from "@/components/GoogleAuthButton";

// Banner yang muncul di daftar pelajaran Irodori setelah tamu menyelesaikan
// Pelajaran 1: Pelajaran 2 dan seterusnya wajib login.
export default function IrodoriLoginBanner({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div
      role="note"
      className="flex flex-col items-start gap-3 rounded-2xl border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card-deep)/0.85)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <Lock
          size={16}
          className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold-bright))]"
          aria-hidden="true"
        />
        <div>
          <p className="text-sm font-bold text-[rgb(var(--fp-text))]">
            Login untuk lanjut ke Pelajaran 2 dan seterusnya
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
            Pelajaran 1 bisa dicoba sebagai tamu. Masuk dengan Google supaya
            progresmu tersimpan dan pelajaran berikutnya terbuka.
          </p>
        </div>
      </div>
      <div className="w-full shrink-0 sm:w-auto">
        <GoogleAuthButton variant="inline" inlineLabel="Masuk dengan Google" />
      </div>
    </div>
  );
}
