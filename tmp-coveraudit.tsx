import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';
import fs from 'node:fs';

const files = ['1-to-10', '11-to-20', '21-to-30', '31-to-40', '41-to-50'];
const kanjiRomaji = new Map();
const arrowInChip = new Map();
let withTables = 0;
let withFormationRows = 0;
let totalPatterns = 0;
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(`data/bab-chunk-${f}.json`, 'utf8'));
  for (const bab of arr) {
    const grammar = bab.grammar ?? [];
    for (let i = 0; i < grammar.length; i++) {
      totalPatterns++;
      const g = grammar[i];
      const v = getMinnaGrammarVisual(bab.bab, i, g.examples ?? [], g.pattern ?? '', g.formula ?? '');
      if (v?.formulaTables?.length) withTables++;
      if ((v?.formulaRows ?? []).some((r) => /Contoh pembentukan/.test(r.label))) withFormationRows++;
      const html = renderToString(<GrammarPatternDisplay title={g.pattern} examples={g.examples} visual={v} />);
      for (const m of html.matchAll(/lang="ja-Latn"[^>]*>([^<]+)</g)) {
        const r = m[1];
        if (/[\u4e00-\u9fff]/.test(r)) {
          if (!kanjiRomaji.has(r)) kanjiRomaji.set(r, new Set());
          kanjiRomaji.get(r).add(`${bab.bab}:${i}`);
        }
      }
      for (const m of html.matchAll(/aria-label="[^"]*: ([^"]*→[^"]*)"/g)) {
        const t = m[1].trim();
        if (!kanjiRomaji.has('ARROW:' + t)) arrowInChip.set(t, `${bab.bab}:${i}`);
      }
    }
  }
}
console.log('total patterns:', totalPatterns);
console.log('kanji romaji unique:', kanjiRomaji.size);
for (const [r, w] of [...kanjiRomaji.entries()].sort()) console.log(' ROMAJI-KANJI', JSON.stringify(r), [...w].slice(0, 3).join(','));
console.log('arrow inside chip unique:', arrowInChip.size);
for (const [t, w] of [...arrowInChip.entries()].slice(0, 30)) console.log(' ARROW-IN-CHIP', JSON.stringify(t), w);
console.log('patterns with formulaTables:', withTables);
console.log('patterns with Contoh pembentukan rows:', withFormationRows);
