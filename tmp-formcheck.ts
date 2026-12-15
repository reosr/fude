import { SENTENCE_BUILDS } from './lib/sentence-builds';
import { composeSentenceBuild } from './lib/sentence-composition';

let totalSteps = 0;
let missing = 0;
for (const [key, sb] of Object.entries(SENTENCE_BUILDS)) {
  const composed = composeSentenceBuild(sb, { pattern: '' });
  if (!composed) continue;
  for (const step of composed.steps ?? []) {
    totalSteps++;
    if (!step.formulaSegments || step.formulaSegments.length === 0) {
      missing++;
      console.log('missing', key, step.label);
    }
  }
}
console.log('total steps', totalSteps, 'missing', missing);
