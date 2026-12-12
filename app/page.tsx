import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRightLeft, BookText, Award, Trophy, BookA, BookOpen } from "lucide-react";
import HomeOverview from "../components/HomeOverview";
import LearningJourneyOverview from "../components/LearningJourneyOverview";
import JlptLevelCard from "../components/JlptLevelCard";
import babIndex from "../data/bab-index.json";

interface QuickMenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  kanji: string;
  hover: string;
  iconHover: string;
  wide?: boolean;
}

const QUICK_MENU: QuickMenuItem[] = [
  {
    href: "/belajar",
    label: "Materi & Kuis",
    icon: Award,
    kanji: "学",
    hover: "hover:border-[#C93438]",
    iconHover: "group-hover:bg-[#C93438]",
    wide: true,
  },
  {
    href: "/terjemahan",
    label: "Terjemahan",
    icon: ArrowRightLeft,
    kanji: "訳",
    hover: "hover:border-[#B8860B]",
    iconHover: "group-hover:bg-[#B8860B]",
  },
  {
    href: "/baca",
    label: "Latihan Baca",
    icon: BookText,
    kanji: "読",
    hover: "hover:border-blue-500",
    iconHover: "group-hover:bg-blue-500",
  },
  {
    href: "/konjugasi",
    label: "Konjugasi",
    icon: BookA,
    kanji: "活",
    hover: "hover:border-emerald-500",
    iconHover: "group-hover:bg-emerald-500",
  },
  {
    href: "/irodori",
    label: "Irodori",
    icon: BookOpen,
    kanji: "彩",
    hover: "hover:border-[#B8860B]",
    iconHover: "group-hover:bg-[#B8860B]",
  },
];

const JLPT_LEVELS = [
  { level: "N5", kanji: "五" },
  { level: "N4", kanji: "四" },
  { level: "N3", kanji: "三" },
  { level: "N2", kanji: "二" },
  { level: "N1", kanji: "一" },
];

export default function Dashboard() {
  const babTitles = babIndex.map((b) => ({
    bab: b.bab,
    title: b.title,
  }));

  return (
    <div className="space-y-8 pb-10">
      <HomeOverview babTitles={babTitles} />
      <LearningJourneyOverview />

      {/* MENU CEPAT */}
      <div>
        <h3 className="font-bold text-lg text-[#EAE6DD] mb-4">Menu Cepat</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {QUICK_MENU.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`fude-home-quick-card group relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#33312E] bg-[#1E1D1B] p-4 text-center transition-all ${item.hover} ${
                  item.wide ? "col-span-2" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -top-4 select-none font-serif text-8xl leading-none text-[#EAE6DD]/[0.06] transition-transform duration-500 group-hover:scale-110"
                >
                  {item.kanji}
                </span>
                <div className="fude-home-quick-overlay absolute inset-0 bg-gradient-to-t from-[#121110]/60 via-transparent to-transparent" />
                <div className="relative z-10 flex w-full flex-col items-center justify-center">
                  <div
                    className={`fude-home-quick-icon mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#33312E]/80 shadow-lg backdrop-blur-sm transition-colors ${item.iconHover}`}
                  >
                    <Icon className="text-[#EAE6DD]" size={24} />
                  </div>
                  <span className="fude-home-quick-label text-sm font-bold text-[#EAE6DD]">
                    {item.label}
                  </span>
                </div>
              </Link>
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
          {JLPT_LEVELS.map(({ level, kanji }, index) => (
            <JlptLevelCard key={level} level={level} kanji={kanji} featured={index === 0} />
          ))}
        </div>
      </div>
    </div>
  );
}