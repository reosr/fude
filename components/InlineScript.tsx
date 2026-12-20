"use client";

// Skrip inline untuk HTML yang sudah ada di SSR.
// Saat render di server, type="text/javascript" supaya browser
// mengeksekusinya saat HTML di-parse (sebelum paint).
// Saat render di client (hydration), type="text/plain" supaya React
// tidak menganggapnya script yang dieksekusi (dev warning).
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
