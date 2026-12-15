import fs from 'node:fs';
const bankPath = 'data/sentence-practice.json';
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as Record<string, { jp: string; id: string; distractors?: string[] }[]>;
const KNOWN = ['topic', 'subject', 'object', 'predicate', 'action', 'modifier', 'relation', 'destination', 'location', 'method', 'time', 'quantity', 'question', 'qmark', 'polite', 'reason', 'complement'];
function parseJp(jp: string): { text: string; role?: string }[] {
  return jp.split('|').map((part) => {
    const colon = part.indexOf(':');
    const maybeRole = colon > 0 ? part.slice(0, colon) : '';
    return maybeRole && KNOWN.includes(maybeRole) ? { text: part.slice(colon + 1), role: maybeRole } : { text: part };
  });
}
function stripRuby(text: string): string {
  return text.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '').replace(/<[^>]+>/g, '');
}
let merged = 0;
for (const e of bank['43:2'] ?? []) {
  const segs = parseJp(e.jp);
  const out: { text: string; role?: string }[] = [];
  for (const seg of segs) {
    const plain = stripRuby(seg.text);
    if (seg.role === 'destination' && /^来(ます|ました|て)/u.test(plain) && out.length) {
      out[out.length - 1] = { ...out[out.length - 1], text: out[out.length - 1].text + seg.text };
      merged++;
      continue;
    }
    out.push(seg);
  }
  e.jp = out.map((s) => (s.role ? `${s.role}:${s.text}` : s.text)).join('|');
}
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1) + '\n');
console.log('bank 43:2 merged segments:', merged);
for (const e of bank['43:2'] ?? []) console.log(e.jp);
