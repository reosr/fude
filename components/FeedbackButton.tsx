"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { usePathname } from "next/navigation";
import { MessageSquarePlus, Send, X } from "lucide-react";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";

const MAX_MESSAGE_LENGTH = 2000;
const JLPT_EXAM_PATTERN = /^\/jlpt\/[^/]+\/[^/]+$/;
const subscribeNoop = () => () => {};

type ChatMessage = {
  id: number;
  role: "user" | "system";
  text: string;
};

function isHiddenPath(pathname: string | null): boolean {
  if (!pathname) return true;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  return JLPT_EXAM_PATTERN.test(pathname);
}

export default function FeedbackButton() {
  const pathname = usePathname();
  const { isAdmin, isLoading, isAuthenticated } = useAdminAccess();
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [open, setOpen] = useState(false);
  useBodyScrollLock(open);
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const nextIdRef = useRef(0);
  const formRef = useRef<HTMLFormElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !sending) setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, sending]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [open, conversation, sending]);

  if (
    !hydrated ||
    isLoading ||
    isAdmin ||
    !isAuthenticated ||
    isHiddenPath(pathname)
  ) {
    return null;
  }

  const resizeComposer = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 128) + "px";
  };

  const openModal = () => {
    setMessage("");
    setConversation([]);
    setError("");
    setSending(false);
    nextIdRef.current = 0;
    setOpen(true);
  };

  const closeModal = () => {
    if (sending) return;
    setOpen(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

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
          setError("Masukan perlu 1–2000 karakter.");
        } else if (code === "ADMIN_FORBIDDEN") {
          setError("Admin tidak bisa mengirim masukan.");
        } else if (code === "LOGIN_REQUIRED") {
          setError("Sesi berakhir. Masuk lagi dulu.");
        } else {
          setError("Masukan belum terkirim. Coba lagi.");
        }
        return;
      }

      setConversation((previous) => [
        ...previous,
        { id: (nextIdRef.current += 1), role: "user", text: trimmed },
        {
          id: (nextIdRef.current += 1),
          role: "system",
          text: "Masukan terkirim.",
        },
      ]);
      setMessage("");
      if (inputRef.current) {
        inputRef.current.style.height = "auto";
        inputRef.current.focus();
      }
    } catch {
      setError("Masukan belum terkirim. Coba lagi.");
    } finally {
      setSending(false);
    }
  };

  const handleComposerKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (!sending && message.trim()) formRef.current?.requestSubmit();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="Kirim masukan"
        className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+6.75rem)] right-3 z-[70] inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-nav)]/95 px-3.5 text-xs font-bold text-[var(--fude-text)] shadow-lg shadow-black/25 backdrop-blur-xl transition-colors hover:bg-[var(--fude-surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] md:bottom-20 md:right-6"
      >
        <MessageSquarePlus size={17} className="text-[var(--fude-primary-text)]" />
        <span>Masukan</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="fude-feedback-title"
            className="flex h-[min(78dvh,560px)] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-[var(--fude-border)] bg-[var(--fude-surface)] text-[var(--fude-text)] shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:h-[560px] sm:rounded-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[var(--fude-border)] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] text-[var(--fude-primary-text)]">
                  <MessageSquarePlus size={17} />
                </span>
                <h2 id="fude-feedback-title" className="text-sm font-bold">
                  Masukan
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--fude-text-muted)] transition-colors hover:bg-[var(--fude-surface-raised)] hover:text-[var(--fude-text)]"
              >
                <X size={18} />
              </button>
            </header>

            <div
              role="log"
              aria-live="polite"
              aria-label="Percakapan masukan"
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {conversation.length === 0 && !sending ? (
                <div className="flex h-full items-center justify-center">
                  <p className="text-xs text-[var(--fude-text-muted)]">
                    Belum ada pesan.
                  </p>
                </div>
              ) : (
                conversation.map((item) => (
                  <div
                    key={item.id}
                    className={
                      "flex " +
                      (item.role === "user" ? "justify-end" : "justify-start")
                    }
                  >
                    <div
                      className={
                        "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl border px-3.5 py-2.5 text-sm leading-6 " +
                        (item.role === "user"
                          ? "rounded-br-md border-[var(--fude-border)] bg-[var(--fude-surface-raised)] text-[var(--fude-text)]"
                          : "rounded-bl-md border-[var(--fude-border)] bg-[var(--fude-surface-nav)] text-[var(--fude-text-muted)]")
                      }
                    >
                      {item.text}
                    </div>
                  </div>
                ))
              )}

              {sending && (
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] px-3.5 py-2.5 text-sm leading-6 text-[var(--fude-text-muted)]">
                    Mengirim...
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              ref={formRef}
              onSubmit={submit}
              className="border-t border-[var(--fude-border)] p-3"
            >
              {error && (
                <p
                  role="alert"
                  className="mb-2 px-1 text-xs leading-5 text-red-400"
                >
                  {error}
                </p>
              )}
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={message}
                  autoFocus
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (error) setError("");
                    resizeComposer();
                  }}
                  onKeyDown={handleComposerKeyDown}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={1}
                  placeholder="Tulis masukan..."
                  aria-label="Tulis masukan"
                  className="max-h-32 min-h-11 flex-1 resize-none overflow-y-auto rounded-2xl border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] px-3.5 py-3 text-sm leading-5 text-[var(--fude-text)] outline-none focus:border-[var(--fude-primary)] focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)]/40"
                />
                <button
                  type="submit"
                  aria-label="Kirim masukan"
                  disabled={sending || !message.trim()}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-raised)] text-[var(--fude-text)] transition-colors hover:bg-[var(--fude-surface-nav)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fude-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={17} />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] tabular-nums text-[var(--fude-text-muted)]">
                <span>
                  {message.length}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
