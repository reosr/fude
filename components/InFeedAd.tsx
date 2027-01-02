"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdsterraBanner from "./AdsterraBanner";
import "./InFeedAd.css";

// Key native Adsterra kadang tersalin dengan karakter escape (mis. "\\n")
// atau baris yang terpotong; sisakan karakter alfanumerik saja.
const NATIVE_KEY = (process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_KEY ?? "")
  .replace(/\\n/gi, "")
  .replace(/[^a-zA-Z0-9]/g, "");

function safeHttpsUrl(value: string): string {
  const candidate = value.replace(/\\n/gi, "").trim();
  if (!candidate) return "";
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

const NATIVE_SCRIPT_SRC = safeHttpsUrl(
  process.env.NEXT_PUBLIC_ADSTERRA_NATIVE_SCRIPT_SRC ?? ""
);

const HAS_NATIVE = Boolean(NATIVE_KEY && NATIVE_SCRIPT_SRC);

// Sekali iklan diblokir, slot berikutnya tidak perlu mencoba lagi.
let adsBlockedOnce = false;

function nativeSourceDoc(key: string, scriptSrc: string, tag: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
#container-${key} { width: 100%; }
</style>
</head>
<body>
<div id="container-${key}"></div>
<script type="text/javascript">
(function () {
  var tag = "${tag}";
  function post(type, payload) {
    try {
      var message = { type: type, tag: tag };
      if (payload) { for (var k in payload) message[k] = payload[k]; }
      window.parent.postMessage(message, "*");
    } catch (e) {}
  }
  function sendHeight() {
    var body = document.body;
    var doc = document.documentElement;
    var height = Math.max(
      body ? body.scrollHeight : 0,
      doc ? doc.scrollHeight : 0
    );
    if (height > 0) post("fude:native-resize", { height: height });
  }
  try {
    var observer = new MutationObserver(sendHeight);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true
    });
    if (typeof ResizeObserver !== "undefined" && document.body) {
      new ResizeObserver(sendHeight).observe(document.body);
    }
  } catch (e) {}
  window.addEventListener("load", sendHeight);
  window.addEventListener("resize", sendHeight);
  window.setTimeout(sendHeight, 300);
  window.setTimeout(sendHeight, 1200);
  window.setTimeout(sendHeight, 2600);
  window.setTimeout(function () {
    var container = document.getElementById("container-${key}");
    if (!container) return;
    for (var i = 0; i < container.children.length; i += 1) {
      var rect = container.children[i].getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) return;
    }
    post("fude:native-empty");
  }, 5000);
})();
</script>
<script async="async" data-cfasync="false" src="${scriptSrc}" onerror="window.parent.postMessage({ type: 'fude:native-error', tag: '${tag}' }, '*')"></script>
</body>
</html>`;
}

/**
 * Slot iklan di dalam daftar/konten. Kalau unit Native Adsterra sudah
 * dikonfigurasi (key + URL invoke.js), native dimuat terisolasi di dalam
 * iframe lalu tingginya mengikuti konten iklan. Kalau belum, pakai banner
 * iframe biasa di dalam kartu bertema yang sama dengan halaman.
 */
export default function InFeedAd({
  slot,
  onHeight,
  className = "",
}: {
  slot: number;
  onHeight?: (slot: number, height: number) => void;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [blocked, setBlocked] = useState(adsBlockedOnce);
  const [empty, setEmpty] = useState(false);
  const [nativeHeight, setNativeHeight] = useState(0);
  const tag = `slot-${slot}`;

  const handleBlocked = useCallback(() => {
    adsBlockedOnce = true;
    setBlocked(true);
  }, []);

  const handleEmpty = useCallback(() => {
    setEmpty(true);
  }, []);

  useEffect(() => {
    if (!HAS_NATIVE || blocked) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as
        | { type?: string; height?: number; tag?: string }
        | null;
      if (!data || typeof data !== "object" || data.tag !== tag) return;
      if (data.type === "fude:native-error") {
        handleBlocked();
        return;
      }
      if (data.type === "fude:native-empty") {
        handleEmpty();
        return;
      }
      if (data.type === "fude:native-resize") {
        const height = Number(data.height);
        if (Number.isFinite(height) && height > 0) {
          setNativeHeight(Math.min(320, Math.max(40, Math.ceil(height))));
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [blocked, handleBlocked, handleEmpty, tag]);

  useEffect(() => {
    if (!blocked && !empty) return;
    onHeight?.(slot, 0);
  }, [blocked, empty, onHeight, slot]);

  useEffect(() => {
    if (blocked || empty) return;
    const el = rootRef.current;
    if (!el) return;
    let last = 0;
    const report = () => {
      const height = Math.round(el.getBoundingClientRect().height);
      if (height <= 0 || Math.abs(height - last) < 1) return;
      last = height;
      onHeight?.(slot, height);
    };
    report();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [blocked, empty, onHeight, slot]);

  if (blocked || empty) return null;

  const srcDoc = HAS_NATIVE
    ? nativeSourceDoc(NATIVE_KEY, NATIVE_SCRIPT_SRC, tag)
    : "";

  return (
    <div
      ref={rootRef}
      className={`fude-infeed-ad${className ? ` ${className}` : ""}`}
      aria-label="Iklan"
    >
      <span className="fude-infeed-ad__label">Iklan</span>
      {HAS_NATIVE ? (
        <iframe
          ref={frameRef}
          title="Iklan"
          loading="lazy"
          scrolling="no"
          srcDoc={srcDoc}
          className="fude-infeed-ad__frame"
          style={{ height: nativeHeight || 96 }}
        />
      ) : (
        <div className="fude-infeed-ad__fallback">
          <AdsterraBanner
            onBlocked={handleBlocked}
            onEmpty={handleEmpty}
          />
        </div>
      )}
    </div>
  );
}
