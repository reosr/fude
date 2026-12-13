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
  formula?: string;
  explanation?: string;
  note?: ReactNode;
  examples?: GrammarPatternExample[];
  visual?: GrammarPatternVisual;
  className?: string;
};

export const GRAMMAR_ROLE_COLORS: Record<GrammarRole, string> = {
  topic: "#C4A1F2",
  predicate: "#95D5A5",
  action: "#95D5A5",
  object: "#F0A3A3",
  destination: "#83C7F2",
  location: "#75CDBE",
  method: "#83C7F2",
  time: "#E6C477",
  quantity: "#E6C477",
  relation: "#E5A7D2",
  question: "#F0B875",
  modifier: "#B4B7F6",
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
  const pattern = /([\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff々〆ヵヶー]+)\\s*[（(]([ぁ-ゖァ-ヺー]+)\\s*=\\s*([^）)]*)[）)]/gu;
  let cursor = 0;
  let result = "";
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    const before = source.slice(cursor, match.index);
    result += addRubyFromReadingIndex(
      addRubyFromParentheticalReadings(escapeHtml(before))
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
    addRubyFromParentheticalReadings(escapeHtml(source.slice(cursor)))
  );
  return result;
}

function InlineLearningText({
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
    <span
      className={`flex flex-wrap items-baseline justify-center gap-x-0.5 text-center font-mincho leading-[2.1] tracking-wide ${sizeClass}`}
    >
      {segments.map((segment, index) => (
        <span
          key={`${segment.text}-${index}`}
          className="whitespace-pre-wrap"
          style={{
            color: segment.role ? GRAMMAR_ROLE_COLORS[segment.role] : "inherit",
          }}
          lang={/[\u3040-\u30ff\u3400-\u9fff]/u.test(segment.text) ? "ja" : undefined}
          dangerouslySetInnerHTML={{
            __html: renderGlossedSegment(segment.text),
          }}
        />
      ))}
    </span>
  );
}

export default function GrammarPatternDisplay({
  title,
  formula,
  explanation,
  note,
  examples = [],
  visual,
  className = "",
}: GrammarPatternDisplayProps) {
  return (
    <article
      className={`space-y-4 rounded-xl border border-white/[0.08] bg-black/10 p-4 md:p-5 ${className}`}
    >
      {title && (
        <h4 className="text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg">
          <JapaneseReading
            html={formatGrammarNotation(title)}
            showKana={false}
            showRomaji={false}
            allowIndexFallback
            rubyDisplay="inline"
            contentClassName="text-center font-bold text-base leading-7 text-[#EAE6DD] md:text-lg"
          />
        </h4>
      )}

      {formula && (
        <div className="space-y-2">
          <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-[#A9A398]">
            Rumus
          </p>
          <div className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-4 md:px-5">
            {visual?.formulaSegments?.length ? (
              <ColorSegments segments={visual.formulaSegments} size="formula" />
            ) : (
              <JapaneseReading
                html={formatGrammarNotation(formula)}
                showKana={false}
                showRomaji={false}
                allowIndexFallback
                rubyDisplay="over"
                contentClassName="text-center font-mincho text-lg font-semibold leading-[2.3] text-[#F1EBDD] md:text-2xl [&_rt]:text-[0.55em]"
              />
            )}
          </div>
        </div>
      )}

      {examples.length > 0 && (
        <div className="space-y-4">
          {examples.map((example, index) => {
            const exampleVisual = visual?.examples?.[index];
            const hasJapaneseSegments = Boolean(exampleVisual?.japanese?.length);
            const hasTranslationSegments = Boolean(exampleVisual?.translation?.length);

            return (
              <div
                key={index}
                className="space-y-2 rounded-xl border border-white/[0.06] bg-black/[0.12] px-3 py-4 md:px-5"
              >
                {hasJapaneseSegments ? (
                  <ColorSegments segments={exampleVisual!.japanese!} />
                ) : example.japaneseNode !== undefined ? (
                  <div className="text-center">
                    <JapaneseReading
                      romaji={example.romaji}
                      allowIndexFallback
                      showRomaji={false}
                      contentClassName="text-center font-mincho text-xl font-semibold leading-[2.3] text-[#F1EBDD] md:text-2xl [&_rt]:text-[0.55em]"
                    >
                      {example.japaneseNode}
                    </JapaneseReading>
                  </div>
                ) : example.japanese ? (
                  <JapaneseReading
                    html={example.japanese}
                    showKana={false}
                    showRomaji={false}
                    allowIndexFallback
                    rubyDisplay="over"
                    contentClassName="text-center font-mincho text-xl font-semibold leading-[2.3] text-[#F1EBDD] md:text-2xl [&_rt]:text-[0.55em]"
                  />
                ) : null}

                {hasTranslationSegments ? (
                  <ColorSegments segments={exampleVisual!.translation!} size="translation" />
                ) : example.translationNode !== undefined ? (
                  <div className="text-center text-base leading-7 text-[#C7C1B5] md:text-lg">
                    {example.translationNode}
                  </div>
                ) : example.translation ? (
                  <p className="text-center text-base leading-7 text-[#C7C1B5] md:text-lg">
                    {example.translation}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {visual?.explanations && visual.explanations.length > 0 && (
        <div className="space-y-3">
          {visual.explanations.map((item, index) => (
            <div key={`${item.role}-${index}`} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-1.5 h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: GRAMMAR_ROLE_COLORS[item.role] }}
              />
              <div className="min-w-0 space-y-1">
                <p
                  className="text-sm font-bold"
                  style={{ color: GRAMMAR_ROLE_COLORS[item.role] }}
                >
                  {item.title}
                </p>
                <InlineLearningText value={item.text} />
              </div>
            </div>
          ))}
        </div>
      )}

      {explanation && (
        <div className="border-t border-white/[0.07] pt-3">
          <InlineLearningText value={explanation} />
        </div>
      )}

      {note && (
        <div className="border-t border-white/[0.07] pt-3 text-sm leading-6 text-[#C7C1B5]">
          {typeof note === "string" ? (
            <InlineLearningText value={note} />
          ) : (
            note
          )}
        </div>
      )}
    </article>
  );
}
