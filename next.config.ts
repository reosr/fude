import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Supabase project host: dipakai CSP dan next/image untuk aset Storage publik
// (bucket fude-assets berisi audio & gambar).
const SUPABASE_HOST = "https://pehkzhezdstqjtnhxjzn.supabase.co";

// Host skrip Native Adsterra diambil dari URL invoke.js yang dikonfigurasi
// (domain tiap publisher berbeda, mis. pl12345.profitableratecpmnetwork.com).
const ADSTERRA_NATIVE_HOST = (() => {
  const raw = (process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_SCRIPT_SRC ?? "")
    .replace(/\\n/gi, "")
    .trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? "https://" + url.hostname : "";
  } catch {
    return "";
  }
})();

// Host iklan Adsterra (banner iframe + native + rotasi domain mitra). Keep in
// sync with components/AdsterraBanner.tsx and components/InFeedAd.tsx.
const ADSTERRA_SRC = [
  "https://bauval.org",
  "https://*.bauval.org",
  "https://*.highperformanceformat.com",
  "https://*.effectivegatecpm.com",
  "https://*.effectiveratecpm.com",
  "https://*.profitableratecpm.com",
  "https://*.highperformancecpmgate.com",
  "https://*.highperformancecpm.com",
  "https://*.highcpmrevenuegate.com",
  "https://*.highrevenuenetwork.com",
  "https://*.revenuecpmgate.com",
  "https://*.cpmrevenuegate.com",
  "https://*.topdisplaynetwork.com",
  "https://*.variouscreativeformats.com",
  "https://*.effectivecreativeformats.com",
  "https://*.profitablecpmratenetwork.com",
  "https://*.profitableratecpmnetwork.com",
  "https://*.highrevenueformat.com",
  "https://*.creative-sb1.com",
  ADSTERRA_NATIVE_HOST,
]
  .filter(Boolean)
  .join(" ");

// CSP enforced in all environments. Inline scripts are still allowed because
// Google AdSense hosts. Keep in sync with components/AdSlot.tsx.
const ADSENSE_SCRIPT_SRC =
  "https://pagead2.googlesyndication.com https://tpc.googlesyndication.com https://www.googletagservices.com https://adservice.google.com https://*.googlesyndication.com https://*.doubleclick.net https://fundingchoicesmessages.google.com";
const ADSENSE_FRAME_SRC =
  "https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com";
const ADSENSE_IMG_SRC =
  "https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.gstatic.com https://*.adtrafficquality.google";
const ADSENSE_CONNECT_SRC =
  "https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com";
// CDN gambar kreatif iklan Adsterra (mis. cdn.storageimagedisplay.com) dan
// piksel pelacak di dalam iframe srcdoc (static.nresystems.com).
const ADSTERRA_IMG_SRC =
  "https://*.storageimagedisplay.com https://static.nresystems.com";

// Next.js hydration uses inline script tags; other directives stay strict.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://pehkzhezdstqjtnhxjzn.supabase.co https://accounts.google.com",
  `script-src 'self' 'unsafe-inline' ${ADSENSE_SCRIPT_SRC} ${ADSTERRA_SRC}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: ${SUPABASE_HOST} https://lh3.googleusercontent.com https://images.unsplash.com ${ADSENSE_IMG_SRC} ${ADSTERRA_SRC} ${ADSTERRA_IMG_SRC}`,
  `media-src 'self' data: blob: ${SUPABASE_HOST}`,
  `connect-src 'self' https://pehkzhezdstqjtnhxjzn.supabase.co wss://pehkzhezdstqjtnhxjzn.supabase.co https://unpkg.com ${ADSENSE_CONNECT_SRC} ${ADSTERRA_SRC}${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
  `frame-src 'self' https://accounts.google.com ${ADSENSE_FRAME_SRC} ${ADSTERRA_SRC}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Do not publish browser source maps with production assets.
  productionBrowserSourceMaps: false,
  // Bundle question JSON files with the server endpoint that reads them at runtime.
  outputFileTracingIncludes: {
    "/api/jlpt/*/*": ["./data/jlpt-sets/*.json"],
    "/api/vocabulary": [
      "./data/kosakata.json",
      "./data/n3-bunpou.json",
      "./data/irodori-vocab.json",
      "./data/practical-vocab.json",
      "./data/kamus-kerja.json",
    ],
    "/api/economy/chapter": [
      "./data/grammar-quiz.json",
      "./data/n3-grammar-quiz.json",
    ],
    "/api/economy/jlpt": [
      "./data/jlpt-sets/*.json",
      "./data/jlpt-index.json",
    ],
    "/api/economy/activity": [
      "./data/story-index.json",
      "./data/practical-vocab.json",
      "./data/ssw-vocab.json",
      "./data/irodori-vocab.json",
      "./data/n3-bunpou.json",
      "./data/bab-chunk-*.json",
    ],
    "/api/economy/migrate": [
      "./data/jlpt-index.json",
      "./data/story-index.json",
      "./data/practical-vocab.json",
      "./data/ssw-vocab.json",
      "./data/irodori-vocab.json",
      "./data/bab-chunk-1-to-10.json",
    ],
    "/api/quiz/chapter": [
      "./data/grammar-quiz.json",
      "./data/n3-grammar-quiz.json",
    ],
    "/api/material/bab": [
      "./data/bab-chunk-*.json",
      "./data/n3-bunpou.json",
    ],
    "/api/profil/oni-data": [
      "./data/vocab-index.json",
      "./data/bab-index.json",
    ],
    "/api/belajar/sentence-practice": [
      "./data/sentence-practice.json",
    ],
    "/api/belajar/bab-index": [
      "./data/bab-index.json",
    ],
    "/api/kanji": [
      "./app/latihan-kuas/kanji-strokes.json",
      "./app/latihan-kuas/kanji-medians.json",
      "./app/latihan-kuas/kanji-vocab.json",
      "./data/kanji-meanings.json",
      "./data/bab-chunk-*.json",
      "./data/n3-bunpou.json",
      "./data/kosakata.json",
      "./data/irodori-vocab.json",
      "./data/practical-vocab.json",
      "./data/kamus-kerja.json",
      "./data/japanese-reading-index.json",
    ],
    "/api/quiz/jlpt": [
      "./data/jlpt-sets/*.json",
    ],
    "/api/quiz/vocab": [
      "./data/n3-bunpou.json",
      "./data/bab-chunk-*.json",
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pehkzhezdstqjtnhxjzn.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Validasi instant-navigation hanya untuk segmen yang opt-in lewat `export const instant`.
    // Halaman pelajaran Irodori adalah Client Component yang tidak bisa memakai `instant = false`.
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Hardening headers. Keep COOP compatible with the Google OAuth popup flow.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000",
          },
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
