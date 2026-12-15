import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import WordArrangeExercise from './components/WordArrangeExercise';
import { getPracticeSentences } from './lib/sentence-practice.ts';
import fs from 'node:fs';

const targets = ['1:5', '5:5', '5:6', '5:7', '8:0', '8:1', '8:4', '8:5', '8:8', '14:0', '20:4', '33:0'];
let bad = 0;
for (const key of targets) {
  const [bab, idx] = key.split(':').map(Number);
  const sentences = getPracticeSentences(bab, idx) ?? [];
  const html = renderToString(<WordArrangeExercise sentences={sentences} />);
  const rs = [...html.matchAll(/lang="ja-Latn"[^>]*>([^<]+)</g)].map((m) => m[1]).filter((r) => /[\u4e00-\u9fff]/.test(r));
  if (rs.length) { bad += rs.length; console.log(key, rs.slice(0, 6)); }
}
console.log('kanji romaji in completed patterns:', bad);
