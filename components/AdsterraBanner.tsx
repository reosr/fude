"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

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

type AdsterraWindow = Window & {
  atOptions?: Record<string, unknown>;
};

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

// Script Adsterra membaca window.atOptions saat dieksekusi, jadi beberapa
// slot di satu halaman harus dimuat bergantian agar opsinya tidak bertabrakan.
let adLoadQueue: Promise<void> = Promise.resolve();

function loadAdsterraSlot(params: {
  containerId: string;
  key: string;
  scriptSrc: string;
  width: number;
  height: number;
  onBlocked: () => void;
  onEmpty: () => void;
}): () => void {
  const { containerId, key, scriptSrc, width, height, onBlocked, onEmpty } = params;

  let disposed = false;
  let settled = false;
  let rendered = false;
  let scriptEl: HTMLScriptElement | null = null;
  let emptyTimer: number | null = null;
  let fallbackTimer: number | null = null;

  const previous = adLoadQueue;
  let resolveTurn!: () => void;
  adLoadQueue = new Promise<void>((resolve) => {
    resolveTurn = resolve;
  });
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    resolveTurn();
  };

  const removeScript = () => {
    if (!scriptEl) return;
    scriptEl.onload = null;
    scriptEl.onerror = null;
    if (scriptEl.parentNode) scriptEl.parentNode.removeChild(scriptEl);
    scriptEl = null;
  };

  const clearContainer = () => {
    const container = document.getElementById(containerId);
    if (!container) return;
    while (container.firstChild) container.removeChild(container.firstChild);
  };

  const checkEmpty = () => {
    emptyTimer = null;
    if (disposed) return;
    const container = document.getElementById(containerId);
    if (!container) return;
    let filled = false;
    const frames = container.querySelectorAll("iframe");
    for (let i = 0; i < frames.length; i += 1) {
      const rect = frames[i].getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        filled = true;
        break;
      }
    }
    if (!filled) {
      const images = container.querySelectorAll("img");
      for (let i = 0; i < images.length; i += 1) {
        const img = images[i];
        const rect = img.getBoundingClientRect();
        if (img.complete && img.naturalWidth > 0 && rect.width > 10 && rect.height > 10) {
          filled = true;
          break;
        }
      }
    }
    if (!filled && (container.textContent ?? "").trim()) filled = true;
    if (!filled) onEmpty();
  };

  const runWhenTurn = () => {
    if (disposed) {
      release();
      return;
    }
    const container = document.getElementById(containerId);
    if (!container) {
      release();
      return;
    }

    const adWindow = window as AdsterraWindow;
    const options: Record<string, unknown> = {
      key,
      format: "iframe",
      height,
      width,
      params: {},
      async: true,
      container: containerId,
    };
    adWindow.atOptions = options;

    const finish = (loaded: boolean) => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (adWindow.atOptions === options) delete adWindow.atOptions;
      removeScript();

      if (disposed) {
        clearContainer();
        release();
        return;
      }
      if (!loaded) {
        clearContainer();
        onBlocked();
        release();
        return;
      }
      rendered = true;
      release();
      emptyTimer = window.setTimeout(checkEmpty, 4000);
    };

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src = scriptSrc;
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    scriptEl = script;
    document.body.appendChild(script);

    fallbackTimer = window.setTimeout(() => finish(false), 12000);
  };

  previous.then(runWhenTurn, runWhenTurn);

  return () => {
    disposed = true;
    if (emptyTimer !== null) {
      window.clearTimeout(emptyTimer);
      emptyTimer = null;
    }
    // Selama script masih dimuat, biarkan finish() yang membersihkan dan
    // melepas antrian. Kalau sudah selesai, bersihkan iframe lebih awal.
    if (settled) {
      clearContainer();
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      removeScript();
      release();
    }
  };
}

/**
 * Banner Adsterra dimuat langsung di dokumen (tanpa iframe pembungkus)
 * memakai mode async resmi script: atOptions.async + container id.
 * Desktop (>=768px) memakai unit 728x90, HP memakai unit 320x50.
 */
export default function AdsterraBanner({
  className = "",
  unit = "responsive",
  onBlocked,
  onEmpty,
}: {
  className?: string;
  /** "square" = unit 300x250 (env NEXT_PUBLIC_ADSTERRA_KEY) untuk modal skor. */
  unit?: "responsive" | "square";
  /** Dipanggil saat script iklan gagal dimuat (mis. diblokir). */
  onBlocked?: () => void;
  /** Dipanggil saat script termuat tapi tidak ada iklan yang terisi. */
  onEmpty?: () => void;
}) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    isDesktopSnapshot,
    serverDesktopSnapshot
  );
  const reactId = useId();
  const containerId = `fude-ad-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [blocked, setBlocked] = useState(false);
  const callbacksRef = useRef({ onBlocked, onEmpty });
  useEffect(() => {
    callbacksRef.current = { onBlocked, onEmpty };
  }, [onBlocked, onEmpty]);

  let key = "";
  let scriptOverride = "";
  let width = 728;
  let height = 90;

  if (unit === "square") {
    key = LEGACY_KEY;
    scriptOverride = LEGACY_SCRIPT_SRC;
    width = DEFAULT_WIDTH;
    height = DEFAULT_HEIGHT;
  } else if (isDesktop) {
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

  const validKey = key && /^[a-zA-Z0-9]+$/.test(key) ? key : "";
  const scriptSrc = validKey ? safeScriptSrc(scriptOverride, validKey) : null;
  const w = safeSize(width, 300);
  const h = safeSize(height, 250);

  useEffect(() => {
    if (blocked || !validKey || !scriptSrc) return;
    return loadAdsterraSlot({
      containerId,
      key: validKey,
      scriptSrc,
      width: w,
      height: h,
      onBlocked: () => {
        setBlocked(true);
        callbacksRef.current.onBlocked?.();
      },
      onEmpty: () => callbacksRef.current.onEmpty?.(),
    });
  }, [blocked, containerId, validKey, scriptSrc, w, h]);

  if (!validKey || !scriptSrc || blocked) return null;

  return (
    <div className={`flex justify-center ${className}`} aria-label="Iklan">
      <div
        id={containerId}
        className="fude-adsterra-slot"
        style={{ width: w, maxWidth: "100%", height: h }}
      />
    </div>
  );
}
