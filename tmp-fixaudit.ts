import fs from 'node:fs';
// Fix the one <3-tile entry: split 休みだった into 休み|だった.
const bankPath = 'data/sentence-practice.json';
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as Record<string, { jp: string; id: string }[]>;
for (const e of bank['20:4'] ?? []) {
  if (e.jp === 'time:昨日は|predicate:休みだった|qmark:？') {
    e.jp = 'time:昨日は|predicate:休み|predicate:だった|qmark:？';
    console.log('patched 20:4 entry');
  }
}
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1) + '\n');

// Add readings for remaining empty-romaji tiles.
const readPath = 'data/japanese-reading-index.json';
const d = JSON.parse(fs.readFileSync(readPath, 'utf8')) as Record<string, string>;
const add: Record<string, string> = {
  '寒': 'さむ',
  '立': 'た',
  '休': 'やす',
  'ご不明な': 'ごふめいな',
  '点が': 'てんが',
  'ご説明': 'ごせつめい',
  '大学生': 'だいがくせい',
  '止めないでください': 'とめないでください',
  '遊ばせました': 'あそばせました',
  '習わせています': 'ならわせています',
  '飲まれます': 'のまれます',
  '読まれました': 'よまれました',
};
let n = 0;
for (const [k, v] of Object.entries(add)) {
  if (d[k] !== v) { console.log(k, d[k] ?? '(new)', '->', v); d[k] = v; n++; }
}
fs.writeFileSync(readPath, JSON.stringify(d, null, 2) + '\n');
console.log('readings added:', n);
