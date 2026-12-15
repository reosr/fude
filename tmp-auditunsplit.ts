import { getMinnaGrammarVisual } from './lib/grammar-visuals.ts';
import fs from 'node:fs';

function stripRuby(text: string): string {
  return text.replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, '').replace(/<[^>]+>/g, '');
}
function bunsetsuEstimate(plain: string): number {
  // Perkiraan jumlah frasa: partikel sebatas dipakai + akhiran verba/kopula
  const particles = (plain.match(/は|が|を|に|へ|で|と|も|から|まで|より|ほど|だけ|しか/g) ?? []).length;
  const endings = (plain.match(/ます|ました|ません|です|でした|ください|たいです|よう|ね|よ(?=[。、！？!?]*$)/g) ?? []).length;
  return Math.max(particles, endings) + endings;
}

const files = ['1-to-10', '11-to-20', '21-to-30', '31-to-40', '41-to-50'];
const bad = new Map<string, string[]>();
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(`data/bab-chunk-${f}.json`, 'utf8'));
  for (const bab of arr) {
    for (let i = 0; i < (bab.grammar?.length ?? 0); i++) {
      const g = bab.grammar[i];
      const v = getMinnaGrammarVisual(bab.bab, i, g.examples ?? [], g.pattern ?? '', g.formula ?? '');
      let list: string[] = [];
      (v?.examples ?? []).forEach((ex, exIdx) => {
        const segs = ex.japanese ?? [];
        const plain = stripRuby(segs.map((s) => s.text).join('')).trim();
        if (!plain) return;
        const est = bunsetsuEstimate(plain);
        // Kalimat panjang (>=4 frasa perkiraan) tapi hanya <=2 chip = fallback kasar
        if (segs.length <= 2 && est >= 4 && plain.length >= 12) {
          list.push(`${exIdx}: [${segs.map((s) => s.role + ':' + stripRuby(s.text)).join(' | ')}] (${plain})`);
        }
        // Segmen pertama sangat panjang dan memuat banyak partikel (frasa menggumpal)
        const first = segs[0] ? stripRuby(segs[0].text).trim() : '';
        const firstParticles = (first.match(/は|が|を|に|へ|で|と|も/g) ?? []).length;
        if (segs.length >= 3 && firstParticles >= 3 && first.length >= 12) {
          list.push(`${exIdx}: [seg1 panjang] ${first} || chips=${segs.length} (${plain})`);
        }
      });
      if (list.length) bad.set(`${bab.bab}:${i}`, list);
    }
  }
}
console.log('patterns affected:', bad.size);
for (const [k, v] of [...bad.entries()].slice(0, 45)) {
  console.log(`\n${k} (${v.length} contoh):`);
  for (const s of v.slice(0, 3)) console.log('  ', s.slice(0, 190));
}
