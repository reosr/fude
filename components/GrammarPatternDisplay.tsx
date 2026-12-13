"use client";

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

type GrammarPatternDisplayProps = {
  title?: string;
  intro?: ReactNode;
  formula?: string;
  explanation?: string;
  note?: ReactNode;
  examples?: GrammarPatternExample[];
  visual?: GrammarPatternVisual;
  className?: string;
};

export const GRAMMAR_ROLE_COLORS: Record<GrammarRole, string> = {
  topic: "#C084FC",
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
  relation: "#E879F9",
  question: "#F97316",
  modifier: "#CBD5E1",
};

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

function ColorSegments({
  segments,
  size = "large",
}: {
  segments: GrammarColorSegment[];
  size?: "large" | "formula" | "translation";
}) {
  const sizeClass =
    size === "formula"
      ? "text-lg md:text-2xl font-semibold"
      : size === "translation"
        ? "text-base md:text-lg font-semibold"
        : "text-xl md:text-2xl font-bold";

  return (
    <span className={`flex flex-wrap items-baseline justify-center gap-x-0.5 text-center font-mincho leading-[2.1] tracking-wide ${sizeClass}`}>
      {segments.map((segment, index) => (
        <span
          key={`${segment.text}-${index}`}
          className="whitespace-pre-wrap"
          style={{ color: segment.role ? GRAMMAR_ROLE_COLORS[segment.role] : "inherit" }}
          lang={/[\\u3040-\\u30ff\\u3400-\\u9fff]/u.test(segment.text) ? "ja" : undefined}
          dangerouslySetInnerHTML={{ __html: renderGlossedSegment(segment.text) }}
        />
      ))}
    </span>
  );
}

function GrammarExampleView({
  example,
  visual,
  first = false,
}: {
  example: GrammarPatternExample;
  visual?: GrammarExampleVisual;
  first?: boolean;
}) {
  const hasJapaneseSegments = Boolean(visual?.japanese?.length);
  const hasTranslationSegments = Boolean(visual?.translation?.length);

  return (
    <div className={first ? "space-y-2" : "space-y-2 rounded-xl border border-white/[0.09] bg-[#17191D] px-3 py-4 md:px-5"}>
      {hasJapaneseSegments ? (
        <ColorSegments segments={visual!.japanese!} />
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
        <ColorSegments segments={visual!.translation!} size="translation" />
      ) : example.translationNode !== undefined ? (
        <div className="text-center text-base leading-7 text-[#E1DDD4] md:text-lg">{example.translationNode}</div>
      ) : example.translation ? (
        <p className="text-center text-base leading-7 text-[#E1DDD4] md:text-lg">{example.translation}</p>
      ) : null}
    </div>
  );
}

export default function GrammarPatternDisplay({
  title,
  intro,
  formula,
  explanation,
  note,
  examples = [],
  visual,
  className = "",
}: GrammarPatternDisplayProps) {
  const openingText = intro ?? explanation;
  const firstExample = examples[0];
  const additionalExamples = examples.slice(1);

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
                  <ColorSegments segments={visual.formulaSegments} size="formula" />
                ) : (
                  <JapaneseReading html={formatGrammarNotation(formula)} showKana={false} showRomaji={false} allowIndexFallback rubyDisplay="over" contentClassName="text-center font-mincho text-lg font-semibold leading-[2.3] text-[#F7F3EA] md:text-2xl [&_rt]:text-[0.55em]" />
                )}
              </div>
            </div>
          )}

          {firstExample && (
            <div className={formula ? "border-t border-white/[0.12] pt-4" : ""}>
              <GrammarExampleView example={firstExample} visual={visual?.examples?.[0]} first />
            </div>
          )}
        </section>
      )}

      {visual?.explanations && visual.explanations.length > 0 && (
        <section className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1B1D22] p-4 md:p-5">
          {visual.explanations.map((item, index) => (
            <div key={`${item.role}-${index}`} className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-white/20" style={{ backgroundColor: GRAMMAR_ROLE_COLORS[item.role] }} />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-bold" style={{ color: GRAMMAR_ROLE_COLORS[item.role] }}>{item.title}</p>
                <GrammarInlineText value={item.text} />
              </div>
            </div>
          ))}
        </section>
      )}

      {additionalExamples.length > 0 && (
        <section className="space-y-3">
          {additionalExamples.map((example, index) => (
            <GrammarExampleView key={index + 1} example={example} visual={visual?.examples?.[index + 1]} />
          ))}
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
