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
  /** Nomor bab materi yang dicakup (Minna 1–50 atau N3 Bunpou/kosakata 1–41). */
  babs?: number[];
  /** Daftar pola kalimat yang muncul di cerita. */
  patterns?: string[];
  /** Seri cerita, misalnya "Rina di Tokyo". */
  series?: string;
}
