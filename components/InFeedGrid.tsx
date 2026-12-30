"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import InFeedAd from "./InFeedAd";
import "./InFeedAd.css";

const DEFAULT_EVERY_ROWS = 8;
const DEFAULT_MAX_ADS = 6;

/**
 * Grid/daftar yang otomatis menyisipkan iklan in-feed setiap beberapa baris.
 * Jumlah kolom diukur dari CSS grid asli supaya iklan selalu jatuh di akhir
 * baris. Slot dibatasi (maxAds) agar daftar panjang tidak memuat puluhan iframe.
 */
export default function InFeedGrid<T>({
  items,
  renderItem,
  getKey,
  className = "",
  everyRows = DEFAULT_EVERY_ROWS,
  maxAds = DEFAULT_MAX_ADS,
}: {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T, index: number) => string | number;
  className?: string;
  everyRows?: number;
  maxAds?: number;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  // null sampai kolom terukur di klien; mencegah iklan salah posisi saat SSR.
  const [columns, setColumns] = useState<number | null>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => {
      const style = window.getComputedStyle(el);
      const template = style.gridTemplateColumns.trim();
      const count = template ? template.split(/\s+/).length : 1;
      const next = Math.max(1, count);
      setColumns((current) => (current === next ? current : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const adRows = new Map<number, number>();
  if (columns !== null && items.length > 0) {
    const cols = columns;
    const totalRows = Math.ceil(items.length / cols);
    let slot = 0;
    for (
      let row = everyRows - 1;
      row < totalRows - 1 && slot < maxAds;
      row += everyRows
    ) {
      adRows.set(row, slot);
      slot += 1;
    }
  }

  return (
    <div ref={gridRef} className={className}>
      {items.map((item, index) => {
        const row = columns === null ? -1 : Math.floor(index / columns);
        const adSlot = row >= 0 ? adRows.get(row) : undefined;
        const isRowEnd =
          columns !== null && (index + 1) % columns === 0;
        return (
          <Fragment key={getKey(item, index)}>
            {renderItem(item, index)}
            {isRowEnd && adSlot !== undefined && (
              <InFeedAd slot={adSlot} />
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
