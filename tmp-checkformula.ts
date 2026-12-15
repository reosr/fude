import { SENTENCE_BUILDS } from './lib/sentence-builds';
import { composeSentenceBuild } from './lib/sentence-composition';
for (const key of ['28:0', '1:3', '3:1', '16:0', '21:0', '26:0', '44:2', '17:2', '8:0']) {
  const sb = composeSentenceBuild(SENTENCE_BUILDS[key], { pattern: '' });
  console.log('==== ' + key);
  for (const st of sb.steps) {
    console.log('  ' + st.formulaSegments.map((s) => `{${s.role ?? '?'}:${s.text}}`).join(' '));
  }
}
