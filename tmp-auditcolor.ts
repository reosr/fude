import { SENTENCE_BUILDS } from './lib/sentence-builds';
import { composeSentenceBuild } from './lib/sentence-composition';

const uncolored = new Map();
let total = 0;
function note(where, text, role) {
  total++;
  if (!role && text.trim()) {
    const key = text.trim();
    if (!uncolored.has(key)) uncolored.set(key, { count: 0, where: new Set() });
    const e = uncolored.get(key);
    e.count++;
    e.where.add(where);
  }
}
for (const [key, sb] of Object.entries(SENTENCE_BUILDS)) {
  for (const st of sb.steps) {
    for (const s of st.japanese) note(key + ':jp', s.text, s.role);
    for (const s of st.translation) note(key + ':id', s.text, s.role);
  }
  const composed = composeSentenceBuild(sb, { pattern: '' });
  for (const st of composed?.steps ?? []) {
    for (const s of st.formulaSegments ?? []) note(key + ':formula', s.text, s.role);
  }
}
console.log('total segments', total);
console.log('uncolored unique', uncolored.size);
const rows = [...uncolored.entries()].sort((a, b) => b[1].count - a[1].count);
for (const [text, e] of rows.slice(0, 120)) {
  console.log(JSON.stringify(text), 'x' + e.count, [...e.where].slice(0, 3).join(','));
}
