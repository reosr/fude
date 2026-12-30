"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  REFERENCE_CATEGORIES,
  type ReferenceGroup,
} from "@/lib/reference-lists";

const AUTO_MS = 2200;

function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

export default function ReferenceLab({ categories }: { categories?: string[] }) {
  const available = useMemo(() => {
    if (!categories || categories.length === 0) return REFERENCE_CATEGORIES;
    const picked = categories
      .map((id) => REFERENCE_CATEGORIES.find((c) => c.id === id))
      .filter((c): c is (typeof REFERENCE_CATEGORIES)[number] => Boolean(c));
    return picked.length > 0 ? picked : REFERENCE_CATEGORIES;
  }, [categories]);
  const [catId, setCatId] = useState(available[0].id);
  const cat = useMemo(
    () => available.find((c) => c.id === catId) ?? available[0],
    [available, catId]
  );
  const [groupIdx, setGroupIdx] = useState(0);
  const [entryIdx, setEntryIdx] = useState(0);
  const [replay, setReplay] = useState(0);
  const [ghost, setGhost] = useState<{ key: number; jp: string } | null>(null);
  const ghostKey = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [ref, inView] = useInView<HTMLDivElement>(0.2);
  const [pageVisible, setPageVisible] = useState(true);

  const group: ReferenceGroup = cat.groups[Math.min(groupIdx, cat.groups.length - 1)] ?? cat.groups[0];
  const safeIdx = Math.min(entryIdx, Math.max(0, group.entries.length - 1));
  const entry = group.entries[safeIdx];
  const active = inView && pageVisible;

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!active || group.entries.length < 2) return;
    const timer = window.setTimeout(() => {
      setGhost({ key: ++ghostKey.current, jp: entry.jp });
      setEntryIdx((prev) => (prev + 1) % group.entries.length);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [active, group, entry, replay]);

  // Gulir daftar internal supaya baris aktif selalu terlihat (tanpa menggeser halaman).
  useEffect(() => {
    const container = listRef.current;
    const row = rowRefs.current[safeIdx];
    if (!container || !row) return;
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < container.scrollTop) {
      container.scrollTop = Math.max(0, top - 8);
    } else if (bottom > container.scrollTop + container.clientHeight) {
      container.scrollTop = bottom - container.clientHeight + 8;
    }
  }, [safeIdx, group.id, cat.id]);

  const restart = () => {
    setGhost(null);
    setReplay((r) => r + 1);
  };

  const pickCat = (id: string) => {
    if (id === cat.id) {
      restart();
      return;
    }
    setCatId(id);
    setGroupIdx(0);
    setEntryIdx(0);
    setGhost(null);
    setReplay((r) => r + 1);
  };

  const pickGroup = (i: number) => {
    if (i === groupIdx) {
      restart();
      return;
    }
    setGroupIdx(i);
    setEntryIdx(0);
    setGhost(null);
    setReplay((r) => r + 1);
  };

  const pickEntry = (i: number) => {
    if (i === safeIdx) {
      restart();
      return;
    }
    setEntryIdx(i);
    setGhost(null);
  };

  const detailKey = cat.id + "-" + group.id + "-" + safeIdx + "-" + replay;

  return (
    <div ref={ref} className="fude-ref">
      {available.length > 1 && (
        <div className="fude-ref-tabs" role="group" aria-label="Kategori daftar">
          {available.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === cat.id}
              onClick={() => pickCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="fude-ref-panel">
        <div className="fude-ref-top">
          {cat.groups.length > 1 && (
            <div className="fude-ref-groups" role="group" aria-label={"Kelompok " + cat.label}>
              {cat.groups.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={i === groupIdx}
                  onClick={() => pickGroup(i)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
          {group.hint && <p className="fude-ref-hint">{group.hint}</p>}
        </div>

        <div className="fude-ref-stage">
          <p className="fude-ref-cap">
            {group.label} · {safeIdx + 1}/{group.entries.length}
          </p>
          <div className="fude-ref-view">
            {ghost && (
              <span
                key={ghost.key}
                className="fude-ref-jp ghost"
                aria-hidden="true"
                onAnimationEnd={() => setGhost(null)}
              >
                {ghost.jp}
              </span>
            )}
            <span key={"jp-" + detailKey} className="fude-ref-jp in">
              {entry.jp}
            </span>
          </div>
          <div key={"d-" + detailKey} className="fude-ref-detail in">
            <p className="fude-ref-kana">{entry.kana}</p>
            <p className="fude-ref-meta">
              <span className="fude-ref-romaji">{entry.romaji}</span>
              {entry.meaning && <span className="fude-ref-mean">{entry.meaning}</span>}
            </p>
            {entry.note && (
              <p className={"fude-ref-note" + (entry.irregular ? " is-irregular" : "")}>
                {entry.note}
              </p>
            )}
          </div>
        </div>

        <div ref={listRef} className="fude-ref-list" role="group" aria-label={"Daftar " + group.label}>
          {group.entries.map((e, i) => (
            <button
              key={e.sort + "-" + i}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              type="button"
              aria-pressed={i === safeIdx}
              onClick={() => pickEntry(i)}
              className={"fude-ref-row" + (i === safeIdx ? " is-active" : "")}
            >
              <span className="fude-ref-row-jp">{e.jp}</span>
              <span className="fude-ref-row-kana">{e.kana}</span>
              {e.irregular && <span className="fude-ref-row-dot" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
