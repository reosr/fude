import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';
import fs from 'node:fs';

const files = ['1-to-10', '11-to-20', '21-to-30', '31-to-40', '41-to-50'];
const bad = new Map();
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(`data/bab-chunk-${f}.json`, 'utf8'));
  for (const bab of arr) {
    const grammar = bab.grammar ?? [];
    for (let i = 0; i < grammar.length; i++) {
      const g = grammar[i];
      const v = getMinnaGrammarVisual(bab.bab, i, g.examples ?? [], g.pattern ?? '', g.formula ?? '');
      const html = renderToString(<GrammarPatternDisplay title={g.pattern} examples={g.examples} visual={v} />);
      for (const m of html.matchAll(/lang="ja-Latn"[^>]*>([^<]+)</g)) {
        const r = m[1];
        if (/[\u4e00-\u9fff]/.test(r)) {
          if (!bad.has(r)) bad.set(r, new Set());
          bad.get(r).add(`${bab.bab}:${i}`);
        }
      }
    }
  }
}
console.log('unique kanji romaji:', bad.size);
for (const [r, where] of [...bad.entries()].sort()) console.log(JSON.stringify(r), [...where].slice(0, 3).join(','));
