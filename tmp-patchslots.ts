import fs from 'node:fs';
let t = fs.readFileSync('lib/sentence-composition.ts', 'utf8');
const replacements = [
  ['destination: "Tempat"', 'destination: "Tmp"'],
  ['location: "Tempat"', 'location: "Tmp"'],
  ['time: "Waktu"', 'time: "Wkt"'],
  ['method: "Sarana"', 'method: "Srn"'],
  ['quantity: "Jumlah"', 'quantity: "Jml"'],
  ['reason: "Klausa"', 'reason: "Kls"'],
  ['question: "Kata tanya"', 'question: "KT"'],
  ['[Tempat]', '[Tmp]'],
  ['[Sarana]', '[Srn]'],
  ['[Waktu]', '[Wkt]'],
  ['[Jumlah]', '[Jml]'],
  ['[Klausa]', '[Kls]'],
  ['[Kata tanya]', '[KT]'],
  ['`[Tempat] ${suffix}`', '`[Tmp] ${suffix}`'],
  ['`[Sarana] ${suffix}`', '`[Srn] ${suffix}`'],
  ['`[Waktu] ${suffix}`', '`[Wkt] ${suffix}`'],
  ['`[Jumlah] ${suffix}`', '`[Jml] ${suffix}`'],
  ['`[Kata tanya] ${suffix}`', '`[KT] ${suffix}`'],
  ['`[Kata tanya] 使い方`', '`[KT] 使い方`'],
];
for (const [from, to] of replacements) {
  t = t.split(from).join(to);
}
// fix abstractTime/quantity returns that used [Waktu]/[Jumlah] via template slot var already handled? check remaining long names
console.log('remaining long slots:', (t.match(/\[Tempat\]|\[Sarana\]|\[Waktu\]|\[Jumlah\]|\[Klausa\]|\[Kata tanya\]/g) ?? []).length);
fs.writeFileSync('lib/sentence-composition.ts', t);
