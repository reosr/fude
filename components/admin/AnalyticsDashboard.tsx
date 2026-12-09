"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Clock3,
  Eye,
  Layers,
  MousePointerClick,
  RefreshCw,
  Repeat,
  Users,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type DailyMetric = {
  date: string;
  visitors: number;
  sessions: number;
  page_views: number;
};
type TopPage = { path: string; views: number };
type ActivePage = { path: string; visitors: number; sessions: number };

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

type EngagementSummary = {
  new_visitors: number;
  returning_visitors: number;
  average_pages_per_session: number;
  sessions_per_visitor: number;
  active_pages: ActivePage[];
};

const RANGES = [7, 30, 90] as const;
type ChartMetric = "visitors" | "sessions" | "page_views";
const CHART_OPTIONS: { key: ChartMetric; label: string; color: string }[] = [
  { key: "visitors", label: "Pengunjung", color: "from-[#E7C46A] to-[#B8860B]" },
  { key: "sessions", label: "Sesi", color: "from-[#E77D79] to-[#C93438]" },
  { key: "page_views", label: "Tampilan", color: "from-[#86A9D0] to-[#456C9E]" },
];

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safe / 60);
  if (minutes < 1) return safe + " dtk";
  if (minutes < 60) return minutes + " m " + (safe % 60) + " dtk";
  return Math.floor(minutes / 60) + " jam " + (minutes % 60) + " m";
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value || 0);
}

function formatDecimal(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value || 0);
}

function formatDay(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(new Date(value + "T12:00:00"));
}

function formatPath(path: string): string {
  return path === "/" ? "Beranda" : path;
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = "gold",
  live = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Users;
  accent?: "gold" | "red" | "blue" | "green";
  live?: boolean;
}) {
  const accents = {
    gold: "border-[#B8860B]/25 bg-[#B8860B]/[0.07] text-[#E7C46A]",
    red: "border-[#C93438]/25 bg-[#C93438]/[0.07] text-[#E77D79]",
    blue: "border-[#719AC4]/25 bg-[#719AC4]/[0.07] text-[#86A9D0]",
    green: "border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-300",
  };

  return (
    <section className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1B1A19]/90 p-4 shadow-[0_12px_35px_rgba(0,0,0,0.12)] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.13] sm:p-5">
      <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl" />
      <div className="relative flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold tracking-[0.15em] text-[#A3A099]">{label}</p>
        <span className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border " + accents[accent]}>
          <Icon size={17} />
        </span>
      </div>
      <div className="relative mt-4 flex items-center gap-2">
        <p className="text-3xl font-black tabular-nums tracking-tight text-[#F1EBDD]">{value}</p>
        {live && (
          <span className="relative flex h-2.5 w-2.5" aria-label="Aktif sekarang">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
        )}
      </div>
      <p className="relative mt-1.5 text-xs leading-5 text-[#817A73]">{detail}</p>
    </section>
  );
}

function PanelTitle({
  eyebrow,
  title,
  detail,
}: {
  eyebrow: string;
  title: string;
  detail?: string;
}) {
  return (
    <div>
      <p className="text-[9px] font-bold tracking-[0.2em] text-[#B8860B]">{eyebrow}</p>
      <h2 className="mt-1 text-sm font-bold text-[#F1EBDD]">{title}</h2>
      {detail && <p className="mt-1 text-xs leading-5 text-[#817A73]">{detail}</p>}
    </div>
  );
}

export default function AnalyticsDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const [metric, setMetric] = useState<ChartMetric>("visitors");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [engagement, setEngagement] = useState<EngagementSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [summaryResult, engagementResult] = await Promise.all([
        supabase.rpc("fude_admin_analytics_summary", { p_days: days }),
        supabase.rpc("fude_admin_analytics_engagement", { p_days: days }),
      ]);
      const requestError = summaryResult.error || engagementResult.error;

      if (requestError) {
        const message = requestError.message || "";
        if (message.includes("ADMIN_REQUIRED")) {
          setError("Akun ini belum terdaftar sebagai admin Fude.");
        } else if (
          message.includes("fude_admin_analytics_engagement") ||
          message.includes("PGRST202")
        ) {
          setError("Analitik lanjutan belum aktif. Jalankan migration 20261209000400_fude_analytics_engagement.sql di Supabase.");
        } else {
          setError("Data analitik belum bisa dimuat. Periksa koneksi dan migration Supabase.");
        }
      } else {
        setSummary(summaryResult.data as AnalyticsSummary);
        setEngagement(engagementResult.data as EngagementSummary);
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
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "fude_analytics_sessions",
      }, () => {
        void refresh();
      })
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "fude_analytics_pageviews",
      }, () => {
        void refresh();
      })
      .subscribe((status) => {
        setRealtimeConnected(status === "SUBSCRIBED");
      });

    const fallback = window.setInterval(() => {
      void refresh();
    }, 15000);

    return () => {
      window.clearInterval(fallback);
      void supabase.removeChannel(channel);
    };
  }, [refresh, supabase]);

  const trend = summary?.daily ?? [];
  const chartMax = Math.max(1, ...trend.map((item) => item[metric]));
  const chartOption = CHART_OPTIONS.find((option) => option.key === metric) ?? CHART_OPTIONS[0];
  const periodVisitors = summary?.period_visitors ?? 0;
  const newVisitors = engagement?.new_visitors ?? 0;
  const returningVisitors = engagement?.returning_visitors ?? 0;
  const returningPercent = periodVisitors > 0 ? (returningVisitors / periodVisitors) * 100 : 0;
  const newPercent = periodVisitors > 0 ? (newVisitors / periodVisitors) * 100 : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-12">
      <header className="relative isolate overflow-hidden rounded-3xl border border-[#8D6D35]/25 bg-[linear-gradient(115deg,rgba(93,35,34,0.55),rgba(31,27,25,0.96)_48%,rgba(26,35,48,0.8))] p-5 shadow-[0_22px_65px_rgba(0,0,0,0.2)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#C93438]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-[#B8860B]/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[9px] font-black tracking-[0.28em] text-[#D6AD4F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C93438]" />
              FUDE · INSIGHT CENTER
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[#F5F0E6] sm:text-3xl">Analitik Pengunjung</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#B6AEA2]">
              Ringkasan lalu lintas, kebiasaan kunjungan, dan aktivitas halaman Fude.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-white/[0.09] bg-black/20 p-1">
              {RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDays(range)}
                  aria-pressed={days === range}
                  className={"rounded-lg px-3 py-2 text-xs font-bold transition " + (
                    days === range
                      ? "bg-[#B8860B]/20 text-[#F0CF7D] shadow-sm"
                      : "text-[#A3A099] hover:bg-white/[0.05] hover:text-[#F1EBDD]"
                  )}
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
              title="Perbarui sekarang"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-black/20 text-[#E7C46A] transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08] pt-4 text-[11px] text-[#AFA69A]">
          <span className="inline-flex items-center gap-2">
            <span className={"h-2 w-2 rounded-full " + (
              realtimeConnected
                ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]"
                : "bg-amber-400"
            )} />
            {realtimeConnected ? "Realtime terhubung" : "Mode pembaruan otomatis"}
          </span>
          <span>Cadangan pembaruan setiap 15 detik</span>
          {lastUpdated && <span className="ml-auto">Terakhir diperbarui {lastUpdated.toLocaleTimeString("id-ID")}</span>}
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/[0.08] p-4 text-sm leading-6 text-red-200">
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#1B1A19] p-10 text-center text-sm text-[#A3A099]">
          Memuat data analitik...
        </div>
      ) : summary ? (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="PENGUNJUNG AKTIF" value={formatNumber(summary.active_visitors)} detail={formatNumber(summary.active_sessions) + " sesi aktif dalam 45 detik terakhir"} icon={Activity} accent="green" live />
            <MetricCard label={"PENGUNJUNG UNIK · " + days + " HARI"} value={formatNumber(summary.period_visitors)} detail="ID browser/perangkat yang berbeda" icon={Users} accent="gold" />
            <MetricCard label={"TAMPILAN HALAMAN · " + days + " HARI"} value={formatNumber(summary.period_page_views)} detail="Total halaman yang dibuka" icon={Eye} accent="blue" />
            <MetricCard label="RATA-RATA DURASI" value={formatDuration(summary.average_duration_seconds)} detail="Waktu aktif per sesi pada periode ini" icon={Clock3} accent="red" />
          </section>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard label="TOTAL SESI" value={formatNumber(summary.period_sessions)} detail={"Dalam " + days + " hari terakhir"} icon={Layers} accent="red" />
            <MetricCard label="HALAMAN / SESI" value={formatDecimal(engagement?.average_pages_per_session ?? 0)} detail="Rata-rata halaman yang dibuka" icon={MousePointerClick} accent="blue" />
            <MetricCard label="SESI / PENGUNJUNG" value={formatDecimal(engagement?.sessions_per_visitor ?? 0)} detail="Rata-rata kunjungan per ID" icon={Repeat} accent="gold" />
            <MetricCard label="PENGUNJUNG KEMBALI" value={formatNumber(returningVisitors)} detail={formatDecimal(returningPercent) + "% dari pengunjung periode ini"} icon={Zap} accent="green" />
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#1B1A19]/80 p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[#817A73]">PENGUNJUNG HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[#F1EBDD]">{formatNumber(summary.today_visitors)}</p></div>
              <Users size={19} className="text-[#D6AD4F]" />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#1B1A19]/80 p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[#817A73]">SESI HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[#F1EBDD]">{formatNumber(summary.today_sessions)}</p></div>
              <Layers size={19} className="text-[#E77D79]" />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#1B1A19]/80 p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[#817A73]">TAMPILAN HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[#F1EBDD]">{formatNumber(summary.today_page_views)}</p></div>
              <Eye size={19} className="text-[#86A9D0]" />
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
            <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#1B1A19]/90 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <PanelTitle eyebrow="TRAFFIC OVERVIEW" title="Aktivitas harian" detail="Bandingkan volume pengunjung, sesi, dan tampilan halaman." />
                <div className="flex w-fit rounded-xl border border-white/[0.07] bg-black/20 p-1">
                  {CHART_OPTIONS.map((option) => (
                    <button key={option.key} type="button" onClick={() => setMetric(option.key)} aria-pressed={metric === option.key}
                      className={"rounded-lg px-2.5 py-2 text-[10px] font-bold transition " + (metric === option.key ? "bg-white/[0.09] text-[#F1EBDD]" : "text-[#817A73] hover:text-[#D8D2C7]")}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6 overflow-x-auto pb-2">
                <div className="flex h-56 min-w-[620px] items-end gap-1.5 border-b border-white/[0.07] px-1 sm:gap-2">
                  {trend.map((item, index) => {
                    const value = item[metric];
                    const step = trend.length > 60 ? 14 : trend.length > 14 ? 5 : 2;
                    const showLabel = trend.length <= 10 || index % step === 0 || index === trend.length - 1;
                    return (
                      <div key={item.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title={formatDay(item.date) + ": " + formatNumber(value)}>
                        <span className="text-[9px] tabular-nums text-[#A3A099]">{trend.length <= 10 ? formatNumber(value) : value > 0 && showLabel ? formatNumber(value) : ""}</span>
                        <div className="flex h-[76%] w-full items-end justify-center">
                          <div className={"w-full max-w-8 rounded-t-md bg-gradient-to-t " + chartOption.color + " transition-all duration-500"}
                            style={{ height: Math.max(2, (value / chartMax) * 100) + "%", opacity: value > 0 ? 1 : 0.25 }} />
                        </div>
                        <span className="whitespace-nowrap text-[9px] text-[#817A73]">{showLabel ? formatDay(item.date) : ""}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-[#817A73]">
                <span>{days} hari terakhir · zona waktu Jakarta</span>
                <span className="font-semibold text-[#D8D2C7]">{formatNumber(trend.reduce((total, item) => total + item[metric], 0)) + " " + chartOption.label.toLowerCase()}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#1B1A19]/90 p-4 sm:p-5">
              <PanelTitle eyebrow="AUDIENCE" title="Pengunjung baru & kembali" detail="Berdasarkan ID browser yang pertama kali tercatat." />
              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <div><p className="text-xs text-[#A3A099]">Pengunjung baru</p><p className="mt-1 text-2xl font-black tabular-nums text-[#F1EBDD]">{formatNumber(newVisitors)}</p></div>
                    <span className="text-xs font-semibold text-[#D6AD4F]">{formatDecimal(newPercent)}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#302D29]"><div className="h-full rounded-full bg-gradient-to-r from-[#D9B66D] to-[#B8860B] transition-all" style={{ width: newPercent + "%" }} /></div>
                </div>
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <div><p className="text-xs text-[#A3A099]">Pengunjung kembali</p><p className="mt-1 text-2xl font-black tabular-nums text-[#F1EBDD]">{formatNumber(returningVisitors)}</p></div>
                    <span className="text-xs font-semibold text-emerald-300">{formatDecimal(returningPercent)}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#302D29]"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all" style={{ width: returningPercent + "%" }} /></div>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                <div className="flex items-center justify-between text-xs"><span className="text-[#817A73]">Total ID pengunjung periode ini</span><span className="font-bold tabular-nums text-[#F1EBDD]">{formatNumber(periodVisitors)}</span></div>
                <p className="mt-2 text-[10px] leading-5 text-[#817A73]">Pengunjung kembali berarti ID yang sudah pernah tercatat sebelum rentang waktu yang dipilih.</p>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-[#1B1A19]/90 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle eyebrow="CONTENT PERFORMANCE" title="Halaman terpopuler" detail={"Paling sering dibuka selama " + days + " hari terakhir."} />
                <BarChart3 size={19} className="text-[#D6AD4F]" />
              </div>
              {summary.top_pages.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {summary.top_pages.map((page, index) => {
                    const maxViews = Math.max(1, ...summary.top_pages.map((item) => item.views));
                    return (
                      <div key={page.path}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="flex min-w-0 items-center gap-2 text-[#D8D2C7]">
                            <span className="w-5 shrink-0 text-[10px] font-bold text-[#B8860B]">{String(index + 1).padStart(2, "0")}</span>
                            <span className="truncate">{formatPath(page.path)}</span>
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-[#A3A099]">{formatNumber(page.views)} <span className="font-normal">views</span></span>
                        </div>
                        <div className="ml-7 mt-2 h-1.5 overflow-hidden rounded-full bg-[#302D29]">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#B8860B] to-[#C93438]" style={{ width: (page.views / maxViews) * 100 + "%" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <p className="mt-8 text-center text-xs text-[#817A73]">Belum ada data halaman pada periode ini.</p>}
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#1B1A19]/90 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle eyebrow="LIVE PAGES" title="Halaman yang sedang dibuka" detail="Halaman dengan sesi aktif dalam 45 detik terakhir." />
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300"><Activity size={16} /></span>
              </div>
              {engagement && engagement.active_pages.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {engagement.active_pages.map((page) => (
                    <div key={page.path} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_9px_rgba(52,211,153,0.6)]" />
                        <span className="truncate text-xs font-semibold text-[#D8D2C7]">{formatPath(page.path)}</span>
                      </div>
                      <span className="shrink-0 text-[10px] tabular-nums text-[#A3A099]">{formatNumber(page.visitors)} pengunjung · {formatNumber(page.sessions)} sesi</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/[0.09] p-6 text-center">
                  <p className="text-xs text-[#A3A099]">Belum ada pengunjung aktif.</p>
                  <p className="mt-1 text-[10px] text-[#817A73]">Halaman aktif muncul saat ada sesi yang mengirim heartbeat.</p>
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <MetricCard label="TOTAL ID UNIK SEUMUR HIDUP" value={formatNumber(summary.total_visitors)} detail="Satu ID browser/perangkat dihitung satu kali" icon={Users} accent="gold" />
            <MetricCard label="TOTAL SESI TERCATAT" value={formatNumber(summary.total_sessions)} detail="Sesi tab/browser yang pernah tercatat" icon={Layers} accent="red" />
            <MetricCard label="RATA-RATA SESI / ID" value={formatDecimal(summary.total_visitors > 0 ? summary.total_sessions / summary.total_visitors : 0)} detail="Rata-rata sesi dari seluruh ID unik" icon={Repeat} accent="blue" />
          </section>
        </>
      ) : null}

      <footer className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#B8860B]/20 bg-[#B8860B]/[0.07] text-[#D6AD4F]"><Eye size={15} /></span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-[#C9B98D]">PRIVASI & CARA PENGHITUNGAN</p>
            <p className="mt-1 text-[11px] leading-5 text-[#817A73]">
              Pengunjung unik dihitung dari ID acak yang tersimpan di browser pada domain ini. Membuka banyak halaman atau membuat sesi baru di browser yang sama tidak menambah jumlah pengunjung unik. Browser, profil, perangkat, atau domain berbeda dapat memiliki ID berbeda. Fude tidak merekam alamat IP, email, query URL, maupun isi aktivitas belajar.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
