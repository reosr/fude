import fs from 'node:fs';
const bankPath = 'data/sentence-practice.json';
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as Record<string, { jp: string; id: string; distractors?: string[] }[]>;
let n = 0;
for (const e of bank['43:2'] ?? []) {
  const plain = e.jp
    .split('|')
    .map((part) => {
      const colon = part.indexOf(':');
      const body = colon > 0 ? part.slice(colon + 1) : part;
      return body.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '').replace(/<[^>]+>/g, '');
    })
    .join('');
  if (plain.includes('迎えに行って来ます')) {
    e.id = 'Saya pergi jemput teman ke stasiun dulu, ya.';
    n++;
    console.log('updated:', e.jp.slice(0, 80));
  }
}
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1) + '\n');
console.log('bank entries updated:', n);
