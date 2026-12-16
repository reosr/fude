"use client";

import { useEffect, useRef, useState } from "react";

/** Contoh pertama sebuah pola → file peta interaktifnya di public/. */
const PETA: Record<string, string> = {
  "これから会議が始まるところです。": "/peta/tokoro.html",
};

export function getPetaSrc(japanese?: string): string | undefined {
  return japanese ? PETA[japanese.replace(/<rt>[\s\S]*?<\/rt>|<[^>]+>|\s/g, "")] : undefined;
}

export default function PetaKalimat({ src }: { src: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const [html, setHtml] = useState("");
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(900);

  // Dimuat lewat srcDoc karena situs mengirim X-Frame-Options: DENY.
  useEffect(() => {
    // Tanpa AbortController: membatalkan fetch memunculkan AbortError di overlay Next.
    let active = true;
    fetch(src)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        if (active) setHtml(text);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      observer.current?.disconnect();
    };
  }, [src]);

  // Tinggi iframe mengikuti isinya supaya tidak ada scroll di dalam scroll.
  const fitHeight = () => {
    const body = frame.current?.contentDocument?.body;
    if (!body) return;
    observer.current?.disconnect();
    observer.current = new ResizeObserver(() => setHeight(Math.ceil(body.getBoundingClientRect().height)));
    observer.current.observe(body);
  };

  if (failed) return <p className="text-sm text-[#C7C1B7]">Peta kalimat gagal dimuat. Muat ulang halaman.</p>;

  return (
    <iframe
      ref={frame}
      title="Peta terjemahan"
      srcDoc={html}
      onLoad={fitHeight}
      sandbox="allow-scripts allow-same-origin"
      className="block w-full rounded-xl border-0"
      style={{ height }}
    />
  );
}