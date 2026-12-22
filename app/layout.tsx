import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import XpFeedback from "@/components/XpFeedback";
import TokenFeedback from "@/components/TokenFeedback";
import UniversalRewardUnlock from "@/components/UniversalRewardUnlock";
import DisableRightClick from "@/components/DisableRightClick";
import FudeSyncManager from "@/components/FudeSyncManager";
import MobileBackButton from "@/components/MobileBackButton";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { AudioSpeedProvider } from "@/components/AudioSpeedProvider";
import { AdminAccessProvider } from "@/components/AdminAccessProvider";
import FudeThemeManager from "@/components/FudeThemeManager";
import InlineScript from "@/components/InlineScript";
import { FUDE_THEME_INIT_SCRIPT } from "@/lib/fude-themes";
import ScrollbarAutoHide from "@/components/ScrollbarAutoHide";
import AnimationOptimizer from "@/components/AnimationOptimizer";
import PwaRegister from "@/components/PwaRegister";
import ThemeBackdrop from "@/components/ThemeBackdrop";
import DeviceTierMarker from "@/components/DeviceTierMarker";


// Font untuk tulisan Jepang (kanji/kana)


// Font untuk teks biasa
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fude — Belajar Bahasa Jepang",
  description: "Belajar bahasa Jepang dari nol sampai N1.",
  manifest: "/manifest.webmanifest",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: {
    capable: true,
    title: "Fude",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121110",
  viewportFit: "cover",
  interactiveWidget: "resizes-visual",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: skrip inline di <head> mungkin sudah menyet
    // data-fude-theme sebelum React hydration, jadi React harus menerima DOM
    // yang sudah benar alih-alih JSX (data-fude-theme="default").
    <html lang="id" data-fude-theme="default" suppressHydrationWarning>
      <head>
        <InlineScript html={FUDE_THEME_INIT_SCRIPT} />
        {/* Animasi orb latar mengikuti tier perangkat: low/mid diam, high tetap hidup. */}
        <style>{`@media (max-width: 767px), (pointer: coarse) {
          .fude-orb-primary, .fude-orb-secondary, .fude-orb-tertiary { filter: blur(64px) !important; opacity: .2 !important; }
        }
        html[data-fude-tier="low"] .animate-orb-1,
        html[data-fude-tier="low"] .animate-orb-2,
        html[data-fude-tier="low"] .animate-orb-3,
        html[data-fude-tier="mid"] .animate-orb-1,
        html[data-fude-tier="mid"] .animate-orb-2,
        html[data-fude-tier="mid"] .animate-orb-3 { animation: none !important; }
        html[data-fude-tier="low"] .fude-orb-primary,
        html[data-fude-tier="low"] .fude-orb-secondary,
        html[data-fude-tier="low"] .fude-orb-tertiary { filter: blur(48px) !important; opacity: .16 !important; }`}</style>
      </head>
      <body
        className={`${inter.variable} font-sans bg-[#121110] text-[#EAE6DD] overflow-x-hidden antialiased`}
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <AudioSpeedProvider>
          <AdminAccessProvider>
            <Suspense fallback={null}>
              <AnalyticsTracker />
            </Suspense>
            <Suspense fallback={null}>
              <MobileBackButton />
            </Suspense>
            <DisableRightClick />
            <FudeThemeManager />
            <ScrollbarAutoHide />
            <AnimationOptimizer />
            <DeviceTierMarker />
            <FudeSyncManager />
            <PwaRegister />

            {/* EFEK ORBS DI BACKGROUND */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
              <ThemeBackdrop />
              <div className="fude-orb-primary absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#C93438] rounded-full blur-[120px] opacity-30 animate-orb-1"></div>
              <div className="fude-orb-secondary absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#2E3A59] rounded-full blur-[100px] opacity-40 animate-orb-2"></div>
              <div className="fude-orb-tertiary absolute top-[40%] left-[30%] w-[40%] h-[40%] bg-[#B8860B] rounded-full blur-[110px] opacity-20 animate-orb-3"></div>
            </div>

            {/* KONTEN UTAMA */}
            <div className="relative z-10 md:flex md:min-h-screen">
              {/* NOTIFIKASI +EXP */}
              <XpFeedback />
              <TokenFeedback />

              <main className="fude-main-content flex-1 overflow-x-clip pb-20 md:pb-28">
                <div className="fude-main-inner max-w-6xl mx-auto px-4 pt-16 pb-4 md:p-8">{children}</div>
              </main>

            </div>

            {/* DOCK NAVIGASI (HP + DESKTOP) */}
            <Suspense fallback={null}>
              <BottomNav />
            </Suspense>

            {/* Overlay reward berada di luar stacking context konten utama,
                agar bisa menutupi kontrol global seperti tombol kembali dan audio speed. */}
            <UniversalRewardUnlock />

          </AdminAccessProvider>
        </AudioSpeedProvider>
      </body>
    </html>
  );
}