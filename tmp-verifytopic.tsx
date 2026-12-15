import React from 'react';
import { renderToString } from 'react-dom/server';
import GrammarPatternDisplay from './components/GrammarPatternDisplay';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';
const v = getMinnaGrammarVisual(20, 1, [], 'x');
const html = renderToString(<GrammarPatternDisplay title="20:1" examples={[]} visual={v} />);
console.log('new topic color #A78BFA present:', html.includes('#A78BFA'));
console.log('old topic color #B8A5FF present:', html.includes('#B8A5FF'));
console.log('time color #60A5FA still present:', html.includes('#60A5FA'));
