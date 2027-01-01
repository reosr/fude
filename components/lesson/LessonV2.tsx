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
import { loadPracticeBank, getCachedPracticeBank, type PracticeSentence } from "@/lib/sentence-practice";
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
import {
  CompareBars,
  ConditionFlow,
  ConjugationLab,
  DirectionDiagram,
  getConjugationLesson,
  GiveReceiveDiagram,
  MoDemo,
  PermissionCards,
  PolitenessLadder,
  useInView,
} from "./widgets";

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

/* topik singkat berbahasa Indonesia dari keterangan materi untuk menu bab */
function topicLabel(g: LearningGrammarEntry, index: number): string {
  const raw = (g.displayPattern ?? g.pattern ?? "").replace(/<[^>]+>/g, "");
  const parts = raw.split(/\s*—\s*/).map((s) => s.trim()).filter(Boolean);
  const before = parts[0] ?? "";
  const after = parts.slice(1).filter((s) => !/^(Kelompok|Fungsi|Cara pembentukan)\b/i.test(s));
  let topic = after.length ? after[after.length - 1] : "";
  if (!topic) {
    const bentuk = before.match(/Membentuk.*?bentuk\s+(\S+)/i);
    topic = bentuk ? `Bentuk ${bentuk[1]}` : g.meaning ?? before;
  }
  topic = topic.replace(/[（(][^）)]*[）)]/g, " ").replace(/\s+/g, " ").trim();
  topic = topic.split(/\s*;\s*|\s*／\s*|\s+\/\s+/)[0].trim();
  if (topic.length > 24 && topic.includes(",")) topic = topic.split(",")[0].trim();
  topic = topic
    .replace(/\.{2,}|…/g, " ")
    .replace(/^Menyatakan dan menanyakan\s+/i, "Menanyakan ")
    .replace(/^Menyebutkan dan menanyakan\s+/i, "Menanyakan ")
    .replace(/^Menyatakan\s+(?!dan\b|atau\b)/i, "")
    .replace(/^Menyebutkan\s+(?!dan\b|atau\b)/i, "")
    .replace(/^Melakukan tindakan utama\s+/i, "")
    .replace(/^Bahasa (hormat|rendah hati) untuk\s+.*/i, "Bahasa $1")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:?!])/g, "$1")
    .replace(/[\s,.;:?!]+$/, "")
    .trim();
  if (topic.length > 32) {
    if (topic.includes(": ")) topic = topic.split(": ")[0].trim();
    else topic = topic.slice(0, 31).replace(/\s+\S*$/, "").replace(/[\s,;:]+$/, "") + "…";
  }
  if (!topic) return `Materi ${index + 1}`;
  // Ubah singkatan pola (V/N) menjadi istilah Indonesia yang lebih jelas.
  topic = topic.replace(/\bV\b/g, "KK").replace(/\bN\b/g, "KB");
  return topic.charAt(0).toUpperCase() + topic.slice(1);
}

/* ---------- widget interaktif per materi: tambah baris baru untuk bab lain ---------- */
function getWidget(bab: number, index: number): ReactNode {
  const conjLesson = getConjugationLesson(bab, index);
  if (conjLesson) {
    return <ConjugationLab initialForm={conjLesson.forms[0]} forms={conjLesson.forms} />;
  }
  if (bab === 1 && index === 4) return <MoDemo />; // pola も
  if (bab === 5 && index === 0) return <DirectionDiagram />;
  if (bab === 12 && index === 1) return <CompareBars />;
  if (bab === 15 && index === 0) return <PermissionCards />;
  if (bab === 23 && index === 3) return <ConditionFlow keyword="と" cause="春に なる" effect="桜が 咲きます" />;
  if (bab === 24 && index === 0) {
    return (
      <GiveReceiveDiagram
        left="友だち"
        right="私"
        top="くれます · dari teman"
        bottom="もらいます · dari saya"
        ariaLabel="Teman memberikan buku kepada saya. Dari sisi pemberi dipakai くれます, dari sisi penerima dipakai もらいます."
        caption={<>
          Barang yang sama, dua sudut pandang. Teman memberi: <span className="jp">友だちが くれます</span>.{" "}
          Saya menerima: <span className="jp">私は もらいます</span>.
        </>}
      />
    );
  }
  if (bab === 25 && index === 0) return <ConditionFlow keyword="たら" cause="時間が あったら" effect="映画を 見ます" />;
  if (bab === 41 && (index === 0 || index === 1)) return <GiveReceiveDiagram />;
  if (bab === 49 && index === 0) return <PolitenessLadder mode="sonkeigo" />;
  if (bab === 50 && index === 0) return <PolitenessLadder mode="kenjougo" />;
  return null;
}

function getSubjectOmissionNote(level: string | undefined, babNumber: number): string | null {
  if (babNumber === 1) return "Di bab pertama, kita sengaja menuliskan 私は (わたしは = saya) supaya kamu bisa melihat dengan jelas siapa topik kalimatnya. Ini bentuk lengkap untuk belajar, bukan berarti 私は harus selalu muncul.";
  if (babNumber === 2) return "Mulai sekarang, kamu akan melihat kalimat yang tidak menuliskan 私は. Kalau sudah jelas siapa yang sedang berbicara, bahasa Jepang sering menghilangkan topik itu. Terjemahan Indonesia tetap boleh memakai kata “saya”.";
  if (babNumber === 6) return "Perhatikan: dalam kalimat kegiatan, pelakunya sering tidak disebut lagi bila sudah diketahui dari percakapan. Jadi 食べます bisa berarti “saya makan”, tanpa harus menambahkan 私は.";
  if (level === "N4" && babNumber === 26) return "Di level N4, kamu akan semakin sering menemukan kalimat yang langsung dimulai dari informasi utama. 私は hanya perlu ditulis bila ingin menegaskan atau membedakan siapa yang melakukan sesuatu.";
  if (level === "N3" && babNumber === 51) return "Di level N3, penghilangan topik semakin umum. Gunakan konteks, partikel, dan bentuk kata kerja untuk memahami siapa yang melakukan tindakan; jangan otomatis menambahkan 私は jika tidak diperlukan.";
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
        {s.examples && s.examples.length > 0 && (
          <div className="lv2-pane-ex">
            {s.examples.map((example, i) => (
              <div key={i} className="lv2-pane-ex-item">
                {example.kanji && (
                  <div
                    className="lv2-pane-ex-jp furigana-inline"
                    dangerouslySetInnerHTML={{ __html: example.kanji }}
                  />
                )}
                {(example.id ?? example.translation) && (
                  <p className="lv2-pane-ex-id">{example.id ?? example.translation}</p>
                )}
              </div>
            ))}
          </div>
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
    if (!el) return;
    let lastWidth = -1;

    const setWrap = (wrap: boolean) => {
      // .lv2-row dan .lv2-ch di CSS memakai pre-wrap; "pre" = spasi tetap dipertahankan tapi tidak turun baris.
      el.style.whiteSpace = wrap ? "" : "pre";
      for (const kid of Array.from(el.children) as HTMLElement[]) {
        kid.style.whiteSpace = wrap ? "" : "pre";
      }
    };

    const fit = () => {
      // Ukur dulu dalam satu baris pada skala 1.
      el.style.zoom = "1";
      setWrap(false);

      const available = el.clientWidth;
      const range = document.createRange();
      range.selectNodeContents(el);
      const natural = range.getBoundingClientRect().width;

      // Tersembunyi (tab/accordion tertutup): ukur lagi saat sudah tampil.
      if (!available || !natural) {
        el.style.zoom = "";
        setWrap(true);
        return;
      }

      const scale = Math.min(1, available / natural);
      if (scale >= FIT_MIN_SCALE) {
        el.style.zoom = scale < 1 ? String(Math.floor(scale * 1000) / 1000) : "";
      } else {
        // Terlalu panjang untuk satu baris: kecilkan sampai batas, sisanya boleh turun baris.
        el.style.zoom = String(FIT_MIN_SCALE);
        setWrap(true);
      }
    };

    fit();
    const observer = new ResizeObserver(() => {
      const width = el.parentElement?.clientWidth ?? el.clientWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      fit();
    });
    observer.observe(el.parentElement ?? el);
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
  onRipple,
}: {
  segs: GrammarColorSegment[];
  kind: "jp" | "id";
  sel: string | null;
  onSel: (key: string | null, label: string) => void;
  onRipple?: (x: number, y: number, role?: GrammarRole) => void;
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
          <span
            key={i}
            role="button"
            tabIndex={0}
            {...common}
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const x = e.clientX || box.left + box.width / 2;
              const y = e.clientY || box.top + box.height / 2;
              onSel(sel === key ? null : key, s.role ? ROLE_LABEL[s.role] : "");
              if (sel !== key) onRipple?.(x, y, s.role);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                const box = e.currentTarget.getBoundingClientRect();
                onSel(sel === key ? null : key, s.role ? ROLE_LABEL[s.role] : "");
                if (sel !== key) onRipple?.(box.left + box.width / 2, box.top + box.height / 2, s.role);
              }
            }}
          />
        );
      })}
    </div>
  );
}

type InkRipple = { id: number; x: number; y: number; c?: string; rot: number };

function ExampleRow({ item }: { item: ExampleItem }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const boxRef = useRef<HTMLDivElement>(null);
  const rippleId = useRef(0);
  const [ripples, setRipples] = useState<InkRipple[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const onSel = (key: string | null, l: string) => {
    setSel(key);
    setLabel(key ? l : "");
  };
  const addRipple = (x: number, y: number, role?: GrammarRole) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    const id = ++rippleId.current;
    setRipples((list) => [
      ...list.slice(-3),
      {
        id,
        x: x - box.left,
        y: y - box.top,
        c: role ? `var(--${FAMILY[role]})` : undefined,
        rot: (id * 29) % 40 - 20,
      },
    ]);
  };
  const removeRipple = (id: number) => setRipples((list) => list.filter((r) => r.id !== id));
  return (
    <div
      ref={(node) => {
        ref.current = node;
        boxRef.current = node;
      }}
      className={`lv2-ex${inView ? " in" : ""}${sel ? " has" : ""}`}
    >
      {item.jp && item.jp.length > 0 ? (
        <Chunks segs={item.jp} kind="jp" sel={sel} onSel={onSel} onRipple={addRipple} />
      ) : (
        <div className="lv2-raw jp" dangerouslySetInnerHTML={{ __html: html(item.jpRaw ?? "") }} />
      )}
      {item.id && item.id.length > 0 ? (
        <Chunks segs={item.id} kind="id" sel={sel} onSel={onSel} onRipple={addRipple} />
      ) : (
        <div className="lv2-row lv2-id">{item.idRaw}</div>
      )}
      <div className="lv2-ink-layer" aria-hidden="true">
        {ripples.map((r) => (
          <svg
            key={r.id}
            className="lv2-splat"
            viewBox="0 0 140 140"
            style={{ left: r.x, top: r.y, color: r.c, "--rot": `${r.rot}deg` } as CSSProperties}
            onAnimationEnd={(e) => {
              if (e.animationName === "lv2-splat-pop") removeRipple(r.id);
            }}
          >
            <path d="M70 50 C76 47 82 51 82 57 C89 55 95 60 91 66 C99 68 99 78 91 80 C95 88 87 94 81 90 C79 97 70 98 67 92 C62 98 53 96 53 89 C46 92 39 86 43 79 C36 74 39 65 47 64 C44 56 51 50 58 53 C61 47 66 47 70 50 Z" />
            <ellipse cx="109" cy="45" rx="7" ry="2.6" transform="rotate(-38 109 45)" />
            <ellipse cx="101" cy="104" rx="6" ry="2.3" transform="rotate(52 101 104)" />
            <ellipse cx="36" cy="101" rx="5.5" ry="2.1" transform="rotate(-56 36 101)" />
            <ellipse cx="29" cy="45" rx="6" ry="2.2" transform="rotate(36 29 45)" />
            <circle cx="119" cy="67" r="2.8" />
            <circle cx="111" cy="27" r="2" />
            <circle cx="73" cy="116" r="2.3" />
            <circle cx="27" cy="83" r="2.5" />
            <circle cx="22" cy="21" r="1.7" />
            <circle cx="86" cy="22" r="1.6" />
          </svg>
        ))}
      </div>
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
  const [practiceBank, setPracticeBank] = useState<Record<string, PracticeSentence[]> | null>(null);

  useEffect(() => {
    const bab = Number(babData.bab);
    if (!Number.isFinite(bab) || bab < 1) return;
    const cached = getCachedPracticeBank(bab);
    if (cached) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPracticeBank(cached);
      return;
    }
    let active = true;
    setPracticeBank(null);
    loadPracticeBank(bab)
      .then((bank) => {
        if (active) setPracticeBank(bank);
      })
      .catch(() => {
        if (active) setPracticeBank(null);
      });
    return () => {
      active = false;
    };
  }, [babData.bab]);

  const sentences = useMemo(() => {
    return (
      practiceBank?.[`${babData.bab}:${index}`] ??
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
  }, [babData.bab, index, g.examples, visual, practiceBank]);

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

/* ---------- bagian tambahan: tabel, dialog, kosakata N3 ---------- */
function GrammarTable({ table }: { table: NonNullable<LearningGrammarEntry["table"]> }) {
  if (!table.rows || table.rows.length === 0) return null;
  return (
    <div className="lv2-table">
      {table.title && <p className="lv2-table-title">{table.title}</p>}
      <table>
        {table.headers && table.headers.length > 0 && (
          <thead>
            <tr>
              {table.headers.map((h, i) => (
                <th key={i} dangerouslySetInnerHTML={{ __html: html(h) }} />
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {table.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} dangerouslySetInnerHTML={{ __html: html(cell) }} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note && (
        <p className="lv2-table-note"><GrammarInlineText value={table.note} className="inline" /></p>
      )}
    </div>
  );
}

function Dialogue({ turns }: { turns: NonNullable<LearningGrammarEntry["dialogue"]> }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25);
  return (
    <div ref={ref} className={`lv2-dlg${inView ? " in" : ""}`}>
      {turns.map((t, i) => (
        <div key={i} className="lv2-turn" style={cssVar("--i", i)}>
          <span className="lv2-spk" aria-hidden>{t.speaker}</span>
          <span className="jp" dangerouslySetInnerHTML={{ __html: html(t.japanese) }} />
          <small>{t.translation}</small>
        </div>
      ))}
    </div>
  );
}

function VocabLessons({ babData }: { babData: LearningBabData }) {
  const lessons = babData.vocabLessons ?? [];
  if (lessons.length === 0) return null;
  const vocab = babData.vocab ?? [];
  return (
    <section id="lv2-usage" className="lv2-sec">
      <h2 className="lv2-h jp">Belajar Pemakaian Kosakata</h2>
      <p className="lv2-sub">Susunan kalimat, kelompok kata, dan pasangan kata yang sering dipakai.</p>
      {lessons.map((lesson, li) => (
        <div key={li} className="lv2-vlesson">
          <h3>{lesson.title}</h3>
          <p><GrammarInlineText value={lesson.explanation} className="inline" /></p>
          {lesson.focusWords && lesson.focusWords.length > 0 && (
            <div className="lv2-chips">
              {lesson.focusWords.map((word) => {
                const item = vocab.find((v) => v.kanji === word);
                return (
                  <span key={word} className="lv2-chipw">
                    {word}
                    {item?.kana && <small>{item.kana}</small>}
                  </span>
                );
              })}
            </div>
          )}
          {lesson.sentencePatterns && lesson.sentencePatterns.length > 0 && (
            <div className="lv2-vl-block">
              {lesson.sentencePatterns.map((p, pi) => (
                <div key={pi}>
                  <p><b>{p.title}.</b> <GrammarInlineText value={p.formula} className="inline" /></p>
                  <p><GrammarInlineText value={p.explanation} className="inline" /></p>
                  {p.example && (
                    <p>
                      <span className="jp" dangerouslySetInnerHTML={{ __html: html(p.example) }} />
                      {p.translation && <><br /><small>{p.translation}</small></>}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          {lesson.usageNotes && lesson.usageNotes.length > 0 && (
            <div className="lv2-note">
              {lesson.usageNotes.map((n, ni) => (
                <p key={ni}><b><GrammarInlineText value={n.title} className="inline" />. </b><GrammarInlineText value={n.text} className="inline" /></p>
              ))}
            </div>
          )}
          {lesson.collocations && lesson.collocations.length > 0 && (
            <div className="lv2-colloc">
              <p className="lv2-colh">Pasangan kata yang umum</p>
              {lesson.collocations.map((item, ci) => (
                <p key={ci}>
                  <span className="jp" dangerouslySetInnerHTML={{ __html: html(item.phrase) }} />{" — "}{item.meaning}
                </p>
              ))}
            </div>
          )}
          {lesson.examples && lesson.examples.length > 0 && (
            <>
              <div className="lv2-vlex">
                {lesson.examples.map((ex, ei) => (
                  <div key={ei}>
                    <p className="jp" dangerouslySetInnerHTML={{ __html: html(ex.kanji) }} />
                    <p className="lv2-id">{ex.translation}</p>
                  </div>
                ))}
              </div>
              <div className="lv2-practice">
                <SentencePractice
                  key={"n3-vocab-" + (babData.chapterNumber ?? babData.bab) + "-" + li}
                  grammarIndex={(babData.grammar?.length ?? 0) + li}
                  grammar={{
                    pattern: "Latihan kosakata: " + lesson.title,
                    examples: lesson.examples.map((example) => ({ kanji: example.kanji, id: example.translation })),
                  }}
                  chapterGrammar={babData.grammar ?? []}
                  vocabulary={babData.vocab ?? []}
                  level={babData.level}
                  bab={babData.chapterNumber ?? babData.bab}
                />
              </div>
            </>
          )}
        </div>
      ))}
    </section>
  );
}

function SentencePatternsSection({ babData }: { babData: LearningBabData }) {
  const patterns = babData.sentencePatterns ?? [];
  if (patterns.length === 0) return null;
  return (
    <section className="lv2-sec">
      <h2 className="lv2-h jp">Pola Kalimat Tambahan</h2>
      {patterns.map((p, i) => (
        <div key={i} className="lv2-vlesson">
          <h3>{p.title}</h3>
          <p><GrammarInlineText value={p.formula} className="inline" /></p>
          <p><GrammarInlineText value={p.explanation} className="inline" /></p>
          {p.example && (
            <div className="lv2-vlex">
              <div>
                <p className="jp" dangerouslySetInnerHTML={{ __html: html(p.example) }} />
                {p.translation && <p className="lv2-id">{p.translation}</p>}
              </div>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function ReviewGrammarSection({ babData }: { babData: LearningBabData }) {
  const list = babData.reviewGrammar ?? [];
  if (list.length === 0) return null;
  return (
    <section className="lv2-sec">
      <h2 className="lv2-h jp">Penguatan dari Level Sebelumnya</h2>
      <p className="lv2-sub">Pola yang sudah diperkenalkan sebelumnya dan masih dipakai di bab ini.</p>
      {list.map((g, i) => (
        <div key={i} className="lv2-vlesson">
          <span className="lv2-badge">Fondasi {g.sourceLevel || "sebelumnya"}</span>
          <h3 dangerouslySetInnerHTML={{ __html: html(g.displayPattern ?? g.pattern) }} />
          {g.meaning && <p>{g.meaning}</p>}
          {g.formula && <p className="jp" dangerouslySetInnerHTML={{ __html: html(g.formula) }} />}
          {g.explanation && <p><GrammarInlineText value={g.explanation} className="inline" /></p>}
          {g.examples && g.examples.length > 0 && (
            <div className="lv2-vlex">
              {g.examples.map((ex, ei) => (
                <div key={ei}>
                  <p className="jp" dangerouslySetInnerHTML={{ __html: html(ex.kanji) }} />
                  {(ex.id ?? ex.translation) && <p className="lv2-id">{ex.id ?? ex.translation}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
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
      {g.n3Focus && (
        <p className="lv2-n3note"><b>Fokus N3. </b><GrammarInlineText value={g.n3Focus} className="inline" /></p>
      )}

      {widget}
      <Formula g={g} visual={visual ?? undefined} />
      {g.table && <GrammarTable table={g.table} />}
      <Explain g={g} />

      <h3 className="lv2-h3 jp">Contoh kalimat</h3>
      <p className="lv2-sub">Ketuk satu kata. Pasangannya di terjemahan ikut menyala.</p>
      <Examples g={g} visual={visual ?? undefined} />
      {g.dialogue && g.dialogue.length > 0 && (
        <>
          <h3 className="lv2-h3 jp">Contoh percakapan</h3>
          <Dialogue turns={g.dialogue} />
        </>
      )}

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
    const items: { id: string; label: string }[] = [{ id: "lv2-vocab", label: "Kosakata" }];
    babData.grammar.forEach((g, i) => items.push({ id: `lv2-m${i}`, label: topicLabel(g, i) }));
    if (babData.vocabLessons?.length) items.push({ id: "lv2-usage", label: "Pemakaian Kosakata" });
    if (babData.learningConclusion) items.push({ id: "lv2-end", label: "Ringkasan" });
    return items;
  }, [babData.grammar, babData.learningConclusion, babData.vocabLessons]);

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

  // garis penanda menu bergeser halus ke tab yang aktif (ikut turun bila menu turun baris)
  useEffect(() => {
    const navEl = navRef.current;
    const ind = indRef.current;
    if (!navEl || !ind) return;
    const place = () => {
      const cur = navEl.querySelector<HTMLElement>("[aria-current=true]");
      if (!cur) return;
      ind.style.width = `${cur.offsetWidth}px`;
      ind.style.transform = `translate(${cur.offsetLeft}px, ${cur.offsetTop + cur.offsetHeight - ind.offsetHeight}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(navEl);
    const fontsReady = document.fonts?.ready;
    void fontsReady?.then(place);
    return () => ro.disconnect();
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
  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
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
    // eslint-disable-next-line react-hooks/purity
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
  const goTo = (e: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToSection(id);
  };

  const number = babData.chapterNumber ?? babData.bab;
  const subjectNote = getSubjectOmissionNote(babData.level, Number(babData.bab));
  const introParagraphs = babData.learningIntro?.paragraphs ?? [];
  const goals = babData.learningIntro?.goals ?? [];

  // contoh pertama dari pola pertama, ditampilkan paling atas
  const firstGrammar = babData.grammar[0];
  const firstRaw = firstGrammar?.examples?.[0];
  const firstVisual = firstGrammar
    ? getMinnaGrammarVisual(babData.bab, 0, firstGrammar.examples, firstGrammar.pattern, firstGrammar.formula)?.examples?.[0]
    : undefined;
  const firstExample: ExampleItem | null =
    firstRaw || firstVisual
      ? {
          jp: firstVisual?.japanese,
          id: firstVisual?.translation,
          jpRaw: firstRaw?.kanji,
          idRaw: firstRaw?.id ?? firstRaw?.translation ?? "",
        }
      : null;

  return (
    <article ref={rootRef} className="lv2">
      <nav ref={navRef} className={`lv2-nav${nav.length >= 8 ? " lv2-dense" : ""}`} aria-label="Bagian bab">
        {nav.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-label={n.label} aria-current={active === n.id} onClick={(e) => goTo(e, n.id)}>
            {n.label}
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
        {firstExample && <ExampleRow item={firstExample} />}

        <div className="lv2-lead">
          {introParagraphs.length > 0 ? (
            <p style={{ margin: 0 }}><GrammarInlineText value={introParagraphs[0]} className="inline" /></p>
          ) : babData.tips ? (
            <GrammarInlineText value={babData.tips} className="block" />
          ) : (
            <p>Di bab ini kamu akan mempelajari materi “{babData.title}”.</p>
          )}
        </div>
        {goals.length > 0 && (
          <ul className="lv2-goals">
            {goals.slice(0, 3).map((goal, i) => (
              <li key={i}><GrammarInlineText value={goal} className="inline" /></li>
            ))}
          </ul>
        )}

        <details className="lv2-more">
          <summary>Baca selengkapnya</summary>
          {introParagraphs.slice(1).map((p, i) => (
            <p key={i} className="lv2-note"><GrammarInlineText value={p} className="inline" /></p>
          ))}
          {goals.length > 3 && (
            <ul className="lv2-goals">
              {goals.slice(3).map((goal, i) => (
                <li key={i}><GrammarInlineText value={goal} className="inline" /></li>
              ))}
            </ul>
          )}
          {subjectNote && (
            <div className="lv2-note lv2-omission">
              <p><b>Catatan: topik tidak selalu ditulis. </b><GrammarInlineText value={subjectNote} className="inline" /></p>
            </div>
          )}
          {babData.level === "N3" && (
            <p className="lv2-n3note">
              <b>Kenapa pola ini termasuk N3? </b>
              Fondasi bentuk kamus, bentuk -て/-た/-ない, dan partikel dasar berasal dari N5–N4. Di N3 fokusnya pada fungsi pola: nuansa, hubungan antarklausa, batasan, konsesi, dugaan, dan konteks formal.
            </p>
          )}
          {babData.level !== "N3" && Number(babData.bab) === 1 && (
            <p className="lv2-n3note">
              <b>Cara membaca rumus. </b>
              Bagian dalam [kurung siku] adalah tempat memasukkan kata atau frasa. Tanda + berarti disambungkan, ／ berarti pilihan bentuk, dan → menunjukkan perubahan bentuk kata.{" "}
              <b>Cara menyusun kalimat lengkap: </b>tambahkan topik, partikel, waktu, tempat, atau objek sesuai fungsi kalimat.
            </p>
          )}
        </details>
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

      {babData.vocabLessons && babData.vocabLessons.length > 0 && <VocabLessons babData={babData} />}
      {babData.sentencePatterns && babData.sentencePatterns.length > 0 && <SentencePatternsSection babData={babData} />}
      {babData.reviewGrammar && babData.reviewGrammar.length > 0 && <ReviewGrammarSection babData={babData} />}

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