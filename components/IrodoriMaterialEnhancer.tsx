"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type RailItem = { id: string; label: string };

const LESSON_PATH = /^\/irodori\/(starter|elementary-1|elementary-2|pre-intermediate)\/lesson-\d+$/;

/**
 * Peningkatan tampilan materi Irodori yang berlaku untuk semua pelajaran:
 * bilah progres baca di atas, animasi muncul saat digulir, dan navigasi titik
 * per bagian pelajaran di layar lebar.
 */
export default function IrodoriMaterialEnhancer() {
  const pathname = usePathname();
  const isLesson = useMemo(() => LESSON_PATH.test(pathname ?? ""), [pathname]);
  const [progress, setProgress] = useState(0);
  const [rail, setRail] = useState<RailItem[]>([]);
  const [activeSec, setActiveSec] = useState("");
  const railRef = useRef<RailItem[]>([]);
  railRef.current = rail;

  // Tandai bagian materi lalu munculkan dengan animasi saat masuk layar.
  useEffect(() => {
    if (!isLesson) {
      setRail([]);
      return;
    }
    const root = document.querySelector<HTMLElement>(".irodori-learning");
    if (!root) return;

    root.classList.add("iro-enhanced");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("iro-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" }
    );

    let scanRaf = 0;
    const scan = () => {
      const main = root.querySelector("main");
      if (!main) return;
      const blocks = Array.from(main.children).filter(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && (el.tagName === "HEADER" || el.tagName === "SECTION")
      );

      blocks.forEach((el) => {
        if (el.hasAttribute("data-iro-reveal")) return;
        const rect = el.getBoundingClientRect();
        const alreadyVisible = rect.top < window.innerHeight * 0.92;
        el.setAttribute("data-iro-reveal", "");
        if (reduce || alreadyVisible) {
          el.classList.add("iro-in");
        } else {
          io.observe(el);
        }
      });

      const next: RailItem[] = [];
      blocks
        .filter((el) => el.tagName === "SECTION")
        .forEach((el, index) => {
          const label = el.querySelector("h2")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
          if (!label) return;
          const id = `iro-sec-${index}`;
          if (el.id !== id) el.id = id;
          next.push({ id, label });
        });

      if (next.length >= 3) {
        setRail((prev) =>
          prev.length === next.length &&
          prev.every((item, index) => item.id === next[index].id && item.label === next[index].label)
            ? prev
            : next
        );
      } else {
        setRail((prev) => (prev.length ? [] : prev));
      }
    };

    const scheduleScan = () => {
      if (scanRaf) return;
      scanRaf = window.requestAnimationFrame(() => {
        scanRaf = 0;
        scan();
      });
    };

    scheduleScan();
    const observer = new MutationObserver(scheduleScan);
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      io.disconnect();
      if (scanRaf) window.cancelAnimationFrame(scanRaf);
      root.classList.remove("iro-enhanced");
    };
  }, [isLesson, pathname]);

  // Bilah progres baca + bagian aktif pada navigasi titik.
  useEffect(() => {
    if (!isLesson) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);

      if (railRef.current.length) {
        const anchor = window.innerHeight * 0.38;
        let current = railRef.current[0]?.id ?? "";
        for (const item of railRef.current) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= anchor) current = item.id;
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
  }, [isLesson, rail]);

  if (!isLesson) return null;

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <div className="iro-progress" aria-hidden="true">
        <span className="iro-progress__bar" style={{ transform: `scaleX(${progress.toFixed(4)})` }} />
      </div>
      {rail.length > 0 && (
        <nav className="iro-rail" aria-label="Bagian pelajaran">
          {rail.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              aria-label={`Ke bagian: ${item.label}`}
              aria-current={activeSec === item.id ? "true" : undefined}
              className={`iro-rail__item ${activeSec === item.id ? "iro-rail__item--active" : ""}`}
            >
              <span className="iro-rail__label">{item.label}</span>
              <span className="iro-rail__dot" aria-hidden="true" />
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
