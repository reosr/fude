import type { GrammarPatternVisual } from "@/components/GrammarPatternDisplay";

const s = (text: string, role?: GrammarPatternVisual["formulaSegments"] extends (infer T)[] | undefined ? T extends { role?: infer R } ? R : never : never) => ({
  text,
  ...(role ? { role } : {}),
});

const example = (
  japanese: { text: string; role?: "topic" | "predicate" | "action" | "object" | "destination" | "location" | "method" | "time" | "quantity" | "relation" | "question" | "modifier" }[],
  translation: { text: string; role?: "topic" | "predicate" | "action" | "object" | "destination" | "location" | "method" | "time" | "quantity" | "relation" | "question" | "modifier" }[],
) => ({ japanese, translation });

const TOPIC_NOTE = {
  role: "topic" as const,
  title: "Ungu — Penanda topik",
  text: "Partikel は digunakan sebagai penanda topik. Kata atau frasa sebelum は menunjukkan siapa atau apa yang sedang dibicarakan dalam kalimat.",
};

const PREDICATE_NOTE = {
  role: "predicate" as const,
  title: "Hijau — Informasi tentang topik",
  text: "Bagian ini memberikan informasi tentang topik. Pada pola ini, kata benda menjelaskan identitas atau status, sedangkan です membuat pernyataannya terdengar sopan.",
};

export const MINNA_GRAMMAR_VISUALS: Record<string, GrammarPatternVisual> = {
  "1:0": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas, profesi, negara, atau status]", "predicate"),
      s(" + "),
      s("です。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "私", role: "topic" },
          { text: "は", role: "topic" },
          { text: "学生", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " pelajar.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " adalah karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "サントスさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "ブラジル人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos", role: "topic" },
          { text: " adalah orang Brasil.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Hijau — Identitas atau keterangan",
        text: "学生 (がくせい = pelajar), 会社員 (かいしゃいん = karyawan perusahaan), dan ブラジル人 (ブラジルじん = orang Brasil) adalah informasi tentang topik.",
      },
    ],
  },
  "1:1": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas yang disangkal]", "predicate"),
      s(" + "),
      s("じゃありません。／ではありません。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "私", role: "topic" },
          { text: "は", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "じゃありません。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bukan guru.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "医者", role: "predicate" },
          { text: "ではありません。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " bukan dokter.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Hijau — Identitas yang disangkal",
        text: "Bagian hijau adalah identitas yang dinyatakan tidak benar. じゃありません dan ではありません sama-sama bentuk negatif sopan; ではありません terasa lebih formal.",
      },
    ],
  },
  "1:2": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas yang ditanyakan]", "predicate"),
      s(" + "),
      s("です", "predicate"),
      s(" + "),
      s("か。", "question"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah Miller", role: "topic" },
          { text: " karyawan perusahaan?", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "はい、そうです。", role: "predicate" },
        ],
        [
          { text: "Ya, benar.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "いいえ、", role: "question" },
          { text: "会社員", role: "predicate" },
          { text: "じゃありません。", role: "predicate" },
        ],
        [
          { text: "Tidak, ", role: "question" },
          { text: "Miller bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      PREDICATE_NOTE,
      {
        role: "question",
        title: "Jingga — Penanda pertanyaan",
        text: "Partikel か di akhir kalimat mengubah pernyataan sopan menjadi pertanyaan. Urutan bagian kalimat tetap sama.",
      },
    ],
  },
  "1:3": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[lembaga atau kelompok]", "relation"),
      s(" + "),
      s("の", "relation"),
      s(" + "),
      s("[jabatan atau status]", "relation"),
      s(" + "),
      s("です。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "IMC", role: "relation" },
          { text: "の", role: "relation" },
          { text: "社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " adalah karyawan IMC.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "ワットさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "大学", role: "relation" },
          { text: "の", role: "relation" },
          { text: "先生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Wat", role: "topic" },
          { text: " adalah dosen di universitas.", role: "relation" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "relation",
        title: "Merah muda — Hubungan atau afiliasi",
        text: "の menghubungkan dua kata benda. Di sini, IMC atau 大学 (だいがく = universitas) adalah lembaganya, sedangkan 社員 (しゃいん = karyawan) atau 先生 (せんせい = pengajar) menjelaskan status orang tersebut.",
      },
    ],
  },
  "1:4": {
    formulaSegments: [
      s("[Topik pertama]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[keterangan]", "predicate"),
      s(" + です。  "),
      s("[Topik kedua]", "topic"),
      s(" + "),
      s("も", "topic"),
      s(" + "),
      s("[keterangan yang sama]", "predicate"),
      s(" + です。"),
    ],
    examples: [
      example(
        [
          { text: "サントスさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " ミラーさん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos", role: "topic" },
          { text: " adalah karyawan perusahaan. ", role: "predicate" },
          { text: "Miller", role: "topic" },
          { text: " juga karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "私", role: "topic" },
          { text: "も", role: "topic" },
          { text: "インドネシア人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " juga orang Indonesia.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "topic",
        title: "Ungu — も berarti juga",
        text: "Partikel も menggantikan は ketika topik kedua memiliki keterangan yang sama dengan topik sebelumnya. Jangan menulis はも sekaligus.",
      },
    ],
  },
  "1:5": {
    formulaSegments: [
      s("[Orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[angka umur]", "quantity"),
      s(" + "),
      s("歳", "quantity"),
      s(" + "),
      s("です。", "predicate"),
      s("  /  "),
      s("[Orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("何歳", "question"),
      s(" + "),
      s("ですか。", "question"),
    ],
    examples: [
      example(
        [
          { text: "妹", role: "topic" },
          { text: "は", role: "topic" },
          { text: "十歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Adik perempuan saya", role: "topic" },
          { text: " berumur sepuluh tahun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "お兄さん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "何歳", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa umur kakak laki-laki Anda?", role: "question" },
        ],
      ),
      example(
        [
          { text: "二十歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Berumur dua puluh tahun.", role: "quantity" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "quantity",
        title: "Kuning — Usia atau jumlah",
        text: "Angka dan 歳 (さい) menunjukkan umur. Beberapa angka memiliki bacaan khusus, misalnya 1歳 (いっさい), 8歳 (はっさい), dan 20歳 (はたち).",
      },
      {
        role: "question",
        title: "Jingga — Menanyakan umur",
        text: "何歳 (なんさい) berarti berapa umur. おいくつですか adalah pilihan yang lebih halus saat bertanya dengan sopan.",
      },
    ],
  },
};

export const IRODORI_STARTER_2_VISUAL: GrammarPatternVisual = {
  formulaSegments: [
    { text: "[Benda yang ditunjuk]", role: "topic" },
    { text: " + " },
    { text: "は", role: "topic" },
    { text: " + " },
    { text: "[bahasa yang digunakan]", role: "method" },
    { text: " + " },
    { text: "で", role: "method" },
    { text: " + " },
    { text: "何と", role: "question" },
    { text: " + " },
    { text: "言いますか。", role: "action" },
  ],
  examples: [
    {
      japanese: [
        { text: "これ", role: "topic" },
        { text: "は", role: "topic" },
        { text: "日本語", role: "method" },
        { text: "で", role: "method" },
        { text: "何と", role: "question" },
        { text: "言いますか？", role: "action" },
      ],
      translation: [
        { text: "Ini", role: "topic" },
        { text: " dalam bahasa Jepang", role: "method" },
        { text: " disebut", role: "action" },
        { text: " apa?", role: "question" },
      ],
    },
  ],
  explanations: [
    {
      role: "topic",
      title: "Ungu — Penanda topik",
      text: "Partikel は menunjukkan bahwa これ (ini), yaitu benda yang sedang ditunjuk, menjadi topik pembicaraan.",
    },
    {
      role: "method",
      title: "Biru — Bahasa atau cara yang digunakan",
      text: "日本語 (にほんご = bahasa Jepang) + で menunjukkan bahasa yang dipakai untuk menyebut sesuatu. Dalam pola ini, で berfungsi sebagai penanda cara atau sarana.",
    },
    {
      role: "question",
      title: "Jingga — Kata tanya",
      text: "何と (なんと) menanyakan kata atau ungkapan apa yang digunakan.",
    },
    {
      role: "action",
      title: "Hijau — Kegiatan mengatakan",
      text: "言いますか (いいますか) berasal dari kata kerja 言う (いう = mengatakan) dalam bentuk sopan untuk bertanya.",
    },
  ],
};
