"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { usePathname } from "next/navigation";
import { MessageSquarePlus, Send, X } from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";

const MAX_MESSAGE_LENGTH = 2000;
const JLPT_EXAM_PATTERN = /^\/jlpt\/[^/]+\/[^/]+$/;
const subscribeNoop = () => () => {};

function isHiddenPath(pathname: string | null): boolean {
  if (!pathname) return true;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  return JLPT_EXAM_PATTERN.test(pathname);
}

export default function FeedbackButton() {
  const pathname = usePathname();
  const { isAdmin, isLoading } = useAdminAccess();
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  if (!hydrated || isLoading || isAdmin || isHiddenPath(pathname)) return null;

  const openModal = () => {
    setMessage("");
    setError("");
    setSent(false);
    setSending(false);
    setOpen(true);
  };

  const closeModal = () => {
    if (sending) return;
    setOpen(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError("Tulis masukan dulu.");
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError("Masukan maksimal 2000 karakter.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          pagePath: pathname ?? "",
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        const code = data?.error ?? "";
        if (code === "RATE_LIMITED") {
          setError("Terlalu banyak masukan. Coba lagi nanti.");
        } else if (code === "INVALID_FEEDBACK_MESSAGE") {
          setError("Masukan perlu 1â€“2000 karakter.");
        } else if (code === "ADMIN_FORBIDDEN") {
          setError("Admin tidak bisa mengirim masukan.");
        } else {
          setError("Masukan belum terkirim. Coba lagi.");
        }
        return;
      }

      setMessage("");
      setSent(true);
    } catch {
      setError("Masukan belum terkirim. Coba lagi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="Kirim masukan"
        className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+6.75rem)] right-3 z-[70] inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 px-3.5 text-xs font-bold text-[var(--fude-text)] shadow-lg shadow-black/25 backdrop-blur-xl transition-colors hover:bg-[var(--fude-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] md:bottom-6 md:right-6"
      >
        <MessageSquarePlus size={17} className="text-[var(--fude-primary-text)]" />
        <span>Masukan</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="fude-feedback-title"
            className="w-full max-w-md rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface)] p-5 text-[var(--fude-text)] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="fude-feedback-title" className="text-base font-bold">
                Kirim masukan
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--fude-text-muted)] transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]"
              >
                <X size={18} />
              </button>
            </div>

            {sent ? (
              <div className="mt-4 space-y-4">
                <p role="status" className="text-sm text-[var(--fude-text)]">
                  Masukan terkirim.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] px-4 text-sm font-bold text-[var(--fude-text)] transition-colors hover:bg-[var(--fude-surface-nav)]"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <textarea
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (error) setError("");
                  }}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={5}
                  placeholder="Tulis masukan..."
                  aria-label="Isi masukan"
                  className="w-full resize-y rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] p-3 text-sm text-[var(--fude-text)] outline-none focus:border-[var(--fude-primary)] focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]/40"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] tabular-nums text-[var(--fude-text-muted)]">
                    {message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                  {error && (
                    <p role="alert" className="text-right text-xs text-red-400">
                      {error}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] px-4 text-sm font-bold text-[var(--fude-text)] transition-colors hover:bg-[var(--fude-surface-nav)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={15} />
                  {sending ? "Mengirim..." : "Kirim"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
