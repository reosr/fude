"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock3,
  Eye,
  Globe2,
  Inbox,
  Layers,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Repeat,
  Smartphone,
  Tablet,
  Trash2,
  Users,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import FeedbackInbox from "@/components/admin/FeedbackInbox";
import "@/app/profil/fude-profile-themes.css";
import "@/app/admin/admin.css";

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

type LiveMinute = {
  time: string;
  visitors: number;
  sessions: number;
  page_views: number;
};

type RealtimeAnalytics = {
  active_visitors: number;
  active_sessions: number;
  unique_visitors_60m: number;
  page_views_60m: number;
  sessions_60m: number;
  minutes: LiveMinute[];
  last_pageview_at: string | null;
  updated_at: string;
};

type AcquisitionSource = {
  category: "direct" | "search" | "social" | "referral" | "campaign" | "unknown";
  detail: string | null;
  medium: string | null;
  campaign: string | null;
  sessions: number;
  visitors: number;
};

type DeviceMetric = {
  device_type: "mobile" | "tablet" | "desktop" | "unknown";
  sessions: number;
  visitors: number;
};

type AcquisitionSummary = {
  total_sessions: number;
  total_visitors: number;
  sources: AcquisitionSource[];
  devices: DeviceMetric[];
  updated_at: string;
};

type PeriodMetrics = {
  visitors: number;
  sessions: number;
  page_views: number;
  average_duration_seconds: number;
};

type PeriodComparison = {
  days: number;
  current: PeriodMetrics;
  previous: PeriodMetrics;
  current_start: string;
  current_end: string;
  previous_start: string;
  previous_end: string;
  updated_at: string;
};

type JourneyTransition = {
  from_path: string;
  to_path: string;
  visits: number;
  sessions: number;
};

type JourneyPageMetric = {
  path: string;
  sessions: number;
};

type JourneySummary = {
  total_sessions: number;
  transitions: JourneyTransition[];
  entry_pages: JourneyPageMetric[];
  last_pages: JourneyPageMetric[];
  updated_at: string;
};

type UsageFunnel = {
  visitors: number;
  sessions: number;
  logged_in_visitors: number;
  new_accounts: number;
  learning_visitors: number;
  quiz_visitors: number;
  quiz_completions: number;
  bab_quiz_completions: number;
  jlpt_quiz_completions: number;
  returning_visitors: number;
  updated_at: string;
};

type MaterialMetric = {
  category: "bab" | "irodori" | "jlpt";
  key: string;
  label: string;
  opened_visitors: number;
  opened_sessions: number;
  completed_visitors: number;
  completed_sessions: number;
  completion_rate: number;
};

type MaterialPerformance = {
  total_materials: number;
  opened_materials: number;
  completed_materials: number;
  materials: MaterialMetric[];
  updated_at: string;
};

type RetentionMeasure = {
  eligible_visitors: number | null;
  retained_visitors: number | null;
  rate: number | null;
};

type RetentionCohort = {
  date: string;
  cohort_size: number;
  day_1: RetentionMeasure;
  day_7: RetentionMeasure;
  day_30: RetentionMeasure;
};

type RetentionSummary = {
  days: number;
  cohort_start: string;
  cohort_end: string;
  cohort_count: number;
  cohort_visitors: number;
  day_1: RetentionMeasure;
  day_7: RetentionMeasure;
  day_30: RetentionMeasure;
  cohorts: RetentionCohort[];
  updated_at: string;
};

type LearningRetentionMeasure = {
  eligible_visitors: number;
  retained_visitors: number;
  rate: number | null;
  quiz_visitors: number;
  quiz_rate: number | null;
};

type LearningRetentionCohort = {
  date: string;
  cohort_size: number;
  day_1: number | null;
  day_7: number | null;
  day_30: number | null;
};

type RepeatedMaterial = {
  category: "bab" | "irodori" | "jlpt";
  key: string;
  label: string;
  repeat_visitors: number;
  revisit_days: number;
  unique_visitors: number;
};

type LearningRetentionSummary = {
  days: number;
  cohort_start: string;
  cohort_end: string;
  cohort_count: number;
  cohort_visitors: number;
  day_1: LearningRetentionMeasure;
  day_7: LearningRetentionMeasure;
  day_30: LearningRetentionMeasure;
  cohorts: LearningRetentionCohort[];
  repeat_materials: RepeatedMaterial[];
  updated_at: string;
};

const RANGES = [7, 30, 90] as const;
type ChartMetric = "visitors" | "sessions" | "page_views";
const CHART_OPTIONS: { key: ChartMetric; label: string; color: string }[] = [
  { key: "visitors", label: "Pengunjung", color: "from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-accent-deep))]" },
  { key: "sessions", label: "Sesi", color: "from-[rgb(var(--fp-gold-bright))] to-[rgb(var(--fp-accent))]" },
  { key: "page_views", label: "Tampilan", color: "from-[rgb(var(--fp-success))] to-[rgb(var(--fp-success))]" },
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

function formatSource(source: AcquisitionSource): string {
  const labels: Record<AcquisitionSource["category"], string> = {
    direct: "Direct",
    search: "Mesin pencari",
    social: "Media sosial",
    referral: "Referral",
    campaign: "Kampanye",
    unknown: "Belum diketahui",
  };
  if (source.category === "campaign" && source.detail) {
    return labels[source.category] + " · " + source.detail;
  }
  return labels[source.category];
}

function formatDevice(device: DeviceMetric["device_type"]): string {
  const labels: Record<DeviceMetric["device_type"], string> = {
    mobile: "Ponsel",
    tablet: "Tablet",
    desktop: "Desktop",
    unknown: "Belum diketahui",
  };
  return labels[device];
}

function getPeriodChange(current: number, previous: number): {
  label: string;
  direction: "up" | "down" | "same";
} {
  if (previous === 0) {
    if (current === 0) return { label: "Tetap 0", direction: "same" };
    return { label: "Baru tercatat", direction: "up" };
  }

  const percentage = ((current - previous) / previous) * 100;
  const direction = percentage > 0 ? "up" : percentage < 0 ? "down" : "same";
  const sign = percentage > 0 ? "+" : "";
  return {
    label: sign + formatDecimal(percentage) + "%",
    direction,
  };
}

function ComparisonCard({
  label,
  current,
  previous,
  formatValue,
  icon: Icon,
}: {
  label: string;
  current: number;
  previous: number;
  formatValue: (value: number) => string;
  icon: typeof Users;
}) {
  const change = getPeriodChange(current, previous);
  const changeClass =
    change.direction === "up"
      ? "border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-success)/0.08)] text-[rgb(var(--fp-success))]"
      : change.direction === "down"
        ? "border-[rgb(var(--fp-gold-bright)/0.2)] bg-[rgb(var(--fp-gold-bright)/0.08)] text-[rgb(var(--fp-gold-pale))]"
        : "border-[rgb(var(--fp-dim)/0.25)] bg-[rgb(var(--fp-dim)/0.08)] text-[rgb(var(--fp-muted))]";

  return (
    <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold tracking-[0.14em] text-[rgb(var(--fp-muted))]">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-4 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">
        {formatValue(current)}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] text-[rgb(var(--fp-muted))]">
          Sebelumnya {formatValue(previous)}
        </span>
        <span className={"rounded-lg border px-2 py-1 text-[10px] font-bold tabular-nums " + changeClass}>
          {change.direction === "up" ? "↑ " : change.direction === "down" ? "↓ " : "→ "}
          {change.label}
        </span>
      </div>
    </section>
  );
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
    gold: "border-[rgb(var(--fp-gold-bright)/0.25)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-bright))]",
    red: "border-[rgb(var(--fp-gold-bright)/0.25)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-pale))]",
    blue: "border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.07)] text-[rgb(var(--fp-gold-bright))]",
    green: "border-[rgb(var(--fp-success)/0.25)] bg-[rgb(var(--fp-success)/0.07)] text-[rgb(var(--fp-success))]",
  };

  return (
    <section className="group relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 shadow-[0_16px_40px_rgba(2,8,23,0.24)] transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.4)] sm:p-5">
      <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl" />
      <div className="relative flex items-center justify-between gap-3">
        <p className="text-[10px] font-bold tracking-[0.15em] text-[rgb(var(--fp-muted))]">{label}</p>
        <span className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border " + accents[accent]}>
          <Icon size={17} />
        </span>
      </div>
      <div className="relative mt-4 flex items-center gap-2">
        <p className="text-3xl font-black tabular-nums tracking-tight text-[rgb(var(--fp-text))]">{value}</p>
        {live && (
          <span className="relative flex h-2.5 w-2.5" aria-label="Aktif sekarang">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
        )}
      </div>
      <p className="relative mt-1.5 text-xs leading-5 text-[rgb(var(--fp-muted))]">{detail}</p>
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
      <p className="text-[9px] font-bold tracking-[0.2em] text-[rgb(var(--fp-accent))]">{eyebrow}</p>
      <h2 className="mt-1 text-sm font-bold text-[rgb(var(--fp-text))]">{title}</h2>
      {detail && <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-muted))]">{detail}</p>}
    </div>
  );
}

export default function AnalyticsDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const [metric, setMetric] = useState<ChartMetric>("visitors");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [engagement, setEngagement] = useState<EngagementSummary | null>(null);
  const [liveStats, setLiveStats] = useState<RealtimeAnalytics | null>(null);
  const [acquisition, setAcquisition] = useState<AcquisitionSummary | null>(null);
  const [comparison, setComparison] = useState<PeriodComparison | null>(null);
  const [journey, setJourney] = useState<JourneySummary | null>(null);
  const [funnel, setFunnel] = useState<UsageFunnel | null>(null);
  const [materials, setMaterials] = useState<MaterialPerformance | null>(null);
  const [retention, setRetention] = useState<RetentionSummary | null>(null);
  const [learningRetention, setLearningRetention] = useState<LearningRetentionSummary | null>(null);
  const [liveMetric, setLiveMetric] = useState<"visitors" | "page_views">("visitors");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  useBodyScrollLock(showResetConfirm);
  const [activeTab, setActiveTab] = useState<"ringkasan" | "retensi" | "akuisisi" | "materi" | "masukan">("ringkasan");
  const [feedbackUnread, setFeedbackUnread] = useState(0);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [summaryResult, engagementResult, liveResult, acquisitionResult, comparisonResult, journeyResult, funnelResult, materialsResult, retentionResult, learningRetentionResult] = await Promise.all([
        supabase.rpc("fude_admin_analytics_summary", { p_days: days }),
        supabase.rpc("fude_admin_analytics_engagement", { p_days: days }),
        supabase.rpc("fude_admin_analytics_realtime", { p_minutes: 60 }),
        supabase.rpc("fude_admin_analytics_acquisition", { p_days: days }),
        supabase.rpc("fude_admin_analytics_comparison", { p_days: days }),
        supabase.rpc("fude_admin_analytics_journey", { p_days: days }),
        supabase.rpc("fude_admin_analytics_funnel", { p_days: days }),
        supabase.rpc("fude_admin_analytics_materials", { p_days: days }),
        supabase.rpc("fude_admin_analytics_retention", { p_days: days }),
        supabase.rpc("fude_admin_analytics_learning_retention", { p_days: days }),
      ]);
      const requestError =
        summaryResult.error ||
        engagementResult.error ||
        liveResult.error ||
        acquisitionResult.error ||
        comparisonResult.error ||
        journeyResult.error;

      if (requestError) {
        const message = requestError.message || "";
        if (message.includes("ADMIN_REQUIRED")) {
          setError("Akun ini belum terdaftar sebagai admin Fude.");
        } else if (message.includes("fude_admin_analytics_comparison")) {
          setError("Perbandingan periode belum aktif. Jalankan migration 20261209000900_fude_analytics_period_comparison.sql di Supabase.");
        } else if (message.includes("fude_admin_analytics_journey")) {
          setError("Analitik perjalanan halaman belum aktif. Jalankan migration 20261209001000_fude_analytics_journey.sql di Supabase.");
        } else if (message.includes("fude_admin_analytics_acquisition")) {
          setError("Analitik sumber dan perangkat belum aktif. Jalankan migration 20261209000800_fude_analytics_acquisition.sql di Supabase.");
        } else if (message.includes("fude_admin_analytics_realtime")) {
          setError("Grafik realtime belum aktif. Jalankan migration 20261209000500_fude_analytics_realtime.sql di Supabase.");
        } else if (
          message.includes("fude_admin_analytics_engagement") ||
          message.includes("PGRST202")
        ) {
          setError("Analitik lanjutan belum aktif. Pastikan migration 20261209000400_fude_analytics_engagement.sql sudah dijalankan di Supabase.");
        } else {
          setError("Data analitik belum bisa dimuat. Periksa koneksi dan migration Supabase.");
        }
      } else {
        const journeyData = journeyResult.data as JourneySummary;
        const journeySchemaReady = Array.isArray(journeyData?.last_pages);

        setSummary(summaryResult.data as AnalyticsSummary);
        setEngagement(engagementResult.data as EngagementSummary);
        setLiveStats(liveResult.data as RealtimeAnalytics);
        setAcquisition(acquisitionResult.data as AcquisitionSummary);
        const funnelData = funnelResult.data as UsageFunnel | null;
        const funnelSchemaReady = !funnelResult.error && typeof funnelData?.visitors === "number";
        const materialsData = materialsResult.data as MaterialPerformance | null;
        const materialsSchemaReady =
          !materialsResult.error && Array.isArray(materialsData?.materials);
        const retentionData = retentionResult.data as RetentionSummary | null;
        const retentionSchemaReady =
          !retentionResult.error && Array.isArray(retentionData?.cohorts);
        const learningRetentionData = learningRetentionResult.data as LearningRetentionSummary | null;
        const learningRetentionSchemaReady =
          !learningRetentionResult.error &&
          Array.isArray(learningRetentionData?.cohorts) &&
          Array.isArray(learningRetentionData?.repeat_materials);

        setComparison(comparisonResult.data as PeriodComparison);
        setJourney(journeySchemaReady ? journeyData : null);
        setFunnel(funnelSchemaReady ? funnelData : null);
        setMaterials(materialsSchemaReady ? materialsData : null);
        setRetention(retentionSchemaReady ? retentionData : null);
        setLearningRetention(learningRetentionSchemaReady ? learningRetentionData : null);
        setError(
          !journeySchemaReady
            ? "Analitik perjalanan perlu diperbarui. Jalankan migration 20261209001200_fude_analytics_journey_accuracy.sql di Supabase."
            : !funnelSchemaReady
              ? "Funnel penggunaan belum aktif. Jalankan migration 20261209001300_fude_analytics_funnel.sql di Supabase."
              : !materialsSchemaReady
                ? "Performa materi belum aktif. Jalankan migration 20261210001500_fude_analytics_material_performance.sql di Supabase."
                : !retentionSchemaReady
                  ? "Retensi pengunjung belum aktif. Jalankan migration 20261210001700_fude_analytics_retention.sql di Supabase."
                  : !learningRetentionSchemaReady
                    ? "Retensi pembelajar belum aktif. Jalankan migration 20261210001800_fude_analytics_learning_retention.sql di Supabase."
                    : ""
        );
        setLastUpdated(new Date());
      }
    } catch {
      setError("Koneksi analitik terputus. Periksa jaringan lalu coba lagi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [days, supabase]);

  const resetAnalytics = useCallback(async () => {
    setResetting(true);
    setResetError("");
    setResetSuccess("");

    try {
      const { error: resetRpcError } = await supabase.rpc("fude_admin_analytics_reset");

      if (resetRpcError) {
        const message = resetRpcError.message || "";
        if (message.includes("ADMIN_REQUIRED")) {
          setResetError("Akun ini tidak memiliki izin untuk mereset analitik.");
        } else if (message.includes("fude_admin_analytics_reset") || message.includes("PGRST202")) {
          setResetError("Fitur reset belum aktif. Jalankan migration 20261209001100_fude_analytics_reset.sql di Supabase.");
        } else {
          setResetError("Data analitik belum berhasil direset. Periksa koneksi lalu coba lagi.");
        }
        return;
      }

      setShowResetConfirm(false);
      setSummary(null);
      setEngagement(null);
      setLiveStats(null);
      setAcquisition(null);
      setComparison(null);
      setJourney(null);
      setFunnel(null);
      setMaterials(null);
      setRetention(null);
      setLearningRetention(null);
      setLoading(true);
      await refresh();
      setResetSuccess("Semua data analitik berhasil direset. Penghitungan dimulai kembali dari nol.");
    } catch {
      setResetError("Koneksi terputus. Reset belum dapat dipastikan berhasil.");
    } finally {
      setResetting(false);
    }
  }, [refresh, supabase]);

  useEffect(() => {
    // Jalankan pemuatan awal setelah effect selesai agar tidak memicu
    // react-hooks/set-state-in-effect secara sinkron.
    const initialRefresh = window.setTimeout(() => {
      void refresh();
    }, 0);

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
      window.clearTimeout(initialRefresh);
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
  const liveMinutes = liveStats?.minutes ?? [];
  const liveChartMax = Math.max(
    1,
    ...liveMinutes.map((item) => item[liveMetric])
  );
  const currentLiveValue = liveStats?.active_visitors ?? summary?.active_visitors ?? 0;
  const sourceRows = acquisition?.sources ?? [];
  const deviceRows = acquisition?.devices ?? [];
  const maxSourceSessions = Math.max(1, ...sourceRows.map((source) => source.sessions));

  return (
    <div className="admin-dash mx-auto max-w-7xl space-y-4 pb-12">
      <header className="relative isolate overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.5)] bg-[linear-gradient(118deg,rgba(14,116,144,0.23),rgba(17,27,43,0.97)_47%,rgba(49,46,129,0.28))] p-5 shadow-[0_24px_70px_rgba(2,8,23,0.3)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[rgb(var(--fp-accent)/0.12)] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-[rgb(var(--fp-gold)/0.12)] blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[9px] font-black tracking-[0.28em] text-[rgb(var(--fp-gold-bright))]">
              <span className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-accent))]" />
              FUDE · INSIGHT CENTER
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[rgb(var(--fp-text))] sm:text-3xl">Analitik Pengunjung</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[rgb(var(--fp-muted))]">
              Ringkasan lalu lintas, kebiasaan kunjungan, dan aktivitas halaman Fude.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-deep)/0.55)] p-1">
              {RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDays(range)}
                  aria-pressed={days === range}
                  className={"rounded-lg px-3 py-2 text-xs font-bold transition " + (
                    days === range
                      ? "bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-gold-bright))] shadow-sm"
                      : "text-[rgb(var(--fp-muted))] hover:bg-white/[0.05] hover:text-[rgb(var(--fp-text))]"
                  )}
                >
                  {range} hari
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setResetError("");
                setResetSuccess("");
                setShowResetConfirm(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-400/25 bg-red-400/[0.07] px-3 text-xs font-bold text-red-200 transition hover:bg-red-400/[0.14]"
            >
              <Trash2 size={14} />
              <span>Reset data</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void refresh();
              }}
              disabled={refreshing}
              aria-label="Perbarui analitik"
              title="Perbarui sekarang"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-deep)/0.55)] text-[rgb(var(--fp-gold-bright))] transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgb(var(--fp-line)/0.14)]/70 pt-4 text-[11px] text-[rgb(var(--fp-muted))]">
          <span className="inline-flex items-center gap-2">
            <span className={"h-2 w-2 rounded-full " + (
              realtimeConnected
                ? "bg-[rgb(var(--fp-success))] shadow-[0_0_10px_rgba(45,212,191,0.7)]"
                : "bg-[rgb(var(--fp-gold-bright))]"
            )} />
            {realtimeConnected ? "Realtime aktif · berbasis event" : "Polling cadangan aktif · realtime menghubungkan"}
          </span>
          <span>Cadangan pembaruan setiap 15 detik</span>
          {lastUpdated && <span className="ml-auto">Terakhir diperbarui {lastUpdated.toLocaleTimeString("id-ID")}</span>}
        </div>
      </header>

      {resetSuccess && (
        <div role="status" className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-4 text-sm leading-6 text-emerald-200">
          {resetSuccess}
        </div>
      )}

      {showResetConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgb(var(--fp-bg)/0.8)] p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="analytics-reset-title"
            className="w-full max-w-md rounded-3xl border border-red-400/25 bg-[rgb(var(--fp-card))] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:p-6"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-red-400/25 bg-red-400/[0.09] text-red-200">
              <Trash2 size={19} />
            </div>
            <h2 id="analytics-reset-title" className="mt-4 text-lg font-bold text-[rgb(var(--fp-text))]">
              Reset semua data analitik?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[rgb(var(--fp-muted))]">
              Semua riwayat pengunjung, sesi, tampilan halaman, grafik, sumber dan perangkat, perjalanan antarhalaman, serta event funnel akan dihapus permanen.
            </p>
            <p className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2.5 text-xs leading-5 text-emerald-100">
              Daftar admin, akun pengguna, progres belajar, XP, dan hasil JLPT tidak akan dihapus.
            </p>
            {resetError && (
              <p role="alert" className="mt-3 rounded-xl border border-red-400/25 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-5 text-red-200">
                {resetError}
              </p>
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  setResetError("");
                }}
                disabled={resetting}
                className="rounded-xl border border-[rgb(var(--fp-line)/0.14)] px-4 py-2.5 text-xs font-bold text-[rgb(var(--fp-text))] transition hover:bg-white/[0.05] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void resetAnalytics()}
                disabled={resetting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-xs font-bold text-red-100 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} />
                {resetting ? "Mereset..." : "Ya, reset semua data"}
              </button>
            </div>
          </section>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/[0.08] p-4 text-sm leading-6 text-red-200">
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card))] p-10 text-center text-sm text-[rgb(var(--fp-muted))]">
          Memuat data analitik...
        </div>
      ) : summary ? (
        <>
          <div role="tablist" aria-label="Kelompok analitik" className="admin-tabs">
            {([
              { id: "ringkasan", label: "RINGKASAN", icon: Activity },
              { id: "retensi", label: "RETENSI", icon: Repeat },
              { id: "akuisisi", label: "AKUISISI", icon: Globe2 },
              { id: "materi", label: "MATERI", icon: BookOpen },
              { id: "masukan", label: "MASUKAN", icon: Inbox },
            ] as const).map((tab) => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} className="admin-tab" onClick={() => setActiveTab(tab.id)}>
                  <Icon size={13} />
                  {tab.label}
                  {tab.id === "masukan" && feedbackUnread > 0 && (
                    <span className="admin-tab__badge">
                      {feedbackUnread > 99 ? "99+" : feedbackUnread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {activeTab === "ringkasan" && (
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="PENGUNJUNG AKTIF"
              value={formatNumber(currentLiveValue)}
              detail={formatNumber(liveStats?.active_sessions ?? summary.active_sessions) + " sesi dalam 45 detik terakhir · /admin tidak dihitung"}
              icon={Activity}
              accent="green"
              live
            />
            <MetricCard label={"PENGUNJUNG UNIK · " + days + " HARI"} value={formatNumber(summary.period_visitors)} detail="ID browser/perangkat yang berbeda" icon={Users} accent="gold" />
            <MetricCard label={"TAMPILAN HALAMAN · " + days + " HARI"} value={formatNumber(summary.period_page_views)} detail="Total halaman yang dibuka" icon={Eye} accent="blue" />
            <MetricCard label="RATA-RATA DURASI" value={formatDuration(summary.average_duration_seconds)} detail="Waktu aktif per sesi pada periode ini" icon={Clock3} accent="red" />
          </section>
          )}

          {activeTab === "ringkasan" && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard label="TOTAL SESI" value={formatNumber(summary.period_sessions)} detail={"Dalam " + days + " hari terakhir"} icon={Layers} accent="red" />
            <MetricCard label="HALAMAN / SESI" value={formatDecimal(engagement?.average_pages_per_session ?? 0)} detail="Rata-rata halaman yang dibuka" icon={MousePointerClick} accent="blue" />
            <MetricCard label="SESI / PENGUNJUNG" value={formatDecimal(engagement?.sessions_per_visitor ?? 0)} detail="Rata-rata kunjungan per ID" icon={Repeat} accent="gold" />
            <MetricCard label="PENGUNJUNG KEMBALI" value={formatNumber(returningVisitors)} detail={formatDecimal(returningPercent) + "% dari pengunjung periode ini"} icon={Zap} accent="green" />
          </section>
          )}

          {activeTab === "retensi" && (
          <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <PanelTitle
                eyebrow="USER RETENTION"
                title="Retensi pengunjung"
                detail="Persentase pengunjung yang kembali tepat pada hari ke-1, ke-7, dan ke-30 sejak pertama kali tercatat."
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold-bright)/0.2)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-bright))]">
                <Repeat size={17} />
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {([
                { key: "day_1", label: "RETENSI HARI KE-1", description: "Kembali pada hari berikutnya" },
                { key: "day_7", label: "RETENSI HARI KE-7", description: "Kembali tujuh hari setelah kunjungan pertama" },
                { key: "day_30", label: "RETENSI HARI KE-30", description: "Kembali tiga puluh hari setelah kunjungan pertama" },
              ] as const).map((item) => {
                const measure = retention?.[item.key];
                const hasEligible = (measure?.eligible_visitors ?? 0) > 0;

                return (
                  <MetricCard
                    key={item.key}
                    label={item.label}
                    value={typeof measure?.rate === "number" ? formatDecimal(measure.rate) + "%" : "—"}
                    detail={
                      hasEligible
                        ? formatNumber(measure?.retained_visitors ?? 0) +
                          " dari " +
                          formatNumber(measure?.eligible_visitors ?? 0) +
                          " pengunjung"
                        : "Belum cukup data untuk dihitung"
                    }
                    icon={Repeat}
                    accent="blue"
                  />
                );
              })}
            </div>

            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Cohort harian terbaru</p>
                <span className="text-[10px] text-[rgb(var(--fp-dim))]">Maksimal 14 hari · zona Jakarta</span>
              </div>

              {retention && retention.cohorts.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-[rgb(var(--fp-line)/0.1)]">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="bg-[rgb(var(--fp-card-raised))] text-[10px] uppercase tracking-[0.1em] text-[rgb(var(--fp-muted))]">
                      <tr>
                        <th className="px-3 py-3 font-semibold">Tanggal cohort</th>
                        <th className="px-3 py-3 text-right font-semibold">Pengunjung</th>
                        <th className="px-3 py-3 text-right font-semibold">Hari 1</th>
                        <th className="px-3 py-3 text-right font-semibold">Hari 7</th>
                        <th className="px-3 py-3 text-right font-semibold">Hari 30</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {retention.cohorts.map((cohort) => (
                        <tr key={cohort.date} className="text-[rgb(var(--fp-text))]">
                          <td className="whitespace-nowrap px-3 py-3 tabular-nums">{cohort.date}</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(cohort.cohort_size)}</td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_1.rate === "number" ? formatDecimal(cohort.day_1.rate) + "%" : "—"}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_7.rate === "number" ? formatDecimal(cohort.day_7.rate) + "%" : "—"}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_30.rate === "number" ? formatDecimal(cohort.day_30.rate) + "%" : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.09] p-5 text-center">
                  <p className="text-xs text-[rgb(var(--fp-muted))]">Belum ada cohort produksi yang tercatat.</p>
                </div>
              )}
            </div>

            <p className="mt-4 text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
              Aktif berarti membuka minimal satu halaman pada tanggal tersebut. Cohort yang belum melewati hari target tidak masuk perhitungan. ID pengunjung berasal dari browser/perangkat, tidak digabung lintas perangkat. Data sebelum tracking produksi aktif tidak dihitung.
            </p>
          </section>
          )}

          {activeTab === "retensi" && (
          <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <PanelTitle
                eyebrow="LEARNER RETENTION"
                title="Retensi pembelajar"
                detail="Mengukur pengunjung yang kembali membuka modul belajar, bukan sekadar kembali ke halaman Fude."
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-success)/0.07)] text-[rgb(var(--fp-success))]">
                <BookOpen size={17} />
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {([
                { key: "day_1", label: "BELAJAR KEMBALI · HARI 1" },
                { key: "day_7", label: "BELAJAR KEMBALI · HARI 7" },
                { key: "day_30", label: "BELAJAR KEMBALI · HARI 30" },
              ] as const).map((item) => {
                const measure = learningRetention?.[item.key];
                const hasEligible = (measure?.eligible_visitors ?? 0) > 0;

                return (
                  <div key={item.key} className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-[rgb(var(--fp-muted))]">{item.label}</p>
                    <p className="mt-3 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">
                      {typeof measure?.rate === "number" ? formatDecimal(measure.rate) + "%" : "—"}
                    </p>
                    <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                      {hasEligible
                        ? formatNumber(measure?.retained_visitors ?? 0) +
                          " dari " +
                          formatNumber(measure?.eligible_visitors ?? 0) +
                          " pembelajar kembali"
                        : "Belum cukup data untuk dihitung"}
                    </p>
                    <div className="mt-3 border-t border-white/[0.07] pt-3">
                      <p className="text-[10px] text-[rgb(var(--fp-gold-bright))]">
                        Kuis selesai: {hasEligible ? formatNumber(measure?.quiz_visitors ?? 0) : "—"}
                        {typeof measure?.quiz_rate === "number" ? " · " + formatDecimal(measure.quiz_rate) + "%" : ""}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Retensi per cohort belajar</p>
                <span className="text-[10px] text-[rgb(var(--fp-dim))]">Maksimal 14 cohort terbaru</span>
              </div>
              {learningRetention && learningRetention.cohorts.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-[rgb(var(--fp-line)/0.1)]">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead className="bg-[rgb(var(--fp-card-raised))] text-[10px] uppercase tracking-[0.1em] text-[rgb(var(--fp-muted))]">
                      <tr>
                        <th className="px-3 py-3 font-semibold">Mulai belajar</th>
                        <th className="px-3 py-3 text-right font-semibold">Pembelajar</th>
                        <th className="px-3 py-3 text-right font-semibold">D1</th>
                        <th className="px-3 py-3 text-right font-semibold">D7</th>
                        <th className="px-3 py-3 text-right font-semibold">D30</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {learningRetention.cohorts.map((cohort) => (
                        <tr key={cohort.date} className="text-[rgb(var(--fp-text))]">
                          <td className="whitespace-nowrap px-3 py-3 tabular-nums">{cohort.date}</td>
                          <td className="px-3 py-3 text-right tabular-nums">{formatNumber(cohort.cohort_size)}</td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_1 === "number" ? formatDecimal(cohort.day_1) + "%" : "—"}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_7 === "number" ? formatDecimal(cohort.day_7) + "%" : "—"}
                          </td>
                          <td className="px-3 py-3 text-right tabular-nums">
                            {typeof cohort.day_30 === "number" ? formatDecimal(cohort.day_30) + "%" : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.09] p-5 text-center">
                  <p className="text-xs text-[rgb(var(--fp-muted))]">Belum ada cohort belajar yang tercatat.</p>
                </div>
              )}
            </div>

            <div className="mt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Materi yang dibuka kembali</p>
                <span className="text-[10px] text-[rgb(var(--fp-dim))]">Berbeda tanggal dalam {days} hari terakhir</span>
              </div>
              {learningRetention && learningRetention.repeat_materials.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-[rgb(var(--fp-line)/0.1)]">
                  {learningRetention.repeat_materials.map((material, index) => (
                    <div
                      key={material.category + "-" + material.key}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[rgb(var(--fp-card-deep)/0.8)] px-3 py-3 last:border-b-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-5 shrink-0 text-[10px] font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[rgb(var(--fp-text))]">{material.label}</p>
                          <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                            {material.category === "bab" ? "Minna no Nihongo / N3" : material.category === "irodori" ? "Irodori" : "JLPT"}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs font-bold tabular-nums text-[rgb(var(--fp-text))]">
                          {formatNumber(material.repeat_visitors)} pengunjung
                        </p>
                        <p className="mt-1 text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">
                          {formatNumber(material.revisit_days)} hari kunjungan ulang
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-white/[0.09] p-5 text-center">
                  <p className="text-xs text-[rgb(var(--fp-muted))]">Belum ada materi yang tercatat dibuka pada beberapa tanggal berbeda.</p>
                </div>
              )}
            </div>

            <p className="mt-4 text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
              Hari belajar dihitung saat pengunjung membuka modul Belajar, Irodori, JLPT, kosakata, konjugasi, flashcard, baca, terjemahan, bentuk kata, atau ungkapan praktis. Kuis dihitung ketika selesai, bukan saat mulai. Materi dibuka kembali berarti ID browser yang sama membuka materi tersebut pada lebih dari satu tanggal. Jawaban kuis dan isi materi tidak disimpan.
            </p>
          </section>
          )}

          {activeTab === "retensi" && (
          <section className="space-y-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <PanelTitle
                eyebrow="PERIOD COMPARISON"
                title="Perbandingan dengan periode sebelumnya"
                detail="Periode saat ini dibanding rentang sebelumnya dengan durasi waktu yang sama."
              />
              <span className="text-[10px] text-[rgb(var(--fp-dim))]">
                {days} hari · zona waktu Jakarta
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <ComparisonCard
                label="PENGUNJUNG UNIK"
                current={comparison?.current.visitors ?? 0}
                previous={comparison?.previous.visitors ?? 0}
                formatValue={formatNumber}
                icon={Users}
              />
              <ComparisonCard
                label="SESI"
                current={comparison?.current.sessions ?? 0}
                previous={comparison?.previous.sessions ?? 0}
                formatValue={formatNumber}
                icon={Layers}
              />
              <ComparisonCard
                label="TAMPILAN HALAMAN"
                current={comparison?.current.page_views ?? 0}
                previous={comparison?.previous.page_views ?? 0}
                formatValue={formatNumber}
                icon={Eye}
              />
              <ComparisonCard
                label="DURASI RATA-RATA"
                current={comparison?.current.average_duration_seconds ?? 0}
                previous={comparison?.previous.average_duration_seconds ?? 0}
                formatValue={formatDuration}
                icon={Clock3}
              />
            </div>
            <p className="text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
              Perubahan persentase dibandingkan rentang sebelumnya. Durasi rata-rata dihitung dari sesi yang dimulai pada masing-masing periode; sesi yang melintasi batas periode tetap masuk berdasarkan waktu mulainya.
            </p>
          </section>
          )}

          {activeTab === "akuisisi" && (
          <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <PanelTitle
                eyebrow="USAGE FUNNEL"
                title="Perjalanan penggunaan Fude"
                detail={"Tahapan penggunaan dalam " + days + " hari terakhir. Persentase dihitung dari semua pengunjung unik."}
              />
              <span className="text-[10px] text-[rgb(var(--fp-dim))]">Data agregat · tanpa email atau user ID</span>
            </div>

            {funnel ? (
              <>
                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
                  <div className="space-y-4">
                    {[
                      { label: "Pengunjung unik", value: funnel.visitors, detail: "ID browser/perangkat yang membuka Fude" },
                      { label: "Login dengan Google", value: funnel.logged_in_visitors, detail: "Pengunjung yang memiliki sesi login" },
                      { label: "Mulai belajar", value: funnel.learning_visitors, detail: "Membuka halaman materi atau fitur belajar" },
                      { label: "Menyelesaikan kuis", value: funnel.quiz_visitors, detail: "Menyelesaikan minimal satu kuis Bab atau JLPT" },
                    ].map((step, index) => {
                      const percent = funnel.visitors > 0
                        ? Math.min(100, (step.value / funnel.visitors) * 100)
                        : 0;
                      return (
                        <div key={step.label}>
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[rgb(var(--fp-text))]">{index + 1}. {step.label}</p>
                              <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-dim))]">{step.detail}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="text-sm font-bold tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(step.value)}</p>
                              <p className="text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">{formatDecimal(percent)}%</p>
                            </div>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold))] transition-all"
                              style={{ width: percent + "%" }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                      <p className="text-[9px] font-bold tracking-[0.12em] text-[rgb(var(--fp-muted))]">PENDAFTARAN BARU*</p>
                      <p className="mt-2 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(funnel.new_accounts)}</p>
                      <p className="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-dim))]">Browser dengan akun Fude yang baru dibuat</p>
                    </div>
                    <div className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                      <p className="text-[9px] font-bold tracking-[0.12em] text-[rgb(var(--fp-muted))]">KUNJUNGAN BERULANG</p>
                      <p className="mt-2 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(funnel.returning_visitors)}</p>
                      <p className="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-dim))]">ID browser dengan minimal 2 sesi</p>
                    </div>
                    <div className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                      <p className="text-[9px] font-bold tracking-[0.12em] text-[rgb(var(--fp-muted))]">KUIS BAB SELESAI</p>
                      <p className="mt-2 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(funnel.bab_quiz_completions)}</p>
                      <p className="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-dim))]">Penyelesaian kuis Minna no Nihongo</p>
                    </div>
                    <div className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                      <p className="text-[9px] font-bold tracking-[0.12em] text-[rgb(var(--fp-muted))]">SET JLPT SELESAI</p>
                      <p className="mt-2 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(funnel.jlpt_quiz_completions)}</p>
                      <p className="mt-1 text-[10px] leading-4 text-[rgb(var(--fp-dim))]">Penyelesaian set latihan JLPT</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgb(var(--fp-line)/0.1)] pt-3 text-[10px] text-[rgb(var(--fp-dim))]">
                  <span>Total penyelesaian kuis: {formatNumber(funnel.quiz_completions)}</span>
                  <span>*Pendaftaran baru dideteksi dari waktu pembuatan akun Supabase; dihitung berdasarkan ID browser, bukan identitas akun.</span>
                </div>
              </>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-white/[0.09] p-6 text-center">
                <p className="text-xs text-[rgb(var(--fp-muted))]">Data funnel belum tersedia.</p>
                <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Jalankan migration funnel, lalu aktivitas baru akan mulai direkam.</p>
              </div>
            )}
          </section>
          )}

          {activeTab === "ringkasan" && (
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.8)] p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[rgb(var(--fp-muted))]">PENGUNJUNG HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(summary.today_visitors)}</p></div>
              <Users size={19} className="text-[rgb(var(--fp-gold-bright))]" />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.8)] p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[rgb(var(--fp-muted))]">SESI HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(summary.today_sessions)}</p></div>
              <Layers size={19} className="text-[rgb(var(--fp-gold-bright))]" />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.8)] p-4">
              <div><p className="text-[9px] font-bold tracking-[0.16em] text-[rgb(var(--fp-muted))]">TAMPILAN HARI INI</p><p className="mt-1 text-xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(summary.today_page_views)}</p></div>
              <Eye size={19} className="text-[rgb(var(--fp-gold-bright))]" />
            </div>
          </section>
          )}

          {activeTab === "ringkasan" && (
          <section className="overflow-hidden rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.95)] p-4 shadow-[0_18px_45px_rgba(2,8,23,0.2)] sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[rgb(var(--fp-success))] opacity-60" />
                    <span className="relative h-2 w-2 rounded-full bg-[rgb(var(--fp-success))]" />
                  </span>
                  <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-success))]">LIVE · 60 MENIT TERAKHIR</p>
                </div>
                <h2 className="mt-2 text-base font-bold text-[rgb(var(--fp-text))]">Aktivitas pengunjung realtime</h2>
                <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-muted))]">
                  Setiap batang menunjukkan aktivitas per menit. Total unik menghitung browser yang beraktivitas dalam seluruh jendela 60 menit, termasuk sesi yang masih mengirim heartbeat.
                </p>
              </div>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="text-right">
                  <p className="text-[9px] font-bold tracking-[0.15em] text-[rgb(var(--fp-muted))]">AKTIF SEKARANG</p>
                  <p key={currentLiveValue} className="mt-1 text-3xl font-black tabular-nums text-[rgb(var(--fp-text))] animate-pulse">
                    {formatNumber(currentLiveValue)}
                  </p>
                </div>
                <div className="flex rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-deep)/0.55)] p-1">
                  <button
                    type="button"
                    onClick={() => setLiveMetric("visitors")}
                    aria-pressed={liveMetric === "visitors"}
                    className={"rounded-lg px-3 py-2 text-[10px] font-bold transition " + (
                      liveMetric === "visitors"
                        ? "bg-[rgb(var(--fp-accent)/0.2)] text-[rgb(var(--fp-gold-bright))]"
                        : "text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]"
                    )}
                  >
                    Pengunjung
                  </button>
                  <button
                    type="button"
                    onClick={() => setLiveMetric("page_views")}
                    aria-pressed={liveMetric === "page_views"}
                    className={"rounded-lg px-3 py-2 text-[10px] font-bold transition " + (
                      liveMetric === "page_views"
                        ? "bg-[rgb(var(--fp-success)/0.2)] text-[rgb(var(--fp-success))]"
                        : "text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]"
                    )}
                  >
                    Views
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto pb-2">
              <div className="relative h-[190px] min-w-[660px]">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between">
                  {[0, 1, 2, 3].map((line) => (
                    <div key={line} className="border-t border-dashed border-[rgb(var(--fp-line)/0.14)]/65" />
                  ))}
                </div>
                <div className="relative z-10 flex h-full items-end gap-[3px] px-1 pb-7">
                  {liveMinutes.map((item, index) => {
                    const value = item[liveMetric];
                    const height = value > 0 ? Math.max(4, (value / liveChartMax) * 86) : 0;
                    const emphasize = index === liveMinutes.length - 1;
                    return (
                      <div
                        key={item.time + "-" + index}
                        className="group/minute relative flex h-full min-w-0 flex-1 items-end justify-center"
                        title={
                          item.time + " · " +
                          formatNumber(item.visitors) + " pengunjung · " +
                          formatNumber(item.page_views) + " tampilan"
                        }
                      >
                        {value > 0 && (
                          <span
                            className="pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[rgb(var(--fp-card-deep)/0.9)] px-1 py-0.5 text-[8px] font-bold tabular-nums text-[rgb(var(--fp-gold-pale))] shadow-sm"
                            style={{ left: "50%", bottom: "calc(" + height + "% + 5px)" }}
                          >
                            {formatNumber(value)}
                          </span>
                        )}
                        <div className="relative w-full max-w-[2px] overflow-hidden rounded-full bg-[rgb(var(--fp-track))] transition-[height] duration-700 ease-out"
                          style={{ height: height + "%", opacity: value > 0 ? 1 : 0.38 }}>
                          <div className={"absolute inset-0 bg-gradient-to-t " + (
                            liveMetric === "visitors"
                              ? "from-[rgb(var(--fp-accent-deep))] to-[rgb(var(--fp-gold-bright))]"
                              : "from-[rgb(var(--fp-success))] to-[rgb(var(--fp-success))]"
                          )} />
                          {emphasize && value > 0 && (
                            <div className="absolute inset-x-0 top-0 h-px bg-white/80" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex min-w-[660px] justify-between px-1 text-[9px] text-[rgb(var(--fp-dim))]">
                <span>{liveMinutes[0]?.time ?? "—"}</span>
                <span>{liveMinutes[Math.floor(liveMinutes.length / 4)]?.time ?? ""}</span>
                <span>{liveMinutes[Math.floor(liveMinutes.length / 2)]?.time ?? ""}</span>
                <span>{liveMinutes[Math.floor((liveMinutes.length * 3) / 4)]?.time ?? ""}</span>
                <span>{liveMinutes[liveMinutes.length - 1]?.time ?? "Sekarang"}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(var(--fp-line)/0.14)]/70 pt-3 text-[10px] text-[rgb(var(--fp-muted))]">
              <span>
                {formatNumber(liveMetric === "visitors" ? (liveStats?.unique_visitors_60m ?? 0) : (liveStats?.page_views_60m ?? 0))} {liveMetric === "visitors" ? "pengunjung unik" : "tampilan halaman"} dalam 60 menit
              </span>
              <span>
                {formatNumber(liveStats?.active_sessions ?? 0)} sesi aktif · data diperbarui otomatis
              </span>
            </div>
          </section>
          )}

          {activeTab === "ringkasan" && (
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
            <div className="min-w-0 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <PanelTitle eyebrow="TRAFFIC OVERVIEW" title="Aktivitas harian" detail="Bandingkan volume pengunjung, sesi, dan tampilan halaman." />
                <div className="flex w-fit rounded-xl border border-white/[0.07] bg-black/20 p-1">
                  {CHART_OPTIONS.map((option) => (
                    <button key={option.key} type="button" onClick={() => setMetric(option.key)} aria-pressed={metric === option.key}
                      className={"rounded-lg px-2.5 py-2 text-[10px] font-bold transition " + (metric === option.key ? "bg-white/[0.09] text-[rgb(var(--fp-text))]" : "text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]")}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6 overflow-x-auto pb-2">
                <div className="relative h-[270px] min-w-[620px] pt-4">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-4 bottom-9 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div key={line} className="relative border-t border-dashed border-[rgb(var(--fp-line)/0.65)]">
                        <span className="absolute -left-0.5 -top-2.5 rounded bg-[rgb(var(--fp-card))] px-1 text-[9px] tabular-nums text-[rgb(var(--fp-dim))]">
                          {formatNumber(Math.round((chartMax * (4 - line)) / 4))}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="relative z-10 flex h-full items-end gap-1.5 px-1 pb-7 sm:gap-2">
                    {trend.map((item, index) => {
                      const value = item[metric];
                      const step = trend.length > 60 ? 14 : trend.length > 14 ? 5 : 2;
                      const showLabel = trend.length <= 10 || index % step === 0 || index === trend.length - 1;
                      const barHeight = value > 0 ? Math.max(3, (value / chartMax) * 100) : 0;
                      return (
                        <div
                          key={item.date}
                          className="group/bar flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                          title={formatDay(item.date) + ": " + formatNumber(value)}
                        >
                          <div className="flex min-h-0 w-full flex-1 items-end justify-center">
                            <div
                              className={"relative w-full max-w-3 overflow-hidden rounded-full border border-white/[0.08] bg-[rgb(var(--fp-track))] shadow-[0_5px_18px_rgba(34,211,238,0.08)] transition-all duration-300 group-hover/bar:brightness-125 " + (value > 0 ? "opacity-100" : "opacity-35")}
                              style={{ height: barHeight + "%" }}
                            >
                              <span className={"absolute inset-0 bg-gradient-to-t " + chartOption.color} />
                              <span className="absolute inset-x-0 top-0 h-px bg-white/55" />
                            </div>
                          </div>
                          <span className="mt-2 flex h-4 items-center whitespace-nowrap text-[9px] text-[rgb(var(--fp-dim))]">
                            {showLabel ? formatDay(item.date) : ""}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-[rgb(var(--fp-muted))]">
                <span>{days} hari terakhir · zona waktu Jakarta</span>
                <span className="font-semibold text-[rgb(var(--fp-text))]">{formatNumber(trend.reduce((total, item) => total + item[metric], 0)) + " " + chartOption.label.toLowerCase()}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <PanelTitle eyebrow="AUDIENCE" title="Pengunjung baru & kembali" detail="Dibedakan berdasarkan waktu pertama kali ID browser tercatat." />
              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <div><p className="text-xs text-[rgb(var(--fp-muted))]">Pengunjung baru</p><p className="mt-1 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(newVisitors)}</p></div>
                    <span className="text-xs font-semibold text-[rgb(var(--fp-gold-bright))]">{formatDecimal(newPercent)}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"><div className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold-bright))] to-[rgb(var(--fp-gold-bright))] transition-all" style={{ width: newPercent + "%" }} /></div>
                </div>
                <div>
                  <div className="flex items-end justify-between gap-3">
                    <div><p className="text-xs text-[rgb(var(--fp-muted))]">Pengunjung kembali</p><p className="mt-1 text-2xl font-black tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(returningVisitors)}</p></div>
                    <span className="text-xs font-semibold text-emerald-300">{formatDecimal(returningPercent)}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"><div className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold))] to-[rgb(var(--fp-gold-bright))] transition-all" style={{ width: returningPercent + "%" }} /></div>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                <div className="flex items-center justify-between text-xs"><span className="text-[rgb(var(--fp-muted))]">Total ID pengunjung periode ini</span><span className="font-bold tabular-nums text-[rgb(var(--fp-text))]">{formatNumber(periodVisitors)}</span></div>
                <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">Pengunjung baru: pertama kali tercatat dalam rentang ini. Pengunjung kembali: sudah tercatat sebelum awal rentang ini dan membuka halaman lagi selama periode ini. Kedua kategori tidak tumpang tindih.</p>
              </div>
            </div>
          </section>
          )}

          {activeTab === "akuisisi" && (
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_1fr]">
            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle
                  eyebrow="ACQUISITION"
                  title="Sumber pengunjung"
                  detail={"Asal sesi pengunjung selama " + days + " hari terakhir."}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold-bright)/0.2)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-bright))]">
                  <Globe2 size={17} />
                </span>
              </div>

              {sourceRows.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {sourceRows.map((source, index) => (
                    <div key={[
                      source.category,
                      source.detail ?? "",
                      source.medium ?? "",
                      source.campaign ?? "",
                      index,
                    ].join("-")}>
                      <div className="flex items-start justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[rgb(var(--fp-text))]">
                            {formatSource(source)}
                          </p>
                          {source.category !== "campaign" && source.detail && (
                            <p className="mt-0.5 truncate text-[10px] text-[rgb(var(--fp-dim))]">
                              {source.detail}
                            </p>
                          )}
                          {(source.medium || source.campaign) && (
                            <p className="mt-0.5 truncate text-[10px] text-[rgb(var(--fp-dim))]">
                              {source.medium ? "Medium: " + source.medium : ""}
                              {source.medium && source.campaign ? " · " : ""}
                              {source.campaign ? "Campaign: " + source.campaign : ""}
                            </p>
                          )}
                          {source.category === "unknown" && (
                            <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-dim))]">
                              Sesi lama sebelum tracking sumber aktif
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-bold tabular-nums text-[rgb(var(--fp-text))]">
                            {formatNumber(source.sessions)} sesi
                          </p>
                          <p className="mt-0.5 text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">
                            {formatNumber(source.visitors)} ID
                          </p>
                        </div>
                      </div>
                      <div className="ml-0 mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold))] transition-all"
                          style={{ width: (source.sessions / maxSourceSessions) * 100 + "%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-8 text-center text-xs text-[rgb(var(--fp-muted))]">
                  Data sumber akan muncul setelah ada kunjungan baru dengan tracker terbaru.
                </p>
              )}

              <div className="mt-5 rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                <p className="text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  Pengelompokan sumber dihitung per sesi. Satu ID browser dapat muncul di beberapa sumber apabila kembali melalui kanal yang berbeda.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle
                  eyebrow="DEVICES"
                  title="Perangkat pengunjung"
                  detail={"Perkiraan perangkat yang digunakan dalam " + days + " hari terakhir."}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-gold)/0.07)] text-[rgb(var(--fp-gold-bright))]">
                  <Monitor size={17} />
                </span>
              </div>

              {deviceRows.length > 0 ? (
                <div className="mt-5 space-y-5">
                  {deviceRows.map((device) => {
                    const DeviceIcon =
                      device.device_type === "mobile"
                        ? Smartphone
                        : device.device_type === "tablet"
                          ? Tablet
                          : Monitor;
                    const percent =
                      acquisition && acquisition.total_sessions > 0
                        ? (device.sessions / acquisition.total_sessions) * 100
                        : 0;
                    return (
                      <div key={device.device_type}>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgb(var(--fp-line)/0.14)] bg-[rgb(var(--fp-card-raised))] text-[rgb(var(--fp-gold-bright))]">
                              <DeviceIcon size={16} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[rgb(var(--fp-text))]">
                                {formatDevice(device.device_type)}
                              </p>
                              <p className="mt-0.5 text-[10px] text-[rgb(var(--fp-dim))]">
                                {formatNumber(device.visitors)} ID pengunjung
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-bold tabular-nums text-[rgb(var(--fp-text))]">
                              {formatNumber(device.sessions)}
                            </p>
                            <p className="text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">
                              {formatDecimal(percent)}%
                            </p>
                          </div>
                        </div>
                        <div className="ml-11 mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold))] to-[rgb(var(--fp-accent))] transition-all"
                            style={{ width: percent + "%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-8 text-center text-xs text-[rgb(var(--fp-muted))]">
                  Data perangkat akan muncul setelah ada kunjungan baru dengan tracker terbaru.
                </p>
              )}

              <div className="mt-5 rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] p-3">
                <p className="text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  Jenis perangkat diperkirakan dari informasi browser, lalu disimpan sebagai kategori Mobile, Tablet, atau Desktop. User-agent mentah tidak disimpan.
                </p>
              </div>
            </div>
          </section>
          )}

          {activeTab === "akuisisi" && (
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle
                  eyebrow="USER JOURNEY"
                  title="Perjalanan antarhalaman"
                  detail={"Urutan perpindahan dalam " + days + " hari terakhir, untuk sesi yang dimulai pada periode ini."}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-success)/0.07)] text-[rgb(var(--fp-success))]">
                  <ArrowRight size={17} />
                </span>
              </div>
              {journey && journey.transitions.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {journey.transitions.map((transition, index) => (
                    <div
                      key={transition.from_path + "->" + transition.to_path}
                      className="flex items-center gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] px-3 py-3"
                    >
                      <span className="w-5 shrink-0 text-[10px] font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[rgb(var(--fp-text))]">
                          {formatPath(transition.from_path)}
                        </span>
                        <ArrowRight size={13} className="shrink-0 text-[rgb(var(--fp-gold-bright))]" />
                        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[rgb(var(--fp-text))]">
                          {formatPath(transition.to_path)}
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs font-bold tabular-nums text-[rgb(var(--fp-text))]">
                          {formatNumber(transition.sessions)} sesi
                        </p>
                        <p className="mt-0.5 text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">
                          {formatNumber(transition.visits)} transisi
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/[0.09] p-6 text-center">
                  <p className="text-xs text-[rgb(var(--fp-muted))]">Belum ada perpindahan halaman yang tercatat.</p>
                  <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Data muncul setelah pengunjung membuka lebih dari satu halaman.</p>
                </div>
              )}
              <p className="mt-4 text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
                Sampel: {formatNumber(journey?.total_sessions ?? 0)} sesi yang dimulai pada periode ini. Halaman pertama dan terakhir mengikuti seluruh urutan pageview sesi; halaman terakhir tidak selalu berarti pengunjung menutup situs. Pengulangan halaman yang sama tidak ditampilkan sebagai perpindahan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
                <PanelTitle eyebrow="ENTRY PAGES" title="Halaman pertama" detail="Halaman pertama yang tercatat selama periode ini." />
                {journey && journey.entry_pages.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {journey.entry_pages.map((page, index) => (
                      <div key={page.path} className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2 text-[rgb(var(--fp-text))]">
                          <span className="w-4 shrink-0 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">{index + 1}</span>
                          <span className="truncate">{formatPath(page.path)}</span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-[rgb(var(--fp-muted))]">{formatNumber(page.sessions)} sesi</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[rgb(var(--fp-muted))]">Belum ada data halaman awal.</p>
                )}
              </div>

              <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
                <PanelTitle eyebrow="LAST RECORDED PAGE" title="Halaman terakhir tercatat" detail="Pageview terakhir dalam sesi; bukan bukti pengunjung sudah meninggalkan situs." />
                {journey && journey.last_pages.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {journey.last_pages.map((page, index) => (
                      <div key={page.path} className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2 text-[rgb(var(--fp-text))]">
                          <span className="w-4 shrink-0 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">{index + 1}</span>
                          <span className="truncate">{formatPath(page.path)}</span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-[rgb(var(--fp-muted))]">{formatNumber(page.sessions)} sesi</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[rgb(var(--fp-muted))]">Belum ada data halaman terakhir yang tercatat.</p>
                )}
              </div>
            </div>
          </section>
          )}

          {activeTab === "akuisisi" && (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle eyebrow="CONTENT PERFORMANCE" title="Halaman terpopuler" detail={"Paling sering dibuka selama " + days + " hari terakhir."} />
                <BarChart3 size={19} className="text-[rgb(var(--fp-gold-bright))]" />
              </div>
              {summary.top_pages.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {summary.top_pages.map((page, index) => {
                    const maxViews = Math.max(1, ...summary.top_pages.map((item) => item.views));
                    return (
                      <div key={page.path}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="flex min-w-0 items-center gap-2 text-[rgb(var(--fp-text))]">
                            <span className="w-5 shrink-0 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">{String(index + 1).padStart(2, "0")}</span>
                            <span className="truncate">{formatPath(page.path)}</span>
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-[rgb(var(--fp-muted))]">{formatNumber(page.views)} <span className="font-normal">views</span></span>
                        </div>
                        <div className="ml-7 mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                          <div className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold))]" style={{ width: (page.views / maxViews) * 100 + "%" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <p className="mt-8 text-center text-xs text-[rgb(var(--fp-muted))]">Belum ada data halaman pada periode ini.</p>}
            </div>

            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <PanelTitle eyebrow="LIVE PAGES" title="Halaman yang sedang dibuka" detail="Halaman dengan sesi aktif dalam 45 detik terakhir." />
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300"><Activity size={16} /></span>
              </div>
              {engagement && engagement.active_pages.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {engagement.active_pages.map((page) => (
                    <div key={page.path} className="flex items-center justify-between gap-3 rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-raised))] px-3 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_9px_rgba(52,211,153,0.6)]" />
                        <span className="truncate text-xs font-semibold text-[rgb(var(--fp-text))]">{formatPath(page.path)}</span>
                      </div>
                      <span className="shrink-0 text-[10px] tabular-nums text-[rgb(var(--fp-muted))]">{formatNumber(page.visitors)} pengunjung · {formatNumber(page.sessions)} sesi</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/[0.09] p-6 text-center">
                  <p className="text-xs text-[rgb(var(--fp-muted))]">Belum ada pengunjung aktif.</p>
                  <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Halaman aktif muncul saat ada sesi yang mengirim heartbeat.</p>
                </div>
              )}
            </div>
          </section>
          )}

          {activeTab === "materi" && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card)/0.9)] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <PanelTitle
                  eyebrow="LEARNING MATERIALS"
                  title="Performa materi pembelajaran"
                  detail={"Pembukaan dan penyelesaian materi selama " + days + " hari terakhir."}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-success)/0.07)] text-[rgb(var(--fp-success))]">
                  <BookOpen size={17} />
                </span>
              </div>

              {materials ? (
                <>
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <MetricCard
                      label="MATERI TERBUKA"
                      value={formatNumber(materials.opened_materials)}
                      detail="Materi dengan sesi pembukaan tercatat"
                      icon={Eye}
                      accent="blue"
                    />
                    <MetricCard
                      label="MATERI DISELESAIKAN"
                      value={formatNumber(materials.completed_materials)}
                      detail="Materi dengan penyelesaian tercatat"
                      icon={Layers}
                      accent="green"
                    />
                    <MetricCard
                      label="TOTAL MATERI TERPANTAU"
                      value={formatNumber(materials.total_materials)}
                      detail="Bab, lesson Irodori, dan set JLPT"
                      icon={BarChart3}
                      accent="red"
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
                    {([
                      { key: "bab", title: "Minna no Nihongo & N3", eyebrow: "BAB" },
                      { key: "irodori", title: "Irodori", eyebrow: "LESSON" },
                      { key: "jlpt", title: "JLPT", eyebrow: "PRACTICE SET" },
                    ] as const).map((group) => {
                      const rows = materials.materials
                        .filter((item) => item.category === group.key)
                        .sort((a, b) => b.opened_sessions - a.opened_sessions)
                        .slice(0, 8);

                      return (
                        <div key={group.key} className="rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-card-deep)/0.8)] p-3 sm:p-4">
                          <PanelTitle
                            eyebrow={group.eyebrow}
                            title={group.title}
                            detail="Maksimal 8 materi terpopuler berdasarkan sesi pembukaan."
                          />

                          {rows.length > 0 ? (
                            <div className="mt-4 space-y-4">
                              {rows.map((item, index) => (
                                <div key={item.category + "-" + item.key}>
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-text))]">
                                        <span className="mr-1.5 text-[10px] text-[rgb(var(--fp-gold-bright))]">
                                          {String(index + 1).padStart(2, "0")}
                                        </span>
                                        {item.label}
                                      </p>
                                      <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
                                        {formatNumber(item.opened_sessions)} sesi dibuka · {formatNumber(item.completed_sessions)} selesai
                                      </p>
                                    </div>
                                    <span className="shrink-0 rounded-lg border border-[rgb(var(--fp-success)/0.2)] bg-[rgb(var(--fp-success)/0.07)] px-2 py-1 text-[10px] font-bold tabular-nums text-[rgb(var(--fp-success))]">
                                      {formatDecimal(item.completion_rate)}%
                                    </span>
                                  </div>
                                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-success))] to-[rgb(var(--fp-gold-bright))] transition-all"
                                      style={{ width: Math.max(0, Math.min(100, item.completion_rate)) + "%" }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-5 rounded-lg border border-dashed border-white/[0.09] p-4 text-center text-xs text-[rgb(var(--fp-muted))]">
                              Belum ada aktivitas materi pada periode ini.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-4 text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
                    Persentase penyelesaian dihitung dari sesi yang membuka dan menyelesaikan materi yang sama dalam sesi serta periode terpilih. Data hanya menyimpan ID materi, ID acak pengunjung/sesi, dan jenis event; jawaban kuis tidak direkam.
                  </p>
                </>
              ) : (
                <p className="mt-5 text-xs text-[rgb(var(--fp-muted))]">
                  Data performa materi belum tersedia. Pastikan migration tahap 6 sudah dijalankan.
                </p>
              )}
            </div>
          </section>
          )}

          <FeedbackInbox
            active={activeTab === "masukan"}
            onUnreadChange={setFeedbackUnread}
          />

          {activeTab === "ringkasan" && (
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <MetricCard label="TOTAL ID UNIK SEUMUR HIDUP" value={formatNumber(summary.total_visitors)} detail="Satu ID browser/perangkat dihitung satu kali" icon={Users} accent="gold" />
            <MetricCard label="TOTAL SESI TERCATAT" value={formatNumber(summary.total_sessions)} detail="Sesi tab/browser yang pernah tercatat" icon={Layers} accent="red" />
            <MetricCard label="RATA-RATA SESI / ID" value={formatDecimal(summary.total_visitors > 0 ? summary.total_sessions / summary.total_visitors : 0)} detail="Rata-rata sesi dari seluruh ID unik" icon={Repeat} accent="blue" />
          </section>
          )}
        </>
      ) : null}

      <footer className="rounded-2xl border border-[rgb(var(--fp-line)/0.1)]/80 bg-[rgb(var(--fp-card)/0.6)] p-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgb(var(--fp-gold-bright)/0.2)] bg-[rgb(var(--fp-gold-bright)/0.07)] text-[rgb(var(--fp-gold-bright))]"><Eye size={15} /></span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.14em] text-[rgb(var(--fp-gold-bright))]">PRIVASI & CARA PENGHITUNGAN</p>
            <p className="mt-1 text-[11px] leading-5 text-[rgb(var(--fp-muted))]">
              Pengunjung unik dihitung dari ID acak yang tersimpan di browser pada domain ini. Pembaruan Realtime berjalan saat event data diterima; jika koneksi Realtime terputus, dashboard memeriksa ulang setiap 15 detik. Sumber traffic dihitung per sesi, sedangkan ID browser yang sama dapat muncul pada beberapa kanal. Sesi sebelum fitur akuisisi aktif ditandai &quot;Belum diketahui&quot;. Jenis perangkat merupakan perkiraan dari browser. ID browser bisa berbeda antar browser, profil, perangkat, atau domain. Fude tidak merekam alamat IP, email, URL perujuk lengkap, query URL, user-agent mentah, maupun isi aktivitas belajar; hanya host perujuk dan label kampanye yang sudah dibersihkan yang disimpan.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
