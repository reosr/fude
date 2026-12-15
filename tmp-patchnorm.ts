import fs from 'node:fs';
let t = fs.readFileSync('lib/grammar-visuals.ts', 'utf8');
const reps = [
  ['protect("[keterangan waktu] + に")', 'protect("[Wkt] + に")'],
  ['protect("[keterangan waktu]")', 'protect("[Wkt]")'],
  ['protect("[durasi]")', 'protect("[Wkt]")'],
  ['protect("[jumlah] + の + [KB]")', 'protect("[Jml] + の + [KB]")'],
  ['protect("[jumlah]")', 'protect("[Jml]")'],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) console.log('missing:', a);
  t = t.split(a).join(b);
}
fs.writeFileSync('lib/grammar-visuals.ts', t);
console.log('done');
