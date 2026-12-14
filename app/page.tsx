import { Trophy } from "lucide-react";
import HomeOverview from "../components/HomeOverview";
import DailyProgress from "../components/DailyProgress";
import HomeStudyToday from "../components/HomeStudyToday";
import LearningJourneyOverview from "../components/LearningJourneyOverview";
import JlptLevelCard from "../components/JlptLevelCard";
import babIndex from "../data/bab-index.json";
import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";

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
  { level: "N5", image: "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=600&auto=format&fit=crop" },
  { level: "N4", image: "https://images.unsplash.com/photo-1533050487297-09b450131914?q=80&w=600&auto=format&fit=crop" },
  { level: "N3", image: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=600&auto=format&fit=crop" },
  { level: "N2", image: "https://images.unsplash.com/photo-1504109586057-7a2ae83d1338?q=80&w=600&auto=format&fit=crop" },
  { level: "N1", image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=600&auto=format&fit=crop" },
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
      <div className="space-y-3">
        <DailyProgress />
        <HomeStudyToday />
      </div>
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