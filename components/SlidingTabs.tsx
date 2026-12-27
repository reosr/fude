"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Tab/filter dengan penanda terpilih yang bergeser mulus (dipakai untuk dua baris filter).
export default function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  variant,
  className = "",
  wrap = false,
}: {
  options: readonly { key: T; label: string; count?: number }[];
  value: string;
  onChange: (key: T) => void;
  variant: "solid" | "tonal";
  className?: string;
  /** Baris tonal membungkus ke baris berikutnya alih-alih digeser horizontal. */
  wrap?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const signature = options.map((option) => option.key + option.label + (option.count ?? "")).join("|");

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => {
      const active = container.querySelector<HTMLElement>('[data-active="true"]');
      if (!active) return;
      const next = {
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      };
      if (!wrap && container.scrollWidth > container.clientWidth + 1) {
        container.scrollTo({
          left: Math.max(0, next.left - (container.clientWidth - next.width) / 2),
          behavior: "smooth",
        });
      }
      setBox((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
          ? prev
          : next
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [value, signature, wrap]);

  const solid = variant === "solid";

  return (
    <div
      ref={containerRef}
      className={`relative flex max-w-full min-w-0 ${
        wrap ? "flex-wrap" : "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      } ${
        solid
          ? "p-1 rounded-full border border-[var(--fude-border)] bg-[var(--fude-surface-raised)]/50 backdrop-blur-xl"
          : `shrink-0 ${wrap ? "flex-wrap" : "flex-nowrap"} gap-1.5 py-1 sm:gap-2`      } ${className}`}
    >
      {box && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            solid
              ? "rounded-full bg-[var(--fude-primary)] shadow-[0_6px_18px_-6px_var(--fude-primary)]"
              : "rounded-full border border-[var(--fude-secondary)]/60 bg-[var(--fude-secondary)]/15"
          }`}
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      )}
      {options.map((option) => {
        const active = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            data-active={active}
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={`relative z-10 whitespace-nowrap text-[11px] sm:text-xs transition-colors duration-300 motion-reduce:transition-none ${
              solid ? "flex-1 rounded-full px-2.5 py-2.5 font-bold sm:px-3" : "shrink-0 rounded-full border px-2.5 py-1.5 font-semibold sm:px-3"
            } ${
              solid
                ? active
                  ? "text-[rgb(var(--fp-on-accent,255_255_255))]"
                  : "text-[var(--fude-text-muted)] hover:text-[var(--fude-text)]"
                : active
                  ? "border-transparent text-[var(--fude-secondary-text,var(--fude-secondary))]"
                  : "border-[var(--fude-border)] text-[var(--fude-text-muted)] hover:text-[var(--fude-text)]"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={`ml-1 text-[10px] font-medium tabular-nums opacity-60 sm:ml-1.5 ${solid ? "max-sm:hidden" : ""}`}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}