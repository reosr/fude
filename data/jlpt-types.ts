export type JLPTSectionId = "vocab" | "grammar" | "reading" | "listening";

export interface JLPTQuestionData {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  type?: "sentence-composition";
  correctOrder?: number[];
  starPosition?: number;
  passage?: string;
  audioUrl?: string;
  dialogue?: { speaker: string; jp: string }[];
  itemType?: string;
  mondai?: string;
  instruction?: string;
  listeningPart?: 1 | 2 | 3 | 4;
  responseMode?: "printed-options" | "illustration-audio-options" | "audio-only-options";
  spokenQuestion?: string;
  spokenOptions?: string[];
  illustration?: { id?: string; description: string; asset: string };
}

export type JLPTSections = Partial<Record<JLPTSectionId, JLPTQuestionData[]>>;
export type JLPTSectionCounts = Partial<Record<JLPTSectionId, number>>;

export interface JLPTSetSummary {
  id: string;
  title: string;
  sectionCounts: JLPTSectionCounts;
}

export interface JLPTLevelIndex {
  level: string;
  sets: JLPTSetSummary[];
}

export interface JLPTSetData {
  id: string;
  title: string;
  level?: string;
  sections?: JLPTSections;
}

export interface JLPTLevelData {
  level: string;
  sets: JLPTSetData[];
}

export interface SavedJLPTResult {
  answers?: Partial<Record<JLPTSectionId, Record<number, number>>>;
  isFinished?: boolean;
  isPerfect?: boolean;
  completedOnce?: boolean;
  scorePercent?: number;
}
