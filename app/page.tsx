import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { ArrowRightLeft, BookText, Award, Trophy, BookA, BookOpen } from "lucide-react";
import HomeOverview from "../components/HomeOverview";
import LearningJourneyOverview from "../components/LearningJourneyOverview";
import JlptLevelCard from "../components/JlptLevelCard";
import babIndex from "../data/bab-index.json";
import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import SpotlightLink from "@/components/SpotlightLink";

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

interface QuickMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  image: string;
  hover: string;
  iconHover: string;
  wide?: boolean;
  subtle?: boolean;
}

const QUICK_MENU: QuickMenuItem[] = [
  {
    href: "/belajar",
    label: "Materi & Kuis",
    icon: Award,
    image: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=75&w=400&auto=format&fit=crop",
    hover: "hover:border-[#C93438]",
    iconHover: "group-hover:bg-[#C93438]",
    wide: true,
  },
  {
    href: "/terjemahan",
    label: "Terjemahan",
    icon: ArrowRightLeft,
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=75&w=400&auto=format&fit=crop",
    hover: "hover:border-[#B8860B]",
    iconHover: "group-hover:bg-[#B8860B]",
  },
  {
    href: "/baca",
    label: "Latihan Baca",
    icon: BookText,
    image: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=75&w=400&auto=format&fit=crop",
    hover: "hover:border-blue-500",
    iconHover: "group-hover:bg-blue-500",
  },
  {
    href: "/konjugasi",
    label: "Konjugasi",
    icon: BookA,
    image: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=75&w=400&auto=format&fit=crop",
    hover: "hover:border-emerald-500",
    iconHover: "group-hover:bg-emerald-500",
  },
  {
    href: "/irodori",
    label: "Irodori",
    icon: BookOpen,
    image: "https://images.unsplash.com/photo-1522383225653-ed111181a951?q=75&w=400&auto=format&fit=crop",
    hover: "hover:border-[#B8860B]",
    iconHover: "group-hover:bg-[#B8860B]",
    subtle: true,
  },
];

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
      <LearningJourneyOverview />

      {/* MENU CEPAT */}
      <div>
        <h3 className="font-bold text-lg text-[#EAE6DD] mb-4">Menu Cepat</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {QUICK_MENU.map((item, index) => {
            const Icon = item.icon;
            return (
              <SpotlightLink
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${index * 60}ms` }}
                className={`fude-home-quick-card fude-rise group relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#33312E] bg-[#1E1D1B] p-4 text-center transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40 motion-reduce:transform-none motion-reduce:transition-none ${item.hover} ${
                  item.wide ? "col-span-2" : ""
                }`}
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  unoptimized
                  aria-hidden="true"
                  className={`fude-home-quick-image absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-105 motion-reduce:transform-none ${
                    item.subtle
                      ? "opacity-25 group-hover:opacity-40"
                      : "opacity-30 group-hover:opacity-50"
                  }`}
                />
                <div
                  className={`fude-home-quick-overlay absolute inset-0 bg-gradient-to-t from-[#121110] to-transparent ${
                    item.subtle ? "via-[#121110]/70" : "via-[#121110]/60"
                  }`}
                />
                <div className="relative z-10 flex w-full flex-col items-center justify-center">
                  <div
                    className={`fude-home-quick-icon mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#33312E]/80 shadow-lg backdrop-blur-sm transition-[background-color,transform] group-hover:scale-110 motion-reduce:transform-none ${item.iconHover}`}
                  >
                    <Icon className="text-[#EAE6DD]" size={24} />
                  </div>
                  <span className="fude-home-quick-label text-sm font-bold text-[#EAE6DD] drop-shadow-md">
                    {item.label}
                  </span>
                </div>
              </SpotlightLink>
            );
          })}
        </div>
      </div>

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