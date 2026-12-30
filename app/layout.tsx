import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import "./profil/fude-profile-themes.css";
import BottomNav from "@/components/BottomNav";
import XpFeedback from "@/components/XpFeedback";
import TokenFeedback from "@/components/TokenFeedback";
import UniversalRewardUnlock from "@/components/UniversalRewardUnlock";
import DisableRightClick from "@/components/DisableRightClick";
import FudeSyncManager from "@/components/FudeSyncManager";
import MobileBackButton from "@/components/MobileBackButton";
import FeedbackButton from "@/components/FeedbackButton";
import AdminQuickLink from "@/components/AdminQuickLink";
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
import SiteFooter from "@/components/SiteFooter";
import AdsterraGlobalBanner from "@/components/AdsterraGlobalBanner";
import AiNotice from "@/components/AiNotice";


// Font untuk tulisan Jepang (kanji/kana)


// Pasang tier "low" lebih awal (sebelum paint) supaya efek berat tidak sempat jalan
// selagi JS utama masih diunduh. Penilaian lengkap tetap dilakukan DeviceTierMarker.
const FUDE_DEVICE_BOOTSTRAP_SCRIPT =
  "(function(){try{var h=document.head;if(h){for(var n=h.firstChild;n;){var x=n.nextSibling;if((n.nodeType===8&&n.data.indexOf('Netlify')>=0)||(n.nodeType===3&&!n.nodeValue.trim()))h.removeChild(n);n=x;}}}catch(e){}try{var u=navigator.userAgent||'';if(!/Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(u))return;var m=navigator.deviceMemory||0,c=navigator.hardwareConcurrency||0;if((m>0&&m<=4)||(c>0&&c<=2)){var d=document.documentElement;d.setAttribute('data-fude-tier','low');d.setAttribute('data-fude-mobile','true')}}catch(e){}})()";

const ADSENSE_CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim();
const ADSTERRA_VERIFICATION = (process.env.NEXT_PUBLIC_ADSTERRA_VERIFICATION ?? "").trim();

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
  ...(ADSTERRA_VERIFICATION
    ? { other: { "adsterra-site-verification": ADSTERRA_VERIFICATION } }
    : {}),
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
        {/* Font Jepang dimuat lewat <link> (bukan @import di CSS) supaya tidak memblokir render berantai. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;600;700&family=Yuji+Syuku&display=swap"
        />
        <InlineScript html={FUDE_DEVICE_BOOTSTRAP_SCRIPT} />
        <InlineScript html={FUDE_THEME_INIT_SCRIPT} />
        {ADSENSE_CLIENT ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`}
            crossOrigin="anonymous"
          />
        ) : null}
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
            <Suspense fallback={null}>
              <FeedbackButton />
            </Suspense>
            <Suspense fallback={null}>
              <AdminQuickLink />
            </Suspense>
            <Suspense fallback={null}>
              <AiNotice />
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

              <main className="fude-main-content flex-1 overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] md:pb-32">
                <div className="fude-main-inner max-w-6xl mx-auto px-4 pt-16 pb-4 md:p-8">
                  {children}
                  <Suspense fallback={null}>
                    <AdsterraGlobalBanner />
                  </Suspense>
                  <SiteFooter />
                </div>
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