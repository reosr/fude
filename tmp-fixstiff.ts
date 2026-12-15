import fs from 'node:fs';
const p = 'data/sentence-practice.json';
const b = JSON.parse(fs.readFileSync(p, 'utf8')) as Record<string, { jp: string; id: string }[]>;
for (const e of b['29:3'] ?? []) {
  if (e.id === 'Sayangnya saya terlambat dari waktu janji.') {
    e.id = 'Sayangnya saya terlambat dari waktu yang dijanjikan.';
    console.log('patched 29:3');
  }
}
fs.writeFileSync(p, JSON.stringify(b, null, 1) + '\n');
