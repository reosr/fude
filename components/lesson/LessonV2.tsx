"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode, RefObject } from "react";
import { Volume2 } from "lucide-react";
import "./lesson-v2.css";
import {
  GrammarInlineText,
  type GrammarColorSegment,
  type GrammarPatternVisual,
  type GrammarRole,
} from "@/components/GrammarPatternDisplay";
import { getMinnaGrammarVisual } from "@/lib/grammar-visuals";
import { getPracticeSentences } from "@/lib/sentence-practice";
import SentencePractice from "@/components/SentencePractice";
import WordArrangeExercise from "@/components/WordArrangeExercise";
import {
  addRubyFromParentheticalReadings,
  addRubyFromReadingIndex,
  formatGrammarNotation,
} from "@/lib/japanese-text";
import type {
  LearningBabData,
  LearningGrammarEntry,
  LearningVocabEntry,
} from "@/data/learning-types";
import { CAUSATIVE_ROWS, ConjugationDemo, GiveReceiveDiagram, useInView } from "./widgets";

/* ---------- peran tata bahasa → 4 keluarga warna ---------- */
type Family = "t" | "g" | "o" | "v";
const FAMILY: Record<GrammarRole, Family> = {
  topic: "t", subject: "g",
  object: "o", complement: "o", modifier: "o", quantity: "o",
  destination: "g", location: "g", method: "g", time: "g", reason: "g",
  predicate: "v", action: "v", polite: "v", adverb: "v", relation: "v", question: "v", qmark: "v",
};
const ROLE_LABEL: Record<GrammarRole, string> = {
  topic: "Topik", subject: "Pelaku / pihak lain", predicate: "Predikat", action: "Kata kerja",
  object: "Objek", reason: "Alasan", destination: "Tujuan", location: "Tempat", method: "Cara / alat",
  time: "Waktu", quantity: "Jumlah", adverb: "Keterangan", relation: "Penghubung",
  question: "Kata tanya", qmark: "Penanda tanya", polite: "Bentuk sopan", modifier: "Penjelas",
  complement: "Pelengkap",
};

const html = (value: string) =>
  addRubyFromReadingIndex(addRubyFromParentheticalReadings(formatGrammarNotation(value)));
const cssVar = (name: string, value: number) => ({ [name]: value }) as CSSProperties;

/* ---------- widget interaktif per materi: tambah baris baru untuk bab lain ---------- */
function getWidget(bab: number, index: number): ReactNode {
  if (bab === 41 && (index === 0 || index === 1)) return <GiveReceiveDiagram />;
  if (bab === 48 && index === 0) return <ConjugationDemo rows={CAUSATIVE_ROWS} />;
  return null;
}

/* ---------- kosakata ---------- */
function VocabList({
  vocab,
  onPlay,
}: {
  vocab: LearningVocabEntry[];
  onPlay?: (v: LearningVocabEntry) => void;
}) {
  const row = (v: LearningVocabEntry, i: number) => {
    const body = (
      <>
        <span className="lv2-vk">
          {v.kanji}
          {v.kana && v.kana !== v.kanji && <small>{v.kana}</small>}
        </span>
        <span className="lv2-vm">{v.meaning}</span>
        {onPlay && <Volume2 size={16} className="lv2-vi" aria-hidden />}
      </>
    );
    return (
      <li key={`${v.kanji}-${i}`}>
        {onPlay ? (
          <button type="button" className="lv2-vrow" onClick={() => onPlay(v)} aria-label={`Putar suara ${v.kana || v.kanji}`}>
            {body}
          </button>
        ) : (
          <div className="lv2-vrow">{body}</div>
        )}
      </li>
    );
  };
  const head = vocab.slice(0, 8);
  const rest = vocab.slice(8);
  return (
    <>
      <ul className="lv2-vl">{head.map(row)}</ul>
      {rest.length > 0 && (
        <details className="lv2-more">
          <summary>Tampilkan {rest.length} kata lagi</summary>
          <ul className="lv2-vl">{rest.map((v, i) => row(v, i + 8))}</ul>
        </details>
      )}
    </>
  );
}

/* ---------- rumus ---------- */
function Formula({ g, visual }: { g: LearningGrammarEntry; visual?: GrammarPatternVisual }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const chip = (seg: GrammarColorSegment, i: number) => (
    <span
      key={i}
      className="lv2-chip"
      data-f={seg.role ? FAMILY[seg.role] : undefined}
      dangerouslySetInnerHTML={{ __html: html(seg.text.trim()) }}
    />
  );
  const rows = visual?.formulaRows;
  return (
    <div>
      {rows && rows.length > 0 ? (
        <div ref={ref} className={`lv2-rows${inView ? " in" : ""}`}>
          {rows.map((r, i) => (
            <div key={i} className="lv2-frow" style={cssVar("--i", i)}>
              <span className="lv2-flabel">{r.label}</span>
              <span>{r.segments.map(chip)}</span>
            </div>
          ))}
        </div>
      ) : visual?.formulaSegments && visual.formulaSegments.length > 0 ? (
        <div ref={ref} className={`lv2-rows${inView ? " in" : ""}`}>
          <div className="lv2-frow" style={{ ...cssVar("--i", 0), gridTemplateColumns: "1fr" }}>
            <span>{visual.formulaSegments.map(chip)}</span>
          </div>
        </div>
      ) : g.formula ? (
        <GrammarInlineText value={g.formula} className="block" />
      ) : null}
      {rows && rows.length > 0 && g.formula && (
        <details className="lv2-full">
          <summary>Rumus lengkap dan bentuk lain</summary>
          <div><GrammarInlineText value={g.formula} className="block" /></div>
        </details>
      )}
    </div>
  );
}

/* ---------- penjelasan bertab ---------- */
function Explain({ g }: { g: LearningGrammarEntry }) {
  const sections = g.teachingSections ?? [];
  const [tab, setTab] = useState(0);
  if (sections.length === 0) {
    return g.explanation ? (
      <div className="lv2-pane"><GrammarInlineText value={g.explanation} className="block" /></div>
    ) : null;
  }
  const s = sections[Math.min(tab, sections.length - 1)];
  return (
    <div>
      <div className="lv2-tabs" role="tablist">
        {sections.map((sec, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === tab} onClick={() => setTab(i)}>
            {sec.heading}
          </button>
        ))}
      </div>
      <div className="lv2-pane" key={tab} role="tabpanel">
        {(s.paragraphs ?? []).map((p, i) => (
          <p key={i}><GrammarInlineText value={p} className="inline" /></p>
        ))}
        {s.points && s.points.length > 0 && (
          <ul>{s.points.map((p, i) => <li key={i}><GrammarInlineText value={p} className="inline" /></li>)}</ul>
        )}
      </div>
    </div>
  );
}

/* ---------- contoh kalimat ---------- */
type ExampleItem = {
  jp?: GrammarColorSegment[];
  id?: GrammarColorSegment[];
  jpRaw?: string;
  idRaw?: string;
};

/* ---------- kalimat satu baris: ukuran mengecil otomatis supaya muat ---------- */
// Batas terkecil sebelum kalimat dibolehkan turun baris (supaya tidak terlalu mungil di HP).
const FIT_MIN_SCALE = 0.55;

function useFitRow(ref: RefObject<HTMLDivElement | null>, dep: unknown) {
  useLayoutEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    let lastWidth = -1;

    const fit = () => {
      const kids = Array.from(el.children) as HTMLElement[];
      if (kids.length === 0) return;

      // Ukur dulu dalam satu baris pada skala 1.
      el.style.zoom = "1";
      el.style.flexWrap = "nowrap";
      for (const kid of kids) {
        kid.style.flexShrink = "0";
        kid.style.whiteSpace = "nowrap";
      }

      const hostStyle = getComputedStyle(host);
      const available =
        host.clientWidth - parseFloat(hostStyle.paddingLeft || "0") - parseFloat(hostStyle.paddingRight || "0");
      const first = kids[0];
      const last = kids[kids.length - 1];
      const natural = last.offsetLeft + last.offsetWidth - first.offsetLeft;

      // Tersembunyi (tab/accordion tertutup): ukur lagi saat sudah tampil.
      if (!available || !natural) {
        el.style.zoom = "";
        return;
      }

      const scale = Math.min(1, available / natural);
      if (scale >= FIT_MIN_SCALE) {
        el.style.zoom = scale < 1 ? String(Math.floor(scale * 1000) / 1000) : "";
      } else {
        // Terlalu panjang untuk satu baris: kecilkan sampai batas, sisanya boleh turun baris.
        el.style.zoom = String(FIT_MIN_SCALE);
        el.style.flexWrap = "";
      }
    };

    fit();
    const observer = new ResizeObserver(() => {
      if (host.clientWidth === lastWidth) return;
      lastWidth = host.clientWidth;
      fit();
    });
    observer.observe(host);
    // Font mincho bisa telat dimuat: ukur ulang setelah siap.
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ref, dep]);
}

function Chunks({
  segs,
  kind,
  sel,
  onSel,
}: {
  segs: GrammarColorSegment[];
  kind: "jp" | "id";
  sel: string | null;
  onSel: (key: string | null, label: string) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  useFitRow(rowRef, segs);
  return (
    <div ref={rowRef} className={`lv2-row lv2-${kind}`}>
      {segs.map((s, i) => {
        const key = s.pairId ?? s.role ?? null;
        const common = {
          className: `lv2-ch${key !== null && key === sel ? " hl" : ""}`,
          "data-f": s.role ? FAMILY[s.role] : undefined,
          style: cssVar("--i", i),
          dangerouslySetInnerHTML: { __html: html(s.text) },
        };
        return key === null ? (
          <span key={i} {...common} />
        ) : (
          <button
            key={i}
            type="button"
            {...common}
            onClick={() => onSel(sel === key ? null : key, s.role ? ROLE_LABEL[s.role] : "")}
          />
        );
      })}
    </div>
  );
}

function ExampleRow({ item }: { item: ExampleItem }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [sel, setSel] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const onSel = (key: string | null, l: string) => {
    setSel(key);
    setLabel(key ? l : "");
  };
  return (
    <div ref={ref} className={`lv2-ex${inView ? " in" : ""}${sel ? " has" : ""}`}>
      {item.jp && item.jp.length > 0 ? (
        <Chunks segs={item.jp} kind="jp" sel={sel} onSel={onSel} />
      ) : (
        <div className="lv2-raw jp" dangerouslySetInnerHTML={{ __html: html(item.jpRaw ?? "") }} />
      )}
      {item.id && item.id.length > 0 ? (
        <Chunks segs={item.id} kind="id" sel={sel} onSel={onSel} />
      ) : (
        <div className="lv2-row lv2-id">{item.idRaw}</div>
      )}
      <p className="lv2-tag" aria-live="polite">{label}</p>
    </div>
  );
}

function Examples({ g, visual }: { g: LearningGrammarEntry; visual?: GrammarPatternVisual }) {
  const raw = g.examples ?? [];
  const vex = visual?.examples ?? [];
  const count = raw.length || vex.length;
  const items: ExampleItem[] = Array.from({ length: count }, (_, i) => ({
    jp: vex[i]?.japanese,
    id: vex[i]?.translation,
    jpRaw: raw[i]?.kanji,
    idRaw: raw[i]?.id ?? raw[i]?.translation ?? "",
  }));
  if (items.length === 0) return null;
  return (
    <>
      {items.slice(0, 3).map((it, i) => <ExampleRow key={i} item={it} />)}
      {items.length > 3 && (
        <details className="lv2-more">
          <summary>Contoh lainnya ({items.length - 3})</summary>
          {items.slice(3).map((it, i) => <ExampleRow key={i} item={it} />)}
        </details>
      )}
    </>
  );
}

/* ---------- latihan (memakai komponen lama) ---------- */
function Practice({
  babData,
  g,
  index,
  visual,
}: {
  babData: LearningBabData;
  g: LearningGrammarEntry;
  index: number;
  visual?: GrammarPatternVisual;
}) {
  const sentences = useMemo(() => {
    return (
      getPracticeSentences(babData.bab, index) ??
      (() => {
        const pool = new Map<string, { segments: GrammarColorSegment[]; translation: string }>();
        const add = (japanese: GrammarColorSegment[] | undefined, translation: string) => {
          const segments = japanese ?? [];
          const key = segments.map((segment) => segment.text).join("");
          if (segments.length >= 3 && key && !pool.has(key)) pool.set(key, { segments, translation });
        };
        const baseCount = (g.examples ?? []).length;
        const all = visual?.examples ?? [];
        const addExample = (item: (typeof all)[number]) =>
          add(item.japanese, (item.translation ?? []).map((segment) => segment.text).join(""));
        for (const item of all.slice(0, baseCount)) addExample(item);
        if (pool.size < 3) {
          for (const item of all.slice(baseCount)) addExample(item);
          for (const step of visual?.sentenceBuild?.steps ?? []) {
            add(step.japanese, step.translation.map((segment) => segment.text).join(""));
          }
        }
        return [...pool.values()];
      })()
    );
  }, [babData.bab, index, g.examples, visual]);

  return (
    <div className="lv2-practice">
      <h3 className="lv2-h3 jp">Latihan</h3>
      {sentences.length > 0 && <WordArrangeExercise sentences={sentences} bab={babData.bab} />}
      <SentencePractice
        key={`${babData.level}-${babData.chapterNumber ?? babData.bab}-${index}`}
        grammarIndex={index}
        grammar={g}
        chapterGrammar={babData.grammar ?? []}
        vocabulary={babData.vocab ?? []}
        level={babData.level}
        bab={babData.chapterNumber ?? babData.bab}
      />
    </div>
  );
}

/* ---------- satu materi ---------- */
function Lesson({ babData, g, index }: { babData: LearningBabData; g: LearningGrammarEntry; index: number }) {
  const visual = useMemo(
    () => getMinnaGrammarVisual(babData.bab, index, g.examples, g.pattern, g.formula),
    [babData.bab, index, g.examples, g.pattern, g.formula]
  );
  const [hkRef, hkIn] = useInView<HTMLDivElement>(0.6);
  const [pattern, ...rest] = (g.displayPattern ?? g.pattern).split(/\s+—\s+/);
  const meaning = g.meaning ?? rest.join(" — ");
  const widget = getWidget(babData.bab, index);
  const notes = g.nuance || g.memo || g.register || (g.compare && g.compare.length > 0);

  return (
    <section id={`lv2-m${index}`} className="lv2-sec" data-lv2-section>
      <h2 className="lv2-h jp" dangerouslySetInnerHTML={{ __html: html(pattern) }} />
      {meaning && <p className="lv2-sub">{meaning}</p>}

      {widget}
      <Formula g={g} visual={visual ?? undefined} />
      <Explain g={g} />

      <h3 className="lv2-h3 jp">Contoh kalimat</h3>
      <p className="lv2-sub">Ketuk satu kata. Pasangannya di terjemahan ikut menyala.</p>
      <Examples g={g} visual={visual ?? undefined} />

      {g.mistakes && g.mistakes.length > 0 && (
        <>
          <h3 className="lv2-h3 jp">Kesalahan yang sering terjadi</h3>
          <ul className="lv2-mk">
            {g.mistakes.map((m, i) => (
              <li key={i}><GrammarInlineText value={m} className="inline" /></li>
            ))}
          </ul>
        </>
      )}

      {notes && (
        <div className="lv2-note">
          {g.nuance && <p><b>Nuansa. </b><GrammarInlineText value={g.nuance} className="inline" /></p>}
          {g.memo && <p><b>Catatan. </b><GrammarInlineText value={g.memo} className="inline" /></p>}
          {g.register && <p><b>Konteks pemakaian. </b><GrammarInlineText value={g.register} className="inline" /></p>}
          {g.compare?.map((c, i) => (
            <p key={i}><b><GrammarInlineText value={c.with} className="inline" />: </b><GrammarInlineText value={c.diff} className="inline" /></p>
          ))}
        </div>
      )}

      <div ref={hkRef} className={`lv2-hk${hkIn ? " in" : ""}`}>
        <div className="lv2-stamp jp" aria-hidden>済</div>
        <span>Penjelasan selesai. Lanjut ke latihan.</span>
      </div>

      <Practice babData={babData} g={g} index={index} visual={visual ?? undefined} />
    </section>
  );
}

/* ---------- halaman bab ---------- */
export default function LessonV2({
  babData,
  onPlayVocab,
}: {
  babData: LearningBabData;
  onPlayVocab?: (v: LearningVocabEntry) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const progRef = useRef<HTMLSpanElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const lockRef = useRef(false);
  const [active, setActive] = useState("lv2-vocab");

  const nav = useMemo(() => {
    const items: { id: string; label: string; short?: string }[] = [{ id: "lv2-vocab", label: "Kosakata" }];
    babData.grammar.forEach((_, i) => items.push({ id: `lv2-m${i}`, label: `Materi ${i + 1}`, short: `M${i + 1}` }));
    if (babData.learningConclusion) items.push({ id: "lv2-end", label: "Ringkasan" });
    return items;
  }, [babData.grammar, babData.learningConclusion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && !lockRef.current && setActive(e.target.id)),
      { rootMargin: "-25% 0px -65% 0px" }
    );
    nav.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    const onScroll = () => {
      const r = root.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      if (progRef.current) progRef.current.style.transform = `scaleX(${p})`;
      const navEl = navRef.current;
      if (navEl) {
        const top = parseFloat(getComputedStyle(navEl).top) || 0;
        navEl.toggleAttribute("data-stuck", navEl.getBoundingClientRect().top <= top + 1);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [nav]);

  // garis penanda menu bergeser halus ke tab yang aktif
  useEffect(() => {
    const navEl = navRef.current;
    const ind = indRef.current;
    const cur = navEl?.querySelector<HTMLElement>("[aria-current=true]");
    if (!navEl || !ind || !cur) return;
    ind.style.width = `${cur.offsetWidth}px`;
    ind.style.transform = `translateX(${cur.offsetLeft}px)`;
    // geser daftar menu secara horizontal saja, tanpa menggulung halaman
    navEl.scrollTo({ left: cur.offsetLeft - navEl.clientWidth / 2 + cur.offsetWidth / 2, behavior: "smooth" });
  }, [active, nav]);

  // bagian muncul pelan-pelan saat masuk layar
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const secs = Array.from(root.querySelectorAll<HTMLElement>(".lv2-sec"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    secs.forEach((el) => {
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [nav]);

  // klik menu: gulir halus, bukan lompat
  const goTo = (e: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setActive(id);
    const navH = navRef.current?.offsetHeight ?? 48;
    const stickyTop = navRef.current ? parseFloat(getComputedStyle(navRef.current).top) || 0 : 0;
    const to = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navH - stickyTop - 8);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, to);
      return;
    }
    const from = window.scrollY;
    const dist = to - from;
    const dur = Math.min(1100, Math.max(500, Math.abs(dist) * 0.35));
    const t0 = performance.now();
    lockRef.current = true;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(() => (lockRef.current = false), 60);
    };
    requestAnimationFrame(step);
  };

  const number = babData.chapterNumber ?? babData.bab;

  return (
    <article ref={rootRef} className="lv2">
      <nav ref={navRef} className={`lv2-nav${nav.length >= 8 ? " lv2-dense" : ""}`} aria-label="Bagian bab">
        {nav.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-label={n.label} aria-current={active === n.id} onClick={(e) => goTo(e, n.id)}>
            <span className={n.short ? "lv2-hide-s" : undefined}>{n.label}</span>
            {n.short && <span className="lv2-ns" aria-hidden>{n.short}</span>}
          </a>
        ))}
        <span ref={indRef} className="lv2-ind" aria-hidden />
        <span ref={progRef} className="lv2-prog" />
      </nav>

      <header className="lv2-head">
        <p className="lv2-no" aria-hidden>{number}</p>
        <h1 className="lv2-title jp">
          {babData.title}
          <svg className="lv2-brush" viewBox="0 0 150 10" aria-hidden>
            <path d="M2 6 C30 2, 60 9, 100 5 S140 4, 148 6" />
          </svg>
        </h1>
        {babData.learningIntro?.paragraphs?.length ? (
          <div className="lv2-lead">
            {babData.learningIntro.paragraphs.map((p, i) => (
              <p key={i} style={{ margin: i ? ".6rem 0 0" : 0 }}><GrammarInlineText value={p} className="inline" /></p>
            ))}
          </div>
        ) : babData.tips ? (
          <div className="lv2-lead"><GrammarInlineText value={babData.tips} className="block" /></div>
        ) : null}
      </header>

      {babData.vocab.length > 0 && (
        <section id="lv2-vocab" className="lv2-sec">
          <h2 className="lv2-h jp">Kosakata</h2>
          <p className="lv2-sub">{babData.vocab.length} kata{onPlayVocab ? ". Ketuk untuk mendengar." : "."}</p>
          <VocabList vocab={babData.vocab} onPlay={onPlayVocab} />
        </section>
      )}

      {babData.grammar.map((g, i) => (
        <Lesson key={i} babData={babData} g={g} index={i} />
      ))}

      {babData.learningConclusion && (
        <section id="lv2-end" className="lv2-sec">
          <h2 className="lv2-h jp">{babData.learningConclusion.title || "Ringkasan bab"}</h2>
          {babData.learningConclusion.paragraphs.map((p, i) => (
            <p key={i}><GrammarInlineText value={p} className="inline" /></p>
          ))}
          {babData.learningConclusion.keyPoints && (
            <ul className="lv2-kp">
              {babData.learningConclusion.keyPoints.map((p, i) => (
                <li key={i}><GrammarInlineText value={p} className="inline" /></li>
              ))}
            </ul>
          )}
        </section>
      )}
    </article>
  );
}