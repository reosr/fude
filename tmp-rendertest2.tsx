import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';

function contexts(html, needle, n = 4) {
  let idx = 0;
  let found = 0;
  while (found < n) {
    const i = html.indexOf(needle, idx);
    if (i < 0) break;
    console.log('...' + html.slice(Math.max(0, i - 160), i + 80).replace(/\s+/g, ' ') + '...');
    idx = i + needle.length;
    found++;
  }
  if (!found) console.log('(not found:', needle, ')');
}

const visual28 = getMinnaGrammarVisual(28, 0, [], 'Vます-stem + ながら');
const html28 = renderToString(
  <GrammarPatternDisplay
    title="Test 28:0"
    examples={[{ japanese: 'x', translation: 'y' }]}
    visual={visual28}
  />,
);
console.log('--- ながら contexts (28:0) ---');
contexts(html28, 'ながら', 6);
console.log('--- ましょう contexts ---');
contexts(html28, 'ましょう', 3);
console.log('--- ないでください contexts ---');
contexts(html28, 'ないでください', 3);

const html2 = renderToString(
  <GrammarPatternDisplay
    title="Test complement"
    examples={[{ japanese: '学生です。', translation: 'Saya adalah pelajar.' }]}
    visual={{
      examples: [
        {
          japanese: [
            { text: '学生', role: 'predicate' },
            { text: 'です。' },
          ],
          translation: [
            { text: 'Saya' },
            { text: ' pelajar', role: 'predicate' },
            { text: '.' },
          ],
        },
      ],
    }}
  />,
);
console.log('--- です contexts (synthetic) ---');
contexts(html2, 'です', 6);
console.log('--- Saya contexts ---');
contexts(html2, 'Saya', 4);
