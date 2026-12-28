import Link from "next/link";
import { BriefcaseBusiness, Brush, GraduationCap, Trophy } from "lucide-react";
import HomeOverview from "../components/HomeOverview";
import HomeGacha from "../components/HomeGacha";
import DailyProgress from "../components/DailyProgress";
import HomeStudyToday from "../components/HomeStudyToday";
import LearningJourneyOverview from "../components/LearningJourneyOverview";
import JlptLevelCard from "../components/JlptLevelCard";
import babIndex from "../data/bab-index.json";
import { assetUrl } from "@/lib/asset-url";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  applicationName: "Fude",
  appleWebApp: { capable: true, title: "Fude", statusBarStyle: "black" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#121110",
  viewportFit: "cover",
};

// di dalam <body>: <PwaRegister />

const JLPT_LEVELS = [
  { level: "N5", image: assetUrl("/images/themes/japanese-folklore/03_gerbang_torii_16x9.webp") },
  { level: "N4", image: assetUrl("/images/themes/japanese-folklore/02_perempuan_berpayung_16x9.webp") },
  { level: "N3", image: assetUrl("/images/themes/japanese-folklore/01_kitsune_16x9.webp") },
  { level: "N2", image: assetUrl("/images/themes/japanese-folklore/04_tengu_16x9.webp") },
  { level: "N1", image: assetUrl("/images/themes/japanese-folklore/05_naga_16x9.webp") },
];

export default function Dashboard() {
  const babTitles = babIndex.map((b) => ({
    bab: b.bab,
    title: b.title,
  }));

  return (
    <div className="space-y-8 pb-28">
      <style>{`@keyframes fude-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}.fude-rise{animation:fude-rise .5s cubic-bezier(.22,1,.36,1) backwards}@media (prefers-reduced-motion:reduce){.fude-rise{animation:none}}`}</style>
      <HomeOverview babTitles={babTitles} />
      <HomeGacha />
      <div className="space-y-3">
        <DailyProgress />
        <HomeStudyToday />
      </div>
      {/* LATIHAN KOSAKATA */}
      <Link
        href="/latihan-kosakata"
        className="group relative block overflow-hidden rounded-3xl border border-[var(--fude-border)] bg-[linear-gradient(135deg,var(--fude-surface-card),var(--fude-surface-raised))] p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--fude-secondary)] hover:shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: "color-mix(in srgb, var(--fude-secondary) 20%, transparent)" }}
        />
        <div className="relative flex items-center gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-lg transition group-hover:scale-110"
            style={{ background: "var(--fude-secondary)", color: "var(--fude-page-bg)" }}
          >
            <GraduationCap size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-black text-[var(--fude-text)]">Latihan Kosakata</h3>
            <p className="text-sm text-[var(--fude-text-muted)]">
              Uji hafalan kosakata dari bab yang sudah terbuka. Pilih arti, bangun streak, dan dengar pengucapan.
            </p>
          </div>
          <span
            className="rounded-full px-4 py-2 text-sm font-bold transition group-hover:brightness-110"
            style={{ background: "var(--fude-secondary)", color: "var(--fude-page-bg)" }}
          >
            Mulai
          </span>
        </div>
      </Link>

      {/* SSW */}
      <Link
        href="/ssw"
        className="group relative block overflow-hidden rounded-3xl border border-[var(--fude-border)] bg-[linear-gradient(135deg,var(--fude-surface-card),var(--fude-surface-raised))] p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--fude-primary)] hover:shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: "color-mix(in srgb, var(--fude-primary) 18%, transparent)" }}
        />
        <div className="relative flex items-center gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-lg transition group-hover:scale-110"
            style={{ background: "var(--fude-primary)", color: "var(--fude-surface)" }}
          >
            <BriefcaseBusiness size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-black text-[var(--fude-text)]">SSW (特定技能)</h3>
          </div>
          <span
            className="rounded-full px-4 py-2 text-sm font-bold transition group-hover:brightness-110"
            style={{ background: "var(--fude-primary)", color: "var(--fude-surface)" }}
          >
            Mulai
          </span>
        </div>
      </Link>

      {/* LATIHAN KUAS */}
      <Link
        href="/latihan-kuas"
        className="group relative block overflow-hidden rounded-3xl border border-[var(--fude-border)] bg-[linear-gradient(135deg,var(--fude-surface-card),var(--fude-surface-raised))] p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--fude-primary)] hover:shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: "color-mix(in srgb, var(--fude-primary) 18%, transparent)" }}
        />
        <div className="relative flex items-center gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-lg transition group-hover:scale-110"
            style={{ background: "var(--fude-primary)", color: "var(--fude-surface)" }}
          >
            <Brush size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-black text-[var(--fude-text)]">Latihan Kuas</h3>
            <p className="text-sm text-[var(--fude-text-muted)]">
              Tulis kanji dari daftar kosakata, atau gambar kanji untuk mencari tahu arti dan cara bacanya.
            </p>
          </div>
          <span
            className="rounded-full px-4 py-2 text-sm font-bold transition group-hover:brightness-110"
            style={{ background: "var(--fude-secondary)", color: "var(--fude-page-bg)" }}
          >
            Mulai
          </span>
        </div>
      </Link>

      <LearningJourneyOverview />

      {/* LATIHAN SOAL JLPT */}
      <div className="pt-4">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="text-[#B8860B]" size={20} />
          <h3 className="font-bold text-lg text-[#EAE6DD]">Latihan Soal JLPT</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {JLPT_LEVELS.map(({ level, image }, index) => (
            <JlptLevelCard key={level} level={level} image={image} featured={index === 0} delay={300 + index * 60} />
          ))}
        </div>
      </div>
    </div>
  );
}