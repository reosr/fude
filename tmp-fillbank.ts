import fs from 'node:fs';
import { getMinnaGrammarVisual } from './lib/grammar-visuals.ts';
import type { GrammarColorSegment } from './components/GrammarPatternDisplay.tsx';

const bankPath = 'data/sentence-practice.json';
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as Record<string, { jp: string; id: string }[]>;

function serialize(segments: GrammarColorSegment[]): string {
  return segments
    .map((segment) => {
      const text = segment.text.replace(/\|/g, '｜').trim();
      if (!text) return '';
      return segment.role ? `${segment.role}:${text}` : text;
    })
    .filter(Boolean)
    .join('|');
}

function joinTranslation(texts: string[]): string {
  let out = '';
  for (const raw of texts) {
    const text = raw.replace(/<br\s*\/?>/gi, ' ');
    if (!out) out = text;
    else if (/[A-Za-z0-9]$/.test(out) && /^[A-Za-z0-9]/.test(text)) out += ' ' + text;
    else out += text;
  }
  let result = out.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  result = result.replace(/(\s*\([^()]*\)|\s*（[^()]*）)+\s*$/u, '').trim();
  result = result.replace(/\s+([.,!?])/g, '$1').replace(/([.!?])([A-ZÀ-ÖØ-Þ])/g, '$1 $2');
  if (result && !/[.!?…]$/.test(result)) result += '.';
  return result;
}

function isDialogue(segments: GrammarColorSegment[]): boolean {
  return segments.some((s) => /<br\b/i.test(s.text) || /^\s*[AB]\s*[:：]/.test(s.text.trim()));
}

function plainFromBankJp(jp: string): string {
  return jp
    .split('|')
    .map((part) => {
      const colon = part.indexOf(':');
      const maybeRole = colon > 0 ? part.slice(0, colon) : '';
      const known = ['topic', 'subject', 'object', 'predicate', 'action', 'modifier', 'relation', 'destination', 'location', 'method', 'time', 'quantity', 'question', 'qmark', 'polite', 'reason', 'complement'];
      return maybeRole && known.includes(maybeRole) ? part.slice(colon + 1) : part;
    })
    .join('')
    .replace(/<[^>]+>/g, '')
    .trim();
}

const TARGET = 6;
const files = ['1-to-10', '11-to-20', '21-to-30', '31-to-40', '41-to-50'];
let filledPatterns = 0;
let filledEntries = 0;
const stillShort: string[] = [];

for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(`data/bab-chunk-${f}.json`, 'utf8'));
  for (const bab of arr) {
    const grammar = bab.grammar ?? [];
    for (let i = 0; i < grammar.length; i++) {
      const key = `${bab.bab}:${i}`;
      const existing = bank[key] ?? [];
      if (existing.length >= TARGET) continue;
      const g = grammar[i];
      const visual = getMinnaGrammarVisual(bab.bab, i, g.examples ?? [], g.pattern ?? '', g.formula ?? '');
      const seen = new Set(existing.map((e) => plainFromBankJp(e.jp)));
      const additions: { jp: string; id: string }[] = [];
      const add = (japanese: GrammarColorSegment[] | undefined, translationTexts: string[]) => {
        if (existing.length + additions.length >= TARGET) return;
        const segments = (japanese ?? []).filter((s) => s.text.trim());
        if (segments.length < 3 || isDialogue(segments)) return;
        const joined = segments.map((s) => s.text.trim()).join('');
        if (!joined || seen.has(joined)) return;
        const id = joinTranslation(translationTexts);
        if (!id) return;
        seen.add(joined);
        additions.push({ jp: serialize(segments), id });
      };
      const baseCount = (g.examples ?? []).length;
      const allExamples = visual?.examples ?? [];
      for (const ex of allExamples.slice(baseCount)) {
        add(ex.japanese, (ex.translation ?? []).map((s) => s.text));
      }
      for (const step of visual?.sentenceBuild?.steps ?? []) {
        add(step.japanese, step.translation.map((s) => s.text));
      }
      if (additions.length) {
        bank[key] = [...existing, ...additions];
        filledPatterns++;
        filledEntries += additions.length;
      }
      if ((bank[key]?.length ?? 0) < 5) stillShort.push(`${key}(${bank[key]?.length ?? 0})`);
    }
  }
}

const sorted: Record<string, { jp: string; id: string }[]> = {};
for (const key of Object.keys(bank).sort((a, b) => {
  const [a1, a2] = a.split(':').map(Number);
  const [b1, b2] = b.split(':').map(Number);
  return a1 - b1 || a2 - b2;
})) {
  sorted[key] = bank[key];
}
fs.writeFileSync(bankPath, JSON.stringify(sorted, null, 1) + '\n');
const counts = Object.values(sorted).map((v) => v.length);
console.log('filled patterns:', filledPatterns, 'added entries:', filledEntries);
console.log('total patterns:', Object.keys(sorted).length, 'total entries:', counts.reduce((a, b) => a + b, 0));
console.log('under 5 remaining:', stillShort.join(', ') || 'none');
