"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Clock3,
  Eye,
  RefreshCw,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type DailyMetric = {
  date: string;
  visitors: number;
  sessions: number;
  page_views: number;
};

type TopPage = {
  path: string;
  views: number;
};

type AnalyticsSummary = {
  active_visitors: number;
  active_sessions: number;
  today_visitors: number;
  today_sessions: number;
  today_page_views: number;
  period_visitors: number;
  period_sessions: number;
  period_page_views: number;
  total_visitors: number;
  total_sessions: number;
  average_duration_seconds: number;
  daily: DailyMetric[];
  top_pages: TopPage[];
  updated_at: string;
};

const RANGES = [7, 30, 90] as const;

function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  if (minutes < 1) return seconds + " dtk";
  if (minutes < 60) return minutes + " m " + seconds + " dtk";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours + " jam " + remainingMinutes + " m";
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value || 0);
}

function formatDay(value: string): string {
  const parsed = new Date(value + "T12:00:00");
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(parsed);
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  live = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Users;
  live?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold tracking-[0.16em] text-[#A3A099]">
          {label}
        </p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B8860B]/20 bg-[#B8860B]/10 text-[#D6AD4F]">
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-3xl font-black tabular-nums text-[#F1EBDD]">
        {value}
        {live && (
          <span className="relative flex h-2.5 w-2.5" aria-label="Aktif">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
        )}
      </p>
      <p className="mt-1 text-xs text-[#817A73]">{detail}</p>
    </section>
  );
}

export default function AnalyticsDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const { data, error: requestError } = await supabase.rpc(
        "fude_admin_analytics_summary",
        { p_days: days }
      );

      if (requestError) {
        setError(
          requestError.message.includes("ADMIN_REQUIRED")
            ? "Akun ini belum terdaftar sebagai admin Fude."
            : "Data analitik belum bisa dimuat. Pastikan migration Supabase sudah dijalankan."
        );
      } else {
        setSummary(data as AnalyticsSummary);
        setError("");
        setLastUpdated(new Date());
      }
    } catch {
      setError("Koneksi analitik terputus. Periksa jaringan lalu coba lagi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [days, supabase]);

  useEffect(() => {
    void refresh();

    const channel = supabase
      .channel("fude-admin-analytics")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "fude_analytics_sessions",
        },
        () => {
          void refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "fude_analytics_pageviews",
        },
        () => {
          void refresh();
        }
      )
      .subscribe();

    // Realtime is primary; polling is a lightweight fallback for reconnects.
    const fallback = window.setInterval(() => {
      void refresh();
    }, 15000);

    return () => {
      window.clearInterval(fallback);
      void supabase.removeChannel(channel);
    };
  }, [refresh, supabase]);

  const trend = summary?.daily ?? [];
  const chartMax = Math.max(1, ...trend.map((item) => item.visitors));
  const maxPageViews = Math.max(1, ...trend.map((item) => item.page_views));

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.28em] text-[#B8860B]">
            FUDE • ADMINISTRATOR
          </p>
          <h1 className="mt-2 text-2xl font-black text-[#F1EBDD] sm:text-3xl">
            Analitik Pengunjung
          </h1>
          <p className="mt-1 text-sm text-[#A3A099]">
            Pantau kunjungan dan durasi penggunaan Fude.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#37332D] bg-[#1D1B19] p-1">
            {RANGES.map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setDays(range)}
                aria-pressed={days === range}
                className={
                  "rounded-lg px-3 py-2 text-xs font-bold transition " +
                  (days === range
                    ? "bg-[#B8860B]/20 text-[#E7C46A]"
                    : "text-[#A3A099] hover:text-[#F1EBDD]")
                }
              >
                {range} hari
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void refresh();
            }}
            disabled={refreshing}
            aria-label="Perbarui analitik"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#37332D] bg-[#1D1B19] text-[#D6AD4F] transition hover:bg-[#292622] disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <div className="flex items-center gap-2 text-xs text-[#8F8B84]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        Realtime aktif
        {lastUpdated && (
          <span className="ml-auto">
            Diperbarui {lastUpdated.toLocaleTimeString("id-ID")}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-8 text-center text-sm text-[#A3A099]">
          Memuat data analitik...
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="PENGUNJUNG AKTIF"
              value={formatNumber(summary.active_visitors)}
              detail={formatNumber(summary.active_sessions) + " sesi aktif sekarang"}
              icon={Activity}
              live
            />
            <MetricCard
              label="PENGUNJUNG HARI INI"
              value={formatNumber(summary.today_visitors)}
              detail={formatNumber(summary.today_sessions) + " sesi hari ini"}
              icon={Users}
            />
            <MetricCard
              label={`PENGUNJUNG ${days} HARI`}
              value={formatNumber(summary.period_visitors)}
              detail={formatNumber(summary.period_sessions) + " total sesi"}
              icon={Eye}
            />
            <MetricCard
              label="RATA-RATA DURASI"
              value={formatDuration(summary.average_duration_seconds)}
              detail="Waktu aktif per sesi dalam periode ini"
              icon={Clock3}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
            <section className="min-w-0 rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#F1EBDD]">
                    Aktivitas harian
                  </h2>
                  <p className="mt-1 text-xs text-[#817A73]">
                    Pengunjung unik dan jumlah tampilan halaman.
                  </p>
                </div>
                <span className="text-xs text-[#A3A099]">
                  {formatNumber(summary.period_page_views)} tampilan
                </span>
              </div>

              <div className="mt-6 flex h-44 items-end gap-1.5">
                {trend.map((item) => (
                  <div
                    key={item.date}
                    className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    title={
                      formatDay(item.date) +
                      ": " +
                      formatNumber(item.visitors) +
                      " pengunjung, " +
                      formatNumber(item.page_views) +
                      " tampilan"
                    }
                  >
                    <div className="flex h-32 w-full items-end gap-0.5">
                      <div
                        className="min-w-0 flex-1 rounded-t bg-[#B8860B]"
                        style={{
                          height:
                            Math.max(4, (item.visitors / chartMax) * 100) + "%",
                        }}
                      />
                      <div
                        className="min-w-0 flex-1 rounded-t bg-[#C93438]/80"
                        style={{
                          height:
                            Math.max(4, (item.page_views / maxPageViews) * 100) + "%",
                        }}
                      />
                    </div>
                    {(trend.length <= 7 || trend.indexOf(item) % 5 === 0 || trend.indexOf(item) === trend.length - 1) && (
                      <span className="whitespace-nowrap text-[9px] text-[#817A73]">
                        {formatDay(item.date)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-[#A3A099]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-sm bg-[#B8860B]" />
                  Pengunjung
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-sm bg-[#C93438]" />
                  Tampilan halaman
                </span>
              </div>
            </section>

            <section className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4 sm:p-5">
              <div>
                <h2 className="text-sm font-bold text-[#F1EBDD]">
                  Halaman terpopuler
                </h2>
                <p className="mt-1 text-xs text-[#817A73]">
                  Berdasarkan tampilan selama {days} hari terakhir.
                </p>
              </div>

              {summary.top_pages.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {summary.top_pages.map((page, index) => {
                    const maxViews = Math.max(1, ...summary.top_pages.map((item) => item.views));
                    return (
                      <div key={page.path}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="min-w-0 truncate text-[#D8D2C7]">
                            <span className="mr-2 text-[#B8860B]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            {page.path}
                          </span>
                          <span className="shrink-0 tabular-nums text-[#A3A099]">
                            {formatNumber(page.views)}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#11100F]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#B8860B] to-[#C93438]"
                            style={{ width: (page.views / maxViews) * 100 + "%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-8 text-center text-xs text-[#817A73]">
                  Belum ada data halaman.
                </p>
              )}
            </section>
          </div>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4">
              <p className="text-[10px] font-bold tracking-widest text-[#A3A099]">
                TOTAL PENGUNJUNG
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#F1EBDD]">
                {formatNumber(summary.total_visitors)}
              </p>
              <p className="mt-1 text-xs text-[#817A73]">ID browser anonim</p>
            </div>
            <div className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4">
              <p className="text-[10px] font-bold tracking-widest text-[#A3A099]">
                TOTAL SESI
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#F1EBDD]">
                {formatNumber(summary.total_sessions)}
              </p>
              <p className="mt-1 text-xs text-[#817A73]">Sesi browser yang tercatat</p>
            </div>
            <div className="rounded-2xl border border-[#37332D] bg-[#1D1B19] p-4">
              <p className="text-[10px] font-bold tracking-widest text-[#A3A099]">
                TAMPILAN HARI INI
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#F1EBDD]">
                {formatNumber(summary.today_page_views)}
              </p>
              <p className="mt-1 text-xs text-[#817A73]">Halaman yang dibuka</p>
            </div>
          </section>
        </>
      ) : null}

      <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-5 text-[#817A73]">
        Data analitik menyimpan ID acak browser dan sesi, waktu aktif, serta alamat halaman tanpa query string. Alamat IP, email, dan isi aktivitas belajar tidak direkam. Penghitungan dimulai setelah fitur ini diaktifkan.
      </p>
    </div>
  );
}
