import Link from "next/link";
import { GraduationCap, Trophy } from "lucide-react";
import HomeOverview from "../components/HomeOverview";
import HomeGacha from "../components/HomeGacha";
import DailyProgress from "../components/DailyProgress";
import HomeStudyToday from "../components/HomeStudyToday";
import LearningJourneyOverview from "../components/LearningJourneyOverview";
import JlptLevelCard from "../components/JlptLevelCard";
import babIndex from "../data/bab-index.json";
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
  { level: "N5", image: "/images/themes/japanese-folklore/03_gerbang_torii_16x9.png" },
  { level: "N4", image: "/images/themes/japanese-folklore/02_perempuan_berpayung_16x9.png" },
  { level: "N3", image: "/images/themes/japanese-folklore/01_kitsune_16x9.png" },
  { level: "N2", image: "/images/themes/japanese-folklore/04_tengu_16x9.png" },
  { level: "N1", image: "/images/themes/japanese-folklore/05_naga_16x9.png" },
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
        className="group relative block overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-card))] via-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-card-raised))] p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-[rgb(var(--fp-gold))] hover:shadow-2xl"
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[rgb(var(--fp-gold)/0.15)] blur-3xl transition group-hover:bg-[rgb(var(--fp-gold)/0.25)]" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--fp-gold))] text-black shadow-lg transition group-hover:scale-110">
            <GraduationCap size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-black text-[rgb(var(--fp-text))]">Latihan Kosakata</h3>
            <p className="text-sm text-[rgb(var(--fp-dim))]">
              Uji hafalan kosakata dari bab yang sudah terbuka. Pilih arti, bangun streak, dan dengar pengucapan.
            </p>
          </div>
          <span className="rounded-full bg-[rgb(var(--fp-gold)/0.15)] px-4 py-2 text-sm font-bold text-[rgb(var(--fp-gold))] transition group-hover:bg-[rgb(var(--fp-gold))] group-hover:text-black">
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