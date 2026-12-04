export interface SentenceGeneratorVocabEntry {
  kanji: string;
  kana: string;
  meaning?: string;
}

export interface SentenceExercise {
  id: string;
  grammarIndex: number;
  prompt: string;
  answer: string;
  answerKana: string;
  acceptedAnswers: string[];
  acceptedKanaAnswers: string[];
}

interface Term {
  word: string;
  kana: string;
  indonesian: string;
  requiresVocabulary?: boolean;
}

// Nama dan subjek ini diambil dari kosakata/contoh yang sudah ada di N5 Bab 1.
const SUBJECTS: Term[] = [
  { word: "私", kana: "わたし", indonesian: "Saya", requiresVocabulary: true },
  { word: "あの人", kana: "あのひと", indonesian: "Orang itu", requiresVocabulary: true },
  { word: "ミラーさん", kana: "みらーさん", indonesian: "Miller" },
  { word: "サントスさん", kana: "さんとすさん", indonesian: "Santos" },
  { word: "ワットさん", kana: "わっとさん", indonesian: "Wat" },
];

// Kata identitas diambil dari bank kosakata N5 Bab 1.
const IDENTITIES: Term[] = [
  { word: "学生", kana: "がくせい", indonesian: "pelajar", requiresVocabulary: true },
  { word: "先生", kana: "せんせい", indonesian: "guru", requiresVocabulary: true },
  { word: "教師", kana: "きょうし", indonesian: "guru", requiresVocabulary: true },
  { word: "会社員", kana: "かいしゃいん", indonesian: "karyawan perusahaan", requiresVocabulary: true },
  { word: "社員", kana: "しゃいん", indonesian: "karyawan", requiresVocabulary: true },
  { word: "銀行員", kana: "ぎんこういん", indonesian: "pegawai bank", requiresVocabulary: true },
  { word: "医者", kana: "いしゃ", indonesian: "dokter", requiresVocabulary: true },
  { word: "研究者", kana: "けんきゅうしゃ", indonesian: "peneliti", requiresVocabulary: true },
];

function existsInVocabulary(word: string, vocabulary: SentenceGeneratorVocabEntry[]): boolean {
  return vocabulary.some((entry) => entry.kanji === word);
}

function availableTerms(
  terms: Term[],
  vocabulary: SentenceGeneratorVocabEntry[],
): Term[] {
  return terms.filter(
    (term) => !term.requiresVocabulary || existsInVocabulary(term.word, vocabulary),
  );
}

function makeExercise(
  grammarIndex: number,
  id: string,
  prompt: string,
  answer: string,
  answerKana: string,
  acceptedAnswers: string[] = [answer],
  acceptedKanaAnswers: string[] = [answerKana],
): SentenceExercise {
  return {
    id,
    grammarIndex,
    prompt,
    answer,
    answerKana,
    acceptedAnswers,
    acceptedKanaAnswers,
  };
}

/**
 * Prototipe generator N5 Bab 1.
 * Mengambil kata dari bank vocab bab tersebut dan menggabungkannya hanya
 * lewat slot yang sudah ditentukan untuk tiap pola grammar.
 */
export function buildN5Bab1ExercisePool(
  grammarIndex: number,
  vocabulary: SentenceGeneratorVocabEntry[],
): SentenceExercise[] {
  const subjects = availableTerms(SUBJECTS, vocabulary);
  const identities = availableTerms(IDENTITIES, vocabulary);
  const exercises: SentenceExercise[] = [];

  if (grammarIndex === 0) {
    for (const subject of subjects) {
      for (const identity of identities) {
        exercises.push(
          makeExercise(
            grammarIndex,
            "n5-b1-g1-" + subject.word + "-" + identity.word,
            subject.indonesian + " adalah " + identity.indonesian + ".",
            subject.word + "は" + identity.word + "です。",
            subject.kana + "は" + identity.kana + "です。",
          ),
        );
      }
    }
  }

  if (grammarIndex === 1) {
    for (const subject of subjects) {
      for (const identity of identities) {
        exercises.push(
          makeExercise(
            grammarIndex,
            "n5-b1-g2-" + subject.word + "-" + identity.word,
            subject.indonesian + " bukan " + identity.indonesian + ".",
            subject.word + "は" + identity.word + "じゃありません。",
            subject.kana + "は" + identity.kana + "じゃありません。",
            [
              subject.word + "は" + identity.word + "じゃありません。",
              subject.word + "は" + identity.word + "ではありません。",
            ],
            [
              subject.kana + "は" + identity.kana + "じゃありません。",
              subject.kana + "は" + identity.kana + "ではありません。",
            ],
          ),
        );
      }
    }
  }

  if (grammarIndex === 2) {
    for (const subject of subjects) {
      for (const identity of identities) {
        exercises.push(
          makeExercise(
            grammarIndex,
            "n5-b1-g3-" + subject.word + "-" + identity.word,
            "Apakah " + (subject.word === "私" ? "saya" : subject.word === "あの人" ? "orang itu" : subject.indonesian) + " " + identity.indonesian + "?",
            subject.word + "は" + identity.word + "ですか。",
            subject.kana + "は" + identity.kana + "ですか。",
          ),
        );
      }
    }
  }

  if (grammarIndex === 3) {
    const affiliations = [
      {
        subject: "ミラーさん",
        subjectKana: "みらーさん",
        organization: "大学",
        organizationKana: "だいがく",
        role: "学生",
        roleKana: "がくせい",
        prompt: "Miller adalah mahasiswa universitas.",
      },
      {
        subject: "ワットさん",
        subjectKana: "わっとさん",
        organization: "大学",
        organizationKana: "だいがく",
        role: "先生",
        roleKana: "せんせい",
        prompt: "Wat adalah dosen di universitas.",
      },
      {
        subject: "サントスさん",
        subjectKana: "さんとすさん",
        organization: "病院",
        organizationKana: "びょういん",
        role: "医者",
        roleKana: "いしゃ",
        prompt: "Santos adalah dokter di rumah sakit.",
      },
      {
        subject: "ミラーさん",
        subjectKana: "みらーさん",
        organization: "大学",
        organizationKana: "だいがく",
        role: "研究者",
        roleKana: "けんきゅうしゃ",
        prompt: "Miller adalah peneliti di universitas.",
      },
    ];

    for (const item of affiliations) {
      if (
        !existsInVocabulary(item.organization, vocabulary) ||
        !existsInVocabulary(item.role, vocabulary)
      ) {
        continue;
      }

      exercises.push(
        makeExercise(
          grammarIndex,
          "n5-b1-g4-" + item.subject + "-" + item.organization + "-" + item.role,
          item.prompt,
          item.subject + "は" + item.organization + "の" + item.role + "です。",
          item.subjectKana + "は" + item.organizationKana + "の" + item.roleKana + "です。",
        ),
      );
    }
  }

  if (grammarIndex === 4) {
    for (const subject of subjects) {
      for (const identity of identities) {
        exercises.push(
          makeExercise(
            grammarIndex,
            "n5-b1-g5-" + subject.word + "-" + identity.word,
            subject.indonesian + " juga " + identity.indonesian + ".",
            subject.word + "も" + identity.word + "です。",
            subject.kana + "も" + identity.kana + "です。",
          ),
        );
      }
    }
  }

  if (grammarIndex === 5) {
    exercises.push(
      makeExercise(
        grammarIndex,
        "n5-b1-g6-self-20",
        "Saya berusia 20 tahun.",
        "私は二十歳です。",
        "わたしははたちです。",
      ),
      makeExercise(
        grammarIndex,
        "n5-b1-g6-younger-sister-10",
        "Adik perempuan saya berusia 10 tahun.",
        "妹は十歳です。",
        "いもうとはじゅっさいです。",
      ),
      makeExercise(
        grammarIndex,
        "n5-b1-g6-miller-20",
        "Miller berusia 20 tahun.",
        "ミラーさんは二十歳です。",
        "みらーさんははたちです。",
      ),
      makeExercise(
        grammarIndex,
        "n5-b1-g6-brother-question",
        "Berapa umur kakak laki-laki Anda?",
        "お兄さんは何歳ですか。",
        "おにいさんはなんさいですか。",
      ),
      makeExercise(
        grammarIndex,
        "n5-b1-g6-that-person-question",
        "Berapa umur orang itu?",
        "あの人は何歳ですか。",
        "あのひとはなんさいですか。",
      ),
    );
  }

  return exercises;
}
