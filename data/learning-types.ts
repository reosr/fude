export interface LearningVocabEntry {
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
  imageQuery?: string;
  imageUrl?: string;
}

export interface LearningExample {
  kanji: string;
  id?: string;
  translation?: string;
}

export interface LearningDialogueTurn {
  speaker: string;
  japanese: string;
  translation: string;
}

export interface LearningGrammarTable {
  title?: string;
  headers?: string[];
  rows?: string[][];
  note?: string;
}

export interface LearningGrammarComparison {
  with: string;
  diff: string;
}

export interface LearningTeachingSection {
  heading: string;
  paragraphs?: string[];
  points?: string[];
  examples?: LearningExample[];
}

export interface LearningChapterIntro {
  paragraphs: string[];
  goals?: string[];
}

export interface LearningChapterConclusion {
  title?: string;
  paragraphs: string[];
  keyPoints?: string[];
}

export interface LearningGrammarEntry {
  level?: string;
  pattern: string;
  displayPattern?: string;
  formula?: string;
  meaning?: string;
  explanation?: string;
  teachingSections?: LearningTeachingSection[];
  examples?: LearningExample[];
  dialogue?: LearningDialogueTurn[];
  nuance?: string;
  memo?: string;
  register?: string;
  compare?: LearningGrammarComparison[];
  mistakes?: string[];
  n3Focus?: string;
  table?: LearningGrammarTable;
  sourceLevel?: string;
  reviewReason?: string;
}

export interface LearningSentencePattern {
  title: string;
  formula: string;
  explanation: string;
  example?: string;
  translation?: string;
  sourcePhrase?: string;
}

export interface LearningVocabLesson {
  title: string;
  explanation: string;
  focusWords: string[];
  collocations: Array<{
    phrase: string;
    meaning: string;
  }>;
  examples: Array<{
    kanji: string;
    translation: string;
  }>;
  sentencePatterns: LearningSentencePattern[];
  usageNotes?: Array<{
    title: string;
    text: string;
  }>;
}

export interface LearningBab {
  bab: number;
  level: string;
  title: string;
  tips?: string;
  learningIntro?: LearningChapterIntro;
  learningConclusion?: LearningChapterConclusion;
  vocabAttribution?: string;
  grammar: LearningGrammarEntry[];
  vocab: LearningVocabEntry[];
  reviewGrammar?: LearningGrammarEntry[];
  vocabLessons?: LearningVocabLesson[];
  sentencePatterns?: LearningSentencePattern[];
  chapterNumber?: number;
}

export type LearningBabMeta = Partial<LearningBab> &
  Pick<LearningBab, "bab" | "level" | "title">;

export type LearningBabData = LearningBabMeta &
  Pick<LearningBab, "grammar" | "vocab">;

export interface GrammarQuizQuestion {
  id: string;
  type: string;
  question: string;
  sentence: string;
  answer: string;
  options: string[];
  explanation: string;
}

export interface GrammarQuizGroup {
  bab: number;
  questions: GrammarQuizQuestion[];
}
