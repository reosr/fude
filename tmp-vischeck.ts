import { getMinnaGrammarVisual } from './lib/grammar-visuals';

const visual = getMinnaGrammarVisual(28, 0, [], 'Vます-stem + ながら — Sambil melakukan X');
console.log('sentenceBuild steps:', visual?.sentenceBuild?.steps?.length ?? 0);
console.log('examples:', visual?.examples?.length ?? 0);
if (visual?.sentenceBuild?.steps?.length) {
  console.log('step formula segments:');
  for (const step of visual.sentenceBuild.steps) {
    console.log(' -', step.label, '=>', (step.formulaSegments ?? []).map((s) => s.text).join(''));
  }
}
if (visual?.examples?.length) {
  console.log('first examples:');
  for (const ex of visual.examples.slice(0, 6)) {
    console.log(' *', (ex.japanese ?? []).map((s) => s.text).join(''));
  }
}
