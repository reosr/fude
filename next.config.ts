import type { NextConfig } from "next";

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
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Work around the Next.js 16.4.x Turbopack dev-validation worker bug
    // with dynamically imported Client Components (e.g. /belajar).
    // Instant validation remains enabled, but runs in the main dev process.
    devValidationWorker: false,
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
            // Report-only first: inspect browser console before enforcing CSP.
            key: "Content-Security-Policy-Report-Only",
            value: [
              "default-src 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              "frame-ancestors 'none'",
              "form-action 'self' https://pehkzhezdstqjtnhxjzn.supabase.co https://accounts.google.com",
              "script-src 'self'",
              "script-src-attr 'none'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://lh3.googleusercontent.com https://images.unsplash.com",              "media-src 'self' data: blob:",
              "connect-src 'self' https://pehkzhezdstqjtnhxjzn.supabase.co wss://pehkzhezdstqjtnhxjzn.supabase.co",
              "frame-src 'self' https://accounts.google.com",
              "worker-src 'self' blob:",
              "manifest-src 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
