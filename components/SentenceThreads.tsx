"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type Thread = { key: string; n: number; color: string; d: string };

/**
 * Menarik benang antara blok Jepang dan terjemahannya yang bernomor sama.
 * Blok ditandai dengan data-thread (nomor), data-line, dan data-color.
 */
export default function SentenceThreads({
  active,
  children,
}: {
  /** Nomor pasangan yang sedang disorot; benang lain diredupkan. */
  active?: number | null;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<Thread[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;

    const measure = () => {
      const base = root.getBoundingClientRect();
      const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-thread]"));
      const targets = blocks.filter((el) => el.dataset.line === "Indonesia");
      const next: Thread[] = [];

      blocks
        .filter((el) => el.dataset.line === "Jepang")
        .forEach((from, i) => {
          const a = from.getBoundingClientRect();
          targets.forEach((to, j) => {
            if (to.dataset.thread !== from.dataset.thread) return;
            const b = to.getBoundingClientRect();
            const x1 = a.left + a.width / 2 - base.left;
            const y1 = a.bottom - base.top + 3;
            const x2 = b.left + b.width / 2 - base.left;
            const y2 = b.top - base.top - 3;
            const bend = (y2 - y1) / 2;
            next.push({
              key: `${i}-${j}`,
              n: Number(from.dataset.thread),
              color: from.dataset.color ?? "currentColor",
              d: `M ${x1} ${y1} C ${x1} ${y1 + bend}, ${x2} ${y2 - bend}, ${x2} ${y2}`,
            });
          });
        });

      setThreads((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    root.querySelectorAll("[data-thread]").forEach((el) => observer.observe(el));
    document.fonts?.ready.then(schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [children]);

  return (
    <div ref={rootRef} className="relative">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        {threads.map((t) => (
          <path
            key={t.key}
            d={t.d}
            fill="none"
            stroke={t.color}
            strokeWidth={active === t.n ? 3.5 : 2}
            strokeLinecap="round"
            opacity={active == null ? 0.7 : active === t.n ? 1 : 0.12}
            className="transition-opacity duration-150 motion-reduce:transition-none"
          />
        ))}
      </svg>
      {children}
    </div>
  );
}
