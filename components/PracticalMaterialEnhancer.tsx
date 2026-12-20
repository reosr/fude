"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type RailItem = { index: number; label: string };

const TOPIC_PATH = /^\/ungkapan-praktis\/[^/]+$/;

/**
 * Peningkatan tampilan halaman materi Ungkapan Praktis:
 * bilah progres baca dan navigasi titik per bagian (layar lebar).
 * Animasi muncul saat digulir diatur lewat CSS (scroll-driven animation),
 * jadi komponen ini tidak mengubah DOM halaman agar tidak mengganggu hidrasi.
 */
export default function PracticalMaterialEnhancer() {
  const pathname = usePathname();
  const isTopic = useMemo(() => TOPIC_PATH.test(pathname ?? ""), [pathname]);
  const [progress, setProgress] = useState(0);
  const [rail, setRail] = useState<RailItem[]>([]);
  const [activeSec, setActiveSec] = useState<number>(-1);
  const railRef = useRef<RailItem[]>([]);
  railRef.current = rail;

  useEffect(() => {
    if (!isTopic) {
      setRail([]);
      return;
    }

    let observer: MutationObserver | null = null;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      const root = document.querySelector<HTMLElement>(".fude-practical-page");
      if (!root) return;

      document.documentElement.classList.add("pra-enhanced");

      const scan = () => {
        const sections = Array.from(root.children).filter(
          (el): el is HTMLElement =>
            el instanceof HTMLElement && el.tagName === "SECTION"
        );
        const next: RailItem[] = [];
        sections.forEach((el, index) => {
          const label = el.querySelector("h2")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          if (!label) return;
          next.push({ index, label });
        });
        if (next.length >= 3) {
          setRail((prev) =>
            prev.length === next.length &&
            prev.every((item, i) => item.label === next[i].label)
              ? prev
              : next
          );
        } else {
          setRail((prev) => (prev.length ? [] : prev));
        }
      };

      scan();
      observer = new MutationObserver(scan);
      observer.observe(root, { childList: true, subtree: true });
    };

    // Tunda sebentar agar hidrasi React selesai lebih dulu.
    const initTimer = window.setTimeout(start, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(initTimer);
      observer?.disconnect();
      document.documentElement.classList.remove("pra-enhanced");
    };
  }, [isTopic, pathname]);

  useEffect(() => {
    if (!isTopic) return;
    const root = document.querySelector<HTMLElement>(".fude-practical-page");
    if (!root) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

      const items = railRef.current;
      if (items.length) {
        const sections = Array.from(root.children).filter(
          (el): el is HTMLElement =>
            el instanceof HTMLElement && el.tagName === "SECTION"
        );
        const anchor = window.innerHeight * 0.38;
        let current = items[0].index;
        for (const item of items) {
          const el = sections[item.index];
          if (el && el.getBoundingClientRect().top <= anchor) current = item.index;
        }
        setActiveSec(current);
      }
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isTopic, rail]);

  if (!isTopic) return null;

  const jumpTo = (index: number) => {
    const root = document.querySelector<HTMLElement>(".fude-practical-page");
    if (!root) return;
    const sections = Array.from(root.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.tagName === "SECTION"
    );
    const el = sections[index];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <div className="pra-progress" aria-hidden="true">
        <span className="pra-progress__bar" style={{ transform: `scaleX(${progress.toFixed(4)})` }} />
      </div>
      {rail.length > 0 && (
        <nav className="pra-rail" aria-label="Bagian materi">
          {rail.map((item) => (
            <button
              key={item.index}
              type="button"
              onClick={() => jumpTo(item.index)}
              aria-label={`Ke bagian: ${item.label}`}
              aria-current={activeSec === item.index ? "true" : undefined}
              className={`pra-rail__item ${activeSec === item.index ? "pra-rail__item--active" : ""}`}
            >
              <span className="pra-rail__label">{item.label}</span>
              <span className="pra-rail__dot" aria-hidden="true" />
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
