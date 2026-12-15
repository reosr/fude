import fs from 'node:fs';
const bankPath = 'data/sentence-practice.json';
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as Record<string, { jp: string; id: string; distractors?: string[] }[]>;
const KNOWN = ['topic', 'subject', 'object', 'predicate', 'action', 'modifier', 'relation', 'destination', 'location', 'method', 'time', 'quantity', 'question', 'qmark', 'polite', 'reason', 'complement'];
function parseJp(jp: string): { text: string; role?: string }[] {
  return jp.split('|').map((part) => {
    const colon = part.indexOf(':');
    const maybeRole = colon > 0 ? part.slice(0, colon) : '';
    return maybeRole && KNOWN.includes(maybeRole) ? { text: part.slice(colon + 1), role: maybeRole } : { text: part };
  }).filter((s) => s.text.trim());
}
function stripRuby(text: string): string {
  return text.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '').replace(/<[^>]+>/g, '').trim();
}
function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededShuffle<T>(items: T[], seed: number): T[] {
  const result = [...items];
  let state = seed || 1;
  const next = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

let touched = 0;
for (const [key, items] of Object.entries(bank)) {
  const bab = Number(key.split(':')[0]);
  if (bab < 21) continue;
  const poolTexts = [...new Set(items.flatMap((e) => parseJp(e.jp).map((s) => s.text.trim()).filter((t) => stripRuby(t).length >= 2)))];
  for (const e of items) {
    const own = new Set(parseJp(e.jp).map((s) => s.text.trim()));
    const candidates = seededShuffle(poolTexts.filter((t) => !own.has(t)), hashSeed(e.jp));
    const distractors = candidates.slice(0, 2);
    if (distractors.length) {
      e.distractors = distractors;
      touched++;
    }
  }
}
fs.writeFileSync(bankPath, JSON.stringify(bank, null, 1) + '\n');
console.log('entries with distractors:', touched);
