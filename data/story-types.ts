export interface StorySentence {
  speaker: string;
  jp: string;
  romaji: string;
  id: string;
}

export interface StoryDetail {
  id: string;
  level: string;
  title: string;
  speakers: Record<string, string>;
  isNatural: boolean;
  sentences: StorySentence[];
}
