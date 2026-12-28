"use client";

import { useSyncExternalStore } from "react";

const DESKTOP_KEY = (process.env.NEXT_PUBLIC_ADSTERRA_DESKTOP_KEY ?? "").trim();
const DESKTOP_SCRIPT_SRC = (
  process.env.NEXT_PUBLIC_ADSTERRA_DESKTOP_SCRIPT_SRC ?? ""
).trim();
const MOBILE_KEY = (process.env.NEXT_PUBLIC_ADSTERRA_MOBILE_KEY ?? "").trim();
const MOBILE_SCRIPT_SRC = (
  process.env.NEXT_PUBLIC_ADSTERRA_MOBILE_SCRIPT_SRC ?? ""
).trim();
const LEGACY_KEY = (process.env.NEXT_PUBLIC_ADSTERRA_KEY ?? "").trim();
const LEGACY_SCRIPT_SRC = (
  process.env.NEXT_PUBLIC_ADSTERRA_SCRIPT_SRC ?? ""
).trim();
const DEFAULT_WIDTH = Number.parseInt(
  process.env.NEXT_PUBLIC_ADSTERRA_WIDTH ?? "300",
  10
);
const DEFAULT_HEIGHT = Number.parseInt(
  process.env.NEXT_PUBLIC_ADSTERRA_HEIGHT ?? "250",
  10
);

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeDesktop(onChange: () => void): () => void {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function isDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function serverDesktopSnapshot(): boolean {
  return true;
}

function safeSize(value: number, fallback: number): number {
  return Number.isFinite(value) && value > 0 && value <= 2000 ? Math.round(value) : fallback;
}

function safeScriptSrc(override: string, key: string): string | null {
  const candidate = override || `https://bauval.org/22/${key}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Banner Adsterra memakai snippet iframe (atOptions + script). Dijalankan
 * di dalam srcdoc agar script iklan tidak menimpa dokumen utama.
 * Desktop (>=768px) memakai unit 728x90, HP memakai unit 320x50.
 */
export default function AdsterraBanner({
  className = "",
}: {
  className?: string;
}) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    isDesktopSnapshot,
    serverDesktopSnapshot
  );

  let key = "";
  let scriptOverride = "";
  let width = 728;
  let height = 90;

  if (isDesktop) {
    if (DESKTOP_KEY) {
      key = DESKTOP_KEY;
      scriptOverride = DESKTOP_SCRIPT_SRC;
      width = 728;
      height = 90;
    } else if (LEGACY_KEY) {
      key = LEGACY_KEY;
      scriptOverride = LEGACY_SCRIPT_SRC;
      width = DEFAULT_WIDTH;
      height = DEFAULT_HEIGHT;
    }
  } else if (MOBILE_KEY) {
    key = MOBILE_KEY;
    scriptOverride = MOBILE_SCRIPT_SRC;
    width = 320;
    height = 50;
  } else if (LEGACY_KEY) {
    key = LEGACY_KEY;
    scriptOverride = LEGACY_SCRIPT_SRC;
    width = DEFAULT_WIDTH;
    height = DEFAULT_HEIGHT;
  }

  if (!key || !/^[a-zA-Z0-9]+$/.test(key)) return null;
  const scriptSrc = safeScriptSrc(scriptOverride, key);
  if (!scriptSrc) return null;

  const w = safeSize(width, 300);
  const h = safeSize(height, 250);

  const srcDoc = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style>
</head>
<body>
<script type="text/javascript">
  atOptions = {
    'key': '${key}',
    'format': 'iframe',
    'height': ${h},
    'width': ${w},
    'params': {}
  };
</script>
<script type="text/javascript" data-cfasync="false" src="${scriptSrc}"></script>
</body>
</html>`;

  return (
    <div className={`flex justify-center ${className}`} aria-label="Iklan">
      <iframe
        title="Iklan"
        width={w}
        height={h}
        scrolling="no"
        srcDoc={srcDoc}
        className="block max-w-full border-0"
      />
    </div>
  );
}
