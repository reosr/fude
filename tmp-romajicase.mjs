import { romanizeJapaneseSource } from './lib/japanese-romaji';
import { formatGrammarNotation, addRubyFromReadingIndex, addRubyFromParentheticalReadings } from './lib/japanese-text';

function romanize(value) {
  const html = addRubyFromReadingIndex(addRubyFromParentheticalReadings(formatGrammarNotation(value.trim())));
  const parts = html.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [html];
  let surface = '';
  const rubySpans = [];
  for (const part of parts) {
    if (/^<ruby\b/u.test(part)) {
      const base = part.match(/^<ruby\b[^>]*>([\s\S]*?)(?=<rt\b|<\/ruby>)/iu)?.[1]?.replace(/<[^>]+>/gu, '') ?? '';
      const reading = part.match(/<rt\b[^>]*>([\s\S]*?)<\/rt>/iu)?.[1]?.replace(/<[^>]+>/gu, '') ?? '';
      const start = surface.length;
      surface += base;
      if (base && reading) rubySpans.push({ start, end: surface.length, reading });
      continue;
    }
    if (/^<br\b/u.test(part)) { surface += ' '; continue; }
    if (/^<[^>]+>$/u.test(part)) continue;
    surface += part.replace(/&nbsp;/giu, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  }
  return romanizeJapaneseSource({ surface, rubySpans: rubySpans.length ? rubySpans : undefined });
}

const cases = [
  '来る', '来ます', '来ました', '来ません', '来ませんでした', '来なかった',
  '来なくて', '来なくても', '来なくてもいいです', '来なければ', '来なければならない',
  '来なさい', '来ない', '来て', '来た', '来られる', '来させられる', '来よう', '来よう。',
  '来そう', '来ないと', '来たい', '来たら', '来れば', '来ろ', '来ますか', '来ます。',
  '寝る', '寝ます', '寝ました', '寝ません', '寝ませんでした', '寝なかった',
  '寝なくて', '寝なくても', '寝なくてもいいです', '寝なければ', '寝なければならない',
  '寝なさい', '寝ない', '寝て', '寝た', '寝られる', '寝させられる', '寝よう', '寝よう。',
  '寝そう', '寝ないと', '寝たい', '寝たら', '寝れば', '寝ろ', '寝ますか', '寝ます。',
  '来なくてもいいです。', '寝ないでください。', '来てください。', '寝てください。',
  '来ました。', '寝ました。', '来なかったんです。', '寝なかったんです。', '来ます。', '寝ます。',
];
for (const c of cases) {
  const r = romanize(c);
  console.log(c, '=>', r === null ? 'NULL' : r);
}
