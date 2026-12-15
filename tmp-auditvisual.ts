import fs from 'node:fs';
import { getMinnaGrammarVisual } from './lib/grammar-visuals';

const files = ['1-to-10', '11-to-20', '21-to-30', '31-to-40', '41-to-50'];
const uncolored = new Map();
let total = 0;
function note(where, seg) {
  total++;
  if (seg && !seg.role && seg.text?.trim()) {
    const k = seg.text.trim();
    if (!uncolored.has(k)) uncolored.set(k, { count: 0, where: new Set() });
    const e = uncolored.get(k);
    e.count++;
    e.where.add(where);
  }
}
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(`data/bab-chunk-${f}.json`, 'utf8'));
  for (const bab of arr) {
    const grammar = bab.grammar ?? [];
    for (let i = 0; i < grammar.length; i++) {
      const g = grammar[i];
      const v = getMinnaGrammarVisual(bab.bab, i, g.examples ?? [], g.pattern ?? '', g.formula ?? '');
      if (!v) continue;
      const key = `${bab.bab}:${i}`;
      for (const s of v.formulaSegments ?? []) note(key + ':formulaSegments', s);
      for (const r of v.formulaRows ?? []) for (const s of r.segments ?? []) note(key + ':formulaRows', s);
      if (v.formulaChoice) {
        for (const s of [...v.formulaChoice.prefix, ...v.formulaChoice.shared, ...v.formulaChoice.alternatives.flat()]) note(key + ':formulaChoice', s);
      }
      for (const r of v.formulaGuide ?? []) {
        for (const s of r.japanese ?? []) note(key + ':guideJp', s);
        for (const s of r.translation ?? []) note(key + ':guideId', s);
      }
      for (const ex of v.examples ?? []) {
        for (const s of ex.japanese ?? []) note(key + ':exJp', s);
        for (const s of ex.translation ?? []) note(key + ':exId', s);
      }
      for (const d of v.dialogue ?? []) {
        for (const s of d.japanese ?? []) note(key + ':dlgJp', s);
        for (const s of d.translation ?? []) note(key + ':dlgId', s);
      }
      for (const st of v.sentenceBuild?.steps ?? []) {
        for (const s of st.japanese ?? []) note(key + ':sbJp', s);
        for (const s of st.translation ?? []) note(key + ':sbId', s);
        for (const s of st.formulaSegments ?? []) note(key + ':sbFormula', s);
      }
    }
  }
}
console.log('total segments', total);
console.log('uncolored unique', uncolored.size);
const rows = [...uncolored.entries()].sort((a, b) => b[1].count - a[1].count);
for (const [text, e] of rows.slice(0, 80)) {
  console.log(JSON.stringify(text), 'x' + e.count, [...e.where].slice(0, 4).join(','));
}
