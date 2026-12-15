import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';

const visual28 = getMinnaGrammarVisual(28, 0, [], 'Vます-stem + ながら — Sambil melakukan X');
const html28 = renderToString(
  <GrammarPatternDisplay
    title="Test 28:0"
    examples={[{ japanese: '音楽を聞きながら勉強します。', translation: 'Saya belajar sambil mendengarkan musik.' }]}
    visual={visual28}
  />,
);
console.log('28:0 rendered length:', html28.length);
console.log('has [KK]ながら glue:', html28.includes('[KK]ながら') || html28.includes('[KK]') && html28.includes('ながら'));
console.log('has grey nagara standalone:', html28.includes('>ながら<') || html28.includes('ながら、<'));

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
console.log('complement lavender #D8B4FE present:', html2.includes('D8B4FE'));
console.log('unrole desu glued (no standalone grey です):', !html2.includes('>です。<'));
console.log('render ok:', html2.length > 100);
