"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type KanjiExample = {
  word: string;
  kana: string;
  meaning: string;
};

type KanjiInfo = {
  char: string;
  strokes: string[] | null;
  medians: number[][][] | null;
  word: string;
  kana: string;
  meaning: string;
  matched: boolean;
  dictionaryWord: string;
  dictionaryKana: string;
  example: KanjiExample | null;
};

type KanjiHit = {
  char: string;
  word: string;
  kana: string;
};

type TipState = {
  hit: KanjiHit;
  x: number;
  y: number;
  info: KanjiInfo | null;
  loading: boolean;
};

type PointHit = { char: string; node: Text; index: number };

const KANJI_CHAR_RE = /^[\u3400-\u9fff]$/u;
const KANJI_HAS_RE = /[\u3400-\u9fff]/u;
const JP_RUN_RE = /[\u3040-\u30ff\u3400-\u9fff々〆ヵヶー]/u;
const infoCache = new Map<string, KanjiInfo>();

function subscribeNoop() {
  return () => {};
}

function cleanWord(value: string): string {
  return value
    .replace(/\s+/g, "")
    .replace(/[。、！？!?.,，．・…「」『』（）()]+$/gu, "")
    .trim();
}

/** Cari karakter kanji tepat di bawah titik klik beserta node teksnya. */
function kanjiHitAtPoint(x: number, y: number, zone: Element): PointHit | null {
  if (!(zone instanceof HTMLElement)) return null;
  const doc = document as Document & {
    caretRangeFromPoint?: (px: number, py: number) => Range | null;
    caretPositionFromPoint?: (px: number, py: number) => {
      offsetNode: Node;
      offset: number;
    } | null;
  };

  let node: Node | null = null;
  let offset = 0;
  if (typeof doc.caretRangeFromPoint === "function") {
    const range = doc.caretRangeFromPoint(x, y);
    if (range) {
      node = range.startContainer;
      offset = range.startOffset;
    }
  } else if (typeof doc.caretPositionFromPoint === "function") {
    const pos = doc.caretPositionFromPoint(x, y);
    if (pos) {
      node = pos.offsetNode;
      offset = pos.offset;
    }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE || !zone.contains(node)) {
    return null;
  }

  const textNode = node as Text;
  const text = textNode.textContent ?? "";
  const candidates = new Set<number>();
  for (let index = offset - 2; index <= offset + 1; index += 1) {
    if (index >= 0 && index < text.length) candidates.add(index);
  }

  let best: { index: number; distance: number } | null = null;
  for (const index of candidates) {
    const range = document.createRange();
    try {
      range.setStart(textNode, index);
      range.setEnd(textNode, index + 1);
    } catch {
      continue;
    }
    const rect = range.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
    const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
    const distance = Math.hypot(dx, dy);
    if (!best || distance < best.distance) best = { index, distance };
  }

  if (!best || best.distance > 18) return null;
  const char = text.charAt(best.index);
  return KANJI_CHAR_RE.test(char) ? { char, node: textNode, index: best.index } : null;
}

/** Teks dasar <ruby> tanpa isi <rt> (untuk mode kana-dulu, rt berisi kanji). */
function rubyBaseText(ruby: Element): string {
  let out = "";
  for (const child of Array.from(ruby.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.textContent ?? "";
    } else if (child instanceof Element) {
      const tag = child.tagName.toLowerCase();
      if (tag !== "rt" && tag !== "rp") out += child.textContent ?? "";
    }
  }
  return out;
}

/**
 * Ambil kata + bacaan dari <ruby> terdekat.
 * Mode biasa (bab ≥ 10): <ruby>会った<rt>あった</rt></ruby>.
 * Mode kana-dulu (bab 1–9): <ruby>あった<rt>会った</rt></ruby>.
 */
function rubyContext(ruby: Element, clicked: Node): { word: string; kana: string } | null {
  const rt = ruby.querySelector("rt");
  const rtText = cleanWord(rt?.textContent ?? "");
  const baseText = cleanWord(rubyBaseText(ruby));
  const inRt = !!rt && (rt === clicked || rt.contains(clicked));
  if (inRt) {
    if (rtText && KANJI_HAS_RE.test(rtText)) return { word: rtText, kana: baseText };
  } else if (baseText && KANJI_HAS_RE.test(baseText)) {
    return { word: baseText, kana: rtText };
  }
  if (baseText && KANJI_HAS_RE.test(baseText)) return { word: baseText, kana: rtText };
  if (rtText && KANJI_HAS_RE.test(rtText)) return { word: rtText, kana: baseText };
  return null;
}

function jpRunAt(text: string, index: number): string {
  let start = index;
  let end = index + 1;
  while (start > 0 && JP_RUN_RE.test(text.charAt(start - 1)) && end - (start - 1) <= 12) start -= 1;
  while (end < text.length && JP_RUN_RE.test(text.charAt(end)) && end + 1 - start <= 12) end += 1;
  return text.slice(start, end);
}

/** Tentukan kata yang diklik: dari ruby kalimat, item daftar kata, atau teks pendek. */
function contextForHit(hit: PointHit, zone: Element): { word: string; kana: string } {
  const { char, node, index } = hit;
  const parent = node.parentElement;

  // Token kalimat membawa kata + bacaan utuh walau furigana-nya dipecah per bagian.
  const tokenEl = parent?.closest("[data-ls-word]");
  if (tokenEl && zone.contains(tokenEl)) {
    const word = cleanWord(tokenEl.getAttribute("data-ls-word") ?? "");
    const kana = cleanWord(tokenEl.getAttribute("data-ls-kana") ?? "");
    if (word && word.length <= 24 && word.includes(char)) {
      return { word, kana };
    }
  }

  const ruby = parent?.closest("ruby");
  if (ruby && zone.contains(ruby)) {
    const fromRuby = rubyContext(ruby, node);
    if (fromRuby && fromRuby.word.length <= 24 && fromRuby.word.includes(char)) {
      return fromRuby;
    }
  }

  const item = parent?.closest(".ls-side__item, .ls-kanji__item, .ls-vocab__item, li");
  if (item && zone.contains(item)) {
    const wordEl = item.querySelector(".ls-side__word, .ls-kanji__word, .ls-vocab__jp");
    const kanaEl = item.querySelector(".ls-side__kana, .ls-kanji__kana");
    const word = cleanWord(wordEl?.textContent ?? "");
    const kana = cleanWord(kanaEl?.textContent ?? "");
    if (word && word.length <= 24 && word.includes(char)) {
      return { word, kana };
    }
  }

  const text = node.textContent ?? "";
  const run = cleanWord(jpRunAt(text, index));
  if (run && run.length <= 12 && run.includes(char)) {
    return { word: run, kana: "" };
  }
  return { word: char, kana: "" };
}

/* ------------------------------------------------------------------ */
/*  Animasi urutan goresan: HanziWriter, samanya dengan KanjiStroke    */
/* ------------------------------------------------------------------ */

type HanziWriterCtor = typeof import("hanzi-writer").default;
type HanziWriterLike = {
  animateCharacter(options: { onComplete: (res: { canceled: boolean }) => void }): unknown;
  destroy?: () => void;
};

const TIP_STROKE_SIZE = 132;
let hanziWriterPromise: Promise<HanziWriterCtor> | null = null;

function loadHanziWriter(): Promise<HanziWriterCtor> {
  if (!hanziWriterPromise) {
    hanziWriterPromise = import("hanzi-writer").then((mod) => {
      const wrapped = mod as unknown as { default?: HanziWriterCtor } & HanziWriterCtor;
      return wrapped.default ?? wrapped;
    });
  }
  return hanziWriterPromise;
}

function HanziTipStroke({
  char,
  strokes,
  medians,
  replayKey,
}: {
  char: string;
  strokes: string[];
  medians: number[][][];
  replayKey: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isAkari, setIsAkari] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsAkari(root.dataset.fudeTheme === "akari");
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["data-fude-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let writer: HanziWriterLike | null = null;
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";
    setFailed(false);

    loadHanziWriter()
      .then((HanziWriter) => {
        if (cancelled || !containerRef.current) return;
        const host = containerRef.current;
        host.innerHTML = "";
        try {
          const instance = HanziWriter.create(host, char, {
            width: TIP_STROKE_SIZE,
            height: TIP_STROKE_SIZE,
            padding: 5,
            strokeColor: isAkari ? "#49352A" : "#EAE6DD",
            radicalColor: isAkari ? "#B65D4B" : "#C93438",
            showOutline: true,
            outlineColor: isAkari ? "#C8AE91" : "#33312E",
            strokeAnimationSpeed: 1.5,
            delayBetweenStrokes: 300,
            charDataLoader: (_requestedChar, onLoad, onError) => {
              try {
                onLoad({ strokes, medians });
              } catch (error) {
                onError?.(error);
              }
            },
          });
          writer = instance as unknown as HanziWriterLike;

          const play = () => {
            if (cancelled || !writer) return;
            writer.animateCharacter({
              onComplete: (res) => {
                if (cancelled || res.canceled) return;
                if (timer) clearTimeout(timer);
                timer = setTimeout(() => {
                  timer = null;
                  play();
                }, 1500);
              },
            });
          };
          play();
        } catch {
          if (!cancelled) setFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      try {
        writer?.destroy?.();
      } catch {
        /* abaikan */
      }
      if (container) container.innerHTML = "";
    };
  }, [char, strokes, medians, isAkari, replayKey]);

  if (failed) {
    return <p className="ls-kanji-tip__note">Urutan goresan belum tersedia untuk kanji ini.</p>;
  }
  return (
    <div className="ls-kanji-tip__stroke">
      <div
        className="ls-kanji-tip__stroke-stage"
        role="img"
        aria-label={`Animasi urutan goresan ${char}`}
      >
        <div ref={containerRef} className="ls-kanji-tip__stroke-canvas" />
      </div>
    </div>
  );
}

/**
 * Lapisan tooltip kanji: aktif hanya di elemen ber-atribut `data-kanji-tip="on"`.
 * Area soal/kuis sengaja tidak diberi atribut itu, jadi kanji di sana tidak
 * memberi petunjuk apa pun.
 */
export default function KanjiTooltipLayer() {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [tip, setTip] = useState<TipState | null>(null);
  const [replay, setReplay] = useState(0);
  const tipRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.("[data-kanji-tip-ui]")) return;

      const zone = target?.closest?.('[data-kanji-tip="on"]');
      if (!zone || (event.clientX === 0 && event.clientY === 0)) {
        setTip(null);
        return;
      }

      const pointHit = kanjiHitAtPoint(event.clientX, event.clientY, zone);
      if (!pointHit) {
        setTip(null);
        return;
      }

      const context = contextForHit(pointHit, zone);
      const hit: KanjiHit = { char: pointHit.char, word: context.word, kana: context.kana };
      const cacheKey = `${hit.char}\u0000${hit.word}\u0000${hit.kana}`;
      const x = event.clientX;
      const y = event.clientY;
      setReplay((value) => value + 1);

      const cached = infoCache.get(cacheKey);
      if (cached) {
        setTip({ hit, x, y, info: cached, loading: false });
        return;
      }

      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      setTip({ hit, x, y, info: null, loading: true });

      const params = new URLSearchParams({ char: hit.char, word: hit.word });
      if (hit.kana) params.set("kana", hit.kana);
      fetch(`/api/kanji?${params.toString()}`)
        .then((response) => {
          if (!response.ok) throw new Error("Gagal memuat data kanji.");
          return response.json() as Promise<KanjiInfo>;
        })
        .then((info) => {
          infoCache.set(cacheKey, info);
          if (requestRef.current !== requestId) return;
          setTip((prev) => (prev && prev.hit === hit ? { ...prev, info, loading: false } : prev));
        })
        .catch(() => {
          if (requestRef.current !== requestId) return;
          setTip((prev) => (prev && prev.hit === hit ? { ...prev, loading: false } : prev));
        });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!tip) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTip(null);
    };
    const onViewportChange = () => setTip(null);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
    };
  }, [tip]);

  useLayoutEffect(() => {
    const element = tipRef.current;
    if (!tip || !element) return;
    const rect = element.getBoundingClientRect();
    const margin = 10;
    const width = Math.min(rect.width, window.innerWidth - margin * 2);
    let left = tip.x - width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    let top = tip.y - rect.height - 14;
    if (top < margin) top = tip.y + 18;
    if (top + rect.height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - rect.height - margin);
    }
    element.style.left = `${Math.round(left)}px`;
    element.style.top = `${Math.round(top)}px`;
    element.style.visibility = "visible";
  }, [tip, replay]);

  if (!mounted || !tip) return null;

  const info = tip.info;
  const displayWord = info?.word || tip.hit.word || tip.hit.char;
  const displayKana = info?.kana || tip.hit.kana;
  const strokePaths = info?.strokes ?? null;
  const strokeMedians = info?.medians ?? null;

  return createPortal(
    <div
      ref={tipRef}
      className="ls-kanji-tip"
      role="dialog"
      aria-label={`Arti dan urutan goresan ${tip.hit.char}`}
      data-kanji-tip-ui="on"
      style={{ left: -9999, top: -9999, visibility: "hidden" }}
    >
      <div className="ls-kanji-tip__head">
        <span className="ls-kanji-tip__char jp" aria-hidden="true">
          {tip.hit.char}
        </span>
        <div className="ls-kanji-tip__intro">
          <span className="ls-kanji-tip__word jp">
            {displayWord}
            {displayKana ? <small>（{displayKana}）</small> : null}
          </span>
          <span className="ls-kanji-tip__label">Arti</span>
          <p className="ls-kanji-tip__meaning">
            {tip.loading
              ? "Memuat…"
              : info?.matched && info.meaning
                ? info.meaning
                : "Arti kata ini belum tersedia."}
          </p>
          {!tip.loading && info?.matched && info.dictionaryWord ? (
            <p className="ls-kanji-tip__dict jp">
              Bentuk kamus: {info.dictionaryWord}
              {info.dictionaryKana ? `（${info.dictionaryKana}）` : ""}
            </p>
          ) : null}
          {!tip.loading && info && !info.matched && info.example ? (
            <p className="ls-kanji-tip__example">
              Contoh kata: <span className="jp">{info.example.word}</span>
              {info.example.kana ? (
                <span className="jp">（{info.example.kana}）</span>
              ) : null}{" "}
              — {info.example.meaning}
            </p>
          ) : null}
        </div>
      </div>

      {tip.loading ? (
        <p className="ls-kanji-tip__note">Memuat urutan goresan…</p>
      ) : strokePaths && strokePaths.length > 0 && strokeMedians && strokeMedians.length > 0 ? (
        <>
          <HanziTipStroke
            key={`${tip.hit.char}-${tip.hit.word}-${replay}`}
            char={tip.hit.char}
            strokes={strokePaths}
            medians={strokeMedians}
            replayKey={replay}
          />
          <div className="ls-kanji-tip__actions">
            <button
              type="button"
              className="ls-kanji-tip__replay"
              onClick={() => setReplay((value) => value + 1)}
            >
              Ulangi urutan
            </button>
          </div>
        </>
      ) : (
        <p className="ls-kanji-tip__note">
          Urutan goresan belum tersedia untuk kanji ini.
        </p>
      )}
    </div>,
    document.body,
  );
}
