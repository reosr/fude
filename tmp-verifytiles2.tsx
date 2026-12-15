import React from 'react';
import { renderToString } from 'react-dom/server';
import WordArrangeExercise from './components/WordArrangeExercise';
import { getPracticeSentences } from './lib/sentence-practice.ts';

for (const [bab, idx] of [[43, 2], [1, 0], [36, 2], [8, 0]] as const) {
  const sentences = getPracticeSentences(bab, idx) ?? [];
  const html = renderToString(<WordArrangeExercise sentences={sentences} bab={bab} />);
  const tiles = [...html.matchAll(/aria-label="Kartu kata ([^"]*)"/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\. Tekan Enter.*$/, ''));
  console.log(`${bab}:${idx} tiles (${tiles.length}):`, tiles.join(' | '));
}
