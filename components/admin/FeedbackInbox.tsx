"use client";

import { useEffect, useState } from "react";
import { Inbox, RefreshCw } from "lucide-react";

export type FeedbackMessage = {
  id: string;
  user_id: string | null;
  email: string | null;
  page_path: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

type FeedbackInboxProps = {
  active: boolean;
  onUnreadChange: (count: number) => void;
};

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(date);
  } catch {
    return value;
  }
}

type FeedbackLoadResult =
  | { ok: true; messages: FeedbackMessage[]; unread: number }
  | { ok: false; error: string };

async function fetchFeedback(): Promise<FeedbackLoadResult> {
  try {
    const response = await fetch("/api/feedback", { cache: "no-store" });
    const data = (await response.json().catch(() => null)) as
      | { messages?: FeedbackMessage[]; unreadCount?: number; error?: string }
      | null;

    if (!response.ok) {
      if (data?.error === "FEEDBACK_UNAVAILABLE") {
        return {
          ok: false,
          error: "Kotak masuk belum aktif. Jalankan migration Supabase terbaru.",
        };
      }
      if (data?.error === "ADMIN_REQUIRED") {
        return {
          ok: false,
          error: "Akun ini belum terdaftar sebagai admin Fude.",
        };
      }
      return { ok: false, error: "Gagal memuat masukan. Coba lagi." };
    }

    const list = Array.isArray(data?.messages) ? data.messages : [];
    const unread =
      typeof data?.unreadCount === "number"
        ? data.unreadCount
        : list.filter((item) => !item.is_read).length;
    return { ok: true, messages: list, unread };
  } catch {
    return { ok: false, error: "Gagal memuat masukan. Coba lagi." };
  }
}

export default function FeedbackInbox({
  active,
  onUnreadChange,
}: FeedbackInboxProps) {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(() => new Set());
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    onUnreadChange(unreadCount);
  }, [unreadCount, onUnreadChange]);

  useEffect(() => {
    let mounted = true;

    void fetchFeedback().then((result) => {
      if (!mounted) return;
      if (result.ok) {
        setMessages(result.messages);
        setUnreadCount(result.unread);
      } else {
        setError(result.error);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const refresh = async () => {
    if (updatingIds.size > 0) return;
    setRefreshing(true);
    setError("");
    const result = await fetchFeedback();
    if (result.ok) {
      setMessages(result.messages);
      setUnreadCount(result.unread);
      setVisibleCount(10);
    } else {
      setError(result.error);
    }
    setRefreshing(false);
  };

  const toggleRead = async (item: FeedbackMessage) => {
    if (updatingIds.has(item.id)) return;
    const nextRead = !item.is_read;
    setUpdatingIds((previous) => new Set(previous).add(item.id));
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, isRead: nextRead }),
      });

      if (!response.ok) {
        setError("Status masukan belum berubah. Coba lagi.");
        return;
      }

      setMessages((previous) =>
        previous.map((message) =>
          message.id === item.id ? { ...message, is_read: nextRead } : message
        )
      );
      setUnreadCount((previous) => Math.max(0, previous + (nextRead ? -1 : 1)));
    } catch {
      setError("Status masukan belum berubah. Coba lagi.");
    } finally {
      setUpdatingIds((previous) => {
        const next = new Set(previous);
        next.delete(item.id);
        return next;
      });
    }
  };

  const unreadLoaded = messages.filter((message) => !message.is_read).length;
  const readLoaded = messages.length - unreadLoaded;
  const filteredMessages =
    filter === "unread"
      ? messages.filter((message) => !message.is_read)
      : filter === "read"
        ? messages.filter((message) => message.is_read)
        : messages;
  const visibleMessages = filteredMessages.slice(0, visibleCount);
  const remainingCount = filteredMessages.length - visibleMessages.length;
  const filterOptions: { key: "all" | "unread" | "read"; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: messages.length },
    { key: "unread", label: "Belum dibaca", count: unreadLoaded },
    { key: "read", label: "Sudah dibaca", count: readLoaded },
  ];

  return (
    <section className={active ? "space-y-4" : "hidden"}>
      <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold-bright)/0.2)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-bright))]">
              <Inbox size={17} />
            </span>
            <div>
              <p className="text-[10px] font-bold tracking-[0.14em] text-[rgb(var(--fp-gold-bright))]">
                FEEDBACK
              </p>
              <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-text))]">
                Masukan pengguna
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing || loading || updatingIds.size > 0}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] px-3 text-xs font-bold text-[rgb(var(--fp-text))] transition hover:border-[rgb(var(--fp-gold)/0.4)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/30 bg-red-500/[0.08] p-3 text-xs leading-5 text-red-200"
          >
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-6 text-center text-xs text-[rgb(var(--fp-muted))]">
            Memuat masukan...
          </p>
        ) : messages.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-white/[0.09] p-8 text-center text-xs text-[rgb(var(--fp-muted))]">
            Belum ada masukan.
          </p>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {filterOptions.map((option) => {
                const isActive = filter === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => {
                      setFilter(option.key);
                      setVisibleCount(10);
                    }}
                    aria-pressed={isActive}
                    className={
                      "min-h-9 rounded-lg border px-3 text-[11px] font-bold transition " +
                      (isActive
                        ? "border-[rgb(var(--fp-gold-bright)/0.45)] bg-[rgb(var(--fp-gold-bright)/0.12)] text-[rgb(var(--fp-gold-bright))]"
                        : "border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-muted))] hover:border-[rgb(var(--fp-gold)/0.4)]")
                    }
                  >
                    {option.label} ({option.count})
                  </button>
                );
              })}
            </div>
            {visibleMessages.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-white/[0.09] p-8 text-center text-xs text-[rgb(var(--fp-muted))]">
                Belum ada masukan.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {visibleMessages.map((item) => (
              <article
                key={item.id}
                className={
                  "rounded-xl border p-3 sm:p-4 " +
                  (item.is_read
                    ? "border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-deep)/0.7)]"
                    : "border-[rgb(var(--fp-gold-bright)/0.35)] bg-[rgb(var(--fp-card-raised))]")
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[rgb(var(--fp-muted))]">
                    <span className="max-w-full truncate font-semibold text-[rgb(var(--fp-text))]">
                      {item.email || "Tamu"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTime(item.created_at)}</span>
                    {item.page_path && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="max-w-full truncate">{item.page_path}</span>
                      </>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!item.is_read && (
                      <span className="rounded-md border border-[rgb(var(--fp-gold-bright)/0.3)] bg-[rgb(var(--fp-gold-bright)/0.1)] px-1.5 py-0.5 text-[9px] font-bold text-[rgb(var(--fp-gold-bright))]">
                        BARU
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleRead(item)}
                      disabled={updatingIds.has(item.id)}
                      className="min-h-9 rounded-lg border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] px-2.5 text-[11px] font-bold text-[rgb(var(--fp-text))] transition hover:border-[rgb(var(--fp-gold)/0.4)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingIds.has(item.id)
                        ? "Menyimpan..."
                        : item.is_read
                          ? "Tandai belum dibaca"
                          : "Tandai dibaca"}
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[rgb(var(--fp-text))]">
                  {item.message}
                </p>
              </article>
                ))}
              </div>
            )}
            {remainingCount > 0 && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 10)}
                  className="min-h-10 rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] px-4 text-xs font-bold text-[rgb(var(--fp-text))] transition hover:border-[rgb(var(--fp-gold)/0.4)]"
                >
                  Tampilkan lebih banyak ({remainingCount})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
