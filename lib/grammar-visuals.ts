import type { GrammarColorSegment, GrammarPatternVisual, GrammarRole } from "@/components/GrammarPatternDisplay";

const s = (text: string, role?: GrammarRole): GrammarColorSegment => ({
  text,
  ...(role ? { role } : {}),
});

const example = (
  japanese: GrammarColorSegment[],
  translation: GrammarColorSegment[],
) => ({ japanese, translation });

const TOPIC_NOTE = {
  role: "topic" as const,
  title: "Ungu — Penanda topik",
  text: "Partikel は digunakan sebagai penanda topik. Kata atau frasa sebelum は menunjukkan siapa atau apa yang sedang dibicarakan dalam kalimat.",
};

const PREDICATE_NOTE = {
  role: "predicate" as const,
  title: "Kuning — Informasi tentang topik",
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
          { text: "私は", role: "topic" },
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
          { text: "ミラーさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller adalah", role: "topic" },
          { text: " karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "サントスさんは", role: "topic" },
          { text: "ブラジル人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos adalah", role: "topic" },
          { text: " orang Brasil.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "田中さんは", role: "topic" },
          { text: "医者です。", role: "predicate" },
        ],
        [
          { text: "Tanaka adalah", role: "topic" },
          { text: " dokter.", role: "predicate" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Kuning — Identitas atau keterangan",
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
          { text: "私は", role: "topic" },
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
          { text: "ミラーさんは", role: "topic" },
          { text: "医者", role: "predicate" },
          { text: "ではありません。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " bukan dokter.", role: "predicate" },
        ],
      ),
      example([{"text":"サントスさんは","role":"topic"},{"text":"医者","role":"predicate"},{"text":"じゃありません。","role":"predicate"}], [{"text":"Santos","role":"topic"},{"text":" bukan dokter.","role":"predicate"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "会社員じゃありません。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Kuning — Identitas yang disangkal",
        text: "Bagian kuning adalah identitas yang dinyatakan tidak benar. じゃありません dan ではありません sama-sama bentuk negatif sopan; ではありません terasa lebih formal.",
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
      s("ですか。", "qmark"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah ", role: "question" },
          { text: "Miller", role: "topic" },
          { text: " karyawan perusahaan", role: "predicate" },
          { text: "?", role: "question" },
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
          { text: "Miller", role: "topic" },
          { text: " bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "山田さんは", role: "topic" },
          { text: "学生です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah ", role: "question" },
          { text: "Yamada", role: "topic" },
          { text: " pelajar?", role: "question" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      PREDICATE_NOTE,
      {
        role: "question",
        title: "Oranye — Penanda pertanyaan",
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
      s("[jabatan atau status]", "relation"), s(" + "), s("です", "polite"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "IMCの社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller adalah", role: "topic" },
          { text: " karyawan IMC.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "ワットさんは", role: "topic" },
          { text: "大学の先生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Wat adalah", role: "topic" },
          { text: " dosen di universitas.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "私は", role: "topic" },
          { text: "東京大学の学生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " mahasiswa Universitas Tokyo.", role: "relation" },
        ],
      ),
          example(
        [
          { text: "木村さんは", role: "topic" },
          { text: "銀行の社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kimura adalah", role: "topic" },
          { text: " karyawan bank.", role: "relation" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "relation",
        title: "Magenta — Hubungan atau afiliasi",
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
          { text: "サントスさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " ミラーさん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos adalah", role: "topic" },
          { text: " karyawan perusahaan. ", role: "predicate" },
          { text: "Miller juga", role: "topic" },
          { text: " karyawan perusahaan.", role: "predicate" },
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
          { text: "Saya juga", role: "topic" },
          { text: " orang Indonesia.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "山田さんは", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " 木村さん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Yamada adalah", role: "topic" },
          { text: " guru. ", role: "predicate" },
          { text: "Kimura juga", role: "topic" },
          { text: " guru.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "木村さんも", role: "topic" },
          { text: "日本人です。", role: "predicate" },
        ],
        [
          { text: "Kimura juga", role: "topic" },
          { text: " orang Jepang.", role: "predicate" },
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
          { text: "妹は", role: "topic" },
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
          { text: "お兄さんは", role: "topic" },
          { text: "何歳", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa umur ", role: "question" },
          { text: "kakak laki-laki Anda?", role: "topic" },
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
          example(
        [
          { text: "田中さんは", role: "topic" },
          { text: "二十五歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Tanaka", role: "topic" },
          { text: " berumur 25 tahun.", role: "quantity" },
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
        title: "Oranye — Menanyakan umur",
        text: "何歳 (なんさい) berarti berapa umur. おいくつですか adalah pilihan yang lebih halus saat bertanya dengan sopan.",
      },
    ],
  },
  "2:0": {
    formulaSegments: [
      s("[Benda yang ditunjuk]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[nama benda]", "predicate"), s(" + "), s("です。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "それは", role: "topic" },
          { text: "田中さんの傘", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " payung milik Tanaka.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "あれは", role: "topic" },
          { text: "学校", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Itu di sana adalah", role: "topic" },
          { text: " sekolah.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "鞄です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " tas.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "2:1": {
    formulaSegments: [
      s("[Benda/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[pilihan pertama]", "predicate"), s(" + "), s("ですか", "question"),
      s("、"), s("[pilihan kedua]", "predicate"), s(" + "), s("ですか。", "question"),
    ],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "ですか", role: "question" },
          { text: "、雑誌", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku atau majalah", role: "predicate" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "本", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Buku.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "ですか", role: "question" },
          { text: "、新聞", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku atau koran", role: "predicate" },
          { text: "?", role: "question" },
        ],
      ),
          example(
        [
          { text: "それは", role: "topic" },
          { text: "辞書", role: "predicate" },
          { text: "ですか、", role: "question" },
          { text: "ノート", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " kamus atau buku catatan?", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question", title:"Oranye — Penanda pertanyaan",
      text:"ですか digunakan untuk menanyakan pilihan. Partikel か berada di akhir setiap pilihan yang ditanyakan.",
    }],
  },
  "2:2": {
    formulaSegments: [
      s("[Isi/bidang + の + benda yang diterangkan]", "predicate"),
    ],
    examples: [
      example([{text:"これは",role:"topic"},{text:"日本語の本です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" buku bahasa Jepang.",role:"predicate"}]),
      example([{text:"あれは",role:"topic"},{text:"自動車の雑誌です。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" majalah tentang mobil.",role:"predicate"}]),
      example([{"text":"これは","role":"topic"},{"text":"料理の本です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" buku tentang masakan.","role":"predicate"}]),
          example(
        [
          { text: "あれは", role: "topic" },
          { text: "英語の辞書です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " kamus bahasa Inggris.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Frasa benda",
      text:"Gabungan kata benda + の + kata benda dipahami sebagai satu frasa. Misalnya 日本語の本 berarti buku bahasa Jepang; seluruh frasa itu menggunakan satu warna.",
    }],
  },
  "2:3": {
    formulaSegments: [
      s("[Pemilik + の + benda milik pemilik]", "predicate"),
    ],
    examples: [
      example([{text:"これは",role:"topic"},{text:"私の辞書です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" kamus saya.",role:"predicate"}]),
      example([{text:"それは",role:"topic"},{text:"誰の傘ですか。",role:"question"}],[{text:"Itu",role:"topic"},{text:" payung milik siapa?",role:"question"}]),
      example([{"text":"これは","role":"topic"},{"text":"母の時計です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" jam milik ibu saya.","role":"predicate"}]),
          example(
        [
          { text: "あれは", role: "topic" },
          { text: "山田さんの自転車です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " sepeda milik Yamada.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Frasa kepemilikan",
      text:"Pemilik + の + benda membentuk satu frasa kepemilikan. Misalnya 私の辞書 berarti kamus saya; seluruh frasa itu menggunakan satu warna.",
    }],
  },
  "2:4": {
    formulaSegments: [
      s("[Benda/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[pemilik + の]", "predicate"), s(" + です。", "predicate"),
    ],
    examples: [
      example([{text:"この本は",role:"topic"},{text:"私のです。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その時計は",role:"topic"},{text:"田中さんのです。",role:"predicate"}],[{text:"Jam itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
      example([{"text":"その傘は","role":"topic"},{"text":"ミラーさんのです。","role":"predicate"}], [{"text":"Payung itu","role":"topic"},{"text":" milik Miller.","role":"predicate"}]),
          example(
        [
          { text: "この辞書は", role: "topic" },
          { text: "田中さんのです。", role: "predicate" },
        ],
        [
          { text: "Kamus ini", role: "topic" },
          { text: " milik Tanaka.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Ungkapan kepemilikan",
      text:"私のです berarti milik saya. Pemilik + の + です merupakan satu ungkapan kepemilikan; kata bendanya dapat dihilangkan jika sudah diketahui dari percakapan.",
    }],
  },
  "2:5": {
    formulaSegments: [
      s("[この／その／あの]", "modifier"), s(" + "), s("[kata benda]", "topic"),
      s(" + は", "topic"), s(" + "), s("[pemilik + の]", "predicate"), s(" + です。", "predicate"),
    ],
    examples: [
      example([{text:"この本は",role:"topic"},{text:"私のです。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その鞄は",role:"topic"},{text:"誰のですか。",role:"question"}],[{text:"Tas itu",role:"topic"},{text:" milik siapa?",role:"question"}]),
      example([{text:"あの時計は",role:"topic"},{text:"田中さんのです。",role:"predicate"}],[{text:"Jam yang di sana itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
          example(
        [
          { text: "あの本は", role: "topic" },
          { text: "先生のです。", role: "predicate" },
        ],
        [
          { text: "Buku yang di sana itu", role: "topic" },
          { text: " milik guru.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"modifier", title:"Jingga bata — Kata penunjuk",
      text:"この, その, dan あの harus langsung diikuti kata benda. Setelah kata benda itu, は menandai topik kalimat.",
    }],
  },
  "3:0": {
    formulaSegments: [s("ここ", "topic"), s(" + "), s("は", "topic"), s(" + "), s("[nama tempat]", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"ここは",role:"topic"},{text:"教室",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sini",role:"topic"},{text:" ruang kelas.",role:"predicate"}]),
      example([{text:"そこは",role:"topic"},{text:"食堂",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di situ",role:"topic"},{text:" kantin.",role:"predicate"}]),
      example([{text:"あそこは",role:"topic"},{text:"図書館",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sana",role:"topic"},{text:" perpustakaan.",role:"predicate"}]),
          example(
        [
          { text: "ここは", role: "topic" },
          { text: "日本語の教室です。", role: "predicate" },
        ],
        [
          { text: "Di sini", role: "topic" },
          { text: " ruang kelas bahasa Jepang.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "3:1": {
    formulaSegments: [s("[Tempat/benda/orang]", "topic"), s(" + は", "topic"), s(" + "), s("ここ／そこ／あそこ", "location"), s(" + です。", "predicate")],
    examples: [
      example(
        [
          { text: "トイレは", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toilet", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "銀行は", role: "topic" },
          { text: "どこ", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Di mana", role: "question" },
          { text: " bank?", role: "topic" },
        ],
      ),
      example(
        [
          { text: "郵便局は", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor pos", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
          example(
        [
          { text: "エレベーターは", role: "topic" },
          { text: "どこですか。", role: "question" },
        ],
        [
          { text: "Di mana", role: "question" },
          { text: " lift?", role: "topic" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk lokasi",
      text:"ここ, そこ, dan あそこ menunjukkan lokasi. Pilihannya bergantung pada jarak tempat dari pembicara dan lawan bicara.",
    }],
  },
  "3:2": {
    formulaSegments: [s("[Benda/orang]", "topic"), s(" + は", "topic"), s(" + "), s("[nama tempat/lantai]", "location"), s(" + です。", "predicate")],
    examples: [
      example(
        [
          { text: "電話は", role: "topic" },
          { text: "二階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Telepon", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di lantai dua.", role: "location" },
        ],
      ),
      example(
        [
          { text: "事務所は", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "エレベーターは", role: "topic" },
          { text: "三階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Lift", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di lantai tiga.", role: "location" },
        ],
      ),
          example(
        [
          { text: "事務所は", role: "topic" },
          { text: "二階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor", role: "topic" },
          { text: " ada di lantai dua.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Keterangan lokasi",
      text:"Bagian berwarna toska menunjukkan tempat benda atau orang berada.",
    }],
  },
  "3:3": {
    formulaSegments: [s("[Tempat/orang/barang]", "topic"), s(" + は", "topic"), s(" + "), s("こちら／そちら／あちら", "location"), s(" + です。", "predicate")],
    examples: [
      example(
        [
          { text: "受付は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Resepsionis", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
      example(
        [
          { text: "お手洗いは", role: "topic" },
          { text: "あちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toilet", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "出口は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Pintu keluar", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
          example(
        [
          { text: "銀行は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Bank", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk tempat yang sopan",
      text:"こちら, そちら, dan あちら menunjukkan arah atau tempat dengan cara yang lebih sopan daripada ここ, そこ, dan あそこ.",
    }],
  },
  "3:4": {
    formulaSegments: [s("[Benda]", "topic"), s(" + は", "topic"), s(" + どこの + [benda yang ditanyakan]", "question"), s(" + ですか。", "question")],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "どこの時計", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Jam ini", role: "topic" },
          { text: " berasal dari negara mana?", role: "question" },
        ],
      ),
      example(
        [
          { text: "日本の", role: "relation" },
          { text: "時計", role: "subject" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jam", role: "subject" },
          { text: " Jepang.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "この車は", role: "topic" },
          { text: "どこの車", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Mobil ini", role: "topic" },
          { text: " buatan negara mana?", role: "question" },
        ],
      ),
          example(
        [
          { text: "あのカメラは", role: "topic" },
          { text: "どこのカメラですか。", role: "question" },
        ],
        [
          { text: "Kamera itu", role: "topic" },
          { text: " buatan negara mana?", role: "question" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Kata tanya",
      text:"どこの menanyakan negara atau perusahaan asal suatu benda.",
    }],
  },
  "3:5": {
    formulaSegments: [s("[Negara/tempat asal + の + produk/benda]", "predicate")],
    examples: [
      example([{text:"これは",role:"topic"},{text:"日本の車です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" mobil Jepang.",role:"predicate"}]),
      example([{text:"あれは",role:"topic"},{text:"韓国のカメラです。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" kamera Korea.",role:"predicate"}]),
      example([{"text":"これは","role":"topic"},{"text":"イタリアの靴です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" sepatu dari Italia.","role":"predicate"}]),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "中国の時計です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " jam buatan Tiongkok.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"predicate", title:"Predikat — Frasa asal benda",
      text:"Negara/tempat asal + の + benda membentuk satu frasa, misalnya 日本の車 berarti mobil Jepang. Seluruh frasa itu diberi satu warna.",
    }],
  },
  "3:6": {
    formulaSegments: [s("[Barang]", "topic"), s(" + は", "topic"), s(" + いくら", "question"), s(" + ですか。", "question")],
    examples: [
      example(
        [
          { text: "この辞書は", role: "topic" },
          { text: "いくら", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa harga", role: "question" },
          { text: " kamus ini?", role: "topic" },
        ],
      ),
      example(
        [
          { text: "三千円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Harganya", role: "predicate" },
          { text: " 3.000 yen.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "その時計は", role: "topic" },
          { text: "二万円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jam itu", role: "topic" },
          { text: " harganya", role: "predicate" },
          { text: " 20.000 yen.", role: "quantity" },
        ],
      ),
          example(
        [
          { text: "この傘は", role: "topic" },
          { text: "五千円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Payung ini", role: "topic" },
          { text: " harganya 5.000 yen.", role: "quantity" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Pertanyaan harga",
      text:"いくら menanyakan harga suatu barang.",
    }, {
      role:"quantity", title:"Kuning — Jumlah uang",
      text:"Angka yang diikuti 円 (えん) menunjukkan harga dalam yen.",
    }],
  },
  "5:0": {
    formulaSegments: [s("[Tempat tujuan]", "destination"), s(" + "), s("へ", "destination"), s(" + "), s("行きます／来ます／帰ります", "action")],
    examples: [
      example(
        [
          { text: "毎日", role: "time" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Setiap hari", role: "time" },
          { text: " saya pergi", role: "action" },
          { text: " ke sekolah.", role: "destination" },
        ],
      ),
      example(
        [
          { text: "去年", role: "time" },
          { text: "日本", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "来ました。", role: "action" },
        ],
        [
          { text: "Tahun lalu", role: "time" },
          { text: " saya datang", role: "action" },
          { text: " ke Jepang.", role: "destination" },
        ],
      ),
      example(
        [
          { text: "七時", role: "time" },
          { text: "に", role: "time" },
          { text: "家", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "Saya pulang", role: "action" },
          { text: " ke rumah", role: "destination" },
          { text: " pukul tujuh.", role: "time" },
        ],
      ),
          example(
        [
          { text: "毎週土曜日に", role: "time" },
          { text: "友達の家へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Setiap hari Sabtu", role: "time" },
          { text: " saya pergi ke rumah teman.", role: "destination" },
        ],
      ),
],
    explanations: [{
      role:"destination", title:"Biru — Penanda arah atau tujuan",
      text:"Partikel へ mengikuti nama tempat untuk menunjukkan arah atau tujuan perpindahan. Saat menjadi partikel, へ dibaca え.",
    }, {
      role:"action", title:"Hijau — Kata kerja perpindahan",
      text:"行きます berarti pergi, 来ます berarti datang, dan 帰ります berarti pulang.",
    }],
  },
  "5:1": {
    formulaSegments: [s("[Kendaraan/alat transportasi]", "method"), s(" + "), s("で", "method"), s(" + "), s("[kata kerja perpindahan]", "action")],
    examples: [
      example([{text:"バス",role:"method"},{text:"で",role:"method"},{text:"会社",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi",role:"action"},{text:" ke kantor",role:"destination"},{text:" naik bus.",role:"method"}]),
      example([{text:"電車",role:"method"},{text:"で",role:"method"},{text:"京都",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi",role:"action"},{text:" ke Kyoto",role:"destination"},{text:" naik kereta.",role:"method"}]),
      example([{text:"歩いて",role:"method"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi",role:"action"},{text:" ke sekolah",role:"destination"},{text:" dengan berjalan kaki.",role:"method"}]),
          example(
        [
          { text: "タクシーで", role: "method" },
          { text: "駅へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya pergi", role: "action" },
          { text: " ke stasiun", role: "destination" },
          { text: " naik taksi.", role: "method" },
        ],
      ),
],
    explanations: [{
      role:"method", title:"Amber — Penanda kendaraan atau cara",
      text:"Partikel で menunjukkan kendaraan atau cara yang digunakan untuk pergi. 歩いて adalah bentuk kata kerja 歩く (あるく = berjalan), jadi tidak memakai で.",
    }],
  },
  "5:2": {
    formulaSegments: [s("[Orang yang menyertai]", "relation"), s(" + と", "relation"), s(" + [tempat tujuan]", "destination"), s(" + へ + [kata kerja]", "action")],
    examples: [
      example([{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"東京",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi",role:"action"},{text:" ke Tokyo",role:"destination"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"一人",role:"method"},{text:"で",role:"method"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ました。",role:"action"}],[{text:"Saya datang",role:"action"},{text:" ke Jepang",role:"destination"},{text:" sendirian.",role:"method"}]),
      example([{"text":"家族","role":"relation"},{"text":"と","role":"relation"},{"text":"大阪","role":"destination"},{"text":"へ","role":"destination"},{"text":"行きます。","role":"action"}], [{"text":"Saya pergi","role":"action"},{"text":" ke Osaka","role":"destination"},{"text":" bersama keluarga.","role":"relation"}]),
          example(
        [
          { text: "兄と", role: "relation" },
          { text: "日本へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya pergi", role: "action" },
          { text: " ke Jepang", role: "destination" },
          { text: " bersama kakak laki-laki.", role: "relation" },
        ],
      ),
],
    explanations: [{
      role:"relation", title:"Magenta — Penanda teman perjalanan",
      text:"Partikel と menunjukkan orang yang melakukan perjalanan bersama pembicara. 一人で berarti sendirian dan memakai で.",
    }],
  },
  "5:3": {
    formulaSegments: [s("[Tanggal/waktu spesifik]", "time"), s(" + に", "time"), s(" + [tempat tujuan]", "destination"), s(" + へ + [kata kerja]", "action")],
    examples: [
      example([{text:"日曜日",role:"time"},{text:"に",role:"time"},{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"大阪",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Hari Minggu",role:"time"},{text:" saya pergi",role:"action"},{text:" ke Osaka",role:"destination"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"七月十五日",role:"time"},{text:"に",role:"time"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ます。",role:"action"}],[{text:"Saya datang",role:"action"},{text:" ke Jepang",role:"destination"},{text:" pada tanggal 15 Juli.",role:"time"}]),
      example([{"text":"三月十日","role":"time"},{"text":"に","role":"time"},{"text":"京都","role":"destination"},{"text":"へ","role":"destination"},{"text":"行きます。","role":"action"}], [{"text":"Saya pergi","role":"action"},{"text":" ke Kyoto","role":"destination"},{"text":" pada tanggal 10 Maret.","role":"time"}]),
          example(
        [
          { text: "来週の月曜日に", role: "time" },
          { text: "東京へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya pergi", role: "action" },
          { text: " ke Tokyo", role: "destination" },
          { text: " pada hari Senin depan.", role: "time" },
        ],
      ),
],
    explanations: [{
      role:"time", title:"Biru — Penanda waktu",
      text:"Partikel に mengikuti waktu atau tanggal yang spesifik untuk menunjukkan kapan kegiatan berlangsung. Kata waktu relatif seperti 明日 (あした = besok) umumnya tidak memakai に.",
    }],
  },
  "6:0": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "), s("[objek langsung]", "object"), s(" + "), s("を", "object"), s(" + [kata kerja transitif]", "action")],
    examples: [
      example([{"text":"朝ごはん","role":"object"},{"text":"を","role":"object"},{"text":"食べます。","role":"action"}], [{"text":"Saya","role":"topic"},{"text":" menyantap ","role":"action"},{"text":"sarapan.","role":"object"}]),
      example([{"text":"日曜日","role":"time"},{"text":"、"},{"text":"何","role":"object"},{"text":"を","role":"object"},{"text":"します","role":"action"},{"text":"か。","role":"question"}], [{"text":"Hari Minggu, ","role":"time"},{"text":"kamu melakukan ","role":"action"},{"text":"apa?","role":"object"}]),
      example([{text:"映画",role:"object"},{text:"を",role:"object"},{text:"見ます。",role:"action"}],[{text:"Saya menonton",role:"action"},{text:" film.",role:"object"}]),
          example(
        [
          { text: "休みの日に", role: "time" },
          { text: "本を", role: "object" },
          { text: "読みます。", role: "action" },
        ],
        [
          { text: "Pada hari libur", role: "time" },
          { text: " saya membaca buku.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"object", title:"Merah — Penanda objek langsung",
      text:"Partikel を mengikuti benda yang dikenai tindakan. Pada 朝ごはんを食べます, 朝ごはん adalah hal yang dimakan.",
    }, {
      role:"action", title:"Hijau — Kata kerja",
      text:"Kata kerja menjelaskan tindakan yang dilakukan, misalnya 食べます (たべます = makan) dan 見ます (みます = menonton).",
    }],
  },
  "6:1": {
    formulaSegments: [s("[Kegiatan/benda yang menyatakan aktivitas]", "object"), s(" + を", "object"), s(" + します。", "action")],
    examples: [
      example(
        [
          { text: "日曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "サッカー", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bermain", role: "action" },
          { text: " sepak bola", role: "object" },
          { text: " pada hari Minggu.", role: "time" },
        ],
      ),
      example(
        [
          { text: "友達", role: "relation" },
          { text: "と", role: "relation" },
          { text: "テニス", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bermain", role: "action" },
          { text: " tenis", role: "object" },
          { text: " bersama teman.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "来週", role: "time" },
          { text: "、パーティー", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Minggu depan,", role: "time" },
          { text: " kami mengadakan", role: "action" },
          { text: " pesta.", role: "object" },
        ],
      ),
      example(
        [
          { text: "毎日", role: "time" },
          { text: "仕事", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " melakukan", role: "action" },
          { text: " pekerjaan", role: "object" },
          { text: " setiap hari.", role: "time" },
        ],
      ),
      example(
        [
          { text: "昨日", role: "time" },
          { text: "、サッカー", role: "object" },
          { text: "を", role: "object" },
          { text: "しました。", role: "action" },
        ],
        [
          { text: "Kemarin,", role: "time" },
          { text: " saya bermain", role: "action" },
          { text: " sepak bola.", role: "object" },
        ],
      ),
    ],
    explanations: [{
      role:"object", title:"Merah — Penanda kegiatan sebagai objek",
      text:"Partikel を menandai kegiatan yang dilakukan bersama kata kerja します, misalnya サッカーをします (bermain sepak bola).",
    }],
  },
  "6:2": {
    formulaSegments: [s("[Tempat berlangsungnya aktivitas]", "location"), s(" + で", "location"), s(" + [kata kerja aktivitas]", "action")],
    examples: [
      example([{text:"図書館",role:"location"},{text:"で",role:"location"},{text:"勉強します。",role:"action"}],[{text:"Saya belajar",role:"action"},{text:" di perpustakaan.",role:"location"}]),
      example([{text:"食堂",role:"location"},{text:"で",role:"location"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"}], [{"text":"Saya menyantap ","role":"action"},{"text":"hidangan siang","role":"object"},{"text":" di kantin.","role":"location"}]),
      example([{"text":"公園","role":"location"},{"text":"で","role":"location"},{"text":"友達","role":"relation"},{"text":"と","role":"relation"},{"text":"サッカー","role":"object"},{"text":"を","role":"object"},{"text":"します。","role":"action"}], [{"text":"Saya bermain","role":"action"},{"text":" sepak bola","role":"object"},{"text":" bersama teman","role":"relation"},{"text":" di taman.","role":"location"}]),
          example(
        [
          { text: "学校で", role: "location" },
          { text: "日本語を", role: "object" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Saya belajar", role: "action" },
          { text: " bahasa Jepang", role: "object" },
          { text: " di sekolah.", role: "location" },
        ],
      ),
],
    explanations: [{
      role:"location", title:"Toska — Penanda tempat aktivitas",
      text:"Partikel で menunjukkan tempat suatu kegiatan dilakukan. Ini berbeda dari に yang juga dapat menunjukkan lokasi keberadaan benda atau orang.",
    }],
  },
  "6:3": {
    formulaSegments: [s("[Kata kerja bentuk ます: buang ます]", "action"), s(" + ませんか。", "question")],
    examples: [
      example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "映画", role: "object" },
          { text: "を", role: "object" },
          { text: "見ません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " menonton", role: "action" },
          { text: " film", role: "object" },
          { text: " bersama", role: "relation" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "土曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "テニス", role: "object" },
          { text: "を", role: "object" },
          { text: "しません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " bermain", role: "action" },
          { text: " tenis", role: "object" },
          { text: " pada hari Sabtu", role: "time" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "公園", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " pergi", role: "action" },
          { text: " ke taman", role: "destination" },
          { text: " bersama", role: "relation" },
          { text: "?", role: "question" },
        ],
      ),
          example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "昼ごはんを", role: "object" },
          { text: "食べませんか。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " makan siang bersama?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Ajakan dalam bentuk pertanyaan",
      text:"ませんか membentuk ajakan yang halus. Partikel か menandai pertanyaan, sedangkan bentuk kata kerja menyampaikan kegiatan yang diajak.",
    }],
  },
  "5:4": {
    formulaSegments: [
      s("[Orang + の + 誕生日 + は]", "topic"),
      s(" + [bulan/tanggal]", "time"), s(" + です。", "predicate"),
      s("  ／  "), s("何月何日", "question"), s(" + ですか。", "question"),
    ],
    examples: [
      example([{text:"誕生日は",role:"topic"},{text:"五月五日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Ulang tahun saya",role:"topic"},{text:" tanggal 5 Mei.",role:"time"}]),
      example([{text:"田中さんの誕生日は",role:"topic"},{text:"何月何日",role:"question"},{text:"ですか。",role:"question"}],[{text:"Kapan",role:"question"},{text:" ulang tahun Tanaka?",role:"topic"}]),
      example([{text:"三月二十日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Tanggal 20 Maret.",role:"time"}]),
          example(
        [
          { text: "母の誕生日は", role: "topic" },
          { text: "十二月十日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ulang tahun ibu saya", role: "topic" },
          { text: " tanggal 10 Desember.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Tanggal",
      text:"Tanggal ditunjukkan dengan nama bulan + 月 (がつ) dan tanggal + 日 (にち).",
    }, {
      role:"question",title:"Oranye — Pertanyaan tanggal",
      text:"何月何日 (なんがつなんにち) digunakan untuk bertanya tanggal berapa.",
    }],
  },
  "5:5": {
    formulaSegments: [s("いつ", "question"), s(" + [kalimat kegiatan]", "action"), s(" + か。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "いつ", role: "question" },
          { text: "日本", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "来週", role: "time" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "Anda pergi", role: "action" },
          { text: " ke Jepang", role: "destination" },
          { text: "?", role: "question" },
          { text: "<br />B: " },
          { text: "Saya pergi", role: "action" },
          { text: " minggu depan.", role: "time" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "誕生日は", role: "topic" },
          { text: "いつ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "五月五日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "ulang tahun Anda?", role: "topic" },
          { text: "<br />B: " },
          { text: "Tanggal 5 Mei.", role: "time" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "いつ", role: "question" },
          { text: "東京", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "帰ります", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "日曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "Anda pulang", role: "action" },
          { text: " ke Tokyo", role: "destination" },
          { text: "?", role: "question" },
          { text: "<br />B: " },
          { text: "Saya pulang", role: "action" },
          { text: " pada hari Minggu.", role: "time" },
        ],
      ),
          example(
        [
          { text: "いつ", role: "question" },
          { text: "家へ", role: "destination" },
          { text: "帰りますか。", role: "question" },
        ],
        [
          { text: "Kapan", role: "question" },
          { text: " kamu pulang ke rumah?", role: "destination" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Kata tanya waktu",
      text:"いつ digunakan untuk menanyakan kapan suatu kegiatan dilakukan. Kata ini tidak diikuti langsung oleh に.",
    }, {
      role:"time",title:"Biru — Jawaban waktu",
      text:"Jawaban dapat berupa kata waktu seperti 来週 (らいしゅう = minggu depan).",
    }],
  },
  "5:6": {
    formulaSegments: [
      s("[Pelaku]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("何", "question"), s(" + "), s("で", "method"),
      s(" + [tujuan]", "destination"), s(" + へ + [kata kerja]", "action"),
    ],
    examples: [
      example(
        [
          { text: "A: 毎日", role: "time" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "バス", role: "method" },
          { text: "で", role: "method" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Setiap hari", role: "time" },
          { text: " Anda pergi", role: "action" },
          { text: " ke sekolah", role: "destination" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " dengan bus.", role: "method" },
        ],
      ),
      example(
        [
          { text: "A: 会社", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "来ます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "自転車", role: "method" },
          { text: "で", role: "method" },
          { text: "来ます。", role: "action" },
        ],
        [
          { text: "A: Anda datang", role: "action" },
          { text: " ke kantor", role: "destination" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya datang", role: "action" },
          { text: " dengan sepeda.", role: "method" },
        ],
      ),
      example(
        [
          { text: "A: 今晩", role: "time" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "帰ります", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "歩いて", role: "method" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "A: Nanti malam", role: "time" },
          { text: " Anda pulang", role: "action" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya pulang", role: "action" },
          { text: " dengan berjalan kaki.", role: "method" },
        ],
      ),
          example(
        [
          { text: "何で", role: "question" },
          { text: "日本語を", role: "object" },
          { text: "書きますか。", role: "question" },
        ],
        [
          { text: "Dengan apa", role: "question" },
          { text: " kamu menulis bahasa Jepang?", role: "object" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Menanyakan alat atau kendaraan",
      text:"何 (なん) menanyakan alat atau kendaraan apa yang digunakan.",
    }, {
      role:"method",title:"Amber — Penanda sarana",
      text:"Partikel で mengikuti kendaraan atau sarana yang digunakan, misalnya バスで (dengan bus) dan 自転車で (dengan sepeda).",
    }],
  },
  "5:7": {
    formulaSegments: [
      s("[Pelaku]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("だれ", "question"), s(" + "), s("と", "relation"), s(" + [kata kerja]", "action"),
    ],
    examples: [
      example(
        [
          { text: "A: 日曜日、", role: "time" },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "東京", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "友達", role: "relation" },
          { text: "と", role: "relation" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Hari Minggu,", role: "time" },
          { text: " dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda pergi", role: "action" },
          { text: " ke Tokyo?", role: "destination" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " bersama teman.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "昼ごはん", role: "object" },
          { text: "を", role: "object" },
          { text: "食べます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "家族", role: "relation" },
          { text: "と", role: "relation" },
          { text: "食べます。", role: "action" },
        ],
        [
          { text: "A: Dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda makan", role: "action" },
          { text: " siang?", role: "object" },
          { text: "<br />B: Saya makan", role: "action" },
          { text: " bersama keluarga.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "ひとり", role: "method" },
          { text: "で", role: "method" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda pergi", role: "action" },
          { text: " ke sekolah?", role: "destination" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " sendirian.", role: "method" },
        ],
      ),
          example(
        [
          { text: "だれと", role: "question" },
          { text: "映画を", role: "object" },
          { text: "見ますか。", role: "question" },
        ],
        [
          { text: "Dengan siapa", role: "question" },
          { text: " kamu menonton film?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Menanyakan teman",
      text:"だれ menanyakan orang siapa yang ikut melakukan kegiatan bersama pembicara.",
    }, {
      role:"relation",title:"Magenta — Penanda orang yang menyertai",
      text:"Partikel と mengikuti orang yang menemani kegiatan. Untuk mengatakan sendirian, gunakan ひとりで, bukan ひとりと.",
    }],
  },
  "6:5": {
    formulaSegments: [s("[Kegiatan pertama]", "action"), s(" + 。それから、", "relation"), s(" + [kegiatan berikutnya]", "action")],
    examples: [
      example([{text:"朝ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"},{text:"それから、",role:"relation"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}], [{"text":"Saya menyantap ","role":"action"},{"text":"sarapan.","role":"object"},{"text":" Setelah itu,","role":"relation"},{"text":" saya pergi ","role":"action"},{"text":"ke sekolah.","role":"destination"}]),
      example([{text:"図書館",role:"location"},{text:"で",role:"location"},{text:"勉強します。",role:"action"},{text:"それから、",role:"relation"},{text:"うち",role:"destination"},{text:"へ",role:"destination"},{text:"帰ります。",role:"action"}],[{text:"Saya belajar di perpustakaan. ",role:"action"},{text:"Setelah itu,",role:"relation"},{text:" saya pulang.",role:"action"}]),
      example([{text:"店",role:"location"},{text:"で",role:"location"},{text:"パン",role:"object"},{text:"を",role:"object"},{text:"買いました。",role:"action"},{text:"それから、",role:"relation"},{text:"コーヒー",role:"object"},{text:"を",role:"object"},{text:"飲みました。",role:"action"}], [{"text":"Saya membeli ","role":"action"},{"text":"roti","role":"object"},{"text":" di toko. ","role":"location"},{"text":"Setelah itu,","role":"relation"},{"text":" saya minum ","role":"action"},{"text":"kopi.","role":"object"}]),
          example(
        [
          { text: "晩ごはんを", role: "object" },
          { text: "食べます。", role: "action" },
          { text: "それから、", role: "relation" },
          { text: "宿題を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya makan malam.", role: "action" },
          { text: " Setelah itu,", role: "relation" },
          { text: " saya mengerjakan PR.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"relation",title:"Magenta — Penghubung urutan kegiatan",
      text:"それから menghubungkan kegiatan pertama dengan kegiatan berikutnya, artinya setelah itu atau kemudian.",
    }],
  },
  "6:6": {
    formulaSegments: [s("[Kata tanya + も]", "quantity"), s(" + [kata kerja bentuk negatif]", "action")],
    examples: [
      example(
        [
          { text: "今朝は", role: "time" },
          { text: "何も", role: "quantity" },
          { text: "食べませんでした。", role: "action" },
        ],
        [
          { text: "Pagi ini", role: "time" },
          { text: " saya tidak makan", role: "action" },
          { text: " apa pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "日曜日は", role: "time" },
          { text: "何も", role: "quantity" },
          { text: "しませんでした。", role: "action" },
        ],
        [
          { text: "Pada hari Minggu", role: "time" },
          { text: " saya tidak melakukan", role: "action" },
          { text: " apa pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "昨日は", role: "time" },
          { text: "どこへも", role: "quantity" },
          { text: "行きませんでした。", role: "action" },
        ],
        [
          { text: "Kemarin", role: "time" },
          { text: " saya tidak pergi", role: "action" },
          { text: " ke mana pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "その部屋には", role: "location" },
          { text: "だれも", role: "quantity" },
          { text: "いません。", role: "action" },
        ],
        [
          { text: "Di kamar itu", role: "location" },
          { text: " tidak ada", role: "action" },
          { text: " seorang pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "冷蔵庫には", role: "location" },
          { text: "何も", role: "quantity" },
          { text: "ありません。", role: "action" },
        ],
        [
          { text: "Di dalam kulkas", role: "location" },
          { text: " tidak ada", role: "action" },
          { text: " apa-apa.", role: "quantity" },
        ],
      ),
    ],
    explanations: [{
      role:"quantity",title:"Kuning — Cakupan kata tak tentu",
      text:"何も (apa pun), どこへも (ke mana pun), dan だれも (seorang pun) digabung sebagai satu makna. Saat diikuti predikat negatif, bentuk ini menyatakan bahwa tidak ada sesuatu yang dilakukan atau ditemukan dalam cakupan tersebut.",
    }],
  },

  "6:4": {
    formulaSegments: [s("[Kata kerja bentuk ます: buang ます]", "action"), s(" + ましょう。", "action")],
    examples: [
      example([{text:"少し",role:"modifier"},{text:"休みましょう。",role:"action"}],[{text:"Mari istirahat",role:"action"},{text:" sebentar.",role:"modifier"}]),
      example([{text:"いっしょに",role:"relation"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べましょう。",role:"action"}], [{"text":"Ayo menyantap","role":"action"},{"text":" hidangan siang","role":"object"},{"text":" bersama.","role":"relation"}]),
      example([{"text":"ここ","role":"location"},{"text":"で","role":"location"},{"text":"少し","role":"modifier"},{"text":"休みましょう。","role":"action"}], [{"text":"Ayo istirahat","role":"action"},{"text":" sebentar","role":"modifier"},{"text":" di sini.","role":"location"}]),
          example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "図書館へ", role: "destination" },
          { text: "行きましょう。", role: "action" },
        ],
        [
          { text: "Ayo pergi", role: "action" },
          { text: " ke perpustakaan", role: "destination" },
          { text: " bersama-sama.", role: "relation" },
        ],
      ),
],
    explanations: [{
      role:"action", title:"Hijau — Ajakan melakukan kegiatan bersama",
      text:"ましょう menambahkan makna ajakan atau usulan untuk melakukan suatu kegiatan bersama.",
    }],
  },
  "4:0": {
    formulaSegments: [s("今", "time"), s(" + [jam]", "quantity"), s(" + 時", "quantity"), s(" + [menit]", "quantity"), s(" + 分", "quantity"), s(" + です。", "predicate")],
    examples: [
      example([{text:"今",role:"time"},{text:"七時半",role:"quantity"},{text:"です。",role:"predicate"}],[{text:"Sekarang",role:"time"},{text:" pukul 07.30.",role:"quantity"}]),
      example([{text:"今",role:"time"},{text:"九時十五分",role:"quantity"},{text:"です。",role:"predicate"}],[{text:"Sekarang",role:"time"},{text:" pukul 09.15.",role:"quantity"}]),
      example([{text:"今",role:"time"},{text:"何時",role:"question"},{text:"ですか。",role:"question"}],[{text:"Sekarang jam berapa?",role:"question"}]),
          example(
        [
          { text: "今、", role: "time" },
          { text: "八時", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Sekarang", role: "time" },
          { text: " pukul delapan.", role: "quantity" },
        ],
      ),
],
    explanations: [
      {role:"time",title:"Biru — Keterangan waktu",text:"今 (いま = sekarang) menunjukkan waktu saat ini."},
      {role:"quantity",title:"Kuning muda — Angka jam dan menit",text:"時 (じ) digunakan untuk menyatakan jam, sedangkan 分 (ふん／ぷん) untuk menit."},
    ],
  },
  "4:1": {
    formulaSegments: [s("[Hari/topik]", "topic"), s(" + は", "topic"), s(" + [nama hari]", "time"), s(" + です。", "predicate")],
    examples: [
      example([{text:"今日は",role:"topic"},{text:"月曜日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Hari ini",role:"topic"},{text:" hari Senin.",role:"time"}]),
      example([{text:"あしたは",role:"topic"},{text:"何曜日",role:"question"},{text:"ですか。",role:"question"}],[{text:"Besok",role:"topic"},{text:" hari apa?",role:"question"}]),
      example([{"text":"会議は","role":"topic"},{"text":"水曜日","role":"time"},{"text":"です。","role":"predicate"}], [{"text":"Rapatnya","role":"topic"},{"text":" hari Rabu.","role":"time"}]),
          example(
        [
          { text: "明日は", role: "topic" },
          { text: "火曜日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Besok", role: "topic" },
          { text: " hari Selasa.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Keterangan hari",text:"Nama hari menunjukkan kapan suatu kegiatan atau acara berlangsung.",
    }],
  },
  "4:2": {
    formulaSegments: [s("[Tempat/layanan]", "topic"), s(" + は", "topic"), s(" + [waktu mulai]", "time"), s(" + から", "time"), s(" + [waktu selesai]", "time"), s(" + まで", "time"), s(" + です。", "predicate")],
    examples: [
      example(
        [
          { text: "銀行は", role: "topic" },
          { text: "九時", role: "time" },
          { text: "から", role: "time" },
          { text: "三時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Bank", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " dari pukul sembilan sampai pukul tiga.", role: "time" },
        ],
      ),
      example(
        [
          { text: "図書館は", role: "topic" },
          { text: "五時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Perpustakaan", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " sampai pukul lima.", role: "time" },
        ],
      ),
      example(
        [
          { text: "店は", role: "topic" },
          { text: "十時", role: "time" },
          { text: "から", role: "time" },
          { text: "八時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toko", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " dari pukul sepuluh sampai pukul delapan.", role: "time" },
        ],
      ),
          example(
        [
          { text: "スーパーは", role: "topic" },
          { text: "朝九時から夜九時まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Supermarket", role: "topic" },
          { text: " buka dari pukul sembilan pagi sampai pukul sembilan malam.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Penanda rentang waktu",text:"から menunjukkan titik awal, sedangkan まで menunjukkan batas akhir. Keduanya dapat dipakai bersama atau sendiri-sendiri.",
    }],
  },
  "4:3": {
    formulaSegments: [s("[Waktu spesifik]", "time"), s(" + に", "time"), s(" + [kata kerja bentuk ます]", "action")],
    examples: [
      example(
        [
          { text: "毎朝", role: "time" },
          { text: "六時", role: "time" },
          { text: "に", role: "time" },
          { text: "起きます。", role: "action" },
        ],
        [
          { text: "Setiap pagi", role: "time" },
          { text: " saya bangun", role: "action" },
          { text: " pukul enam.", role: "time" },
        ],
      ),
      example(
        [
          { text: "十一時", role: "time" },
          { text: "に", role: "time" },
          { text: "寝ます。", role: "action" },
        ],
        [
          { text: "Saya tidur", role: "action" },
          { text: " pukul sebelas.", role: "time" },
        ],
      ),
      example(
        [
          { text: "毎晩", role: "time" },
          { text: "十時", role: "time" },
          { text: "に", role: "time" },
          { text: "寝ます。", role: "action" },
        ],
        [
          { text: "Setiap malam", role: "time" },
          { text: " saya tidur", role: "action" },
          { text: " pukul sepuluh.", role: "time" },
        ],
      ),
          example(
        [
          { text: "毎朝", role: "time" },
          { text: "七時に", role: "time" },
          { text: "朝ごはんを", role: "object" },
          { text: "食べます。", role: "action" },
        ],
        [
          { text: "Setiap pagi", role: "time" },
          { text: " saya makan sarapan pukul tujuh.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"time",title:"Biru — Penanda waktu",text:"Partikel に mengikuti jam atau waktu yang spesifik untuk menunjukkan kapan kegiatan dilakukan.",
    }, {
      role:"action",title:"Hijau — Kata kerja",text:"Kata kerja menjelaskan kegiatan yang dilakukan, seperti 起きます (おきます = bangun) dan 寝ます (ねます = tidur).",
    }],
  },
  "4:4": {
    formulaSegments: [s("[Topik]", "topic"), s(" + "), s("は", "topic"), s(" + "), s("[waktu mulai]", "time"), s(" + から + "), s("[waktu selesai]", "time"), s(" + まで + "), s("[kata kerja]", "action")],
    examples: [
      example(
        [
          { text: "私は", role: "topic" },
          { text: "九時", role: "time" },
          { text: "から", role: "time" },
          { text: "五時", role: "time" },
          { text: "まで", role: "time" },
          { text: "働きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bekerja", role: "action" },
          { text: " dari pukul sembilan sampai pukul lima.", role: "time" },
        ],
      ),
      example(
        [
          { text: "毎日", role: "time" },
          { text: "一時", role: "time" },
          { text: "から", role: "time" },
          { text: "二時", role: "time" },
          { text: "まで", role: "time" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Setiap hari", role: "time" },
          { text: " saya belajar", role: "action" },
          { text: " dari pukul satu sampai pukul dua.", role: "time" },
        ],
      ),
      example(
        [
          { text: "私たちは", role: "topic" },
          { text: "午前九時", role: "time" },
          { text: "から", role: "time" },
          { text: "午後六時", role: "time" },
          { text: "まで", role: "time" },
          { text: "働きます。", role: "action" },
        ],
        [
          { text: "Kami", role: "topic" },
          { text: " bekerja", role: "action" },
          { text: " dari pukul sembilan pagi sampai pukul enam sore.", role: "time" },
        ],
      ),
          example(
        [
          { text: "学校で", role: "location" },
          { text: "毎日", role: "time" },
          { text: "八時から三時まで", role: "time" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Saya belajar", role: "action" },
          { text: " di sekolah", role: "location" },
          { text: " setiap hari dari pukul delapan sampai tiga.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Waktu mulai dan selesai",text:"から menandai awal kegiatan dan まで menandai akhir kegiatan.",
    }],
  },
  "4:5": {
    formulaSegments: [s("[Pangkal kata kerja]", "action"), s(" + ます／ません／ました／ませんでした。", "action")],
    examples: [
      example([{text:"毎日",role:"time"},{text:"勉強します。",role:"action"}],[{text:"Saya belajar",role:"action"},{text:" setiap hari.",role:"time"}]),
      example([{text:"明日は",role:"time"},{text:"働きません。",role:"action"}],[{text:"Besok",role:"time"},{text:" saya tidak bekerja.",role:"action"}]),
      example([{text:"昨日",role:"time"},{text:"働きました。",role:"action"}],[{text:"Kemarin",role:"time"},{text:" saya bekerja.",role:"action"}]),
      example([{text:"昨日は",role:"time"},{text:"勉強しませんでした。",role:"action"}],[{text:"Kemarin",role:"time"},{text:" saya tidak belajar.",role:"action"}]),
    ],
    explanations: [{
      role:"action",title:"Hijau — Bentuk kata kerja",
      text:"ます menyatakan kegiatan secara sopan; ません bentuk negatif; ました bentuk lampau; ませんでした bentuk negatif lampau.",
    }],
  },
  "7:0": {
    formulaSegments: [s("[Alat atau sarana]", "method"), s(" + で", "method"), s(" + [kata kerja]", "action")],
    examples: [
      example([{text:"はし",role:"method"},{text:"で",role:"method"},{text:"食べます。",role:"action"}],[{text:"Saya makan",role:"action"},{text:" dengan sumpit.",role:"method"}]),
      example([{text:"ナイフ",role:"method"},{text:"で",role:"method"},{text:"肉",role:"object"},{text:"を",role:"object"},{text:"切ります。",role:"action"}], [{"text":"Saya memotong ","role":"action"},{"text":"daging","role":"object"},{"text":" dengan pisau.","role":"method"}]),
      example([{"text":"ペン","role":"method"},{"text":"で","role":"method"},{"text":"名前","role":"object"},{"text":"を","role":"object"},{"text":"書きます。","role":"action"}], [{"text":"Saya menulis","role":"action"},{"text":" nama","role":"object"},{"text":" dengan pulpen.","role":"method"}]),
          example(
        [
          { text: "スプーンで", role: "method" },
          { text: "スープを", role: "object" },
          { text: "飲みます。", role: "action" },
        ],
        [
          { text: "Saya minum", role: "action" },
          { text: " sup", role: "object" },
          { text: " dengan sendok.", role: "method" },
        ],
      ),
],
    explanations: [{
      role:"method",title:"Amber — Penanda alat atau sarana",
      text:"Partikel で mengikuti alat yang dipakai untuk melakukan kegiatan. Contohnya, はしで berarti menggunakan sumpit.",
    }],
  },
  "7:1": {
    formulaSegments: [s("[Bahasa yang digunakan]", "method"), s(" + で", "method"), s(" + [kata kerja komunikasi]", "action")],
    examples: [
      example([{text:"日本語",role:"method"},{text:"で",role:"method"},{text:"手紙",role:"object"},{text:"を",role:"object"},{text:"書きます。",role:"action"}], [{"text":"Saya menulis ","role":"action"},{"text":"surat","role":"object"},{"text":" dalam bahasa Jepang.","role":"method"}]),
      example([{text:"英語",role:"method"},{text:"で",role:"method"},{text:"話します。",role:"action"}],[{text:"Saya berbicara",role:"action"},{text:" dalam bahasa Inggris.",role:"method"}]),
      example([{"text":"日本語","role":"method"},{"text":"で","role":"method"},{"text":"メール","role":"object"},{"text":"を","role":"object"},{"text":"書きます。","role":"action"}], [{"text":"Saya menulis","role":"action"},{"text":" email","role":"object"},{"text":" dalam bahasa Jepang.","role":"method"}]),
          example(
        [
          { text: "日本語で", role: "method" },
          { text: "質問します。", role: "action" },
        ],
        [
          { text: "Saya bertanya", role: "action" },
          { text: " dalam bahasa Jepang.", role: "method" },
        ],
      ),
],
    explanations: [{
      role:"method",title:"Amber — Penanda bahasa yang digunakan",
      text:"Partikel で mengikuti nama bahasa untuk menunjukkan bahasa yang dipakai saat berbicara, membaca, atau menulis.",
    }],
  },
  "7:2": {
    formulaSegments: [s("[Kata/ungkapan]", "topic"), s(" + は", "topic"), s(" + [bahasa]", "method"), s(" + で", "method"), s(" + [padanan]", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"「ありがとう」は",role:"topic"},{text:"英語",role:"method"},{text:"で",role:"method"},{text:"「Thank you」",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"“Arigatou”",role:"topic"},{text:" dalam bahasa Inggris",role:"method"},{text:" adalah “Thank you”.",role:"predicate"}]),
      example([{text:"「さようなら」は",role:"topic"},{text:"英語",role:"method"},{text:"で",role:"method"},{text:"「Goodbye」",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"“Sayounara”",role:"topic"},{text:" dalam bahasa Inggris",role:"method"},{text:" adalah “Goodbye”.",role:"predicate"}]),
      example([{"text":"「先生」は","role":"topic"},{"text":"英語","role":"method"},{"text":"で","role":"method"},{"text":"「teacher」","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"“先生”","role":"topic"},{"text":" dalam bahasa Inggris","role":"method"},{"text":" adalah “teacher”.","role":"predicate"}]),
          example(
        [
          { text: "「おはよう」は", role: "topic" },
          { text: "英語で", role: "method" },
          { text: "「Good morning」です。", role: "predicate" },
        ],
        [
          { text: "“Ohayou”", role: "topic" },
          { text: " dalam bahasa Inggris", role: "method" },
          { text: " adalah “Good morning”.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"method",title:"Amber — Bahasa yang digunakan",text:"Partikel で menunjukkan bahasa yang dipakai untuk menyebutkan padanan atau terjemahan suatu ungkapan.",
    }],
  },
  "7:3": {
    formulaSegments: [s("[Pemberi]", "topic"), s(" + は", "topic"), s(" + [penerima]", "relation"), s(" + に", "relation"), s(" + [benda]", "object"), s(" + を", "object"), s(" + あげます。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"友達",role:"relation"},{text:"に",role:"relation"},{text:"花",role:"object"},{text:"を",role:"object"},{text:"あげました。",role:"action"}],[{text:"Saya",role:"topic"},{text:" memberikan",role:"action"},{text:" bunga",role:"object"},{text:" kepada teman.",role:"relation"}]),
      example([{text:"ミラーさんは",role:"topic"},{text:"妹",role:"relation"},{text:"に",role:"relation"},{text:"本",role:"object"},{text:"を",role:"object"},{text:"あげます。",role:"action"}], [{"text":"Miller","role":"topic"},{"text":" memberikan ","role":"action"},{"text":"buku","role":"object"},{"text":" kepada adik perempuannya.","role":"relation"}]),
      example([{"text":"木村さんは","role":"topic"},{"text":"妹","role":"relation"},{"text":"に","role":"relation"},{"text":"花","role":"object"},{"text":"を","role":"object"},{"text":"あげました。","role":"action"}], [{"text":"Kimura","role":"topic"},{"text":" memberikan","role":"action"},{"text":" bunga","role":"object"},{"text":" kepada adik perempuannya.","role":"relation"}]),
          example(
        [
          { text: "父は", role: "topic" },
          { text: "母に", role: "relation" },
          { text: "花を", role: "object" },
          { text: "あげました。", role: "action" },
        ],
        [
          { text: "Ayah", role: "topic" },
          { text: " memberikan", role: "action" },
          { text: " bunga", role: "object" },
          { text: " kepada ibu.", role: "relation" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penanda penerima",
      text:"Partikel に mengikuti orang yang menerima pemberian. Penerima berbeda dari pemberi yang ditandai sebagai topik dengan は.",
    }, {
      role:"object",title:"Merah — Penanda benda yang diberikan",
      text:"Partikel を mengikuti benda yang diberikan kepada orang lain.",
    }],
  },
  "7:4": {
    formulaSegments: [s("[Penerima]", "topic"), s(" + は", "topic"), s(" + [pemberi]", "relation"), s(" + に／から", "relation"), s(" + [benda]", "object"), s(" + を", "object"), s(" + もらいます。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"友達",role:"relation"},{text:"に",role:"relation"},{text:"本",role:"object"},{text:"を",role:"object"},{text:"もらいました。",role:"action"}], [{"text":"Saya","role":"topic"},{"text":" menerima ","role":"action"},{"text":"buku","role":"object"},{"text":" dari teman.","role":"relation"}]),
      example([{text:"母は",role:"topic"},{text:"先生",role:"relation"},{text:"から",role:"relation"},{text:"花",role:"object"},{text:"を",role:"object"},{text:"もらいました。",role:"action"}], [{"text":"Ibu","role":"topic"},{"text":" menerima ","role":"action"},{"text":"bunga","role":"object"},{"text":" dari guru.","role":"relation"}]),
      example([{"text":"弟は","role":"topic"},{"text":"友達","role":"relation"},{"text":"から","role":"relation"},{"text":"手紙","role":"object"},{"text":"を","role":"object"},{"text":"もらいました。","role":"action"}], [{"text":"Adik laki-laki","role":"topic"},{"text":" menerima","role":"action"},{"text":" surat","role":"object"},{"text":" dari temannya.","role":"relation"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "友達から", role: "relation" },
          { text: "手紙を", role: "object" },
          { text: "もらいました。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " menerima", role: "action" },
          { text: " surat", role: "object" },
          { text: " dari teman.", role: "relation" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penanda asal pemberian",
      text:"に atau から mengikuti orang yang memberi sesuatu. Keduanya dapat digunakan dalam pola menerima もらいます.",
    }, {
      role:"object",title:"Merah — Penanda benda yang diterima",
      text:"Partikel を mengikuti benda yang diterima oleh topik kalimat.",
    }],
  },
  "7:5": {
    formulaSegments: [s("もう", "time"), s(" + [kata kerja bentuk ました]", "action"), s(" + か。", "question"), s("  ／  まだです。", "question")],
    examples: [
      example(
        [
          { text: "もう", role: "time" },
          { text: "昼ごはん", role: "object" },
          { text: "を", role: "object" },
          { text: "食べました", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah kamu", role: "question" },
          { text: " sudah", role: "time" },
          { text: " makan", role: "action" },
          { text: " siang?", role: "object" },
        ],
      ),
      example(
        [
          { text: "はい、", role: "question" },
          { text: "もう", role: "time" },
          { text: "食べました。", role: "action" },
        ],
        [
          { text: "Ya,", role: "question" },
          { text: " saya", role: "topic" },
          { text: " sudah", role: "time" },
          { text: " makan.", role: "action" },
        ],
      ),
      example(
        [
          { text: "いいえ、", role: "question" },
          { text: "まだです。", role: "question" },
        ],
        [
          { text: "Tidak, belum.", role: "question" },
        ],
      ),
          example(
        [
          { text: "もう", role: "modifier" },
          { text: "宿題を", role: "object" },
          { text: "しましたか。", role: "question" },
        ],
        [
          { text: "Apakah kamu", role: "question" },
          { text: " sudah", role: "modifier" },
          { text: " mengerjakan PR?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"time",title:"Biru — Penanda sudah atau belum",
      text:"もう menunjukkan bahwa sesuatu sudah dilakukan. まだ dipakai untuk menyatakan bahwa sesuatu belum dilakukan.",
    }, {
      role:"question",title:"Oranye — Pertanyaan",
      text:"Partikel か di akhir kalimat mengubahnya menjadi pertanyaan.",
    }],
  },
  "8:0": {
    formulaSegments: [s("[Topik]", "topic"), s(" + は", "topic"), s(" + [い-adjektiva／な-adjektiva]", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"富士山は",role:"topic"},{text:"高い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Gunung Fuji",role:"topic"},{text:" tinggi.",role:"predicate"}]),
      example([{text:"奈良は",role:"topic"},{text:"静か",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Nara",role:"topic"},{text:" tenang.",role:"predicate"}]),
      example([{"text":"この町は","role":"topic"},{"text":"静か","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"Kota ini","role":"topic"},{"text":" tenang.","role":"predicate"}]),
          example(
        [
          { text: "この店は", role: "topic" },
          { text: "きれいです。", role: "predicate" },
        ],
        [
          { text: "Toko ini", role: "topic" },
          { text: " bersih.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "8:1": {
    formulaSegments: [s("[Topik]", "topic"), s(" + は", "topic"), s(" + [い-adj tanpa い] + くないです／[な-adj] + じゃありません。", "predicate")],
    examples: [
      example([{text:"この本は",role:"topic"},{text:"高くない",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" tidak mahal.",role:"predicate"}]),
      example([{text:"この町は",role:"topic"},{text:"静かじゃありません。",role:"predicate"}],[{text:"Kota ini",role:"topic"},{text:" tidak tenang.",role:"predicate"}]),
      example([{text:"この辞書は",role:"topic"},{text:"よくない",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Kamus ini",role:"topic"},{text:" tidak bagus.",role:"predicate"}]),
          example(
        [
          { text: "この町は", role: "topic" },
          { text: "にぎやかじゃありません。", role: "predicate" },
        ],
        [
          { text: "Kota ini", role: "topic" },
          { text: " tidak ramai.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate",title:"Kuning — Bentuk negatif sifat",
      text:"い-adjektiva mengubah akhiran い menjadi くないです. な-adjektiva memakai じゃありません.",
    }],
  },
  "8:2": {
    formulaSegments: [s("[い-adjektiva]", "modifier"), s(" + [N]", "predicate"), s("  ／  "), s("[な-adjektiva]", "modifier"), s(" + な + [N]", "predicate")],
    examples: [
      example(
        [
          { text: "新しい", role: "modifier" },
          { text: "車", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Mobil", role: "predicate" },
          { text: " baru.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "静かな町", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kota yang tenang.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "これは", role: "topic" },
          { text: "有名な店", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " toko yang terkenal.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "小さい", role: "modifier" },
          { text: "部屋です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " kamar", role: "predicate" },
          { text: " kecil.", role: "modifier" },
        ],
      ),
],
    explanations: [{
      role:"modifier",title:"Jingga bata — Kata sifat yang menerangkan benda",
      text:"Pada pola な-adjektiva + kata benda, gabungkan keduanya sebagai satu frasa makna: 静かな町 = “kota yang tenang” dan 有名な店 = “toko yang terkenal”. な-adjektiva memakai な sebelum kata benda, sedangkan い-adjektiva langsung diikuti kata benda.",
    }],
  },
  "8:3": {
    formulaSegments: [s("とても／あまり", "modifier"), s(" + [adjektiva]", "predicate")],
    examples: [
      example(
        [
          { text: "日本は", role: "topic" },
          { text: "とても", role: "modifier" },
          { text: "便利", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jepang", role: "topic" },
          { text: " sangat", role: "modifier" },
          { text: " praktis/nyaman.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この部屋は", role: "topic" },
          { text: "あまり", role: "modifier" },
          { text: "広くない", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kamar ini", role: "topic" },
          { text: " tidak terlalu", role: "modifier" },
          { text: " luas.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "大阪は", role: "topic" },
          { text: "とても", role: "modifier" },
          { text: "にぎやか", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Osaka", role: "topic" },
          { text: " sangat", role: "modifier" },
          { text: " ramai.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この映画は", role: "topic" },
          { text: "あまり", role: "modifier" },
          { text: "おもしろくない", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Film ini", role: "topic" },
          { text: " tidak terlalu", role: "modifier" },
          { text: " menarik.", role: "predicate" },
        ],
      ),
    ],
    explanations: [{
      role:"modifier",title:"Jingga bata — Kata keterangan tingkat",
      text:"とても berarti sangat dan dipakai untuk memperkuat sifat positif. あまり dipakai bersama bentuk negatif untuk berarti tidak terlalu.",
    }],
  },
  "8:4": {
    formulaSegments: [s("[Benda/tempat/pengalaman]", "topic"), s(" + は", "topic"), s(" + どう", "question"), s(" + ですか。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "日本の生活は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "とても", role: "modifier" },
          { text: "楽しいです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " kehidupan di Jepang?", role: "topic" },
          { text: "<br />B: " },
          { text: "Sangat", role: "modifier" },
          { text: " menyenangkan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "この町は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "静かで、便利です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " kota ini?", role: "topic" },
          { text: "<br />B: " },
          { text: "Tenang dan nyaman.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "新しい仕事は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "忙しい", role: "predicate" },
          { text: "ですが、", role: "relation" },
          { text: "おもしろいです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " pekerjaan baru Anda?", role: "topic" },
          { text: "<br />B: " },
          { text: "Sibuk,", role: "predicate" },
          { text: " tetapi", role: "relation" },
          { text: " menarik.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "この学校は", role: "topic" },
          { text: "どうですか。", role: "question" },
          { text: "静かで、きれいです。", role: "predicate" },
        ],
        [
          { text: "Bagaimana", role: "question" },
          { text: " sekolah ini?", role: "topic" },
          { text: " Tenang dan bersih.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question",title:"Oranye — Menanyakan kesan atau pendapat",
      text:"どう digunakan untuk menanyakan keadaan, kesan, atau pendapat tentang sesuatu.",
    }],
  },
  "8:5": {
    formulaSegments: [s("[Topik]", "topic"), s(" + は", "topic"), s(" + "), s("どんな [kategori benda]", "question"), s(" + "), s("ですか。", "qmark")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "奈良は", role: "topic" },
          { text: "どんな町", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "古い", role: "modifier" },
          { text: "町です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Nara adalah", role: "topic" },
          { text: " kota seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Nara", role: "topic" },
          { text: " adalah kota", role: "predicate" },
          { text: " tua.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "ミラーさんは", role: "topic" },
          { text: "どんな人", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "親切な", role: "modifier" },
          { text: "人です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Miller", role: "topic" },
          { text: " orang yang seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Dia", role: "topic" },
          { text: " orang", role: "predicate" },
          { text: " yang baik hati.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "これは", role: "topic" },
          { text: "どんな映画", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "とてもおもしろい", role: "modifier" },
          { text: "映画です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Ini", role: "topic" },
          { text: " film seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Ini", role: "topic" },
          { text: " film", role: "predicate" },
          { text: " yang sangat menarik.", role: "modifier" },
        ],
      ),
          example(
        [
          { text: "この町は", role: "topic" },
          { text: "どんな町ですか。", role: "question" },
          { text: "にぎやかな町です。", role: "predicate" },
        ],
        [
          { text: "Kota ini", role: "topic" },
          { text: " seperti apa?", role: "question" },
          { text: " Kota yang ramai.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question",title:"Oranye — Menanyakan jenis atau karakteristik",
      text:"どんな digunakan untuk menanyakan jenis atau sifat, dan harus langsung diikuti kata benda.",
    }],
  },
  "8:6": {
    formulaSegments: [s("[Kalimat pertama]", "topic"), s(" + ですが、", "relation"), s(" + [kalimat kedua]", "predicate")],
    examples: [
      example([{text:"日本の食べ物は",role:"topic"},{text:"おいしい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"高い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Makanan Jepang",role:"topic"},{text:" enak,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" mahal.",role:"predicate"}]),
      example([{text:"この部屋は",role:"topic"},{text:"小さい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"きれい",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Kamar ini",role:"topic"},{text:" kecil,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" bersih.",role:"predicate"}]),
      example([{text:"日本語は",role:"topic"},{text:"難しい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"おもしろい",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Bahasa Jepang",role:"topic"},{text:" sulit,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" menarik.",role:"predicate"}]),
          example(
        [
          { text: "このレストランは", role: "topic" },
          { text: "安い", role: "predicate" },
          { text: "ですが、", role: "relation" },
          { text: "おいしいです。", role: "predicate" },
        ],
        [
          { text: "Restoran ini", role: "topic" },
          { text: " murah,", role: "predicate" },
          { text: " tetapi", role: "relation" },
          { text: " makanannya enak.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penghubung yang menyatakan pertentangan",
      text:"ですが menghubungkan dua informasi yang memiliki perbedaan atau pertentangan, seperti enak tetapi mahal.",
    }],
  },
  "8:7": {
    formulaSegments: [s("[Kalimat pertama]。", "predicate"), s(" + そして、", "relation"), s(" + [informasi tambahan]", "predicate")],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "ハンサム", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "親切", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " tampan.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " dia", role: "topic" },
          { text: " baik hati.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "奈良は", role: "topic" },
          { text: "古い", role: "modifier" },
          { text: "町です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "静かな町", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Nara adalah", role: "topic" },
          { text: " kota", role: "predicate" },
          { text: " tua.", role: "modifier" },
          { text: " Selain itu,", role: "relation" },
          { text: " kota ini tenang.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この料理は", role: "topic" },
          { text: "安い", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "おいしい", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Masakan ini", role: "topic" },
          { text: " murah.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " rasanya", role: "topic" },
          { text: " enak.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "今日は", role: "topic" },
          { text: "暑いです。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "天気がいいです。", role: "predicate" },
        ],
        [
          { text: "Hari ini", role: "topic" },
          { text: " panas.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " cuacanya bagus.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"relation",title:"Magenta — Penghubung informasi tambahan",
      text:"そして menghubungkan kalimat dengan informasi tambahan, seperti dan atau selain itu.",
    }],
  },
  "8:8": {
    formulaSegments: [s("[Pemilik + の + benda + は]", "topic"), s(" + どれ", "question"), s(" + ですか。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "ミラーさんの傘は", role: "topic" },
          { text: "どれ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "あの青い", role: "modifier" },
          { text: "傘です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Payung Miller", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: "<br />B: " },
          { text: "Payung", role: "predicate" },
          { text: " biru yang di sana.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "あなたの辞書は", role: "topic" },
          { text: "どれ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "これです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Kamus Anda", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: "<br />B: " },
          { text: "Yang ini.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "どの", role: "question" },
          { text: "鞄", role: "subject" },
          { text: "が", role: "subject" },
          { text: "田中さんの", role: "relation" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "黒い", role: "modifier" },
          { text: "鞄です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Tas", role: "subject" },
          { text: " yang mana", role: "question" },
          { text: " milik Tanaka?", role: "relation" },
          { text: "<br />B: " },
          { text: "Tas", role: "predicate" },
          { text: " yang hitam.", role: "modifier" },
        ],
      ),
          example(
        [
          { text: "田中さんの車は", role: "topic" },
          { text: "どれですか。", role: "question" },
          { text: "あの白い車です。", role: "predicate" },
        ],
        [
          { text: "Mobil Tanaka", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: " Mobil putih yang di sana.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Kata tanya pilihan",
      text:"どれ menanyakan benda yang mana dan dapat berdiri sendiri. どの harus diikuti kata benda, misalnya どの鞄 (tas yang mana).",
    }],
  },
  "9:0": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + は", "topic"), s(" + [hal yang disukai]", "subject"), s(" + が", "subject"), s(" + 好き／嫌い", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"音楽",role:"subject"},{text:"が",role:"subject"},{text:"好き",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" suka",role:"predicate"},{text:" musik.",role:"subject"}]),
      example([{text:"弟は",role:"topic"},{text:"野菜",role:"subject"},{text:"が",role:"subject"},{text:"嫌い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Adik laki-laki saya",role:"topic"},{text:" tidak suka",role:"predicate"},{text:" sayuran.",role:"subject"}]),
      example([{text:"魚は",role:"subject"},{text:"あまり",role:"modifier"},{text:"好きじゃありません。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" tidak terlalu",role:"modifier"},{text:" suka",role:"predicate"},{text:" ikan.",role:"subject"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "コーヒーが", role: "subject" },
          { text: "好きです。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " suka", role: "predicate" },
          { text: " kopi.", role: "subject" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"subject",title:"Merah muda — Hal yang menjadi fokus dengan が",
      text:"Dalam pola 好き／嫌い, benda yang disukai atau tidak disukai diikuti partikel が. Ini berbeda dari topik kalimat yang ditandai oleh は.",
    }],
  },
  "9:1": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + は", "topic"), s(" + [bidang/kegiatan]", "subject"), s(" + が", "subject"), s(" + 上手／下手", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"ミラーさんは",role:"topic"},{text:"日本語",role:"subject"},{text:"が",role:"subject"},{text:"上手",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Miller",role:"topic"},{text:" mahir",role:"predicate"},{text:" bahasa Jepang.",role:"subject"}]),
      example([{text:"私は",role:"topic"},{text:"歌",role:"subject"},{text:"が",role:"subject"},{text:"下手",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" kurang pandai",role:"predicate"},{text:" menyanyi.",role:"subject"}]),
      example([{"text":"田中さんは","role":"topic"},{"text":"料理","role":"subject"},{"text":"が","role":"subject"},{"text":"上手","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"Tanaka","role":"topic"},{"text":" mahir","role":"predicate"},{"text":" memasak.","role":"subject"}]),
          example(
        [
          { text: "妹は", role: "topic" },
          { text: "料理が", role: "subject" },
          { text: "上手です。", role: "predicate" },
        ],
        [
          { text: "Adik perempuan saya", role: "topic" },
          { text: " pandai memasak.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"subject",title:"Merah muda — Bidang yang dinilai",
      text:"Bidang atau kegiatan yang dinilai kemampuannya diikuti が, misalnya 日本語が上手 berarti mahir bahasa Jepang.",
    }],
  },
  "9:2": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + は", "topic"), s(" + [hal yang dipahami]", "subject"), s(" + が", "subject"), s(" + 分かります。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"日本語",role:"subject"},{text:"が",role:"subject"},{text:"少し",role:"modifier"},{text:"分かります。",role:"action"}],[{text:"Saya",role:"topic"},{text:" sedikit",role:"modifier"},{text:" mengerti",role:"action"},{text:" bahasa Jepang.",role:"subject"}]),
      example([{text:"この漢字",role:"subject"},{text:"が",role:"subject"},{text:"よく分かりません。",role:"action"}],[{text:"Saya tidak begitu mengerti",role:"action"},{text:" kanji ini.",role:"subject"}]),
      example([{"text":"弟は","role":"topic"},{"text":"漢字","role":"subject"},{"text":"が","role":"subject"},{"text":"よく","role":"modifier"},{"text":"分かります。","role":"action"}], [{"text":"Adik laki-laki saya","role":"topic"},{"text":" memahami","role":"action"},{"text":" kanji","role":"subject"},{"text":" dengan baik.","role":"modifier"}]),
          example(
        [
          { text: "漢字が", role: "subject" },
          { text: "少し", role: "modifier" },
          { text: "分かります。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " sedikit", role: "modifier" },
          { text: " mengerti", role: "action" },
          { text: " kanji.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Merah muda — Hal yang dipahami",
      text:"Hal yang dimengerti atau tidak dimengerti diikuti partikel が. Ungkapan よく, 少し, dan あまり menunjukkan tingkat pemahaman.",
    }],
  },
  "9:3": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + は", "topic"), s(" + [benda/waktu/acara]", "subject"), s(" + が", "subject"), s(" + あります。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"時間",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}],[{text:"Saya",role:"topic"},{text:" punya",role:"action"},{text:" waktu.",role:"subject"}]),
      example([{text:"明日",role:"time"},{text:"会議",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}],[{text:"Besok",role:"time"},{text:" ada rapat.",role:"action"}]),
      example([{text:"兄弟",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Saya","role":"topic"},{"text":" punya ","role":"action"},{"text":"saudara kandung.","role":"subject"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "車が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " punya", role: "action" },
          { text: " mobil.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Merah muda — Hal yang ada atau dimiliki",
      text:"Partikel が mengikuti benda, waktu, atau acara yang ada/dimiliki. Untuk keberadaan orang dan hewan, gunakan います.",
    }],
  },
  "9:4": {
    formulaSegments: [s("[Kalimat alasan]", "reason"), s(" + から、", "reason"), s(" + [akibat/keputusan]", "action")],
    examples: [
      example([{text:"時間",role:"reason"},{text:"が",role:"subject"},{text:"ありません",role:"action"},{text:"から、",role:"reason"},{text:"テレビ",role:"object"},{text:"を",role:"object"},{text:"見ません。",role:"action"}], [{"text":"Karena ","role":"reason"},{"text":"saya tidak punya ","role":"action"},{"text":"waktu","role":"subject"},{"text":", saya tidak menonton ","role":"action"},{"text":"televisi.","role":"object"}]),
      example([{"text":"どうして","role":"question"},{"text":"日本語","role":"object"},{"text":"を","role":"object"},{"text":"勉強します","role":"action"},{"text":"か。","role":"question"}], [{"text":"Mengapa ","role":"question"},{"text":"kamu belajar ","role":"action"},{"text":"bahasa Jepang?","role":"object"}]),
      example([{"text":"日本語","role":"subject"},{"text":"が","role":"subject"},{"text":"好きです","role":"predicate"},{"text":"から。","role":"reason"}], [{"text":"Karena ","role":"reason"},{"text":"saya suka ","role":"predicate"},{"text":"bahasa Jepang.","role":"subject"}]),
          example(
        [
          { text: "忙しいですから、", role: "reason" },
          { text: "今日は", role: "time" },
          { text: "行きません。", role: "action" },
        ],
        [
          { text: "Karena sibuk,", role: "reason" },
          { text: " hari ini", role: "time" },
          { text: " saya tidak pergi.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"reason",title:"Cokelat — Penanda alasan",
      text:"から diletakkan setelah bagian yang menjelaskan alasan. Bagian setelahnya menyampaikan akibat, keputusan, atau jawaban.",
    }],
  },
  "10:0": {
    formulaSegments: [s("[Lokasi + に]", "location"), s(" + [benda/tumbuhan]", "subject"), s(" + が", "subject"), s(" + あります。", "action")],
    examples: [
      example([{text:"机の上に",role:"location"},{text:"本",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}], [{"text":"Di atas meja ","role":"location"},{"text":"ada ","role":"action"},{"text":"buku.","role":"subject"}]),
      example([{text:"部屋に",role:"location"},{text:"テレビ",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}], [{"text":"Di kamar ","role":"location"},{"text":"ada ","role":"action"},{"text":"televisi.","role":"subject"}]),
      example([{text:"冷蔵庫に",role:"location"},{text:"何が",role:"question"},{text:"あります",role:"action"},{text:"か。",role:"question"}], [{"text":"Apa ","role":"question"},{"text":"yang ada ","role":"action"},{"text":"di kulkas?","role":"location"}]),
          example(
        [
          { text: "庭に", role: "location" },
          { text: "木が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di taman", role: "location" },
          { text: " ada", role: "action" },
          { text: " pohon.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Toska — Penanda lokasi keberadaan",
      text:"Partikel に menunjukkan tempat sesuatu berada. Di sini, 机の上に berarti di atas meja.",
    }, {
      role:"subject",title:"Merah muda — Benda yang ada",
      text:"Partikel が mengikuti benda atau tumbuhan yang keberadaannya sedang diinformasikan.",
    }],
  },
  "10:1": {
    formulaSegments: [s("[Lokasi + に]", "location"), s(" + [orang/hewan]", "subject"), s(" + が", "subject"), s(" + います。", "action")],
    examples: [
      example([{text:"部屋に",role:"location"},{text:"猫",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Di kamar ","role":"location"},{"text":"ada ","role":"action"},{"text":"kucing.","role":"subject"}]),
      example([{text:"教室に",role:"location"},{text:"学生",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Di kelas ","role":"location"},{"text":"ada ","role":"action"},{"text":"pelajar.","role":"subject"}]),
      example([{text:"公園に",role:"location"},{text:"誰が",role:"question"},{text:"います",role:"action"},{text:"か。",role:"question"}], [{"text":"Siapa ","role":"question"},{"text":"yang ada ","role":"action"},{"text":"di taman?","role":"location"}]),
          example(
        [
          { text: "学校に", role: "location" },
          { text: "先生が", role: "subject" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Di sekolah", role: "location" },
          { text: " ada", role: "action" },
          { text: " guru.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Toska — Penanda lokasi keberadaan",
      text:"Partikel に menunjukkan tempat orang atau hewan berada.",
    }, {
      role:"subject",title:"Merah muda — Orang atau hewan yang ada",
      text:"Partikel が mengikuti orang atau hewan yang keberadaannya sedang diinformasikan. Untuk orang/hewan, kata kerja yang dipakai adalah います.",
    }],
  },
  "10:2": {
    formulaSegments: [s("[Benda acuan + の + posisi + に]", "location"), s(" + [benda/orang] + が", "subject"), s(" + あります／います。", "action")],
    examples: [
      example(
        [
          { text: "駅の前に", role: "location" },
          { text: "銀行が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di depan stasiun", role: "location" },
          { text: " ada", role: "action" },
          { text: " bank.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "机の下に", role: "location" },
          { text: "猫が", role: "subject" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Di bawah meja", role: "location" },
          { text: " ada", role: "action" },
          { text: " kucing.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "郵便局は", role: "topic" },
          { text: "銀行と病院の間に", role: "location" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Kantor pos", role: "topic" },
          { text: " ada", role: "action" },
          { text: " di antara bank dan rumah sakit.", role: "location" },
        ],
      ),
          example(
        [
          { text: "銀行の隣に", role: "location" },
          { text: "郵便局が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di sebelah bank", role: "location" },
          { text: " ada", role: "action" },
          { text: " kantor pos.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Lokasi — Frasa posisi",
      text:"Gabungan benda acuan + の + kata posisi + に membentuk satu frasa lokasi, misalnya 机の上に = di atas meja. Seluruh frasa ini memakai satu warna. と dapat menghubungkan dua tempat dalam ungkapan di antara A dan B.",
    }],
  },
  "10:3": {
    formulaSegments: [s("[Benda yang sudah diketahui]", "topic"), s(" + は", "topic"), s(" + [benda acuan + の + posisi + に]", "location"), s(" + あります。", "action")],
    examples: [
      example([{text:"本は",role:"topic"},{text:"机の上に",role:"location"},{text:"あります。",role:"action"}],[{text:"Buku",role:"topic"},{text:" berada ",role:"action"},{text:"di atas meja.",role:"location"}]),
      example([{text:"銀行は",role:"topic"},{text:"駅の前に",role:"location"},{text:"あります。",role:"action"}],[{text:"Bank",role:"topic"},{text:" berada ",role:"action"},{text:"di depan stasiun.",role:"location"}]),
      example([{text:"トイレは",role:"topic"},{text:"どこに",role:"question"},{text:"あります",role:"action"},{text:"か。",role:"question"}],[{text:"Toilet",role:"topic"},{text:" berada ",role:"action"},{text:"di mana?",role:"question"}]),
          example(
        [
          { text: "かぎは", role: "topic" },
          { text: "机の上に", role: "location" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Kunci", role: "topic" },
          { text: " berada", role: "action" },
          { text: " di atas meja.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location",title:"Toska — Penanda lokasi",
      text:"に menunjukkan lokasi tempat benda berada. Ini merupakan penggunaan に untuk lokasi keberadaan, bukan untuk waktu.",
    }],
  },
  "10:4": {
    formulaSegments: [s("[Orang/hewan]", "topic"), s(" + は", "topic"), s(" + [lokasi + に]", "location"), s(" + います。", "action")],
    examples: [
      example([{text:"田中さんは",role:"topic"},{text:"事務所に",role:"location"},{text:"います。",role:"action"}],[{text:"Tanaka",role:"topic"},{text:" berada ",role:"action"},{text:"di kantor.",role:"location"}]),
      example([{text:"猫は",role:"topic"},{text:"部屋に",role:"location"},{text:"います。",role:"action"}],[{text:"Kucing",role:"topic"},{text:" berada ",role:"action"},{text:"di kamar.",role:"location"}]),
      example([{text:"子供たちは",role:"topic"},{text:"どこに",role:"question"},{text:"います",role:"action"},{text:"か。",role:"question"}],[{text:"Anak-anak",role:"topic"},{text:" berada ",role:"action"},{text:"di mana?",role:"question"}]),
          example(
        [
          { text: "先生は", role: "topic" },
          { text: "教室に", role: "location" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Guru", role: "topic" },
          { text: " berada", role: "action" },
          { text: " di kelas.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location",title:"Toska — Lokasi orang atau hewan",
      text:"に menunjukkan lokasi tempat manusia atau hewan berada. Untuk keberadaan manusia/hewan, gunakan います.",
    }],
  },
  "10:5": {
    formulaSegments: [s("[Contoh benda 1 + や + contoh benda 2 + など + が]", "subject"), s(" + あります／います。", "action")],
    examples: [
      example(
        [
          { text: "部屋に", role: "location" },
          { text: "机やベッドなどが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di kamar", role: "location" },
          { text: " ada", role: "action" },
          { text: " meja, tempat tidur, dan sebagainya.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "公園に", role: "location" },
          { text: "木や花などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di taman", role: "location" },
          { text: " ada", role: "action" },
          { text: " pohon, bunga, dan sebagainya.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "教室には", role: "location" },
          { text: "机や椅子などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di kelas", role: "location" },
          { text: " ada", role: "action" },
          { text: " meja, kursi, dan sebagainya.", role: "subject" },
        ],
      ),
          example(
        [
          { text: "スーパーには", role: "location" },
          { text: "野菜や果物などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di supermarket", role: "location" },
          { text: " ada", role: "action" },
          { text: " sayuran, buah-buahan, dan sebagainya.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Subjek — Daftar benda",
      text:"Gabungan benda + や + benda + など + が membentuk satu kelompok benda yang disebutkan sebagai contoh. Dalam bahasa Indonesia, padanannya juga satu kelompok seperti “meja, tempat tidur, dan sebagainya”.",
    }],
  },
};

export const IRODORI_PREINTERMEDIATE_1_VISUALS: GrammarPatternVisual[] = [
  {
    formulaSegments: [
      s("[Hal yang ingin diingat]", "topic"),
      s(" + でしたっけ？", "question"),
      s("  ／  "),
      s("[Kalimat bentuk biasa]", "topic"),
      s(" + んでしたっけ？", "question"),
    ],
    examples: [
      example(
        [
          {text:"フットサル",role:"topic"},
          {text:"って",role:"topic"},
          {text:"、何",role:"question"},
          {text:"でしたっけ？",role:"question"},
          {text:"<br />"},
          {text:"イベントは",role:"topic"},
          {text:"、日曜日",role:"time"},
          {text:"でしたっけ？",role:"question"},
        ],
        [
          {text:"Futsal",role:"topic"},
          {text:" itu apa, ya?",role:"question"},
          {text:"<br />"},
          {text:"Acaranya",role:"topic"},
          {text:" hari Minggu",role:"time"},
          {text:", ya?",role:"question"},
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {role:"question",title:"Oranye — Memastikan kembali informasi",
        text:"でしたっけ？ dipakai ketika kita pernah mendengar atau mengetahui sesuatu, tetapi ingin mengingat atau memastikan kembali informasinya."},
    ],
  },
  {
    formulaSegments: [
      s("[Kata kerja bentuk kamus]", "action"),
      s(" + ことに + なりました。", "action"),
      s("  ／  "),
      s("[Kata kerja bentuk ない]", "action"),
      s(" + ことに + なりました。", "action"),
    ],
    examples: [
      example(
        [
          {text:"来月",role:"time"},
          {text:"、学校のイベント",role:"object"},
          {text:"に",role:"object"},
          {text:"参加することになりました。",role:"action"},
          {text:"<br />"},
          {text:"雨のため、",role:"reason"},
          {text:"試合は",role:"topic"},
          {text:"行わないことになりました。",role:"action"},
        ],
        [
          {text:"Bulan depan",role:"time"},
          {text:" saya jadi ikut acara sekolah.",role:"action"},
          {text:"<br />"},
          {text:"Karena hujan,",role:"relation"},
          {text:" pertandingan",role:"topic"},
          {text:" diputuskan tidak diadakan.",role:"action"},
        ],
      ),
    ],
    explanations: [
      {role:"time",title:"Biru — Keterangan waktu",
        text:"来月 (らいげつ = bulan depan) menunjukkan kapan rencana itu akan dilakukan."},
      TOPIC_NOTE,
      {role:"reason",title:"Krem — Penanda alasan",
        text:"雨のため berarti karena hujan. Bagian ini menjelaskan alasan di balik keputusan."},
      {role:"action",title:"Hijau — Keputusan atau rencana",
        text:"V-ることになりました menyampaikan bahwa sesuatu sudah diputuskan akan dilakukan. V-ないことになりました menyatakan keputusan untuk tidak melakukannya."},
    ],
  },
  {
    formulaSegments: [
      s("[Kata kerja bentuk て]", "action"),
      s(" + くれませんか？", "question"),
    ],
    examples: [
      example(
        [
          {text:"よかったら、",role:"modifier"},
          {text:"いっしょに",role:"relation"},
          {text:"見に来て",role:"action"},
          {text:"くれませんか？",role:"question"},
          {text:"<br />"},
          {text:"イベントの時間",role:"object"},
          {text:"を",role:"object"},
          {text:"教えて",role:"action"},
          {text:"くれませんか？",role:"question"},
        ],
        [
          {text:"Kalau berkenan,",role:"modifier"},
          {text:" maukah kamu",role:"question"},
          {text:" datang menonton",role:"action"},
          {text:" bersama saya?",role:"relation"},
          {text:"<br />"},
          {text:"Bisakah kamu",role:"question"},
          {text:" memberi tahu saya",role:"action"},
          {text:" waktu acaranya?",role:"object"},
        ],
      ),
    ],
    explanations: [
      {role:"action",title:"Hijau — Tindakan yang diminta",
        text:"Kata kerja bentuk て menunjukkan tindakan yang kita minta dilakukan oleh orang lain."},
      {role:"question",title:"Oranye — Permintaan sopan",
        text:"くれませんか？ membuat permintaan terdengar sopan, dengan makna apakah lawan bicara bersedia membantu atau melakukan sesuatu untuk kita."},
    ],
  },
];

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
        { text: "これは", role: "topic" },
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
      title: "Amber — Bahasa atau cara yang digunakan",
      text: "日本語 (にほんご = bahasa Jepang) + で menunjukkan bahasa yang dipakai untuk menyebut sesuatu. Dalam pola ini, で berfungsi sebagai penanda cara atau sarana.",
    },
    {
      role: "question",
      title: "Oranye — Kata tanya",
      text: "何と (なんと) menanyakan kata atau ungkapan apa yang digunakan.",
    },
    {
      role: "action",
      title: "Hijau — Kegiatan mengatakan",
      text: "言いますか (いいますか) berasal dari kata kerja 言う (いう = mengatakan) dalam bentuk sopan untuk bertanya.",
    },
  ],
};