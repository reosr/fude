import { SENTENCE_BUILDS } from './lib/sentence-builds';
let ex = 0;
const seen = new Map();
for (const [key, sb] of Object.entries(SENTENCE_BUILDS)) {
  for (const st of sb.steps) {
    for (const s of [...st.japanese, ...st.translation]) {
      if (!s.role && s.text.trim()) {
        ex++;
        const k = s.text.trim();
        seen.set(k, (seen.get(k) ?? 0) + 1);
        if (ex <= 20) console.log(key, JSON.stringify(s.text));
      }
    }
  }
}
console.log('example uncolored segments:', ex, 'unique:', seen.size);
for (const [k, v] of [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(JSON.stringify(k), 'x' + v);
