type RawQuestion = Record<string, unknown>;

export interface JLPTTranscript {
  question?: string;
  dialogue?: { speaker: string; jp: string }[];
  spokenQuestion?: string;
  spokenOptions?: string[];
}

// Dipakai route set: buang naskah audio sebelum dikirim ke browser.
export function stripListeningSecrets(question: RawQuestion): RawQuestion {
  const {
    dialogue: _dialogue,
    spokenQuestion: _spokenQuestion,
    spokenOptions: _spokenOptions,
    audioScript: _audioScript,
    ...rest
  } = question;
  void _dialogue;
  void _spokenQuestion;
  void _spokenOptions;
  void _audioScript;
  // Pada Quick Response, field question berisi prompt audionya.
  if (
    rest.responseMode === "audio-only-options" ||
    rest.responseMode === "illustration-audio-options"
  ) {
    rest.question = "";
  }
  return rest;
}

// Dipakai route penilaian: kirim naskah setelah ujian dinilai.
export function buildListeningTranscripts(questions: RawQuestion[]) {
  return Object.fromEntries(
    questions.map((q, index) => [
      String(index),
      {
        question: q.question,
        dialogue: q.dialogue,
        spokenQuestion: q.spokenQuestion,
        spokenOptions: q.spokenOptions,
      } as JLPTTranscript,
    ])
  );
}
