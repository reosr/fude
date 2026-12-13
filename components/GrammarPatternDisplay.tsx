"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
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

export const GRAMMAR_ROLE_COLORS: Record<GrammarRole, string> = {
  topic: "#8B5CF6",
  predicate: "#FDE047",
  action: "#4ADE80",
  object: "#FB4B5D",
  subject: "#F472B6",
  reason: "#D4A373",
  destination: "#38BDF8",
  location: "#2DD4BF",
  method: "#F59E0B",
  time: "#60A5FA",
  quantity: "#FACC15",
  relation: "#D946EF",
  question: "#F97316",
  modifier: "#CBD5E1",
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
/*  Nama pendek tiap peran + utilitas segmen                            */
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

type ActiveRole = GrammarRole | null;

/** Gabungkan segmen bersebelahan yang perannya sama (mis. 私 + は → satu blok). */
function mergeSegments(segments: GrammarColorSegment[]): GrammarColorSegment[] {
  const out: GrammarColorSegment[] = [];
  for (const segment of segments) {
    const last = out[out.length - 1];
    if (last && segment.role && last.role === segment.role) {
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
  const common = jp.filter((role) => id.includes(role));
  if (common.length < 2) return null;

  const jpCommon = common;
  const idCommon = id.filter((role) => jp.includes(role));
  const names = (roles: GrammarRole[]) => roles.map((role) => ROLE_SHORT[role]).join(" → ");

  return jpCommon.join(">") === idCommon.join(">")
    ? "Urutannya sama dengan bahasa Indonesia: " + names(jpCommon) + "."
    : "Urutan beda. Jepang: " + names(jpCommon) + ". Indonesia: " + names(idCommon) + ".";
}

function ColorSegments({
  segments,
  size = "large",
  numbered = false,
  active,
  onActive,
}: {
  segments: GrammarColorSegment[];
  size?: "large" | "formula" | "translation";
  /** Beri nomor urutan di bawah tiap blok berwarna. */
  numbered?: boolean;
  active: ActiveRole;
  onActive: (role: ActiveRole) => void;
}) {
  const sizeClass =
    size === "formula"
      ? "text-lg md:text-2xl font-semibold"
      : size === "translation"
        ? "text-base md:text-lg font-semibold"
        : "text-xl md:text-2xl font-bold";
  const fontClass = size === "translation" ? "" : "font-mincho";
  const chunks = mergeSegments(segments);
  let order = 0;

  return (
    <span className={`flex flex-wrap items-start justify-center gap-x-1 gap-y-1 text-center leading-[2.1] tracking-wide ${fontClass} ${sizeClass}`}>
      {chunks.map((segment, index) => {
        const isJapanese = /[぀-ヿ㐀-鿿]/u.test(segment.text);

        if (!segment.role) {
          return (
            <span
              key={index}
              className="whitespace-pre-wrap text-[#C8C5BC]/80"
              lang={isJapanese ? "ja" : undefined}
              dangerouslySetInnerHTML={{ __html: renderGlossedSegment(segment.text) }}
            />
          );
        }

        const role = segment.role;
        const color = GRAMMAR_ROLE_COLORS[role];
        const isActive = active === role;
        const isDimmed = active !== null && !isActive;
        const badge = numbered ? ++order : null;

        return (
          <span key={index} className="inline-flex flex-col items-center gap-0.5">
            <button
              type="button"
              aria-pressed={isActive}
              aria-label={ROLE_SHORT[role]}
              onMouseEnter={() => onActive(role)}
              onMouseLeave={() => onActive(null)}
              onFocus={() => onActive(role)}
              onBlur={() => onActive(null)}
              onClick={() => onActive(isActive ? null : role)}
              className="cursor-pointer whitespace-pre-wrap rounded-lg px-1.5 text-center transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/40"
              style={{
                color,
                background: "color-mix(in srgb, " + color + " " + (isActive ? 30 : 13) + "%, transparent)",
                boxShadow: "inset 0 -2.5px 0 " + color,
                opacity: isDimmed ? 0.38 : 1,
                transform: isActive ? "translateY(-1px)" : undefined,
              }}
              lang={isJapanese ? "ja" : undefined}
              dangerouslySetInnerHTML={{ __html: renderGlossedSegment(segment.text.trim()) }}
            />
            {badge !== null && (
              <span
                aria-hidden="true"
                className="grid h-4 w-4 place-items-center rounded-full font-sans text-[10px] font-black leading-none text-[#12161B] transition-opacity duration-200"
                style={{ backgroundColor: color, opacity: isDimmed ? 0.38 : 1 }}
              >
                {badge}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function GrammarExampleView({
  example,
  visual,
  orderNote,
  active,
  onActive,
  first = false,
}: {
  example: GrammarPatternExample;
  visual?: GrammarExampleVisual;
  orderNote?: string | null;
  active: ActiveRole;
  onActive: (role: ActiveRole) => void;
  first?: boolean;
}) {
  const hasJapaneseSegments = Boolean(visual?.japanese?.length);
  const hasTranslationSegments = Boolean(visual?.translation?.length);

  return (
    <div className={first ? "space-y-2" : "space-y-2 rounded-xl border border-white/[0.09] bg-[#17191D] px-3 py-4 md:px-5"}>
      {hasJapaneseSegments ? (
        <ColorSegments segments={visual!.japanese!} numbered active={active} onActive={onActive} />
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
        <ColorSegments segments={visual!.translation!} size="translation" numbered active={active} onActive={onActive} />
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
  active,
  onActive,
}: {
  roles: GrammarRole[];
  explanations: ReturnType<typeof getCompleteVisualExplanations>;
  active: ActiveRole;
  onActive: (role: ActiveRole) => void;
}) {
  const activeExplanation = active
    ? explanations.find((item) => item.role === active)
    : undefined;

  return (
    <section className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1B1D22] p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8C5BC]">Arti warna</p>
        <p className="text-[11px] text-[#9AA1AD]">Arahkan atau ketuk warna untuk menyorot bagian yang sama</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {roles.map((role) => {
          const color = GRAMMAR_ROLE_COLORS[role];
          const isActive = active === role;
          return (
            <button
              key={role}
              type="button"
              aria-pressed={isActive}
              onMouseEnter={() => onActive(role)}
              onMouseLeave={() => onActive(null)}
              onClick={() => onActive(isActive ? null : role)}
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition-colors"
              style={{
                color,
                background: "color-mix(in srgb, " + color + " " + (isActive ? 28 : 12) + "%, transparent)",
                border: "1px solid color-mix(in srgb, " + color + " 55%, transparent)",
              }}
            >
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {ROLE_SHORT[role]}
            </button>
          );
        })}
      </div>

      {activeExplanation && (
        <div
          className="rounded-lg px-3 py-2.5"
          style={{
            background: "color-mix(in srgb, " + GRAMMAR_ROLE_COLORS[activeExplanation.role] + " 10%, transparent)",
            borderLeft: "3px solid " + GRAMMAR_ROLE_COLORS[activeExplanation.role],
          }}
        >
          <p className="text-sm font-bold" style={{ color: GRAMMAR_ROLE_COLORS[activeExplanation.role] }}>{activeExplanation.title}</p>
          <GrammarInlineText value={activeExplanation.text} />
        </div>
      )}

      {explanations.length > 0 && (
        <details className="group">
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
  const [activeRole, setActiveRole] = useState<ActiveRole>(null);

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
                  <ColorSegments segments={visual.formulaSegments} size="formula" active={activeRole} onActive={setActiveRole} />
                ) : (
                  <JapaneseReading html={formatGrammarNotation(formula)} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay="over" contentClassName="text-center font-mincho text-lg font-semibold leading-[2.3] text-[#F7F3EA] md:text-2xl [&_rt]:text-[0.55em]" />
                )}
              </div>
            </div>
          )}

          {firstExample && (
            <div className={formula ? "border-t border-white/[0.12] pt-4" : ""}>
              <GrammarExampleView example={firstExample} visual={visual?.examples?.[0]} orderNote={orderNotes[0]} active={activeRole} onActive={setActiveRole} first />
            </div>
          )}
        </section>
      )}

      {usedRoles.length > 0 && (
        <RoleLegend roles={usedRoles} explanations={visualExplanations} active={activeRole} onActive={setActiveRole} />
      )}

      {additionalExamples.length > 0 && (
        <section className="space-y-3">
          {additionalExamples.map((example, index) => (
            <GrammarExampleView key={index + 1} example={example} visual={visual?.examples?.[index + 1]} orderNote={orderNotes[index + 1]} active={activeRole} onActive={setActiveRole} />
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
    </article>
  );
}