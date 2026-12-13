"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import JapaneseReading from "@/components/JapaneseReading";
import {
  addRubyFromParentheticalReadings,
  addRubyFromReadingIndex,
  formatGrammarNotation,
} from "@/lib/japanese-text";

export type GrammarRole =
  | "topic"
  | "predicate"
  | "action"
  | "object"
  | "subject"
  | "reason"
  | "destination"
  | "location"
  | "method"
  | "time"
  | "quantity"
  | "relation"
  | "question"
  | "modifier";

export type GrammarColorSegment = {
  text: string;
  role?: GrammarRole;
};

export type GrammarExampleVisual = {
  japanese?: GrammarColorSegment[];
  translation?: GrammarColorSegment[];
};

export type GrammarPatternVisual = {
  formulaSegments?: GrammarColorSegment[];
  examples?: GrammarExampleVisual[];
  explanations?: {
    role: GrammarRole;
    title: string;
    text: string;
  }[];
};

export type GrammarPatternExample = {
  japanese?: string;
  japaneseNode?: ReactNode;
  translation?: string;
  translationNode?: ReactNode;
  romaji?: string;
};

export type GrammarDialogueTurn = {
  speaker: string;
  japanese: string;
  translation: string;
};

type GrammarPatternDisplayProps = {
  title?: string;
  intro?: ReactNode;
  formula?: string;
  explanation?: string;
  note?: ReactNode;
  examples?: GrammarPatternExample[];
  dialogue?: GrammarDialogueTurn[];
  visual?: GrammarPatternVisual;
  className?: string;
};

// Palet terang agar kontras di latar gelap (±7:1 atau lebih).
export const GRAMMAR_ROLE_COLORS: Record<GrammarRole, string> = {
  topic: "#B8A5FF",
  predicate: "#FDE047",
  action: "#6EE7A8",
  object: "#FF8C9A",
  subject: "#F9A8D4",
  reason: "#E8C39A",
  destination: "#7DD3FC",
  location: "#5EEAD4",
  method: "#FBBF5C",
  time: "#A5C8FF",
  quantity: "#C7F36B",
  relation: "#F0ABFC",
  question: "#FDBA74",
  modifier: "#E2E8F0",
};

const DEFAULT_GRAMMAR_ROLE_EXPLANATIONS: Record<
  GrammarRole,
  { title: string; text: string }
> = {
  topic: {
    title: "Topik",
    text: "Menandai orang atau hal yang sedang dibicarakan. Dalam banyak pola, topik diikuti partikel は.",
  },
  predicate: {
    title: "Predikat atau keterangan",
    text: "Memberikan informasi tentang topik, misalnya identitas, status, sifat, atau keadaan.",
  },
  action: {
    title: "Tindakan",
    text: "Menunjukkan kegiatan atau perbuatan yang dilakukan, biasanya dinyatakan dengan kata kerja.",
  },
  object: {
    title: "Objek",
    text: "Menunjukkan hal yang dikenai tindakan. Dalam banyak kalimat, objek langsung ditandai partikel を.",
  },
  subject: {
    title: "Subjek",
    text: "Menunjukkan pihak atau hal yang melakukan tindakan, mengalami keadaan, atau menjadi fokus suatu pernyataan.",
  },
  reason: {
    title: "Alasan atau sebab",
    text: "Menjelaskan alasan atau keadaan yang menyebabkan suatu peristiwa.",
  },
  destination: {
    title: "Tujuan atau arah",
    text: "Menunjukkan tempat atau arah yang menjadi tujuan perpindahan.",
  },
  location: {
    title: "Lokasi",
    text: "Menunjukkan tempat terjadinya kegiatan atau keberadaan sesuatu. Partikel yang dipakai bergantung pada fungsi tempat tersebut.",
  },
  method: {
    title: "Alat, sarana, atau cara",
    text: "Menunjukkan alat, kendaraan, bahasa, atau cara yang digunakan untuk melakukan sesuatu. Partikel で sering dipakai untuk fungsi ini.",
  },
  time: {
    title: "Waktu",
    text: "Menunjukkan kapan suatu kegiatan atau peristiwa berlangsung.",
  },
  quantity: {
    title: "Jumlah atau kuantitas",
    text: "Menunjukkan angka, jumlah, usia, harga, atau banyaknya sesuatu sesuai konteks.",
  },
  relation: {
    title: "Hubungan",
    text: "Menghubungkan kata atau frasa, misalnya untuk menunjukkan kepemilikan, asal, penerima, atau hubungan antarklausa.",
  },
  question: {
    title: "Pertanyaan",
    text: "Menandai bagian yang digunakan untuk menanyakan informasi, seperti kata tanya atau partikel か.",
  },
  modifier: {
    title: "Penerang",
    text: "Memberikan keterangan tambahan atau membatasi makna kata lain yang diterangkan.",
  },
};

function getCompleteVisualExplanations(visual?: GrammarPatternVisual) {
  if (!visual) return [];

  const usedRoles = new Set<GrammarRole>();
  visual.formulaSegments?.forEach((segment) => {
    if (segment.role) usedRoles.add(segment.role);
  });
  visual.examples?.forEach((example) => {
    example.japanese?.forEach((segment) => {
      if (segment.role) usedRoles.add(segment.role);
    });
    example.translation?.forEach((segment) => {
      if (segment.role) usedRoles.add(segment.role);
    });
  });

  const explanations = [...(visual.explanations ?? [])];
  const explainedRoles = new Set(explanations.map((item) => item.role));

  usedRoles.forEach((role) => {
    if (explainedRoles.has(role)) return;
    explanations.push({
      role,
      ...DEFAULT_GRAMMAR_ROLE_EXPLANATIONS[role],
    });
    explainedRoles.add(role);
  });

  return explanations;
}

function renderGlossedSegment(value: string): string {
  return addRubyFromReadingIndex(addRubyFromParentheticalReadings(value));
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineLearningText(value: string): string {
  const source = formatGrammarNotation(value);
  const pattern = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff々〆ヵヶー]+)\s*[（(]([ぁ-ゖァ-ヺー]+)(?:\s*=\s*|\s*[／/]\s*)([^）)]*)[）)]/gu;
  let cursor = 0;
  let result = "";
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    const before = source.slice(cursor, match.index);
    result += addRubyFromReadingIndex(
      addRubyFromParentheticalReadings(before)
    );
    result +=
      '<span class="furigana-parenthetical-group">' +
      '<span class="furigana-parenthetical-word">' + escapeHtml(match[1]) + '</span>' +
      '<span class="furigana-parenthetical-reading">(' +
      escapeHtml(match[2]) + ' = ' + escapeHtml(match[3].trim()) +
      ')</span></span>';
    cursor = pattern.lastIndex;
  }

  result += addRubyFromReadingIndex(
    addRubyFromParentheticalReadings(source.slice(cursor))
  );
  return result;
}

export function GrammarInlineText({
  value,
  className = "text-sm leading-6 text-[#C7C1B5]",
}: {
  value: string;
  className?: string;
}) {
  return (
    <span
      className={`furigana-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: renderInlineLearningText(value) }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Nama pendek peran, utilitas segmen, tooltip                         */
/* ------------------------------------------------------------------ */
const ROLE_SHORT: Record<GrammarRole, string> = {
  topic: "Topik",
  predicate: "Keterangan",
  action: "Tindakan",
  object: "Objek",
  subject: "Subjek",
  reason: "Alasan",
  destination: "Tujuan",
  location: "Lokasi",
  method: "Sarana",
  time: "Waktu",
  quantity: "Jumlah",
  relation: "Hubungan",
  question: "Tanya",
  modifier: "Penerang",
};

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// です／ます hanya membuat kalimat sopan, jadi menempel ke kata sebelumnya.
const POLITE_TAIL = /^(です|でした|ます|ました)[。．.]?$/;

/** Gabungkan segmen sejenis yang bersebelahan, dan tempelkan です／ます ke kata sebelumnya. */
function mergeSegments(segments: GrammarColorSegment[]): GrammarColorSegment[] {
  const out: GrammarColorSegment[] = [];
  for (const segment of segments) {
    const last = out[out.length - 1];
    const sameRole = last && segment.role && last.role === segment.role;
    const politeTail = last?.role && POLITE_TAIL.test(segment.text.trim());
    if (sameRole || politeTail) {
      last.text += segment.text;
    } else {
      out.push({ ...segment });
    }
  }
  return out;
}

function rolesInOrder(segments?: GrammarColorSegment[]): GrammarRole[] {
  return mergeSegments(segments ?? [])
    .filter((segment) => segment.role)
    .map((segment) => segment.role as GrammarRole);
}

/** Catatan perbandingan urutan Jepang vs Indonesia untuk satu contoh. */
function describeOrder(visual?: GrammarExampleVisual): string | null {
  const jp = rolesInOrder(visual?.japanese);
  const id = rolesInOrder(visual?.translation);
  const jpCommon = jp.filter((role) => id.includes(role));
  const idCommon = id.filter((role) => jp.includes(role));
  if (jpCommon.length < 2) return null;
  const names = (roles: GrammarRole[]) => roles.map((role) => ROLE_SHORT[role]).join(" → ");
  return jpCommon.join(">") === idCommon.join(">")
    ? "Urutannya sama dengan bahasa Indonesia: " + names(jpCommon) + "."
    : "Urutan beda. Jepang: " + names(jpCommon) + ". Indonesia: " + names(idCommon) + ".";
}

type TipState = {
  el: HTMLElement;
  rect: DOMRect;
  role: GrammarRole;
  scope: string;
  meta?: string;
};

type TipApi = {
  show: (el: HTMLElement, role: GrammarRole, scope: string, meta?: string) => void;
  hide: () => void;
  toggle: (el: HTMLElement, role: GrammarRole, scope: string, meta?: string) => void;
};

type Link = { role: GrammarRole; scope: string } | null;

/**
 * Mouse: tooltip muncul saat hover. Sentuh/keyboard: ketuk untuk buka/tutup.
 * Tooltip dirender melayang (portal) sehingga tidak menggeser tata letak.
 */
function tipHandlers(api: TipApi, role: GrammarRole, scope: string, meta?: string) {
  return {
    "data-tip-source": "",
    onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") api.show(event.currentTarget, role, scope, meta);
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") api.hide();
    },
    onClick: (event: ReactMouseEvent<HTMLElement>) => {
      const pointerType = (event.nativeEvent as PointerEvent).pointerType;
      if (pointerType === "mouse") return;
      api.toggle(event.currentTarget, role, scope, meta);
    },
  };
}

function RoleTooltip({
  tip,
  explanation,
}: {
  tip: TipState;
  explanation?: { title: string; text: string };
}) {
  const color = GRAMMAR_ROLE_COLORS[tip.role];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(320, vw - 16);
  const center = tip.rect.left + tip.rect.width / 2;
  const left = Math.max(8, Math.min(center - width / 2, vw - width - 8));
  const arrowLeft = Math.max(16, Math.min(center - left, width - 16));
  const above = tip.rect.top > 170 || tip.rect.top > vh - tip.rect.bottom;
  const title = (explanation?.title ?? "").replace(/^[^—]*—\s*/, "");

  return createPortal(
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[1000] rounded-xl bg-[#0D1014] px-3.5 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      style={{
        left,
        width,
        ...(above ? { bottom: vh - tip.rect.top + 10 } : { top: tip.rect.bottom + 10 }),
        border: "1px solid color-mix(in srgb, " + color + " 60%, transparent)",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute h-2.5 w-2.5 rotate-45 bg-[#0D1014]"
        style={{
          left: arrowLeft - 5,
          ...(above
            ? { bottom: -6, borderRight: "1px solid color-mix(in srgb, " + color + " 60%, transparent)", borderBottom: "1px solid color-mix(in srgb, " + color + " 60%, transparent)" }
            : { top: -6, borderLeft: "1px solid color-mix(in srgb, " + color + " 60%, transparent)", borderTop: "1px solid color-mix(in srgb, " + color + " 60%, transparent)" }),
        }}
      />
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-sm font-bold" style={{ color }}>{ROLE_SHORT[tip.role]}</span>
        {tip.meta && <span className="ml-auto text-[11px] text-[#9AA1AD]">{tip.meta}</span>}
      </div>
      {title && <p className="mt-1 text-xs font-semibold text-[#E5E1D8]">{title}</p>}
      {explanation && (
        <GrammarInlineText value={explanation.text} className="mt-1 block text-xs leading-5 text-[#C7C1B5]" />
      )}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/*  Baris berwarna                                                      */
/* ------------------------------------------------------------------ */
function ColorSegments({
  segments,
  size = "large",
  numbered = false,
  fit = false,
  scope,
  lineLabel,
  link,
  api,
}: {
  segments: GrammarColorSegment[];
  size?: "large" | "formula" | "translation";
  /** Beri nomor urutan di bawah tiap blok berwarna. */
  numbered?: boolean;
  /** Kecilkan huruf otomatis agar satu baris tidak turun ke bawah. */
  fit?: boolean;
  scope: string;
  lineLabel?: string;
  link: Link;
  api: TipApi;
}) {
  const sizeClass =
    size === "formula"
      ? "text-base md:text-xl font-semibold"
      : size === "translation"
        ? "text-base md:text-lg font-semibold"
        : "text-xl md:text-2xl font-bold";
  const fontClass = size === "translation" ? "" : "font-mincho";
  const chunks = useMemo(() => mergeSegments(segments), [segments]);

  const wrapRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [wrapLines, setWrapLines] = useState(false);

  useIsoLayoutEffect(() => {
    if (!fit) return;
    const wrap = wrapRef.current;
    const measurer = measureRef.current;
    if (!wrap || !measurer) return;

    const measure = () => {
      const available = wrap.clientWidth;
      const needed = measurer.offsetWidth;
      if (!available || !needed) return;
      const scale = (available / needed) * 0.97;
      if (scale >= 1) {
        setFitScale(1);
        setWrapLines(false);
      } else if (scale >= 0.7) {
        setFitScale(scale);
        setWrapLines(false);
      } else {
        // Terlalu panjang untuk satu baris tanpa membuat huruf terlalu kecil:
        // pindahkan blok utuh ke baris berikutnya (blok tidak dipotong).
        setFitScale(0.85);
        setWrapLines(true);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [fit, chunks]);

  const render = (interactive: boolean) => {
    let order = 0;
    return chunks.map((segment, index) => {
      const isJapanese = /[぀-ヿ㐀-鿿]/u.test(segment.text);
      const html = renderGlossedSegment(segment.role ? segment.text.trim() : segment.text);

      if (!segment.role) {
        return (
          <span
            key={index}
            className={(fit ? "whitespace-pre" : "whitespace-pre-wrap") + " text-[#C8C5BC]/80"}
            lang={isJapanese ? "ja" : undefined}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }

      const role = segment.role;
      const color = GRAMMAR_ROLE_COLORS[role];
      const badge = numbered ? ++order : null;
      const linked = Boolean(link && link.role === role && (link.scope === scope || link.scope === "*"));
      const meta = badge !== null && lineLabel ? "Ke-" + badge + " di kalimat " + lineLabel : undefined;
      const style = {
        color,
        background: "color-mix(in srgb, " + color + " " + (linked ? 30 : 15) + "%, transparent)",
        boxShadow:
          "inset 0 -2.5px 0 " + color + (linked ? ", 0 0 0 2px color-mix(in srgb, " + color + " 65%, transparent)" : ""),
      };

      return (
        <span key={index} className="inline-flex flex-col items-center gap-0.5">
          {interactive ? (
            <button
              type="button"
              aria-label={ROLE_SHORT[role]}
              {...tipHandlers(api, role, scope, meta)}
              className={"cursor-help rounded-lg px-1.5 text-center transition-[background-color,box-shadow] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/50 " + (fit ? "whitespace-nowrap" : "whitespace-pre-wrap")}
              style={style}
              lang={isJapanese ? "ja" : undefined}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <span className={"rounded-lg px-1.5 text-center " + (fit ? "whitespace-nowrap" : "whitespace-pre-wrap")} style={style} dangerouslySetInnerHTML={{ __html: html }} />
          )}
          {badge !== null && (
            <span
              aria-hidden="true"
              className="grid h-4 w-4 place-items-center rounded-full font-sans text-[10px] font-black leading-none text-[#12161B]"
              style={{ backgroundColor: color }}
            >
              {badge}
            </span>
          )}
        </span>
      );
    });
  };

  const nowrap = fit && !wrapLines;

  return (
    <span
      ref={wrapRef}
      className={`relative flex w-full justify-center text-center leading-[2.1] tracking-wide ${fontClass} ${sizeClass}`}
    >
      {fit && (
        <span
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 flex flex-nowrap items-start gap-x-1 whitespace-nowrap"
        >
          {render(false)}
        </span>
      )}
      <span
        className={`flex max-w-full items-start justify-center gap-x-1 gap-y-1 ${nowrap ? "flex-nowrap" : "flex-wrap"}`}
        style={fit ? { fontSize: fitScale + "em" } : undefined}
      >
        {render(true)}
      </span>
    </span>
  );
}

function GrammarExampleView({
  example,
  visual,
  orderNote,
  scope,
  link,
  api,
  first = false,
}: {
  example: GrammarPatternExample;
  visual?: GrammarExampleVisual;
  orderNote?: string | null;
  scope: string;
  link: Link;
  api: TipApi;
  first?: boolean;
}) {
  const hasJapaneseSegments = Boolean(visual?.japanese?.length);
  const hasTranslationSegments = Boolean(visual?.translation?.length);

  return (
    <div className={first ? "space-y-2" : "space-y-2 rounded-xl border border-white/[0.09] bg-[#17191D] px-3 py-4 md:px-5"}>
      {hasJapaneseSegments ? (
        <ColorSegments segments={visual!.japanese!} numbered scope={scope} lineLabel="Jepang" link={link} api={api} />
      ) : example.japaneseNode !== undefined ? (
        <div className="text-center">
          <JapaneseReading romaji={example.romaji} allowIndexFallback showRomaji={false} contentClassName="text-center font-mincho text-xl font-semibold leading-[2.3] text-[#F1EBDD] md:text-2xl [&_rt]:text-[0.55em]">
            {example.japaneseNode}
          </JapaneseReading>
        </div>
      ) : example.japanese ? (
        <JapaneseReading html={example.japanese} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay="over" contentClassName="text-center font-mincho text-xl font-semibold leading-[2.3] text-[#F1EBDD] md:text-2xl [&_rt]:text-[0.55em]" />
      ) : null}

      {hasTranslationSegments ? (
        <ColorSegments segments={visual!.translation!} size="translation" numbered scope={scope} lineLabel="Indonesia" link={link} api={api} />
      ) : example.translationNode !== undefined ? (
        <div className="text-center text-base leading-7 text-[#E1DDD4] md:text-lg">{example.translationNode}</div>
      ) : example.translation ? (
        <p className="text-center text-base leading-7 text-[#E1DDD4] md:text-lg">{example.translation}</p>
      ) : null}

      {orderNote && (
        <p className="text-center text-xs leading-5 text-[#A9B0BC]">
          <span aria-hidden="true">💡 </span>
          {orderNote}
        </p>
      )}
    </div>
  );
}

function RoleLegend({
  roles,
  explanations,
  api,
}: {
  roles: GrammarRole[];
  explanations: ReturnType<typeof getCompleteVisualExplanations>;
  api: TipApi;
}) {
  return (
    <section className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1B1D22] p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8C5BC]">Arti warna</p>
        <p className="text-[11px] text-[#9AA1AD]">Arahkan kursor atau ketuk warna untuk melihat artinya</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {roles.map((role) => {
          const color = GRAMMAR_ROLE_COLORS[role];
          return (
            <button
              key={role}
              type="button"
              {...tipHandlers(api, role, "*")}
              className="inline-flex cursor-help items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold"
              style={{
                color,
                background: "color-mix(in srgb, " + color + " 14%, transparent)",
                border: "1px solid color-mix(in srgb, " + color + " 55%, transparent)",
              }}
            >
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {ROLE_SHORT[role]}
            </button>
          );
        })}
      </div>

      {explanations.length > 0 && (
        <details>
          <summary className="cursor-pointer select-none text-xs font-semibold text-[#C8C5BC] hover:text-white">
            Lihat penjelasan semua warna
          </summary>
          <div className="mt-3 space-y-3">
            {explanations.map((item, index) => (
              <div key={`${item.role}-${index}`} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-white/20" style={{ backgroundColor: GRAMMAR_ROLE_COLORS[item.role] }} />
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold" style={{ color: GRAMMAR_ROLE_COLORS[item.role] }}>{item.title}</p>
                  <GrammarInlineText value={item.text} />
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

export default function GrammarPatternDisplay({
  title,
  intro,
  formula,
  explanation,
  note,
  examples = [],
  dialogue = [],
  visual,
  className = "",
}: GrammarPatternDisplayProps) {
  const openingText = intro ?? explanation;
  const firstExample = examples[0];
  const additionalExamples = examples.slice(1);
  const visualExplanations = getCompleteVisualExplanations(visual);

  const [tip, setTip] = useState<TipState | null>(null);
  const api = useMemo<TipApi>(
    () => ({
      show: (el, role, scope, meta) => setTip({ el, rect: el.getBoundingClientRect(), role, scope, meta }),
      hide: () => setTip(null),
      toggle: (el, role, scope, meta) =>
        setTip((current) =>
          current && current.el === el
            ? null
            : { el, rect: el.getBoundingClientRect(), role, scope, meta },
        ),
    }),
    [],
  );
  const link: Link = tip ? { role: tip.role, scope: tip.scope } : null;

  useEffect(() => {
    if (!tip) return;
    const close = () => setTip(null);
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-tip-source]")) return;
      close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [tip]);

  const tipExplanation = tip
    ? visualExplanations.find((item) => item.role === tip.role)
    : undefined;

  // Peran yang dipakai, urut kemunculan (rumus dulu, lalu contoh).
  const usedRoles = useMemo(() => {
    const seen: GrammarRole[] = [];
    const add = (segments?: GrammarColorSegment[]) =>
      segments?.forEach((segment) => {
        if (segment.role && !seen.includes(segment.role)) seen.push(segment.role);
      });
    add(visual?.formulaSegments);
    visual?.examples?.forEach((example) => {
      add(example.japanese);
      add(example.translation);
    });
    return seen;
  }, [visual]);

  // Catatan urutan yang sama cukup ditampilkan sekali per pola.
  const orderNotes = useMemo(() => {
    const shown = new Set<string>();
    return (visual?.examples ?? []).map((example) => {
      const note = describeOrder(example);
      if (!note || shown.has(note)) return null;
      shown.add(note);
      return note;
    });
  }, [visual]);

  return (
    <article className={`space-y-4 ${className}`}>
      {title && (
        <h4 className="text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg">
          <GrammarInlineText value={title} className="inline text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg" />
        </h4>
      )}

      {openingText && (
        <div className="rounded-xl border border-white/[0.08] bg-[#202127] px-4 py-3 md:px-5">
          {typeof openingText === "string" ? (
            <GrammarInlineText value={openingText} className="block text-sm leading-7 text-[#E5E1D8] md:text-base" />
          ) : openingText}
        </div>
      )}

      {(formula || firstExample) && (
        <section aria-label="Rumus dan contoh pertama" className="space-y-4 rounded-2xl border border-white/[0.14] bg-[#12161B] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.22)] md:p-5">
          {formula && (
            <div className="space-y-2">
              <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8C5BC]">Rumus</p>
              <div className="rounded-xl border border-white/[0.10] bg-[#1D2229] px-3 py-4 md:px-5">
                {visual?.formulaSegments?.length ? (
                  <ColorSegments segments={visual.formulaSegments} size="formula" fit scope="formula" link={link} api={api} />
                ) : (
                  <JapaneseReading html={formatGrammarNotation(formula)} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay="over" contentClassName="text-center font-mincho text-lg font-semibold leading-[2.3] text-[#F7F3EA] md:text-2xl [&_rt]:text-[0.55em]" />
                )}
              </div>
            </div>
          )}

          {firstExample && (
            <div className={formula ? "border-t border-white/[0.12] pt-4" : ""}>
              <GrammarExampleView example={firstExample} visual={visual?.examples?.[0]} orderNote={orderNotes[0]} scope="ex0" link={link} api={api} first />
            </div>
          )}
        </section>
      )}

      {usedRoles.length > 0 && (
        <RoleLegend roles={usedRoles} explanations={visualExplanations} api={api} />
      )}

      {additionalExamples.length > 0 && (
        <section className="space-y-3">
          {additionalExamples.map((example, index) => (
            <GrammarExampleView key={index + 1} example={example} visual={visual?.examples?.[index + 1]} orderNote={orderNotes[index + 1]} scope={"ex" + (index + 1)} link={link} api={api} />
          ))}
        </section>
      )}


      {dialogue.length > 0 && (
        <section className="space-y-3 rounded-xl border border-white/[0.09] bg-[#1B1D22] p-4 md:p-5">
          <h5 className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8C5BC]">Percakapan singkat</h5>
          <div className="space-y-2.5">
            {dialogue.map((turn, index) => (
              <div key={index} className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#14171C] px-3 py-3 md:px-4">
                <span className="mt-0.5 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#262331] px-2 text-xs font-bold text-[#D8C6FF]">
                  {turn.speaker}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <JapaneseReading
                    html={turn.japanese}
                    showKana={false}
                    showRomaji={false}
                    allowIndexFallback
                    rubyDisplay="over"
                    contentClassName="text-left font-mincho text-lg font-semibold leading-[2.2] text-[#F1EBDD] md:text-xl [&_rt]:text-[0.55em]"
                  />
                  <GrammarInlineText
                    value={turn.translation}
                    className="block text-sm leading-6 text-[#C7C1B5] md:text-base"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {note && (
        <div className="rounded-xl border border-white/[0.08] bg-black/15 px-4 py-3 text-sm leading-6 text-[#C7C1B5]">
          {typeof note === "string" ? <GrammarInlineText value={note} /> : note}
        </div>
      )}
      {tip && typeof document !== "undefined" && (
        <RoleTooltip tip={tip} explanation={tipExplanation} />
      )}
    </article>
  );
}