import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Supabase project host: dipakai CSP dan next/image untuk aset Storage publik
// (bucket fude-assets berisi audio & gambar).
const SUPABASE_HOST = "https://pehkzhezdstqjtnhxjzn.supabase.co";

// CSP enforced in all environments. Inline scripts are still allowed because
// Next.js hydration uses inline script tags; other directives stay strict.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://pehkzhezdstqjtnhxjzn.supabase.co https://accounts.google.com",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: ${SUPABASE_HOST} https://lh3.googleusercontent.com https://images.unsplash.com`,
  `media-src 'self' data: blob: ${SUPABASE_HOST}`,
  `connect-src 'self' https://pehkzhezdstqjtnhxjzn.supabase.co wss://pehkzhezdstqjtnhxjzn.supabase.co https://unpkg.com${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
  "frame-src 'self' https://accounts.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
