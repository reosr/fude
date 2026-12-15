import fs from 'node:fs';
const files = ['lib/grammar-visuals.ts', 'lib/sentence-builds.ts', 'lib/minna-example-colors.ts'];
const segRe = /s\("([^"]*(?:ます|ました|ません|ない|た|て|だ)[^"]*)",\s*"(destination|location)"/g;
const minnaRe = /\[d:([^\]]*(?:ます|ました|ません|ない|た|て|だ)[^\]]*)\]/g;
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  let n = 0;
  for (const m of t.matchAll(segRe)) {
    const text = m[1];
    if (/(へ|に|まで|で)[。、！？!?]*$/.test(text)) continue;
    if (n < 20) console.log(f, '|', m[2], ':', text.slice(0, 80));
    n++;
  }
  let n2 = 0;
  for (const m of t.matchAll(minnaRe)) {
    const text = m[1];
    if (/(へ|に|まで|で)[。、！？!?]*$/.test(text)) continue;
    if (n2 < 20) console.log(f, '| [d:]', text.slice(0, 80));
    n2++;
  }
  console.log(f, 's() dest/loc verb-like:', n, '| minna [d:] verb-like:', n2);
}
