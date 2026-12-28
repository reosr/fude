"use client";

const ADSTERRA_KEY = (process.env.NEXT_PUBLIC_ADSTERRA_KEY ?? "").trim();
const ADSTERRA_SCRIPT_SRC = (process.env.NEXT_PUBLIC_ADSTERRA_SCRIPT_SRC ?? "").trim();
const DEFAULT_WIDTH = Number.parseInt(
  process.env.NEXT_PUBLIC_ADSTERRA_WIDTH ?? "300",
  10
);
const DEFAULT_HEIGHT = Number.parseInt(
  process.env.NEXT_PUBLIC_ADSTERRA_HEIGHT ?? "250",
  10
);

function safeSize(value: number, fallback: number): number {
  return Number.isFinite(value) && value > 0 && value <= 2000 ? Math.round(value) : fallback;
}

function safeScriptSrc(key: string): string | null {
  const candidate =
    ADSTERRA_SCRIPT_SRC || `https://www.highperformanceformat.com/${key}/invoke.js`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Banner Adsterra memakai snippet iframe (atOptions + invoke.js). Dijalankan
 * di dalam srcdoc agar script iklan tidak menimpa dokumen utama.
 */
export default function AdsterraBanner({
  className = "",
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: {
  className?: string;
  width?: number;
  height?: number;
}) {
  if (!ADSTERRA_KEY || !/^[a-zA-Z0-9]+$/.test(ADSTERRA_KEY)) return null;
  const scriptSrc = safeScriptSrc(ADSTERRA_KEY);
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
    'key': '${ADSTERRA_KEY}',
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
