import fs from 'node:fs';

const entries: Record<string, { jp: string; id: string }> = {
  '48:0:0': {
    jp: 'topic:先生は|relation:学生に|object:本を|action:読ませました。',
    id: 'topic:Guru|action: menyuruh membaca|relation: murid|object: buku.',
  },
  '48:0:1': {
    jp: 'topic:母は|object:子どもを|location:外で|action:遊ばせました。',
    id: 'topic:Ibu|action: membiarkan bermain|object: anak|location: di luar.',
  },
  '48:0:2': {
    jp: 'topic:部長は|object:田中さんを|destination:大阪へ|action:出張させます。',
    id: 'topic:Kepala bagian|action: menyuruh melakukan|object: Tanaka|destination: perjalanan dinas ke Osaka.',
  },
  '48:0:3': {
    jp: 'topic:母は|relation:娘に|object:ピアノを|action:習わせています。',
    id: 'topic:Ibu|action: menyuruh/mengizinkan belajar|relation: anak perempuannya|object: piano.',
  },
  '48:0:4': {
    jp: 'topic:先生は|object:学生を|action:立たせました。',
    id: 'topic:Guru|action: menyuruh berdiri|object: murid.',
  },
  '48:0:5': {
    jp: 'topic:父は|relation:弟に|object:部屋を|action:掃除させました。',
    id: 'topic:Ayah|action: menyuruh membersihkan|relation: adik laki-laki|object: kamar.',
  },
  '48:0:6': {
    jp: 'topic:社長は|object:社員を|action:休ませました。',
    id: 'topic:Direktur|action: mengizinkan beristirahat|object: karyawan.',
  },
  '48:0:7': {
    jp: 'topic:母は|relation:子どもに|object:野菜を|action:食べさせました。',
    id: 'topic:Ibu|action: menyuruh/membiarkan makan|relation: anak|object: sayur.',
  },
  '48:0:8': {
    jp: 'topic:先生は|object:留学生を|destination:教室へ|action:来させました。',
    id: 'topic:Guru|action: menyuruh datang|object: mahasiswa asing|destination: ke kelas.',
  },
};

// JSON: sisipkan dengan urutan kunci terurut
const jsonPath = 'data/minna-example-segments.json';
const bank = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as Record<string, { jp: string; id: string }>;
Object.assign(bank, entries);
const sorted: Record<string, { jp: string; id: string }> = {};
for (const key of Object.keys(bank).sort((a, b) => {
  const [a1, a2, a3] = a.split(':').map(Number);
  const [b1, b2, b3] = b.split(':').map(Number);
  return a1 - b1 || a2 - b2 || a3 - b3;
})) {
  sorted[key] = bank[key];
}
fs.writeFileSync(jsonPath, JSON.stringify(sorted, null, 2) + '\n');
console.log('json keys now:', Object.keys(sorted).length);

// TS: sisipkan blok sebelum "48:1:0"
const tsPath = 'lib/minna-example-segments.ts';
let ts = fs.readFileSync(tsPath, 'utf8');
const anchor = '  "48:1:0": {';
if (!ts.includes(anchor)) throw new Error('anchor 48:1:0 not found');
if (ts.includes('"48:0:0"')) {
  console.log('ts already has 48:0 entries, skip');
} else {
  const block = Object.entries(entries)
    .map(([k, v]) => `  ${JSON.stringify(k)}: {\n    "jp": ${JSON.stringify(v.jp)},\n    "id": ${JSON.stringify(v.id)}\n  },`)
    .join('\n') + '\n';
  ts = ts.replace(anchor, block + anchor);
  fs.writeFileSync(tsPath, ts);
  console.log('ts inserted block');
}
